/* Motor de voz: captación del micrófono y medición.
   - Captación: AudioWorklet (reloj del propio audio), así un navegador lento o en segundo plano no pierde voz.
   - Medición: se hace al parar, sobre la grabación completa (16 kHz, filtro de graves, tono por correlación
     normalizada + Viterbi, sílabas por picos de energía sonora).
   Todo ocurre en este dispositivo. El audio no se guarda; solo sale de aquí si se pide la transcripción con IA. */

const VZ_SYL_PER_WORD = 2.0;   // para el velocímetro de lectura (sílabas escritas por palabra)
const VZ_NUC_PER_WORD = 1.66;  // golpes de voz que se oyen por palabra en español hablado (hay sinalefas)
const VZ_SR = 16000, VZ_HOP = 0.01;
const MIC_STORE = "crl.mic.v1";

/* ---------- Utilidades ---------- */
const vzPct = (arr, p) => { if (!arr.length) return 0; const s = [...arr].sort((a, b) => a - b); const i = Math.min(s.length - 1, Math.max(0, Math.round((p / 100) * (s.length - 1)))); return s[i]; };
const vzMean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const vzSd = (a) => { if (a.length < 2) return 0; const m = vzMean(a); return Math.sqrt(vzMean(a.map(x => (x - m) ** 2))); };
const vzSt = (hz) => 12 * Math.log2(hz / 100);
const vzClamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ---------- Preparar el audio ---------- */
function vzResample(x, sr, out = VZ_SR) {
  if (Math.abs(sr - out) < 1) return Float32Array.from(x);
  const ratio = sr / out, cut = Math.min(1, out / sr) * 0.95, half = Math.ceil(8 / cut);
  const n = Math.floor(x.length / ratio), y = new Float32Array(n);
  // Filtro sinc con ventana, tabulado por fase
  const PH = 64, tab = [];
  for (let p = 0; p < PH; p++) {
    const f = p / PH, w = new Float32Array(2 * half); let s = 0;
    for (let k = 0; k < 2 * half; k++) {
      const d = k - half + 1 - f, a = Math.PI * d * cut;
      w[k] = (Math.abs(a) < 1e-6 ? 1 : Math.sin(a) / a) * (0.5 + 0.5 * Math.cos(Math.PI * vzClamp(d / half, -1, 1)));
      s += w[k];
    }
    for (let k = 0; k < 2 * half; k++) w[k] /= s;
    tab.push(w);
  }
  for (let i = 0; i < n; i++) {
    const pos = i * ratio, i0 = Math.floor(pos), w = tab[Math.min(PH - 1, Math.floor((pos - i0) * PH))];
    let s = 0;
    for (let k = 0; k < w.length; k++) { const j = i0 + k - half + 1; if (j >= 0 && j < x.length) s += x[j] * w[k]; }
    y[i] = s;
  }
  return y;
}

/* Biquad paso alto / paso bajo (Butterworth). */
function vzBiquad(x, fc, type, sr = VZ_SR) {
  const w = 2 * Math.PI * fc / sr, c = Math.cos(w), al = Math.sin(w) / Math.SQRT2, a0 = 1 + al;
  const k = type === "hp" ? (1 + c) / 2 : (1 - c) / 2;
  const b0 = k / a0, b1 = (type === "hp" ? -2 : 2) * k / a0, b2 = b0, a1 = -2 * c / a0, a2 = (1 - al) / a0;
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}

/* Volumen (dB) en una ventana de win segundos alrededor de cada cuadro. */
function vzEnergy(x, nF, win) {
  const h = Math.round(win * VZ_SR / 2), hop = VZ_HOP * VZ_SR, cs = new Float64Array(x.length + 1), out = new Float32Array(nF);
  for (let i = 0; i < x.length; i++) cs[i + 1] = cs[i] + x[i] * x[i];
  for (let f = 0; f < nF; f++) {
    const c = Math.round((f + 0.5) * hop), a = Math.max(0, c - h), b = Math.min(x.length, c + h);
    out[f] = 10 * Math.log10((cs[b] - cs[a]) / Math.max(1, b - a) + 1e-10);
  }
  return out;
}

/* Candidatos de tono de un cuadro: picos de la correlación normalizada (señal a 8 kHz). */
function vzCands(y, c, W, minL, maxL, sr, nc) {
  const a = Math.max(0, Math.min(y.length - W - maxL - 2, c - ((W + maxL) >> 1)));
  if (a + W + maxL + 1 >= y.length) return [];
  let e0 = 1e-12; for (let i = 0; i < W; i++) e0 += y[a + i] * y[a + i];
  let e1 = 1e-12; for (let i = 0; i < W; i++) { const v = y[a + minL - 1 + i]; e1 += v * v; }
  for (let L = minL - 1; L <= maxL + 1; L++) {
    let r = 0; const o = a + L;
    for (let i = 0; i < W; i++) r += y[a + i] * y[o + i];
    nc[L] = r / Math.sqrt(e0 * e1 + 1e-20);
    const p = y[o], q = y[o + W]; e1 = Math.max(1e-12, e1 - p * p + q * q);
  }
  const out = [];
  for (let L = minL; L <= maxL; L++) {
    const b = nc[L]; if (b < 0.3 || b < nc[L - 1] || b <= nc[L + 1]) continue;
    const d = nc[L - 1] - 2 * b + nc[L + 1], sh = d < 0 ? vzClamp(0.5 * (nc[L - 1] - nc[L + 1]) / d, -0.5, 0.5) : 0;
    out.push({ hz: sr / (L + sh), r: Math.min(0.999, b - 0.25 * (nc[L - 1] - nc[L + 1]) * sh) });
  }
  return out.sort((p, q) => q.r - p.r).slice(0, 6);
}

