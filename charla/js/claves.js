// 🔑 Mis claves de Groq guardadas (v86). Una libretita en Ajustes: pegar, guardar con un nombre y, cuando la
// necesite, copiarla o usarla. Se guardan SOLO en este aparato: no van en la copia de seguridad ni se sincronizan
// (settings.groqKeys está en store.DEVICE_SETTINGS y exportJson la quita).
// Aquí solo la lógica (se prueba con node). La pantalla está en app.js (Ajustes).

export const MAX_KEYS = 20;
export const looksGroq = k => /^gsk_[A-Za-z0-9]{10,}$/.test(String(k || '').trim());

// Para mostrarla sin dejarla a la vista: gsk_…abcd
export function maskKey(k) {
  const s = String(k || '').trim();
  if (s.length <= 10) return s ? s.slice(0, 2) + '…' : '';
  return `${s.slice(0, 4)}…${s.slice(-4)}`;
}

// Agrega una clave a la lista (devuelve la lista nueva). Lanza un error con un mensaje para el usuario.
export function addKey(list = [], { label = '', key = '' } = {}, now = Date.now()) {
  const k = String(key || '').replace(/\s+/g, '');
  if (!k) throw new Error('Pegue primero su clave.');
  if (list.some(x => x.key === k)) throw new Error('Esa clave ya está guardada.');
  if (list.length >= MAX_KEYS) throw new Error(`Ya tiene ${MAX_KEYS} claves guardadas: borre alguna primero.`);
  const name = String(label || '').trim().slice(0, 40) || `Clave ${list.length + 1}`;
  return [...list, { id: `k${now.toString(36)}${list.length}`, label: name, key: k, addedAt: now }];
}
export const removeKey = (list = [], id) => list.filter(x => x.id !== id);
export const renameKey = (list = [], id, label) =>
  list.map(x => (x.id === id ? { ...x, label: String(label || '').trim().slice(0, 40) || x.label } : x));

// Copiar al portapapeles (con plan B para navegadores que no dejan usar navigator.clipboard).
export async function copyText(text, { nav = globalThis.navigator, doc = globalThis.document } = {}) {
  try { await nav.clipboard.writeText(text); return true; } catch {}
  try {
    const ta = doc.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    doc.body.appendChild(ta);
    ta.select();
    const ok = doc.execCommand('copy');
    ta.remove();
    return !!ok;
  } catch { return false; }
}

// Leer lo copiado (para el botón «Pegar»). Si el navegador no deja, devuelve null y se pega a mano.
export async function pasteText(nav = globalThis.navigator) {
  try { return String(await nav.clipboard.readText() || '').trim() || null; } catch { return null; }
}
