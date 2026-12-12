/* ---------- Las figuras del cuerpo ----------
   Los dibujos (icons/fig/*.webp) salen de figuras_build.py: maniquíes lisos, sin detalles. Aquí se les pone la vida:
   cómo entra el aire, por dónde va la atención, qué hace el suelo de la pelvis y qué parte se mueve en cada postura. */

const fgSrc = n => `icons/fig/${n}.webp`;
/* Varios cuadros del mismo dibujo, de «sin aire» a «lleno»; fgBlend deja ver el que toca. */
function fgStack(name, n, w, h) { return Array.from({ length: n }, (_, i) => `<image class="fg-f" href="${fgSrc(`${name}_${i}`)}" width="${w}" height="${h}"${i ? ' style="opacity:0"' : ""}/>`).join(""); }
function fgBlend(root, v) {
  const f = root.querySelectorAll(".fg-f"), x = Math.max(0, Math.min(1, v)) * (f.length - 1), k = Math.min(f.length - 2, Math.floor(x));
  f.forEach((el, i) => { el.style.opacity = i === k ? 1 : i === k + 1 ? x - k : 0; });
}
const FG_DEFS = `<defs><radialGradient id="fg-gl"><stop offset="0" stop-color="var(--rc)" stop-opacity=".95"/><stop offset=".4" stop-color="var(--rc)" stop-opacity=".5"/><stop offset="1" stop-color="var(--rc)" stop-opacity="0"/></radialGradient>
  <linearGradient id="fg-air" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#bfe0ff" stop-opacity=".85"/><stop offset="1" stop-color="#3f8cff" stop-opacity=".75"/></linearGradient>
  <linearGradient id="fg-bone" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f4efff" stop-opacity=".62"/><stop offset="1" stop-color="#b9acff" stop-opacity=".4"/></linearGradient></defs>`;

/* Sentado de perfil (330×490): caminos de la atención. */
const RS_FLOW = {
  nose_belly: "M153 104C138 112 124 130 119 160C115 200 114 244 114 286",
  belly_mouth: "M114 286C114 236 114 182 121 150C127 128 137 116 150 114",
  spine_up: "M112 346C94 344 86 326 86 300C80 262 82 214 88 180C92 150 96 112 100 94C104 77 111 70 119 69",
  front_down: "M119 69C140 72 149 92 146 113C138 130 127 140 125 160C136 190 141 230 139 262C137 282 128 288 115 288",
  feet_up: "M286 452C266 453 258 440 256 420L252 326C230 308 180 306 115 288",
  sacrum_in: "M20 318C46 318 66 314 82 308C96 302 106 296 115 288",
  qihai: "M188 284C160 287 136 288 115 288C113 310 112 330 112 346",
  base_dantian: "M112 346L115 288", heart_dantian: "M112 200L115 288", base_heart: "M112 346L112 200", heart_base: "M112 200L112 346",
  base: "M112 350L112 342", dantian: "M115 292L115 284", crown: "M119 72L118 98"
};

/* El dibujo que acompaña al círculo. Devuelve { html, draw(root, p) } con p = { k, t (0-1), v (aire 0-1), st (paso), dt, now, mem }. */
function rsScene(ex) {
  const S = { flow: fgFlow, zones: fgFlow, pelvis: fgPelvis, pose: fgPose, hips: fgHips, pair: fgPair, pic: fgPic, waves: fgWaves }[ex.sc];
  return S ? S(ex) : null;
}

