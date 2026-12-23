// Temario completo de gramática por nivel (A1…C2). Junta los temas de temario-a/b/c.js y prepara lo que se hace
// con ellos: práctica de cada tema, examen del nivel y una charla con la IA enfocada en un tema.
// Sin pantallas (están en temarioscreen.js): se prueba con node.
import { A1, A2 } from './temario-a.js';
import { B1, B2 } from './temario-b.js';
import { C1, C2 } from './temario-c.js';
import { makeTopic } from './topics.js';
import { normalize, localCheck } from './drills.js';

export const LEVELS = { A1, A2, B1, B2, C1, C2 };
export const CODES = Object.keys(LEVELS);
export const PASS = 0.8;        // nota para dar un tema o un examen por aprobado

// v104 · Estrellas de una nota (como al terminar una lección de Busuu): 3 sin errores, 2 aprobado, 1 a medio camino.
// Sirve también para las lecciones de piezas (grammar.js usa el mismo 80 %).
export const starsFor = p => p >= 1 ? 3 : p >= PASS ? 2 : p >= 0.5 ? 1 : 0;
// Al repetir algo ya hecho: su mejor nota antes de empezar y, al final, si la superó. prev = la nota de antes.
const pc = x => Math.round(x * 100);
export const beatAsk = prev => prev == null ? '' : pc(prev) >= 100
  ? '🏁 Su mejor nota: 100 % · ¿Lo repite sin errores?'
  : `🏁 Su mejor nota: ${pc(prev)} % · ¿Puede superarla?`;
export function beatLine(prev, now) {
  if (prev == null) return '';
  if (pc(now) > pc(prev)) return `🏆 ¡Nuevo récord! Antes tenía ${pc(prev)} %.`;
  if (pc(now) === pc(prev)) return `Igualó su mejor nota (${pc(prev)} %).`;
  return `Su mejor nota sigue en ${pc(prev)} %. Cada intento lo afirma.`;
}
export const EXAM_SIZE = 20;    // preguntas del examen del nivel
export const SAY_SIZE = 6;      // frases por ronda de «Dígalo usted»

export const TOPICS = CODES.flatMap((level, li) => LEVELS[level].map((t, i) => ({ ...t, level, rank: li + 1, order: i })));
const BY_ID = new Map(TOPICS.map(t => [t.id, t]));
export const topicById = id => BY_ID.get(id);
export const levelTopics = code => TOPICS.filter(t => t.level === code);

// Pregunta de práctica: la frase en español, la inglesa con ___, la respuesta, 2 opciones falsas y el porqué.
export const asQuestion = ([es, en, answer, wrong, why], topic = null) =>
  ({ es, en, answer, wrong, why: why || '', topic: topic?.id || null, full: en.replace('___', answer) });

const low = t => String(t || '').trim().toLowerCase();
export function validQuestion(q) {
  if (!q || typeof q.es !== 'string' || typeof q.en !== 'string' || typeof q.answer !== 'string') return false;
  if (!q.es.trim() || !q.answer.trim() || q.en.split('___').length !== 2) return false;
  if (!Array.isArray(q.wrong) || q.wrong.length !== 2) return false;
  if (q.why != null && (typeof q.why !== 'string' || q.why.length > 220)) return false;
  const opts = [q.answer, ...q.wrong].map(low);
  return opts.every(Boolean) && new Set(opts).size === 3 && q.en.length < 220 && q.es.length < 220;
}

// Por qué es esa la respuesta: el de la pregunta. Si no lo trae (p. ej. la IA no lo mandó), el error típico
// del tema que corresponde a lo que eligió; si no hay ninguno, vacío.
export function explain(q, chosen = '', topic = topicById(q?.topic)) {
  if (q?.why) return q.why;
  const c = low(chosen), a = low(q?.answer);
  const trap = c && topic?.traps.find(([wrong, right]) => low(wrong).includes(c) && low(right).includes(a));
  return trap ? trap[2] : '';
}

export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export const practiceSet = (topic, rnd = Math.random) => shuffle(topic.quiz.map(q => asQuestion(q, topic)), rnd);

// ---- «Dígalo usted»: ve la frase en español y la dice (o la escribe) entera en inglés ----
export const saySet = (topic, n = SAY_SIZE, rnd = Math.random) => practiceSet(topic, rnd).slice(0, n);

