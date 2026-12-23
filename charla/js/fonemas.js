// v101: análisis de sonidos (como ELSA). Un modelo que reconoce fonemas cada 10 ms (charsiu en_w2v2_fc_10ms,
// licencia MIT) corre dentro del teléfono, en fonemas-worker.js. Es opcional: se descarga una vez (~140 MB).
// Aquí está la lógica (alinear la frase con el audio y puntuar cada sonido, probada en node) y el control desde
// la pantalla. Sin imports: el worker también carga este archivo.

// Las salidas del modelo, en su orden. 'SIL' es silencio; desde 'UNK' no son sonidos.
export const VOCAB = ['SIL', 'NG', 'F', 'M', 'AE', 'R', 'UW', 'N', 'IY', 'AW', 'V', 'UH', 'OW', 'AA', 'ER', 'HH', 'Z', 'K',
  'CH', 'W', 'EY', 'ZH', 'T', 'EH', 'Y', 'AH', 'B', 'P', 'TH', 'DH', 'AO', 'G', 'L', 'JH', 'OY', 'SH', 'D', 'AY', 'S', 'IH',
  'UNK', 'PAD', '<s>', '</s>'];
const SONIDOS_N = 40;   // VOCAB[0..39]: silencio y los 39 fonemas
const IPA = { TH: 'θ', DH: 'ð', SH: 'ʃ', ZH: 'ʒ', CH: 'tʃ', JH: 'dʒ', NG: 'ŋ', IY: 'iː', IH: 'ɪ', EH: 'ɛ', AE: 'æ', AA: 'ɑː',
  AO: 'ɔː', AH: 'ʌ', ER: 'ɝ', UH: 'ʊ', UW: 'uː', EY: 'eɪ', AY: 'aɪ', OY: 'ɔɪ', AW: 'aʊ', OW: 'oʊ', HH: 'h', Y: 'j', R: 'ɹ' };
export const ipa = f => IPA[f] || f.toLowerCase();
const VOCALES = new Set(['IY', 'IH', 'EH', 'AE', 'AA', 'AO', 'AH', 'ER', 'UH', 'UW', 'EY', 'AY', 'OY', 'AW', 'OW']);

// shortcut: umbral calibrado con voces de Windows (nativa y con acento), no con personas; si marca sonidos bien dichos, bajarlo.
const UMBRAL = 0.25;         // un sonido está mal si el modelo le da menos de 25 % y oyó otro en su lugar
const CASTIGO_RELLENO = 1;   // una palabra fuera del diccionario acepta cualquier sonido, pero cuesta más que el correcto

// Los fonemas de una palabra (CMUdict, sin las marcas de acento). null si no está en el diccionario.
export function fonosDe(palabra, dict) {
  const v = dict[palabra];
  const f = typeof v === 'string' ? v.replace(/\d/g, '').trim().split(/\s+/) : null;
  return f && f.every(x => VOCAB.indexOf(x) > 0 && VOCAB.indexOf(x) < SONIDOS_N) ? f : null;
}

// Quita el silencio del principio y del final (Whisper graba desde que se toca el micrófono), con 0,3 s de margen.
export function recortar(pcm, rate = 16000) {
  const n = Math.round(rate * 0.02), rms = [];
  for (let i = 0; i + n <= pcm.length; i += n) {
    let s = 0; for (let j = i; j < i + n; j++) s += pcm[j] * pcm[j];
    rms.push(Math.sqrt(s / n));
  }
  let tope = 0; for (const x of rms) tope = Math.max(tope, x);
  const umbral = Math.max(tope * 0.05, 0.002);
  const a = rms.findIndex(x => x > umbral), b = rms.findLastIndex(x => x > umbral);
  if (a < 0) return pcm.slice();
  const pad = Math.round(rate * 0.3);
  return pcm.slice(Math.max(0, a * n - pad), Math.min(pcm.length, (b + 1) * n + pad));
}

