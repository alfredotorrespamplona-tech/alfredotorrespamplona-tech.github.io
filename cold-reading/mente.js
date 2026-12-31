/* ---------- Tu mente a tu favor ----------
   Vista «mind». Comparte motor con miedo.js (caminos, test, técnicas, proceso e historial) y añade lo suyo:
   p:<parte>, l:<lección>, tool:<herramienta>, libros, fe y fe:pedir (en mente-fe.js), y trucos, tr:<código>, botin,
   mundo, gym y reto (en mente-jugador.js), y taller, tal:, esc:, retos y rt: (en mente-taller.js).
   El método SPEC (spec, tool:spec) y la lista de frenos (frenos) están en mente-spec.js.
   La parte «soltar» está en mente-raiz.js y mente-raiz-practica.js; sus herramientas, en mente-herramientas.js.
   Lo que escribe la persona se guarda en progress.mente, en su dispositivo. */

function mxData() {
  const p = state.progress;
  if (!p.mente || typeof p.mente !== "object") p.mente = {};
  const d = p.mente;
  for (const k of ["les", "card", "dia", "tr"]) if (!d[k] || typeof d[k] !== "object") d[k] = {};
  for (const k of ["plans", "foco"]) if (!Array.isArray(d[k])) d[k] = [];
  return d;
}
function mxLes(id) { const L = mxData().les; return L[id] || (L[id] = { a: {} }); }
function mxOf(id) { return MX.find(x => x.id === id) || null; }
function mxTrick(code) { return TRUCOS.find(x => x.code === code) || null; }
function mxPartOf(f) { return MX_PARTS.find(p => p.routes.includes(f)) || MX_PARTS[0]; }
function mxDone(part) { const L = MX.filter(l => !part || l.part === part); return [L.filter(l => state.progress.mente?.les?.[l.id]?.ok).length, L.length]; }
function mxNum(v) { return Number(String(v || "").replace(/[^\d]/g, "")) || 0; }
function mxMoney(n) { return Math.round(n).toLocaleString("es"); }

/* Devuelve la pantalla propia de este módulo, o null si la resuelve el motor común. */
function mxPage(ws, kind, id) {
  if (kind === "p" && MX_PARTS.some(p => p.id === id)) return () => mxPart(ws, MX_PARTS.find(p => p.id === id));
  if (kind === "l" && mxOf(id)) return () => mxLesson(ws, mxOf(id));
  if (kind === "tool" && MX_TOOLS[id]) return () => mxToolPage(ws, id);
  if (kind === "trucos") return () => mxTricks(ws);
  if (kind === "tr" && mxTrick(id)) return () => mxTrickPage(ws, mxTrick(id));
  if (kind === "botin") return () => mxLoot(ws);
  if (kind === "fe") return fvRoute(ws, id) || (() => (id === "pedir" ? feAsk(ws) : fePage(ws)));
  if (kind === "spec") return () => mxSpecPage(ws);
  if (kind === "frenos") return () => mxFrenoPage(ws);
  if (kind === "mundo") return () => mxWorld(ws);
  if (kind === "gym") return () => mxGym(ws, id);
  if (kind === "reto") return () => mxReto(ws);
  if (kind === "taller") return () => tlHome(ws);
  if (kind === "retos") return () => tlRetos(ws);
  const own = { tal: [MX_TALLER, tlTaller], esc: [MX_ESC, tlEsc], rt: [MX_RETOS, tlReto] }[kind], it = own?.[0].find(x => x.id === id);
  if (it) return () => own[1](ws, it);
  if (kind === "libros") return () => mxBooks(ws);
  if (kind === "now") return () => mxNow(ws);
  return null;
}

/* ---------- Portada ---------- */

const MX_TESTS = [["mapavoz", "¿Desde dónde vives hoy?", "La foto completa: voz, ego, dinero, cuerpo y mente.", "compass"], ["personajes", MV_CHAR.n, MV_CHAR.sub, MV_CHAR.icon], ["cuantovale", MV_WORTH.n, MV_WORTH.sub, MV_WORTH.icon], ["quienmaneja", MV_PILOT.n, MV_PILOT.sub, MV_PILOT.icon], ["npcjugador", TR_TEST.n, TR_TEST.sub, TR_TEST.icon]];

function mxDoor(p) {
  const [n, t] = mxDone(p.id);
  return `<button type="button" class="mx-door" data-mi="p:${p.id}"><span class="mx-dico">${ico(p.icon)}</span><b>${esc(p.n)}</b><span>${esc(p.d)}</span><em>${n ? `${n} de ${t} lecciones hechas` : `${t} lecciones`}</em></button>`;
}

function mxHome(ws) {
  const d = mxData(), m = miData(), map = m.tests.mapavoz?.last, next = MX.find(l => !d.les[l.id]?.ok), began = MX.some(l => d.les[l.id]?.ok);
  const draft = m.draft?.f && miOf(m.draft.f)?.zone ? m.draft : null, day = d.dia[today()] || {};
  const pending = m.log.map((x, i) => ({ x, i })).filter(o => !o.x.lived && miOf(o.x.f)?.zone).slice(-1)[0];
  const mis = MX.find(l => d.les[l.id]?.mi && !d.les[l.id].ml), on = TRUCOS.filter(t => d.tr[t.code]?.on).slice(-1)[0], rt = tlActive()[0], due = mxDue()[0];
  ws.innerHTML = `
    <div class="mi mx">
      <header class="mx-hero">
        <div>
          <h2>${MX_NAME}</h2>
          <p>Tu mente no es tu enemiga. Es una máquina muy potente que nadie te enseñó a manejar. Aquí aprendes los controles: tu voz, tu identidad, tu atención y tus manos.</p>
          <div class="row-actions">
            ${next ? `<button type="button" class="btn-primary" data-mi="l:${next.id}">${began ? `Seguir: ${esc(miUncap(next.n))}` : "Empezar la primera lección"}</button>` : `<button type="button" class="btn-primary" data-mi="trucos">Abrir el Modo jugador</button>`}
            <button type="button" class="btn-secondary" data-mi="now">Mi mente me está atacando</button>
          </div>
        </div>
        <div class="mx-hico">${ico(MX_ICON)}</div>
      </header>

      ${draft ? `<section class="mi-open" style="${pc(miOf(draft.f).color)}"><div><b>Lo dejaste a la mitad</b><p>${esc(miOf(draft.f).n)}</p></div><button type="button" class="btn-secondary" data-mi="proc">Seguir</button></section>` : ""}
      ${pending ? `<section class="mi-open" style="${pc(miOf(pending.x.f).color)}"><div><b>Tu paso pendiente</b><p>${esc(pending.x.step)}</p></div><button type="button" class="btn-secondary" data-mi="done:${pending.i}">Ya lo hice</button></section>` : ""}
      ${mis ? `<section class="mi-open" style="${pc(MX_COLOR)}"><div><b>Tu misión</b><p>${esc(mis.mi)}</p></div><button type="button" class="btn-secondary" data-mi="l:${mis.id}">Contar cómo me fue</button></section>` : ""}
      ${on ? `<section class="mi-open" style="${pc(mxCat(on).color)}"><div><b>Código pendiente: ${on.code}</b><p>${esc(on.get)}</p></div><button type="button" class="btn-secondary" data-mi="tr:${on.code}">Ejecutarlo</button></section>` : ""}
      ${rt ? `<section class="mi-open" style="${pc(MX_COLOR)}"><div><b>Desafío en marcha: ${esc(miUncap(rt.n))}</b><p>${esc(rt.st[rt.st.findIndex((_, i) => !d.rts[rt.id].k?.[i])] || rt.win)}</p></div><button type="button" class="btn-secondary" data-mi="rt:${rt.id}">Seguir</button></section>` : ""}

      ${due ? `<section class="mi-open" style="${pc(MX_COLOR)}"><div><b>Tienes una carta</b><p>Te la escribiste el ${esc(mxLongDate(due.d))}. Ya la puedes abrir.</p></div><button type="button" class="btn-secondary" data-mi="tool:buzon">Ir a mi buzón</button></section>` : ""}

      <section class="mx-doors">${MX_PARTS.map(mxDoor).join("")}
        <button type="button" class="mx-door mx-cheat" data-mi="trucos"><span class="mx-dico">${ico("cal_game")}</span><b>${TR_NAME}</b><span>Trucos para doblar las reglas de la partida y dejar de vivir como un NPC.</span><em>${TRUCOS.length} códigos · Rango: ${mxRank().now[1]}</em></button>
        <button type="button" class="mx-door fe-door" data-mi="fe"><span class="mx-dico">${ico(FE_ICON)}</span><b>${FE_NAME}: de lo invisible a lo visible</b><span>Cómo pedir, soltar y hacer tu parte sin ir en contra de sus mandamientos.</span><em>Parte de fe, opcional</em></button>
      </section>

      <section><h3 class="mi-h">Tu práctica de hoy</h3><p class="mi-p">Tres minutos en total. Esto es lo que de verdad reprograma: un poquito, todos los días.</p>
        <div class="mx-day">${MX_DAY.map(([a, b], i) => `<button type="button" class="mi-tick${day[i] ? " on" : ""}" data-day="${i}" aria-pressed="${!!day[i]}"><i aria-hidden="true"></i><span><b>${esc(a)}</b>${esc(b)}</span></button>`).join("")}</div>
        <p class="mi-dim" id="mx-days">${mxDaysTxt()}</p>
      </section>

      <section><h3 class="mi-h">Entrena</h3>
        <div class="mi-two">${mxGoRow("taller")}${mxGoRow("retos")}${miRow("reto", "ladder", "De NPC a jugador en 21 días", mxRetoTxt())}${miRow("gym", "stopwatch", "Gimnasio de la mente", `${MX_GYM.reduce((a, x) => a + x.L.length, 0)} ejercicios de uno a diez minutos.${mxGymN() ? ` Llevas ${mxGymN()}.` : ""}`)}${miRow("mundo", "globe", "Manifestar en todos los idiomas", "Qué dice cada cultura, qué sirve y qué no.")}${miRow("tecs", "books", `${miTecList().length} técnicas, paso a paso`, "Para tu voz, tu ego, tu identidad, la Matrix y volver real lo que quieres.")}</div>
      </section>

      ${map ? `<section><h3 class="mi-h">Lo que más te frena hoy</h3>${miTop(miRank(map.p).slice(0, 3), (f, v) => miBand(v))}<button type="button" class="mi-link" data-mi="res:mapavoz">Ver el resultado completo</button></section>` : ""}

      <section><h3 class="mi-h">Conócete: cinco test</h3>
        <div class="mi-two">${MX_TESTS.map(([id, n, s, i]) => miRow(`${m.tests[id]?.last ? "res" : "test"}:${id}`, i, n, s)).join("")}</div>
      </section>

      <section><h3 class="mi-h">Tus herramientas</h3>
        <div class="mi-two">${MX_TOOLS_HOME.map(k => miRow(`tool:${k}`, MX_TOOLS[k].icon, MX_TOOLS[k].n, MX_TOOLS[k].d)).join("")}
          ${miRow("libros", "scroll", "Textos que hablan de la mente", "Del «Bhagavad Gita» y Platón hasta hoy, en palabras sencillas.")}</div>
      </section>

      <section class="mi-seven mx-seven"><h3 class="mi-h">Haz las paces con tu voz</h3>
        <p class="mi-p">Siete pasos guiados para pasar de enemiga a aliada. Unos quince minutos, y puedes parar y seguir después.</p>
        <ol>${MV_STEPS.map(s => `<li><b>${esc(s.n)}</b><span>${esc(s.p)}</span></li>`).join("")}</ol>
        <div class="row-actions"><button type="button" class="btn-primary" data-miproc="">Empezar los siete pasos</button>${miLogN() ? `<button type="button" class="btn-secondary" data-mi="hist">Mis acuerdos (${miLogN()})</button>` : ""}</div>
      </section>
      ${miSafe()}
    </div>`;
  ws.querySelectorAll("[data-day]").forEach(b => { b.onclick = () => {
    const D = mxData().dia, rec = D[today()] || (D[today()] = {}), k = b.dataset.day, on = !rec[k];
    if (on) rec[k] = 1; else delete rec[k];
    Object.keys(D).sort().slice(0, -90).forEach(x => delete D[x]);
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
    ws.querySelector("#mx-days").textContent = mxDaysTxt();
    sfx(on ? "ok" : "click");
    saveSoon();
  }; });
}

