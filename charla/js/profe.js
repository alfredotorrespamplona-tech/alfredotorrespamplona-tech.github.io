// v93: 🎓 el profesor a la mano. Un botón pequeño en todas las pantallas: usted pregunta lo que quiera del tema que
// está viendo y la IA le responde como un profesor particular. Aquí solo la lógica (se prueba con node); la ventana
// está en profescreen.js y lo que recibe la IA en prompts.js (tutorMessages).
// (profesor.js es otra cosa: el que lo corrige en voz alta dentro de las charlas.)
import { helpByKey, sectionOf, SECTION_HELP } from './ayuda.js';

// Qué se puede preguntar en cada sección: ejemplos para tocar. La clave es la del menú (sidenav.js).
export const PREGUNTAS = {
  cover: ['¿Por dónde empiezo hoy?', '¿Para qué sirve cada sección de la app?', '¿Cómo practico con solo 15 minutos al día?'],
  ruta: ['¿Por qué me toca esto hoy?', '¿Cuánto tiempo toma subir de nivel?', '¿Qué hago si un día no alcanzo a terminar?'],
  map: ['¿Cómo empiezo una conversación en inglés?', '¿Qué digo cuando no entiendo algo?', '¿Cómo me despido sin sonar brusco?'],
  charla: ['¿Cómo respondo a lo último que me dijo?', 'Explíqueme lo último que me dijo', '¿Cómo pido que me lo repita más despacio?'],
  listen: ['¿Por qué hablan tan rápido y se comen letras?', '¿Qué hago cuando me pierdo a mitad del audio?', '¿Qué significa «gonna» y «wanna»?'],
  mock: ['¿Cómo respondo «Tell me about yourself»?', '¿Cómo hablo de mis debilidades?', '¿Qué preguntas le hago yo al entrevistador?'],
  ofertas: ['¿Qué significan las palabras raras del aviso?', '¿Cómo hablo de mi experiencia en inglés?', '¿Cómo digo que aprendo rápido?'],
  tecnicas: ['¿Cuál técnica me conviene según mi nivel?', '¿Cómo pierdo el miedo a hablar?', '¿Cuánto tiempo le dedico a cada una?'],
  tecnica: ['¿Cómo se hace este ejercicio paso a paso?', 'Deme un ejemplo', '¿Y si todavía no me sale?'],
  grabarse: ['¿En qué me fijo cuando me oigo?', '¿Cómo dejo de decir «eeeh» al hablar?', '¿Cómo pronuncio los finales en -ed?'],
  diario: ['¿Cómo empiezo a escribir si no sé qué decir?', '¿Cómo cuento en inglés lo que hice ayer?', '¿Cómo uno dos ideas en una frase?'],
  pronunciacion: ['¿Cómo pongo la lengua para la «th»?', '¿Por qué me sale «b» cuando digo «v»?', '¿Qué es el acento de una palabra?', '¿Cuándo sube la voz al final de una pregunta?'],
  sonidos: ['¿Cómo pongo la boca para la «th»?', '¿En qué se diferencian «ship» y «sheep»?', '¿Cuándo suena la «e» del final?'],
  mil: ['¿Cómo memorizo palabras sin que se me olviden?', '¿Cuándo uso «make» y cuándo «do»?', 'Deme un truco para recordar esta palabra'],
  conj: ['¿En qué se diferencian «although» y «but»?', '¿Cuándo uso «since» y cuándo «for»?', '¿Cómo uso «unless»?'],
  review: ['¿Por qué se me olvidan las palabras?', 'Deme otra frase con esta palabra', '¿Cada cuánto debo repasar?'],
  essentials: ['¿Cuál de estas frases es más formal?', '¿Cuándo se usa esta frase?', '¿Cómo respondo si alguien me la dice?'],
  vocab: ['Arme una historia corta con mis palabras', '¿Cómo uso estas palabras en una frase?', '¿Qué otras palabras se parecen?'],
  grammar: ['¿Cuándo uso «have done» y cuándo «did»?', '¿Qué diferencia hay entre «in», «on» y «at»?', 'Explíqueme este tema con otro ejemplo'],
  levels: ['Explíqueme este tema más fácil', 'Deme tres ejemplos de la vida diaria', '¿Qué me falta para el siguiente nivel?'],
  nivel: ['¿Qué sabe hacer alguien de mi nivel?', '¿Cómo paso al siguiente nivel?', '¿Cómo me preparo para la prueba?'],
  errors: ['¿Por qué cometo siempre el mismo error?', 'Explíqueme mi error más frecuente', 'Póngame un ejercicio con mis errores'],
  stats: ['¿Cómo voy?', '¿Qué me conviene practicar más?', '¿Cuántas palabras necesito para conversar?'],
  settings: ['¿Qué ajuste me conviene para mi nivel?', '¿Cómo hago para que me corrija más?', '¿Para qué sirve la clave de Groq?'],
  desafio: ['No entiendo este ejercicio', '¿Por qué se dice así?', 'Deme una pista sin decirme la respuesta'],
};

