/* ---------- Gráficos de las lecciones ----------
   En data/lecciones/*.txt cada gráfico es una línea «%tipo|título|datos…» (ver LEEME.md). Aquí se dibujan; el estilo está en grafico.css.
   Son esquemas para entender una idea: los que llevan curvas avisan de que no son datos medidos. */

/* Dos colores para comparar dos cosas; y una escala azul → violeta → naranja para lo que avanza paso a paso. */
const GF_C = ["#3f9ef2", "#d9822b"];
const GF_RAMP = [[74, 168, 255], [169, 139, 255], [255, 160, 77]];
function gfMix(i, n) {
  const k = n > 1 ? (i / (n - 1)) * 2 : 2, j = Math.min(1, Math.floor(k)), u = k - j, a = GF_RAMP[j], b = GF_RAMP[j + 1];
  return `rgb(${a.map((v, q) => Math.round(v + (b[q] - v) * u)).join(",")})`;
}

const GF_ICON = {
  tiempo: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7.5V12l3 2", paralelo: "M4 5h6v14H4zM14 5h6v14h-6z", flujo: "M3 8h11v8H3zM14 12h7M18 8.5l3.5 3.5-3.5 3.5",
  suma: "M12 5v14M5 12h14", ciclo: "M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5", escalera: "M3 20h4.5v-5H12v-5h4.5V5H21", si: "M12 3v6M12 9l-6 5v6M12 9l6 5v6",
  balanza: "M12 4v16M8 20h8M4 8h16M4 8l-2 6h4zM20 8l-2 6h4z", iceberg: "M12 3l5 8H7zM2 11h20M5 14l7 7 7-7", zonas: "M4 16a8 8 0 0 1 16 0M12 16l4-5", cuadro: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  barras: "M5 20V10M12 20V4M19 20v-7", curva: "M3 18c5 0 5-12 9-12s4 8 9 5", cuerpo: "M12 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M6 10h12M12 10v5M12 15l-4 6M12 15l4 6",
  charla: "M4 5h16v11H10l-5 4v-4H4z", mapa: "M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M12 9.5V4M12 14.5V20M9.5 12H4M14.5 12H20"
};
function gfSvg(d, cls = "") { return `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`; }
const GF_FLAG = "M6 21V4M6 5h11l-2.5 4L17 13H6";

function gfCut(s) { const i = String(s).indexOf(":"); return i < 0 ? ["", String(s).trim()] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }
function gfItems(s) { return s.split(";").map(x => x.trim()).filter(Boolean); }
function gfList(s) { return `<ul>${gfItems(s).map(x => `<li>${esc(x)}</li>`).join("")}</ul>`; }
const gfWide = (n, max) => n <= max ? " w" : "";
/* Parte una etiqueta larga en dos renglones. */
function gfSplit(t, max = 17) {
  if (t.length <= max) return [t];
  const ws = t.split(" "); let best = [t], d = 1e9;
  for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(" "), b = ws.slice(i).join(" "), q = Math.max(a.length, b.length); if (q < d) { d = q; best = [a, b]; } }
  return best;
}