function fgFlow(ex) {
  const ways = new Set(), add = f => f && Object.values(f).forEach(x => ways.add(x.replace("-", "")));
  add(ex.flow);
  ex.lv.forEach(l => (l.b || []).forEach(b => add(b.flow)));
  const whole = ex.sc === "zones" || ways.has("feet_up");
  return {
    html: `<svg class="rs-scene${whole ? " tall" : " crop"}" viewBox="${whole ? "8 52 306 436" : "4 52 240 316"}" role="img" aria-label="Cuerpo sentado, de perfil: por dónde va la atención">${FG_DEFS}
      <circle class="fg-aura" cx="116" cy="270" r="60" fill="url(#fg-gl)"/>${fgStack("sit", 5, 330, 490)}
      ${[...ways].map(k => `<path d="${RS_FLOW[k]}" class="rs-way"/>`).join("")}<path class="rs-lit soft" d=""/><path class="rs-lit" d=""/><path class="rs-lit core" d=""/>
      <circle class="rs-glow" r="26" fill="url(#fg-gl)"/>${'<circle class="fg-dot" r="4"/>'.repeat(5)}<circle class="rs-bead2" r="8"/></svg>`,
    draw(root, p) {
      const lit = root.querySelectorAll(".rs-lit"), bead = root.querySelector(".rs-bead2"), glow = root.querySelector(".rs-glow"), dots = root.querySelectorAll(".fg-dot"), aura = root.querySelector(".fg-aura");
      fgBlend(root, p.v);
      aura.setAttribute("r", 46 + 52 * p.v);
      let x = 115, y = 288, at = 0, L = 1;
      if (p.st.zone) { x = p.st.zone[1]; y = p.st.zone[2]; lit.forEach(l => l.setAttribute("d", "")); p.mem.key = ""; }
      else {
        const f = p.st.block?.flow || ex.flow || {}, want = p.k === "in" ? f.in : p.k === "out" ? f.out : null;
        if (want) p.mem.way = want;
        const way = p.mem.way || f.in || "nose_belly", key = way.replace("-", ""), back = way.endsWith("-");
        if (p.mem.key !== way) { p.mem.key = way; lit.forEach(l => l.setAttribute("d", RS_FLOW[key])); p.mem.len = lit[0].getTotalLength(); }
        L = p.mem.len || 1;
        const u = want ? 0.5 - 0.5 * Math.cos(Math.PI * p.t) : p.k === "hold" || p.k === "empty" || p.k === "push" ? 1 : 0;
        at = L * (back ? 1 - u : u);
        const q = lit[0].getPointAtLength(at);
        x = q.x; y = q.y;
        lit.forEach(l => { l.style.strokeDasharray = back ? `0 ${at} ${L - at} ${L}` : `${at} ${L}`; });
        dots.forEach((d, i) => {
          const s = at + (back ? 1 : -1) * (i + 1) * 13, on = want && s > 0 && s < L, w = on ? lit[0].getPointAtLength(s) : null;
          d.style.opacity = on ? 0.75 - i * 0.14 : 0;
          if (on) { d.setAttribute("cx", w.x); d.setAttribute("cy", w.y); }
        });
      }
      const beat = p.k === "hold" || p.k === "push" ? 0.5 + 0.5 * Math.sin(p.now / 240) : p.v;
      [bead, glow].forEach(o => { o.setAttribute("cx", x); o.setAttribute("cy", y); });
      glow.setAttribute("r", (p.st.zone ? 34 : 20) + 16 * beat);
      bead.setAttribute("r", p.st.zone ? 6 + 2 * beat : 8);
    }
  };
}