function mxDaysTxt() {
  const n = Object.values(mxData().dia).filter(x => Object.keys(x).length).length;
  return n ? `Llevas ${n} ${n === 1 ? "día" : "días"} de práctica. Si un día fallas, el siguiente cuenta igual.` : "Marca lo que vayas haciendo. No tienen que ser los tres.";
}

/* ---------- Una parte ---------- */

function mxPart(ws, p) {
  const L = MX.filter(l => l.part === p.id), d = mxData(), [tests, rows] = MX_MORE[p.id];
  const les = (l) => `<li class="${d.les[l.id]?.ok ? "done" : ""}"><button type="button" data-mi="l:${l.id}"><span class="mi-n">${L.indexOf(l) + 1}</span>${ico(l.icon)}<span><b>${esc(l.n)}</b><span>${l.mins} min${d.les[l.id]?.ok ? " · hecha" : ""}</span></span></button></li>`, deep = L.filter(l => l.lv === 2);
  ws.innerHTML = `<div class="mi mx">${miBack("", MX_NAME)}
    <header class="mi-tech"><div class="mi-fico">${ico(p.icon)}</div><div><h2>${esc(p.n)}</h2><p>${esc(p.d)}</p></div></header>
    <section><h3 class="mi-h">Lecciones prácticas</h3><p class="mi-p">Cada una trae la explicación sencilla, ejemplos, un ejercicio, una escena para decidir y desafíos de tres niveles.</p>
      <ol class="mx-les">${L.filter(l => l.lv !== 2).map(les).join("")}</ol>${deep.length ? `<h4 class="mi-h4">Un nivel más adentro</h4><ol class="mx-les">${deep.map(les).join("")}</ol>` : ""}</section>
    ${rows.length ? `<section><h3 class="mi-h">Practica esta parte</h3><div class="mi-two">${rows.map(mxGoRow).join("")}</div></section>` : ""}
    <section><h3 class="mi-h">${p.routes.length > 1 ? "Caminos para transformarlo a fondo" : "El camino para transformarlo a fondo"}</h3><p class="mi-p">De dónde viene, qué cuida, su test y la ruta de técnicas.</p>
      <div class="mi-grid">${p.routes.map(r => miTile(miOf(r))).join("")}</div></section>
    ${tests.length ? `<section><h3 class="mi-h">Mídete</h3><div class="mi-two">${MX_TESTS.filter(t => tests.includes(t[0])).map(([id, n, s, i]) => miRow(`${miData().tests[id]?.last ? "res" : "test"}:${id}`, i, n, s)).join("")}</div></section>` : ""}
  </div>`;
}

/* Lo que acompaña a cada parte: [test, páginas para practicar]. */
const MX_MORE = {
  voz: [["mapavoz", "personajes"], ["tal:aliada", "esc:noche", "esc:pareja", "tal:codigo", "tool:frases", "gym"]],
  identidad: [["cuantovale"], ["tal:valor", "esc:aumento", "esc:no", "rt:sietevotos", "tool:carta", "gym"]],
  matrix: [["quienmaneja", "npcjugador"], ["tal:capas", "tal:camara", "esc:milagro", "rt:agentes7", "trucos", "reto", "tool:radar", "tool:stroop"]],
  soltar: [["mapavoz"], ["esc:tresam", "esc:volver", "esc:silla", "tal:disculpa", "tal:excepcion", "rt:soltar7", "tool:valores", "tool:alter", "tool:buzon", "gym"]],
  manifestar: [[], ["spec", "tool:spec", "frenos", "tal:spec4", "tal:destrabar", "rt:spec7", "tal:filmar", "tal:sientonces", "tal:pedir", "rt:manifiesta7", "tal:escenafinal", "tal:revisar", "esc:sp", "esc:tresd", "rt:revision3", "rt:neville7", "tal:primerpaso", "esc:renunciar", "rt:diacero7", "mundo", "tool:sentir", "tool:marcador", "tool:plano"]]
};
const MX_PAGES = {
  trucos: [TR_ICON, TR_NAME, `${TRUCOS.length} trucos para malear la partida.`], reto: ["ladder", "De NPC a jugador en 21 días", "Una acción corta al día: ver, romper y crear."],
  taller: ["notebook", "Taller de práctica", `${tlPub(MX_TALLER).length} ejercicios y ${MX_ESC.length} conversaciones para escribir o decir tu respuesta.`], retos: ["flag", "Desafíos", `${tlPub(MX_RETOS).length} desafíos de uno, tres y siete días.`],
  spec: ["crown", "El método SPEC, paso a paso", "Selecciona, proyecta, espera y recibe: las cuatro letras de Helene Hadsell."], frenos: ["lock", "Lo que frena que se vuelva real", `${MX_FRENOS.length} cosas que conviene evitar, y qué hacer en su lugar.`],
  gym: ["stopwatch", "Gimnasio de la mente", "Ejercicios de uno a diez minutos."], mundo: ["globe", "Manifestar en todos los idiomas", "Qué dice cada cultura, qué sirve y qué no."]
};
/* Nombre de cualquier página del módulo, para los enlaces. */
function mxName(g) { const [k, id] = g.split(":"); return k === "t" ? miTec(id).n : k === "l" ? mxOf(id).n : k === "tool" ? MX_TOOLS[id].n : k === "tr" ? mxTrick(id).n : MX_PAGES[g][1]; }
function mxGoRow(g) { if (/^(tal|esc|rt):/.test(g)) return tlRow(g); const t = g.startsWith("tool:") && MX_TOOLS[g.slice(5)]; return t ? miRow(g, t.icon, t.n, t.d) : miRow(g, ...MX_PAGES[g]); }

function mxVs(v) {
  return `<section><table class="mx-vs"><thead><tr><th scope="col">${esc(v.a)}</th><th scope="col">${esc(v.b)}</th></tr></thead><tbody>${v.rows.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</tbody></table></section>`;
}

/* ---------- Lección ---------- */

