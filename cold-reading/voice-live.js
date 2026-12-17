/* Voz en vivo y sus gráficas.
   - VzLive: mide la voz mientras hablas (un cuadro cada 10 ms, con 0,1 s de retraso). Usa el mismo seguimiento de tono que el
     análisis final: camino más creíble entre candidatos, así la línea no salta de octava ni se llena de puntos sueltos.
   - vzScope: la gráfica en vivo (60 imágenes por segundo, eje fijo en tu voz).
   - vzTakeChart: la gráfica de una toma ya grabada (acercar, mover, tocar para oír).
   - vzPhraseChart: la melodía de una frase modelo y la tuya encima. */

/* ---------- Medición en vivo ---------- */
function vzBq(fc, type, sr) {
  const w = 2 * Math.PI * fc / sr, c = Math.cos(w), al = Math.sin(w) / Math.SQRT2, a0 = 1 + al, k = type === "hp" ? (1 + c) / 2 : (1 - c) / 2;
  const b0 = k / a0, b1 = (type === "hp" ? -2 : 2) * k / a0, a1 = -2 * c / a0, a2 = (1 - al) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return (x) => { const y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
}

class VzLive {
  constructor(sr) {
    this.k = Math.max(1, Math.round(sr / 8000)); this.sr2 = sr / this.k;
    this.hp = vzBq(70, "hp", sr); this.l1 = vzBq(1700, "lp", sr); this.l2 = vzBq(1700, "lp", sr); this.bp = vzBq(250, "hp", this.sr2);
    this.hop = this.sr2 * VZ_HOP; this.W = Math.round(0.03 * this.sr2);
    this.minL = Math.floor(this.sr2 / 520); this.maxL = Math.ceil(this.sr2 / 60); this.need = ((this.W + this.maxL) >> 1) + 6;
    const N = 8192;
    this.y = new Float32Array(N); this.pw = new Float32Array(N); this.pe = new Float32Array(N); this.n0 = 0; this.len = 0;
    this.acc = 0; this.j = 0; this.f = 0; this.nc = new Float32Array(this.maxL + 4);
    this.top = -50; this.floor = 0; this.db = -90; this.hist = []; this.cost = null; this.lag = 7; this.seen = []; this.lo = 60; this.hi = 520;
  }
  push(ch) {
    const { k, hp, l1, l2, bp } = this;
    for (let i = 0; i < ch.length; i++) {
      const v = hp(ch[i]), w = l2(l1(v));
      this.acc += v * v;
      if (++this.j < k) continue;
      if (this.len === this.y.length) { const cut = 4096; for (const a of [this.y, this.pw, this.pe]) a.copyWithin(0, cut); this.n0 += cut; this.len -= cut; }
      const b = bp(w);
      this.y[this.len] = w; this.pw[this.len] = this.acc / k; this.pe[this.len] = b * b; this.len++;
      this.acc = 0; this.j = 0;
    }
    const out = [];
    for (;;) {
      const c = Math.round((this.f + 0.5) * this.hop) - this.n0;
      if (c + this.need > this.len) return out;
      const e = this.frame(c);
      if (e) out.push(e);
      this.f++;
    }
  }
  mean(a, c, h) { let s = 0; const p = Math.max(0, c - h), q = Math.min(this.len, c + h); for (let i = p; i < q; i++) s += a[i]; return 10 * Math.log10(s / Math.max(1, q - p) + 1e-10); }
  frame(c) {
    const h = Math.round(this.sr2 * 0.016), db = this.mean(this.pw, c, h), e = this.mean(this.pe, c, h);
    this.db = db;
    this.top = Math.max(-62, db, this.top - 0.01);
    this.floor = db < this.floor ? db : this.floor + 0.02;
    const rel = Math.pow(10, (db - this.top) / 20), unv = 0.45 + vzClamp(2 - rel / 0.0207, 0, 2);
    let cands = rel > 0.012 ? vzCands(this.y.subarray(0, this.len), c, this.W, this.minL, this.maxL, this.sr2, this.nc) : [];
    if (db < this.floor + 4) cands = cands.filter(x => x.r > 0.8);
    const S = [{ hz: 0, r: unv, l: 0 }];
    for (const q of cands) if (q.hz >= this.lo && q.hz <= this.hi) S.push({ hz: q.hz, r: q.r, l: Math.log2(q.hz) });
    const cur = new Float32Array(S.length), bk = new Int16Array(S.length), P = this.hist.length ? this.hist[this.hist.length - 1].S : null;
    let mx = -1e9;
    for (let j = 0; j < S.length; j++) {
      const own = S[j].hz ? S[j].r - 0.02 * Math.log2(this.hi / S[j].hz) : S[j].r;
      let best = P ? -1e9 : 0, bi = 0;
      if (P) for (let i = 0; i < P.length; i++) {
        const tr = !P[i].hz && !S[j].hz ? 0 : (!P[i].hz || !S[j].hz) ? 0.14 : 0.6 * Math.abs(P[i].l - S[j].l), v = this.cost[i] - tr;
        if (v > best) { best = v; bi = i; }
      }
      cur[j] = best + own; bk[j] = bi; if (cur[j] > mx) mx = cur[j];
    }
    for (let j = 0; j < cur.length; j++) cur[j] -= mx;
    this.cost = cur; this.hist.push({ t: (this.f + 0.5) * VZ_HOP, db, e, S, bk });
    if (this.hist.length <= this.lag) return null;
    let j = 0; for (let i = 1; i < cur.length; i++) if (cur[i] > cur[j]) j = i;
    for (let q = this.hist.length - 1; q > 0; q--) j = this.hist[q].bk[j];
    const o = this.hist.shift(), st = o.S[j];
    if (st.hz) {
      this.seen.push(st.hz); if (this.seen.length > 600) this.seen.shift();
      if (this.seen.length >= 40 && this.seen.length % 20 === 0) { this.lo = Math.max(60, 0.6 * vzPct(this.seen, 25)); this.hi = Math.min(520, 2.3 * vzPct(this.seen, 75)); }
    }
    return { t: o.t, db: o.db, e: o.e, hz: st.hz, r: st.hz ? st.r : 0 };
  }
}
/* Hora del audio ahora mismo (suave, aunque los trozos lleguen a saltos). */
function vzAudioNow() { return VZ.live ? (VZ.tNow || 0) + Math.min(0.08, (performance.now() - (VZ.pNow || 0)) / 1000) : VZ.tNow || 0; }

/* ---------- De los cuadros a una línea limpia ---------- */
function vzTrack(frames, { from = -Infinity, med = null } = {}) {
  const runs = []; let cur = null;
  for (const f of frames) {
    if (f.t < from) continue;
    const s = f.hz ? vzSt(f.hz) : null;
    if (s === null || (med !== null && Math.abs(s - med) > 15)) { cur = null; continue; }
    if (cur) { const p = cur[cur.length - 1]; if (Math.abs(s - p.s) > 4 || f.t - p.t > 0.03) cur = null; }
    if (!cur) runs.push(cur = []);
    cur.push({ t: f.t, s, db: f.db });
  }
  const keep = runs.filter(r => r.length >= 5);
  // Un trocito una octava fuera de sus vecinos es un error de medida: se recoloca.
  keep.forEach((r, i) => {
    const m = vzPct(r.map(p => p.s), 50), nb = [keep[i - 1], keep[i + 1]].filter(x => x && Math.min(Math.abs(x[0].t - r[r.length - 1].t), Math.abs(r[0].t - x[x.length - 1].t)) < 0.3 && x.length > r.length);
    if (!nb.length || r.length > 20) return;
    const n = vzMean(nb.map(x => vzPct(x.map(p => p.s), 50))), d = m - n;
    if (Math.abs(Math.abs(d) - 12) < 2) r.forEach(p => { p.s -= Math.sign(d) * 12; });
  });
  for (const r of keep) {
    const a = r.map((_, i) => vzPct(r.slice(Math.max(0, i - 2), i + 3).map(p => p.s), 50));
    r.forEach((p, i) => { p.s = vzMean(a.slice(Math.max(0, i - 3), i + 4)); });
  }
  // Tramos muy juntos (una consonante en medio) se unen con una línea fina.
  const segs = []; let g = null;
  for (const r of keep) {
    const p = g && g[g.length - 1];
    if (p && r[0].t - p.t <= 0.16 && Math.abs(r[0].s - p.s) <= 7) { r[0].soft = true; g.push(...r); } else segs.push(g = [...r]);
  }
  return segs;
}
/* Frases y silencios a partir de los cuadros con voz. */
function vzPhrases(frames) {
  const out = []; let p = null;
  for (const f of frames) {
    if (!f.hz) continue;
    if (p && f.t - p.t1 < 0.32) { p.t1 = f.t; p.n++; } else out.push(p = { t0: f.t, t1: f.t, n: 1 });
  }
  return out.filter(x => x.n >= 8);
}
function vzEndOf(pts) {
  if (pts.length < 20) return null;
  const last = pts[pts.length - 1].t, tail = pts.filter(p => p.t >= last - 0.55).map(p => p.s), k = Math.max(3, Math.round(tail.length * 0.25));
  const d = vzPct(tail.slice(-k), 50) - vzPct(tail.slice(0, k), 50);
  return d >= 1.8 ? "up" : d <= -1.4 ? "fall" : "flat";
}

/* ---------- Pinceles comunes ---------- */
const VS = { ink: "#f5f2ff", dim: "#b4addf", grid: "rgba(255,255,255,0.07)", low: "#4aa8ff", mid: "#b79bff", high: "#ffab4a", vol: "#38c6ff", ok: "#3ef08a", bad: "#ff6b84", font: "600 11.5px Lexend, 'Segoe UI', sans-serif" };
function vzFit(cv) {
  const dpr = Math.min(3, window.devicePixelRatio || 1), W = cv.clientWidth || 340, H = cv.clientHeight || 240, g = cv.getContext("2d");
  const w = Math.round(W * dpr), h = Math.round(H * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = "round"; g.textBaseline = "alphabetic"; g.textAlign = "left";
  return { g, W, H };
}
function vzPill(g, x, y, txt, { bg = "rgba(255,255,255,0.1)", fg = VS.ink, min = -1e9, max = 1e9 } = {}) {
  g.font = "700 11px Lexend, 'Segoe UI', sans-serif";
  const w = g.measureText(txt).width + 14, l = vzClamp(x - w / 2, min, Math.max(min, max - w));
  g.fillStyle = bg; g.beginPath(); g.roundRect(l, y - 10, w, 20, 10); g.fill();
  g.fillStyle = fg; g.textBaseline = "middle"; g.fillText(txt, l + 7, y + 0.5); g.textBaseline = "alphabetic";
}
/* Carril de la melodía: zona normal, guías y nombres. */
function vzLaneBg(g, { L, R, Y, base, span }) {
  g.fillStyle = "rgba(183,155,255,0.09)"; g.fillRect(L, Y(base + 2), R - L, Y(base - 2) - Y(base + 2));
  g.lineWidth = 1; g.strokeStyle = VS.grid;
  for (let q = -8; q <= 8; q += 4) { if (!q || Math.abs(q) >= span) continue; g.beginPath(); g.moveTo(L, Y(base + q)); g.lineTo(R, Y(base + q)); g.stroke(); }
  g.strokeStyle = "rgba(183,155,255,0.5)"; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(L, Y(base)); g.lineTo(R, Y(base)); g.stroke(); g.setLineDash([]);
}
function vzLaneNames(g, { top, h, Y, base }) {
  g.font = VS.font; g.lineWidth = 4; g.strokeStyle = "rgba(16,12,42,0.85)";
  for (const [t, y, c] of [["agudo", top + 14, VS.high], ["tu voz", Y(base) - 5, "#cbb8ff"], ["grave", top + h - 6, VS.low]]) { g.strokeText(t, 6, y); g.fillStyle = c; g.fillText(t, 6, y); }
}
function vzPitchInk(g, Y, base) {
  const G = g.createLinearGradient(0, Y(base + 7), 0, Y(base - 7));
  G.addColorStop(0, VS.high); G.addColorStop(0.5, VS.mid); G.addColorStop(1, VS.low);
  return G;
}
/* Línea de tono: más gruesa cuanto más fuerte hablas. */
function vzDrawTrack(g, segs, X, Y, { ink, base, hiDb = -20, area = true, thin = 2.4, thick = 6, glow = true } = {}) {
  for (const P of segs) {
    if (P.length < 2) continue;
    const curve = () => { g.beginPath(); P.forEach((p, i) => { if (!i) { g.moveTo(X(p.t), Y(p.s)); return; } const q = P[i - 1]; g.quadraticCurveTo(X(q.t), Y(q.s), (X(q.t) + X(p.t)) / 2, (Y(q.s) + Y(p.s)) / 2); }); const e = P[P.length - 1]; g.lineTo(X(e.t), Y(e.s)); };
    if (area) { curve(); g.lineTo(X(P[P.length - 1].t), Y(base)); g.lineTo(X(P[0].t), Y(base)); g.closePath(); g.globalAlpha = 0.13; g.fillStyle = ink; g.fill(); g.globalAlpha = 1; }
    if (glow) { curve(); g.globalAlpha = 0.22; g.strokeStyle = ink; g.lineWidth = thick + 7; g.stroke(); g.globalAlpha = 1; }
    g.strokeStyle = ink;
    const step = Math.max(1, Math.floor(P.length / 260));
    for (let i = step; i < P.length; i += step) {
      const a = P[i - step], b = P[Math.min(P.length - 1, i)], lv = vzClamp(((a.db + b.db) / 2 - (hiDb - 30)) / 30, 0, 1);
      g.lineWidth = b.soft ? 1.6 : thin + (thick - thin) * lv; g.globalAlpha = b.soft ? 0.5 : 1;
      g.beginPath(); g.moveTo(X(a.t), Y(a.s)); g.lineTo(X(b.t), Y(b.s)); g.stroke();
    }
    g.globalAlpha = 1;
  }
}
/* Volumen como barras de onda, alineadas al reloj para que no parpadeen. */
function vzDrawBars(g, frames, X, { mid, h, hi, lo, from, to, step = 0.05, color = VS.vol }) {
  const B = new Map();
  for (const f of frames) { if (f.t < from - step || f.t > to) continue; const k = Math.floor(f.t / step), v = B.get(k); if (v === undefined || f.db > v) B.set(k, f.db); }
  const w = Math.max(1.4, (X(step) - X(0)) * 0.62);
  g.fillStyle = color;
  for (const [k, db] of B) {
    const v = vzClamp((db - lo) / (hi - lo || 1), 0, 1), bh = Math.max(2, v * h);
    g.globalAlpha = 0.25 + 0.75 * v;
    g.beginPath(); g.roundRect(X((k + 0.5) * step) - w / 2, mid - bh / 2, w, bh, w / 2); g.fill();
  }
  g.globalAlpha = 1;
}
const VZ_END_PILL = { fall: ["↓ baja", "rgba(62,240,138,0.2)", "#8ff7bd"], up: ["↑ sube", "rgba(255,171,74,0.22)", "#ffcf96"], flat: ["→ plano", "rgba(255,255,255,0.1)", "#d5cff5"] };
function vzTicks(g, X, from, to, y, R) {
  const span = to - from, st = [1, 2, 5, 10, 15, 30, 60].find(s => span / s <= 7) || 60;
  g.font = VS.font; g.fillStyle = VS.dim; g.textAlign = "center";
  for (let t = Math.ceil(from / st) * st; t <= to; t += st) { const x = X(t); if (x < 22 || x > R - 14) continue; g.fillText(vzClock(t), x, y); }
  g.textAlign = "left";
}

/* ---------- Gráfica en vivo ---------- */
function vzScope(cv, { base = null, win = 7, onStats = null, scen = null } = {}) {
  let on = true, b = base, lock = base !== null, lastStats = 0;
  const draw = () => {
    const { g, W, H } = vzFit(cv), F = VZ.frames, T = vzAudioNow();
    const L = 0, R = W, pT = 8, pH = H * 0.64, vMid = H * 0.8, vH = H * 0.2, start = Math.max(0, T - win * 0.88);
    const X = (t) => L + ((t - start) / win) * (R - L);
    const voiced = F.filter(f => f.hz);
    if (!lock && voiced.length > 25) {
      const m = vzPct(voiced.map(f => vzSt(f.hz)), 50);
      b = b === null ? m : b + (m - b) * 0.05;
      if (voiced.length > 500) lock = true;
    }
    const c = b ?? 12, span = 10, Y = (s) => pT + pH / 2 - vzClamp((s - c) / span, -1, 1) * (pH / 2 - 6);
    vzLaneBg(g, { L, R, Y, base: c, span });
    const vis = F.filter(f => f.t >= start - 1), hi = vis.reduce((a, f) => Math.max(a, f.db), -42);
    vzDrawBars(g, vis, X, { mid: vMid, h: vH, hi, lo: hi - 42, from: start, to: T });
    const segs = vzTrack(vis, { med: voiced.length > 60 ? c : null }), ink = vzPitchInk(g, Y, c);
    vzDrawTrack(g, segs, X, Y, { ink, base: c, hiDb: hi });
    vzLaneNames(g, { top: pT, h: pH, Y, base: c });
    // Pausas y finales de frase
    const ph = vzPhrases(vis), chips = [];
    ph.forEach((p, i) => {
      const nx = ph[i + 1], gap = (nx ? nx.t0 : T) - p.t1;
      if (gap >= 0.45) {
        const x0 = X(p.t1), x1 = X(nx ? nx.t0 : T);
        g.fillStyle = "rgba(56,198,255,0.1)"; g.fillRect(x0, vMid - vH / 2, x1 - x0, vH);
        vzPill(g, (x0 + x1) / 2, vMid, `pausa ${vzFmt(gap, 1)} s`, { bg: "rgba(56,198,255,0.22)", fg: "#c9efff", min: x0 - 30, max: W - 4 });
        const e = vzEndOf(segs.flat().filter(q => q.t >= p.t0 && q.t <= p.t1 + 0.05));
        if (e) chips.push([X(p.t1), ...VZ_END_PILL[e]]);
      }
    });
    chips.forEach(([x, t, bg, fg]) => { if (x > 10) vzPill(g, x, pT + 14, t, { bg, fg, min: 58, max: W - 6 }); });
    vzTicks(g, X, start, start + win, H - 5, W);
    // Cabeza: dónde estás ahora
    const hx = X(T);
    g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 1; g.beginPath(); g.moveTo(hx, pT); g.lineTo(hx, vMid + vH / 2); g.stroke();
    const tip = segs.length ? segs[segs.length - 1][segs[segs.length - 1].length - 1] : null;
    if (tip && T - tip.t < 0.3) {
      const x = X(tip.t), y = Y(tip.s), r = 6 + 5 * vzClamp((tip.db - (hi - 25)) / 25, 0, 1);
      g.globalAlpha = 0.28; g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, r + 5, 0, 7); g.fill(); g.globalAlpha = 1;
      g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
    }
    if (onStats && performance.now() - lastStats > 250) { lastStats = performance.now(); onStats(vzLiveStats(F, b, T, hi)); }
  };
  const loop = () => { if (!on || !cv.isConnected) return; draw(); batFrame(loop); };
  requestAnimationFrame(loop);
  return { stop() { on = false; }, draw };
}
/* Números en vivo de los últimos segundos. */
function vzLiveStats(F, base, T, hi) {
  const w = F.filter(f => f.t > T - 8), v = w.filter(f => f.hz), st = v.map(f => vzSt(f.hz)), now = v.length && T - v[v.length - 1].t < 0.35 ? vzPct(st.slice(-12), 50) : null;
  const out = { tone: now !== null && base !== null ? now - base : NaN, range: v.length > 80 ? vzPct(st, 90) - vzPct(st, 10) : NaN, db: w.length ? vzPct(w.slice(-20).map(f => f.db), 80) : NaN, hi };
  // Sílabas: golpes de energía
  const env = w.map((_, i) => { let s = 0, n = 0; for (let k = -2; k <= 2; k++) { const q = w[i + k]; if (q) { s += q.e; n++; } } return s / n; }), top = vzPct(env, 92);
  let val = 1e9, cand = -1, n = 0, last = -1;
  const ok = () => { if (w[cand].t - last >= VZ_TUNE.gap) { n++; last = w[cand].t; } };
  for (let i = 0; i < env.length; i++) {
    if (cand < 0) { val = Math.min(val, env[i]); if (env[i] - val >= VZ_TUNE.dip && env[i] > top - 22 && (w[i].hz || w[i - 2]?.hz || w[i + 2]?.hz)) cand = i; }
    else if (env[i] > env[cand]) cand = i;
    else if (env[cand] - env[i] >= VZ_TUNE.dip) { ok(); cand = -1; val = env[i]; }
  }
  const span = v.length ? v[v.length - 1].t - v[0].t : 0;
  out.wpm = span > 2.5 ? n / span * 60 / VZ_NUC_PER_WORD : NaN;
  return out;
}
/* Cuatro relojes en vivo. */
const VZ_TILES = [["tone", "sen_pitch", "Tono"], ["wpm", "stopwatch", "Velocidad"], ["range", "pillar_charisma", "Melodía"], ["vol", "sound", "Volumen"]];
function vzTilesHtml() {
  return `<div class="vs-tiles">${VZ_TILES.map(([k, ic, n]) => `<div class="vs-tile" data-k="${k}"><span>${ico(ic)} ${n}</span><b>—</b><div class="vs-gauge"><i class="z"></i><i class="m" hidden></i></div></div>`).join("")}</div>`;
}
function vzTilesSet(root, s, S) {
  const put = (k, txt, v, min, max, lo, hi) => {
    const el = root.querySelector(`.vs-tile[data-k="${k}"]`); if (!el) return;
    const z = el.querySelector(".z"), m = el.querySelector(".m"), P = (x) => 100 * vzClamp((x - min) / (max - min), 0, 1);
    el.querySelector("b").textContent = txt; z.style.left = `${P(lo)}%`; z.style.right = `${100 - P(hi)}%`;
    m.hidden = !Number.isFinite(v); if (Number.isFinite(v)) m.style.left = `${P(v)}%`;
    el.dataset.st = !Number.isFinite(v) ? "" : v >= lo && v <= hi ? "ok" : "off";
  };
  put("tone", Number.isFinite(s.tone) ? s.tone > 2.5 ? "agudo" : s.tone < -2.5 ? "grave" : "normal" : "—", s.tone, -9, 9, -2.5, 2.5);
  put("wpm", Number.isFinite(s.wpm) ? `${Math.round(s.wpm)} p/min` : "—", s.wpm, 60, 230, S.wpm[0], S.wpm[1]);
  put("range", Number.isFinite(s.range) ? `${vzFmt(s.range, 1)} st` : "—", s.range, 0, 18, S.range[0], S.range[1]);
  put("vol", Number.isFinite(s.db) ? s.db < -48 ? "bajo" : s.db > -10 ? "muy fuerte" : "bien" : "—", s.db, -70, 0, -46, -12);
}

/* ---------- Gráfica de una toma grabada ---------- */
function vzTakeChart(host, { frames, m, words = [], onSeek }) {
  const dur = Math.max(1, frames.cap?.dur || frames[frames.length - 1]?.t || 1), fit = Math.min(dur, host.clientWidth < 520 ? 9 : 16);
  const V = { start: 0, span: fit, head: -1, show: { vol: true, pause: true, ends: true, words: true } };
  const med = m.med, all = vzTrack(frames, { med }), hi = m.level + 4, lo = hi - 42;
  host.innerHTML = `
    <div class="vs-panel">
      <div class="vs-top"><div class="ai-quick vs-lay">${[["pause", "Pausas"], ["ends", "Finales"], ...(words.length ? [["words", "Palabras"]] : [])].map(([k, n]) => `<button class="chip selected" data-lay="${k}" aria-pressed="true">${n}</button>`).join("")}</div>
        <div class="vs-zoom"><button aria-label="Alejar" data-z="1.6">−</button><button data-z="0">Todo</button><button aria-label="Acercar" data-z="0.625">+</button></div></div>
      <div class="vs-main"><canvas class="vs-cv" tabindex="0" role="img" aria-label="Tu tono y tu volumen, segundo a segundo"></canvas><div class="vs-tip" hidden></div></div>
      <canvas class="vs-mini" aria-hidden="true"></canvas>
      <p class="vs-legend"><span><i class="p"></i>Tu tono (grueso = fuerte)</span><span><i class="v"></i>Volumen</span><span><i class="s"></i>Pausa</span></p>
    </div>`;
  const cv = host.querySelector(".vs-cv"), mini = host.querySelector(".vs-mini"), tip = host.querySelector(".vs-tip");
  const clampV = () => { V.span = vzClamp(V.span, Math.min(2, dur), dur); V.start = vzClamp(V.start, 0, Math.max(0, dur - V.span)); };
  const geo = (W, H) => { const pT = 8, pH = H * 0.6, vMid = H * 0.79, vH = H * 0.22; return { pT, pH, vMid, vH, Y: (s) => pT + pH / 2 - vzClamp((s - med) / 11, -1, 1) * (pH / 2 - 8), X: (t) => ((t - V.start) / V.span) * W }; };
  const draw = () => {
    clampV();
    const { g, W, H } = vzFit(cv), { pT, pH, vMid, vH, X, Y } = geo(W, H), a = V.start, b = V.start + V.span;
    vzLaneBg(g, { L: 0, R: W, Y, base: med, span: 11 });
    if (V.show.pause) m.pauseList.forEach(p => { if (p.t1 < a || p.t0 > b) return; const x0 = X(p.t0), x1 = X(p.t1); g.fillStyle = "rgba(56,198,255,0.09)"; g.fillRect(x0, pT, x1 - x0, vMid + vH / 2 - pT); });
    vzDrawBars(g, frames, X, { mid: vMid, h: vH, hi, lo, from: a, to: b, step: Math.max(0.03, V.span / (W / 3.6)) });
    vzDrawTrack(g, all.filter(P => P[P.length - 1].t > a && P[0].t < b), X, Y, { ink: vzPitchInk(g, Y, med), base: med, hiDb: hi });
    vzLaneNames(g, { top: pT, h: pH, Y, base: med });
    if (V.show.pause) m.pauseList.forEach(p => { const x0 = X(p.t0), x1 = X(p.t1); if (x1 - x0 > 34 && x1 > 0 && x0 < W) vzPill(g, (x0 + x1) / 2, vMid, `${vzFmt(p.t1 - p.t0, 1)} s`, { bg: "rgba(56,198,255,0.22)", fg: "#c9efff" }); });
    if (V.show.ends) { let lastX = -99; m.runs.forEach(r => { const x = X(r.t1); if (!r.end || x < 40 || x > W || x - lastX < 62) return; lastX = x; const [t, bg, fg] = VZ_END_PILL[r.end]; vzPill(g, x, pT + 13, t, { bg, fg, min: 54, max: W - 4 }); }); }
    if (words.length && V.show.words) { g.font = VS.font; g.fillStyle = "rgba(245,242,255,0.9)"; g.textAlign = "center"; let edge = -9; words.forEach(w => { const x = X((w.start + w.end) / 2), t = String(w.word || "").trim(), tw = g.measureText(t).width / 2; if (x < 0 || x > W || x - tw < edge) return; g.fillText(t, x, pT + pH + 12); edge = x + tw + 5; }); g.textAlign = "left"; }
    vzTicks(g, X, a, b, H - 4, W);
    if (V.head >= a && V.head <= b) { const x = X(V.head); g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, pT); g.lineTo(x, vMid + vH / 2); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, pT + 2, 5, 0, 7); g.fill(); }
    // Vista general
    const M = vzFit(mini), mx = (t) => (t / dur) * M.W;
    vzDrawBars(M.g, frames, mx, { mid: M.H / 2, h: M.H - 8, hi, lo, from: 0, to: dur, step: dur / (M.W / 3.5), color: "#8a7fd0" });
    M.g.fillStyle = "rgba(255,255,255,0.12)"; M.g.strokeStyle = "rgba(255,255,255,0.75)"; M.g.lineWidth = 1.5; M.g.beginPath(); M.g.roundRect(mx(a) + 1, 1, Math.max(10, mx(b) - mx(a) - 2), M.H - 2, 7); M.g.fill(); M.g.stroke();
    if (V.head >= 0) { M.g.fillStyle = "#fff"; M.g.fillRect(mx(V.head) - 1, 0, 2, M.H); }
  };
  const showTip = (x) => {
    const W = cv.clientWidth, t = V.start + (x / W) * V.span;
    const f = frames[vzClamp(Math.round(t / VZ_HOP), 0, frames.length - 1)], s = f.hz ? vzSt(f.hz) - med : NaN, run = m.runs.findIndex(r => t >= r.t0 && t <= r.t1);
    tip.hidden = false;
    tip.innerHTML = `<b>${vzClock(t)}</b> ${Number.isFinite(s) ? `tono ${s > 2.5 ? "agudo" : s < -2.5 ? "grave" : "normal"} (${s > 0 ? "+" : ""}${vzFmt(s, 1)})` : "sin voz"}${run >= 0 ? `<br>frase ${run + 1}` : ""}`;
    tip.style.left = `${vzClamp(x, 60, W - 60)}px`;
    return t;
  };
  let drag = null;
  cv.onpointerdown = (e) => { drag = { x: e.clientX, s: V.start, moved: false }; cv.setPointerCapture?.(e.pointerId); };
  cv.onpointermove = (e) => {
    const r = cv.getBoundingClientRect();
    if (!drag) { if (e.pointerType === "mouse") showTip(e.clientX - r.left); return; }
    const d = e.clientX - drag.x; if (Math.abs(d) > 6) drag.moved = true;
    if (drag.moved) { V.start = drag.s - (d / r.width) * V.span; tip.hidden = true; draw(); }
  };
  cv.onpointerup = (e) => { const was = drag; drag = null; if (was && !was.moved) onSeek?.(showTip(e.clientX - cv.getBoundingClientRect().left)); };
  cv.onpointercancel = () => { drag = null; };
  cv.onpointerleave = () => { if (!drag) tip.hidden = true; };
  cv.onkeydown = (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); V.start += (e.key === "ArrowLeft" ? -1 : 1) * V.span * 0.25; draw(); } };
  const jump = (e) => { const r = mini.getBoundingClientRect(); V.start = ((e.clientX - r.left) / r.width) * dur - V.span / 2; draw(); };
  let md = false;
  mini.onpointerdown = (e) => { md = true; mini.setPointerCapture?.(e.pointerId); jump(e); };
  mini.onpointermove = (e) => { if (md) jump(e); };
  mini.onpointerup = mini.onpointercancel = () => { md = false; };
  host.querySelectorAll("[data-z]").forEach(b => { b.onclick = () => { const k = Number(b.dataset.z), c = V.head >= V.start && V.head <= V.start + V.span ? V.head : V.start + V.span / 2; V.span = k ? V.span * k : dur; clampV(); V.start = c - V.span / 2; draw(); }; });
  host.querySelectorAll("[data-lay]").forEach(b => { b.onclick = () => { const k = b.dataset.lay; V.show[k] = !V.show[k]; b.classList.toggle("selected", V.show[k]); b.setAttribute("aria-pressed", V.show[k]); draw(); }; });
  draw();
  new ResizeObserver(() => { if (cv.isConnected) draw(); }).observe(cv);
  return { head(t) { V.head = t; if (t > V.start + V.span * 0.9 || t < V.start) V.start = t - V.span * 0.15; draw(); } };
}

