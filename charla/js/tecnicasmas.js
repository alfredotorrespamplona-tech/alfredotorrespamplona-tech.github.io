// Técnicas nuevas (v52) para aprender más rápido, sacadas del cerebro de inglés y que la app todavía no tenía.
// Contenido y lógica sin pantalla (se prueba con node). Las pantallas están en tecnicasmasscreen.js.
// - Enséñelo: wiki/metodologias/metodo_feynman_idiomas.md (principio 5, «Teaching»: explicarlo a un niño y ver
//   dónde se traba, ese es el hueco; principio 3, «Testing»: recuperar sin ayuda).
// - Telaraña de palabras: wiki/metodologias/tecnicas_vocabulario_spiderweb.md (Luca Lampariello: conectar la
//   palabra con lo que ya sabe, nunca palabras sueltas, contexto episódico: dónde y cuándo la aprendió).
// - Conversación consigo mismo: wiki/metodologias/cinco_tecnicas_sid_efromovich.md (técnica 4, «conversaciones en
//   la ducha»: hacer los dos lados del diálogo para descubrir los huecos, como pedir direcciones Y darlas).
// - Pensar en inglés: wiki/metodologias/pensar_en_ingles.md (English with Collins: nombrar lo que ve, planear el
//   día en inglés, 21 días seguidos; 30 segundos describiendo todo lo que ve, rápido, sin corregirse).
// - Microdescansos: wiki/conceptos/efecto_gap_microdescansos.md (Andrew Huberman: pausas al azar de 10 segundos
//   sin hacer nada; el cerebro repite lo practicado, como 10 a 20 repeticiones extra).
// Regla de todas (pedido del usuario): primero responde usted; la IA corrige y da ejemplos solo DESPUÉS.

export const PENSAR_SECONDS = 30;
export const PENSAR_GOAL_DAYS = 21;
export const GAP_SECONDS = 10;
export const GAP_CHANCE = 0.3;        // probabilidad de una pausa entre dos frases
export const GAP_MIN_BETWEEN = 2;     // al menos 2 frases entre una pausa y la siguiente
export const SELF_TURNS = 6;

// Las fichas (qué es, por qué funciona, cómo se hace). tecnicas.js las suma a TECHNIQUES.
export const MORE_TECHNIQUES = [
  { id: 'ensenar', group: 'armar', icon: '🧑‍🏫', name: 'Enséñelo (método Feynman)',
    what: 'Explique un tema o una palabra en inglés sencillo, como si se lo enseñara a un niño de 10 años, con dos ejemplos de su vida.',
    why: 'Explicar obliga a sacar el inglés de la memoria y armarlo usted solo. Justo donde se traba está lo que le falta: así sabe exactamente qué repasar, en vez de creer que ya lo sabe porque lo entiende al leerlo.',
    how: ['Elija un tema de gramática de su nivel o una palabra.', 'Explíquelo en voz alta en inglés sencillo: qué significa, cuándo se usa y dos ejemplos suyos.', 'Si se traba, no pare: siga como pueda. Ese punto es su hueco.', 'Después de su explicación, la IA le dice qué quedó claro y dónde se trabó, y le hace una pregunta. Usted la responde primero y luego ve la respuesta.'] },
  { id: 'telarana', group: 'memoria', icon: '🕸', name: 'Telaraña de palabras',
    what: 'Una palabra nueva no se guarda sola: usted la conecta con palabras que ya sabe, con un recuerdo suyo y con una mini historia.',
    why: 'El cerebro bota las palabras sueltas y guarda las que están conectadas con otras, como en una telaraña. Si además la ata a dónde y cuándo la aprendió, la recuerda mucho más.',
    how: ['Le toca una palabra de su nivel (o elija otra).', 'Diga 3 o 4 palabras o expresiones que conecte con ella. Si una no le sale en inglés, dígala en español.', 'Diga una frase con un recuerdo suyo: dónde la vio o dónde la usaría.', 'Cuente una mini historia de 2 o 3 frases con la palabra y dos de sus conexiones.', 'Después de responder, la IA le muestra las expresiones más útiles con esa palabra y corrige su historia.'] },
  { id: 'consigo', group: 'reaccionar', icon: '🚿', name: 'Conversación consigo mismo',
    what: 'Usted hace los dos papeles de una conversación: pregunta como el cliente y responde como el empleado.',
    why: 'Es fácil practicar cómo pedir algo, pero ¿sabe responder del otro lado? Al hacer los dos papeles descubre rápido lo que le falta, y no necesita a nadie: se puede hacer en la ducha o caminando.',
    how: ['Elija una situación.', 'En cada turno la app le dice qué papel le toca y qué tiene que hacer. No le da las frases: las arma usted.', `Diga los ${SELF_TURNS} turnos en voz alta, uno tras otro.`, 'Al final, la IA revisa toda la conversación y le dice qué papel le costó más: ahí está su hueco.'] },
  { id: 'pensar', group: 'fluidez', icon: '👀', name: 'Pensar en inglés',
    what: 'Nombrar lo que ve, contar su día y narrar lo que hace directamente en inglés, sin pasar por el español. 30 segundos, 21 días seguidos.',
    why: 'Si piensa en español y después traduce, siempre habla con retraso. Nombrar las cosas en inglés todos los días corta ese paso: al principio cuesta, pero repetido 21 días el inglés empieza a salir primero.',
    how: ['Elija una de las 3 prácticas.', `${PENSAR_SECONDS} segundos sin parar: rápido y sin corregirse. Lo que importa es la velocidad.`, 'Mire cuántas palabras dijo e intente superar su marca.', `Hágalo un poco cada día: la app cuenta sus días hasta ${PENSAR_GOAL_DAYS}.`] },
  { id: 'pausas', group: 'memoria', icon: '⏸', name: 'Microdescansos de 10 segundos',
    what: `Pausas de ${GAP_SECONDS} segundos sin hacer nada, al azar, en medio del dictado, la sombra, «Adivine el final» y «De memoria».`,
    why: 'Durante esa pausa corta el cerebro repite solo, muy rápido, lo que acaba de practicar. Es como sumar entre 10 y 20 repeticiones sin esfuerzo.',
    how: ['Actívelos aquí (vienen encendidos).', `Cuando salga la pausa, suelte el teléfono y no piense en nada durante ${GAP_SECONDS} segundos.`, 'No es un descanso largo: termina sola y se sigue.'] },
];

