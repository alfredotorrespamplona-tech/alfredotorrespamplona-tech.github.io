// Ruta por niveles (v52): todo lo que la app ya tiene, ordenado en pasos para avanzar de A1 a C2 sin perderse.
// Cada nivel se divide en unidades. Cada unidad sigue el mismo orden, que es el que más rápido fija el inglés:
//   1. 📖 un tema de gramática (entenderlo en español primero, practicarlo, decirlo),
//   2. 💬 las frases o palabras que van con el nivel (paquetes de frases, vocabulario, Mil palabras, verbos),
//   3. 📖 un segundo tema de gramática,
//   4. 🚀 una técnica para aprender más rápido (elegida para ese nivel),
//   5. 🗣 una charla con la IA para usar lo de la unidad (la IA pregunta y usted responde),
//   6. ✅ el repaso de la unidad (v102, como los de Busuu): preguntas mezcladas de sus temas, con 80 % se cierra.
// Al final del nivel: 📝 el examen. Con 80 % o más, la ruta le propone pasar al siguiente nivel.
// No hay candados (el usuario los pidió quitar): la ruta marca el orden y el siguiente paso, pero todo se abre.
// Sin pantalla: se prueba con node. La pantalla está en rutascreen.js.
import * as store from './store.js';
import { RANKS, rankById } from './data.js';
import * as T from './temario.js';
import * as G from './grammar.js';
import { PACKS, packProgress, learnedIds } from './phrases.js';
import { techniqueById } from './tecnicas.js';

export const LEVELS = RANKS.map(r => r.code);
export const MIL_RANGES = { A1: [1, 300], A2: [301, 600], B1: [601, 1000] };
export const MIL_CHUNK = 50;          // Mil palabras se estudia de a 50 por paso
export const PACK_DONE = 0.8;         // un paquete de frases está hecho con el 80 % aprendido
export const MIL_DONE = 0.8;          // y un tramo de Mil palabras con el 80 % visto
export const CHECK_SIZE = 10;         // preguntas del repaso de cada unidad
export const PACE_DAYS = 14;          // el ritmo para la fecha estimada sale de las últimas 2 semanas

// La técnica de cada unidad, según el nivel: primero oído y boca; después armar frases y responder rápido;
// arriba, pulir y reaccionar. Se repiten en orden si el nivel tiene más unidades.
export const LEVEL_TECHNIQUES = {
  A1: ['pensar', 'dictado', 'sombra', 'sonidos', 'telarana', 'crece', 'prediccion', 'grabarse'],
  A2: ['pensar', 'prediccion', 'crece', 'consigo', 'cuento', 'telarana', 'sombra', 'grabarse'],
  B1: ['responder', 'consigo', 'jam', 'ensenar', 'islas', 'capas', 'diario', 'telarana'],
  B2: ['ensenar', 'ida', 'imprevisto', 'jam', 'telarana', 'diario', 'responder'],
  C1: ['ida', 'ensenar', 'imprevisto', 'capas', 'jam', 'diario'],
  C2: ['ida', 'ensenar', 'imprevisto', 'jam', 'diario'],
};

const short = title => String(title).split(' → ')[0];

// Lo de palabras y frases de un nivel, intercalado: frases, verbos, Mil palabras de a 50, vocabulario.
function wordQueue(code, rankId) {
  const phrases = PACKS.filter(p => p.level === code && (p.group === 'charla' || (p.group === 'cerebro' && p.id !== 'err')));
  const words = PACKS.filter(p => p.level === code && p.group === 'nivel');
  const lessons = G.LESSONS.filter(l => l.rank === rankId);
  const mil = [];
  const range = MIL_RANGES[code];
  if (range) for (let from = range[0]; from <= range[1]; from += MIL_CHUNK) mil.push([from, Math.min(range[1], from + MIL_CHUNK - 1)]);
  const lists = [
    phrases.map(p => ({ kind: 'pack', ref: p.id, icon: p.icon || '💬', title: p.name, sub: 'Para usar ya' })),
    lessons.map(l => ({ kind: 'lesson', ref: l.id, icon: l.icon || '🧩', title: l.title, sub: 'Rompecabezas de verbos' })),
    mil.map(([a, b]) => ({ kind: 'mil', ref: `${a}-${b}`, icon: '📇', title: `Mil palabras: de la ${a} a la ${b}`, sub: 'Las más usadas del inglés' })),
    words.map(p => ({ kind: 'pack', ref: p.id, icon: p.icon || '📖', title: p.name, sub: 'Las palabras del nivel', focus: 'vocab' })),
  ];
  const out = [];
  for (let k = 0; lists.some(l => l.length > k); k++) for (const l of lists) if (l[k]) out.push(l[k]);
  return out;
}

