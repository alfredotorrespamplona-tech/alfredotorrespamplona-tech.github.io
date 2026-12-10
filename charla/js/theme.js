// Modo claro, oscuro o automático (v53). Los colores están en styles.css (v89: uno por sección, ver colores.js).
// Se guarda por aparato (no viaja con la sincronización: el teléfono puede ir oscuro y la computadora clara).
// index.html aplica el modo antes de pintar, para que no se vea un destello blanco al abrir en modo oscuro.
import * as store from './store.js';
import { h, setText } from './ui.js';

export const THEMES = [
  { id: 'light', icon: '☀', label: 'Claro' },
  { id: 'dark', icon: '🌙', label: 'Oscuro' },
  { id: 'auto', icon: '🌗', label: 'Automático (como el teléfono)' },
];
export const DEFAULT_THEME = 'light';
// Color de la barra de arriba del teléfono, igual al fondo de cada modo.
export const BAR_COLORS = { light: '#f5f1ff', dark: '#130d24' };

export const themePref = (s = store.get()) => (THEMES.some(t => t.id === s.settings?.theme) ? s.settings.theme : DEFAULT_THEME);
const systemDark = () => !!globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches;
// El modo que se ve de verdad: 'light' o 'dark'.
export const resolveTheme = (pref, dark = systemDark()) => (pref === 'auto' ? (dark ? 'dark' : 'light') : pref === 'dark' ? 'dark' : 'light');

export function applyTheme(pref = themePref()) {
  const doc = globalThis.document;
  if (!doc) return resolveTheme(pref);
  const root = doc.documentElement;
  if (pref === 'auto') delete root.dataset.theme; else root.dataset.theme = pref === 'dark' ? 'dark' : 'light';
  const shown = resolveTheme(pref);
  // v90: con una pantalla ya pintada, la barra lleva el color de su paisaje (colores.js).
  if (!doc.body?.dataset?.tema) doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLORS[shown]);
  doc.querySelectorAll('.theme-toggle').forEach(paintToggle);
  return shown;
}

export function setTheme(pref) {
  store.update(s => { s.settings.theme = pref; });
  return applyTheme(pref);
}

// En automático, si el teléfono cambia de claro a oscuro, la app lo sigue.
let watching = false;
export function watchSystemTheme() {
  if (watching || !globalThis.matchMedia) return;
  watching = true;
  globalThis.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (themePref() === 'auto') applyTheme('auto'); });
}

function paintToggle(b) {
  const dark = resolveTheme(themePref()) === 'dark';
  setText(b, dark ? '☀' : '🌙');
  b.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
  b.title = dark ? 'Modo claro' : 'Modo oscuro';
}

// Botón rápido ☀/🌙: pasa de claro a oscuro y al revés.
export function themeToggle(cls = '') {
  const b = h('button.icon.theme-toggle', { class: cls, onclick: () => setTheme(resolveTheme(themePref()) === 'dark' ? 'light' : 'dark') });
  paintToggle(b);
  return b;
}

// Selector para Ajustes: los tres modos, se aplica al tocarlo (sin «Guardar»).
export function themePicker() {
  const wrap = h('div.segmented.theme-picker', { role: 'radiogroup', 'aria-label': 'Apariencia' });
  const paint = () => wrap.querySelectorAll('button').forEach(b => {
    const on = b.dataset.id === themePref();
    b.classList.toggle('sel', on);
    b.setAttribute('aria-checked', String(on));
  });
  for (const t of THEMES) {
    const b = h('button', { type: 'button', role: 'radio', 'data-id': t.id, onclick: () => { setTheme(t.id); paint(); } });
    setText(b, `${t.icon} ${t.id === 'auto' ? 'Automático' : t.label}`);
    wrap.append(b);
  }
  paint();
  return wrap;
}