/* Igual, pero en dos pasos (búsqueda gruesa a 4 kHz y afinado a 8 kHz): cuatro veces más rápido. */
function vzCands2(y4, y8, c8, W8, minL, maxL, sr8, nc) {
  const W4 = W8 >> 1, coarse = vzCands(y4, c8 >> 1, W4, Math.max(3, (minL >> 1)), (maxL >> 1) + 1, sr8 / 2, nc);
  if (!coarse.length) return coarse;
  const out = [], a = Math.max(0, Math.min(y8.length - W8 - maxL - 6, c8 - ((W8 + maxL) >> 1)));
  if (a + W8 + maxL + 5 >= y8.length) return [];
  let e0 = 1e-12; for (let i = 0; i < W8; i++) e0 += y8[a + i] * y8[a + i];
  const at = (L) => { let r = 0, e1 = 1e-12; const o = a + L; for (let i = 0; i < W8; i++) { const v = y8[o + i]; r += y8[a + i] * v; e1 += v * v; } return r / Math.sqrt(e0 * e1); };
  for (const q of coarse) {
    let L = Math.round(sr8 / q.hz), p = at(L - 1), b = at(L), n = at(L + 1), g = 0;
    while ((p > b || n > b) && g++ < 4) { if (p > b) { L--; n = b; b = p; p = at(L - 1); } else { L++; p = b; b = n; n = at(L + 1); } }
    if (b < 0.3 || L < minL || L > maxL) continue;
    const d = p - 2 * b + n, sh = d < 0 ? vzClamp(0.5 * (p - n) / d, -0.5, 0.5) : 0;
    out.push({ hz: sr8 / (L + sh), r: Math.min(0.999, b - 0.25 * (p - n) * sh) });
  }
  return out;
}

/* Camino más creíble entre los candidatos (evita saltos de octava y voz donde no la hay). */
function vzViterbi(cands, unv, lo, hi) {
  const n = cands.length, back = new Array(n), st = new Array(n);
  let cost = null;
  for (let f = 0; f < n; f++) {
    const S = [{ hz: 0, r: unv[f], l: 0 }];
    for (const c of cands[f]) if (c.hz >= lo && c.hz <= hi) S.push({ hz: c.hz, r: c.r, l: Math.log2(c.hz) });
    const cur = new Float32Array(S.length), bk = new Int16Array(S.length);
    for (let j = 0; j < S.length; j++) {
      const own = S[j].hz ? S[j].r - 0.02 * Math.log2(hi / S[j].hz) : S[j].r;
      if (!cost) { cur[j] = own; continue; }
      let best = -1e9, bi = 0; const P = st[f - 1];
      for (let i = 0; i < P.length; i++) {
        const tr = !P[i].hz && !S[j].hz ? 0 : (!P[i].hz || !S[j].hz) ? 0.14 : 0.6 * Math.abs(P[i].l - S[j].l);
        const v = cost[i] - tr; if (v > best) { best = v; bi = i; }
      }
      cur[j] = best + own; bk[j] = bi;
    }
    cost = cur; back[f] = bk; st[f] = S;
  }
  const path = new Array(n); let j = 0;
  if (n) { for (let i = 1; i < cost.length; i++) if (cost[i] > cost[j]) j = i; }
  for (let f = n - 1; f >= 0; f--) { path[f] = st[f][j]; j = back[f][j]; }
  return path;
}

