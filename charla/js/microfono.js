// 🎤 Prueba de micrófono sin audífonos (v88).
// Con audífonos su voz entra por otro camino y Whisper la oye; sin ellos, en algunos Android (Xiaomi) la forma en
// que el navegador abre el micrófono llega muda. Una página no puede hacerle creer al teléfono que hay audífonos,
// pero sí puede abrir el micrófono por cada camino que el teléfono ofrece (altavoz, auricular como en llamada…)
// y con cada ajuste (directo, cancelando eco, sin ajustes). Aquí se prueban todos mientras usted cuenta en voz
// alta, se mide el sonido que de verdad quedó grabado y se guarda el que mejor le oye (whisper.js lo usa).
import * as store from './store.js';
import { h, sheet, setText, buzz } from './ui.js';
import * as W from './whisper.js';
import { stopSpeaking } from './speech.js';

export const STEP_MS = 2200;

// Volumen de lo que quedó grabado (lo mismo que recibe Whisper). Funciona aunque el medidor en vivo marque cero.
export async function recordedScore(blob, ctx) {
  try {
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    const data = buf.getChannelData(0);
    const levels = [];
    for (let i = 0; i + 1024 <= data.length; i += 1024) levels.push(W.rms(data.subarray(i, i + 1024)));
    return W.testScore(levels);
  } catch { return 0; }
}

// Prueba cada forma de abrir el micrófono. deps: getUserMedia, AudioContext, MediaRecorder, listMics, stepMs, tickMs.
export async function runMicTest({ onStep, deps = {} } = {}) {
  const gum = deps.getUserMedia || (c => navigator.mediaDevices.getUserMedia(c));
  const AC = deps.AudioContext || globalThis.AudioContext || globalThis.webkitAudioContext;
  const Rec = deps.MediaRecorder || globalThis.MediaRecorder;
  const stepMs = deps.stepMs ?? STEP_MS, tick = deps.tickMs ?? 60;
  const ctx = AC ? new AC() : null;
  try { ctx?.resume?.()?.catch?.(() => {}); } catch {}
  try {
    // Primero el permiso: así el teléfono dice los nombres de sus micrófonos.
    const first = await gum({ audio: true });
    first.getTracks().forEach(t => t.stop());
    const cands = W.micCandidates(await (deps.listMics || W.listMics)());
    const results = [];
    for (let i = 0; i < cands.length; i++) {
      const c = cands[i];
      onStep?.({ i, n: cands.length, c, level: 0 });
      let stream = null, src = null;
      try {
        stream = await gum({ audio: W.micAudio(c) });
        const chunks = [];
        const rec = Rec ? new Rec(stream) : null;
        if (rec) { rec.ondataavailable = e => { if (e.data?.size) chunks.push(e.data); }; rec.start(250); }
        let an = null, buf = null;
        try {
          if (ctx) { an = ctx.createAnalyser(); an.fftSize = 1024; buf = new Float32Array(an.fftSize); src = ctx.createMediaStreamSource(stream); src.connect(an); }
        } catch { an = null; }
        const live = [];
        await new Promise(res => {
          const t0 = Date.now();
          const timer = setInterval(() => {
            let l = 0;
            if (an) { an.getFloatTimeDomainData(buf); l = W.rms(buf); }
            live.push(l);
            onStep?.({ i, n: cands.length, c, level: l });
            if (Date.now() - t0 >= stepMs) { clearInterval(timer); res(); }
          }, tick);
        });
        if (rec && rec.state !== 'inactive') await new Promise(res => { rec.onstop = res; try { rec.stop(); } catch { res(); } });
        const saved = chunks.length && ctx ? await recordedScore(new Blob(chunks, { type: rec?.mimeType || 'audio/webm' }), ctx) : 0;
        results.push({ ...c, score: Math.max(saved, W.testScore(live)), saved, meter: W.testScore(live) });
      } catch (e) {
        results.push({ ...c, score: 0, error: e?.name || 'Error' });
      } finally {
        try { src?.disconnect(); } catch {}
        try { stream?.getTracks().forEach(t => t.stop()); } catch {}
      }
    }
    return { results, best: W.bestChoice(results) };
  } finally {
    try { ctx?.close?.(); } catch {}
  }
}

const pct = (score, top) => Math.round(Math.min(1, score / Math.max(top, W.HEARD_LEVEL)) * 100);