const cache = new Map();
// La ruta de un nivel: { code, rank, units: [{ n, title, steps }], steps (todos, con el examen al final) }.
export function levelRoute(code) {
  if (cache.has(code)) return cache.get(code);
  const rank = RANKS.find(r => r.code === code) || RANKS[0];
  const topics = T.levelTopics(rank.code);
  const nUnits = Math.max(1, Math.ceil(topics.length / 2));
  const queue = wordQueue(rank.code, rank.id);
  const techs = LEVEL_TECHNIQUES[rank.code] || LEVEL_TECHNIQUES.B1;
  const units = [];
  let q = 0;
  for (let u = 0; u < nUnits; u++) {
    const a = topics[2 * u], b = topics[2 * u + 1];
    const take = Math.ceil((queue.length - q) / (nUnits - u));   // reparte las palabras parejo entre las unidades
    const words = queue.slice(q, q + take); q += take;
    const tech = techById(techs[u % techs.length]);
    const steps = [
      a && { kind: 'topic', ref: a.id, icon: a.icon, title: short(a.title), sub: 'Entiéndalo, practíquelo y dígalo' },
      ...words,
      b && { kind: 'topic', ref: b.id, icon: b.icon, title: short(b.title), sub: 'Entiéndalo, practíquelo y dígalo' },
      tech && { kind: 'tech', ref: tech.id, icon: tech.icon, title: tech.name, sub: 'Para aprender más rápido' },
      a && { kind: 'chat', ref: a.id, icon: '🗣', title: `Charla: use «${short(a.title)}»`, sub: 'La IA pregunta y usted responde' },
      a && { kind: 'check', ref: `${rank.code}-${u + 1}`, topics: [a.id, b?.id].filter(Boolean), icon: '✅', title: `Repaso de la unidad ${u + 1}`, sub: `${CHECK_SIZE} preguntas de la unidad: apruebe con ${Math.round(T.PASS * 100)} %` },
    ].filter(Boolean).map((st, k) => ({ ...st, id: `${rank.code}:${u + 1}:${st.kind}:${st.ref}`, unit: u + 1, k }));
    units.push({ n: u + 1, title: [a, b].filter(Boolean).map(t => short(t.title)).join(' · '), steps });
  }
  const exam = { kind: 'exam', ref: rank.code, icon: '📝', title: `Examen de ${rank.code}`, sub: `Apruebe con ${Math.round(T.PASS * 100)} % para pasar a su siguiente nivel`, id: `${rank.code}:exam`, unit: nUnits + 1, k: 0 };
  const route = { code: rank.code, rank, units, exam, steps: [...units.flatMap(x => x.steps), exam] };
  cache.set(code, route);
  return route;
}
const techById = id => techniqueById(id);

// v104 · El enfoque de cada paso en una etiqueta (como las de las lecciones de Busuu: vocabulario, gramática…).
export const FOCUS = { grammar: '📚 Gramática', phrases: '💬 Frases', vocab: '🔤 Vocabulario', tech: '🚀 Técnica', speak: '🗣 Conversación', review: '🔁 Repaso', exam: '🎓 Examen' };
const KIND_FOCUS = { topic: 'grammar', lesson: 'grammar', pack: 'phrases', mil: 'vocab', tech: 'tech', chat: 'speak', check: 'review', exam: 'exam' };
export const focusOf = st => FOCUS[st.focus || KIND_FOCUS[st.kind]] || '';

// La mejor nota guardada de un paso con nota (tema, lección, repaso, examen), o undefined.
export const stepBest = (st, s) => ({ topic: s.temario?.best, lesson: s.grammar?.best, check: s.temario?.unit, exam: s.temario?.exam })[st.kind]?.[st.ref];

// Cuántas veces hizo una técnica (para saber si la hizo DESPUÉS de abrir el paso desde la ruta).
export function techCount(s, id) {
  if (id === 'diario') return s.practica?.diary?.length || 0;
  if (id === 'grabarse') return s.practica?.clips?.length || 0;
  if (id === 'sonidos') return Object.values(s.activity || {}).reduce((n, d) => n + (d?.sounds || 0), 0);
  return s.tecnicas?.done?.[id] || 0;
}