/* Medidas con su zona ideal. */
function vzBulletsHtml(m, S) {
  const row = (name, v, txt, min, max, lo, hi, tip) => {
    if (!Number.isFinite(v)) return "";
    const P = (x) => 100 * vzClamp((x - min) / (max - min), 0, 1), ok = v >= lo && v <= hi;
    return `<li class="${ok ? "ok" : "off"}"><div><span>${name}</span><b>${txt}</b></div><div class="vs-bullet"><i class="z" style="left:${P(lo)}%;right:${100 - P(hi)}%"></i><i class="m" style="left:${P(v)}%"></i></div><small>${ok ? `${ico("check")} En su sitio` : v < lo ? tip[0] : tip[1]}</small></li>`;
  };
  return `<ul class="vs-bullets">
    ${row("Velocidad", m.wpm, `${Math.round(m.wpm)} palabras/min`, 60, 220, S.wpm[0], S.wpm[1], ["Vas lento", "Vas rápido"])}
    ${row("Melodía", m.range, `${vzFmt(m.range, 1)} semitonos`, 0, 18, S.range[0], S.range[1] + 2, ["Suena plana", "Sube y baja mucho"])}
    ${row("Pausas", m.ppm, `${vzFmt(m.ppm, 1)} por minuto`, 0, 30, S.ppm[0], S.ppm[1], ["Pocas", "Muchas"])}
    ${row("Finales que bajan", 100 * m.fallR, vzPctTxt(m.fallR), 0, 100, 100 * S.fall, 100, ["Faltan finales firmes", ""])}
    ${row("Contraste de volumen", m.dyn, `${vzFmt(m.dyn, 1)} dB`, 0, 14, S.dyn || 3, 14, ["Todo igual de fuerte", ""])}
  </ul><p class="muted small">La franja verde es la zona que pide este momento. El punto eres tú.</p>`;
}
/* En qué alturas vive tu voz. */
function vzRangeHtml(frames, m) {
  if (!Number.isFinite(m.range)) return "";
  const st = frames.filter(f => f.hz).map(f => vzSt(f.hz) - m.med).filter(s => Math.abs(s) <= 12), N = 24, bins = new Array(N).fill(0);
  st.forEach(s => { bins[vzClamp(Math.floor(s + 12), 0, N - 1)]++; });
  const sm = bins.map((_, i) => (bins[i] * 2 + (bins[i - 1] || 0) + (bins[i + 1] || 0)) / 4), mx = Math.max(...sm) || 1;
  const W = 340, H = 120, x = (i) => 10 + (i / (N - 1)) * (W - 20), y = (v) => H - 26 - (v / mx) * (H - 44);
  let d = `M${x(0)} ${H - 26}`; sm.forEach((v, i) => { const px = i ? x(i - 1) : x(0), py = i ? y(sm[i - 1]) : H - 26, k = (x(i) - px) / 2; d += ` C${px + k} ${py} ${x(i) - k} ${y(v)} ${x(i)} ${y(v)}`; });
  d += ` L${x(N - 1)} ${H - 26} Z`;
  const mk = (s, t) => `<line x1="${x(s + 11.5)}" x2="${x(s + 11.5)}" y1="16" y2="${H - 26}" stroke="rgba(255,255,255,.35)" stroke-dasharray="3 4"/><text x="${x(s + 11.5)}" y="12" text-anchor="middle">${t}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="vs-svg" role="img" aria-label="Alturas más usadas por tu voz"><defs><linearGradient id="vsr" x1="0" x2="1" y1="0" y2="0"><stop offset="0.2" stop-color="${VS.low}"/><stop offset="0.5" stop-color="${VS.mid}"/><stop offset="0.8" stop-color="${VS.high}"/></linearGradient></defs>
    <path d="${d}" fill="url(#vsr)" opacity="0.85"/><line x1="10" x2="${W - 10}" y1="${H - 26}" y2="${H - 26}" stroke="rgba(255,255,255,.25)"/>
    ${mk(0, `${Math.round(m.hz)} Hz`)}<text x="10" y="${H - 8}">grave</text><text x="${W / 2}" y="${H - 8}" text-anchor="middle">tu nota de siempre</text><text x="${W - 10}" y="${H - 8}" text-anchor="end">agudo</text></svg>
    <p class="muted small">${m.range < 4 ? "Montaña estrecha: casi todo lo dices en la misma nota. Ensánchala subiendo una palabra por frase." : m.range > 10 ? "Montaña ancha: tu voz recorre mucho. Perfecta para contar historias." : "Montaña con buen ancho: tu voz se mueve con naturalidad."}</p>`;
}