function mxLesson(ws, l) {
  const r = mxLes(l.id), part = MX_PARTS.find(p => p.id === l.part), L = MX.filter(x => x.part === l.part), i = L.indexOf(l), next = MX[MX.indexOf(l) + 1];
  const tool = l.do.tool, inline = tool && tool !== "trucos", lib = libOf(`mx_${l.id}`);
  ws.innerHTML = `<div class="mi mx mx-lesson">${miBack(`p:${part.id}`, part.n)}
    <header class="mi-tech"><div class="mi-fico">${ico(l.icon)}</div><div><h2>${esc(l.n)}</h2><p>Lección ${i + 1} de ${L.length} · unos ${l.mins} minutos</p></div></header>
    ${lib ? `<div class="mx-idea mx-libro">${libHtml(lib)}<p class="mi-ev mi-${l.ev} mx-ev"><i aria-hidden="true"></i>${MT_EV[l.ev]}</p>${miReadBtn()}</div>` : `<section class="mx-idea"><p>${esc(l.idea)}</p><p class="mx-ex">${esc(l.ex)}</p>${miReadBtn()}</section>

    <section><h3 class="mi-h">Lo que conviene saber</h3><ul class="mi-list mx-know">${l.know.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      <p class="mi-ev mi-${l.ev} mx-ev"><i aria-hidden="true"></i>${MT_EV[l.ev]}</p></section>`}
    ${tlExamples(l)}

    <section class="card mx-do"><h3>Ejercicio: ${esc(miUncap(l.do.t))}</h3>${miStepsHtml(l.do)}
      ${l.do.rs ? `<button type="button" class="btn-secondary" data-mirs="${l.do.rs}">Soltar el aire con el círculo</button>` : ""}
      ${inline ? `<div class="mx-tool" id="mx-tool"></div>` : ""}
      ${l.do.f.map(([k, lab, ph]) => miArea(k, r.a[k], ph, lab)).join("")}
      ${l.do.f.length ? `<p class="mi-dim">Se guarda solo, en tu dispositivo.</p>` : ""}
      ${tool === "trucos" ? `<button type="button" class="btn-secondary" data-mi="trucos">Abrir el Modo jugador</button>` : ""}
    </section>

    <section class="card mx-sc"><h3>¿Qué harías?</h3><p class="mx-q">${esc(l.sc.q)}</p>
      <div class="mx-opts">${l.sc.o.map((o, k) => `<button type="button" data-o="${k}">${esc(o[0])}</button>`).join("")}</div><div class="mx-fb" aria-live="polite"></div></section>
    ${tlLinks(l.id, MX_LINK)}

    <section><h3 class="mi-h">Cómo aplicarlo</h3><dl class="mx-ap">${l.ap.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></section>

    <section class="mx-mis"><h3>Tu misión de hoy</h3><p>${esc(l.mi)}</p><div id="mx-mis"></div></section>
    ${tlDesHtml(l)}

    <div class="mi-nav"><button type="button" class="btn-secondary" data-miprof>Preguntarle al profesor</button><button type="button" class="btn-primary" id="mx-ok">${r.ok ? (next ? "Siguiente lección" : "Volver al inicio") : "Terminar la lección"}</button></div>
    <p class="mi-dim mi-foot">De dónde sale: ${esc(l.src.join(" · "))}</p></div>`;

  if (inline) MX_TOOLS[tool].mount(ws.querySelector("#mx-tool"), true);
  ws.querySelectorAll(".mx-do > .mi-lab [data-txt]").forEach(x => { x.oninput = () => { r.a[x.dataset.txt] = x.value; saveSoon(); }; });
  const read = ws.querySelector(".mx-idea .mi-read");
  if (read) read.onclick = () => miRead([miDot(l.n), ...(lib ? libSpeech(lib) : [l.idea, l.ex, "Lo que conviene saber.", ...l.know]), "Así se ve en la vida.", ...MX_EJ[l.id].map(([a, b]) => `${miDot(a)} ${b}`), `El ejercicio: ${miDot(miUncap(l.do.t))}`, ...l.do.st.map(([a, b], k) => `Paso ${k + 1}. ${miDot(a)} ${b}`), "Cómo aplicarlo.", ...l.ap.map(([a, b]) => `${miDot(a)} ${b}`), "Tu misión.", l.mi], read);

  tlBindDes(ws, l);
  const fb = ws.querySelector(".mx-fb"), opts = [...ws.querySelectorAll("[data-o]")];
  const paint = (k) => {
    const o = l.sc.o[k];
    opts.forEach((b, j) => { b.classList.toggle("on", j === k); b.dataset.v = j === k ? o[1] : ""; b.setAttribute("aria-pressed", j === k); });
    fb.innerHTML = `<p class="mx-v${o[1]}"><b>${["Así te frenas.", "Vas por buen camino, pero falta.", "Eso es dirigir tu mente."][o[1]]}</b> ${esc(o[2])}</p>`;
  };
  opts.forEach((b, k) => { b.onclick = () => { paint(k); r.sc = k; sfx(l.sc.o[k][1] === 2 ? "success" : "click"); saveSoon(); }; });
  if (r.sc != null) paint(r.sc);

  const box = ws.querySelector("#mx-mis"), mis = () => {
    box.innerHTML = r.ml ? `<p class="mi-up">Misión cumplida el ${esc(miDate(r.ml.d))}.</p>${r.ml.t ? `<p>${esc(r.ml.t)}</p>` : ""}<button type="button" class="mi-link" data-a="again">Hacerla otra vez</button>`
      : r.mi ? `${miArea("ml", "", "Lo dije y no pasó nada malo", "¿Qué pasó? (si quieres)")}<button type="button" class="btn-primary" data-a="done">Ya la hice</button>`
      : `<button type="button" class="btn-primary" data-a="go">Acepto la misión</button>`;
    box.querySelectorAll("[data-a]").forEach(b => { b.onclick = () => {
      const a = b.dataset.a;
      if (a === "go" || a === "again") { r.mi = today(); delete r.ml; } else r.ml = { d: today(), t: box.querySelector("textarea").value.trim().slice(0, 300) };
      sfx(a === "done" ? "success" : "ok");
      persistProgress();
      mis();
    }; });
  };
  mis();
  ws.querySelector("#mx-ok").onclick = () => {
    const first = !r.ok;
    r.ok = r.ok || today();
    persistProgress();
    if (first) { sfx("success"); toast("Lección terminada", next ? `Sigue: ${next.n}` : "Terminaste todas las lecciones. Ahora, al Modo jugador.", "", l.icon); }
    go("mind", { miPage: next ? (next.part === l.part ? `l:${next.id}` : "") : "" });
  };
}

/* ---------- Herramientas ---------- */

const MX_TOOLS = {
  plano: { n: "El plano", icon: "map", d: "Convierte el coche, o lo que quieras, en piezas con fecha.", mount: mxPlan },
  spec: { n: "Mi SPEC", icon: "crown", d: "Un deseo en cuatro letras, con lo que toca cada día.", mount: mxSpecTool },
  carta: { n: "Tu carta de identidad", icon: "scroll", d: "Quién eres, escrito por ti. Para leerla cada mañana.", mount: mxCard },
  foco: { n: "Entrena el regreso", icon: "target", d: "Uno, tres o cinco minutos para fortalecer tu atención.", mount: mxFocus },
  frases: { n: "Traductor de tu voz", icon: "hy_critique_to_how", d: "De lo que te dice a cómo lo diría una voz aliada.", mount: mxLines },
  ciego: { n: "Tu punto ciego", icon: "eye", d: "Comprueba que tu cerebro rellena lo que no ve.", mount: mxBlind },
  filtro: { n: "Prueba tu filtro", icon: "search", d: "Ocho segundos para ver cómo escoge tu atención.", mount: mxFilter },
  stroop: { n: "Pelea con tu automático", icon: "bolt", d: "Dieciséis palabras para sentir en vivo el piloto automático.", mount: mxStroop },
  radar: { n: "Radar de elecciones", icon: "rp_autopilot", d: "Cuenta cuándo escoges tú y cuándo sale solo.", mount: mxRadar },
  moneda: { n: "La moneda que te lee", icon: "dice", d: "Lánzala y descubre qué querías de verdad.", mount: mxCoin },
  sentir: { n: "Entra en la escena", icon: "im_multisense_stack", d: "Dos minutos guiados para vivir por dentro lo que quieres y el paso de mañana.", mount: mxFeel },
  marcador: { n: "Tu marcador", icon: "chart", d: "Un número, una meta y tu avance a la vista.", mount: mxScore },
  valores: { n: "Tus cinco valores", icon: "rp_values", d: "Escoge de a dos hasta saber qué manda en tu vida.", mount: mxVals },
  alter: { n: "Tu alter ego", icon: "rp_ae_powers", d: "Arma tu personaje, enciéndelo y anota qué hizo distinto.", mount: mxAlter },
  buzon: { n: "Buzón del futuro", icon: "im_future_self", d: "Cartas para quien vas a ser, con fecha para abrirlas.", mount: mxBuzon }
};
const MX_TOOLS_HOME = ["spec", "plano", "valores", "alter", "buzon", "sentir", "marcador", "carta", "foco", "frases", "radar", "stroop", "moneda"];

function mxToolPage(ws, id) {
  const t = MX_TOOLS[id];
  ws.innerHTML = `<div class="mi mx mx-lesson">${miBack("", MX_NAME)}<header class="mi-tech"><div class="mi-fico">${ico(t.icon)}</div><div><h2>${esc(t.n)}</h2><p>${esc(t.d)}</p></div></header><div class="mx-tool" id="mx-tool"></div></div>`;
  t.mount(ws.querySelector("#mx-tool"));
}

/* El plano: deseo, obstáculo, plan, cuenta de meses y piezas que se van marcando. */
function mxPlan(box) {
  const D = mxData();
  const list = () => {
    box.innerHTML = `${D.plans.map((p, i) => {
      const left = p.pz.filter(z => !z.ok), falta = Math.max(0, mxNum(p.cost) - mxNum(p.have));
      return `<article class="card mx-plano"><h3>${esc(p.que)}</h3>${p.para ? `<p>Para ${esc(miDot(miUncap(p.para)))}</p>` : ""}
        ${mxNum(p.cost) ? `<p class="mx-cuenta">${mxCalc(p)}</p>${falta ? `<div class="mi-prog"><i style="width:${Math.min(100, Math.round(mxNum(p.have) / mxNum(p.cost) * 100))}%"></i></div>` : ""}` : ""}
        <div class="mx-piezas">${p.pz.map((z, k) => `<button type="button" class="mi-tick${z.ok ? " on" : ""}" data-pz="${i}:${k}" aria-pressed="${!!z.ok}"><i aria-hidden="true"></i><span>${esc(z.t)}</span></button>`).join("")}</div>
        <p class="mi-say">${left.length ? `La siguiente pieza: <b>${esc(left[0].t)}</b>${p.cuando ? `, ${esc(miUncap(p.cuando))}` : ""}` : "<b>Todas las piezas puestas.</b> Ya existe, o falta muy poco."}</p>
        ${p.freno ? `<p class="mi-dim">Lo que te puede frenar: ${esc(miUncap(miDot(p.freno)))} Si pasa: ${esc(miUncap(miDot(p.si || "hago la versión de dos minutos")))}</p>` : ""}
        <div class="row-actions"><button type="button" class="btn-secondary btn-sm" data-ed="${i}">Cambiarlo</button><button type="button" class="mi-link" data-rm="${i}">Borrar</button></div></article>`;
    }).join("")}<button type="button" class="${D.plans.length ? "btn-secondary" : "btn-primary"}" data-new>${D.plans.length ? "Hacer otro plano" : "Dibujar mi plano"}</button>`;
    box.querySelector("[data-new]").onclick = () => { sfx("click"); form({ pz: [] }, -1); };
    box.querySelectorAll("[data-ed]").forEach(b => { b.onclick = () => { sfx("click"); form(D.plans[b.dataset.ed], Number(b.dataset.ed)); }; });
    box.querySelectorAll("[data-rm]").forEach(b => { b.onclick = () => { sfx("click"); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "¿Seguro? Toca otra vez"; return; } D.plans.splice(Number(b.dataset.rm), 1); persistProgress(); list(); }; });
    box.querySelectorAll("[data-pz]").forEach(b => { b.onclick = () => { const [i, k] = b.dataset.pz.split(":"), z = D.plans[i].pz[k]; z.ok = z.ok ? "" : today(); sfx(z.ok ? "success" : "click"); persistProgress(); list(); }; });
  };
  const form = (p, idx) => {
    const num = (k, lab, ph) => `<label class="mi-lab">${lab}<input type="text" inputmode="numeric" data-n="${k}" placeholder="${ph}" value="${p[k] ? mxMoney(mxNum(p[k])) : ""}"></label>`;
    box.innerHTML = `<div class="card mx-form">${MX_PLAN.map(([k, lab, ph]) => miArea(k, p[k], ph, lab)).join("")}
      <div class="mx-nums">${num("cost", "¿Cuánto cuesta en total?", "20.000.000")}${num("have", "¿Cuánto tienes ya?", "3.000.000")}${num("mes", "¿Cuánto puedes apartar al mes?", "500.000")}</div><p class="mx-cuenta" id="mx-calc" aria-live="polite"></p>
      <div class="mi-lab">Las piezas, en orden. Empieza cada una con un verbo.${[0, 1, 2, 3, 4].map(k => `<input type="text" data-p="${k}" maxlength="120" aria-label="Pieza ${k + 1}" placeholder="${["Preguntar el precio real de tres", "Vender lo que no uso", "Programar el ahorro el día de pago", "Conseguir dos clientes más", "Ir a probarlo"][k]}" value="${esc(p.pz[k]?.t || "")}">`).join("")}</div>
      ${miArea("cuando", p.cuando, "Mañana a las siete, en la mesa", "¿Cuándo y dónde haces la primera?")}
      <p class="mi-dim">Lo del dinero es opcional y sirve para hacer la cuenta. No es asesoría financiera.</p>
      <div class="row-actions"><button type="button" class="btn-primary" data-save>Guardar mi plano</button><button type="button" class="btn-secondary" data-no>Cancelar</button></div></div>`;
    const q = {}, calc = () => { box.querySelectorAll("[data-n]").forEach(x => { q[x.dataset.n] = mxNum(x.value); }); box.querySelector("#mx-calc").textContent = q.cost ? mxCalc(q) : ""; };
    box.querySelectorAll("[data-n]").forEach(x => { x.oninput = () => { const n = mxNum(x.value); x.value = n ? mxMoney(n) : ""; calc(); }; });
    calc();
    box.querySelector("[data-no]").onclick = () => { sfx("click"); list(); };
    box.querySelector("[data-save]").onclick = () => {
      const out = { d: p.d || today() };
      box.querySelectorAll("[data-txt]").forEach(x => { out[x.dataset.txt] = x.value.trim().slice(0, 300); });
      if (!out.que) { toast("Falta lo principal", "Escribe primero qué quieres.", "", "map"); box.querySelector("[data-txt=que]").focus(); return; }
      calc();
      Object.assign(out, q);
      const old = p.pz || [];
      out.pz = [...box.querySelectorAll("[data-p]")].map(x => x.value.trim()).filter(Boolean).map(t => ({ t, ok: old.find(z => z.t === t)?.ok || "" }));
      if (!out.pz.length) out.pz = [{ t: "Averiguar el precio o el primer dato real", ok: "" }];
      if (idx >= 0) D.plans[idx] = out; else D.plans.unshift(out);
      D.plans = D.plans.slice(0, 12);
      persistProgress();
      sfx("success");
      list();
      box.scrollIntoView({ block: "start", behavior: "smooth" });
    };
  };
  list();
}
function mxCalc(p) {
  const falta = mxNum(p.cost) - mxNum(p.have), mes = mxNum(p.mes);
  if (falta <= 0) return "Ya tienes lo que cuesta.";
  if (!mes) return `Te faltan ${mxMoney(falta)}.`;
  const n = Math.ceil(falta / mes), a = Math.floor(n / 12), r = n % 12;
  return `Te faltan ${mxMoney(falta)}. Apartando ${mxMoney(mes)} al mes, llegas en ${n < 12 ? `${n} ${n === 1 ? "mes" : "meses"}` : `${a} ${a === 1 ? "año" : "años"}${r ? ` y ${r} ${r === 1 ? "mes" : "meses"}` : ""}`}.${n > 60 ? " ¿Muy lejos? Prueba con un modelo más sencillo, algo para vender o un ingreso más." : ""}`;
}

