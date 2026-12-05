// 🎓 Profesor en español (v80): como un profesor particular que va explicando sobre la marcha.
// Después de que usted habla (nunca antes), si su frase tiene un error, el profesor le dice en voz alta, corto y en
// español, qué falló y cómo se dice; luego el personaje sigue la charla en inglés. Si la frase está bien, se calla.
// Menos español a medida que sube de nivel (como Praktika: empieza en su idioma y va metiendo más inglés):
//   niveles 1–2: le habla en español cada vez que hay algo que corregir
//   niveles 3–4: le habla en español solo cuando el error es importante (los detalles quedan en el puntito)
//   niveles 5–6: le explica en inglés sencillo
// Aquí solo la lógica (se prueba con node). La pantalla está en conversation.js.

// Cómo habla el profesor en cada nivel.
export function teacherMode(rankId = 1) {
  const r = +rankId || 1;
  if (r <= 2) return { lang: 'es', speakOn: 'any' };
  if (r <= 4) return { lang: 'es', speakOn: 'important' };
  return { lang: 'en', speakOn: 'important' };
}
// En qué idioma pide el profesor su explicación a la IA.
export const teacherLangName = rankId => (teacherMode(rankId).lang === 'en' ? 'simple English (short, easy words)' : 'Spanish');

const IMPORTANT = new Set(['WrongLanguage', 'ManyMistakes', 'SomeMistakes']);
// ¿Habla el profesor después de esta frase? Solo si hay algo que corregir (y, desde el nivel 3, si es importante).
export function shouldSpeak(a, rankId) {
  if (!a || !a.has_feedback || !String(a.teacher_say || '').trim()) return false;
  if (a.grammar === 'Perfect') return false;
  const { speakOn } = teacherMode(rankId);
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
