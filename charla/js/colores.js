// v89: un color para cada sección. La app dejó de ser «blanco y naranja»: cada parte tiene su tema (violeta,
// aqua, rosa, azul, verde, sol, fucsia) y las fichas naranjas de siempre resaltan encima. Los colores en sí están
// en styles.css (body[data-tema="…"] y .tema-…); aquí solo se decide qué tema le toca a cada pantalla.
// Sin importar nada, para que se pueda probar con node.

export const TEMAS = ['violeta', 'aqua', 'rosa', 'azul', 'verde', 'sol', 'fucsia'];

// Las mismas claves del menú (sidenav.js) y de las fichas de la portada (badges.js).
export const TEMA_SECCION = {
  cover: 'violeta', map: 'violeta', ruta: 'verde',
  listen: 'aqua', mock: 'sol', ofertas: 'verde', tecnicas: 'fucsia',
  grabarse: 'rosa', diario: 'azul', sonidos: 'violeta',
  mil: 'violeta', review: 'rosa', essentials: 'aqua', vocab: 'verde',
  grammar: 'azul', levels: 'fucsia',
  nivel: 'verde', errors: 'rosa', stats: 'azul', settings: 'violeta',
};
export const temaDe = key => TEMA_SECCION[key] || 'violeta';

// Pantallas que se reconocen por su clase (aunque se abran desde otro lado). El orden importa.
const POR_CLASE = [
  ['dashboard', 'violeta'], ['home', 'violeta'], ['onboarding', 'violeta'], ['convo', 'violeta'], ['settings', 'violeta'],
  ['tecnicas', 'fucsia'], ['tecnica', 'fucsia'], ['workshop', 'fucsia'],
  ['temario', 'fucsia'], ['temario-quiz', 'fucsia'], ['level-study', 'fucsia'],
  ['level-test', 'verde'], ['level-run', 'verde'], ['level-result', 'verde'], ['ruta', 'verde'], ['oferta', 'verde'],
  ['listen', 'aqua'], ['listen-piece', 'aqua'], ['mine', 'aqua'], ['essentials', 'aqua'],
  ['mock', 'sol'], ['mock-run', 'sol'], ['mock-report', 'sol'], ['summary', 'sol'], ['recap', 'sol'],
  ['review', 'rosa'], ['bitacora', 'rosa'], ['mil', 'violeta'], ['grammar', 'azul'], ['puzzle', 'azul'],
];

// El tema de una pantalla: por su clase o, si no dice nada (p. ej. Diario y Grabarse), por la sección abierta.
export function temaPantalla(clases = [], seccion = '') {
  const set = new Set(clases);
  for (const [c, t] of POR_CLASE) if (set.has(c)) return t;
  return temaDe(seccion);
}

let seccion = '';
export function abrirSeccion(key) { seccion = key; }
// Al montar una pantalla: el color va en <body> para que también lo tomen el fondo, las hojas y los avisos.
export function pintarPantalla(el, doc = globalThis.document) {
  if (doc?.body) doc.body.dataset.tema = temaPantalla(el?.classList || [], seccion);
}
