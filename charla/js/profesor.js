// 🎓 Profesor en español (v80): como un profesor particular que va explicando sobre la marcha.
// Después de que usted habla (nunca antes), si su frase tiene un error, el profesor le dice en voz alta, corto y en
// español, qué falló y cómo se dice; luego el personaje sigue la charla en inglés. Si la frase está bien, se calla.
// Menos español a medida que sube de nivel (como Praktika: empieza en su idioma y va metiendo más inglés):
//   niveles 1–2: le habla en español cada vez que hay algo que corregir
//   niveles 3–4: le habla en español solo cuando el error es importante (los detalles quedan en el puntito)
//   niveles 5–6: le explica en inglés sencillo
// Aquí solo la lógica (se prueba con node). La pantalla está en conversation.js.

// v82: usted elige en qué idioma le explica (como el «idioma del tutor» de Praktika). «Según mi nivel» es lo de v80.
export const TEACHER_LANGS = [
  { id: 'auto', label: 'Según mi nivel', note: 'En español hasta el nivel 4; desde el 5, en inglés sencillo.' },
  { id: 'es', label: 'Español', note: 'Siempre le explica en español.' },
  { id: 'mix', label: 'Mitad y mitad', note: 'Se lo dice en inglés sencillo y luego lo repite en español.' },
  { id: 'en', label: 'Inglés sencillo', note: 'Le explica en inglés sencillo; la traducción queda en la tarjeta por si la necesita.' },
];
export const teacherPref = p => (TEACHER_LANGS.some(x => x.id === p) ? p : 'auto');

// v83: cómo lo corrige (el ajuste «Corrección» de su nivel, ahora también en la hoja 🎓). Como el estilo de Praktika.
export const FEEDBACK_NOTES = {
  off: 'No le corrige nada y el profesor no habla: solo conversa.',
  relaxed: 'Solo lo que impide entenderle o lo que la misión le pide. El profesor habla solo si el error es importante.',
  balanced: 'Lo de la misión y los errores claros de su nivel. El profesor habla según su nivel.',
  strict: 'Todo, también lo que suena poco natural. El profesor le dice cualquier detalle.',
};

// Cómo habla el profesor: cuándo (según el nivel y el estilo de corrección) y en qué idioma (lo que usted eligió).
export function teacherMode(rankId = 1, pref = 'auto', feedback = 'balanced') {
  const r = +rankId || 1;
  const speakOn = feedback === 'strict' ? 'any' : feedback === 'relaxed' ? 'important' : r <= 2 ? 'any' : 'important';
  const p = teacherPref(pref);
  const lang = p === 'auto' ? (r <= 4 ? 'es' : 'en') : p;
  return { lang, speakOn };
}
// En qué idioma pide el profesor su explicación a la IA, y si además pide la traducción al español.
export const teacherLangName = (rankId, pref) => (teacherMode(rankId, pref).lang === 'es' ? 'Spanish' : 'simple English (short, easy words)');
export const needsSpanish = (rankId, pref) => teacherMode(rankId, pref).lang !== 'es';

// Lo que dice en voz alta, en orden: en «mitad y mitad», primero el inglés y luego la traducción en español.
export function speechPlan(a, mode) {
  if (!a) return [];
  if (mode.lang === 'mix') return [...segments(a.teacher_say, 'en'), ...segments(a.teacher_say_es, 'es')];
  return segments(a.teacher_say, mode.lang === 'en' ? 'en' : 'es');
}

const IMPORTANT = new Set(['WrongLanguage', 'ManyMistakes', 'SomeMistakes']);
// ¿Habla el profesor después de esta frase? Solo si hay algo que corregir (y, desde el nivel 3, si es importante).
export function shouldSpeak(a, rankId, feedback = 'balanced') {
  if (feedback === 'off') return false;
  if (!a || !a.has_feedback || !String(a.teacher_say || '').trim()) return false;
  if (a.grammar === 'Perfect') return false;
  const { speakOn } = teacherMode(rankId, 'auto', feedback);
  return speakOn === 'any' ? true : IMPORTANT.has(a.grammar);
}

// Parte lo que dice el profesor en trozos: lo de «comillas» es inglés (se lee con voz en inglés) y el resto,
// en el idioma del profesor. Así la voz en español no lee mal las palabras en inglés.
export function segments(text, lang = 'es') {
  const out = [];
  const re = /«([^»]+)»/g;
  let last = 0, m;
  const push = (t, l) => { const s = t.replace(/\s+/g, ' ').trim(); if (s && /[\p{L}\p{N}]/u.test(s)) out.push({ text: s, lang: l }); };
  while ((m = re.exec(String(text || '')))) {
    push(text.slice(last, m.index), lang);
    push(m[1], 'en');
    last = m.index + m[0].length;
  }
  push(String(text || '').slice(last), lang);
  // Si el profesor habla en inglés, todo va seguido en la misma voz.
  return lang === 'en' ? (out.length ? [{ text: out.map(x => x.text).join(' '), lang: 'en' }] : []) : out;
}

// Lo que se ve en la tarjeta (el texto sin las comillas raras, con las palabras en inglés resaltadas aparte).
export const cardText = text => String(text || '').trim();