/* La carta de identidad: se escribe, se lee y se escucha. */
function mxCard(box) {
  const c = mxData().card;
  const show = () => {
    box.innerHTML = `<article class="mx-carta">${MX_CARD.filter(([k]) => c[k]).map(([k, lab]) => `<p><small>${esc(lab)}</small>${esc(c[k])}</p>`).join("")}<p class="mx-firma">El dinero es algo que uso. Yo soy quien lo crea.</p></article>
      <div class="row-actions">${miReadBtn("Escucharla")}<button type="button" class="btn-secondary" data-ed>Cambiarla</button></div>`;
    const read = box.querySelector(".mi-read");
    if (read) read.onclick = () => miRead([...MX_CARD.filter(([k]) => c[k]).map(([k, lab]) => `${lab.replace(/…$/, "")}: ${miDot(miUncap(c[k]))}`), "El dinero es algo que uso. Yo soy quien lo crea."], read);
    box.querySelector("[data-ed]").onclick = () => { sfx("click"); form(); };
  };
  const form = () => {
    box.innerHTML = `<div class="card mx-form">${MX_CARD.map(([k, lab, ph]) => miArea(k, c[k], ph, lab)).join("")}<button type="button" class="btn-primary" data-save>Firmar mi carta</button></div>`;
    box.querySelectorAll("[data-txt]").forEach(x => { x.oninput = () => { c[x.dataset.txt] = x.value; saveSoon(); }; });
    box.querySelector("[data-save]").onclick = () => {
      MX_CARD.forEach(([k]) => { c[k] = String(c[k] || "").trim(); });
      if (!c.soy) { toast("Falta la primera línea", "Escribe quién eres, aunque sea una frase corta.", "", "scroll"); box.querySelector("[data-txt=soy]").focus(); return; }
      c.d = today(); persistProgress(); sfx("success"); show(); box.scrollIntoView({ block: "center", behavior: "smooth" });
    };
  };
  if (c.d && c.soy) show(); else form();
}

