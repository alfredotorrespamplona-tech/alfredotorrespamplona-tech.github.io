// Ruta por niveles (v52): todo lo que la app ya tiene, ordenado en pasos para avanzar de A1 a C2 sin perderse.
// Cada nivel se divide en unidades. Cada unidad sigue el mismo orden, que es el que más rápido fija el inglés:
//   1. 📖 un tema de gramática (entenderlo en español primero, practicarlo, decirlo),
//   2. 💬 las frases o palabras que van con el nivel (paquetes de frases, vocabulario, Mil palabras, verbos),
//   3. 📖 un segundo tema de gramática,
//   4. 🚀 una técnica para aprender más rápido (elegida para ese nivel),
//   5. 🗣 una charla con la IA para usar lo de la unidad (la IA pregunta y usted responde).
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
    phrases.map(p => ({ kind: 'pack', ref: p.id, icon: p.icon || '💬', title: p.name, sub: 'Frases para usar ya' })),
    lessons.map(l => ({ kind: 'lesson', ref: l.id, icon: l.icon || '🧩', title: l.title, sub: 'Rompecabezas de verbos' })),
    mil.map(([a, b]) => ({ kind: 'mil', ref: `${a}-${b}`, icon: '📇', title: `Mil palabras: de la ${a} a la ${b}`, sub: 'Las más usadas del inglés' })),
    words.map(p => ({ kind: 'pack', ref: p.id, icon: p.icon || '📖', title: p.name, sub: 'Vocabulario del nivel' })),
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
      a && { kind: 'topic', ref: a.id, icon: a.icon, title: short(a.title), sub: 'Gramática: entiéndalo y dígalo' },
      ...words,
      b && { kind: 'topic', ref: b.id, icon: b.icon, title: short(b.title), sub: 'Gramática: entiéndalo y dígalo' },
      tech && { kind: 'tech', ref: tech.id, icon: tech.icon, title: tech.name, sub: 'Técnica para aprender más rápido' },
      a && { kind: 'chat', ref: a.id, icon: '🗣', title: `Charla: use «${short(a.title)}»`, sub: 'La IA pregunta y usted responde' },
    ].filter(Boolean).map((st, k) => ({ ...st, id: `${rank.code}:${u + 1}:${st.kind}:${st.ref}`, unit: u + 1, k }));
    units.push({ n: u + 1, title: [a, b].filter(Boolean).map(t => short(t.title)).join(' · '), steps });
  }
  const exam = { kind: 'exam', ref: rank.code, icon: '📝', title: `Examen de ${rank.code}`, sub: `Apruebe con ${Math.round(T.PASS * 100)} % para pasar a su siguiente nivel`, id: `${rank.code}:exam`, unit: nUnits + 1, k: 0 };
  const route = { code: rank.code, rank, units, exam, steps: [...units.flatMap(x => x.steps), exam] };
  cache.set(code, route);
  return route;
}
const techById = id => techniqueById(id);

// Cuántas veces hizo una técnica (para saber si la hizo DESPUÉS de abrir el paso desde la ruta).
export function techCount(s, id) {
  if (id === 'diario') return s.practica?.diary?.length || 0;
  if (id === 'grabarse') return s.practica?.clips?.length || 0;
  if (id === 'sonidos') return Object.values(s.activity || {}).reduce((n, d) => n + (d?.sounds || 0), 0);
  return s.tecnicas?.done?.[id] || 0;
}

// ¿Está hecho este paso? ctx.learned = learnedIds(s.vocab), para no calcularlo en cada paso.
export function stepDone(step, s, ctx = {}) {
  if (s.ruta?.done?.[step.id]) return true;
  switch (step.kind) {
    case 'topic': return (s.temario?.best?.[step.ref] || 0) >= T.PASS;
    case 'lesson': return (s.grammar?.best?.[step.ref] || 0) >= G.PASS;
    case 'pack': {
      const pack = PACKS.find(p => p.id === step.ref);
      if (!pack) return false;
      const pr = packProgress(pack, s.vocab || [], ctx.learned || learnedIds(s.vocab || []));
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
    case 'exam': return (s.temario?.exam?.[step.ref] || 0) >= T.PASS;
    default: return false;
  }
}

// Avance de un nivel: pasos hechos, el siguiente (el primero sin hacer) y su unidad.
export function routeProgress(code, s) {
  const route = levelRoute(code);
  const ctx = { learned: learnedIds(s.vocab || []) };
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

// Lo que se ve en la portada: el siguiente paso de su nivel.
export function nextStepInfo(s = store.get()) {
  const code = currentLevel(s);
  return { code, ...routeProgress(code, s) };
}
