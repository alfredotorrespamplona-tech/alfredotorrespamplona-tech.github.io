// 🎯 Minar frases (v87), la técnica de Refold: de algo que usted ve o lee (subtítulos, un video, un artículo) se
// sacan las frases «i+1», las que tienen UNA sola palabra nueva para usted. Esas se aprenden rapidísimo porque
// todo lo demás ya lo entiende. Con IA, cada frase trae varios ejercicios distintos para afianzarla.
// Aquí solo la lógica (se prueba con node). La pantalla está en minadoscreen.js.
import { wordForms } from './words.js';

export const MAX_SENTENCES = 60;     // frases que se muestran de un texto pegado
export const MAX_PICK = 8;           // frases que se minan de una vez (cada una pide ejercicios a la IA)
export const MAX_ITEMS = 150;        // frases minadas guardadas
export const MIN_WORDS = 3, MAX_WORDS = 28;

// Palabras tan comunes que se dan por sabidas (artículos, pronombres, auxiliares, preposiciones…).
export const CORE = new Set(`a an the and or but so if then than that this these those there here what which who whom whose
when where why how all any some no not none both each every other another such own same very too also just only even still
already yet again ever never always often sometimes usually maybe perhaps please thanks thank yes yeah okay ok oh hey hi hello bye
i me my mine myself you your yours yourself he him his himself she her hers herself it its itself we us our ours ourselves they
them their theirs themselves one ones be am is are was were been being have has had having do does did done doing will would
shall should can could may might must let get got go going gone went come came make made take took say said see saw know knew
think want like need tell told give gave look feel try use put mean keep start seem help talk turn show hear play run move live
in on at to of for from with without by about as into onto over under up down out off through after before between around
again against during until while because since though although just now today tomorrow yesterday tonight time day night
year week month way thing things people man woman men women child children kid kids friend good bad new old big small little
long great right left much many more most less least lot lots well really sure fine thing something anything nothing everything
someone anyone everyone nobody somebody anybody everybody first last next back away home work school house money
i'm you're he's she's it's we're they're i've you've we've they've i'll you'll he'll she'll we'll they'll i'd you'd he'd
she'd we'd they'd isn't aren't wasn't weren't don't doesn't didn't won't wouldn't can't cannot couldn't shouldn't haven't
hasn't hadn't that's there's here's what's who's let's gonna wanna gotta
ran felt thought found kept brought bought became began heard held meant met paid sent sat stood understood wrote spoke
ate drank slept left lost sold forgot`.split(/\s+/).filter(Boolean));

const clean = w => String(w || '').toLowerCase().replace(/[’‘]/g, "'").replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');