// ---------------- Microdescansos ----------------
// ¿Toca una pausa antes de la frase i (de total)? i = la que viene. since = frases desde la última pausa.
export function wantsGap({ on, i, total, since, rnd = Math.random }) {
  if (!on || i <= 0 || i >= total || since < GAP_MIN_BETWEEN) return false;
  return rnd() < GAP_CHANCE;
}

// ---------------- Pensar en inglés ----------------
export const PENSAR_MODES = [
  { id: 'ver', icon: '👀', name: 'Nombre lo que ve',
    how: 'Diga en inglés todo lo que ve a su alrededor, una cosa tras otra. Rápido, sin parar y sin corregirse.',
    starter: 'I see a table, a window, my phone…' },
  { id: 'dia', icon: '🗓', name: 'Cuente su día',
    how: 'Cuente lo que va a hacer hoy, en orden: primero, después, al final. Como un plan dicho en voz alta.',
    starter: "Today I'm going to… then I'll… after that…" },
  { id: 'ahora', icon: '🎬', name: 'Narre lo que hace',
    how: 'Diga lo que está haciendo en este momento, como un locutor que lo transmite en vivo.',
    starter: "I'm sitting on… I'm holding… now I'm…" },
];
export const pensarModeById = id => PENSAR_MODES.find(m => m.id === id) || PENSAR_MODES[0];