/* Medición completa. Es un generador para poder mostrar el avance sin bloquear la pantalla: va dando 0…1. */
function* vzTrackGen(data, sr) {
  let clip = 0, peakAbs = 0;
  for (let i = 0; i < data.length; i++) { const a = Math.abs(data[i]); if (a > peakAbs) peakAbs = a; if (a > 0.985) clip++; }
  const x = vzBiquad(vzResample(data, sr), 70, "hp");
  yield 0.1;
  const nF = Math.max(0, Math.floor(x.length / (VZ_HOP * VZ_SR)) - 1);
  const db = vzEnergy(x, nF, 0.032);
  const band = vzEnergy(vzBiquad(vzBiquad(x, 250, "hp"), 2600, "lp"), nF, 0.036);
  yield 0.2;
  const lp = vzBiquad(x, 1800, "lp"), y = new Float32Array(x.length >> 1);
  for (let i = 0; i < y.length; i++) y[i] = (lp[2 * i] + lp[Math.min(lp.length - 1, 2 * i + 1)]) / 2;
  const sr8 = VZ_SR / 2, W = Math.round(0.03 * sr8), minL = Math.floor(sr8 / 520), maxL = Math.ceil(sr8 / 60), nc = new Float32Array(maxL + 4);
  const y4 = new Float32Array(y.length >> 1), lp2 = vzBiquad(y, 1500, "lp", sr8);
  for (let i = 0; i < y4.length; i++) y4[i] = (lp2[2 * i] + lp2[2 * i + 1]) / 2;
  const top = vzPct(db, 98), low = vzPct(db, 5);
  const cands = new Array(nF), unv = new Float32Array(nF);
  for (let f = 0; f < nF; f++) {
    const rel = Math.pow(10, (db[f] - top) / 20);
    unv[f] = 0.45 + vzClamp(2 - rel / (0.03 / 1.45), 0, 2);
    cands[f] = rel > 0.012 ? vzCands2(y4, y, Math.round((f + 0.5) * VZ_HOP * sr8), W, minL, maxL, sr8, nc) : [];
    if (f % 400 === 399) yield 0.2 + 0.6 * f / nF;
  }
  let path = vzViterbi(cands, unv, 60, 520);
  const hz1 = path.filter(p => p.hz).map(p => p.hz);
  if (hz1.length > 30) path = vzViterbi(cands, unv, Math.max(60, 0.6 * vzPct(hz1, 25)), Math.min(520, 2.3 * vzPct(hz1, 75)));
  yield 0.9;
  const frames = new Array(nF);
  for (let f = 0; f < nF; f++) frames[f] = { t: (f + 0.5) * VZ_HOP, db: db[f], e: band[f], hz: path[f].hz || 0, r: path[f].hz ? path[f].r : 0 };
  // Un cuadro suelto con voz (menos de 3 seguidos) es ruido.
  for (let i = 0; i < nF;) { if (!frames[i].hz) { i++; continue; } let j = i; while (j + 1 < nF && frames[j + 1].hz) j++; if (j - i < 2) for (let k = i; k <= j; k++) frames[k].hz = 0; i = j + 1; }
  frames.cap = { clip: data.length ? clip / data.length : 0, peakAbs, low, top, dur: data.length / sr };
  return frames;
}
function vzAnalyzeBuffer(data, sr) { const g = vzTrackGen(data, sr); let s = g.next(); while (!s.done) s = g.next(); return s.value; }
async function vzAnalyzeAsync(data, sr, onProgress) {
  const g = vzTrackGen(data, sr); let s = g.next(), last = performance.now();
  while (!s.done) {
    if (performance.now() - last > 60) { onProgress?.(s.value); await new Promise(r => setTimeout(r, 0)); last = performance.now(); }
    s = g.next();
  }
  return s.value;
}

/* Lectura rápida de un trocito, solo para pintar en vivo. */
function vzFeat(buf, sr, t) {
  let s = 0, m = 0; for (let i = 0; i < buf.length; i++) m += buf[i]; m /= buf.length || 1;
  for (let i = 0; i < buf.length; i++) s += (buf[i] - m) ** 2;
  const db = 10 * Math.log10(s / (buf.length || 1) + 1e-10);
  let hz = 0, r = 0;
  if (db > -75) {
    const k = Math.max(1, Math.round(sr / 8000)), n = Math.floor(buf.length / k), y = new Float32Array(n), sr2 = sr / k;
    for (let i = 0; i < n; i++) { let q = 0; for (let j = 0; j < k; j++) q += buf[i * k + j]; y[i] = q / k - m; }
    const maxL = Math.min(Math.ceil(sr2 / 65), (n >> 1) - 4), W = n - maxL - 4;
    if (W > 60) {
      const c = vzCands(y, n >> 1, W, Math.floor(sr2 / 480), maxL, sr2, new Float32Array(maxL + 4));
      if (c.length && c[0].r > 0.6) { const best = c.filter(q => q.r > c[0].r - 0.06).sort((p, q) => q.hz - p.hz)[0]; hz = best.hz; r = best.r; }
    }
  }
  return { t, db, hz, r };
}

/* ---------- Resumen de una toma ---------- */
/* opts.min: segundos mínimos de voz (3 en una toma normal; menos en ejercicios de una frase).
   opts.words: palabras del texto leído, si se sabe. */
