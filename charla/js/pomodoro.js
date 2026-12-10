// Pomodoro (v75): estudiar concentrado un rato y descansar un poco, para aprender sin quemarse
// (técnica de Francesco Cirillo: 25 minutos de foco, 5 de descanso y, al final de un bloque de sesiones, uno largo).
// Aquí solo la lógica, sin pantalla (se prueba con node). La pantalla y el sonido están en pomodoroui.js.
//
// Un bloque = N sesiones de foco. Entre sesión y sesión, un descanso corto; después de la última, uno largo.
//   idle → focus 1 → short → (ready) → focus 2 → short → … → focus N → long → idle (bloque terminado)
// «ready» = el descanso terminó y la próxima sesión espera que usted la empiece (salvo «Seguir solo»).
// Va por aparato (localStorage), no en la sincronización: el reloj corre en el teléfono o en la computadora.

export const KEY = 'charla.pomodoro';
export const DEFAULTS = { focus: 25, short: 5, long: 15, sessions: 4, sound: true, auto: false };
export const OPTIONS = { focus: [15, 20, 25, 30, 45, 50], short: [3, 5, 10], long: [10, 15, 20, 30], sessions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
export const PHASES = {
  idle: { name: 'Listo para empezar', short: '' },
  focus: { name: 'Estudiando', short: 'Foco' },
  short: { name: 'Descanso corto', short: 'Descanso' },
  long: { name: 'Descanso largo', short: 'Descanso largo' },
  ready: { name: 'Listo el siguiente pomodoro', short: 'Siguiente' },
};
// Ideas para el descanso (alejarse de la pantalla de verdad).
export const BREAK_TIPS = [
  'Levántese y estírese un poco.',
  'Tome agua.',
  'Mire algo lejos por la ventana: sus ojos descansan.',
  'Respire hondo unas veces, despacio.',
  'Camine un poco, sin el teléfono.',
];

const MIN = 60000;
const pick = (v, list, d) => (list.includes(+v) ? +v : d);
export function cleanCfg(c = {}) {
  return {
    focus: pick(c.focus, OPTIONS.focus, DEFAULTS.focus),
    short: pick(c.short, OPTIONS.short, DEFAULTS.short),
    long: pick(c.long, OPTIONS.long, DEFAULTS.long),
    sessions: pick(c.sessions, OPTIONS.sessions, DEFAULTS.sessions),
    sound: c.sound !== false,
    auto: c.auto === true,
  };
}
export const idleState = () => ({ phase: 'idle', session: 1, endsAt: 0, left: 0, paused: false, total: 0 });
export const durationOf = (phase, cfg) => (phase === 'focus' ? cfg.focus : phase === 'short' ? cfg.short : phase === 'long' ? cfg.long : 0) * MIN;
export const running = st => ['focus', 'short', 'long'].includes(st.phase);
export const active = st => st.phase !== 'idle';

function begin(phase, session, cfg, now) {
  const total = durationOf(phase, cfg);
  return { phase, session, endsAt: now + total, left: total, paused: false, total };
}
// Empezar (o la siguiente sesión, desde «ready»).
export function start(st, cfg, now = Date.now()) {
  if (st.phase === 'ready') return begin('focus', st.session, cfg, now);
  return begin('focus', 1, cfg, now);
}
// Lo que viene después de la fase actual. Devuelve { st, ended }: ended = la fase que terminó.
export function advance(st, cfg, now = Date.now()) {
  if (st.phase === 'focus') {
    const last = st.session >= cfg.sessions;
    return { st: begin(last ? 'long' : 'short', st.session, cfg, now), ended: 'focus', counted: true };
  }
  if (st.phase === 'short') {
    const next = st.session + 1;
    return { st: cfg.auto ? begin('focus', next, cfg, now) : { ...idleState(), phase: 'ready', session: next }, ended: 'short' };
  }
  if (st.phase === 'long') return { st: idleState(), ended: 'long', finished: true };
  return { st, ended: null };
}
export function remaining(st, now = Date.now()) {
  if (!running(st)) return 0;
  return Math.max(0, st.paused ? st.left : st.endsAt - now);
}
export const due = (st, now = Date.now()) => running(st) && !st.paused && st.endsAt <= now;
export function pause(st, now = Date.now()) { return running(st) && !st.paused ? { ...st, paused: true, left: remaining(st, now) } : st; }
export function resume(st, now = Date.now()) { return running(st) && st.paused ? { ...st, paused: false, endsAt: now + st.left } : st; }
export const progress = (st, now = Date.now()) => (running(st) && st.total ? 1 - remaining(st, now) / st.total : 0);

export function fmt(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
// «Pomodoro 2 de 4» (también en los descansos: el descanso es de ese pomodoro).
export const sessionLabel = (st, cfg) => `Pomodoro ${Math.min(st.session, cfg.sessions)} de ${cfg.sessions}`;
// v79: cuánto dura todo (N pomodoros + los descansos cortos entre ellos + el largo al final), en minutos.
export const totalMinutes = cfg => cfg.sessions * cfg.focus + (cfg.sessions - 1) * cfg.short + cfg.long;
export function fmtMinutes(min) {
  const hrs = Math.floor(min / 60), m = min % 60;
  return hrs ? `${hrs} h${m ? ` ${m} min` : ''}` : `${m} min`;
}
// Uno más o uno menos (− / +), sin salirse de las opciones.
export function stepSessions(cfg, d) {
  const L = OPTIONS.sessions, i = L.indexOf(cfg.sessions);
  return { ...cfg, sessions: L[Math.max(0, Math.min(L.length - 1, (i < 0 ? L.indexOf(DEFAULTS.sessions) : i) + d))] };
}

// Lo hecho hoy: sesiones de foco terminadas y sus minutos.
export function addToday(today = {}, iso, minutes) {
  const t = today.date === iso ? today : { date: iso, count: 0, minutes: 0 };
  return { date: iso, count: t.count + 1, minutes: t.minutes + minutes };
}
export const todayOf = (today = {}, iso) => (today.date === iso ? today : { date: iso, count: 0, minutes: 0 });

// Lo guardado (sin romperse si está dañado o es de otra versión).
export function load(raw) {
  let d = {};
  try { d = JSON.parse(raw || '{}') || {}; } catch { d = {}; }
  const st = { ...idleState(), ...(d.st || {}) };
  if (!PHASES[st.phase]) Object.assign(st, idleState());
  return { cfg: cleanCfg(d.cfg), st, today: d.today || {} };
}
// Saltar la fase actual (no cuenta como sesión hecha).
export function skip(st, cfg, now = Date.now()) { const r = advance(st, cfg, now); return { ...r, counted: false }; }
