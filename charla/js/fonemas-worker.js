// v101: el modelo de fonemas corre aquí, aparte de la pantalla, para que no se congele.
// Usa onnxruntime-web (Microsoft, licencia MIT) desde jsDelivr, la misma versión que usa la voz natural.
// El modelo (Hugging Face, fijado a un commit) y el diccionario (CMUdict) se bajan una vez, se comprueba que son
// exactamente los esperados (SHA-256) y quedan en la caché 'charla-fonemas' (sw.js no la borra al actualizar).
import { fonosDe, normalizarAudio, logSoftmax, analizarFonos } from './fonemas.js';

const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.21.0/dist/';
const MODELO = { url: 'https://huggingface.co/mnaoizyyy/charsiu-js-models/resolve/d22b7e9b99d5fb2bed3e10fa8014917c2a4403dd/en_w2v2_fc_10ms/model_quantized.onnx',
  sha: '53f5b163ea1f9f995ecf38bfc91994411505d8a970b912cf6b5544c8f28e916d', bytes: 123010803 };
const DICC = { url: 'https://cdn.jsdelivr.net/npm/charsiu-js@0.2.0/assets/cmudict.json',
  sha: 'a115577381a55f1c3beb08eefa19952126b4889781e1472ced70035fb8806585', bytes: 3994950 };
const CACHE = 'charla-fonemas';

const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');

async function traer({ url, sha, bytes }, avance) {
  const c = await caches.open(CACHE);
  const guardado = await c.match(url);
  if (guardado) return guardado.arrayBuffer();
  const r = await fetch(url);
  if (!r.ok) throw new Error(`no se pudo descargar (${r.status})`);
  const out = new Uint8Array(bytes), lector = r.body.getReader();
  let n = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    if (n + value.length > bytes) throw new Error('el archivo descargado no es el esperado');
    out.set(value, n); n += value.length; avance(value.length);
  }
  if (n !== bytes || hex(await crypto.subtle.digest('SHA-256', out)) !== sha) throw new Error('el archivo descargado no es el esperado');
  await c.put(url, new Response(out));
  return out.buffer;
}

let cargando = null;
function cargar() {
  if (cargando) return cargando;
  cargando = (async () => {
    const total = MODELO.bytes + DICC.bytes;
    let hecho = 0, ultimo = -1;
    const avance = n => { hecho += n; const pct = Math.floor((hecho / total) * 100); if (pct !== ultimo) { ultimo = pct; postMessage({ type: 'progress', pct }); } };
    const ort = await import(ORT + 'ort.wasm.min.mjs');
    ort.env.wasm.wasmPaths = ORT;
    const [modelo, dicc] = await Promise.all([traer(MODELO, avance), traer(DICC, avance)]);
    const dict = JSON.parse(new TextDecoder().decode(dicc));
    const sesion = await ort.InferenceSession.create(modelo, { executionProviders: ['wasm'] });
    postMessage({ type: 'ready' });
    return { ort, sesion, dict };
  })().catch(e => { cargando = null; postMessage({ type: 'error', message: String(e?.message || e) }); throw e; });
  return cargando;
}

async function analizar({ id, pcm, palabras }) {
  try {
    const { ort, sesion, dict } = await cargar();
    const x = normalizarAudio(pcm);
    const out = await sesion.run({ [sesion.inputNames[0]]: new ort.Tensor('float32', x, [1, x.length]) });
    const lg = out[sesion.outputNames[0]], [, T, V] = lg.dims;
    postMessage({ type: 'resultado', id, palabras: analizarFonos(logSoftmax(lg.data, T, V), T, V, palabras.map(w => fonosDe(w, dict))) });
  } catch (e) {
    postMessage({ type: 'fail', id, message: String(e?.message || e) });
  }
}

let cola = Promise.resolve();   // un análisis a la vez
onmessage = ({ data }) => {
  if (data.type === 'load') cargar().catch(() => {});
  else if (data.type === 'analizar') cola = cola.then(() => analizar(data));
};
