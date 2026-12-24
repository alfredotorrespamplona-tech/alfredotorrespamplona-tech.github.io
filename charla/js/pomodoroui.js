// Pomodoro en pantalla (v75; la lógica está en pomodoro.js).
// Discreto: un relojito «⏱ 18:42» en la barra de título mientras corre (no tapa botones), el botón ⏱ en la portada
// y en el menú lateral, y un panel con el reloj, las sesiones, los descansos y los ajustes.
// El sonido es propio: unas notas suaves hechas con Web Audio (no se copia ningún sonido).
import * as store from './store.js';
import * as P from './pomodoro.js';
import { h, sheet, closeSheet, toast, buzz, setText } from './ui.js';

let cfg = P.DEFAULTS;
let st = P.idleState();
let today = {};
let box = null;        // el panel abierto (o null)
let note = '';         // un aviso corto arriba del panel («Bloque terminado…»)
let timer = 0;
let tipIdx = 0;

function save() {
  try { localStorage.setItem(P.KEY, JSON.stringify({ cfg, st, today })); } catch {}
}
function loadAll() {
  let raw = null;
  try { raw = localStorage.getItem(P.KEY); } catch {}
  ({ cfg, st, today } = P.load(raw));
}

// ---------- sonido propio ----------
let ac = null, apagar = 0;
function audio() {
  try {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ac = ac || new AC();
    if (ac.state === 'suspended') ac.resume();
    // Un AudioContext encendido sigue procesando aunque no suene: se apaga cuando ya terminó la campanita.
    clearTimeout(apagar);
    apagar = setTimeout(() => ac?.suspend(), 4000);
    return ac;
  } catch { return null; }
}
// Notas suaves tipo campanita: seno + un armónico bajito, que se apagan solas.
function chime(freqs, gap = 0.22) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + 0.05;
  freqs.forEach((f, i) => {
    const t = t0 + i * gap;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    g.connect(a.destination);
    [[f, 1], [f * 2, 0.18]].forEach(([fr, v]) => {
      const o = a.createOscillator();
      const og = a.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(fr, t);
      og.gain.value = v;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + 1.5);
    });
  });
}
const SOUNDS = {
  rest: [523.25, 659.25, 783.99],          // terminó el foco: a descansar (sube)
  back: [783.99, 587.33],                  // terminó el descanso: a estudiar
  done: [523.25, 659.25, 783.99, 1046.5],  // bloque terminado
};
function ring(kind) {
  if (cfg.sound) chime(SOUNDS[kind]);
  try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(kind === 'done' ? [80, 60, 80, 60, 140] : [70, 50, 70]); } catch {}
}

// ---------- el reloj ----------
const doc = () => globalThis.document;
const busy = () => !!doc()?.querySelector('.convo, .tut-layer') || (!!doc()?.querySelector('.sheet-backdrop') && !box);

function tick() {
  const now = Date.now();
  if (P.due(st, now)) {
    let ended = null, finished = false;
    // Si la app estuvo cerrada, se pone al día (cada fase empieza cuando terminó la anterior).
    for (let i = 0; i < 6 && P.due(st, now); i++) {
      const r = P.advance(st, cfg, st.endsAt);
      if (r.counted) { today = P.addToday(today, store.todayIso(), cfg.focus); }
      st = r.st; ended = r.ended; finished = finished || !!r.finished;
    }
    if (P.running(st) && st.endsAt <= now) st = { ...st, endsAt: now + 1000 };
    save();
    announce(ended, finished);
  }
  paint();
  if (!P.running(st) || st.paused) stopTimer();
}
function startTimer() { if (!timer) timer = setInterval(tick, 1000); }
function stopTimer() { clearInterval(timer); timer = 0; }

function announce(ended, finished) {
  if (!ended) return;
  if (finished) {
    note = `🎉 ¡Terminó sus ${cfg.sessions} ${cfg.sessions === 1 ? 'pomodoro' : 'pomodoros'}! Muy bien. Descanse de verdad.`;
    ring('done');
  } else if (isBreak()) {
    tipIdx = (tipIdx + 1) % P.BREAK_TIPS.length;
    note = `✓ Pomodoro terminado. ${st.phase === 'long' ? 'Ahora el descanso largo' : 'Ahora un descanso'} de ${st.phase === 'long' ? cfg.long : cfg.short} min.`;
    ring('rest');
  } else {
    note = st.phase === 'focus' ? `▶ A estudiar: ${P.sessionLabel(st, cfg).toLowerCase()}.` : `☕ Terminó el descanso. ¿Empezamos el ${P.sessionLabel(st, cfg).toLowerCase()}?`;
    ring('back');
  }
  if (box) draw();
  else if (busy()) toast(note, 'good');
  else open();
}

