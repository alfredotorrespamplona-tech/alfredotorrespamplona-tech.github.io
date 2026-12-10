// v92: atajos de gramática, del más sencillo al más avanzado. Junta atajos-a/b/c.js y prepara lo que se hace con
// ellos: practicar uno, el reto relámpago (mezclado) y el mapa español → inglés. Sin pantallas (atajosscreen.js).
// La nota de cada atajo se guarda en s.temario.best / s.temario.say con su id («at-…»).
import { A1, A2 } from './atajos-a.js';
import { B1, B2 } from './atajos-b.js';
import { C1, C2 } from './atajos-c.js';
import * as T from './temario.js';

const LISTAS = { A1, A2, B1, B2, C1, C2 };
export const NIVELES = Object.keys(LISTAS);
export const ATAJOS = NIVELES.flatMap((level, li) => LISTAS[level].map((a, order) => ({
  ...a, id: 'at-' + a.id, title: a.t, level, rank: li + 1, order, topics: a.topics || [],
}))).map((a, n) => ({ ...a, n }));
const POR_ID = new Map(ATAJOS.map(a => [a.id, a]));
export const atajo = id => POR_ID.get(id);
export const delNivel = code => ATAJOS.filter(a => a.level === code);
// El atajo que resume un tema del temario.
export const delTema = topicId => ATAJOS.find(a => a.topics.includes(topicId));

// Con forma de tema del temario, para usar sus pantallas (preguntas, «Dígalo usted» y la charla).
export function comoTema(a) {
  const ai = a.topics.map(id => T.topicById(id)?.ai).filter(Boolean).join('; ') || `the pattern behind sentences like "${a.ex[0][0]}" and "${a.ex[1][0]}"`;
  return { id: a.id, icon: a.icon, title: a.title, level: a.level, rank: a.rank, ai, ex: a.ex, quiz: a.quiz, traps: [a.ojo] };
}

const pregunta = (q, id) => ({ ...T.asQuestion(q), topic: id });
// Primero las del atajo; después, las de los temas que resume, para no repetir siempre las mismas.
export function preguntas(a, n = 8, rnd = Math.random) {
  const propias = a.quiz.map(q => pregunta(q, a.id));
  const del = a.topics.flatMap(id => T.topicById(id)?.quiz || []).map(q => pregunta(q, a.id));
  const vistas = new Set(propias.map(q => q.full));
  return [...T.shuffle(propias, rnd), ...T.shuffle(del.filter(q => !vistas.has(q.full)), rnd)].slice(0, n);
}

const notas = s => s?.temario?.best || {};
export const sabe = (a, s) => (notas(s)[a.id] || 0) >= T.PASS;
export function avance(s, code) {
  const l = code ? delNivel(code) : ATAJOS;
  return { got: l.filter(a => sabe(a, s)).length, total: l.length };
}
// El que le toca: el primero que todavía no domina, desde lo más sencillo.
export const siguiente = s => ATAJOS.find(a => !sabe(a, s)) || null;

// Reto relámpago: 10 preguntas mezcladas, una de cada atajo. Mezclar temas enseña a ESCOGER la pieza, no solo a
// repetirla. Primero los que ya practicó (repaso) y después nuevos de su nivel hacia abajo.
export function reto(s, n = 10, rnd = Math.random) {
  const b = notas(s);
  const hechos = T.shuffle(ATAJOS.filter(a => b[a.id] != null), rnd);
  const otros = T.shuffle(ATAJOS.filter(a => b[a.id] == null && a.rank <= (s?.rank || 1)), rnd);
  const resto = ATAJOS.filter(a => b[a.id] == null && a.rank > (s?.rank || 1));
  return T.shuffle([...hechos, ...otros, ...resto].slice(0, n), rnd).map(a => pregunta(a.quiz[Math.floor(rnd() * a.quiz.length)], a.id));
}

// Cómo aprender cualquier regla sin estudiar gramática (método del cerebro de inglés).
export const TRUCOS = [
  ['📦', 'Guarde la frase, no la regla', 'Una frase suya que le sirva («I have just eaten») vale más que tres páginas de teoría: cuando la necesite, cambie una palabra.'],
  ['🔁', 'Repita y cambie una pieza', 'Dígala igual tres veces y después cambie solo una cosa: quién, cuándo o qué. Su cerebro saca la regla solo.'],
  ['👀', 'Cace el atajo en la calle', 'Escoja un atajo al día y búsquelo en canciones, series y carteles. Cada vez que diga «¡ajá, ahí está!», queda grabado.'],
  ['🧩', 'Del español por piezas', 'No traduzca palabra por palabra: busque qué pieza es (-ando, -ría, he…) y ponga su pareja en inglés. Para eso está el Mapa.'],
  ['💬', 'Robe palabras de la pregunta', '«Did you like the movie?» – «Yes, I liked the movie». La mitad de su respuesta ya viene en la pregunta.'],
  ['👧', 'Explíqueselo a un niño', 'Si puede explicar el atajo en una frase y sin palabras raras, ya es suyo.'],
  ['🌙', 'Cinco minutos hoy y cinco mañana', 'Poquito cada día graba más que una hora el domingo. El desafío diario ya lo hace por usted.'],
];