/* Atención: cuenta los regresos, no los fallos. */
function mxFocus(box) {
  const D = mxData();
  const menu = () => {
    const last = D.foco.slice(-5).reverse();
    box.innerHTML = `<div class="mx-foco"><p>Sigue tu respiración. Cada vez que te des cuenta de que te fuiste, toca el botón y vuelve.</p>
      <div class="row-actions">${[1, 3, 5].map(m => `<button type="button" class="${m === 1 ? "btn-primary" : "btn-secondary"}" data-m="${m}">${m} ${m === 1 ? "minuto" : "minutos"}</button>`).join("")}</div>
      ${last.length ? `<p class="mi-dim">Tus últimas rondas: ${last.map(x => `${x.m} min, ${x.n} ${x.n === 1 ? "regreso" : "regresos"}`).join(" · ")}.</p>` : ""}</div>`;
    box.querySelectorAll("[data-m]").forEach(b => { b.onclick = () => run(Number(b.dataset.m)); });
  };
  const run = (m) => {
    sfx("click");
    let n = 0;
    const end = Date.now() + m * 60000;
    box.innerHTML = `<div class="mx-foco on"><div class="mx-aro"><b>${m}:00</b></div><button type="button" class="mx-volvi">Volví<small>0</small></button><button type="button" class="mi-link" data-x>Terminar antes</button></div>`;
    const t = box.querySelector(".mx-aro b"), aro = box.querySelector(".mx-aro");
    const close = (full) => {
      clearInterval(timer);
      if (!full) { menu(); return; }
      D.foco.push({ d: today(), m, n });
      D.foco = D.foco.slice(-60);
      persistProgress();
      sfx("success");
      box.innerHTML = `<div class="mx-foco"><p class="mx-big">${n}</p><h3>${n === 1 ? "regreso" : "regresos"}</h3><p>${n ? "Cada uno fue una repetición. Tu mente se fue y tú la trajiste: eso es dominarla." : "O estuviste muy presente, o te fuiste sin notarlo. Las dos cosas pasan. La próxima, mira con más curiosidad."}</p><button type="button" class="btn-secondary" data-x>Otra ronda</button></div>`;
      box.querySelector("[data-x]").onclick = menu;
    };
    const timer = setInterval(() => {
      if (!aro.isConnected) { clearInterval(timer); return; }
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
      aro.style.setProperty("--p", `${100 - s / (m * 60) * 100}%`);
      if (!s) close(true);
    }, 250);
    box.querySelector(".mx-volvi").onclick = (e) => { n += 1; e.currentTarget.lastElementChild.textContent = n; sfx("click"); };
    box.querySelector("[data-x]").onclick = () => close(false);
  };
  menu();
}

/* Traductor: primero lo intentas tú, después ves la versión aliada. */
function mxLines(box, small) {
  let i = Math.floor(Math.random() * MV_LINES.length);
  const paint = (step) => {
    const [f, bad, want, good] = MV_LINES[i];
    box.innerHTML = `<div class="mx-trad"><small>La voz dice</small><p class="mx-mala">${esc(bad)}</p>
      ${step > 0 ? `<small>Lo que quiere para ti</small><p>${esc(want)}</p>` : ""}
      ${step > 1 ? `<small>La voz aliada diría</small><p class="mx-buena">${esc(good)}</p>` : `<p class="mi-dim">${step ? "Ahora dilo tú en voz alta, de una forma que te ayude." : "Antes de mirar: ¿qué estará tratando de cuidar?"}</p>`}
      <div class="row-actions">${step < 2 ? `<button type="button" class="btn-primary btn-sm" data-n>${step ? "Ver una versión aliada" : "Ver qué quiere"}</button>` : `${miReadBtn("Oírla")}<button type="button" class="btn-primary btn-sm" data-o>Otra frase</button>`}</div></div>
      ${small ? "" : `<div class="mx-dic">${MV.filter(x => MV_LINES.some(l => l[0] === x.id)).map(x => `<details><summary>${ico(x.icon)}<b>${esc(x.n)}</b></summary>${MV_LINES.filter(l => l[0] === x.id).map(l => `<p><span>${esc(l[1])}</span>${esc(l[3])}</p>`).join("")}<button type="button" class="mi-link" data-go="m:${x.id}">Abrir este camino</button></details>`).join("")}</div>`}`;
    const n = box.querySelector("[data-n]"), o = box.querySelector("[data-o]"), read = box.querySelector(".mi-read");
    if (n) n.onclick = () => { sfx("click"); paint(step + 1); };
    if (o) o.onclick = () => { sfx("click"); miHush(); i = (i + 1 + Math.floor(Math.random() * (MV_LINES.length - 1))) % MV_LINES.length; paint(0); };
    if (read) read.onclick = () => miRead([good], read);
    box.querySelectorAll("[data-go]").forEach(b => { b.onclick = () => miGo(b.dataset.go); });
  };
  paint(0);
}

function mxBlind(box) {
  box.innerHTML = `<figure class="mx-ciego"><svg viewBox="0 0 600 130" role="img" aria-label="Una cruz a la izquierda y un punto a la derecha, sobre una línea"><rect width="600" height="130" rx="14" fill="#f4f1e6"/><path d="M0 65H600" stroke="#3a6ea5" stroke-width="5"/><path d="M50 43V87M28 65H72" stroke="#111" stroke-width="8"/><circle cx="540" cy="65" r="25" fill="#c2281d"/></svg>
    <figcaption>Ojo izquierdo tapado. El derecho, fijo en la cruz. Mueve la cabeza despacio: el punto desaparece cuando estás a unas cuatro veces la distancia que hay entre los dos. En el celular, ponlo acostado para que sea más fácil.</figcaption></figure>`;
}

function mxFilter(box) {
  const SH = ["circulo", "cuadro", "tri"], CO = ["rojo", "azul", "verde"], svg = { circulo: `<circle cx="12" cy="12" r="10"/>`, cuadro: `<rect x="3" y="3" width="18" height="18" rx="2"/>`, tri: `<path d="M12 2L22 21H2Z"/>` };
  const start = () => {
    const cells = Array.from({ length: 30 }, () => [SH[Math.floor(Math.random() * 3)], CO[Math.floor(Math.random() * 3)]]), count = (s, c) => cells.filter(x => x[0] === s && x[1] === c).length;
    const board = (hot) => `<div class="mx-board">${cells.map(([s, c]) => `<svg viewBox="0 0 24 24" class="f-${c}${hot && !(s === "tri" && c === "azul") ? " off" : ""}" aria-hidden="true">${svg[s]}</svg>`).join("")}</div>`;
    let left = 8;
    box.innerHTML = `<p class="mx-q">Cuenta los <b>círculos rojos</b>. <span class="mx-left">8</span></p>${board()}`;
    const lab = box.querySelector(".mx-left"), timer = setInterval(() => {
      if (!lab.isConnected) { clearInterval(timer); return; }
      lab.textContent = --left;
      if (left > 0) return;
      clearInterval(timer);
      const real = count("tri", "azul"), base = Math.max(0, real - Math.floor(Math.random() * 4));
      box.innerHTML = `<p class="mx-q">Sin mirar: ¿cuántos <b>triángulos azules</b> había?</p><div class="mi-chips">${[0, 1, 2, 3].map(k => `<button type="button" data-v="${base + k}">${base + k}</button>`).join("")}</div>`;
      box.querySelectorAll("[data-v]").forEach(b => { b.onclick = () => {
        const ok = Number(b.dataset.v) === real;
        sfx(ok ? "success" : "click");
        box.innerHTML = `<p class="mx-q">Había <b>${real}</b>. ${ok ? "Acertaste. ¿Lo viste o adivinaste?" : `Dijiste ${b.dataset.v}.`}</p>${board(true)}<p>Estuvieron ocho segundos delante de ti. Tus ojos los vieron, pero tu atención estaba buscando otra cosa. Círculos rojos había ${count("circulo", "rojo")}. ¿Qué tienes hoy delante que no estás buscando?</p><button type="button" class="btn-secondary" data-x>Otra vez</button>`;
        box.querySelector("[data-x]").onclick = () => { sfx("click"); start(); };
      }; });
    }, 1000);
  };
  box.innerHTML = `<button type="button" class="btn-primary" data-x>Empezar los ocho segundos</button>`;
  box.querySelector("[data-x]").onclick = () => { sfx("click"); start(); };
}

/* ---------- Textos ---------- */

function mxBooks(ws) {
  ws.innerHTML = `<div class="mi mx">${miBack("", MX_NAME)}<header class="pl-head"><h2>Textos que hablan de la mente</h2><p>Hace más de dos mil años ya se preguntaban cómo dejar de pelear con la cabeza. Aquí está la idea de cada uno en palabras sencillas, para qué te sirve hoy y, si hace falta, qué no creerle.</p></header>
    ${[...new Set(MX_BOOKS.map(b => b.g))].map(g => `<section><h3 class="mi-h">${esc(g)}</h3><div class="mx-books">${MX_BOOKS.filter(b => b.g === g).map(b => `<article><h4>${esc(b.n)}</h4><small>${esc(b.who)}</small><p>${esc(b.idea)}</p><p><b>Hoy te sirve así.</b> ${esc(b.use)}</p>${b.care ? `<p class="mx-care"><b>Ojo.</b> ${esc(b.care)}</p>` : ""}<button type="button" class="mi-link" data-mi="${b.go}">Practicarlo: ${esc(mxName(b.go))}</button>${ptDeepBtn(`b:${MX_BOOKS.indexOf(b)}`)}</article>`).join("")}</div></section>`).join("")}
    <p class="mi-dim">Son resúmenes propios, no citas. Las fechas antiguas son aproximadas.</p></div>`;
}