function vzSummarize(frames, transcript = "", opts = {}) {
  const need = opts.min ?? 3;
  if (!frames || frames.length < 60) return { error: "La toma es demasiado corta. Habla unos segundos más." };
  const dt = VZ_HOP, N = frames.length, cap = frames.cap || {};
  if ((cap.peakAbs ?? 1) < 1e-4) return { error: "El micrófono no envió ningún sonido. Comprueba que no esté silenciado y elige otro micrófono en «Micrófono».", code: "mute" };
  const dbs = frames.map(f => f.db), voicedDb = [], rest = [];
  frames.forEach(f => (f.hz ? voicedDb : rest).push(f.db));
  if (voicedDb.length * dt < Math.min(0.4, need / 3)) return { error: "Oigo sonido, pero no una voz clara. Acércate al micrófono (a un palmo), habla con tu volumen normal o elige otro micrófono en «Micrófono».", code: "novoice" };
  const peak = vzPct(voicedDb, 90), noise = Math.min(vzPct(dbs, 4), rest.length > 30 ? vzPct(rest, 25) : 1e9);
  const snr = peak - noise;
  // Umbral de voz: 24 dB por debajo de tu voz fuerte, o un poco por encima del ruido si hay mucho ruido.
  const thr = Math.min(peak - 9, Math.max(peak - 24, noise + Math.max(5, 0.2 * snr)));
  const sp = frames.map(f => f.db > thr || (f.hz > 0 && f.db > thr - 4));
  const runsOf = (val) => { const out = []; let i = 0; while (i < N) { if (sp[i] === val) { let j = i; while (j + 1 < N && sp[j + 1] === val) j++; out.push([i, j]); i = j + 1; } else i++; } return out; };
  for (const [a, b] of runsOf(false)) if (a > 0 && b < N - 1 && (b - a + 1) * dt < 0.22) sp.fill(true, a, b + 1);
  // Ruidos sin voz (golpes, teclado, respiración) fuera.
  for (const [a, b] of runsOf(true)) { let v = 0; for (let k = a; k <= b; k++) if (frames[k].hz) v++; if (v * dt < 0.06 || (b - a + 1) * dt < 0.1) sp.fill(false, a, b + 1); }
  const runs = runsOf(true).map(([a, b]) => ({ a, b, t0: a * dt, t1: (b + 1) * dt, dur: (b - a + 1) * dt }));
  if (!runs.length) return { error: "No detecto una voz clara. Acércate al micrófono y prueba otra vez.", code: "novoice" };
  const T = runs[runs.length - 1].t1 - runs[0].t0, speak = runs.reduce((s, r) => s + r.dur, 0);
  if (speak < need) return { error: need >= 3 ? `Solo he oído ${speak.toFixed(1).replace(".", ",")} s de voz. Habla al menos 10 segundos seguidos.` : "La frase ha quedado muy corta. Repítela un poco más despacio.", code: "short" };
  const pauses = []; for (let i = 1; i < runs.length; i++) pauses.push({ t0: runs[i - 1].t1, t1: runs[i].t0, d: runs[i].t0 - runs[i - 1].t1 });

  const felt = pauses.filter(p => p.d >= 0.35), blocks = [];
  runs.forEach(r => { const b = blocks[blocks.length - 1]; if (b && r.t0 - b.t1 < 0.35) b.t1 = r.t1; else blocks.push({ t0: r.t0, t1: r.t1 }); });
  const bl = blocks.map(b => b.t1 - b.t0);

  // Sílabas: picos de la energía sonora, con relieve, en zona con tono.
  const env = new Float32Array(N), G = [0.06, 0.24, 0.4, 0.24, 0.06];
  for (let i = 0; i < N; i++) { let s = 0; for (let k = -2; k <= 2; k++) s += G[k + 2] * frames[vzClamp(i + k, 0, N - 1)].e; env[i] = s; }
  const eTop = vzPct(frames.filter(f => f.hz).map(f => f.e), 90);
  const vNear = (i) => { for (let k = Math.max(0, i - 2); k <= Math.min(N - 1, i + 2); k++) if (frames[k].hz) return true; return false; };
  const nuclei = [];
  runs.forEach(r => {
    const pk = []; let valley = env[r.a], cand = -1;
    const DIP = VZ_TUNE.dip;
    for (let i = r.a; i <= r.b; i++) {
      if (cand < 0) { if (env[i] < valley) valley = env[i]; if (env[i] - valley >= DIP && vNear(i) && env[i] > eTop - 26) cand = i; }
      else if (env[i] > env[cand]) cand = i;
      else if (env[cand] - env[i] >= DIP) { pk.push(cand); cand = -1; valley = env[i]; }
    }
    if (cand >= 0) pk.push(cand);
    const ok = []; pk.forEach(i => { if (ok.length && (i - ok[ok.length - 1]) * dt < VZ_TUNE.gap) { if (env[i] > env[ok[ok.length - 1]]) ok[ok.length - 1] = i; } else ok.push(i); });
    // Vocales largas con cambio de tono (dos sílabas unidas) no se cuentan aparte: solo se asegura 1 por tramo.
    r.syl = Math.max(1, ok.length); r.nuc = ok; nuclei.push(...ok);
  });
  const syl = runs.reduce((s, r) => s + r.syl, 0);
  const sylRate = syl / T, artic = syl / speak;
  const wpm = sylRate * 60 / VZ_NUC_PER_WORD;

  // Tono y melodía (semitonos sobre 100 Hz)
  const voiced = []; runs.forEach(r => { for (let i = r.a; i <= r.b; i++) if (frames[i].hz) voiced.push(vzSt(frames[i].hz)); });
  const med = vzPct(voiced, 50), clean = voiced.filter(s => Math.abs(s - med) <= 12);
  const okTone = clean.length * dt >= 0.3;
  const range = okTone ? vzPct(clean, 90) - vzPct(clean, 10) : NaN, hz = okTone ? 100 * 2 ** (med / 12) : NaN;

  // Cada tramo (frase): final, volumen, velocidad, melodía
  const ends = { n: 0, up: 0, fall: 0, flat: 0 }; let fadeN = 0, fadeBase = 0;
  runs.forEach(r => {
    const vi = []; for (let i = r.a; i <= r.b; i++) if (frames[i].hz) { const s = vzSt(frames[i].hz); if (Math.abs(s - med) <= 13) vi.push([i, s]); }
    const sts = vi.map(p => p[1]); r.st = sts.length ? vzPct(sts, 50) : NaN; r.range = sts.length > 25 ? vzPct(sts, 90) - vzPct(sts, 10) : NaN;
    r.rate = r.dur >= 0.8 ? r.syl / r.dur : NaN; r.wpm = r.rate * 60 / VZ_NUC_PER_WORD;
    const loud = []; for (let i = r.a; i <= r.b; i++) loud.push(dbs[i]); r.loud = vzPct(loud, 75);
    r.end = null; r.fade = false;
    if (r.dur >= 0.45 && vi.length >= 14) {
      // Ventana final: desde la penúltima sílaba (0,35–0,9 s de voz).
      const last = vi[vi.length - 1][0], pen = r.nuc.length >= 2 ? r.nuc[r.nuc.length - 2] : last - 45;
      const from = vzClamp(pen, last - 90, last - 35), tail = vi.filter(p => p[0] >= from);
      if (tail.length >= 8) {
        const k = Math.max(3, Math.round(tail.length * 0.25)), h = vzPct(tail.slice(0, k).map(p => p[1]), 50), e = vzPct(tail.slice(-k).map(p => p[1]), 50);
        const mx = Math.max(...tail.map(p => p[1])); const d = e - h;
        r.endSt = d; r.endRel = e - r.st;
        r.end = d >= 1.8 || (d >= 1 && r.endRel >= 2) ? "up" : d <= -1.5 || (mx - e >= 2 && r.endRel <= -0.5) || (d <= -0.7 && r.endRel <= -1.5) ? "fall" : "flat";
        ends.n++; ends[r.end]++;
      }
    }
    if (r.dur >= 0.6 && r.nuc.length >= 3) {
      const ls = r.nuc.map(i => dbs[i]), body = vzPct(ls.slice(0, -1), 50);
      fadeBase++; r.fadeDb = body - ls[ls.length - 1]; r.fade = r.fadeDb > 10; if (r.fade) fadeN++;
    }
  });
  const big = runs.filter(r => r.dur >= 0.5);
  const dyn = big.length >= 3 ? vzPct(big.map(r => r.loud), 92) - vzPct(big.map(r => r.loud), 8) : NaN;
  const rates = runs.filter(r => r.dur >= 1).map(r => r.rate), rateCV = rates.length >= 3 ? vzSd(rates) / (vzMean(rates) || 1) : NaN;
  let energyDrop = NaN;
  if (T >= 25 && big.length >= 6) { const k = Math.floor(big.length / 3); energyDrop = vzMean(big.slice(0, k).map(r => r.loud)) - vzMean(big.slice(-k).map(r => r.loud)); }

  // Énfasis: sílabas que sobresalen claramente de su frase en tono o en volumen.
  const emph = [];
  runs.forEach(r => { if (r.nuc.length < 4) return; const md = vzPct(r.nuc.map(i => dbs[i]), 50); r.nuc.forEach(i => { const f = frames[i]; const s = f.hz ? vzSt(f.hz) - r.st : 0; if ((s >= 3 && s <= 13) || dbs[i] - md >= 5) { if (!emph.length || i * dt - emph[emph.length - 1] > 0.5) emph.push(i * dt); } }); });

  // Sonidos alargados y planos («eeeh», «mmm»): posibles muletillas.
  const sylDur = speak / Math.max(1, syl), minHold = Math.max(0.36, 2 * sylDur), holds = [];
  for (let i = 0; i < N;) {
    if (!frames[i].hz) { i++; continue; }
    let j = i, lo = 1e9, hi = -1e9, dl = 1e9, dh = -1e9, el = 1e9, eh = -1e9;
    while (j < N && frames[j].hz) {
      const s = vzSt(frames[j].hz), d = frames[j].db, e = frames[j].e - frames[j].db;
      const a = Math.min(lo, s), b = Math.max(hi, s), c = Math.min(dl, d), g = Math.max(dh, d), p = Math.min(el, e), q = Math.max(eh, e);
      if (b - a > 1.1 || g - c > 5 || q - p > 4) break;
      lo = a; hi = b; dl = c; dh = g; el = p; eh = q; j++;
    }
    if ((j - i) * dt >= minHold) { holds.push({ t0: i * dt, t1: j * dt }); i = j; } else i += Math.max(1, Math.floor((j - i) / 3));
  }

  // Nitidez (relación armónicos-ruido)
  const rs = frames.filter(f => f.hz && f.r > 0.5).map(f => f.r), hnr = rs.length > 50 ? vzMean(rs.map(r => 10 * Math.log10(r / (1 - Math.min(0.995, r))))) : NaN;

  // Palabras: transcripción o texto leído
  const txt = (transcript || "").trim();
  let words = txt ? txt.split(/\s+/).length : 0, read = false;
  if (!words && opts.words) { const exp = opts.syl || opts.words * 1.85; if (syl > exp * 0.6 && syl < exp * 1.2) { words = opts.words; read = true; } }
  let wpmText = words >= 8 ? words / (T / 60) : NaN;
  // Si las palabras no cuadran con los golpes de voz (transcripción incompleta o inventada), no se usan.
  if (words > 0 && (wpmText < wpm * 0.55 || wpmText > wpm * 1.7)) wpmText = NaN;
  const fl = txt ? vzFillers(txt) : null;

  const q = { snr, clip: cap.clip || 0, level: peak, boosted: !!cap.boosted };
  q.st = snr < 14 || peak < -62 ? "bad" : snr < 22 || q.clip > 0.002 || peak < -52 ? "warn" : "ok";
  q.msgs = [];
  if (snr < 22) q.msgs.push("Hay ruido de fondo: graba en un sitio más silencioso o acércate al micrófono.");
  if (q.clip > 0.002) q.msgs.push("El sonido se satura: aléjate un poco del micrófono o baja su volumen.");
  if (peak < -52) q.msgs.push("Tu voz llega floja: acércate a un palmo del micrófono o activa «Refuerzo».");
  if (q.boosted) q.msgs.push("El refuerzo iguala el volumen, así que el contraste de volumen es solo orientativo.");

  return {
    T, speak, syl, sylRate, artic, wpm: Number.isFinite(wpmText) ? wpmText : wpm, wpmEst: wpm, wpmText, wpmExact: Number.isFinite(wpmText), read, words,
    hz, range, sd: okTone ? vzSd(clean) : NaN, lowHz: okTone ? 100 * 2 ** (vzPct(clean, 5) / 12) : NaN, highHz: okTone ? 100 * 2 ** (vzPct(clean, 95) / 12) : NaN,
    ends, upR: ends.n ? ends.up / ends.n : NaN, fallR: ends.n ? ends.fall / ends.n : NaN, fadeR: fadeBase ? fadeN / fadeBase : NaN,
    pauses: felt.length, ppm: felt.length / (T / 60), longP: felt.filter(p => p.d >= 0.7).length, meanP: vzMean(felt.map(p => p.d)), silR: 1 - speak / T, pauseList: felt, blocks,
    dyn, rateCV, meanRun: vzMean(bl), longRun: Math.max(...bl), energyDrop, emph, emphPm: emph.length / (T / 60), holds, hnr, q,
    level: peak, fillers: fl ? fl.n : NaN, fillersPm: fl ? fl.n / (T / 60) : NaN, fillerList: fl ? fl.list : [],
    runs: runs.map(({ a, b, nuc, ...r }) => r), thr, med
  };
}
const VZ_TUNE = { dip: 1.5, gap: 0.07 };