// ---------- lo que se ve ----------
const isBreak = () => st.phase === 'short' || st.phase === 'long';
const chipText = () => (P.running(st) ? `${isBreak() ? '☕' : '⏱'} ${P.fmt(P.remaining(st))}` : st.phase === 'ready' ? '⏱ ▶' : '⏱');
const chipLabel = () => (P.active(st) ? `Pomodoro: ${P.PHASES[st.phase].name}${P.running(st) ? `, quedan ${P.fmt(P.remaining(st))}` : ''}` : 'Pomodoro: estudiar con descansos');

function chip(kind) {
  return h(`button.pomo-chip.${kind}`, { 'data-pomo': '1', type: 'button', onclick: e => { e.stopPropagation(); audio(); open(); } }, chipText());
}
function paintChip(b) {
  const txt = chipText();
  if (b.dataset.txt !== txt) { b.dataset.txt = txt; setText(b, txt); }
  b.classList.toggle('on', P.active(st));
  b.classList.toggle('rest', isBreak());
  b.classList.toggle('paused', !!st.paused);
  b.setAttribute('aria-label', chipLabel());
  b.title = chipLabel();
}

// Pone (o quita) el relojito donde va: barra de título mientras corre; portada y menú, siempre.
function place() {
  const d = doc();
  if (!d) return;
  const app = d.getElementById('app');
  const bar = app?.querySelector('.topbar');
  const hosts = [app?.querySelector('.dash-brand'), app?.querySelector('.home-header'), d.querySelector('#side-nav .side-foot')];
  const inBar = bar && !app.querySelector('.convo') && P.active(st);
  for (const old of d.querySelectorAll('.pomo-chip.bar')) if (!inBar || old.parentElement !== bar) old.remove();
  if (inBar && !bar.querySelector('.pomo-chip')) insert(bar, chip('bar'));
  for (const host of hosts) if (host && !host.querySelector('.pomo-chip')) insert(host, chip(host.classList.contains('side-foot') ? 'side' : 'hero'));
}
function insert(host, el) {
  const before = [...host.children].find(c => c.classList?.contains('help-btn') || c.classList?.contains('theme-toggle'));
  if (before) host.insertBefore(el, before); else host.appendChild(el);
}

function paint() {
  place();
  doc()?.querySelectorAll('.pomo-chip').forEach(paintChip);
  if (!box) return;
  const t = box.querySelector('.pomo-time');
  if (t) t.textContent = P.running(st) ? P.fmt(P.remaining(st)) : P.fmt(P.durationOf('focus', cfg));
  const arc = box.querySelector('.pomo-arc');
  if (arc) { arc.style.strokeDashoffset = String(100 - 100 * P.progress(st)); arc.style.opacity = P.running(st) ? '1' : '0'; }
}

function act(fn) { audio(); fn(); save(); note = ''; if (P.running(st) && !st.paused) startTimer(); else stopTimer(); draw(); paint(); buzz('tap'); }
const startNow = () => act(() => { st = P.start(st, cfg); });
const pauseNow = () => act(() => { st = P.pause(st); });
const resumeNow = () => act(() => { st = P.resume(st); });
const stopNow = () => act(() => { st = P.idleState(); });
const skipNow = () => act(() => { const r = P.skip(st, cfg); st = r.st; });