/* ---------- Ayuda rápida ---------- */

function mxNow(ws) {
  const f = MV.find(x => x.id === state.mxNow), calm = "Te oigo. Y hoy decido yo.";
  ws.innerHTML = `<div class="mi mx mi-nowp">${miBack("", MX_NAME)}
    <header class="pl-head"><h2>Para un momento. No eres esa voz.</h2><p>Haz solo el primero. Después miras el segundo.</p></header>
    <ol class="mi-nowl">
      <li><h3>Suelta el aire</h3><p>Muy largo, tres veces. Con el cuerpo en alarma, cualquier insulto suena a verdad.</p><button type="button" class="btn-primary" data-mirs="suspiro">Hazlo conmigo</button></li>
      <li><h3>Repite la frase con esto delante</h3><p>«Estoy teniendo el pensamiento de que…». Nota cómo se separa un poquito de ti.</p></li>
      <li><h3>¿Qué te está haciendo ahora?</h3><div class="mi-chips">${MV.map(x => `<button type="button" data-n="${x.id}" class="${f === x ? "on" : ""}" aria-pressed="${f === x}">${esc(x.n)}</button>`).join("")}</div></li>
      <li id="mx-nowf"><h3>Contéstale esto</h3><blockquote>${esc(f ? f.frase : calm)}</blockquote>${miReadBtn("Oírlo")}</li>
      <li><h3>Mueve las manos</h3><p>Dos minutos de algo útil y pequeño: lavar un plato, mandar un mensaje, ordenar la mesa. La mente sigue al cuerpo.</p></li>
    </ol>
    ${f ? `<div class="row-actions"><button type="button" class="btn-secondary" data-mi="m:${f.id}">Cuando esté en calma, trabajarlo a fondo</button></div>` : ""}
    <p class="pl-note mi-safe">${ico("warning")}<span>Si la voz te dice que te hagas daño, o no la reconoces como un pensamiento tuyo, no te quedes a solas: llama ya al 123 en Colombia, al 112 o 024 en España, o al número de tu país.</span></p></div>`;
  ws.querySelectorAll("[data-n]").forEach(b => { b.onclick = () => { sfx("click"); state.mxNow = b.dataset.n; renderFearView(ws); ws.querySelector("#mx-nowf").scrollIntoView({ block: "center", behavior: "smooth" }); }; });
  const read = ws.querySelector(".mi-read");
  if (read) read.onclick = () => miRead([f ? f.frase : calm], read);
}

/* ---------- Los siete pasos con la voz ---------- */

const MX_WANT = ["Que haga las cosas bien", "Que no me hagan daño", "Que me respeten", "Que descanse", "Que no me falte nada", "Que no me quede atrás"];
const MX_JOB = ["Avisarme una vez, con datos y sin insultos", "Recordarme lo que me importa", "Defender mis límites y mi precio", "Hacerme una buena pregunta", "Celebrar lo que sí cumplo"];
const MX_CAM = ["Es un hecho", "Es una exageración", "Es una adivinanza", "Es una frase de otra persona"];

function mxStepBody(s, f, a) {
  if (s === "nombre") {
    if (!f) return `<p>¿Cuál se parece más a lo que te pasa?</p><div class="mi-chips">${MV.map(x => `<button type="button" data-mifear="${x.id}">${esc(x.n)}</button>`).join("")}</div>`;
    return `<p class="mi-picked">${ico(f.icon)} <b>${esc(f.n)}</b> <button type="button" class="mi-link" id="mi-change">Cambiar</button></p>
      ${miArea("story", a.story, f.hook.replace(/[«»]/g, ""), "La voz me dice…")}
      <p class="mi-dim">Con sus palabras, aunque sean feas. Si prefieres no escribir, piénsalo y sigue.</p>
      ${miScale("before", a.before, "¿Cuánto te frena ahora mismo?")}
      <p class="pl-note" id="mi-hi"${(a.before ?? 5) >= 9 ? "" : " hidden"}>${ico("warning")}<span>Es mucho para hacerlo a solas. Haz hoy solo el paso dos, el del cuerpo, y cuéntaselo a alguien. Si esa voz viene de un trauma o un abuso, o te pide hacerte daño, no sigas aquí: busca ayuda ya.</span></p>`;
  }
  if (s === "cuerpo") return `<button type="button" class="btn-primary" data-mirs="suspiro">Hazlo conmigo, con el círculo</button>
      <p>¿Dónde se siente esa frase?</p>${miChips(MI_BODY, "body", a.body)}
      <p>Afloja ese lugar con cada salida de aire. Dile a tu cuerpo: <b>«Aquí y ahora estoy a salvo».</b></p>`;
  if (s === "cuida") return `<p>Casi siempre cuida esto: ${esc(miUncap(f.care_))}</p><p>Pregúntale: <b>«¿Qué quieres para mí?»</b>. Si contesta con otro insulto, insiste: <b>«¿Y eso para qué?»</b>.</p>
      ${miChips(MX_WANT, "care", a.care)}${miArea("careTxt", a.careTxt, "que no me vuelvan a comparar con mi hermano", "O con tus palabras: quiere…")}
      <p class="mi-say">Dile: <b>«Gracias por cuidarme. La forma no me sirve. Vamos a cambiarla.»</b></p>`;
  if (s === "historia") return `<div class="mi-lie"><div><small>Lo que te dice</small><p>${esc(f.lie)}</p></div><div><small>Lo que es verdad</small><p>${esc(f.truth)}</p></div></div>
      <p>Vuelve a tu frase. ¿Qué es?</p>${miChips(MX_CAM, "cam", a.cam)}
      ${miArea("truth", a.truth, "Entregué tarde dos veces este mes. Las otras diez, a tiempo", "Escribe solo lo que grabaría una cámara")}`;
  if (s === "valor") return `${mxVs(f.vs)}<p>Mira las dos columnas. ¿En cuál estás hoy? ¿Desde dónde quieres decidir?</p>${miChips(f.vals, "val", a.val)}${miArea("valTxt", a.valTxt, "mi tranquilidad", "O con otra palabra")}
      <p class="mi-say">Pies en el piso, espalda larga. Dilo: <b id="mi-valsay">${esc(miValTxt(a))}</b></p>`;
  if (s === "trabajo") return `<p>Desde hoy trabaja para ti. ¿Cuál va a ser su cargo?</p>${miChips(MX_JOB, "job", a.job)}
      ${miArea("frase", a.frase ?? f.frase, f.frase, "¿Y cómo te va a hablar? Escribe una frase que sí te creas")}
      <p class="mi-say">Léela en voz alta, con el tono de alguien que te quiere y cree en ti.</p>`;
  return `<p>La voz cree en pruebas. Escoge una tan pequeña que casi dé risa.</p>${miChips(f.first, "step", a.step)}${miArea("stepTxt", a.stepTxt, "Mandar el mensaje que llevo aplazando", "O la tuya")}
      <p>¿Cuándo?</p>${miChips(MI_WHEN, "when", a.when)}
      <p>Cierra los ojos y mírate haciéndolo, con la parte difícil incluida. Al abrirlos, mide otra vez.</p>${miScale("after", a.after, "¿Cuánto te frena ahora?")}`;
}

/* ---------- Profesor, buscador y portada de la app ---------- */

const MX_RULE = "Este módulo enseña a dirigir la mente: convertir la voz crítica y el ego en aliados, pactar con la parte que sabotea, pasar de decidir con susto a decidir con calma, construir una identidad que vale más que el dinero y llevar ideas a la realidad con un plano y con actos. «La Matrix», «NPC», «jugador» y «los trucos» son imágenes de juego: lo que se dobla es la atención, la identidad, la percepción del tiempo, las costumbres y los acuerdos entre personas. No afirmes que el mundo sea una simulación ni que pensar atraiga dinero u objetos, y recuerda que las demás personas son reales y no se tratan como NPC. Manifestar aquí es imaginar, mirar el obstáculo, planear, actuar y medir. No prometas resultados, no diagnostiques, no digas que la mente cura enfermedades y no des asesoría financiera personalizada. Si la persona cree que el mundo no es real, oye voces que no son sus pensamientos, o habla de hacerse daño, no hagas técnicas: acompáñala en dos frases y dile que busque ahora a un profesional o a emergencias (123 en Colombia, 112 en España).";

