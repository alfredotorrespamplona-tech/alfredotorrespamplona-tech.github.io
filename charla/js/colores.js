// v89: un color para cada sección. La app dejó de ser «blanco y naranja»: cada parte tiene su tema (violeta,
// aqua, rosa, azul, verde, sol, fucsia) y las fichas naranjas de siempre resaltan encima. Los colores en sí están
// en styles.css (body[data-tema="…"] y .tema-…); aquí solo se decide qué tema le toca a cada pantalla.
// Sin importar nada, para que se pueda probar con node.

export const TEMAS = ['violeta', 'aqua', 'rosa', 'azul', 'verde', 'sol', 'fucsia'];

// Las mismas claves del menú (sidenav.js) y de las fichas de la portada (badges.js).
export const TEMA_SECCION = {
  cover: 'violeta', map: 'violeta', ruta: 'verde',
  listen: 'aqua', mock: 'sol', ofertas: 'verde', tecnicas: 'fucsia',
  grabarse: 'rosa', diario: 'azul', sonidos: 'violeta', pronunciacion: 'violeta',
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

// v90: la portada y el mapa muestran la ciudad a la hora que es de verdad.
export function horaDelDia(now = new Date()) {
  const hr = now.getHours();
  return hr < 5 || hr >= 19 ? 'noche' : hr < 8 ? 'amanecer' : hr < 17 ? 'dia' : 'atardecer';
}

// Color de la barra de estado del teléfono: el mismo con el que empieza el paisaje de arriba, para que no se corte.
export const CIELO = { amanecer: '#4a2a9c', dia: '#0b4fbf', atardecer: '#3b1a8f', noche: '#0a0a35' };
export const ARRIBA = { violeta: '#3a1fc0', aqua: '#1650c8', rosa: '#7424b8', azul: '#1a1f9e', verde: '#087f80', sol: '#ffe04a', fucsia: '#4316ad' };

let seccion = '', ultima = '';
export function abrirSeccion(key) { seccion = key; }
// Al montar una pantalla: el color va en <body> para que también lo tomen el fondo, las hojas y los avisos.
// Si de verdad es otra pantalla (no la misma que se vuelve a pintar), entra con un movimiento corto (.entra).
export function pintarPantalla(el, doc = globalThis.document, now = new Date()) {
  const body = doc?.body;
  if (!body) return;
  const clases = [...(el?.classList || [])];
  body.dataset.tema = temaPantalla(clases, seccion);
  body.dataset.hora = horaDelDia(now);
  const meta = doc.querySelector?.('meta[name="theme-color"]');
  if (meta && el.querySelector) {
    const color = el.querySelector('.dash-hero, .home-header') ? CIELO[body.dataset.hora]
      : el.querySelector('.topbar') ? ARRIBA[body.dataset.tema]
        : doc.defaultView?.getComputedStyle(doc.documentElement).getPropertyValue('--bg').trim();
    if (color) meta.setAttribute('content', color);
  }
  const esta = seccion + ' ' + clases.join(' ');
  if (esta !== ultima && el?.classList?.add) {
    el.classList.add('entra');
    setTimeout(() => el.classList.remove('entra'), 1100);
  }
  ultima = esta;
}
