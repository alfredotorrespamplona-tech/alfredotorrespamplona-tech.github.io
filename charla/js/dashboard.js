// Portada: lo primero que se ve al abrir la app. Resume el día (meta, racha, semana) y lleva
// directo a lo que toca: seguir la charla, repasar, la lección de gramática o el mapa.
import { resumen as pronResumen } from './pronunciacion.js';
import { temaDe } from './colores.js';
import { PIECES } from './escuchar.js';
import { isDue as isTestDue, daysUntilNext } from './nivel.js';
import * as store from './store.js';
import { h, mount, progressBar } from './ui.js';
import { CHARACTERS, rankById } from './data.js';
import * as scoring from './scoring.js';
import * as srs from './srs.js';
import * as G from './grammar.js';
import { deckOf } from './milscreen.js';
import { activeErrors } from './bitacora.js';
import { practiceDays } from './stats.js';
import * as M from './mil.js';
import { speak } from './speech.js';
import * as C from './coach.js';
import { daysLeft, daysText } from './oferta.js';
import * as R from './ruta.js';
import { planBlock, weakBlock } from './rutascreen.js';
import { TECHNIQUES } from './tecnicas.js';
import { themeToggle } from './theme.js';
import { badgeImg } from './badges.js';
import { escena } from './vivo.js';
import { loro } from './loro.js';
import * as D from './desafio.js';
import { firma } from './firma.js';
const TECHNIQUE_COUNT = TECHNIQUES.length;

// ¿Tiene alguna clave de IA? (Groq o DeepSeek). Igual que hasAI de llm.js, sin cargar ese módulo.
const hasAI = st => !!((st.groqKey || '').trim() || (st.apiKey || '').trim());

const DAYS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

export function greeting(now = new Date()) {
  const hr = now.getHours();
  return hr < 5 ? 'Buenas noches' : hr < 12 ? 'Buenos días' : hr < 19 ? 'Buenas tardes' : 'Buenas noches';
}

export function dateLine(now = new Date()) {
  const day = WEEKDAYS[now.getDay()];
  return `${day[0].toUpperCase() + day.slice(1)} ${now.getDate()} de ${MONTHS[now.getMonth()]}`;
}

// Los últimos 7 días (hoy al final): practicó, protegido con 🧊, o nada.
export function weekStrip(s = store.get(), now = new Date()) {
  const { practiced, frozen } = practiceDays(s);
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i, 12);
    const iso = store.todayIso(d);
    out.push({ iso, label: DAYS[d.getDay()], today: i === 0, done: practiced.has(iso), frozen: frozen.has(iso) });
  }
  return out;
}

// Minutos de charla de hoy contra la meta diaria.
export function todayProgress(s = store.get()) {
  const secs = s.daily?.date === store.todayIso() ? s.daily.seconds : 0;
  const goal = s.dailyGoal || 10;
  return { min: Math.floor(secs / 60), goal, pct: Math.min(1, secs / (goal * 60)) };
}

function ring(pct, label, sub) {
  const r = 42, c = 2 * Math.PI * r;
  const svg = `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="${r}" class="ring-track"/>
    <circle cx="50" cy="50" r="${r}" class="ring-fill" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct)).toFixed(1)}"/>
  </svg>`;
  return h('div.dash-ring', { role: 'img', 'aria-label': `${label} ${sub}` }, h('div', { html: svg }), h('div.dash-ring-text', {}, h('b', {}, label), h('small', {}, sub)));
}

// Grupo de fichas con su título (la portada ordenada por lo que se hace).
function group(title, sub, ...tiles) {
  return h('section.dash-group', {}, h('div.dash-group-head', {}, h('h2.dash-title', {}, title), h('small.muted', {}, sub)), h('div.dash-grid', {}, tiles));
}

// tint = color de la ficha del ícono (red, blue, gold, green, violet): solo decora, no indica estado.
// badge = id de su ficha propia (badges.js); si no hay, el ícono de línea en su ficha de color.
function tile({ icon, title, value, sub, onclick, accent, wide, tint = 'red', badge }) {
  return h('button.dash-tile.tema', { class: ['tema-' + temaDe(badge), accent ? 'accent' : '', wide ? 'wide' : ''].join(' ').trim(), onclick },
    h('span.dash-tile-top', {}, badgeImg(badge, 'tile-badge') || h('span.tile-ic', { class: 'tint-' + tint }, icon), h('span', {}, title)),
    h('b.dash-tile-value', {}, value),
    sub ? h('small', {}, sub) : null);
}