const VZ_FILLER_RX = /(?<![\p{L}])(eh+m*|e+m+|mm+|ah+|este+(?=[,.…])|o sea|digamos|en plan|como que|tipo que|básicamente|literalmente|¿sabes\?|¿vale\?|¿no\?|¿verdad\?|pues nada|bueno pues|y nada)(?![\p{L}])/giu;
/* Muletillas en un texto: cuántas y cuáles. */
function vzFillers(txt) {
  const map = {}; let n = 0;
  for (const m of (txt || "").matchAll(VZ_FILLER_RX)) { const k = m[1].toLowerCase().replace(/^eh+m*$|^e+m+$|^mm+$|^ah+$/, "eh / mmm"); map[k] = (map[k] || 0) + 1; n++; }
  return { n, list: Object.entries(map).sort((a, b) => b[1] - a[1]) };
}

/* ---------- Micrófono ---------- */
const VZ = { tok: 0, live: false, ctx: null, stream: null, node: null, src: null, sr: 48000, pcm: [], n: 0, frames: [], cap: null, audioUrl: null, blob: null, transcript: "", onStop: null };

function micCfg() { try { return Object.assign({ deviceId: "", mode: "auto", weak: false }, JSON.parse(localStorage.getItem(MIC_STORE) || "{}")); } catch { return { deviceId: "", mode: "auto", weak: false }; } }
function micSave(patch) { try { localStorage.setItem(MIC_STORE, JSON.stringify({ ...micCfg(), ...patch })); } catch { /* sin almacenamiento */ } }
async function micList() {
  try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === "audioinput" && d.deviceId && !["default", "communications"].includes(d.deviceId)); } catch { return []; }
}
async function micOpen(boost) {
  const c = micCfg();
  const audio = { echoCancellation: false, noiseSuppression: !!boost, autoGainControl: !!boost };
  if (c.deviceId) {
    try { return await navigator.mediaDevices.getUserMedia({ audio: { ...audio, deviceId: { exact: c.deviceId } } }); }
    catch (e) { if (!/Overconstrained|NotFound/.test(e.name)) throw e; micSave({ deviceId: "" }); }
  }
  return navigator.mediaDevices.getUserMedia({ audio });
}
const VZ_TAP = "class T extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const c=i[0]&&i[0][0];if(c)for(let k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n===1024){this.port.postMessage(this.b);this.b=new Float32Array(1024);this.n=0}}return true}}registerProcessor('vz-tap',T)";