// ¿Está hecho este paso? ctx.learned = learnedIds(s.vocab, s.frases), para no calcularlo en cada paso.
export function stepDone(step, s, ctx = {}) {
  if (s.ruta?.done?.[step.id]) return true;
  switch (step.kind) {
    case 'topic': return (s.temario?.best?.[step.ref] || 0) >= T.PASS;
    case 'lesson': return (s.grammar?.best?.[step.ref] || 0) >= G.PASS;
    case 'pack': {
      const pack = PACKS.find(p => p.id === step.ref);
      if (!pack) return false;
      const pr = packProgress(pack, s.vocab || [], ctx.learned || learnedIds(s.vocab || [], s.frases));
      return pr.total > 0 && pr.learned / pr.total >= PACK_DONE;
    }
    case 'mil': {
      const [from, to] = step.ref.split('-').map(Number);
      let seen = 0;
      for (let id = from; id <= to; id++) if (s.mil?.cards?.[id]) seen++;
      return seen / (to - from + 1) >= MIL_DONE;
    }
    case 'tech': {
      const base = s.ruta?.started?.[step.id];
      return base != null && techCount(s, step.ref) > base;
    }
    case 'chat': return (s.history || []).some(x => x.missionId === `gp-${step.ref}`);
    case 'check': return (s.temario?.unit?.[step.ref] || 0) >= T.PASS || (s.temario?.exam?.[step.ref.split('-')[0]] || 0) >= T.PASS;
    case 'exam': return (s.temario?.exam?.[step.ref] || 0) >= T.PASS;
    default: return false;
  }
}

// Avance de un nivel: pasos hechos, el siguiente (el primero sin hacer) y su unidad.
export function routeProgress(code, s) {
  const route = levelRoute(code);
  const ctx = { learned: learnedIds(s.vocab || [], s.frases) };
  const done = new Set(route.steps.filter(st => stepDone(st, s, ctx)).map(st => st.id));
  const next = route.steps.find(st => !done.has(st.id)) || null;
  return { route, done, count: done.size, total: route.steps.length, pct: route.steps.length ? done.size / route.steps.length : 0, next,
    unitsDone: route.units.filter(u => u.steps.every(st => done.has(st.id))).length };
}

// El nivel de la ruta: el de sus charlas (s.rank).
export const currentLevel = s => rankById(s.rank).code;
export function nextLevel(code) {
  const i = LEVELS.indexOf(code);
  return i >= 0 && i + 1 < LEVELS.length ? LEVELS[i + 1] : null;
}

// Pasos que se acaban de completar (por lo que hizo) y todavía no tienen fecha: se anotan con la de hoy, para
// que el plan de hoy sepa si avanzó en la ruta. Devuelve { id: fecha } (vacío si no hay nada nuevo).
export function newlyDone(code, s, iso) {
  const p = routeProgress(code, s);
  const out = {};
  for (const id of p.done) if (!s.ruta?.done?.[id]) out[id] = iso;
  return out;
}
export const doneToday = (s, iso) => Object.values(s.ruta?.done || {}).filter(d => d === iso).length;

// Anota con la fecha de hoy los pasos que se acaban de completar. La primera vez, lo que ya tenía hecho de antes
// se anota como «antes» (para que el plan de hoy no crea que lo hizo hoy).
export function syncRoute(code = currentLevel(store.get())) {
  const s = store.get();
  const seeded = !!s.ruta?.seeded?.[code];
  const fresh = newlyDone(code, s, seeded ? store.todayIso() : 'antes');
  if (!Object.keys(fresh).length && seeded) return;
  store.update(x => { x.ruta.done = { ...x.ruta.done, ...fresh }; x.ruta.seeded = { ...(x.ruta.seeded || {}), [code]: true }; });
}

// v102 (plan de estudio, como Busuu): cuándo terminaría el nivel al ritmo de las últimas 2 semanas.
// { days, date, perWeek }; perWeek = 0 si todavía no hay ritmo (entonces calcula con un paso al día). null si terminó.
export function finishEstimate(p, s, now = new Date()) {
  const left = p.total - p.count;
  if (left <= 0) return null;
  const from = new Date(now); from.setDate(from.getDate() - (PACE_DAYS - 1));
  const since = store.todayIso(from);
  const recent = Object.values(s.ruta?.done || {}).filter(d => d !== 'antes' && d >= since).length;
  const perDay = recent ? recent / PACE_DAYS : 1;
  const days = Math.ceil(left / perDay);
  const date = new Date(now); date.setDate(date.getDate() + days);
  return { days, date, perWeek: Math.round(recent / PACE_DAYS * 7) };
}

// v103 (como Busuu, «≈ N min» en cada lección): lo que suele llevar cada tipo de paso, en minutos.
export const STEP_MIN = { topic: 10, pack: 5, lesson: 5, mil: 8, tech: 5, chat: 5, check: 5, exam: 10 };