/* El tronco de frente: pulmones, diafragma y suelo de la pelvis. */
function fgPelvis(ex) {
  const flip = d => `<path d="${d}"/><path d="${d}" transform="matrix(-1 0 0 1 440 0)"/>`;
  const rib = Array.from({ length: 6 }, (_, i) => { const y = 102 + i * 20, w = [48, 62, 70, 74, 75, 72][i]; return `M216 ${y}C${220 - w * 0.5} ${y - 11} ${220 - w} ${y - 4} ${220 - w} ${y + 25}`; });
  return {
    html: `<svg class="rs-scene" viewBox="62 30 316 400" role="img" aria-label="El diafragma y el suelo de la pelvis se mueven juntos">${FG_DEFS}
      ${fgStack("torso", 5, 440, 440)}
      <path class="fg-cav"/><circle class="fg-aura" cx="220" cy="300" r="60" fill="url(#fg-gl)"/>
      <g class="fg-spine">${Array.from({ length: 6 }, (_, i) => `<rect x="${212 - i * 0.6}" y="${228 + i * 12}" width="${16 + i * 1.2}" height="9" rx="3.500"/>`).join("")}</g>
      <g class="fg-lung"></g><path d="M220 48V104M220 104C212 116 200 122 190 140M220 104C228 116 240 122 250 140M199 126C196 140 196 154 192 168M241 126C244 140 244 154 248 168M190 140C180 150 176 158 172 170M250 140C260 150 264 158 268 170" class="fg-tree"/>
      <g class="fg-ribs"><path d="M220 98V196" class="st"/>${rib.map(flip).join("")}</g>
      <path class="rs-dia"/>
      <g class="fg-bones">${flip("M207 300C194 283 160 270 136 290C129 312 140 338 157 352C149 363 151 375 163 380C178 386 198 384 214 393L216 380C200 375 186 369 184 356C188 341 200 331 209 326Z")}<path d="M204 297C212 291 228 291 236 297L228 350L220 366L212 350Z"/></g>
      <path class="rs-floor wide"/><path class="rs-floor"/><path class="rs-floor thin"/>
      <g class="fg-chev"><path/><path/><path/></g>
      <text x="220" y="424" class="rs-lab rs-fl">suelo de la pelvis</text></svg>`,
    draw(root, p) {
      const m = p.mem, inner = ex.inner !== "soft", want = p.k === "squeeze" && inner ? -1 : p.k === "push" ? 1 : p.k === "in" ? 0.15 + 0.5 * p.v : p.k === "hold" ? 0.6 : p.k === "squeeze" ? 0.2 : 0.05;
      m.f = m.f === undefined ? 0 : m.f + (want - m.f) * Math.min(1, p.dt * 7);
      fgBlend(root, p.v);
      const d = p.v, ys = 208 + 16 * d, yt = 138 + 48 * d, yc = 168 + 34 * d, x0 = 147 - 4 * d, x1 = 440 - x0, fy = 392 + m.f * 20, set = (q, a) => root.querySelector(q).setAttribute("d", a);
      const lung = `M213 108C200 88 174 98 161 138C152 168 ${x0 + 3} 190 ${x0 + 4} ${ys - 8}C${x0 + 14} ${yt + 22} 190 ${yt + 4} 213 ${yc - 8}C214 170 214 134 213 108Z`;
      const g = root.querySelector(".fg-lung");
      g.innerHTML = `<path d="${lung}" fill="url(#fg-air)"/><path d="${lung}" fill="url(#fg-air)" transform="matrix(-1 0 0 1 440 0)"/>`;
      g.style.opacity = 0.3 + 0.55 * d;
      const dome = `M${x0} ${ys}C${x0 + 16} ${yt} 196 ${yt - 6} 220 ${yc}C244 ${yt - 6} ${x1 - 16} ${yt} ${x1} ${ys}`;
      set(".rs-dia", dome);
      set(".fg-cav", `${dome}C${x1 - 8} 244 ${288 + 8 * d} 262 ${292 + 8 * d} 300C292 340 284 360 272 372Q220 ${fy + m.f * 14} 168 372C156 360 148 340 ${148 - 8 * d} 300C${152 - 8 * d} 262 ${x0 + 8} 244 ${x0} ${ys}Z`);
      root.querySelector(".fg-aura").setAttribute("cy", 268 + 60 * Math.max(0, m.f));
      root.querySelector(".fg-aura").setAttribute("r", 40 + 44 * d + 14 * Math.max(0, m.f));
      const hot = p.k === "squeeze" && inner || p.k === "push", c = hot ? RS_T[p.k].c : "#ff9ec4", curve = k => `M166 ${370 + k}Q220 ${fy + m.f * 16 + k} 274 ${370 + k}`;
      const fl = root.querySelectorAll(".rs-floor");
      fl[0].setAttribute("d", curve(0)); fl[1].setAttribute("d", curve(-2)); fl[2].setAttribute("d", curve(-6));
      fl.forEach(x => { x.style.stroke = c; });
      fl[0].style.strokeWidth = 20 + Math.max(0, -m.f) * 9;
      fl[1].style.strokeWidth = 10 + Math.max(0, -m.f) * 6;
      const dir = p.k === "squeeze" && inner ? -1 : p.k === "push" || p.k === "in" ? 1 : 0;
      root.querySelectorAll(".fg-chev path").forEach((x, i) => {
        const u = ((p.now / 900 + i / 3) % 1), y = dir > 0 ? 318 + 44 * u : 372 - 44 * u;
        x.setAttribute("d", dir ? `M206 ${y - 6 * dir}L220 ${y + 6 * dir}L234 ${y - 6 * dir}` : "");
        x.style.opacity = dir ? Math.sin(Math.PI * u) : 0;
      });
    }
  };
}