// ¿Está la parte clave (la respuesta) dentro de lo que dijo? Con contracciones y números ya abiertos.
export function hasPiece(said, piece) {
  const s = ` ${normalize(said)} `, p = normalize(piece);
  return !!p && s.includes(` ${p} `);
}

// Revisa la frase dicha: cuenta como bien solo si es la misma frase (aunque use contracciones o números).
// close: le sobra o le falta una palabra. No cuenta, porque suele ser justo el error típico («if you would
// lost»); si el teléfono entendió mal, la persona puede marcarla como bien. key: la parte clave está.
export function sayCheck(q, said) {
  const c = localCheck(q.full, said || '');
  return { ok: c.result === 'exact', close: c.result === 'close', key: hasPiece(said || '', q.answer), score: c.score };
}

// La pista: la frase en inglés con la parte clave escondida.
export const sayHint = q => q.en.replace('___', '…');

// ---- v107 · Ejercicios como en Busuu: cada pregunta del tema se practica de una forma distinta ----
// kind: 'choice' (elegir lo que falta), 'listen' (oír y elegir lo que oyó), 'tf' (¿está bien o tiene un error?),
// 'order' (ordenar las palabras), 'type' (escribir lo que falta). Sin kind, runQuiz lo trata como 'choice'.
// v108: 'spot' (tocar la palabra que está mal), 'dictation' (oír y escribir la frase entera) y 'speak' (oírla y repetirla).
const KIND_ORDER = ['match', 'choice', 'listen', 'tf', 'spot', 'order', 'type', 'dictation', 'speak', 'dialog'];   // reconocer → armar → producir
const KIND_CYCLE = ['choice', 'listen', 'tf', 'order', 'type', 'spot', 'dictation', 'speak'];   // 10 preguntas → todas; elegir y oír, dos veces
const pieces = full => String(full || '').trim().replace(/[.!?]+$/, '').split(/\s+/).filter(Boolean);
export const canOrder = q => { const n = pieces(q.full).length; return n >= 3 && n <= 10; };

// Al oído no se distinguen: con estas opciones, «oír y elegir» sería adivinar (their/there/they're…).
const SOUNDALIKE = ["there their they're", "your you're", "its it's", "whose who's", 'to too two', 'for four', 'by buy bye',
  'no know', 'hear here', 'one won', 'our hour', 'weather whether', 'wood would', 'right write', 'new knew', 'past passed', 'aloud allowed']
  .map(g => new Set(g.split(' ')));
export function canHear(q) {
  const o = [q.answer, ...q.wrong].map(x => low(x).replace(/[’‘]/g, "'"));
  return !o.some((a, i) => o.some((b, j) => j > i && SOUNDALIKE.some(g => g.has(a) && g.has(b))));
}
const FITS = { order: canOrder, listen: canHear };
const anyOf = (list, rnd) => list[Math.floor(rnd() * list.length)];

export function withKinds(items, rnd = Math.random) {
  const want = items.map((_, i) => KIND_CYCLE[i % KIND_CYCLE.length]);
  const left = shuffle(items, rnd);
  // Primero los turnos que piden algo de la frase (ordenar, oír); si ninguna sirve, ese turno pasa a elegir.
  const picked = [...want].sort((a, b) => !!FITS[b] - !!FITS[a]).map(k => {
    const j = FITS[k] ? left.findIndex(FITS[k]) : 0;
    return j < 0 ? ['choice', left.shift()] : [k, left.splice(j, 1)[0]];
  });
  let tf = rnd() < 0.5 ? 0 : 1;
  const out = picked.map(([kind, q]) => {
    // Verdadero/falso: la mitad de las veces la frase bien hecha; la otra, con una opción equivocada en el hueco.
    if (kind === 'tf') { const right = tf++ % 2 === 0; return { ...q, kind, right, shown: right ? q.full : q.en.replace('___', anyOf(q.wrong, rnd)) }; }
    // La palabra que está mal: siempre con una opción equivocada en el hueco.
    if (kind === 'spot') { const slip = anyOf(q.wrong, rnd); return { ...q, kind, slip, shown: q.en.replace('___', slip) }; }
    return { ...q, kind };
  });
  return out.sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));
}