// El mapa: lo que usted piensa en español → la pieza en inglés. [español, inglés, ejemplo]
export const MAPA = [
  ['-ar, -er, -ir (hablar)', 'to + verbo', 'to speak'], ['-ando, -iendo (hablando)', '-ing', 'speaking'], ['-ado, -ido (hablado)', '-ed o la tercera forma', 'worked, spoken'],
  ['yo hablo', 'I + verbo', 'I speak'], ['él, ella habla', 'verbo + S', 'she speaks'], ['¿habla usted?', 'do you…?', 'Do you speak English?'], ['no hablo', "don't + verbo", "I don't speak"],
  ['estoy hablando', 'am / are / is + -ing', 'I am speaking'], ['hablé, comí (ya pasó)', '-ed o la segunda forma', 'I worked, I ate'], ['no hablé', "didn't + verbo", "I didn't speak"], ['¿habló?', 'did you…?', 'Did you speak?'],
  ['estaba hablando', 'was / were + -ing', 'I was speaking'], ['hablaba (antes sí, ya no)', 'used to + verbo', 'I used to speak'], ['he hablado', 'have + tercera forma', 'I have spoken'], ['había hablado', 'had + tercera forma', 'I had spoken'],
  ['llevo… hablando', 'have been + -ing', 'I have been speaking for an hour'], ['acabo de', 'have just + tercera forma', 'I have just eaten'], ['hace dos años (pasó)', '… ago', 'two years ago'], ['desde hace (cantidad)', 'for', 'for two years'], ['desde (un punto)', 'since', 'since 2020'],
  ['voy a hablar', 'am / are / is going to', 'I am going to speak'], ['hablaré', 'will + verbo', 'I will speak'], ['estaré hablando', 'will be + -ing', 'I will be speaking'], ['habré hablado', 'will have + tercera forma', 'I will have spoken'], ['iba a hablar', 'was going to', 'I was going to speak'],
  ['hablaría (-ría)', 'would + verbo', 'I would speak'], ['habría hablado', 'would have + tercera forma', 'I would have spoken'], ['si tuviera', 'if I had', 'If I had time…'], ['si hubiera', 'if I had + tercera forma', 'If I had known…'], ['si yo fuera usted', 'if I were you', 'If I were you, I would go'], ['ojalá tuviera', 'I wish I had', 'I wish I had time'], ['ojalá hubiera', 'I wish I had + tercera forma', 'I wish I had gone'], ['espero que', 'I hope', 'I hope you are well'],
  ['puedo, sé hacer', 'can', 'I can swim'], ['podía, pude', 'could', 'I could swim'], ['podría', 'could / would be able to', 'Could you help me?'], ['debería', 'should', 'You should rest'], ['debería haber', 'should have + tercera forma', 'I should have called'], ['podría haber', 'could have + tercera forma', 'You could have called'], ['debe de haber', 'must have + tercera forma', 'He must have left'], ['tengo que', 'have to', 'I have to go'], ['no hace falta', "don't have to", "You don't have to come"], ['puede que', 'might', 'It might rain'],
  ['hay', 'there is / there are', 'There is a problem'], ['había, hubo', 'there was / there were', 'There was a party'], ['habrá', 'there will be', 'There will be a test'], ['tengo hambre, frío, 30 años', 'am / are / is', "I'm hungry"], ['me gusta', 'I like', 'I like coffee'], ['quisiera', "I'd like", "I'd like a coffee"], ['quiero que usted venga', 'I want you to…', 'I want you to come'], ['prefiero', "I'd rather + verbo", "I'd rather stay"], ['más vale que', "had better + verbo", "You'd better hurry"],
  ['más grande que', '-er than', 'bigger than'], ['más caro que', 'more … than', 'more expensive than'], ['el más…', 'the -est / the most', 'the biggest'], ['tan… como', 'as … as', 'as tall as'], ['cuanto más… más', 'the more… the more', 'The more I practice, the better'], ['tan cansado', 'so + descripción', 'so tired'], ['un día tan bonito', 'such a …', 'such a beautiful day'],
  ['se habla, fue hecho', 'be + tercera forma', 'English is spoken here'], ['me corté el pelo (me lo cortaron)', 'had my hair cut', 'I had my hair cut'], ['lo que necesito', 'what I need', 'What I need is time'], ['para (acción)', 'to', 'I came to help'], ['para (cosa o persona)', 'for', 'This is for you'], ['aunque', 'although', 'Although it was late…'], ['a pesar de', 'despite', 'Despite the rain…'], ['a menos que', 'unless', 'unless it rains'], ['por si acaso', 'in case', 'in case it rains'], ['ya no', "not… anymore", "I don't work there anymore"], ['todavía (sigue)', 'still', 'I still live here'], ['todavía no', 'not… yet', 'not yet'],
];
export const sinTildes = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function buscarMapa(q) {
  const x = sinTildes(q).trim();
  return x ? MAPA.filter(f => f.some(c => sinTildes(c).includes(x))) : MAPA;
}
export function buscarAtajos(q) {
  const x = sinTildes(q).trim();
  return x ? ATAJOS.filter(a => sinTildes([a.title, a.g, ...a.how, ...a.ex.flat()].join(' ')).includes(x)) : [];
}