// Quita lo que traen los subtítulos (números, tiempos, etiquetas, [música], nombres en mayúsculas) y parte en frases.
export function splitSentences(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n')
    .map(l => l.trim())
    .filter(l => l && !/^WEBVTT/i.test(l) && !/^\d+$/.test(l) && !/-->/.test(l) && !/^(NOTE|STYLE|Kind:|Language:)/.test(l))
    .map(l => l.replace(/<[^>]+>/g, '').replace(/\{[^}]*\}/g, '').replace(/\[[^\]]*\]|\([^)]*\)|♪/g, ' ')
      .replace(/^[-–—]\s*/, '').replace(/^[A-Z][A-Z .'-]{1,20}:\s*/, '').trim())
    .filter(Boolean);
  const joined = lines.join(' ').replace(/\s+/g, ' ');
  const parts = joined.match(/[^.!?…]+(?:[.!?…]+["”’)]?|$)/g) || [];
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    const s = p.trim().replace(/^["“(]+|^\W+(?=[A-Za-z])/, '').trim();
    const n = s.split(/\s+/).filter(w => /[a-z]/i.test(w)).length;
    const key = s.toLowerCase().replace(/[^a-z' ]/g, '').trim();
    if (n < MIN_WORDS || n > MAX_WORDS || !key || seen.has(key)) continue;
    seen.add(key);
    out.push(s);
    if (out.length >= MAX_SENTENCES) break;
  }
  return out;
}

// Las palabras que se dan por sabidas: las muy comunes, las Mil palabras que ya vio (todas desde el nivel 3),
// las de su vocabulario y las que usted marcó como sabidas.
// milRows = MIL_WORDS ([rank, palabra, significado, formas…]); milCards = estado del mazo (id → tarjeta).
export function knownSet({ milRows = [], milCards = {}, vocab = [], extra = [], rank = 1 } = {}) {
  const k = new Set(CORE);
  const add = w => { const c = clean(w); if (c) k.add(c); };
  for (const r of milRows) {
    if (rank >= 3 || milCards[r[0]]) {
      add(r[1]);
      if (r[3]) String(r[3]).split(/\s*,\s*/).forEach(add);
    }
  }
  for (const v of vocab) if (v?.text && !/\s/.test(String(v.text).trim())) add(v.text);
  extra.forEach(add);
  return k;
}

export function isKnown(word, known, { first = false } = {}) {
  const raw = String(word || '');
  const w = clean(raw);
  if (!w || /\d/.test(w)) return true;
  if (!first && /^[A-Z][a-z]/.test(raw.replace(/^[^A-Za-z]+/, ''))) return true;   // nombres propios
  if (known.has(w)) return true;
  const base = w.replace(/'(s|re|ve|ll|d|m)$/, '').replace(/n't$/, '');
  if (base !== w && (known.has(base) || CORE.has(base))) return true;
  return wordForms(w).some(f => known.has(f));
}

// Cada frase con sus palabras marcadas, y cuántas son nuevas. Las i+1 (una sola nueva) van primero.
export function analyze(sentences, known) {
  const rows = sentences.map(en => {
    const words = en.split(/\s+/).filter(Boolean).map((w, i) => ({ w, key: clean(w), known: isKnown(w, known, { first: i === 0 }) }));
    const unknown = [...new Set(words.filter(x => !x.known && x.key).map(x => x.key))];
    return { en, words, unknown, i1: unknown.length === 1 };
  });
  const rankOf = r => (r.unknown.length === 1 ? 0 : r.unknown.length === 2 ? 1 : r.unknown.length === 0 ? 2 : 3);
  return rows.map((r, i) => ({ ...r, i })).sort((a, b) => rankOf(a) - rankOf(b) || a.i - b.i);
}
// Las que se marcan solas para minar: las i+1 (y si no hay, las de dos nuevas).
export function defaultPick(rows, max = MAX_PICK) {
  const i1 = rows.filter(r => r.i1);
  return (i1.length ? i1 : rows.filter(r => r.unknown.length === 2)).slice(0, max).map(r => r.en);
}

// ---------- Ejercicios ----------
const norm = s => String(s || '').toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();

// Revisa lo que devuelve la IA y se queda solo con lo que sirve (un ejercicio malo no tumba a los demás).
export function validMined(r, sentence) {
  if (!r || typeof r !== 'object') return null;
  const target = String(r.target || '').trim();
  const es = String(r.es || '').trim();
  if (!target || !es) return null;
  const okCloze = c => {
    if (!c || typeof c.en !== 'string' || (c.en.match(/_{3,}/g) || []).length !== 1) return false;
    const opts = Array.isArray(c.options) ? c.options.map(o => String(o || '').trim()) : [];
    if (opts.length < 2 || opts.length > 4 || opts.some(o => !o) || new Set(opts.map(norm)).size !== opts.length) return false;
    return Number.isInteger(c.answer) && c.answer >= 0 && c.answer < opts.length;
  };
  const cloze = (Array.isArray(r.cloze) ? r.cloze : []).filter(okCloze)
    .map(c => ({ en: c.en.replace(/_{3,}/, '___'), es: String(c.es || ''), options: c.options.map(o => String(o).trim()), answer: c.answer })).slice(0, 3);
  const examples = (Array.isArray(r.examples) ? r.examples : []).filter(x => x?.en && x?.es).map(x => ({ en: String(x.en), es: String(x.es) })).slice(0, 3);
  const q = r.question && r.question.q && r.question.model ? { q: String(r.question.q), es: String(r.question.es || ''), model: String(r.question.model) } : null;
  const swap = r.swap && r.swap.es && r.swap.en ? { es: String(r.swap.es), en: String(r.swap.en) } : null;
  return { en: sentence, es, target, meaning: String(r.meaning || ''), note: String(r.note || ''), cloze, examples, question: q, swap };
}

// Sin IA (o si la IA falla): un hueco con la palabra nueva y opciones de otras palabras del texto.
export function localMined(sentence, target, pool = [], rnd = Math.random) {
  const t = String(target || '').trim();
  const re = t ? new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i') : null;
  const cloze = [];
  if (re && re.test(sentence)) {
    const word = sentence.match(re)[0];
    const others = [...new Set(pool.map(clean).filter(w => w && w !== clean(word) && w.length > 2))];
    const picks = shuffle(others, rnd).slice(0, 2);
    if (picks.length === 2) {
      const options = shuffle([word, ...picks], rnd);
      cloze.push({ en: sentence.replace(re, '___'), es: '', options, answer: options.indexOf(word) });
    }
  }
  return { en: sentence, es: '', target: t, meaning: '', note: '', cloze, examples: [], question: null, swap: null, local: true };
}

export function shuffle(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Las piezas para «Ordene la frase» (si la frase está bien, nunca salen en el orden correcto).
export function orderPieces(sentence, rnd = Math.random) {
  const words = String(sentence || '').replace(/[.!?…]+$/, '').split(/\s+/).filter(Boolean);
  if (words.length < 3) return null;
  let s = shuffle(words, rnd);
  for (let k = 0; k < 5 && s.join(' ') === words.join(' '); k++) s = shuffle(words, rnd);
  if (s.join(' ') === words.join(' ')) s = [...words.slice(1), words[0]];
  return { answer: words, pieces: s };
}
export const sameWords = (a, b) => norm(a) === norm(b);

// Los ejercicios de UNA frase, de más fácil a más difícil.
export function exercisesFor(item, { ai = true } = {}) {
  const ex = [{ kind: 'meet', item }];
  if (item.cloze?.[0]) ex.push({ kind: 'cloze', item, c: item.cloze[0] });
  ex.push({ kind: 'order', item });
  for (const c of (item.cloze || []).slice(1)) ex.push({ kind: 'cloze', item, c });
  ex.push({ kind: 'dictation', item });
  if (ai && item.swap) ex.push({ kind: 'swap', item });
  ex.push({ kind: 'say', item });
  if (ai && item.question) ex.push({ kind: 'question', item });
  return ex;
}
// La sesión: se mezclan las frases (una vuelta de cada ejercicio por frase) para que sea dinámica y no aburra.
export function buildSession(items, { ai = true } = {}) {
  const lists = items.map(it => exercisesFor(it, { ai }));
  const out = [];
  for (let round = 0; lists.some(l => round < l.length); round++)
    for (const l of lists) if (l[round]) out.push(l[round]);
  return out;
}
// ¿Usó la palabra nueva? (para «Responda usando la frase»).
export function usesTarget(answer, target) {
  const a = norm(answer), t = norm(target);
  if (!a || !t) return false;
  if (a.includes(t)) return true;
  const tw = t.split(' ');
  return tw.length === 1 && wordForms(tw[0]).some(f => a.split(' ').some(w => wordForms(w).includes(f)));
}

// Cuáles practicar en «Practicar otra vez»: las menos practicadas y las más viejas primero.
export function nextToPractice(items = [], n = 5) {
  return items.slice().sort((a, b) => (a.rounds || 0) - (b.rounds || 0) || (a.lastAt || 0) - (b.lastAt || 0)).slice(0, n);
}