// Plan de hoy: lo que conviene hacer cada día, con su estado (hecho o cuánto falta).
export function todayPlan(s = store.get(), now = new Date()) {
  const today = todayProgress(s);
  const iso = store.todayIso(now);
  const mil = M.normalize(s.mil);
  const deck = M.quickCounts(mil, now.getTime(), iso);
  const due = srs.dueCount(s.vocab, now.getTime());
  const items = [
    { key: 'talk', icon: '🎤', title: 'Charlar', done: today.pct >= 1,
      detail: today.pct >= 1 ? `${today.min} min · meta cumplida` : `${today.min} de ${today.goal} min` },
    { key: 'mil', icon: '📇', title: 'Mil palabras', done: deck.toStudy === 0,
      detail: deck.toStudy === 0 ? `al día · sabe ${deck.learned}` : [deck.due && `${deck.due} ${deck.due === 1 ? 'repaso' : 'repasos'}`, deck.fresh && `${deck.fresh} ${deck.fresh === 1 ? 'nueva' : 'nuevas'}`].filter(Boolean).join(' + ') },
    // Escuchar: lo primero que pide el cerebro (input comprensible), una historia al día.
    { key: 'listen', icon: '🎧', title: 'Escuchar', done: (s.escuchar?.today?.date === iso ? s.escuchar.today.count : 0) > 0,
      detail: (s.escuchar?.today?.date === iso ? s.escuchar.today.count : 0) > 0 ? `${s.escuchar.today.count} ${s.escuchar.today.count === 1 ? 'historia' : 'historias'} hoy` : 'una historia corta' },
    // El repaso de su vocabulario solo aparece cuando ya tiene palabras guardadas.
    s.vocab.some(srs.isActive) ? { key: 'review', icon: '🧠', title: 'Repaso', done: due === 0,
      detail: due ? `${due} ${due === 1 ? 'tarjeta' : 'tarjetas'}` : 'nada pendiente' } : null,
  ].filter(Boolean);
  return { items, done: items.filter(i => i.done).length };
}

// Palabra del día: la próxima nueva del mazo (o una de repaso), con su voz y su frase.
async function wordOfDay(box, go) {
  const cards = await M.loadMilCards().catch(() => null);
  if (!cards?.length || !box.isConnected) { box.remove(); return; }
  const mil = M.normalize(store.get().mil);
  const fresh = cards.find(c => !mil.cards[c.id]);
  const c = fresh || cards[(new Date().getDate() * 37) % cards.length];
  const audio = (text, rate = 0.9) => () => speak(text, { rate, character: { voice: { gender: 'female' } } });
  box.replaceChildren(
    h('div.dash-wod-head', {}, h('small', {}, fresh ? `Palabra nueva #${c.id}` : `Para recordar #${c.id}`),
      h('button.tiny', { onclick: go.mil }, 'Estudiar →')),
    h('div.dash-wod-word', {}, h('b', {}, c.front), h('button.icon', { 'aria-label': 'Escuchar la palabra', onclick: audio(c.word, 0.8) }, '🔊')),
    h('div.muted', {}, c.defs.join(' · ')),
    c.sentence ? h('div.dash-wod-ex', {}, h('span', {}, c.sentence), h('button.icon', { 'aria-label': 'Escuchar la frase', onclick: audio(c.sentence) }, '🔊')) : null,
    c.translation ? h('small.muted', {}, c.translation) : null);
  box.classList.remove('hidden');
}

// Técnicas: «Las 5 de hoy» hechas, o cuántas técnicas ya probó.
export function techLabel(s = store.get()) {
  const t = s.tecnicas || {};
  const today = t.today?.date === store.todayIso() ? (t.today.steps || []).length : 0;
  if (today) return `Hoy: ${today}/3`;
  const tried = Object.keys(t.done || {}).filter(k => !k.includes(':')).length;
  return tried ? `${tried} probadas` : `${TECHNIQUE_COUNT} técnicas`;
}