/* ---------- Frase modelo: su melodía ---------- */
/* Construye la melodía de una partitura: segs = [{t, v, tone, c, s, p, e}]; R = semitonos de recorrido del tono. */
function vzMelody(segs, R = 8) {
  const lvl = { alto: 0.36 * R, medio: 0, bajo: -0.36 * R }, out = []; let t = 0;
  segs.forEach((s, i) => {
    if (s.t === "(silencio)") { t += (s.p || 600) / 1000; return; }
    const d = Math.max(0.45, vzSegDur(s)), L = lvl[s.tone] ?? 0, last = i === segs.length - 1, up = s.e ? 0.24 * R : 0.1 * R;
    const mv = s.c === "sube" ? 0.5 * R : s.c === "baja" ? -0.42 * R - (last ? 1 : 0) : -0.06 * R;
    out.push({ t0: t, t1: t + d, v: s.v, e: s.e, text: s.t, pts: [[0, L], [0.3, L + up], [0.58, L + up * 0.4], [1, L + mv]] });
    t += d + (last ? 0 : (s.p || 0) / 1000);
  });
  const sec = t, lastS = [...segs].reverse().find(s => s.t !== "(silencio)");
  return { sec, parts: out, end: lastS?.c === "sube" ? "up" : lastS?.c === "plano" ? "flat" : "fall", pauses: segs.slice(0, -1).filter(s => s.p >= 350).length };
}
/* Una melodía escrita a mano (VZ_CONT) con el mismo formato. */
function vzMelodyOf(c) {
  return { sec: c.sec, end: c.end, pauses: null, parts: [{ t0: 0, t1: c.sec, v: 3, text: c.say, pts: c.pts }] };
}
function vzPtAt(pts, x) {
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i], u = (x - a) / (b - a || 1); return p + (q - p) * u * u * (3 - 2 * u); }
  return pts[pts.length - 1][1];
}
function vzMelodyAt(M, t) { const p = M.parts.find(q => t >= q.t0 && t <= q.t1); return p ? vzPtAt(p.pts, (t - p.t0) / (p.t1 - p.t0)) : null; }
function vzMelodyStats(M) { const a = []; for (let t = 0; t <= M.sec; t += 0.02) { const s = vzMelodyAt(M, t); if (s !== null) a.push(s); } return { med: vzPct(a, 50), lo: Math.min(...a), hi: Math.max(...a) }; }