// Lo que espera el modelo: media 0 y varianza 1.
export function normalizarAudio(x) {
  let m = 0; for (const v of x) m += v; m /= x.length || 1;
  let s = 0; for (const v of x) s += (v - m) ** 2;
  const d = Math.sqrt(s / (x.length || 1) + 1e-7), out = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) out[i] = (x[i] - m) / d;
  return out;
}

export function logSoftmax(data, T, V) {
  const out = new Float32Array(T * V);
  for (let t = 0; t < T; t++) {
    let mx = -Infinity; for (let v = 0; v < V; v++) mx = Math.max(mx, data[t * V + v]);
    let s = 0; for (let v = 0; v < V; v++) s += Math.exp(data[t * V + v] - mx);
    const l = mx + Math.log(s);
    for (let v = 0; v < V; v++) out[t * V + v] = data[t * V + v] - l;
  }
  return out;
}

// Alinea la frase con el audio (Viterbi): cada fonema esperado recibe sus cuadros de 10 ms, con pausas opcionales
// entre palabras. Después mira en cada tramo cuánto cree el modelo que se dijo el fonema esperado y qué oyó.
// palabras: por palabra, su lista de fonemas o null (fuera del diccionario). logp: log-probabilidades T×V.
// Devuelve por palabra null o [{ f, p, oido }]; null entero si el audio es demasiado corto para la frase.
export function analizarFonos(logp, T, V, palabras) {
  if (!palabras.length || T < 1) return null;
  const est = [{ lab: 0, opc: true }];
  palabras.forEach((f, w) => {
    if (f) f.forEach(x => est.push({ lab: VOCAB.indexOf(x), w }));
    else est.push({ lab: -1, w });
    est.push({ lab: 0, opc: true });
  });
  const S = est.length, NEG = -1e30;
  const maxLog = new Float32Array(T);
  for (let t = 0; t < T; t++) { let m = -Infinity; for (let v = 0; v < SONIDOS_N; v++) m = Math.max(m, logp[t * V + v]); maxLog[t] = m; }
  const em = (t, s) => (est[s].lab < 0 ? maxLog[t] - CASTIGO_RELLENO : logp[t * V + est[s].lab]);
  let prev = new Float64Array(S).fill(NEG), cur = new Float64Array(S);
  const bp = new Uint8Array(T * S);   // 0 se queda, 1 viene del anterior, 2 se saltó una pausa
  prev[0] = em(0, 0); prev[1] = em(0, 1);
  for (let t = 1; t < T; t++) {
    for (let s = 0; s < S; s++) {
      let best = prev[s], k = 0;
      if (s > 0 && prev[s - 1] > best) { best = prev[s - 1]; k = 1; }
      if (s > 1 && est[s - 1].opc && prev[s - 2] > best) { best = prev[s - 2]; k = 2; }
      cur[s] = best <= NEG / 2 ? NEG : best + em(t, s);
      bp[t * S + s] = k;
    }
    [prev, cur] = [cur, prev];
  }
  let s = prev[S - 1] >= prev[S - 2] ? S - 1 : S - 2;
  if (prev[s] <= NEG / 2) return null;
  const ini = new Int32Array(S).fill(-1), fin = new Int32Array(S).fill(-1);
  for (let t = T - 1; t >= 0; t--) {
    if (fin[s] < 0) fin[s] = t + 1;
    ini[s] = t;
    if (t > 0) s -= bp[t * S + s];
  }
  const out = palabras.map(f => (f ? [] : null));
  est.forEach((e, i) => {
    if (e.lab <= 0 || ini[i] < 0) return;
    const suma = new Float64Array(SONIDOS_N);
    for (let t = ini[i]; t < fin[i]; t++) for (let v = 0; v < SONIDOS_N; v++) suma[v] += Math.exp(logp[t * V + v]);
    let oido = 0; for (let v = 1; v < SONIDOS_N; v++) if (suma[v] > suma[oido]) oido = v;
    out[e.w].push({ f: VOCAB[e.lab], p: +(suma[e.lab] / (fin[i] - ini[i])).toFixed(3), oido: VOCAB[oido] });
  });
  return out;
}

export const malo = x => x.oido !== x.f && x.p < UMBRAL;