function ringEl() {
  const r = h('div.pomo-ring', { class: isBreak() ? 'rest' : '' });
  r.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="pomo-track" cx="60" cy="60" r="52" pathLength="100"/><circle class="pomo-arc" cx="60" cy="60" r="52" pathLength="100"/></svg>';
  r.append(h('div.pomo-center', {},
    h('div.pomo-time', { role: 'timer', 'aria-live': 'off' }, P.running(st) ? P.fmt(P.remaining(st)) : P.fmt(P.durationOf('focus', cfg))),
    h('small.pomo-phase', {}, st.paused ? 'En pausa' : P.PHASES[st.phase].name)));
  return r;
}
function dots() {
  const done = st.phase === 'idle' ? 0 : st.phase === 'focus' || st.phase === 'ready' ? st.session - 1 : st.session;
  return h('div.pomo-dots', { 'aria-label': `${done} de ${cfg.sessions} pomodoros hechos` },
    Array.from({ length: cfg.sessions }, (_, i) => h('span', { class: i < done ? 'done' : i === done && P.active(st) ? 'now' : '' })));
}
// v79: cuántos pomodoros quiere hacer, a la vista (− / +), con el tiempo total.
function counter() {
  const set = d => { cfg = P.cleanCfg(P.stepSessions(cfg, d)); save(); draw(); paint(); buzz('tap'); };
  const L = P.OPTIONS.sessions;
  return h('div.pomo-count', {},
    h('span.pomo-count-label', {}, '¿Cuántos pomodoros quiere hacer?'),
    h('div.pomo-stepper', {},
      h('button', { 'aria-label': 'Uno menos', disabled: cfg.sessions <= L[0] ? true : null, onclick: () => set(-1) }, '−'),
      h('b.pomo-count-n', { 'aria-live': 'polite' }, String(cfg.sessions)),
      h('button', { 'aria-label': 'Uno más', disabled: cfg.sessions >= L[L.length - 1] ? true : null, onclick: () => set(1) }, '+')),
    dots(),
    h('small.muted', {}, `En total ≈ ${P.fmtMinutes(P.totalMinutes(cfg))} con los descansos`));
}
function buttons() {
  if (st.phase === 'idle') return [h('button.primary.wide', { onclick: startNow }, `▶ Empezar a estudiar (${cfg.focus} min)`)];
  if (st.phase === 'ready') return [
    h('button.primary.wide', { onclick: startNow }, `▶ Empezar el ${P.sessionLabel(st, cfg).toLowerCase()}`),
    h('button.wide', { onclick: stopNow }, '⏹ Terminar por hoy')];
  return [
    h('div.pomo-row', {},
      st.paused ? h('button.primary', { onclick: resumeNow }, '▶ Seguir') : h('button', { onclick: pauseNow }, '⏸ Pausar'),
      h('button', { onclick: skipNow }, isBreak() ? '⏩ A estudiar' : '⏩ Descanso'),
      h('button', { onclick: stopNow }, '⏹ Terminar'))];
}
function select(key, label, unit) {
  const s = h('select', { 'aria-label': label, onchange: e => { cfg = P.cleanCfg({ ...cfg, [key]: +e.target.value }); save(); draw(); paint(); } },
    P.OPTIONS[key].map(v => h('option', { value: String(v), selected: v === cfg[key] ? true : null }, `${v} ${unit}`)));
  return h('label.pomo-field', {}, h('span', {}, label), s);
}
function check(key, label) {
  return h('label.pomo-check', {}, h('input', { type: 'checkbox', checked: cfg[key] ? true : null, onchange: e => { cfg = P.cleanCfg({ ...cfg, [key]: e.target.checked }); save(); } }), h('span', {}, label));
}

function draw() {
  if (!box) return;
  const t = P.todayOf(today, store.todayIso());
  box.replaceChildren(...[
    h('h3', {}, '⏱ Pomodoro'),
    st.phase === 'idle' && !note ? h('p.muted', {}, `Cada pomodoro: ${cfg.focus} minutos de estudio concentrado y ${cfg.short} de descanso. Al terminar todos, un descanso largo de ${cfg.long}. Así aprende más y no se quema.`) : null,
    note ? h('p.pomo-note', {}, note) : null,
    ringEl(),
    st.phase === 'idle' ? counter() : h('div.pomo-meta', {}, h('b', {}, P.sessionLabel(st, cfg)), dots()),
    isBreak() ? h('p.pomo-tip', {}, '☕ ', P.BREAK_TIPS[tipIdx % P.BREAK_TIPS.length]) : null,
    buttons(),
    h('small.muted.pomo-today', {}, t.count ? `Hoy: ${t.count} ${t.count === 1 ? 'pomodoro' : 'pomodoros'} · ${t.minutes} min de estudio` : 'Hoy aún no hace pomodoros'),
    h('details.pomo-set', {}, h('summary', {}, '⚙️ Ajustes del Pomodoro'),
      h('div.pomo-grid', {},
        select('focus', 'Estudio', 'min'), select('short', 'Descanso corto', 'min'),
        select('long', 'Descanso largo', 'min'), select('sessions', 'Pomodoros', '')),
      check('sound', 'Sonar al terminar cada parte'),
      check('auto', 'Empezar sola la siguiente sesión al acabar el descanso'),
      h('button.small', { onclick: () => { audio(); chime(SOUNDS.rest); } }, '🔊 Probar el sonido'),
      h('small.muted', {}, 'Técnica de Francesco Cirillo. El reloj sigue aunque cambie de sección; va en este aparato.')),
  ].flat().filter(Boolean));
  paint();
}

export function open() {
  if (box) { draw(); return; }
  box = h('div.pomo');
  sheet(box, { onClose: () => { box = null; if (!P.running(st)) note = ''; } });
  draw();
}

// Al montar cada pantalla (lo llama app.js) y al volver a la app.
export function decorate() { paint(); }

export function init() {
  loadAll();
  if (P.running(st) && !st.paused) startTimer();
  doc()?.addEventListener('visibilitychange', () => { if (doc().visibilityState === 'visible') { tick(); if (P.running(st) && !st.paused) startTimer(); } });
  // Las pantallas que se redibujan por dentro (sin montar otra) pierden el relojito: se revisa cada tanto.
  setInterval(() => { if (P.active(st)) place(); }, 3000);
  tick();
}