/* Dibuja la frase modelo y, encima, tu voz.  S = { user: [[{t, s}]…] tramos en semitonos relativos, head: segundo actual, max: segundos del eje, marks } */
function vzPhraseChart(cv, M, S = {}) {
  const { g, W, H } = vzFit(cv), q = M.st || (M.st = vzMelodyStats(M)), mid = (q.lo + q.hi) / 2, span = Math.max(7, (q.hi - q.lo) / 2 + 3);
  const L = 16, R = W - 16, T = 14, B = H - 62, max = Math.max(M.sec * 1.04, S.max || 0), X = (t) => L + (t / max) * (R - L), Y = (s) => (T + B) / 2 - vzClamp((s - mid) / span, -1.06, 1.06) * ((B - T) / 2 - 12);
  g.strokeStyle = VS.grid; g.lineWidth = 1;
  for (let k = -2; k <= 2; k++) { const y = (T + B) / 2 + k * (B - T) / 5; g.beginPath(); g.moveTo(L, y); g.lineTo(R, y); g.stroke(); }
  g.font = VS.font; g.fillStyle = VS.high; g.fillText("agudo", L, T + 4); g.fillStyle = VS.low; g.fillText("grave", L, B + 2);
  // Modelo
  let prev = null;
  M.parts.forEach(p => {
    const N = 40, P = Array.from({ length: N + 1 }, (_, i) => [X(p.t0 + (p.t1 - p.t0) * i / N), Y(vzPtAt(p.pts, i / N))]);
    const path = () => { g.beginPath(); P.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); };
    path(); g.strokeStyle = "rgba(74,168,255,0.2)"; g.lineWidth = 14 + p.v * 4; g.stroke();
    path(); g.strokeStyle = "rgba(140,200,255,0.95)"; g.lineWidth = 2.5; g.stroke();
    if (prev && p.t0 - prev.t1 > 0.12) { const x0 = X(prev.t1), x1 = X(p.t0); g.fillStyle = "rgba(56,198,255,0.08)"; g.beginPath(); g.roundRect(x0 + 6, T, Math.max(2, x1 - x0 - 12), B - T, 6); g.fill(); if (x1 - x0 > 30) vzPill(g, (x0 + x1) / 2, B - 8, "calla", { bg: "rgba(56,198,255,0.2)", fg: "#c9efff" }); }
    prev = p;
  });
  const le = M.parts[M.parts.length - 1], [ex, ey, dy] = [X(le.t1), Y(vzPtAt(le.pts, 1)), M.end === "up" ? -1 : M.end === "fall" ? 1 : 0];
  g.fillStyle = "#8cc8ff"; g.beginPath(); if (dy) { g.moveTo(ex - 6, ey); g.lineTo(ex + 6, ey); g.lineTo(ex, ey + dy * 10); } else { g.moveTo(ex, ey - 6); g.lineTo(ex, ey + 6); g.lineTo(ex + 10, ey); } g.fill();
  // Palabras, cada una bajo su momento
  g.font = "700 13px Lexend, 'Segoe UI', sans-serif"; g.textAlign = "center";
  const edge = [-99, -99, -99];
  M.parts.forEach(p => {
    const ws = p.text.split(/\s+/), k = ws.map(w => Math.max(1, vzSyllables(w))), tot = k.reduce((a, b) => a + b, 0); let acc = 0;
    ws.forEach((w, i) => {
      const t = p.t0 + (p.t1 - p.t0) * (acc + k[i] / 2) / tot, x = X(t), on = S.head >= p.t0 + (p.t1 - p.t0) * acc / tot && S.head < p.t0 + (p.t1 - p.t0) * (acc + k[i]) / tot, hw = g.measureText(w).width / 2;
      acc += k[i];
      const cx = vzClamp(x, hw + 2, W - hw - 2), row = Math.max(0, edge.findIndex(e => cx - hw > e + 5)); edge[row] = cx + hw;
      g.fillStyle = on ? "#fff" : S.head >= 0 ? VS.dim : VS.ink; g.fillText(w, cx, B + 20 + row * 17);
    });
  });
  g.textAlign = "left";
  // Tu voz
  (S.user || []).forEach(P => {
    if (P.length < 2) return;
    const path = () => { g.beginPath(); P.forEach((p, i) => g[i ? "lineTo" : "moveTo"](X(p.t), Y(p.s))); };
    path(); g.strokeStyle = "rgba(255,154,77,0.25)"; g.lineWidth = 12; g.stroke();
    for (let i = 1; i < P.length; i++) { g.strokeStyle = P[i].ok === true ? VS.ok : P[i].ok === false ? VS.bad : "#ff9a4d"; g.lineWidth = 4; g.beginPath(); g.moveTo(X(P[i - 1].t), Y(P[i - 1].s)); g.lineTo(X(P[i].t), Y(P[i].s)); g.stroke(); }
  });
  if (S.head >= 0 && S.head <= M.sec + 0.05) {
    let s = vzMelodyAt(M, S.head); if (s === null) { const pr = [...M.parts].reverse().find(p => p.t1 <= S.head); s = pr ? vzPtAt(pr.pts, 1) : 0; }
    const x = X(S.head), y = Y(s);
    g.globalAlpha = 0.25; g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();
  }
}
/* Tu voz en vivo, colocada sobre el modelo (solo importa la forma, no si tu voz es grave o aguda). */
function vzPhraseLive(M) {
  let off = null;
  return (frames) => {
    const segs = vzTrack(frames); if (!segs.length) return null;
    const t0 = segs[0][0].t, d = [];
    segs.flat().forEach(p => { const s = vzMelodyAt(M, p.t - t0); if (s !== null) d.push(p.s - s); });
    if (d.length) { const m = vzMean(d.slice(-200)); off = off === null ? m : off + (m - off) * (d.length < 40 ? 0.25 : 0.06); }
    const now = vzAudioNow() - t0;
    return { user: segs.map(P => P.map(p => ({ t: p.t - t0, s: p.s - (off ?? p.s) }))), head: now, max: now > M.sec ? now + 0.2 : 0 };
  };
}
/* Nota de una frase: melodía, recorrido, final, ritmo y fuerza. */
function vzPhraseScore(frames, m, M) {
  const t0 = m.runs[0].t0, t1 = m.runs[m.runs.length - 1].t1, v = vzTrack(frames.filter(f => f.t >= t0 - 0.02 && f.t <= t1 + 0.02), { med: m.med }), P = v.flat();
  if (P.length < 22) return null;
  const a = P[0].t, b = P[P.length - 1].t, N = 60, xs = [];
  // Tu frase se estira o encoge para casar con el modelo; el ritmo se puntúa aparte.
  const userAt = (u) => { const t = a + (b - a) * u; let i = P.findIndex(p => p.t >= t); if (i <= 0) return i < 0 ? P[P.length - 1].s : P[0].s; const p = P[i - 1], q = P[i]; return p.s + (q.s - p.s) * ((t - p.t) / (q.t - p.t || 1)); };
  const A = [], Bq = [];
  for (let i = 0; i < N; i++) { const u = i / (N - 1), s = vzMelodyAt(M, u * M.sec); if (s === null) continue; xs.push(u); A.push(userAt(u)); Bq.push(s); }
  const corr = (d) => { const p = [], q = []; for (let i = 0; i < A.length; i++) { const j = i + d; if (j >= 0 && j < A.length) { p.push(A[j]); q.push(Bq[i]); } } const x = vzMean(p), y = vzMean(q); return vzMean(p.map((z, i) => (z - x) * (q[i] - y))) / (vzSd(p) * vzSd(q) || 1); };
  const best = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(d => [corr(d), d]).sort((p, q) => q[0] - p[0])[0], r = best[0];
  const sp = (z) => vzPct(z, 95) - vzPct(z, 5), amp = sp(A) / (sp(Bq) || 1);
  const off = vzPct(A, 50) - vzPct(Bq, 50), tail = vzMean(A.slice(-4)) - vzPct(A, 50), end = tail >= 1.2 ? "up" : tail <= -0.9 ? "fall" : "flat";
  const ratio = (b - a) / M.sec, nP = m.pauseList.filter(p => p.d >= 0.3).length;
  const flat = sp(A) < 1.2;
  const S = {
    melodia: Math.round(100 * vzClamp((r - 0.28) / 0.6, 0, 1) * (flat ? 0.2 : 1)),
    recorrido: Math.round(100 * (amp < 1 ? vzClamp((amp - 0.12) / 0.62, 0, 1) : vzClamp(1 - (amp - 1.8) / 1.8, 0, 1))),
    final: end === M.end ? 100 : M.end === "flat" || end === "flat" ? 45 : 0,
    ritmo: Math.round(100 * vzClamp(1 - Math.max(0, Math.abs(Math.log2(ratio)) - 0.28) / 0.9, 0, 1) * (M.pauses === null ? 1 : vzClamp(1 - Math.abs(nP - M.pauses) * 0.3, 0.3, 1)))
  };
  const score = Math.round(0.5 * S.melodia + 0.15 * S.recorrido + 0.22 * S.final + 0.13 * S.ritmo), tips = [];
  if (S.final < 100) tips.push(M.end === "up" ? "Termina más arriba: la última sílaba sube." : M.end === "fall" ? "Deja caer la última palabra, como si pusieras un punto." : "Mantén la última palabra en la misma nota.");
  if (amp < 0.55) tips.push("Muévete más: tu voz quedó casi plana. Exagera el dibujo.");
  else if (amp > 2.2) tips.push("Te pasaste de exageración: recógelo un poco.");
  if (S.melodia < 55 && amp >= 0.4) { const pk = xs[Bq.indexOf(Math.max(...Bq))], mk = xs[A.indexOf(Math.max(...A))]; tips.push(Math.abs(pk - mk) > 0.18 ? `Tu punto más agudo llegó ${mk < pk ? "demasiado pronto" : "tarde"}. Búscalo ${pk < 0.34 ? "al principio" : pk < 0.67 ? "hacia la mitad" : "al final"}.` : "Escucha la melodía, tararéala con la boca cerrada y luego dila."); }
  if (ratio < 0.7) tips.push("Más despacio: fuiste más rápido que el modelo."); else if (ratio > 1.5) tips.push("Un poco más ágil: alargaste la frase.");
  if (M.pauses && nP < M.pauses) tips.push("Respeta el silencio de en medio: cierra la boca de verdad.");
  const shift = best[1] / (N - 1) * M.sec;
  const user = v.map(p => p.map(q => { const t = (q.t - a) / (b - a || 1) * M.sec, s = q.s - off, w = vzMelodyAt(M, vzClamp(t - shift, 0, M.sec)); return { t, s, ok: w === null ? undefined : Math.abs(s - w) <= 2.6 }; }));
  return { score, S, tips, user, ratio };
}
const VZ_SCORE_NAMES = { melodia: "Melodía", recorrido: "Recorrido", final: "Final", ritmo: "Ritmo" };