// Palabras dichas (para «Nombre lo que ve» y para comparar con su marca). Las muletillas no cuentan.
const FILLERS = new Set(['um', 'uh', 'er', 'erm', 'eh', 'ah', 'hmm', 'mm']);
export function countWords(text = '') {
  return String(text).toLowerCase().replace(/[^a-z'\s-]/g, ' ').split(/\s+/).filter(w => w && !FILLERS.has(w)).length;
}

// Días en que la practicó (sin repetir) y la racha de días seguidos que termina hoy o ayer.
export function addPensarDay(days = [], iso) {
  return [...new Set([...days, iso])].sort().slice(-60);
}
export function pensarStreak(days = [], todayIso) {
  const set = new Set(days);
  const back = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
  let start = set.has(todayIso) ? todayIso : set.has(back(todayIso, 1)) ? back(todayIso, 1) : null;
  if (!start) return 0;
  let n = 0;
  while (set.has(back(start, n))) n++;
  return n;
}
// La mejor marca de cada práctica: { ver: 42, … }.
export function bestOf(results = [], mode) {
  return results.filter(r => r.mode === mode).reduce((m, r) => Math.max(m, r.words || 0), 0);
}

// ---------------- Conversación consigo mismo ----------------
// Cada situación: los dos papeles y lo que hay que hacer en cada turno (en español, sin frases en inglés:
// las frases las arma usted). Se alternan los papeles: 0, 1, 0, 1…
const sit = (id, icon, title, level, roles, steps) => ({ id, icon, title, level, roles, turns: steps.map((d, k) => ({ role: k % 2, do: d })) });
export const SELF_SITUATIONS = [
  sit('directions', '🧭', 'Pedir y dar direcciones', 'A2', ['Turista', 'Vecino'], [
    'Salude con amabilidad y pregunte cómo llegar a la estación de tren.',
    'Explique el camino: siga derecho, doble en una esquina y diga cuántas cuadras son.',
    'Pregunte si está lejos o si puede ir caminando.',
    'Responda cuánto tiempo se demora caminando y qué otra opción tiene.',
    'Repita el camino con sus palabras para confirmar que entendió.',
    'Confirme o corrija un detalle y despídase con buena onda.']),
  sit('restaurant', '🍽', 'Reservar una mesa', 'A2', ['Cliente', 'Restaurante'], [
    'Llame, salude y diga que quiere reservar una mesa: para cuántas personas y qué día.',
    'Diga qué horas tiene libres y pregunte a nombre de quién.',
    'Elija una hora, dé su nombre y pida una mesa junto a la ventana.',
    'Diga si se puede o no, y ofrezca otra opción si no se puede.',
    'Acepte, y pregunte si tienen comida vegetariana.',
    'Responda la pregunta, confirme la reserva completa y despídase.']),
  sit('return', '🛍', 'Devolver algo en una tienda', 'A2', ['Cliente', 'Vendedor'], [
    'Explique que compró algo ayer y que quiere devolverlo: diga qué tiene de malo.',
    'Pida el recibo y pregunte si prefiere el dinero o un cambio.',
    'Diga que no encuentra el recibo, pero que pagó con tarjeta.',
    'Explique qué se puede hacer sin recibo.',
    'Elija una opción y pregunte cuánto se demora.',
    'Dé el tiempo, agradezca la paciencia y despídase.']),
  sit('doctor', '🩺', 'Pedir una cita médica', 'B1', ['Paciente', 'Recepción'], [
    'Pida una cita y explique qué le pasa y desde cuándo.',
    'Pregunte si es urgente y ofrezca dos días posibles.',
    'Diga cuál le sirve y por qué el otro no.',
    'Pida sus datos: nombre y un teléfono.',
    'Dé sus datos y pregunte qué tiene que llevar.',
    'Diga qué llevar, a qué hora llegar y despídase.']),
  sit('hotel', '🏨', 'Una queja en el hotel', 'B1', ['Huésped', 'Recepción'], [
    'Diga su número de habitación y explique el problema (el aire acondicionado no funciona).',
    'Discúlpese y pregunte desde cuándo pasa.',
    'Responda y diga que necesita dormir bien porque mañana tiene una reunión.',
    'Ofrezca una solución: mandar a alguien ahora o cambiarlo de habitación.',
    'Elija una opción y pida algo más por la molestia.',
    'Acepte o proponga otra cosa, y cierre con amabilidad.']),
  sit('interview', '💼', 'Entrevista de trabajo', 'B1', ['Entrevistador', 'Candidato'], [
    'Salude al candidato y pídale que hable un poco de él.',
    'Preséntese: a qué se dedica, cuánta experiencia tiene y qué le gusta de su trabajo.',
    'Pregúntele por un problema difícil que haya resuelto en el trabajo.',
    'Cuente el problema, qué hizo usted y cómo terminó.',
    'Pregúntele por qué quiere este trabajo.',
    'Responda con dos razones y una pregunta para la empresa.']),
  sit('colleague', '🤝', 'Presentar a un compañero nuevo', 'B1', ['Usted', 'Compañero nuevo'], [
    'Dele la bienvenida y preséntese: su nombre y qué hace en la empresa.',
    'Preséntese usted: de dónde viene y qué va a hacer.',
    'Explíquele dos cosas útiles de la oficina (el almuerzo, a quién preguntar).',
    'Agradezca y haga una pregunta sobre el equipo.',
    'Responda y ofrézcale ayuda para su primera semana.',
    'Acepte la ayuda y proponga almorzar juntos.']),
  sit('support', '💻', 'Soporte técnico', 'B1', ['Cliente', 'Soporte'], [
    'Explique que su computador no se conecta a internet desde esta mañana.',
    'Pregunte qué ha intentado y qué luz se ve en el router.',
    'Responda lo que hizo y describa la luz.',
    'Dé dos pasos para probar, en orden.',
    'Diga que lo hizo y qué pasó (todavía no funciona).',
    'Proponga mandar a un técnico: diga cuándo y qué necesita.']),
  sit('raise', '📈', 'Pedir un aumento', 'B2', ['Empleado', 'Jefe'], [
    'Pida unos minutos y explique que quiere hablar de su salario.',
    'Pregunte en qué se basa para pedirlo.',
    'Dé dos logros concretos del último año, con cifras si puede.',
    'Reconozca los logros, pero diga que el presupuesto está ajustado.',
    'Proponga otra opción: un aumento más adelante o un beneficio distinto.',
    'Llegue a un acuerdo y diga cuándo lo revisan.']),
  sit('plans', '🎉', 'Planear el fin de semana con un amigo', 'A2', ['Usted', 'Amigo'], [
    'Pregúntele qué va a hacer el sábado y proponga un plan.',
    'Diga que le gusta la idea, pero que ese día no puede: explique por qué.',
    'Proponga otro día y otro plan.',
    'Acepte y pregunte a qué hora y dónde se encuentran.',
    'Dé la hora y el lugar, y diga qué llevar.',
    'Confirme y despídase.']),
];
export const selfById = id => SELF_SITUATIONS.find(x => x.id === id) || null;
export const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
// Las situaciones de su nivel primero, luego el resto.
export function selfForLevel(code) {
  const k = LEVEL_ORDER.indexOf(code);
  return [...SELF_SITUATIONS].sort((a, b) => Math.abs(LEVEL_ORDER.indexOf(a.level) - k) - Math.abs(LEVEL_ORDER.indexOf(b.level) - k));
}

// ---------------- Telaraña de palabras ----------------
// Las palabras de cada nivel salen de Mil palabras (filas [rank, palabra, significado, formas, frase, traducción]).
export const MIL_LEVEL = { A1: [1, 300], A2: [301, 600], B1: [601, 1000] };
export function webWords(rows, code, vocab = []) {
  const [from, to] = MIL_LEVEL[code] || [601, 1000];
  const mil = rows.filter(r => r[0] >= from && r[0] <= to && /^[a-z][a-z'-]{2,}$/i.test(r[1]))
    .map(r => ({ en: r[1], es: cleanMeaning(r[2]), example: r[4] || '', exampleEs: r[5] || '' }));
  // Desde B2 también sus propias palabras guardadas (de una sola palabra o expresión corta).
  const mine = vocab.filter(v => !v.archived && v.text && v.translation && v.text.split(/\s+/).length <= 3)
    .map(v => ({ en: v.text, es: v.translation, example: v.context || '', exampleEs: '' }));
  return LEVEL_ORDER.indexOf(code) >= 3 ? [...mine, ...mil] : mil;
}
// «(sus.) Comida; (v.) Comer.» → «comida / comer»
export function cleanMeaning(def = '') {
  return String(def).split(';').map(x => x.replace(/\([^)]*\)/g, '').replace(/[.\s]+$/g, '').trim()).filter(Boolean).slice(0, 2).join(' / ').toLowerCase();
}
// Lo que dijo en las conexiones: separado por comas, «y» o saltos de línea.
export function splitLinks(text = '') {
  return String(text).split(/[,;\n]|\band\b|\by\b/i).map(x => x.trim()).filter(Boolean).slice(0, 8);
}
// Revisión local (sin IA): ¿usó la palabra en la historia y dos de sus conexiones?
export function webCheck({ word, links = [], story = '' }) {
  const low = ` ${String(story).toLowerCase()} `;
  const root = String(word).toLowerCase().replace(/(ing|ed|es|s)$/, '');
  const usedWord = root.length >= 3 ? low.includes(root) : low.includes(` ${String(word).toLowerCase()} `);
  const usedLinks = links.filter(l => l.length >= 3 && low.includes(l.toLowerCase().split(/\s+/)[0])).length;
  const sentences = String(story).split(/[.!?]+/).filter(x => x.trim().split(/\s+/).length >= 3).length;
  return { usedWord, usedLinks, sentences, ok: usedWord && usedLinks >= 2 && sentences >= 2 };
}

// ---------------- Enséñelo ----------------
// Qué explicar: un tema de gramática (del temario) o una palabra. Las preguntas guía (en español) ordenan la
// explicación sin darle las frases.
export const TEACH_GUIDE = [
  '¿Qué significa o para qué sirve?',
  '¿Cuándo se usa? (y cuándo no)',
  'Dos ejemplos de su vida, en inglés.',
  'Un error que alguien podría cometer, y cómo se dice bien.',
];
export const TEACH_WORDS_GUIDE = [
  '¿Qué significa? (con palabras sencillas, sin traducir)',
  '¿En qué situación la usaría?',
  'Dos frases suyas con esa palabra.',
  'Una palabra parecida y en qué se diferencia.',
];