// Pantallas de adentro que no tienen el título de una sección: se reconocen por su clase.
const POR_CLASE = [
  ['convo', 'charla'], ['summary', 'charla'],
  ['temario', 'levels'], ['temario-quiz', 'levels'], ['level-study', 'levels'],
  ['level-test', 'nivel'], ['level-run', 'nivel'], ['level-result', 'nivel'],
  ['listen', 'listen'], ['listen-piece', 'listen'], ['mine', 'listen'],
  ['mock', 'mock'], ['mock-run', 'mock'], ['mock-report', 'mock'], ['oferta', 'ofertas'],
  ['essentials', 'essentials'], ['mil', 'mil'], ['review', 'review'], ['bitacora', 'errors'],
  ['workshop', 'grammar'], ['puzzle', 'grammar'], ['grammar', 'grammar'],
  ['ruta', 'ruta'], ['settings', 'settings'], ['recap', 'stats'],
];
const EXTRA = {
  charla: { title: 'Su charla', icon: '💬', about: 'Una conversación hablada en inglés con un personaje, con una misión que cumplir. El aprendiz habla y el personaje le responde.' },
  desafio: { title: 'Desafío diario', icon: '⚡', about: 'Cinco ejercicios cortos al día, en secuencia, sobre un tema de gramática de su nivel.' },
};
const sinIcono = t => String(t || '').replace(/\s+/g, ' ').trim();
const letras = t => sinIcono(t).toLowerCase().replace(/^[^a-z0-9áéíóúüñ¿¡«(]+/i, '');

// ¿En qué módulo está? clases = las de la pantalla; title = su título; seccion = la última que abrió del menú.
// Devuelve { key, title, icon, about, steps, detalle, hilo }: «detalle» es la pantalla de adentro (una lección, un tema…)
// y «hilo», la conversación que le toca: una por sección y otra por cada lección o tema.
export function moduloDe({ clases = [], title = '', seccion = '', desafio = false } = {}) {
  const set = new Set(clases);
  let key = desafio ? 'desafio' : null;
  if (!key && set.has('convo')) key = 'charla';
  if (!key && set.has('atajo')) key = 'grammar';   // la ficha de un atajo usa también la clase «temario»
  if (!key) key = sectionOf({ classes: clases, title });
  if (!key) key = (POR_CLASE.find(([c]) => set.has(c)) || [])[1] || (helpByKey(seccion) ? seccion : 'cover');
  const x = helpByKey(key) || EXTRA[key];
  const nombre = key === 'errors' ? 'Mis errores' : x.title;
  const t = sinIcono(title);
  const detalle = t && letras(t) !== letras(x.title) ? t : '';
  return { key, title: nombre, icon: x.icon, about: x.about, steps: x.steps || [], detalle, hilo: detalle && key !== 'desafio' ? `${key}|${letras(detalle)}` : key };
}

// Las preguntas de ejemplo del módulo. Si está dentro de una lección o un tema, la primera es sobre ese tema.
export function preguntasDe(m) {
  const base = PREGUNTAS[m.key] || (m.key.startsWith('tec:') ? PREGUNTAS.tecnica : PREGUNTAS.cover);
  const suyo = m.detalle && !['charla', 'desafio', 'map', 'errors'].includes(m.key) ? [`Explíqueme «${letras(m.detalle).replace(/^./, c => c.toUpperCase())}»`] : [];
  return [...suyo, ...base].slice(0, 4);
}

// Qué trae cada sección, para que el profesor sepa mandarlo a la que le sirve.
export const guiaApp = () => SECTION_HELP.map(x => `- ${x.key === 'errors' ? 'Mis errores' : x.title}: ${x.about}`).join('\n');

// ---------------- La conversación con el profesor (guardada en este aparato) ----------------
const KEY = 'charla.profe';
export const MAX_TURNOS = 12;    // preguntas que recuerda de cada tema
export const MAX_HILOS = 40;     // temas que recuerda
let memoria = null;
function leer() {
  if (memoria) return memoria;
  try { memoria = JSON.parse(globalThis.localStorage?.getItem(KEY) || '{}') || {}; } catch { memoria = {}; }
  return memoria;
}
function guardar() { try { globalThis.localStorage?.setItem(KEY, JSON.stringify(memoria)); } catch { /* sin espacio */ } }
export const hilo = key => leer()[key] || [];
export function anotar(key, q, r) {
  const m = leer();
  const turnos = [...(m[key] || []), { q, r }].slice(-MAX_TURNOS);
  delete m[key];                 // el último usado queda al final
  m[key] = turnos;
  Object.keys(m).slice(0, -MAX_HILOS).forEach(k => delete m[k]);
  guardar();
  return m[key];
}
export function borrarHilo(key) { delete leer()[key]; guardar(); }

// Deja la respuesta de la IA en una forma segura de pintar (y acepta que falte cualquier parte).
const limpio = t => String(t ?? '').replace(/\*\*|__|`/g, '').trim();
export function respuesta(r) {
  const x = r && typeof r === 'object' ? r : { answer: r };
  return {
    answer: limpio(x.answer),
    examples: (Array.isArray(x.examples) ? x.examples : []).map(e => ({ en: limpio(e?.en), es: limpio(e?.es) })).filter(e => e.en).slice(0, 4),
    tryIt: limpio(x.try),
    followups: (Array.isArray(x.followups) ? x.followups : []).map(limpio).filter(Boolean).slice(0, 3),
  };
}

// ¿Dónde va el botón? (de arriba abajo, en % de la pantalla; usted lo puede correr con el dedo)
export const ALTO = { min: 14, max: 88, normal: 60 };
export const acotar = y => Math.min(ALTO.max, Math.max(ALTO.min, Number.isFinite(+y) ? +y : ALTO.normal));