function fgPose(ex) {
  return {
    html: `<svg class="rs-scene wide" viewBox="0 0 520 360" role="img" aria-label="La postura">${FG_DEFS}<ellipse class="fg-aura" cx="260" cy="220" rx="200" ry="110" fill="url(#fg-gl)"/><g class="rs-man"></g></svg>`,
    draw(root, p) {
      const k = p.st.pose || p.mem.pose || ex.lv[0].b[0].pose, man = root.querySelector(".rs-man");
      if (p.mem.pose !== k) { p.mem.pose = k; man.innerHTML = fgStack(k, 2, 520, 360); }
      fgBlend(man, p.v);
      const a = root.querySelector(".fg-aura");
      a.setAttribute("rx", 150 + 90 * p.v); a.setAttribute("ry", 80 + 60 * p.v);
    }
  };
}

function fgHips() {
  return {
    html: `<svg class="rs-scene crop" viewBox="4 52 240 316" role="img" aria-label="La cadera se mece hacia delante y hacia atrás">${FG_DEFS}${fgStack("cadera", 5, 330, 490)}
      <path class="fg-back"/><g class="fg-bowl"><path d="M82 300C84 336 142 336 148 306"/><path d="M100 292C106 300 124 302 134 296" class="in"/></g>
      <g class="fg-turn"><path d="M60 372A62 40 0 0 0 166 368" /><path class="h"/></g></svg>`,
    draw(root, p) {
      fgBlend(root, p.v);
      const a = (p.v - 0.5) * 2;
      root.querySelector(".fg-bowl").setAttribute("transform", `rotate(${12 * a} 112 314)`);
      root.querySelector(".fg-back").setAttribute("d", `M${90 + 3 * a} 296C${84 + 12 * a} 262 ${84 + 3 * a} 226 ${86 - a} 190C${88 - 3 * a} 170 ${92 - 3 * a} 150 ${100 - 4 * a} 134`);
      const r = p.k === "in";
      root.querySelector(".fg-turn .h").setAttribute("d", r ? "M68 378L59 370L70 364" : "M156 376L167 367L158 360");
    }
  };
}

function fgPair(ex) {
  const two = !!ex.alt;
  return {
    html: `<svg class="rs-scene wide" viewBox="${two ? "0 0 560 350" : "0 0 460 400"}" role="img" aria-label="Dos personas respirando juntas">${FG_DEFS}<circle class="fg-aura a" cx="${two ? 152 : 230}" cy="${two ? 150 : 190}" r="60" fill="url(#fg-gl)"/><circle class="fg-aura b" cx="${two ? 408 : 230}" cy="${two ? 150 : 190}" r="60" fill="url(#fg-gl)"/>
      ${two ? fgStack("ojos", 2, 560, 350) : fgStack("abrazo", 2, 460, 400)}${two ? '<text x="152" y="342" class="rs-lab">tú</text><text x="408" y="342" class="rs-lab">tu pareja</text>' : ""}</svg>`,
    draw(root, p) {
      fgBlend(root, p.v);
      const a = root.querySelector(".fg-aura.a"), b = root.querySelector(".fg-aura.b");
      a.setAttribute("r", two ? 56 + 60 * p.v : 110 + 60 * p.v);
      b.setAttribute("r", two ? 116 - 60 * p.v : 0);
    }
  };
}

/* Una postura o un masaje: el dibujo cambia con cada parte del ejercicio. */
function fgPic(ex) {
  return {
    html: `<div class="fg-pic"><i></i><div></div></div>`,
    draw(root, p) {
      const k = p.st.block?.pic || p.st.pic || ex.pic, box = root.querySelector(".fg-pic");
      if (k && p.mem.pic !== k) { p.mem.pic = k; box.lastElementChild.innerHTML = fgArt(k, p.st.block?.mark ?? ex.mark); }
      box.firstElementChild.style.transform = `scale(${0.75 + 0.35 * p.v})`;
    }
  };
}