// v103 · Plan de estudio (como el de Busuu): a qué nivel quiere llegar, qué días estudia y cuántos minutos
// (su meta diaria). Suma los minutos de los pasos que le faltan, de su nivel hasta la meta, y los reparte en
// sus días. { target, left (minutos), date (null si ya llegó) }; null sin plan.
export function planEstimate(s, now = new Date()) {
  const plan = s.plan || {};
  const days = (plan.days || []).filter(d => d >= 0 && d <= 6);
  const from = LEVELS.indexOf(currentLevel(s)), to = LEVELS.indexOf(plan.target);
  if (!days.length || from < 0 || to < 0) return null;
  if (to < from) return { target: plan.target, left: 0, date: null };   // ya pasó de nivel: plan cumplido
  const ctx = { learned: learnedIds(s.vocab || [], s.frases) };
  let left = 0;
  for (const code of LEVELS.slice(from, to + 1)) for (const st of levelRoute(code).steps) if (!stepDone(st, s, ctx)) left += STEP_MIN[st.kind] || 5;
  if (!left) return { target: plan.target, left, date: null };
  const perDay = s.dailyGoal || 10;
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  // shortcut: tope de 10 años de calendario; con 5 min a la semana A1→C2 no llega antes, y entonces se muestra ese tope.
  for (let mins = left, i = 0; i < 3660; i++) {
    if (days.includes(date.getDay()) && (mins -= perDay) <= 0) break;
    date.setDate(date.getDate() + 1);
  }
  return { target: plan.target, left, date };
}

// Semana N del plan (cuenta desde que lo armó) y cuántos días estudió esa semana, hasta su meta de días.
// Cuenta cualquier día, no solo los elegidos (Busuu cuenta los minutos de la semana sin mirar qué día).
// practiced = días con estudio (AAAA-MM-DD); secs = segundos de estudio por día (studySecs) → mins de la semana.
export function planWeek(plan, practiced, now = new Date(), secs = {}) {
  if (!plan?.start || !plan.days?.length) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  const [y, m, d] = plan.start.split('-').map(Number);
  const start = new Date(y, m - 1, d, 12);
  const n = Math.max(0, Math.floor(Math.round((today - start) / 864e5) / 7));
  let done = 0, total = 0;
  for (let k = 0; k < 7; k++) {
    const day = new Date(start); day.setDate(start.getDate() + 7 * n + k);
    if (day > today) break;
    const iso = store.todayIso(day);
    if (practiced.has(iso)) done++;
    total += secs[iso] || 0;
  }
  return { n: n + 1, done: Math.min(done, plan.days.length), goal: plan.days.length, mins: Math.floor(total / 60) };
}

// v104 · Segundos de estudio por día (lo que suma a la meta diaria). Hoy manda también el contador del día,
// que trae lo estudiado antes de v104.
export function studySecs(s, today = store.todayIso()) {
  const out = {};
  for (const [k, v] of Object.entries(s.activity || {})) if (v?.secs > 0) out[k] = v.secs;
  if (s.daily?.date === today) out[today] = Math.max(out[today] || 0, s.daily.seconds || 0);
  return out;
}

// v103 · Temas flojos (los «Weak topics» de Busuu): los de gramática que ya intentó y todavía no aprobó, los peores primero.
// v104 · Sus temas por fuerza (los «weak / medium / strong» de Busuu), de la nota más baja a la más alta:
// flojo sin aprobar, medio entre el 80 y el 90 %, fuerte con 90 % o más. Solo los temas que ya practicó.
// shortcut: la fuerza no baja con el tiempo (no se guarda cuándo practicó cada tema); para eso, fecha por tema.
export const STRONG = 0.9;
export function topicStrength(s) {
  const best = s.temario?.best || {};
  const out = { weak: [], medium: [], strong: [] };
  for (const t of T.TOPICS.filter(t => best[t.id] != null).sort((a, b) => best[a.id] - best[b.id]))
    out[best[t.id] < T.PASS ? 'weak' : best[t.id] < STRONG ? 'medium' : 'strong'].push(t);
  return out;
}

export function weakTopics(s, max = 3) {
  const best = s.temario?.best || {};
  return T.TOPICS.filter(t => best[t.id] != null && best[t.id] < T.PASS).sort((a, b) => best[a.id] - best[b.id]).slice(0, max);
}

// Lo que se ve en la portada: el siguiente paso de su nivel.
export function nextStepInfo(s = store.get()) {
  const code = currentLevel(s);
  return { code, ...routeProgress(code, s) };
}
