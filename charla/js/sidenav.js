// Menú lateral (v48). En pantallas anchas (1024 px o más) queda fijo a la izquierda. v109: también en el teléfono, como
// el de Cold Reading Lab: se abre con ☰ desde la izquierda y se cierra al elegir algo, al tocar fuera, con atrás o con
// Escape. Trae buscador y grupos plegables con las unidades de la ruta, los temas, los atajos y las técnicas.
// Se esconde durante una charla y un simulacro para no salir a mitad sin querer.
import { h, setText, progressBar } from './ui.js';
import { themeToggle } from './theme.js';
import { badgeImg } from './badges.js';
import { abrirSeccion } from './colores.js';
import * as store from './store.js';
import { rankById } from './data.js';
import { streakStatus } from './scoring.js';
import * as T from './temario.js';
import * as A from './atajos.js';
import { TECHNIQUES, GROUPS } from './tecnicas.js';
import * as R from './ruta.js';

// Mismos nombres que las tarjetas de la portada (dashboard.js) y las mismas pantallas (app.js → routes()).
export const SIDE_NAV = [
  { title: '', items: [
    { key: 'cover', icon: '🏠', label: 'Portada' },
    { key: 'ruta', icon: '🧭', label: 'Mi ruta' },
    { key: 'map', icon: '🗺️', label: 'Hablar (mapa)' },
  ] },
  { title: 'Escuchar y hablar', items: [
    { key: 'listen', icon: '🎧', label: 'Escuchar' },
    { key: 'mock', icon: '💼', label: 'Simulacro' },
    { key: 'ofertas', icon: '📄', label: 'Su oferta' },
    { key: 'tecnicas', icon: '🚀', label: 'Técnicas' },
  ] },
  { title: 'Oírse y escribir', items: [
    { key: 'grabarse', icon: '🎙', label: 'Grabarse' },
    { key: 'diario', icon: '✍', label: 'Diario' },
    { key: 'pronunciacion', icon: '🗣', label: 'Pronunciación' },   // v97: adentro están los sonidos parecidos
  ] },
  { title: 'Palabras y frases', items: [
    { key: 'mil', icon: '📇', label: 'Mil palabras' },
    { key: 'review', icon: '🧠', label: 'Repaso' },
    { key: 'essentials', icon: '📚', label: 'Frases' },
    { key: 'vocab', icon: '📖', label: 'Vocabulario' },
  ] },
  { title: 'Gramática', items: [
    { key: 'grammar', icon: '🧱', label: 'Gramática' },
    { key: 'levels', icon: '🎓', label: 'Por nivel' },
  ] },
  { title: 'Su progreso', items: [
    { key: 'nivel', icon: '📏', label: 'Su nivel' },
    { key: 'errors', icon: '📒', label: 'Mis errores' },
    { key: 'stats', icon: '📊', label: 'Estadísticas' },
    { key: 'settings', icon: '⚙️', label: 'Ajustes' },
  ] },
];
export const SIDE_KEYS = SIDE_NAV.flatMap(g => g.items.map(i => i.key));

// v109 · El contenido para buscar. Cada fila: { icon, label, note, find (más texto para el buscador), go: [ruta, ...args] }.
// Las filas con head: true son el título de un nivel (o de un grupo de técnicas) dentro del grupo.
const pctTxt = v => v == null ? '' : `${v >= T.PASS ? '✓ ' : ''}${Math.round(v * 100)} %`;
export function menuIndex(s) {
  const best = s.temario?.best || {};
  const mine = R.currentLevel(s);
  const units = { id: 'unidades', icon: '🧭', name: 'Unidades de la ruta', got: 0, total: 0, rows: [] };
  for (const code of R.LEVELS) {
    const p = R.routeProgress(code, s);
    units.got += p.unitsDone; units.total += p.route.units.length;
    units.rows.push({ head: true, label: `${code} · ${p.route.rank.name}${code === mine ? ' · su nivel' : ''}`, note: `${p.unitsDone}/${p.route.units.length}`, go: ['rutaUnit', code, 0] });
    for (const u of p.route.units) {
      const d = u.steps.filter(st => p.done.has(st.id)).length;
      units.rows.push({ icon: d === u.steps.length ? '✅' : '📖', label: `Unidad ${u.n}: ${u.title}`, note: `${d}/${u.steps.length}`, find: code, go: ['rutaUnit', code, u.n] });
    }
  }
  const temas = { id: 'temas', icon: '📚', name: 'Temas de gramática', got: T.TOPICS.filter(t => best[t.id] >= T.PASS).length, total: T.TOPICS.length, rows: [] };
  const atajos = { id: 'atajos', icon: '⚡', name: 'Atajos de gramática', ...A.avance(s), rows: [] };
  for (const code of R.LEVELS) {
    const ts = T.levelTopics(code);
    temas.rows.push({ head: true, label: code, note: `${ts.filter(t => best[t.id] >= T.PASS).length}/${ts.length}`, go: ['levels'] });
    for (const t of ts) {
      const [es, en = ''] = t.title.split(' → ');
      temas.rows.push({ icon: t.icon, label: es, note: pctTxt(best[t.id]), find: `${code} ${en} ${t.ai || ''}`, go: ['rutaStep', { kind: 'topic', ref: t.id }] });
    }
    const p = A.avance(s, code);
    atajos.rows.push({ head: true, label: code, note: `${p.got}/${p.total}`, go: ['grammar'] });
    for (const a of A.delNivel(code)) atajos.rows.push({ icon: a.icon, label: a.title, note: pctTxt(best[a.id]), find: `${code} ${a.g}`, go: ['atajo', a.id] });
  }
  const tecnicas = { id: 'tecnicas', icon: '🚀', name: 'Técnicas para aprender', got: null, total: TECHNIQUES.length, rows: [] };
  for (const g of GROUPS) {
    const ts = TECHNIQUES.filter(t => t.group === g.id);
    if (!ts.length) continue;
    tecnicas.rows.push({ head: true, label: g.name, note: String(ts.length), go: ['tecnicas'] });
    for (const t of ts) tecnicas.rows.push({ icon: t.icon, label: t.name, find: `${g.name} ${t.what || ''}`, go: ['tecnica', t.id] });
  }
  return [units, temas, atajos, tecnicas];
}

