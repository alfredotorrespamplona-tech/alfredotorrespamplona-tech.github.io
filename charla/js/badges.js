// Íconos propios de la app (v54): fichas en 3D con un dibujo blanco, hechas con ChatGPT para Charla
// (mismo estilo que las de los lugares). v99: pasaron de naranja a violeta-magenta, el degradado de la app.
// Las hojas originales están en herramientas/fuentes/ y herramientas/cortar_hoja.py las corta en
// scenes/badges/app/<id>.webp.
// Si un id no tiene ficha, se sigue usando el ícono de línea (icons.js) de siempre.
// Sin importar ui.js (ui.js usa este archivo al montar cada pantalla).

// Hoja 1 (iconos_secciones.png): una por sección del menú, con el mismo nombre que en sidenav.js.
export const SECTION_BADGES = ['cover', 'ruta', 'map', 'listen', 'mock', 'ofertas', 'tecnicas', 'grabarse', 'diario', 'sonidos',
  'mil', 'review', 'essentials', 'vocab', 'grammar', 'levels', 'nivel', 'errors', 'stats', 'settings',
  'pronunciacion'];   // v97: ficha suelta (v99: herramientas/fuentes/iconos_sueltos.png, cortada 2x1)
// Hoja 2 (iconos_tecnicas.png): una por técnica (mismo id que en tecnicas.js) y cuatro de logros.
export const TECH_BADGES = ['dictado', 'prediccion', 'sombra', 'jam', 'crece', 'capas', 'cuento', 'ida', 'islas', 'imprevisto',
  'responder', 'ensenar', 'telarana', 'consigo', 'pensar', 'pausas', 'racha', 'puntos', 'record', 'ideas',
  'sencillo'];   // v71: ficha suelta (v99: la segunda de herramientas/fuentes/iconos_sueltos.png)
export const BADGES = new Set([...SECTION_BADGES, ...TECH_BADGES]);

export const badgeSrc = id => (BADGES.has(id) ? `scenes/badges/app/${id}.webp` : null);

// La ficha como imagen (decorativa: el texto de al lado ya dice qué es). Sin ficha → null.
export function badgeImg(id, cls = '') {
  const src = badgeSrc(id);
  const doc = globalThis.document;
  if (!src || !doc) return null;
  const img = doc.createElement('img');
  img.className = 'app-badge' + (cls ? ' ' + cls : '');
  Object.assign(img, { src, alt: '', draggable: false, decoding: 'async' });
  return img;
}

// Título de pantalla → su ficha. Las secciones se aprenden al abrirlas desde el menú o la portada
// (decorateTitle); las técnicas se anotan al arrancar (registerTitle con su nombre).
const titles = new Map();
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
export function registerTitle(text, id) { if (badgeSrc(id)) titles.set(norm(text), id); }

// Pone la ficha en el título (.topbar h2) en lugar de su ícono de línea.
export function decorateTitle(root, id) {
  const h2 = root?.querySelector?.('.topbar h2');
  if (!h2 || h2.querySelector('.app-badge')) return false;
  const img = badgeImg(id, 'title-badge');
  if (!img) return false;
  const first = h2.firstChild;
  if (first && first.nodeType === 1 && first.classList?.contains('ic')) first.replaceWith(img); else h2.prepend(img);
  titles.set(norm(h2.textContent), id);
  return true;
}

// La sección que se está abriendo desde el menú o la portada: la próxima pantalla que se monte lleva su ficha.
let pending = null;
export function expectSection(id) { pending = id; }

// Al montar cualquier pantalla: si su título es de una sección o técnica conocida, le pone su ficha.
export function autoDecorate(root) {
  const h2 = root?.querySelector?.('.topbar h2');
  const want = pending;
  pending = null;
  if (want && h2) return decorateTitle(root, want);
  const id = h2 && titles.get(norm(h2.textContent));
  return id ? decorateTitle(root, id) : false;
}