function fgWaves() {
  return {
    html: `<svg class="rs-scene rs-wavesvg" viewBox="0 0 340 170" role="img" aria-label="Tus olas: cuánto subes y cuánto bajas"><defs><linearGradient id="fg-wv" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff5f7d"/><stop offset=".35" stop-color="#ff9a4d"/><stop offset="1" stop-color="#37c79b"/></linearGradient><linearGradient id="fg-wf" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff9a4d" stop-opacity=".45"/><stop offset="1" stop-color="#37c79b" stop-opacity=".04"/></linearGradient></defs>
      <rect x="30" y="8" width="302" height="40" rx="8" class="rs-zred"/><rect x="30" y="48" width="302" height="44" class="rs-zamb"/><rect x="30" y="92" width="302" height="52" rx="8" class="rs-zgre"/>
      <text x="22" y="53" class="rs-zt" text-anchor="end">7</text><text x="22" y="97" class="rs-zt" text-anchor="end">4</text><text x="22" y="146" class="rs-zt" text-anchor="end">1</text><text x="324" y="27" class="rs-zt" text-anchor="end">frena antes de aquí</text>
      <path class="rs-wfill" fill="url(#fg-wf)"/><path class="rs-wave" d=""/><circle class="rs-whalo" r="13"/><circle class="rs-wdot" r="7"/></svg>`,
    draw(root, p) {
      const pts = rsWavePts(), end = Math.max(180, pts[pts.length - 1][0]), X = t => 30 + 300 * t / end, Y = l => 144 - (l - 1) * 16;
      const P = pts.map(q => [X(q[0]), Y(q[1])]), line = P.map((q, i) => { if (!i) return `M${q[0].toFixed(1)} ${q[1].toFixed(1)}`; const a = P[i - 1], h = (q[0] - a[0]) / 2; return `C${(a[0] + h).toFixed(1)} ${a[1].toFixed(1)} ${(q[0] - h).toFixed(1)} ${q[1].toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join("");
      const e = P[P.length - 1];
      root.querySelector(".rs-wave").setAttribute("d", line);
      root.querySelector(".rs-wfill").setAttribute("d", `${line}L${e[0]} 144L30 144Z`);
      [".rs-wdot", ".rs-whalo"].forEach(s => { const o = root.querySelector(s); o.setAttribute("cx", e[0]); o.setAttribute("cy", e[1]); });
      root.querySelector(".rs-whalo").setAttribute("r", 12 + 4 * Math.sin(p.now / 260));
    }
  };
}

/* ---------- En las lecciones ---------- */

/* Cada dibujo: tamaño, texto para quien no ve la imagen, nombre corto y marcas
   («f»: flecha x1,y1,x2,y2,curva,ida y vuelta · «p»: aquí va una mano). */
const FG_ART = {
  p_mision: { s: [560, 360], n: "Encima, de frente", t: "Él encima de ella, apoyado en los codos." },
  p_cat: { s: [560, 340], n: "Balanceo pegado", t: "Él encima y un poco más arriba que en el misionero; los dos se mecen pegados.", m: [["f", 236, 232, 330, 222, 0.12, 1]] },
  p_cojin: { s: [560, 400], n: "Con cojín", t: "Ella boca arriba con un cojín firme bajo la cadera; él de rodillas.", m: [["p", 296, 234]] },
  p_rey: { s: [560, 460], n: "Al borde de la cama", t: "Ella tumbada con la cadera en el borde de la cama; él de pie, con los pies separados.", m: [["p", 316, 212]] },
  p_montada: { s: [560, 400], n: "Ella arriba", t: "Ella sentada encima de él, que está boca arriba; se mece adelante y atrás.", m: [["f", 240, 268, 336, 266, 0.12, 1]] },
  p_cuchara: { s: [560, 360], n: "De lado, con mano", t: "Los dos de lado, él detrás; su mano pasa por delante de ella.", m: [["p", 290, 200]] },
  p_tijera: { s: [560, 420], n: "La tijera", t: "Ella de lado; él de rodillas, a caballo de la pierna de ella que queda abajo." },
  p_plancha: { s: [560, 360], n: "Boca abajo", t: "Ella boca abajo con un cojín bajo la cadera; él encima, apoyado en los codos." },
  p_perrito: { s: [560, 430], n: "A cuatro patas", t: "Ella a cuatro patas; él de rodillas detrás, con cojines para quedar a la misma altura.", m: [["p", 262, 250]] },
  p_silla: { s: [460, 470], n: "En la silla", t: "Él sentado en una silla sin brazos; ella encima, de frente, con los pies en el suelo." },
  p_lado: { s: [560, 380], n: "Cara a cara, de lado", t: "Los dos de lado, frente a frente; la pierna de ella por encima de la cadera de él." },
  p_pie: { s: [480, 470], n: "De pie, con apoyo", t: "Ella de pie apoyada en un mueble firme; él detrás, con las rodillas blandas." },
  m_espalda: { s: [560, 400], n: "Espalda", t: "Ella boca abajo; él de rodillas a su lado, con las manos en su espalda. Pasadas largas de la cadera a los hombros.", m: [["f", 345, 254, 200, 242, -0.06], ["p", 300, 246]] },
  m_pies: { s: [560, 360], n: "Pies y piernas", t: "Ella tumbada; él sentado a sus pies, masajeando el pie y subiendo por la pierna.", m: [["p", 352, 192], ["f", 344, 202, 274, 152, 0.1]] },
  m_cabeza: { s: [560, 380], n: "Cabeza", t: "Ella boca arriba; él sentado junto a su cabeza, con las manos en las sienes.", m: [["p", 252, 190]] },
  m_yoni: { s: [560, 400], n: "Masaje yoni", t: "Ella recostada sobre cojines y cubierta con una tela; él sentado a su lado, una mano en su pecho y otra sobre el vientre.", m: [["p", 212, 208], ["p", 290, 224], ["f", 332, 246, 420, 274, 0.05]] },
  m_lingam: { s: [560, 400], n: "Masaje lingam", t: "Él recostado sobre cojines y cubierto con una tela; ella sentada a su lado, una mano en su pecho y otra en la base.", m: [["p", 196, 208], ["p", 302, 246], ["f", 292, 222, 214, 204, 0.08]] },
  ojos_0: { s: [560, 350], n: "Mirándose", t: "Los dos sentados frente a frente, mirándose." },
  abrazo_0: { s: [460, 400], n: "Abrazo sentado", t: "Él sentado; ella encima, rodeándolo con las piernas; abrazados." },
  clitoris: { s: [440, 330], n: "El clítoris", t: "Esquema del clítoris: la punta que se ve, dos brazos largos y dos bulbos que rodean la entrada de la vagina." }
};

/* Qué dibujos acompañan a cada técnica. */
const FG_OF = {
  sx_her_map: "clitoris", sx_clock: "clitoris", sx_gspot: "clitoris",
  sx_moves: "p_cat", sx_blend: "p_cuchara", sx_keep: "p_cuchara", sx_second: "p_lado", sx_entry: "p_lado",
  sx_p_four: ["p_cojin", "p_cuchara"], sx_p_cat: ["p_mision", "p_cat"], sx_p_pillow: "p_cojin", sx_p_king: "p_rey", sx_p_top: "p_montada",
  sx_p_spoon: "p_cuchara", sx_p_scissor: "p_tijera", sx_p_prone: "p_plancha", sx_p_dog: "p_perrito", sx_p_chair: "p_silla",
  sx_p_lotus: "abrazo_0", sx_p_side: "p_lado", sx_p_stand: "p_pie", sx_p_switch: ["p_lado", "p_montada", "p_cat"], sx_p_safe: ["p_lado", "p_perrito"],
  sx_her_20: ["m_cabeza", "m_espalda", "m_pies"], sx_bullseye: "m_espalda",
  sx_m_back: "m_espalda", sx_m_feet: "m_pies", sx_m_head: "m_cabeza", sx_m_yoni: "m_yoni", sx_m_lingam: "m_lingam",
  sx_m_session: ["m_espalda", "ojos_0"], sx_m_sense: "ojos_0", sx_eye: "ojos_0", sx_yabyum: "abrazo_0"
};

/* Esquema del clítoris visto de frente (dibujo propio, sin piel ni detalles), con números y su leyenda debajo. */
const FG_CLIT = [["La punta", "lo único que se ve"], ["Los brazos", "unos 9 cm hacia dentro"], ["Los bulbos", "se hinchan con la excitación"], ["La uretra", "por donde sale la orina"], ["La entrada", "de la vagina"]];
function fgClit() {
  const num = (k, x, y, tx, ty) => `<path d="M${x} ${y}L${tx} ${ty}" class="fg-lead"/><circle cx="${tx}" cy="${ty}" r="15" fill="#ffe08a" stroke="#171138" stroke-width="3"/><text x="${tx}" y="${ty + 6}" text-anchor="middle" class="fg-num">${k}</text>`;
  return `<svg class="fg-art fg-anat" viewBox="40 20 360 270" role="img" aria-label="${esc(FG_ART.clitoris.t)}">
    <defs><linearGradient id="fg-cl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff8fab"/><stop offset="1" stop-color="#c2456b"/></linearGradient>
    <radialGradient id="fg-bu" cx=".4" cy=".35"><stop offset="0" stop-color="#ffb3c6"/><stop offset="1" stop-color="#d0567c"/></radialGradient></defs>
    <path d="M220 70C176 96 128 150 96 252C92 264 104 268 110 258C142 180 182 128 220 104C258 128 298 180 330 258C336 268 348 264 344 252C312 150 264 96 220 70Z" fill="url(#fg-cl)" stroke="#7a2346" stroke-width="2"/>
    <path d="M192 128C160 156 150 214 168 262C178 286 206 282 206 250C206 210 204 160 212 132Z" fill="url(#fg-bu)" stroke="#7a2346" stroke-width="2" opacity=".92"/>
    <path d="M248 128C280 156 290 214 272 262C262 286 234 282 234 250C234 210 236 160 228 132Z" fill="url(#fg-bu)" stroke="#7a2346" stroke-width="2" opacity=".92"/>
    <ellipse cx="220" cy="236" rx="15" ry="38" fill="#2a1d55" stroke="#9b8cff" stroke-width="2" stroke-dasharray="5 4"/>
    <circle cx="220" cy="176" r="5" fill="#2a1d55" stroke="#9b8cff" stroke-width="2"/>
    <ellipse cx="220" cy="58" rx="17" ry="14" fill="#ffd0dc" stroke="#7a2346" stroke-width="2"/>
    ${num(1, 236, 54, 290, 42)}${num(2, 128, 176, 84, 150)}${num(3, 176, 236, 116, 252)}${num(4, 225, 176, 300, 170)}${num(5, 234, 250, 316, 250)}
  </svg><ol class="fg-key">${FG_CLIT.map(([a, b]) => `<li><b>${a}</b>: ${b}.</li>`).join("")}</ol>`;
}

/* Un dibujo suelto con sus marcas: flechas de movimiento («f», x1,y1,x2,y2, curva) y puntos de luz («p», x,y). */
function fgArt(name, marks) {
  if (name === "clitoris") return fgClit();
  const A = FG_ART[name] || { s: [560, 360], t: "" }, [w, h] = A.s, M = marks ?? A.m ?? [];
  const draw = m => m[0] === "p" ? `<g class="fg-spot"><circle cx="${m[1]}" cy="${m[2]}" r="20"/><circle cx="${m[1]}" cy="${m[2]}" r="9"/></g>`
    : (() => { const [, x1, y1, x2, y2, b = 0] = m, cx = (x1 + x2) / 2 - (y2 - y1) * b, cy = (y1 + y2) / 2 + (x2 - x1) * b; return `<path class="fg-go0" d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}"/><path class="fg-go" d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" marker-end="url(#fg-tip)"${m[6] ? ' marker-start="url(#fg-tip)"' : ""}/>`; })();
  return `<svg class="fg-art" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(A.t)}"><defs><marker id="fg-tip" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffe08a"/></marker></defs><image href="${fgSrc(name)}" width="${w}" height="${h}"/>${M.map(draw).join("")}</svg>`;
}
/* El dibujo grande al principio de la lección. */
function fgFigure(id) {
  const f = FG_OF[id];
  if (!f) return "";
  const list = Array.isArray(f) ? f : [f], duo = list.some(n => /^[pm]_|^ojos|^abrazo/.test(n));
  return `<figure class="fg-figure${list.length > 1 ? " many" : ""}">${list.map(n => `<div>${fgArt(n)}${list.length > 1 ? `<span>${esc(FG_ART[n]?.n || "")}</span>` : ""}</div>`).join("")}<figcaption>${duo ? '<span><i style="background:#3f8cff"></i>Él</span><span><i style="background:#ff6b8b"></i>Ella</span>' : ""}${list.some(n => (FG_ART[n]?.m || []).some(m => m[0] === "p")) ? '<span><i style="background:#ffe08a"></i>Aquí va una mano</span>' : ""}${list.some(n => (FG_ART[n]?.m || []).some(m => m[0] === "f")) ? "<span><b>→</b>Así se mueve</span>" : ""}</figcaption></figure>`;
}