// Grabarse, diario y sonidos parecidos (v45).
export function clipsLabel(s = store.get()) {
  const n = (s.practica?.clips || []).length;
  return n ? `${n} ${n === 1 ? 'grabación' : 'grabaciones'}` : 'Empezar';
}
export function diaryLabel(s = store.get(), now = new Date()) {
  const list = s.practica?.diary || [];
  if (list.some(e => store.todayIso(new Date(e.at)) === store.todayIso(now))) return 'Hoy ✓';
  return list.length ? `${list.length} ${list.length === 1 ? 'día' : 'días'}` : 'Empezar';
}
// v97: la ficha de Pronunciación: su última prueba o, si no la hizo, cómo le va con los pares.
export function pronLabel(s = store.get()) {
  const r = pronResumen(s.pron, s.practica?.pairs || {});
  return r.pct != null ? `${r.pct} % se le entiende` : pairsLabel(s) === '13 grupos de sonidos' ? 'Empezar' : pairsLabel(s);
}
export function pairsLabel(s = store.get()) {
  const p = s.practica?.pairs || {};
  let ok = 0, n = 0;
  for (const g of Object.values(p)) for (const m of ['hear', 'say']) { ok += g[m]?.[0] || 0; n += g[m]?.[1] || 0; }
  return n ? `${Math.round((ok / n) * 100)} % bien` : '13 grupos de sonidos';
}

// Su oferta de trabajo (v46): la más próxima, o cuántas tiene.
export function offerLabel(s = store.get(), now = new Date()) {
  const list = s.ofertas || [];
  if (!list.length) return { value: 'Pegue el aviso', sub: 'preguntas de ese trabajo y su guion' };
  const next = C.upcomingOffer(s, now);
  const o = next ? next.offer : list[0];
  const n = daysLeft(o, now);
  return { value: o.role || 'Su oferta', sub: n != null && n >= 0 ? `entrevista ${daysText(n)}` : `${list.length} ${list.length === 1 ? 'oferta' : 'ofertas'} · su guion` };
}

// v92: el desafío diario en la portada (por si cerró la ventana con ✕).
function desafioCard(s, now, go) {
  const d = D.estado(s), m = D.mision(d.n, d.start), hecha = D.hechaHoy(s, now);
  return h('button.card.dash-desafio', { class: hecha ? 'hecha' : '', onclick: go.desafio },
    h('span.dash-desafio-ic', {}, hecha ? '🏆' : '⚡'),
    h('span', {}, h('b', {}, hecha ? 'Desafío de hoy cumplido' : `Desafío diario · misión ${d.n + 1}`),
      h('small', {}, hecha ? `Mañana: ${m.hoy.title}` : d.paso ? `Va en el ejercicio ${d.paso + 1} de ${D.PASOS}: ${m.hoy.title}` : `${D.PASOS} ejercicios: ${m.hoy.title}`)),
    h('span.dash-go', {}, '›'));
}