/* Tararea la melodía a la altura de tu voz (con forma de vocal, no un pitido). */
function vzHum(M, onTime) {
  vzHumStop();
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext, ctx = new Ctx(), o = ctx.createOscillator(), g = ctx.createGain(), mix = ctx.createGain(), q = M.st || (M.st = vzMelodyStats(M));
    const base = vzData().sessions.filter(s => s.v === 2 && s.hz).pop()?.hz || 145, t0 = ctx.currentTime + 0.12, n = Math.max(60, Math.round(M.sec * 50)), f = new Float32Array(n), a = new Float32Array(n);
    let last = 0;
    for (let i = 0; i < n; i++) {
      const t = M.sec * i / (n - 1), s = vzMelodyAt(M, t), p = M.parts.find(x => t >= x.t0 && t <= x.t1);
      if (s !== null) last = s;
      f[i] = base * 2 ** ((last - q.med) / 12);
      a[i] = p ? (0.1 + 0.05 * p.v) * Math.min(1, (t - p.t0) / 0.06, (p.t1 - t) / 0.1 + 0.02) : 0.0001;
    }
    o.type = "sawtooth"; o.frequency.setValueCurveAtTime(f, t0, M.sec);
    const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5; vg.gain.value = base * 0.006; vib.connect(vg).connect(o.frequency);
    [[620, 7, 1], [1180, 8, 0.5], [2500, 9, 0.18]].forEach(([fc, Q, k]) => { const b = ctx.createBiquadFilter(), bg = ctx.createGain(); b.type = "bandpass"; b.frequency.value = fc; b.Q.value = Q; bg.gain.value = k; o.connect(b).connect(bg).connect(mix); });
    const lp = ctx.createBiquadFilter(), lg = ctx.createGain(); lp.type = "lowpass"; lp.frequency.value = 420; lg.gain.value = 0.8; o.connect(lp).connect(lg).connect(mix);
    g.gain.setValueAtTime(0, ctx.currentTime); g.gain.setValueCurveAtTime(a, t0, M.sec);
    mix.connect(g).connect(ctx.destination);
    o.start(t0); vib.start(t0); o.stop(t0 + M.sec + 0.05); vib.stop(t0 + M.sec + 0.05);
    const tick = () => { if (VZ.hum !== ctx) return; onTime?.(ctx.currentTime - t0); batFrame(tick); };
    o.onended = () => { ctx.close().catch(() => {}); if (VZ.hum === ctx) { VZ.hum = null; onTime?.(-1); } };
    VZ.hum = ctx;
    requestAnimationFrame(tick);
  } catch { /* sin sonido */ }
}
function vzHumStop() {
  const h = VZ.hum; VZ.hum = null;
  if (h && h.state !== "closed") h.close().catch(() => {});
}

