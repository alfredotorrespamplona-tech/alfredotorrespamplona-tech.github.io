// Imágenes para asociar cada palabra (v56). El cerebro recuerda mejor una palabra si la ve junto a una imagen
// (asociación palabra-imagen, «doble codificación»). Cada una de las Mil palabras puede tener su dibujo propio,
// hecho con ChatGPT para Charla (estilo 3D de plastilina sobre tarjeta durazno): scenes/words/<número>.webp.
// Las abstractas (where, about, maybe…) llevan una escena que sugiere el sentido, no la traducción.
// Regla de la app: primero responde usted. En una palabra NUEVA la imagen sale con la palabra (para crear la
// asociación); en el repaso sale con la respuesta, después de intentar recordarla.
import { WORD_IMAGE_IDS } from './wordimages.js';
import { MIL_WORDS } from './milwords.js';

const HAS = new Set(WORD_IMAGE_IDS);
let byWord = null;

export const hasWordImage = id => HAS.has(+id);
export const wordImageSrc = id => (HAS.has(+id) ? `scenes/words/${+id}.webp` : null);

// La imagen de una palabra escrita (para el vocabulario y el repaso): busca en las Mil palabras.
export function imageForWord(text) {
  if (!byWord) {
    byWord = new Map();
    for (const w of MIL_WORDS) if (HAS.has(w[0])) byWord.set(String(w[1]).toLowerCase(), w[0]);
  }
  const id = byWord.get(String(text || '').trim().toLowerCase());
  return id ? wordImageSrc(id) : null;
}

// ¿Dónde va la imagen en la tarjeta? 'front' (palabra nueva) o 'back' (repaso: después de responder).
export const imageSide = stageKey => (stageKey === 'new' ? 'front' : 'back');

export function wordImg(src, cls = '') {
  const doc = globalThis.document;
  if (!src || !doc) return null;
  const img = doc.createElement('img');
  img.className = 'word-img' + (cls ? ' ' + cls : '');
  // loading 'lazy': en la lista de las mil solo se bajan las miniaturas que se ven al ir bajando (v68).
  Object.assign(img, { src, alt: '', draggable: false, decoding: 'async', loading: 'lazy' });
  img.onerror = () => img.remove();   // si falta la imagen, no queda un cuadro roto
  return img;
}