// go = { desafio, map, resume, review, grammar, essentials, vocab, errors, stats, settings, mil, tecnicas, listen, mock, nivel, coach, ofertas }
export function dashboard(go) {
  const s = store.get();
  const now = new Date();
  const today = todayProgress(s);
  const streak = scoring.streakStatus(now);
  const due = srs.dueCount(s.vocab);
  const best = s.grammar?.best || {};
  const lesson = G.nextLesson(store.reachRank(s) === 6 ? 6 : s.rank, best);
  const passed = G.LESSONS.filter(l => (best[l.id] || 0) >= G.PASS).length;
  const errors = activeErrors(s).length;
  const draft = s.draft && CHARACTERS[s.draft.characterId] ? s.draft : null;
  const week = weekStrip(s, now);
  const doneGoal = today.pct >= 1;
  const plan = todayPlan(s, now);
  // Plan de hoy (v46): primero lo que eligió el entrenador para hoy (foco del día y lo que piden sus datos);
  // después lo de todos los días (escuchar y palabras). La charla ya está en el botón grande de arriba.
  const errorsNow = activeErrors(s);
  const tasks = C.todayTasks(now, { errors: errorsNow, testDue: isTestDue(s.nivel?.tests || [], now.getTime()) })
    .map(t => ({ ...C.describe(t, store.get(), now, { errors: errorsNow }), key: t.key, arg: t.arg, coach: true }));
  const base = plan.items.filter(it => it.key !== 'talk' && !(it.key === 'listen' && tasks.some(t => t.key === 'listen2')));
  // v52: el primer paso de cada día es el siguiente de su ruta por niveles.
  R.syncRoute();
  const rp = R.nextStepInfo(store.get());
  const unit = rp.next ? rp.route.units.find(u => u.n === rp.next.unit) : null;
  const rutaRow = rp.next ? [{ icon: '🧭', title: 'Un paso de su ruta', detail: `${rp.code} · ${rp.next.title}`, done: R.doneToday(store.get(), store.todayIso(now)) > 0, key: 'ruta' }] : [];
  const rows = [...rutaRow, ...tasks, ...base];
  const rowsDone = rows.filter(r => r.done).length;
  const weekSum = C.weekSummary(store.get().activity, now);
  const mil = M.normalize(s.mil);
  const deck = M.quickCounts(mil, now.getTime(), store.todayIso(now));
  const frases = M.quickCounts(deckOf('frases', s), now.getTime(), store.todayIso(now));
  const planGo = { talk: draft ? () => go.resume(draft) : go.map, mil: go.mil, review: go.review, listen: go.listen, ruta: go.rutaNext };
  const mocks = s.entrevista?.mocks || [];
  const lastMock = mocks[mocks.length - 1];
  const tests = s.nivel?.tests || [];
  const lastTest = tests[tests.length - 1];
  const testDue = isTestDue(tests, now.getTime());
  const wod = h('section.card.dash-wod.tema.tema-sol.hidden');
  wordOfDay(wod, go);

  const cta = draft
    ? h('button.primary.dash-cta', { onclick: () => go.resume(draft) },
      h('span', {}, `▶️ Seguir la charla con ${CHARACTERS[draft.characterId].name}`),
      h('small', {}, `${draft.mission?.icon || ''} ${draft.mission?.name || ''}`))
    : h('button.primary.dash-cta', { onclick: go.map },
      h('span', {}, '🎤 Empezar a hablar'),
      h('small', {}, doneGoal ? 'Meta de hoy cumplida: ¡una charla más suma!' : `Le faltan ${Math.max(1, today.goal - today.min)} min para la meta de hoy`));

  mount(h('div.screen.dashboard', {},
    h('header.dash-hero', {},
      escena(),
      h('div.dash-brand', {}, h('img', { src: 'icons/icon-192.png', alt: '', width: 44, height: 44 }), h('span', {}, 'Charla'), themeToggle('on-hero')),
      h('h1', {}, `${greeting(now)}${s.name ? ', ' + s.name : ''}`),
      h('p.dash-date', {}, dateLine(now)),
      h('div.dash-stats', {},
        ring(today.pct, `${today.min}/${today.goal}`, 'min hoy'),
        h('div.dash-side', {},
          h('div.dash-stat', {}, h('b', {}, `🔥 ${streak.count}`), h('small', {}, streak.count === 1 ? 'día seguido' : 'días seguidos')),
          h('div.dash-stat', {}, h('b', {}, `⭐ ${s.points}`), h('small', {}, 'puntos')),
          h('div.dash-stat', {}, h('b', {}, String(s.history.length)), h('small', {}, s.history.length === 1 ? 'charla' : 'charlas')))),
      loro(now)),
    // v102: el curso arriba de todo, como Busuu: la unidad en la que va, sus lecciones en fila y «Continuar».
    h('section.card.dash-ruta.tema.tema-verde', {},
      h('div.dash-week-head', {}, h('b.with-badge', {}, badgeImg('ruta', 'mini-badge'), `Mi ruta · nivel ${rp.code}`), h('small.muted', {}, `${rp.count} de ${rp.total} pasos`)),
      progressBar(rp.pct, rp.count === rp.total ? 'var(--good)' : ''),
      unit ? h('p.ruta-unit-name', {}, h('b', {}, `Unidad ${unit.n} de ${rp.route.units.length}`), ` · ${unit.title}`)
        : rp.next ? h('p.ruta-unit-name', {}, h('b', {}, 'Final del nivel')) : null,
      unit ? h('div.dash-days.ruta-strip', {}, unit.steps.map((st, k) => {
        const done = rp.done.has(st.id), toca = st.id === rp.next.id;
        return h('div.dash-day', { class: [done ? 'done' : '', toca ? 'today' : ''].join(' '), title: st.title, 'aria-label': `${k + 1}. ${st.title}${done ? ': hecho' : toca ? ': le toca' : ''}` },
          h('span', {}, String(k + 1)), h('i', {}, done ? '✓' : st.icon));
      })) : null,
      rp.next ? h('button.primary.wide.ruta-continue', { onclick: go.rutaNext },
        h('span', {}, '▶ Continuar'), h('small', {}, `${R.focusOf(rp.next)}: ${rp.next.title} · ≈ ${R.STEP_MIN[rp.next.kind]} min`)) : h('p', {}, `🎉 Terminó la ruta de ${rp.code}.`),
      planBlock(store.get(), rp, rp.code, () => dashboard(go)),
      weakBlock(store.get(), id => go.rutaStep({ kind: 'topic', ref: id })),
      h('button.link', { onclick: go.ruta }, 'Ver toda la ruta por niveles')),
    cta,
    draft ? h('button.secondary.wide.dash-map', { onclick: go.map }, '🗺️ Ir al mapa de la ciudad') : null,
    desafioCard(store.get(), now, go),
    h('section.card.dash-plan.tema.tema-rosa', {},
      h('div.dash-week-head', {}, h('b', {}, 'Plan de hoy'), h('small.muted', {}, rowsDone === rows.length ? '¡Todo listo! 🎉' : `${rowsDone} de ${rows.length} listo`)),
      h('small.muted.dash-focus', {}, `Foco de hoy: ${C.focusName(now).toLowerCase()} · el plan cambia según sus errores y lo que deja de hacer`),
      rows.map(it => h('button.dash-plan-row', { class: [it.done ? 'done' : '', it.coach ? 'coach' : ''].join(' '), onclick: it.coach ? () => go.coach?.(it.key, it.arg) : planGo[it.key] },
        h('span.dash-check', {}, it.done ? '✓' : ''),
        h('span.dash-plan-text', {}, h('b', {}, `${it.icon} ${it.title}`), h('small', {}, it.detail)),
        h('span.dash-go', {}, it.done ? '' : '›')))),
    wod,
    h('section.card.dash-week.tema.tema-azul', {},
      h('div.dash-week-head', {}, h('b', {}, 'Esta semana'), h('small.muted', {}, `${week.filter(d => d.done).length} de 7 días`)),
      h('div.dash-days', {}, week.map(d => h('div.dash-day', { class: [d.done ? 'done' : '', d.frozen ? 'frozen' : '', d.today ? 'today' : ''].join(' ') },
        h('span', {}, d.label), h('i', {}, d.done ? '✓' : d.frozen ? '🧊' : '')))),
      h('p.dash-week-text', {}, weekSum.text),
      weekSum.total ? h('div.dash-skills', {}, weekSum.rows.map(r => h('div.dash-skill', { class: r.now ? '' : 'zero' },
        h('span', {}, `${r.icon} ${r.name}`), h('b', {}, String(r.now)),
        h('small', {}, r.now > r.before ? `▲ ${r.now - r.before}` : r.now < r.before ? `▼ ${r.before - r.now}` : '=')))) : null),
    group('Escuchar y hablar', 'Oír mucho y responder en voz alta',
      tile({ icon: '🎧', tint: 'blue', title: 'Escuchar', value: `${Object.keys(s.escuchar?.done || {}).length}/${PIECES.length}`, sub: 'historias y diálogos', badge: 'listen', onclick: go.listen }),
      tile({ icon: '💼', tint: 'gold', title: 'Simulacro', value: lastMock ? `${lastMock.overall}/100` : 'Entrevista', sub: lastMock ? `${mocks.length} ${mocks.length === 1 ? 'hecho' : 'hechos'} · con nota` : '15 min con nota', badge: 'mock', onclick: go.mock }),
      tile({ icon: '📄', tint: 'green', title: 'Su oferta', ...offerLabel(s, now), badge: 'ofertas', onclick: go.ofertas }),
      tile({ icon: '🚀', tint: 'red', title: 'Técnicas', value: techLabel(s), sub: 'dictado, sombra, un minuto…', badge: 'tecnicas', onclick: go.tecnicas })),
    group('Oírse, escribir y pronunciar', 'Pulir lo que dice: grabarse, escribir y separar sonidos',
      tile({ icon: '🎙', tint: 'red', title: 'Grabarse', value: clipsLabel(s), sub: 'oírse y comparar', badge: 'grabarse', onclick: go.grabarse }),
      tile({ icon: '✍', tint: 'green', title: 'Diario', value: diaryLabel(s, now), sub: 'escribir y corregir', badge: 'diario', onclick: go.diario }),
      tile({ icon: '🗣', tint: 'blue', title: 'Pronunciación', value: pronLabel(s), sub: 'Cada palabra en color, pares, acento, su prueba semanal…', badge: 'pronunciacion', onclick: () => go.pronunciacion(), wide: true })),
    group('Palabras y frases', 'Lo que se repasa cada día',
      tile({ icon: '📇', tint: 'violet', title: 'Mil palabras', value: `${deck.learned}/${deck.total}`, sub: deck.toStudy ? `${deck.toStudy} para hoy` : 'al día', badge: 'mil', onclick: go.mil, accent: deck.toStudy > 0 }),
      tile({ icon: '🧠', tint: 'violet', title: 'Repaso', value: due ? `${due} ${due === 1 ? 'tarjeta' : 'tarjetas'}` : 'Al día', sub: due ? 'Le toca hoy' : 'Nada pendiente', badge: 'review', onclick: go.review, accent: due > 0 }),
      tile({ icon: '📚', tint: 'green', title: 'Frases', value: `${frases.learned}/${frases.total}`, sub: frases.toStudy ? `${frases.toStudy} para hoy` : 'al día', badge: 'essentials', onclick: go.essentials, accent: frases.toStudy > 0 }),
      tile({ icon: '📖', tint: 'green', title: 'Vocabulario', value: String(s.vocab.filter(v => !v.archived).length), sub: 'palabras guardadas', badge: 'vocab', onclick: go.vocab })),
    group('Gramática', 'Armar bien la frase, pieza por pieza',
      tile({ icon: '🧱', tint: 'red', title: 'Gramática', value: lesson ? lesson.title : '¡Todo aprobado!', sub: `${passed}/${G.LESSONS.length} lecciones`, badge: 'grammar', onclick: go.grammar }),
      tile({ icon: '🎓', tint: 'blue', title: 'Por nivel', value: `Nivel ${rankById(s.rank).code}`, sub: 'contenido de A1 a C2', badge: 'levels', onclick: go.levels })),
    group('Su progreso', 'Cómo va y qué le falta',
      tile({ icon: '📏', tint: 'green', title: 'Su nivel', value: lastTest ? lastTest.label : 'Prueba', sub: testDue ? 'le toca este mes' : `próxima en ${daysUntilNext(tests, now.getTime())} días`, badge: 'nivel', onclick: go.nivel, accent: testDue && !!lastTest, wide: true }),
      tile({ icon: '📒', tint: 'gold', title: 'Mis errores', value: errors ? `${errors} activos` : 'Ninguno', sub: 'su bitácora', badge: 'errors', onclick: go.errors }),
      tile({ icon: '📊', tint: 'blue', title: 'Estadísticas', value: `${s.history.length}`, sub: 'charlas en total', badge: 'stats', onclick: go.stats })),
    h('div.dash-footer', {},
      h('button.link', { onclick: go.map }, '🗺️ Mapa'),
      h('button.link', { onclick: go.settings }, '⚙️ Ajustes')),
    firma(),
    !hasAI(s.settings) ? h('p.warn', {}, '⚠️ Falta su clave de IA (Groq gratis o DeepSeek): vaya a Ajustes.') : null));
}