/* Empieza a grabar. onFrame: lectura en vivo · onHealth: cómo llega la voz · onBusy: avance del análisis · onStop: listo (VZ.frames). */
async function vzMicStart({ onFrame, onStop, onHealth, onBusy, maxSec = 180 } = {}) {
  vzMicStop(true);
  const tok = ++VZ.tok;
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("Este navegador no permite usar el micrófono aquí. Abre la app en Chrome o Edge, con una dirección https.");
  // Nada de la app debe sonar ni escuchar a la vez.
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (typeof pfShut === "function" && typeof PF !== "undefined" && PF.el) { pfShut(); PF.rec?.cancel?.(); }
  const Ctx = window.AudioContext || window.webkitAudioContext, ctx = new Ctx();
  ctx.resume().catch(() => {});
  const c = micCfg();
  let boost = c.mode === "boost" || (c.mode === "auto" && c.weak), stream;
  const drop = () => { stream?.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); };
  try { stream = await micOpen(boost); } catch (e) { drop(); throw e; }
  let node = null;
  try {
    if (ctx.audioWorklet) {
      const url = URL.createObjectURL(new Blob([VZ_TAP], { type: "text/javascript" }));
      try { await ctx.audioWorklet.addModule(url); node = new AudioWorkletNode(ctx, "vz-tap", { channelCount: 1, channelCountMode: "explicit" }); } finally { URL.revokeObjectURL(url); }
    }
  } catch { node = null; }
  const old = !node;
  if (old) node = ctx.createScriptProcessor(2048, 1, 1);
  if (ctx.state !== "running") await Promise.race([ctx.resume().catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
  if (tok !== VZ.tok) { drop(); throw new Error("Grabación cancelada."); }
  if (ctx.state !== "running") { drop(); throw new Error("El navegador dejó el sonido en pausa. Toca la pantalla y pulsa «Grabar» otra vez."); }
  let src = ctx.createMediaStreamSource(stream);
  if (VZ.audioUrl && VZ.audioUrl !== state.vzLast?.audio) URL.revokeObjectURL(VZ.audioUrl);
  Object.assign(VZ, { ctx, stream, node, src, sr: ctx.sampleRate, pcm: [], n: 0, frames: [], live: true, onStop, onBusy, boosted: boost, maxAbs: 0, transcript: "", audioUrl: null, blob: null });
  const win = Math.round(ctx.sampleRate * 0.045), step = Math.round(ctx.sampleRate * 0.03);
  let tail = new Float32Array(win), since = 0, lastHealth = 0, swapping = false;
  const feed = (ch) => {
    if (!VZ.live || VZ.tok !== tok || swapping) return;
    VZ.pcm.push(ch); VZ.n += ch.length; since += ch.length;
    for (let i = 0; i < ch.length; i++) { const a = ch[i] < 0 ? -ch[i] : ch[i]; if (a > VZ.maxAbs) VZ.maxAbs = a; }
    if (ch.length >= win) tail = ch.slice(ch.length - win); else { tail.copyWithin(0, ch.length); tail.set(ch, win - ch.length); }
    if (since < step) return;
    since = 0;
    const f = vzFeat(tail, VZ.sr, VZ.n / VZ.sr);
    VZ.frames.push(f);
    onFrame?.(f);
    if (f.t - lastHealth > 0.4) {
      lastHealth = f.t;
      const h = vzHealth(VZ.frames, f.t);
      if (h.weak && !VZ.boosted && micCfg().mode === "auto") { micSave({ weak: true }); if (onHealth) { swap(); return; } }
      onHealth?.(h);
    }
    if (f.t > maxSec) vzMicStop();
  };
  // La voz llega demasiado floja: se reabre el micrófono con refuerzo y se empieza de cero.
  const swap = async () => {
    swapping = true; VZ.boosted = true;
    onHealth?.({ st: "warn", msg: "Tu voz llegaba muy floja. Activo el refuerzo…" });
    try {
      VZ.stream.getTracks().forEach(t => t.stop()); VZ.src.disconnect();
      const s2 = await micOpen(true);
      if (!VZ.live || VZ.tok !== tok) { s2.getTracks().forEach(t => t.stop()); return; }
      VZ.stream = s2; VZ.src = ctx.createMediaStreamSource(s2); VZ.src.connect(node);
      VZ.pcm = []; VZ.n = 0; VZ.frames = []; VZ.maxAbs = 0; lastHealth = 0;
      onHealth?.({ st: "warn", msg: "Refuerzo activado: empieza otra vez desde el principio." });
    } catch { vzMicStop(); } finally { swapping = false; }
  };
  if (old) node.onaudioprocess = (e) => feed(Float32Array.from(e.inputBuffer.getChannelData(0)));
  else node.port.onmessage = (e) => feed(e.data);
  src.connect(node);
  const mute = ctx.createGain(); mute.gain.value = 0; node.connect(mute).connect(ctx.destination);
  stream.getAudioTracks()[0]?.addEventListener("ended", () => { if (VZ.live && VZ.tok === tok && !swapping) vzMicStop(); });
}

/* Cómo está llegando la voz ahora mismo. */
function vzHealth(frames, t) {
  if (t > 1.2 && VZ.maxAbs < 1e-5) return { st: "bad", msg: "El micrófono no envía sonido. ¿Está silenciado? Elige otro en «Micrófono»." };
  const rec = frames.slice(-100), v = rec.filter(f => f.hz).map(f => f.db), all = rec.map(f => f.db);
  if (v.length < 8) return t > 4 ? { st: "warn", msg: "No oigo tu voz. Acércate y habla con tu volumen normal." } : { st: "wait", msg: "Te escucho. Empieza cuando quieras…" };
  const level = vzPct(v, 80), low = vzPct(all, 8), snr = level - low;
  if (v.length > 20 && ((level < -50 && snr < 18) || level < -60)) return { st: "warn", weak: true, level, msg: "Tu voz llega muy floja: acércate al micrófono." };
  if (level > -7) return { st: "warn", level, msg: "Demasiado fuerte: se satura. Aléjate un poco." };
  if (rec.length >= 95 && snr < 11) return { st: "warn", level, msg: "Hay mucho ruido de fondo o estás lejos del micrófono." };
  return { st: "ok", level, msg: "Te oigo bien." };
}

function vzMicStop(silent = false) {
  const was = VZ.live;
  VZ.tok += 1;
  if (!was) return;
  VZ.live = false;
  VZ.stream?.getTracks().forEach(t => t.stop());
  try { VZ.src?.disconnect(); VZ.node?.disconnect(); } catch { /* ya */ }
  VZ.ctx?.close().catch(() => {});
  const { pcm, n, sr, onStop, onBusy, boosted } = VZ;
  Object.assign(VZ, { stream: null, ctx: null, node: null, src: null, pcm: [], onStop: null, onBusy: null });
  if (silent || !onStop) return;
  (async () => {
    const x = new Float32Array(n); let o = 0; for (const c of pcm) { x.set(c, o); o += c.length; }
    onBusy?.(0);
    const tok = VZ.tok, frames = await vzAnalyzeAsync(x, sr, onBusy);
    if (VZ.tok !== tok && VZ.live) return; // ya se está grabando otra
    frames.cap.boosted = boosted;
    VZ.frames = frames;
    VZ.blob = vzWav(x, sr);
    VZ.audioUrl = URL.createObjectURL(VZ.blob);
    onStop();
  })();
}

/* Grabación en WAV a 24 kHz, con el volumen subido si llegó floja (solo para escucharla). */
function vzWav(x, sr) {
  const out = sr > 24000 ? 24000 : sr, y = vzResample(x, sr, out);
  let pk = 0; for (let i = 0; i < y.length; i++) pk = Math.max(pk, Math.abs(y[i]));
  const g = pk > 1e-4 ? Math.min(30, 0.85 / pk) : 1, dv = new DataView(new ArrayBuffer(44 + y.length * 2));
  const str = (p, t) => { for (let i = 0; i < t.length; i++) dv.setUint8(p + i, t.charCodeAt(i)); };
  str(0, "RIFF"); dv.setUint32(4, 36 + y.length * 2, true); str(8, "WAVEfmt "); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, out, true); dv.setUint32(28, out * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); str(36, "data"); dv.setUint32(40, y.length * 2, true);
  for (let i = 0; i < y.length; i++) dv.setInt16(44 + 2 * i, vzClamp(Math.round(y[i] * g * 32767), -32768, 32767), true);
  return new Blob([dv.buffer], { type: "audio/wav" });
}

function vzMicError(e) {
  const n = e?.name || "";
  if (n === "NotAllowedError" || n === "SecurityError") return "No tengo permiso para usar el micrófono. Permítelo en el candado de la barra de direcciones (o en los ajustes de la app) y vuelve a intentarlo.";
  if (n === "NotFoundError") return "No encuentro ningún micrófono conectado.";
  if (n === "NotReadableError" || n === "AbortError") return "Otra aplicación está usando el micrófono (Zoom, Teams, la grabadora…). Ciérrala y vuelve a intentarlo.";
  return e?.message || "No pude abrir el micrófono.";
}