/* ---------- Practicar una frase modelo: escuchar, decirla, nota ---------- */
/* P = { id, M (melodía), say, best, onScore(score), tip } */
function vzTrainer(host, P) {
  const M = P.M;
  host.innerHTML = `
    <div class="vs-panel vs-train">
      <canvas class="vs-phrase" role="img" aria-label="Melodía de la frase"></canvas>
      <p class="vs-legend"><span><i class="t"></i>Así suena</span><span><i class="u"></i>Tu voz</span></p>
    </div>
    <div class="row-actions vs-go"><button class="btn-secondary" data-a="hum">${ico("sound")} Escuchar</button><button class="btn-primary" data-a="say">${ico("se_hearing")} Decirla yo</button></div>
    <div class="vs-out" role="status"></div>`;
  const cv = host.querySelector("canvas"), out = host.querySelector(".vs-out"), hum = host.querySelector('[data-a="hum"]'), btn = host.querySelector('[data-a="say"]');
  let last = {};
  const draw = (s = {}) => { last = s; vzPhraseChart(cv, M, s); };
  draw();
  new ResizeObserver(() => { if (cv.isConnected && !VZ.live) vzPhraseChart(cv, M, last); }).observe(cv);
  hum.onclick = () => { if (VZ.live) return; const keep = last.user ? { user: last.user } : {}; vzHum(M, (t) => draw({ ...keep, head: t })); };
  const idle = () => { btn.disabled = false; btn.innerHTML = `${ico("repeat")} Otra vez`; btn.classList.remove("vz-recording"); };
  btn.onclick = () => {
    if (VZ.live) { vzMicStop(); return; }
    vzHumStop(); out.innerHTML = ""; btn.disabled = true; draw();
    const auto = vzAutoStop(1.3 + (M.pauses ? 0.5 : 0)), live = vzPhraseLive(M); let on = true;
    const loop = () => { if (!on || !VZ.live || !cv.isConnected) return; const s = live(VZ.frames); draw(s || {}); batFrame(loop); };
    vzMicStart({
      maxSec: Math.max(9, M.sec * 2.5 + 3), onFrame: auto,
      onStop: () => {
        on = false; idle();
        const m = vzSummarize(VZ.frames, "", { min: 0.4 }), r = m.error ? null : vzPhraseScore(VZ.frames, m, M);
        if (!r) { draw(); out.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(m.error || "No capté bien el tono. Repite la frase un poco más despacio.")}</p>`; return; }
        draw({ user: r.user });
        const ok = r.score >= 75, col = ok ? "var(--ok)" : r.score >= 50 ? "var(--accent)" : "var(--warn)";
        sfx(ok ? "ok" : "flip");
        P.onScore?.(r.score, btn, m);
        out.innerHTML = `<div class="vs-res"><div class="vz-score-big"><div class="ring" style="--p:${r.score};--ring-c:${col}"><span>${r.score}</span></div><div><b>${r.score >= 90 ? "¡Perfecta!" : ok ? "¡Ese es el tono!" : r.score >= 50 ? "Casi lo tienes" : "Vamos otra vez"}</b><p>${esc(r.tips[0] || (ok ? "Dila ahora con tus propias palabras." : "Acércate más a la línea azul."))}</p></div></div>
          <ul class="vs-dims">${Object.entries(r.S).map(([k, v]) => `<li><span>${VZ_SCORE_NAMES[k]}</span><div class="vzp-bar"><i style="width:${Math.max(3, v)}%;background:${vzCol(v)}"></i></div><b>${v}</b></li>`).join("")}</ul>
          ${r.tips[1] ? `<p class="small">${ico("bulb")} ${esc(r.tips[1])}</p>` : ""}<audio controls src="${VZ.audioUrl}"></audio></div>`;
      }
    }).then(() => { btn.disabled = false; btn.innerHTML = `${ico("check")} Parar`; btn.classList.add("vz-recording"); requestAnimationFrame(loop); })
      .catch(e => { on = false; idle(); out.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(vzMicError(e))}</p>`; });
  };
}