// Busca sin tildes ni mayúsculas, y cada palabra tiene que aparecer (como en Cold Reading Lab).
export const norm = x => String(x ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function menuSearch(groups, q) {
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const hit = (...txt) => { const all = norm(txt.join(' ')); return words.every(w => all.includes(w)); };
  const secciones = SIDE_NAV.flatMap(g => g.items.filter(it => hit(it.label, g.title)));
  const grupos = groups.map(g => {
    let head = '';
    const rows = g.rows.filter(r => { if (r.head) { head = r.label; return false; } return hit(r.label, r.find, head, g.name); });
    return { ...g, rows };
  }).filter(g => g.rows.length);
  return { secciones, grupos, total: secciones.length + grupos.reduce((n, g) => n + g.rows.length, 0) };
}

let current = '';
let query = '';
const abiertos = new Set();   // los grupos plegables abiertos (empiezan cerrados, como en Cold Reading Lab)
let nav = null, list = null, hudBox = null, routesRef = {}, beforeRef = () => {};
export const seccionActual = () => current;   // v93: para el profesor

// Marca en el menú la sección abierta (la llama app.js cada vez que se abre una pantalla del menú) y lo repinta,
// para que en la computadora el avance de arriba esté al día.
export function markNav(key) {
  if (!SIDE_KEYS.includes(key)) return;
  current = key;
  abrirSeccion(key);   // v89: su color
  paint();
}

// ☰ en el teléfono: abre y cierra el menú. Elegir algo lo cierra.
export const menuOpen = () => !!globalThis.document?.body?.classList.contains('menu-open');
export function setMenu(open) {
  const doc = globalThis.document;
  if (!doc?.body) return;
  if (open) paint();
  doc.body.classList.toggle('menu-open', open);
  doc.querySelectorAll('.menu-toggle').forEach(b => b.setAttribute('aria-expanded', String(open)));
}
// Elegir algo borra la búsqueda, para que al volver a abrir se vea el menú entero.
const go = (target, args = []) => {
  query = '';
  const box = nav?.querySelector('.side-search');
  if (box) box.value = '';
  setMenu(false); paint(); beforeRef(); routesRef[target]?.(...args);
};

// Pone ☰ en la barra de arriba de cada pantalla (la llama app.js al montar). En la portada va antes del logo, en el mapa
// antes de la casita y en las demás después de la flecha ←, que sigue siendo la primera (la usa el botón atrás del celular).
export function addMenuButton(root) {
  if (!root?.querySelector || root.matches?.('.convo, .mock-run, .onboarding')) return;
  const host = root.querySelector('.dash-brand') || root.querySelector('.topbar') || root.querySelector('.home-header .hello');
  if (!host || host.querySelector(':scope > .menu-toggle')) return;
  const btn = h('button.icon.menu-toggle', { 'aria-label': 'Abrir el menú', title: 'Menú', 'aria-controls': 'side-nav', 'aria-expanded': String(menuOpen()),
    onclick: e => { e.stopPropagation(); setMenu(!menuOpen()); } }, '☰');
  const first = host.firstElementChild;
  if (host.classList.contains('topbar') && first?.matches('button')) first.after(btn); else host.prepend(btn);
}

function sectionButton(it) {
  const b = h('button.side-item', { 'data-key': it.key, onclick: () => go(it.key) });
  const img = badgeImg(it.key, 'side-badge');   // v54: ficha propia; si no hay, el ícono de línea
  if (img) b.append(img, h('span', {}, it.label)); else setText(b, `${it.icon} ${it.label}`);
  if (it.key === current) b.classList.add('active');
  return b;
}
const rowButton = r => h(r.head ? 'button.side-row.side-head' : 'button.side-row', { onclick: () => go(r.go[0], r.go.slice(1)) },
  r.icon ? h('span.side-row-ic', {}, r.icon) : null, h('span.side-row-txt', {}, r.label), r.note ? h('em', {}, r.note) : null);

function groupBlock(g, open) {
  const head = h('button.side-fold-head', { 'aria-expanded': String(open), onclick: () => { if (abiertos.has(g.id)) abiertos.delete(g.id); else abiertos.add(g.id); paint(); } },
    h('span.side-row-ic', {}, g.icon), h('span.side-row-txt', {}, g.name),
    h('small', {}, `${g.got == null ? g.total : `${g.got}/${g.total}`} ${open ? '▾' : '▸'}`));
  return h('div.side-fold', {}, head, open ? h('div.side-rows', {}, g.rows.map(rowButton)) : null);
}

function hud(s) {
  const code = R.currentLevel(s), p = R.routeProgress(code, s), st = streakStatus();
  const ring = h('div.side-ring', {}, h('b', {}, code), h('small', {}, 'Nivel'));
  ring.style.setProperty('--p', String(Math.round(p.pct * 100)));
  return h('div.side-hud', {}, ring,
    h('div.side-hud-txt', {},
      h('b', {}, `${s.name ? s.name + ' · ' : ''}${rankById(s.rank).name}`),
      h('small', {}, `Ruta ${code}: ${p.count} de ${p.total} pasos`),
      progressBar(p.pct),
      h('div.side-chips', {}, h('span', {}, `🔥 ${st.count} ${st.count === 1 ? 'día' : 'días'}`), h('span', {}, `⭐ ${s.points || 0}`))));
}

// Vuelve a pintar lo que cambia: el avance de arriba y la lista (o lo que se encontró).
function paint() {
  if (!nav) return;
  const s = store.get();
  hudBox.replaceChildren(hud(s));
  const groups = menuIndex(s);
  const found = menuSearch(groups, query);
  const [first, ...rest] = SIDE_NAV;
  if (found) {
    list.replaceChildren(...(found.total
      ? [found.secciones.length ? h('div.side-group', {}, h('small.side-title', {}, 'Secciones'), found.secciones.map(sectionButton)) : null,
        ...found.grupos.map(g => groupBlock(g, true))].filter(Boolean)
      : [h('p.side-empty', {}, `Sin resultados para «${query.trim()}».`)]));
    return;
  }
  list.replaceChildren(
    h('div.side-group', {}, first.items.map(sectionButton)),
    ...groups.map(g => groupBlock(g, abiertos.has(g.id))),
    ...rest.map(g => h('div.side-group', {}, h('small.side-title', {}, g.title), g.items.map(sectionButton))));
}

// Arma el menú una sola vez. routes[key]() abre cada pantalla; before() corta la voz que esté sonando.
export function buildSideNav(routes, { before = () => {}, version = '' } = {}) {
  const doc = globalThis.document;
  if (!doc || doc.getElementById('side-nav')) return null;
  routesRef = routes; beforeRef = before;
  hudBox = h('div.side-hud-box', {});
  list = h('div.side-list', {});
  const search = h('input.side-search', { type: 'search', placeholder: 'Buscar sección, unidad, tema o atajo…', 'aria-label': 'Buscar en el menú', autocomplete: 'off',
    oninput: e => { query = e.target.value; paint(); },
    onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); list.querySelector('.side-item, .side-row:not(.side-head)')?.click(); } } });
  nav = h('nav.side-nav', { id: 'side-nav', 'aria-label': 'Secciones' },
    h('div.side-brand', {}, h('img', { src: 'icons/icon-192.png', alt: '', width: 36, height: 36 }), h('b', {}, 'Charla')),
    hudBox, search, list,
    h('div.side-foot', {}, version ? h('small.side-version', {}, version) : null, themeToggle()));
  doc.body.insertBefore(nav, doc.body.firstChild);
  nav.after(h('div.side-backdrop', { 'aria-hidden': 'true', onclick: () => setMenu(false) }));
  doc.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen()) setMenu(false); });
  paint();
  return nav;
}