export function micTestSheet() {
  stopSpeaking();
  const cur = W.micChoice();
  const status = h('p.mic-status');
  const meter = h('div.mic-meter', {}, h('span'));
  const list = h('div.mic-results');
  const after = h('div.mic-after');
  let running = false;
  const startBtn = h('button.primary.wide', { onclick: () => start() }, '🎤 Empezar la prueba');
  const whisperNote = W.whisperOn() ? null
    : h('p.muted', {}, '⚠ Ahora mismo las charlas usan el reconocedor del teléfono (no hay clave de Groq o Whisper está apagado). Esta prueba arregla la grabación de Whisper: ponga su clave de Groq y deje activado «Pasar su voz a texto con Whisper».');

  sheet(h('div.mic-test', {},
    h('h3', {}, '🎤 Prueba de micrófono sin audífonos'),
    h('p.muted', {}, 'Con audífonos su voz entra por otro camino y por eso sí funciona. Sin ellos, el teléfono tiene varias formas de abrir el micrófono y en algunos (como Xiaomi) una de ellas llega muda. Voy a probarlas todas, unos 2 segundos cada una, y me quedo con la que mejor le oiga.'),
    h('p', {}, h('b', {}, 'Quítese los audífonos. Al tocar Empezar, cuente en voz alta sin parar, normal, con el teléfono en la mano: one, two, three, four… hasta que yo termine.')),
    h('small.muted', {}, `Ahora usa: ${W.choiceName(cur)}`),
    whisperNote, startBtn, status, meter, list, after), { onClose: () => { running = false; } });

  const use = c => {
    store.update(st => W.saveMicChoice(st, c));
    buzz('good');
  };
  const drawResults = (results, chosen) => {
    const top = Math.max(...results.map(r => r.score), 0);
    list.replaceChildren(...results.map(r => {
      const isChosen = chosen && r.id === chosen.id && r.mode === chosen.mode;
      return h('div.mic-row', { class: isChosen ? 'chosen' : '' },
        h('div', {}, h('b', {}, `${isChosen ? '✅ ' : ''}${r.label}`), h('small.muted', {}, ` · ${W.MODE_NAMES[r.mode] || r.mode}${r.error ? ' · no se pudo abrir' : r.score < W.HEARD_LEVEL ? ' · llegó mudo' : ''}`)),
        h('div.mic-bar', {}, h('span', { style: { width: pct(r.score, top) + '%' } })),
        r.score >= W.HEARD_LEVEL && !isChosen ? h('button.tiny', { onclick: () => { use(r); drawResults(results, r); setText(status, `✅ Listo: ahora usa ${W.choiceName(r)}.`); } }, 'Usar esta') : null);
    }));
  };

  async function start() {
    if (running) return;
    running = true;
    startBtn.disabled = true;
    setText(startBtn, '🎤 Probando… siga contando');
    list.replaceChildren(); after.replaceChildren();
    try {
      const { results, best } = await runMicTest({
        onStep: ({ i, n, c, level }) => {
          if (!running) return;
          setText(status, `🎤 Prueba ${i + 1} de ${n}: ${W.choiceName(c)}. Siga contando en voz alta…`);
          meter.firstChild.style.width = `${Math.min(100, Math.round(level * 400))}%`;
        },
      });
      meter.firstChild.style.width = '0%';
      if (best) {
        use(best);
        setText(status, `✅ Me quedo con: ${W.choiceName(best)}. Ya quedó guardado para las charlas y los ejercicios.`);
        after.replaceChildren(trySpeaking());
      } else {
        buzz('bad');
        setText(status, '❌ Ninguna forma mandó sonido. Revise: 1) que ninguna otra app esté usando el micrófono (grabadora, llamada, asistente de voz); 2) el permiso de micrófono de Chrome (Ajustes del teléfono → Apps → Chrome → Permisos); 3) reinicie el teléfono y repita la prueba.');
      }
      drawResults(results, best);
    } catch (e) {
      setText(status, e?.name === 'NotAllowedError'
        ? '❌ El micrófono está bloqueado para Charla. Actívelo en el candado de la barra de dirección (o en Ajustes del teléfono → Apps → Chrome → Permisos).'
        : `❌ No se pudo abrir el micrófono: ${e?.message || e}`);
    } finally {
      running = false;
      startBtn.disabled = false;
      setText(startBtn, '🔁 Repetir la prueba');
    }
  }

  // Comprobación final: decir una frase y ver lo que escribió Whisper con la forma elegida.
  function trySpeaking() {
    if (!W.whisperOn()) return h('p.muted', {}, 'Para ver su texto aquí hace falta la clave de Groq (Whisper).');
    const out = h('p.mic-heard');
    let listener = null;
    const btn = h('button.wide', { onclick: async () => {
      if (listener) { listener.stop(); return; }
      listener = new W.WhisperListener();
      setText(btn, '⏹ Listo');
      setText(out, '🎤 Diga en inglés: Hello, how are you today?');
      try {
        const r = await listener.start({ lang: store.get().settings.targetLang || 'en-US', firstWordMs: 8000, pauseMs: 1800, maxMs: 15000, onInterim: t => setText(out, t) });
        setText(out, r.text ? `✅ Le entendí: «${r.text}»` : r.silent ? '❌ Llegó mudo. Toque «Repetir la prueba».' : '❌ No alcancé a entender. Inténtelo otra vez, más cerca.');
        buzz(r.text ? 'good' : 'bad');
      } catch (e) { setText(out, `❌ ${e?.message || e}`); }
      finally { listener = null; setText(btn, '🎤 Probar otra vez con una frase'); }
    } }, '🎤 Ahora diga una frase y vea su texto');
    return h('div', {}, btn, out);
  }
}
