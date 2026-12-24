// Frases esenciales (v110): un mazo de tarjetas como el de «Mil palabras» (al estilo Refold), con el mismo
// repaso espaciado: Otra vez · Difícil · Bien · Fácil. Las tarjetas y la pantalla viven en js/milscreen.js.
import { frasesScreen, packScreen } from './milscreen.js';

export const essentials = ({ home }) => frasesScreen({ home });

// Un paquete (desde «Por nivel» o la ruta). after: adónde vuelve «←»; si no hay, al mazo entero.
export const studyPack = (pack, { home, after } = {}) => packScreen(pack, { home: after || (() => essentials({ home })) });