function mxTopic(kind, id) {
  const base = { color: MX_COLOR, pillar: state.curriculum.pillars.find(p => p.id === "reprog") || null, rule: MX_RULE };
  if (kind === "fe") return fvTopic(base, id) || feTopic(base);
  if (kind === "spec" || (kind === "tool" && id === "spec")) return { ...base, key: "x:spec", title: "El método SPEC", icon: "crown", rule: `${MX_RULE}\nSPEC es de Helene Hadsell (Select, Project, Expect, Collect; en español, SPER). Que ganara todos los concursos es su testimonio y su publicidad, no un hecho comprobado. Ajuste de la app: en la P se imagina también el próximo paso.\n- ${MX_SPEC.map(s => `${s.l}, ${s.n}: ${s.r} Pasos: ${s.st.join(" ")} Evita: ${s.no}`).join("\n- ")}`, say: ["SPEC son cuatro letras: selecciona, proyecta, espera y recibe.", ...MX_SPEC.map(s => `${miDot(s.n)} ${s.r} ${s.st.join(" ")}`), "¿Qué quieres escoger tú?"] };
  if (kind === "frenos") return { ...base, key: "x:frenos", title: "Lo que frena que se vuelva real", icon: "lock", rule: `${MX_RULE}\nLISTA DE FRENOS DE LA APP:\n- ${MX_FRENOS.map(f => `${f[2]}: ${f[4]} En cambio: ${f[5]}`).join("\n- ")}\nNO FRENAN: ${MX_NOFRENA.map(([a, b]) => `${miDot(a)} ${b}`).join(" ")}`, say: ["Casi nunca falta deseo: sobra freno.", ...MX_FRENOS.map(f => `${miDot(f[2])} En cambio: ${miUncap(f[5])}`), "¿Cuál te pasa a ti?"] };
  const l = kind === "l" && mxOf(id), t = kind === "tr" && mxTrick(id);
  if (l) return { ...base, key: `x:${l.id}`, title: l.n, icon: l.icon, say: [`Esta lección se llama ${miDot(miUncap(l.n))}`, l.idea, l.ex, ...l.know, `El ejercicio: ${l.do.st.map(([a, b]) => `${miDot(a)} ${b}`).join(" ")}`, `Tu misión: ${l.mi}`, "¿Qué duda tienes?"] };
  if (t) return { ...base, key: `x:${t.code}`, title: t.n, icon: mxCat(t).icon, color: mxCat(t).color, say: [`Este truco sirve para esto: ${t.get}`, t.why, ...t.st.map(([a, b], i) => `Paso ${i + 1}. ${miDot(a)} ${b}`), `Cuidado: ${t.lim}`, "¿Con cuál paso te ayudo?"] };
  const w = kind === "tal" ? MX_TALLER.find(x => x.id === id) : kind === "esc" ? MX_ESC.find(x => x.id === id) : kind === "rt" ? MX_RETOS.find(x => x.id === id) : null;
  if (w) return { ...base, ...(w.fe ? { color: FE_COLOR, rule: FE_RULE } : {}), key: `x:${kind}:${w.id}`, title: w.n, icon: w.icon, say: [w.d, ...(kind === "tal" ? [`La consigna es: ${w.q}`, `Un ejemplo: ${w.L[0][0]} Podría quedar así: ${w.L[0][1]}`, `Para revisarla: ${w.ck.join(". ")}.`] : kind === "esc" ? [`Empieza así: ${w.L[0][0]}`, `En automático dirías: ${w.L[0][1]}`, `Como jugador: ${w.L[0][2]}`, w.L[0][3]] : w.st.map((s, i) => (w.st.length > 1 ? `Día ${i + 1}. ${s}` : s))), "¿En qué te ayudo?"] };
  if (["m", "t", "test", "res", "proc", "done"].includes(kind) && (miOf(id) || miTec(id) || kind === "proc" || kind === "done")) return null;
  return { ...base, key: "x:inicio", title: MX_NAME, icon: MX_ICON, say: ["Aquí aprendes a que tu mente trabaje para ti.", "Hay cinco partes: tu voz interna y tu ego, tu identidad de excelencia, dominar la Matrix, que es dominar lo que tu cerebro hace solo, manifestar en serio, y soltar y volver a construir: perdonar, despedirte, cambiar una creencia y escoger para dónde vas.", "También está el Modo jugador: trucos para salir del automático y doblar las reglas que sí se dejan doblar.",
    "Si no sabes por dónde empezar, haz el test que se llama ¿Desde dónde vives hoy?", "¿Qué quieres lograr?"] };
}

const MX_SEARCH = [
  { view: "mind", icon: MX_ICON, name: MX_NAME, kw: "dominar la mente matrix voz interna ego autosabotaje identidad excelencia riqueza abundancia subconsciente control mental" },
  ...MX_PARTS.map(p => ({ view: "mind", page: `p:${p.id}`, icon: p.icon, name: p.n, kw: p.d })),
  ...MV.map(f => ({ view: "mind", page: `m:${f.id}`, icon: f.icon, name: f.n, k: f.k, kw: `${f.to} ${f.hook} ${f.hide.join(" ")} ${f.m.join(" ")}` })),
  ...MX.map(l => ({ view: "mind", page: `l:${l.id}`, icon: l.icon, name: l.n, kw: `${l.idea} ${l.ex} ${l.do.t}` })),
  { view: "mind", page: "trucos", icon: TR_ICON, name: `${TR_NAME}: trucos para la simulación`, k: "trucos codigos cheats claves gta npc jugador simulacion malear doblar hackear realidad juego", kw: TR_RULES.flat().join(" ") },
  { view: "mind", page: "reto", icon: "ladder", name: "De NPC a jugador en 21 días", k: "npc jugador reto 21 dias despertar", kw: MX_21.map(x => x[1]).join(" ") },
  { view: "mind", page: "mundo", icon: "globe", name: "Manifestar en todos los idiomas", k: "manifestar materializar idiomas culturas japon china rusia ley de la atraccion sankalpa transurfing", kw: MX_WORLD.flatMap(g => g.L.map(x => `${x[0]} ${x[1]} ${x[2]} ${x[4]}`)).join(" ") },
  { view: "mind", page: "taller", icon: "notebook", name: "Taller de práctica", k: "practica practicar ejercicios situaciones ejemplos conversaciones", kw: "escribir decir comparar" },
  { view: "mind", page: "retos", icon: "flag", name: "Desafíos", k: "desafio reto challenge", kw: "un dia tres dias siete dias" },
  ...MX_TALLER.map(x => ({ view: "mind", page: `tal:${x.id}`, icon: x.icon, name: x.n, kw: `practica ${x.d} ${x.L.map(l => l[0]).join(" ")}` })),
  ...MX_ESC.map(x => ({ view: "mind", page: `esc:${x.id}`, icon: x.icon, name: x.n, kw: `practica conversacion ${x.d} ${x.L.map(l => l[0]).join(" ")}` })),
  ...MX_RETOS.map(x => ({ view: "mind", page: `rt:${x.id}`, icon: x.icon, name: x.n, kw: `desafio reto ${x.d} ${x.st.join(" ")}` })),
  { view: "mind", page: "gym", icon: "stopwatch", name: "Gimnasio de la mente", kw: "ejercicios mentales cortos atencion percepcion voz identidad cuerpo crear" },
  ...MX_GYM.flatMap(x => x.L.map((e, i) => ({ view: "mind", page: `gym:${x.id}-${i}`, icon: x.icon, name: e[0], kw: `ejercicio ${x.n} ${e[2]}` }))),
  ...TRUCOS.map(t => ({ view: "mind", page: `tr:${t.code}`, icon: mxCat(t).icon, name: `${t.code}: ${miUncap(t.n)}`, kw: `truco ${t.get} ${t.why}` })),
  ...MX_TOOLS_HOME.map(k => ({ view: "mind", page: `tool:${k}`, icon: MX_TOOLS[k].icon, name: MX_TOOLS[k].n, kw: MX_TOOLS[k].d })),
  { view: "mind", page: "fe", icon: FE_ICON, name: `${FE_NAME}: de lo invisible a lo visible`, k: "dios fe oracion orar biblia jesus espiritual mundo espiritual sombras materializar milagro peticion cristiano", kw: [...FE_IDEAS.flat(), ...FE_STORIES.flat()].join(" ") },
  { view: "mind", page: "spec", icon: "crown", name: "El método SPEC, paso a paso", k: "spec sper helene helen hellen hadsell seleccionar proyectar esperar recibir recoger concursos manifestar", kw: MX_SPEC.map(s => `${s.en} ${s.n} ${s.r} ${s.st.join(" ")}`).join(" ") },
  { view: "mind", page: "frenos", icon: "lock", name: "Lo que frena que se vuelva real", k: "frenos impide impiden bloquea bloqueos evitar errores manifestacion manifestar no llega", kw: MX_FRENOS.map(f => `${f[2]} ${f[3]} ${f[5]}`).join(" ") },
  { view: "mind", page: "fe:versos", icon: "scroll", name: "Versículos con técnica", k: "versiculos biblia dios pasajes salmos proverbios memorizar", kw: FE_VG.map(g => g[1]).join(" ") },
  ...FE_VERSES.map(v => ({ view: "mind", page: `fe:v-${v[0]}`, icon: "scroll", name: `${v[2]}: ${miUncap(v[5])}`, k: `versiculo biblia ${v[2]}`, kw: `${v[3]} ${v[4]}` })),
  { view: "mind", page: "libros", icon: "scroll", name: "Textos que hablan de la mente", kw: MX_BOOKS.map(b => `${b.n} ${b.who}`).join(" ") }
];
function miEntries() { return [...MI_SEARCH, ...MX_SEARCH]; }
function miEntryOf(v) { return v.view === "mind" ? MX_NAME : MI_NAME; }