// Tocar la palabra que está mal: las palabras de la frase y cuáles son las culpables (las de la opción equivocada
// que no están en la respuesta; si son las mismas palabras en otro orden, todas las de la opción).
const bare = w => low(w).replace(/[’‘]/g, "'").replace(/[^a-z0-9']/g, '');
export function spotWords(q) {
  const from = q.en.indexOf('___'), to = from + q.slip.length;
  const words = [...q.shown.matchAll(/\S+/g)].map(m => ({ w: m[0], a: m.index, b: m.index + m[0].length }));
  const key = new Set(q.answer.split(/\s+/).map(bare));
  const span = words.map((x, k) => (x.a < to && x.b > from ? k : -1)).filter(k => k >= 0);
  const bad = span.filter(k => !key.has(bare(words[k].w)));
  return { words: words.map(x => x.w), bad: bad.length ? bad : span };
}

// Emparejar: los ejemplos del tema, en inglés y en español, para unir de a dos. Si trae menos de 4, se completa
// con frases de sus preguntas (sin repetir ni el inglés ni el español).
export function matchItem(topic, rnd = Math.random) {
  const en = new Set(), es = new Set();
  const pairs = [...shuffle(topic.ex, rnd), ...shuffle(topic.quiz || [], rnd).map(q => { const x = asQuestion(q); return [x.full, x.es]; })]
    .filter(([a, b]) => !en.has(low(a)) && !es.has(low(b)) && en.add(low(a)) && es.add(low(b)))
    .slice(0, 4).map(([a, b]) => ({ en: a, es: b }));
  return { kind: 'match', topic: topic.id, pairs };
}

// La lección del tema: emparejar, las 10 preguntas de cinco formas y, con IA, un diálogo corto al final.
export const lessonSet = (topic, { rnd = Math.random, dialog = false } = {}) =>
  [matchItem(topic, rnd), ...withKinds(practiceSet(topic, rnd), rnd), dialog ? { kind: 'dialog', topic: topic.id } : null].filter(Boolean);

// Ordenar: las palabras mezcladas (nunca en el orden correcto) y el signo final aparte.
export function orderChips(q, rnd = Math.random) {
  const p = pieces(q.full);
  for (let k = 0; k < 6; k++) { const s = shuffle(p, rnd); if (s.join(' ') !== p.join(' ')) return s; }
  return [...p].reverse();
}
export const orderEnd = q => (String(q.full).trim().match(/[.!?]+$/) || [''])[0];
// shortcut: solo acepta el orden de la frase original (no otro orden también correcto); basta con frases cortas del temario.
export const orderOk = (q, picked) => picked.join(' ') === pieces(q.full).join(' ');

// ¿Una sola letra de diferencia (falta, sobra o cambia una)?
function oneEdit(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}
// Escribir lo que falta: vale la parte clave o la frase entera (con contracciones y números ya abiertos).
// typo: una letra de diferencia en una respuesta de 5 letras o más; cuenta como bien, pero se le avisa.
export function typeCheck(q, typed) {
  const t = normalize(typed), a = normalize(q.answer);
  if (!t) return { ok: false, typo: false };
  if (t === a || t === normalize(q.full)) return { ok: true, typo: false };
  const typo = a.length >= 5 && oneEdit(t, a);
  return { ok: typo, typo };
}

// Oír y escribir la frase entera: vale la misma frase (con contracciones y números ya abiertos). Una letra de más,
// de menos o cambiada en hasta dos palabras de 4 letras o más vale, con aviso; nunca en la parte del tema,
// porque ahí la letra suele ser justo el error (went/want).
export function dictCheck(q, typed) {
  const a = normalize(q.full).split(' '), b = normalize(typed).split(' ').filter(Boolean);
  if (!b.length) return { ok: false, typo: false };
  if (a.join(' ') === b.join(' ')) return { ok: true, typo: false };
  const key = new Set(normalize(q.answer).split(' '));
  const diff = a.length === b.length ? a.map((w, k) => [w, b[k]]).filter(([w, t]) => w !== t) : null;
  const typo = !!diff && diff.length <= 2 && diff.every(([w, t]) => w.length >= 4 && !key.has(w) && oneEdit(w, t));
  return { ok: typo, typo };
}

// Diálogo corto de la IA: lo que llega se revisa y se limpia antes de mostrarlo (si no sirve, se salta).
const str = (x, max = 200) => typeof x === 'string' && x.trim() && x.length <= max ? x.trim() : '';
export function asDialog(r) {
  const lines = (Array.isArray(r?.lines) ? r.lines : []).map(l => ({ who: str(l?.who, 30), en: str(l?.en), es: str(l?.es) }))
    .filter(l => l.who && l.en && l.es);
  if (lines.length < 4 || lines.length > 10) return null;
  const questions = (Array.isArray(r?.questions) ? r.questions : []).map(x => {
    const wrong = (Array.isArray(x?.wrong) ? x.wrong : []).map(w => str(w, 80)).filter(Boolean).slice(0, 2);
    const q = { q: str(x?.q), es: str(x?.es), answer: str(x?.answer, 80), wrong, line: Number.isInteger(x?.line) && lines[x.line] ? x.line : -1 };
    const opts = [q.answer, ...wrong].map(low);
    return q.q && q.es && q.answer && wrong.length === 2 && new Set(opts).size === 3 ? q : null;
  }).filter(Boolean).slice(0, 4);
  return questions.length ? { lines, questions } : null;
}

// Examen del nivel: una pregunta de cada tema y, si faltan, una segunda de los temas que más tienen.
export const examSet = (code, n = EXAM_SIZE, rnd = Math.random) => mixSet(levelTopics(code), n, rnd);
// v102: lo mismo para cualquier lista de temas (el repaso de cada unidad de la ruta).
export function mixSet(topics, n = EXAM_SIZE, rnd = Math.random) {
  const pools = shuffle(topics.filter(Boolean), rnd).map(t => shuffle(t.quiz.map(q => asQuestion(q, t)), rnd));
  const out = [];
  while (out.length < n && pools.some(p => p.length)) {
    for (const p of pools) { if (out.length >= n) break; const q = p.shift(); if (q) out.push(q); }
  }
  return shuffle(out, rnd);
}

// answers: [{ topic, ok }] → nota, nota por tema y los temas para repasar (los peores primero).
export function examResult(answers) {
  const byTopic = {};
  for (const a of answers) {
    const t = byTopic[a.topic] || (byTopic[a.topic] = { got: 0, total: 0 });
    t.total++; if (a.ok) t.got++;
  }
  const got = answers.filter(a => a.ok).length;
  const weak = Object.entries(byTopic).filter(([, t]) => t.got < t.total)
    .sort((a, b) => a[1].got / a[1].total - b[1].got / b[1].total).map(([id]) => id);
  return { got, total: answers.length, pct: answers.length ? got / answers.length : 0, byTopic, weak };
}

// Avance del temario de un nivel: temas aprobados (best >= PASS) y nota del examen.
export function levelProgress(code, temario = {}) {
  const list = levelTopics(code);
  const best = temario.best || {};
  const passed = list.filter(t => (best[t.id] || 0) >= PASS).length;
  return { passed, total: list.length, exam: temario.exam?.[code] ?? null };
}

// Charla con la IA en la que el personaje le da ocasiones de usar el tema (y lo usa él mismo).
export function practiceMission(topic) {
  const [a, b] = topic.ex;
  return makeTopic(`gp-${topic.id}`, 'study', topic.icon, `Practicar: ${topic.title.split(' → ')[0]}`,
    `Una charla para usar «${topic.title.split(' → ')[1] || topic.title}» sin pensarlo.`,
    `a relaxed chat about the learner's life, work and plans in which you naturally create chances for them to use this structure: ${topic.ai}. Ask open questions that invite it (for example, questions whose natural answer would be like "${a[0]}" or "${b[0]}"), and use it yourself so they hear it. Do not explain grammar unless they ask; if they avoid the structure, ask a follow-up that makes it natural.`,
    [['use1', 'Use the target structure correctly in an answer'], ['use2', 'Use it again in a different sentence'], ['ask', 'Ask the character a question that uses it']],
    topic.ex.slice(0, 3).map(e => e[0]),
    ['Short, simple questions; repeat the structure in your own answers.', 'Everyday questions that call for the structure several times.', 'Natural, fast conversation that needs the structure in varied ways.'],
    topic.rank);
}
