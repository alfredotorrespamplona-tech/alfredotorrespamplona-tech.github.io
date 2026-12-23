// v95 · Recordatorios de estudio. Las horas, cuántos por día y el sonido se eligen aquí (Ajustes → 🔔), pero
// quien avisa es el APK de Android 1.4.0 (una página web no puede avisar a una hora fija con la app cerrada):
// la página le manda todo con charla://recordatorios?... Cada aviso propone UNA lección de gramática y trae el
// botón «📚 Estudiar este tema», que abre Charla en ?leccion=<id>.
// Es una preferencia de este teléfono: no viaja en la copia de seguridad ni en la sincronización.
import { LESSONS } from './grammar.js';

const KEY = 'charla.recordatorios';
const APK_KEY = 'charla.apk';
export const MAX = 5;
export const SONIDOS = [['campana', '🔔 Campanita de Charla'], ['telefono', '📱 Sonido del teléfono'], ['nada', '🔕 Sin sonido (solo el aviso)']];
const HORAS_BASE = ['08:00', '13:00', '20:00', '17:00', '22:00'];

const leer = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };

export function config() {
  const c = leer() || {};
  const veces = Math.min(MAX, Math.max(1, Number(c.veces) || 3));
  const horas = HORAS_BASE.map((d, i) => (Array.isArray(c.horas) && /^\d\d:\d\d$/.test(c.horas[i] || '') ? c.horas[i] : d));
  return { on: !!c.on, veces, horas, sonido: SONIDOS.some(s => s[0] === c.sonido) ? c.sonido : 'campana' };
}

export function guardar(c) {
  try { localStorage.setItem(KEY, JSON.stringify({ on: !!c.on, veces: c.veces, horas: c.horas, sonido: c.sonido })); } catch {}
}

// Las horas que se usan, en orden y sin repetir.
export const horasActivas = c => [...new Set(c.horas.slice(0, c.veces))].sort();

// ¿Esta página corre dentro del APK? El 1.4.0 abre con ?apk=14; los viejos solo dejan el «referrer».
export function detectarApk(loc = globalThis.location, ref = globalThis.document?.referrer || '') {
  try {
    const v = new URLSearchParams(loc?.search || '').get('apk');
    if (v) localStorage.setItem(APK_KEY, v);
    else if (ref.startsWith('android-app://app.charla.ingles') && !localStorage.getItem(APK_KEY)) localStorage.setItem(APK_KEY, 'viejo');
  } catch {}
}
export function apk() {
  try { return localStorage.getItem(APK_KEY) || ''; } catch { return ''; }
}
export const apkConAvisos = (v = apk()) => Number(v) >= 14;

// Lista de lecciones para el APK: «id|icono título» separadas por «;» (sin esos signos dentro).
const limpio = s => String(s ?? '').replace(/;/g, ',').replace(/\|/g, '/');
export const temasParaApk = (lista = LESSONS) => lista.map(l => `${limpio(l.id)}|${limpio(`${l.icon} ${l.title}`)}`).join(';');

// v96: cada aviso trae 5 palabras de Mil palabras. La primera que aún no ha visto en el mazo (rank, desde 1):
// el APK salta hasta ahí si va más atrás y desde allí avanza de 5 en 5 con «✅ Ya las vi · otras 5».
export function primeraSinVer(cards = {}, total = 1000) {
  for (let i = 1; i <= total; i++) if (!cards[i]) return i;
  return 1;
}

// La dirección que abre la parte Android (intent de Chrome hacia el APK).
export function enlaceApk(c, { probar = false, desde = 0 } = {}) {
  const q = new URLSearchParams();
  if (desde > 0) q.set('p', String(desde));
  if (probar) q.set('probar', '1');
  else {
    q.set('on', c.on ? '1' : '0');
    q.set('h', horasActivas(c).map(x => x.replace(':', '')).join(','));
    q.set('s', c.sonido);
    q.set('t', temasParaApk());
  }
  return `intent://recordatorios?${q.toString()}#Intent;scheme=charla;package=app.charla.ingles;end`;
}

// ¿Pidieron abrir una lección desde un aviso? Devuelve la lección y limpia la dirección.
export function leccionPedida(loc = globalThis.location) {
  let id = null;
  try { id = new URLSearchParams(loc?.search || '').get('leccion'); } catch {}
  if (!id) return null;
  try { history.replaceState(history.state, '', loc.pathname); } catch {}
  return LESSONS.find(l => l.id === id) || null;
}

// Texto corto para Ajustes: «3 avisos: 08:00 · 13:00 · 20:00».
export function resumen(c = config()) {
  if (!c.on) return 'Apagados';
  const hs = horasActivas(c);
  return `${hs.length} ${hs.length === 1 ? 'aviso' : 'avisos'} al día: ${hs.join(' · ')}`;
}