function mxHomeTile() {
  const [n, t] = mxDone();
  return `<button class="play-tile big" style="--tc:${MX_COLOR}" data-go="mind">
        ${n ? `<span class="t-badge">${n}/${t} lecciones</span>` : ""}
        <span class="t-ico">${ico(MX_ICON)}</span>
        <span><span class="t-name">${MX_NAME}</span><br><span class="t-sub">Tu voz y tu ego de aliados, identidad de excelencia, la Matrix, manifestar, soltar y Modo jugador</span></span>
      </button>`;
}

/* ---------- Barra de módulos y mundos de la Base ----------
   Los módulos que no son pilares del plan de estudios también salen en la barra lateral, con sus páginas adentro. */

function sdGroups() {
  const V = (v, page) => (state.activeView === v ? (state.miPage || "") === page : false), P = state.progress;
  const it = (view, page, icon, n, kw = "", tag = "") => ({ view, page, icon, n, kw, tag, on: V(view, page) });
  const part = (p) => { const [a, b] = mxDone(p.id), L = MX.filter(l => l.part === p.id); return [{ ...it("mind", `p:${p.id}`, p.icon, p.n, p.d, `${a}/${b}`), head: p.id }, ...L.map(l => it("mind", `l:${l.id}`, l.icon, l.n, l.idea, P.mente?.les?.[l.id]?.ok ? "✓" : "")).concat(p.id === "manifestar" ? ["spec", "frenos"].map(k => it("mind", k, ...MX_PAGES[k])) : []).map(x => ({ ...x, sub: p.id }))]; };
  const [a, b] = mxDone(), used = TRUCOS.filter(t => P.mente?.tr?.[t.code]?.n).length, fears = miFears(), seen = fears.filter(f => P.miedo?.tests?.[f.id]?.last || Object.keys(P.miedo?.steps?.[f.id] || {}).length).length;
  return [
    { id: "x:repos", n: "Tus repositorios", icon: RQ_ICON, color: RQ_COLOR, view: "brains", page: "", tag: "", meta: "Preguntas solo a tus apuntes", pct: 0, L: [it("brains", "", "question", "Hacer una pregunta", "repositorios cerebros apuntes preguntar"), it("brains", "temas", "scroll", "Ver todos los temas", "repositorios cerebros leer paginas lista")] },
    { id: "x:mente", n: MX_NAME, icon: MX_ICON, color: MX_COLOR, view: "mind", page: "", tag: `${a}/${b}`, meta: `${b} lecciones · ${miN(true)} técnicas`, pct: Math.round(a / b * 100), L: [...MX_PARTS.flatMap(part), { label: "Taller de práctica", icon: "notebook", head: "taller" }, { ...it("mind", "taller", "notebook", "Ver todo el taller", "practica ejercicios"), sub: "taller" }, ...MX_ESC.map(x => ({ ...it("mind", `esc:${x.id}`, x.icon, x.n, "conversacion practica", P.mente?.esc?.[x.id]?.n ? "✓" : ""), sub: "taller" })), ...tlPub(MX_TALLER).map(x => ({ ...it("mind", `tal:${x.id}`, x.icon, x.n, `practica ${x.d}`, P.mente?.tal?.[x.id]?.n ? "✓" : ""), sub: "taller" })), { label: "Desafíos", icon: "flag", head: "retos" }, { ...it("mind", "retos", "flag", "Ver todos los desafíos", "reto"), sub: "retos" }, ...tlPub(MX_RETOS).map(x => ({ ...it("mind", `rt:${x.id}`, x.icon, x.n, `desafio reto ${x.d}`, P.mente?.rts?.[x.id]?.win?.length ? "✓" : ""), sub: "retos" })), it("mind", "gym", "stopwatch", "Gimnasio de la mente", "ejercicios"), it("mind", "reto", "ladder", "De NPC a jugador en 21 días", "reto"), it("mind", "mundo", "globe", "Manifestar en todos los idiomas", "materializar culturas"), it("mind", "tecs", "books", "Técnicas paso a paso", "ejercicios"), it("mind", "libros", "scroll", "Textos que hablan de la mente")] },
    { id: "x:trucos", n: `${TR_NAME} (trucos)`, icon: TR_ICON, color: TR_COLOR, view: "mind", page: "trucos", tag: `${used}/${TRUCOS.length}`, meta: `${TRUCOS.length} códigos · ${mxRank().now[1]}`, pct: Math.round(used / TRUCOS.length * 100), L: TR_CATS.flatMap(c => [{ label: c.n, icon: c.icon, head: c.id }, ...TRUCOS.filter(t => t.c === c.id).map(t => ({ ...it("mind", `tr:${t.code}`, c.icon, t.n, `${t.code} ${t.get}`, P.mente?.tr?.[t.code]?.n ? "✓" : ""), sub: c.id }))]) },
    { id: "x:miedo", n: MI_NAME, icon: MI_ICON, color: MI_COLOR, view: "fear", page: "", tag: `${seen}/${fears.length}`, meta: `${fears.length} miedos · ${miN(false)} técnicas`, pct: Math.round(seen / fears.length * 100), L: [...fears.map(f => it("fear", `m:${f.id}`, f.icon, f.n, `${f.k} ${f.to}`)), it("fear", "tecs", "books", "Técnicas paso a paso", "ejercicios")] },
    { id: "x:dios", n: `${FE_NAME} (fe, opcional)`, icon: FE_ICON, color: FE_COLOR, view: "mind", page: "fe", tag: "", meta: "De lo invisible a lo visible", pct: 0, L: [it("mind", "fe", FE_ICON, "De lo invisible a lo visible", "dios fe biblia orar espiritual"), it("mind", "fe:pedir", "notebook", "Pedir paso a paso", "oracion peticion"), it("mind", "fe:versos", "scroll", "Versículos con técnica", "biblia salmos pasajes"), ...[...MX_TALLER.map(x => ["tal", x]), ...MX_RETOS.map(x => ["rt", x])].filter(([, x]) => x.fe).map(([k, x]) => it("mind", `${k}:${x.id}`, x.icon, x.n, `fe dios ${x.d}`))] }
  ];
}
function miN(z) { const G = MT_GROUPS.filter(g => miOpen(g) && (z ? g.zone || g.id === "cuerpo" : !g.zone)).map(g => g.id); return MT.filter(t => miOpen(t) && G.includes(t.g)).length; }
function sdOpen(x, id) { sfx("click"); state.sdPart = null; go(x.view, { miPage: x.page, expandedPillar: id }); }

/* Dibuja los grupos en la barra. Con texto en el filtro, solo lo que coincide. */
function sdRender(nav, q) {
  const hit = (s) => srchNorm(q).split(/\s+/).filter(Boolean).every(t => srchNorm(s).includes(t));
  for (const g of sdGroups()) {
    const cur = g.L.find(x => x.on), part = state.sdPart ?? (cur?.sub || cur?.head || ""), L = q ? g.L.filter(x => !x.label && hit(`${x.n} ${x.kw}`)) : g.L.filter(x => !x.sub || x.sub === part);
    if (q && !L.length && !hit(g.n)) continue;
    const open = Boolean(q) || state.expandedPillar === g.id, el = document.createElement("div");
    el.className = "pillar-group";
    el.style.cssText = pc(g.color);
    el.innerHTML = `<button class="pillar-header" aria-expanded="${open}"><span class="pillar-emoji">${ico(g.icon)}</span><span class="pillar-name">${esc(g.n)}</span><span class="pillar-count">${g.tag} ${open ? "▾" : "▸"}</span></button>${open ? `<div class="pillar-modules">${L.map((x, i) => `<button class="module-btn${x.on ? " active" : ""}${x.head && !q ? " sd-head" : ""}${x.sub && !q ? " sd-sub" : ""}" data-i="${i}"${x.head && !q ? ` aria-expanded="${x.head === part}"` : ""}><span><span class="mod-ico">${ico(x.icon)}</span>${esc(x.label || x.n)}</span><em>${x.tag || ""}${x.head && !q ? (x.head === part ? " ▾" : " ▸") : ""}</em></button>`).join("")}</div>` : ""}`;
    el.firstElementChild.onclick = () => {
      if (state.activeView === g.view && (state.miPage || "") === g.page && state.expandedPillar === g.id) { state.expandedPillar = null; renderSidebar(); return; }
      sdOpen(g, g.id);
    };
    el.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
      const x = L[b.dataset.i], fold = x.head && x.head === part;
      if (x.label || (fold && x.on)) { sfx("click"); state.sdPart = fold ? "" : x.head; renderSidebar(); return; }
      sdOpen(x, g.id);
    }; });
    nav.appendChild(el);
  }
}

/* Los mismos grupos, como mundos en la Base. */
function sdWorlds() {
  return sdGroups().map(g => `<button class="world-card" style="${pc(g.color)}" data-sd="${g.id}"><div><div class="w-roman">Módulo</div><div class="w-name"><span class="w-ico">${ico(g.icon)}</span> ${esc(g.n)}</div><div class="w-meta">${esc(g.meta)}</div></div>${g.id === "x:dios" ? "" : `<div class="ring" style="--p:${g.pct}"><span class="ring-num">${g.pct}%</span></div>`}</button>`).join("");
}