// El sonido de pronunciacion.js (SONIDOS) que corresponde a un fonema fallado, o null si no es uno de esos.
const POR_FONO = { TH: 'th', DH: 'dh', V: 'v', SH: 'sh', CH: 'sh', JH: 'j', Y: 'j', HH: 'h', Z: 'z', IY: 'ii', IH: 'ii', ER: 'er', AH: 'uh', AE: 'ae' };
export function sonidoDeFono(w, fonos, i) {
  const { f, oido } = fonos[i], ultimo = i === fonos.length - 1;
  if (ultimo && (f === 'T' || f === 'D') && /[a-z]{2,}ed$/.test(w)) return 'ed';
  if (POR_FONO[f]) return POR_FONO[f];
  if (f === 'B' && oido === 'V') return 'v';
  if (ultimo && oido === 'SIL' && !VOCALES.has(f)) return 'fin';
  return null;
}

// ---------------- desde la pantalla: descarga, estado y análisis ----------------
const apoyo = typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined' && typeof OfflineAudioContext !== 'undefined';
const MAX_S = 30;   // shortcut: más de 30 s de voz no se analiza (memoria del teléfono); subirlo si se lee algo más largo
let worker = null, estado = { state: apoyo ? 'idle' : 'unsupported', pct: 0, error: '' };
const oyentes = new Set(), trabajos = new Map();
let siguiente = 1;
const set = patch => { estado = { ...estado, ...patch }; oyentes.forEach(f => f(estado)); };
export const fonemasEstado = () => estado;
export function onFonemas(f) { oyentes.add(f); return () => oyentes.delete(f); }

// Descarga (la primera vez) y carga el modelo en el worker.
export function cargarFonemas() {
  if (!apoyo || worker) return;
  set({ state: 'loading', pct: 0, error: '' });
  worker = new Worker(new URL('./fonemas-worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (data.type === 'progress') set({ pct: data.pct });
    else if (data.type === 'ready') set({ state: 'ready', pct: 100 });
    else if (data.type === 'error') falla(data.message);
    else { trabajos.get(data.id)?.(data); trabajos.delete(data.id); }
  };
  worker.onerror = e => falla(e.message || 'no se pudo iniciar');
  worker.postMessage({ type: 'load' });
}
function falla(msg) { soltarFonemas(); set({ state: 'error', error: msg }); }
// Suelta el modelo (ocupa mucha memoria). Lo descargado queda guardado: volver a cargarlo tarda unos segundos.
export function soltarFonemas() {
  worker?.terminate(); worker = null;
  trabajos.forEach(f => f({ type: 'fail', message: 'se soltó el modelo' })); trabajos.clear();
  if (estado.state !== 'unsupported') set({ state: 'idle', pct: 0 });
}
if (typeof document !== 'undefined') {
  let t = null;
  document.addEventListener('visibilitychange', () => { clearTimeout(t); if (document.hidden) t = setTimeout(soltarFonemas, 2 * 60 * 1000); });
}

// La grabación a 16 kHz y un canal (decodeAudioData ya la convierte a la frecuencia del contexto).
async function a16k(blob) {
  const buf = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(await blob.arrayBuffer());
  const out = new Float32Array(buf.length);
  for (let c = 0; c < buf.numberOfChannels; c++) buf.getChannelData(c).forEach((v, i) => { out[i] += v / buf.numberOfChannels; });
  return out;
}

// Analiza una grabación de la frase. palabras = tokens(frase). Devuelve lo de analizarFonos (o lanza un error).
export async function analizarGrabacion(blob, palabras) {
  cargarFonemas();
  if (!worker) throw new Error('este navegador no puede analizar sonidos');
  const pcm = recortar(await a16k(blob));
  if (pcm.length > 16000 * MAX_S) throw new Error('la grabación es muy larga para analizar los sonidos');
  const id = siguiente++;
  const r = await new Promise(res => { trabajos.set(id, res); worker.postMessage({ type: 'analizar', id, pcm, palabras }, [pcm.buffer]); });
  if (r.type === 'fail') throw new Error(r.message);
  return r.palabras;
}