const GF = {
  /* Línea de tiempo: «cuándo: qué» */
  tiempo: (p) => `<ol class="gf-time${gfWide(p.length, 5)}" style="--n:${p.length}">${p.map((x, i) => { const [a, b] = gfCut(x); return `<li class="an" style="--d:${i};--c:${gfMix(i, p.length)};--c2:${gfMix(Math.min(i + 1, p.length - 1), p.length)}"><i aria-hidden="true"></i><div><b>${esc(a)}</b><span>${esc(b)}</span></div></li>`; }).join("")}</ol>`,

  /* Paralelismo: cabecera «A~B» y parejas «a~b» */
  paralelo: (p) => {
    const [h, ...rows] = p.map(x => x.split("~").map(y => y.trim()));
    return `<div class="gf-par"><div class="h"><b>${esc(h[0])}</b><i></i><b>${esc(h[1])}</b></div><ul>${rows.map((r, i) => `<li class="an" style="--d:${i}"><span>${esc(r[0])}</span><i aria-label="se corresponde con"></i><span>${esc(r[1])}</span></li>`).join("")}</ul></div>`;
  },

  /* Causa y efecto: una cosa lleva a la otra */
  flujo: (p) => `<ol class="gf-flow${gfWide(p.length, 4)}" style="--n:${p.length}">${p.map((x, i) => { const end = i === p.length - 1; return `<li class="an ${end ? "end" : ""}" style="--d:${i};--c:${gfMix(i, p.length)}"><i>${end ? gfSvg(GF_FLAG) : i + 1}</i><span>${esc(x)}</span></li>`; }).join("")}</ol>`,

  /* Pistas que suman: la última (con «=») es la conclusión */
  suma: (p) => `<div class="gf-sum"><ul class="${gfWide(p.length, 5)}">${p.slice(0, -1).map((x, i) => `<li class="an" style="--d:${i}">${esc(x)}</li>`).join("")}</ul><div class="br an" style="--d:${p.length - 1}" aria-hidden="true"></div><p class="an" style="--d:${p.length}">${gfSvg("M5 9h14M5 15h14")}<span>${esc(p[p.length - 1].replace(/^=/, "").trim())}</span></p></div>`,

  /* Un círculo que se repite */
  ciclo: (p) => {
    const n = p.length, R = 82, C = 120, pt = (a, r = R) => [C + r * Math.sin(a), C - r * Math.cos(a)].map(v => v.toFixed(1)), st = 2 * Math.PI / n, gap = 29 / R;
    const arcs = p.map((_, i) => { const a = i * st + gap, b = (i + 1) * st - gap - 0.06, [x0, y0] = pt(a), [x1, y1] = pt(b), tip = pt(b + 0.1), l = pt(b - 0.02, R - 8), r = pt(b - 0.02, R + 8), c = gfMix(i, n); return `<path class="dr" pathLength="1" style="--d:${i}" d="M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path class="an" style="--d:${i + 1}" d="M${tip} L${l} L${r} Z" fill="${c}"/>`; }).join("");
    return `<div class="gf-loop"><svg viewBox="0 0 240 240" aria-hidden="true">${arcs}${p.map((_, i) => { const [x, y] = pt(i * st); return `<g class="an" style="--d:${i}"><circle cx="${x}" cy="${y}" r="23" fill="${gfMix(i, n)}"/><text x="${x}" y="${Number(y) + 7}" text-anchor="middle" class="nd">${i + 1}</text></g>`; }).join("")}<text x="120" y="116" text-anchor="middle">vuelve a</text><text x="120" y="135" text-anchor="middle">empezar</text></svg>
      <ol>${p.map((x, i) => `<li class="an" style="--d:${i};--c:${gfMix(i, n)}"><i>${i + 1}</i><span>${esc(x)}</span></li>`).join("")}</ol></div>`;
  },

  /* Escalera: el primero es el peldaño de abajo */
  escalera: (p) => `<ol class="gf-stairs" style="--n:${p.length}">${p.map((x, i) => { const [a, b] = gfCut(x), top = i === p.length - 1; return `<li class="an ${top ? "top" : ""}" style="--i:${i};--d:${i};--c:${gfMix(i, p.length)}"><i>${top ? gfSvg(GF_FLAG) : i + 1}</i><div><b>${esc(a || b)}</b>${a ? `<span>${esc(b)}</span>` : ""}</div></li>`; }).join("")}</ol>`,

  /* Si pasa esto, haz esto: pregunta (opcional si ya está en el título) y «caso: qué hacer» */
  si: (p) => {
    const ask = !p[0].includes(":") || /[?…]$/.test(p[0]), q = ask ? p[0] : "", cases = ask ? p.slice(1) : p;
    return `<div class="gf-if">${q ? `<p class="an">${esc(q)}</p>` : ""}<ul class="${gfWide(cases.length, 3)}" style="--n:${cases.length}">${cases.map((x, i) => { const [a, b] = gfCut(x); return `<li class="an" style="--d:${i + 1};--c:${gfMix(i, cases.length)}"><div><b>${esc(a)}</b><span>${esc(b)}</span></div></li>`; }).join("")}</ul></div>`;
  },

  /* Balanza: «lado: cosa; cosa». El que pesa más lleva * delante */
  balanza: (p) => {
    const side = p.slice(0, 2).map(x => { const cut = gfCut(x.replace(/^\*/, "")); return { heavy: x.startsWith("*"), cut, n: Math.min(4, gfItems(cut[1]).length) }; });
    const tilt = side[0].heavy ? -10 : side[1].heavy ? 10 : 0, rad = tilt * Math.PI / 180, dy = Math.sin(rad) * 104, dx = Math.cos(rad) * 104;
    const pan = (x, y, i) => { const s = side[i], k = s.n; return `<path d="M${x} ${y} l-30 48 M${x} ${y} l30 48" stroke="rgba(255,255,255,.45)" stroke-width="1.6"/>${Array.from({ length: k }, (_, j) => { const row = j < 2 || k === 2 ? 0 : 1, inRow = k <= 2 ? k : row ? k - 2 : 2, pos = row ? j - 2 : j; return `<circle class="an" style="--d:${j + 1}" cx="${x + (pos - (inRow - 1) / 2) * 23}" cy="${y + 37 - row * 20}" r="11" fill="${GF_C[i]}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>`; }).join("")}<path d="M${x - 38} ${y + 48} h76 a38 24 0 0 1 -76 0 z" fill="url(#gfp${i})"/>`; };
    return `<svg viewBox="0 0 360 188" aria-hidden="true" class="gf-svg gf-scale"><defs>${GF_C.map((c, i) => `<linearGradient id="gfp${i}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".45"/></linearGradient>`).join("")}<linearGradient id="gfm" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8d83c9"/><stop offset=".5" stop-color="#eae6ff"/><stop offset="1" stop-color="#8d83c9"/></linearGradient></defs>
        <path d="M176 46 h8 l5 118 h-18 z" fill="url(#gfm)"/><path d="M122 178 a58 16 0 0 1 116 0 z" fill="url(#gfm)"/>
        <path d="M${180 - dx} ${48 + -dy} L${180 + dx} ${48 + dy}" stroke="url(#gfm)" stroke-width="7" stroke-linecap="round"/><circle cx="180" cy="48" r="10" fill="#eae6ff"/><circle cx="180" cy="48" r="4" fill="#3a2f7a"/>${pan(180 - dx, 48 - dy, 0)}${pan(180 + dx, 48 + dy, 1)}</svg>
      <div class="gf-two">${side.map((s, i) => `<div style="--c:${GF_C[i]}" class="an ${s.heavy ? "on" : ""}"><b>${esc(s.cut[0])}</b>${s.heavy ? `<small>Pesa más</small>` : ""}${gfList(s.cut[1])}</div>`).join("")}</div>`;
  },

  /* Iceberg: lo que se ve y lo que hay debajo */
  iceberg: (p) => {
    const [a, b] = p.map(gfCut);
    return `<div class="gf-berg"><div class="sky"><div class="t an"><b>${esc(a[0])}</b>${gfList(a[1])}</div><svg viewBox="0 0 140 110" aria-hidden="true"><path d="M8 110 L34 62 L50 70 L78 8 L104 52 L116 44 L136 110 Z" fill="#eaf5ff"/><path d="M78 8 L104 52 L116 44 L136 110 H86 L92 62 Z" fill="#b9d9f5"/><path d="M34 62 L50 70 L44 110 H8 Z" fill="#d3e9fb"/></svg></div>
      <div class="sea"><svg class="wv" viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8 Q25 0 50 8 T100 8 T150 8 T200 8 T250 8 T300 8 T350 8 T400 8 V14 H0 Z" fill="#0f5c97"/></svg><div class="mass an" style="--d:2"><b>${esc(b[0])}</b>${gfList(b[1])}</div></div></div>`;
  },

  /* Regla con zonas: «min~max unidad», luego «desde-hasta: texto» */
  zonas: ([range, ...zones]) => {
    const m = range.match(/^(-?[\d.]+)~(-?[\d.]+)\s*(.*)$/), lo = Number(m[1]), hi = Number(m[2]), unit = m[3] || "", short = /^[%€$]/.test(unit);
    const Z = zones.map(x => { const [r, t] = gfCut(x), [a, b] = r.split("-").map(Number); return { a, b, t }; });
    const u = (n) => `${n >= 1000 ? n.toLocaleString("es") : String(n).replace(".", ",")}${short ? ` ${unit}` : ""}`, col = (i) => gfMix(i, Z.length), pos = (v) => (100 * (v - lo)) / (hi - lo);
    const marks = [...new Set([lo, ...Z.flatMap(z => [z.a, z.b]), hi])].sort((x, y) => x - y); let lastP = -99;
    return `<div class="gf-zone"><div class="rl">${Z.map((z, i) => `<i class="an" style="--d:${i};left:${pos(z.a)}%;width:${pos(z.b) - pos(z.a)}%;background:${col(i)}">${i + 1}</i>`).join("")}</div>
      <div class="mk" aria-hidden="true">${marks.map((v, i) => { const q = pos(v); if (q - lastP < 15 && i < marks.length - 1) return ""; lastP = q; return `<span style="left:${q}%" class="${q < 8 ? "s" : q > 92 ? "e" : ""}">${u(v)}</span>`; }).join("")}</div>${unit && !short ? `<p class="gf-note">En ${esc(unit)}</p>` : ""}
      <ol>${Z.map((z, i) => `<li class="an" style="--d:${i + 1};--c:${col(i)}"><i>${i + 1}</i><div><b>${u(z.a)} a ${u(z.b)}</b><span>${esc(z.t)}</span></div></li>`).join("")}</ol></div>`;
  },

  /* Cuadro de 2×2: «eje: poco~mucho» (horizontal y vertical) y cuatro casillas: arriba izq, arriba der, abajo izq, abajo der */
  cuadro: ([x, y, ...q]) => {
    const [xn, xv] = gfCut(x), [yn, yv] = gfCut(y), [x0, x1] = xv.split("~").map(s => s.trim()), [y0, y1] = yv.split("~").map(s => s.trim());
    const cell = (s, i) => { const star = s.startsWith("*"), [a, b] = gfCut(s.replace(/^\*/, "")); return `<div class="an ${star ? "on" : ""}" style="--d:${i}">${a ? `<b>${esc(a)}</b>` : ""}<span>${esc(b)}</span></div>`; };
    return `<div class="gf-quad"><div class="ay"><span>${esc(y1)}</span><b>${esc(yn)} →</b><span>${esc(y0)}</span></div><div class="g">${q.slice(0, 4).map(cell).join("")}</div><div class="ax"><span>${esc(x0)}</span><b>${esc(xn)} →</b><span>${esc(x1)}</span></div></div>`;
  },

  /* Barras: «etiqueta=valor» (el texto tras el número es la unidad). Con * delante, destacada */
  barras: (p) => {
    const R = p.map(x => { const i = x.lastIndexOf("="), v = x.slice(i + 1).trim(); return { star: x.startsWith("*"), t: x.slice(0, i).replace(/^\*/, "").trim(), v, n: parseFloat(v.replace(/\.(?=\d{3})/g, "").replace(",", ".")) || 0 }; });
    const max = Math.max(...R.map(r => r.n)) || 1, any = R.some(r => r.star);
    return `<ul class="gf-bars">${R.map((r, i) => `<li class="${any && !r.star ? "mute" : ""}"><span>${esc(r.t)}</span><div><i class="gr" style="--w:${Math.max(0.8, (r.n / max) * 100)}%;--d:${i}"></i><b>${esc(r.v)}</b></div></li>`).join("")}</ul>`;
  },

  /* Curva: «eje X», «eje Y» y una o dos líneas «Nombre: x,y,etiqueta; x,y; …» (x e y de 0 a 10) */
  curva: ([ax, ay, ...lines]) => {
    const W = 360, H = 250, L = 12, R = 12, T = 46, B = 34, id = `gfc${Math.random().toString(36).slice(2, 7)}`;
    const X = (x) => L + (x / 10) * (W - L - R), Y = (y) => H - B - (y / 10) * (H - T - B);
    const S = lines.map(x => { const [name, pts] = gfCut(x); return { name, pts: gfItems(pts).map(q => { const [a, b, ...t] = q.split(","); return { x: X(Number(a)), y: Y(Number(b)), t: t.join(",").trim() }; }) }; });
    const path = (P) => P.map((q, i) => { if (!i) return `M${q.x} ${q.y}`; const a = P[i - 1], k = (q.x - a.x) / 2; return `C${a.x + k} ${a.y} ${q.x - k} ${q.y} ${q.x} ${q.y}`; }).join(" ");
    // Cada etiqueta busca un hueco: encima o debajo del punto, sin pisar a las demás.
    const boxes = S.flatMap(s => s.pts.map(q => ({ x0: q.x - 7, x1: q.x + 7, y0: q.y - 7, y1: q.y + 7, dot: q })));
    const place = (q, P, i) => {
      const ls = gfSplit(q.t), w = Math.max(...ls.map(l => l.length)) * 6.5 + 10, h = ls.length * 15 + 4, valley = (!P[i - 1] || P[i - 1].y < q.y) && (!P[i + 1] || P[i + 1].y < q.y);
      const x0 = Math.max(2, Math.min(W - 2 - w, q.x - w / 2)), opts = [q.y - 12 - h, q.y + 12, q.y - 28 - h, q.y + 28, q.y - 46 - h, q.y + 46]; if (valley) opts.sort((a, b) => Math.abs(a - q.y - 12) - Math.abs(b - q.y - 12));
      const hit = (y) => (y < 20 || y + h > H - B + 4 ? 2 : 0) + boxes.filter(b => b.dot !== q && x0 < b.x1 && x0 + w > b.x0 && y < b.y1 && y + h > b.y0).length;
      const y = opts.map((o, k) => [hit(o) * 10 + k, o]).sort((a, b) => a[0] - b[0])[0][1];
      boxes.push({ x0, x1: x0 + w, y0: y, y1: y + h });
      return `<text x="${x0 + w / 2}" y="${y + 13}" text-anchor="middle">${ls.map((l, k) => `<tspan x="${x0 + w / 2}" dy="${k ? 15 : 0}">${esc(l)}</tspan>`).join("")}</text>`;
    };
    const grid = [0.25, 0.5, 0.75, 1].map(k => `<line x1="${L}" x2="${W - R}" y1="${Y(10 * k)}" y2="${Y(10 * k)}" class="gl"/>`).join("");
    return `${S.length > 1 ? `<p class="gf-legend">${S.map((s, i) => `<span><i style="background:${GF_C[i]}"></i>${esc(s.name)}</span>`).join("")}</p>` : ""}
      <svg viewBox="0 0 ${W} ${H}" class="gf-svg" role="img" aria-label="${esc(S.map(s => `${s.name}: ${s.pts.map(q => q.t).filter(Boolean).join(", ")}`).join(". "))}">
        <defs>${S.map((_, i) => `<linearGradient id="${id}${i}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${GF_C[i]}" stop-opacity=".42"/><stop offset="1" stop-color="${GF_C[i]}" stop-opacity="0"/></linearGradient>`).join("")}</defs>
        ${grid}<path d="M${L} ${T - 18} V${H - B} H${W - R}" class="axl"/><path d="M${L - 4} ${T - 13} l4 -7 l4 7 M${W - R - 7} ${H - B - 4} l7 4 l-7 4" class="axl"/>
        <text class="ax" x="${L + 10}" y="${T - 24}">${esc(ay)}</text><text class="ax" x="${W - R}" y="${H - 12}" text-anchor="end">${esc(ax)}</text>
        ${S.map((s, i) => { const d = path(s.pts), e = s.pts[s.pts.length - 1]; return `<path class="an" style="--d:6" d="${d} L${e.x} ${H - B} L${s.pts[0].x} ${H - B} Z" fill="url(#${id}${i})"/><path class="dr" pathLength="1" style="--d:0;--t:1.1s" d="${d}" fill="none" stroke="${GF_C[i]}" stroke-width="3.5" stroke-linecap="round"/>`; }).join("")}
        ${S.map((s, i) => s.pts.map((q, j) => q.t ? `<g class="an" style="--d:${5 + j}"><circle cx="${q.x}" cy="${q.y}" r="6.5" fill="${GF_C[i]}" stroke="#fff" stroke-width="2.5"/></g>` : "").join("")).join("")}${S.map(s => s.pts.map((q, j, P) => q.t ? place(q, P, j) : "").join("")).join("")}
      </svg><p class="gf-note">Dibujo para entender la idea; no son datos medidos.</p>`;
  },

  /* El cuerpo: «zona: qué mirar» */
  cuerpo: (p) => {
    const Z = { frente: [70, 20], ojos: [70, 32], cara: [70, 36], boca: [70, 46], cuello: [70, 64], hombros: [44, 78], pecho: [70, 98], espalda: [70, 98], barriga: [70, 130], brazos: [32, 122], manos: [23, 164], cadera: [70, 156], rodillas: [56, 218], piernas: [56, 218], pies: [50, 268] };
    const rows = p.map(gfCut), used = [];
    const spots = rows.map(([z]) => { let [x, y] = Z[z.toLowerCase()] || [70, 100]; while (used.some(([a, b]) => Math.hypot(a - x, b - y) < 21)) { x += 21; if (x > 120) { x = 60; y += 14; } } used.push([x, y]); return [x, y]; });
    return `<div class="gf-body"><svg viewBox="0 0 140 284" aria-hidden="true"><defs><linearGradient id="gfb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7c6fd6"/><stop offset="1" stop-color="#3a2f7a"/></linearGradient><radialGradient id="gfg"><stop offset="0" stop-color="#ffd23f" stop-opacity=".55"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient></defs>
      <g fill="url(#gfb)"><path d="M70 8 c14 0 22 10 22 25 c0 16 -9 29 -22 29 c-13 0 -22 -13 -22 -29 c0 -15 8 -25 22 -25 z"/><path d="M60 56 h20 v12 c10 4 26 4 32 14 c6 10 8 46 12 80 c1 8 -10 10 -12 2 l-12 -58 c-2 18 -3 34 -1 50 l-4 96 c0 8 3 10 5 16 c1 4 -1 6 -5 6 h-12 c-3 0 -5 -2 -5 -6 l-8 -92 l-8 92 c0 4 -2 6 -5 6 h-12 c-4 0 -6 -2 -5 -6 c2 -6 5 -8 5 -16 l-4 -96 c2 -16 1 -32 -1 -50 l-12 58 c-2 8 -13 6 -12 -2 c4 -34 6 -70 12 -80 c6 -10 22 -10 32 -14 z"/></g>
      ${spots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="url(#gfg)"/>`).join("")}${spots.map(([x, y], i) => `<g class="an" style="--d:${i}"><circle cx="${x}" cy="${y}" r="10" fill="#ffd23f" stroke="#17123a" stroke-width="2"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" class="nd">${i + 1}</text></g>`).join("")}</svg>
      <ol>${rows.map(([z, t], i) => `<li class="an" style="--d:${i};--c:#ffd23f"><i>${i + 1}</i><div><b>${esc(z.charAt(0).toUpperCase() + z.slice(1))}</b><span>${esc(t)}</span></div></li>`).join("")}</ol></div>`;
  },

  /* Conversación: «Quién: frase [qué técnica está usando]». «Tú» va a la derecha */
  charla: (p) => `<ol class="gf-chat">${p.map((x, i) => { const [who, t] = gfCut(x), m = t.match(/^(.*?)\s*(?:\[([^\]]+)\])?$/), me = /^t[úu]$/i.test(who); return `<li class="an ${me ? "me" : ""}" style="--d:${i}"><b>${esc(who)}</b><p>${esc(m[1])}</p>${m[2] ? `<small>${esc(m[2])}</small>` : ""}</li>`; }).join("")}</ol>`,

  /* Mapa: el título es la idea del centro; cada dato, una rama «rama: detalle» */
  mapa: ([c, ...p]) => `<div class="gf-map"><p class="an">${esc(c)}</p><ul>${p.map((x, i) => { const [a, b] = gfCut(x); return `<li class="an" style="--d:${i + 1};--c:${gfMix(i, p.length)}"><b>${esc(a || b)}</b>${a ? `<span>${esc(b)}</span>` : ""}</li>`; }).join("")}</ul></div>`
};

function gfFig(type, title, inner) {
  if (type === "mapa") return `<figure class="gf gf-t-mapa">${inner}</figure>`;
  return `<figure class="gf gf-t-${type}"><figcaption><span class="gf-ic">${gfSvg(GF_ICON[type] || GF_ICON.barras)}</span><span>${title}</span></figcaption>${inner}</figure>`;
}
/* g = [[tipo, título, …datos], …] */
function gfHtml(g) {
  return (g || []).filter(x => GF[x[0]]).map(([type, title, ...parts]) => {
    try { return gfFig(type, esc(title), GF[type](type === "mapa" ? [title, ...parts] : parts)); } catch { return ""; }
  }).join("");
}

/* El reparto del tiempo de un ejercicio guiado. */
function gfDurations(d) {
  const total = d.st.reduce((a, s) => a + (s.d || 0), 0), n = d.st.length;
  if (!total) return "";
  return gfFig("tiempo", `${n} pasos, ${prClock(total)} minutos`, `<div class="gf-dur">${d.st.map((s, i) => `<i style="flex:${s.d || 1};background:${gfMix(i, n)}">${i + 1}</i>`).join("")}</div><ol class="gf-durl">${d.st.map((s, i) => `<li style="--c:${gfMix(i, n)}"><i>${i + 1}</i><span>${esc(s.t)}</span><b>${s.d} s</b></li>`).join("")}</ol>`);
}

/* Tu avance: lo que sentías antes y después cada vez que hiciste el ejercicio (tus datos de verdad). */
function gfGain(rec, label) {
  const g = (rec?.gain || []).slice(-8);
  if (!g.length) return "";
  return gfFig("curva", `Tu avance: ${esc(label)}`, `<p class="gf-legend"><span><i style="background:${GF_C[0]}"></i>Antes</span><span><i style="background:${GF_C[1]}"></i>Después</span></p>
    <ul class="gf-db">${g.map(([day, a, b]) => `<li><span>${esc(day.slice(8, 10))}/${esc(day.slice(5, 7))}</span><div><u style="left:${Math.min(a, b) * 10}%;width:${Math.abs(a - b) * 10}%"></u><i style="left:${a * 10}%;background:${GF_C[0]}"></i><i style="left:${b * 10}%;background:${GF_C[1]}"></i></div><b>${a} → ${b}</b></li>`).join("")}</ul><p class="gf-scale10" aria-hidden="true"><span>0</span><span>5</span><span>10</span></p>`);
}

/* Entrada animada: cada gráfico se dibuja cuando vas a verlo. Sin soporte o con movimiento reducido, sale ya dibujado. */
if (typeof IntersectionObserver === "function" && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("gf-js");
  const io = new IntersectionObserver((es) => { es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("go"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
  let soon = false;
  const scan = () => { soon = false; document.querySelectorAll(".gf:not([data-io])").forEach(el => { el.dataset.io = 1; io.observe(el); setTimeout(() => el.classList.add("go"), 6000); }); };
  new MutationObserver(() => { if (!soon) { soon = true; requestAnimationFrame(scan); } }).observe(document.documentElement, { childList: true, subtree: true });
}
