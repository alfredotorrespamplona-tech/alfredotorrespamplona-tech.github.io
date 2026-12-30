/* ---------- Transmutar el miedo ----------
   Módulo aparte, sin retos ni juegos: entender cada miedo, medirlo, transformarlo paso a paso y llevarlo a la vida.
   Datos en miedo-datos.js (miedos, rutas, test) y miedo-tecnicas.js (técnicas). Lo que escribe la persona se guarda
   en progress.miedo, en su dispositivo. Pantallas (state.miPage): "" portada, m:<miedo>, t:<técnica>, tecs,
   test:<mapa|estilo|alimento|miedo>, res:<test>, proc, done:<n>, now, hist. */

const MI_NAME = "Transmutar el miedo", MI_ICON = "im_transform", MI_COLOR = "#ff9a4d";

function miData() {
  const p = state.progress;
  if (!p.miedo || typeof p.miedo !== "object") p.miedo = {};
  const d = p.miedo;
  for (const k of ["tests", "steps", "parked"]) if (!d[k] || typeof d[k] !== "object") d[k] = {};
  if (!Array.isArray(d.log)) d.log = [];
  return d;
}

function miOf(id) { return MD.find(x => x.id === id) || MV.find(x => x.id === id) || null; }
/* Este código sirve a dos módulos: el del miedo (vista «fear») y el de la mente (vista «mind», en mente.js). */
function miMind() { return state.activeView === "mind"; }
function miZone(f) { return f ? !!f.zone : miMind(); }
function miSame(f) { return !!f.zone === miMind(); }
function miHomeName() { return miMind() ? MX_NAME : MI_NAME; }
function miHue() { return miMind() ? MX_COLOR : MI_COLOR; }
function miSteps(z) { return z ? MV_STEPS : MD_STEPS; }
function miTec(id) { return MT.find(x => x.id === id) || null; }
function miOpen(x) { return !x.adult || rsAdult(); }
function miFears() { return MD.filter(miOpen); }
/* La vista que le toca a cada página: cada camino y cada test vive en su módulo. */
function miView(page) {
  const [k, id] = page.split(":"), d = miData();
  if (["tal", "esc", "rt", "l", "taller", "retos", "spec", "frenos"].includes(k)) return "mind";
  const f = ["m", "test", "res"].includes(k) ? miOf(id) || [MV_CHAR, MV_WORTH, MV_PILOT, TR_TEST].find(x => x.id === id) : k === "proc" ? miOf(d.draft?.f) : k === "done" ? miOf(d.log[Number(id)]?.f) : null;
  if (f) return f.zone ? "mind" : "fear";
  return id === "mapavoz" || miMind() ? "mind" : "fear";
}
function miGo(page = "") { sfx("click"); go(miView(page), { miPage: page }); }
function miDate(d) { return new Date(`${d}T12:00`).toLocaleDateString("es", { day: "numeric", month: "short" }); }
function miUncap(s) { return s ? s[0].toLowerCase() + s.slice(1) : ""; }
function miDot(s) { const t = String(s || "").trim(); return !t || /[.!?…»]$/.test(t) ? t : `${t}.`; }

/* ---------- Leer en voz alta, frase por frase ---------- */

const MIV = { tok: 0, btn: null };

function miHush() {
  MIV.tok += 1;
  if (MIV.btn) { MIV.btn.classList.remove("on"); MIV.btn.lastElementChild.textContent = MIV.btn.dataset.label; MIV.btn = null; }
  prHush();
}

function miRead(list, btn) {
  if (MIV.btn === btn) { miHush(); return; }
  miHush();
  const parts = list.filter(Boolean).flatMap(x => pfSentences(String(x).replace(/___/g, "…"))), tok = MIV.tok;
  MIV.btn = btn;
  btn.dataset.label = btn.lastElementChild.textContent;
  btn.classList.add("on");
  btn.lastElementChild.textContent = "Parar";
  const next = (i) => {
    if (tok !== MIV.tok) return;
    if (i >= parts.length || !btn.isConnected) { miHush(); return; }
    prSpeak(parts[i], { rate: 0.95, onend: () => { if (tok === MIV.tok) setTimeout(() => next(i + 1), 180); } });
  };
  next(0);
}

function miReadBtn(label = "Escuchar") { return window.speechSynthesis ? `<button type="button" class="btn-secondary mi-read">${ico("sound")}<span>${label}</span></button>` : ""; }

/* ---------- Entrada ---------- */

function renderFearView(ws) {
  miHush();
  const [kind, id] = (state.miPage || "").split(":"), f = miOf(id);
  const gated = ["m", "test", "res"].includes(kind) ? f : kind === "t" ? miTec(id) : null;
  if (gated && !miOpen(gated)) { miGate(ws, gated.n); return; }
  const page = miMind() && mxPage(ws, kind, id) || (kind === "m" && f ? () => miFear(ws, f)
    : kind === "t" && miTec(id) ? () => miTecPage(ws, miTec(id))
    : kind === "tecs" ? () => miTecs(ws)
    : kind === "test" && miTest(id) ? () => miQuestion(ws, miTest(id))
    : kind === "res" && miTest(id) && miData().tests[id]?.last ? () => miResult(ws, miTest(id))
    : kind === "proc" && miData().draft ? () => miProc(ws)
    : kind === "done" && miOf(miData().log[Number(id)]?.f) ? () => miDone(ws, Number(id))
    : kind === "now" ? () => miNow(ws)
    : kind === "hist" ? () => miHist(ws)
    : miMind() ? () => mxHome(ws) : () => miHome(ws));
  page();
  ws.querySelectorAll("[data-mi]").forEach(b => { b.onclick = () => miGo(b.dataset.mi); });
  ws.querySelectorAll("[data-mod]").forEach(b => { b.onclick = () => { const x = findModule(b.dataset.mod); if (!x) return; sfx("click"); go("module", { activeModuleId: x.mod.id, expandedPillar: x.pillar.id }); }; });
  ws.querySelectorAll("[data-mirs]").forEach(b => { b.onclick = () => { sfx("click"); miHush(); rsOpen(b.dataset.mirs); }; });
  ws.querySelectorAll("[data-miprof]").forEach(b => { b.onclick = () => { sfx("click"); miHush(); pfOpen(); }; });
  ws.querySelectorAll("[data-miproc]").forEach(b => { b.onclick = () => miStart(b.dataset.miproc); });
}

function miGate(ws, name) {
  ws.innerHTML = `<div class="mi">${miBack("", "Todos los miedos")}
    <section class="card mi-gate"><h3>${ico("lock")} ${esc(name)}</h3><p>Esta parte habla de sexualidad con respeto y sin imágenes. Es para mayores de 18 años.</p>
    <div class="row-actions"><button type="button" class="btn-primary" id="mi-adult">Tengo 18 o más</button></div></section></div>`;
  ws.querySelector("#mi-adult").onclick = () => { state.progress.adult = today(); persistProgress(); sfx("ok"); renderWorkspace(); pfSync(); };
  ws.querySelector("[data-mi]").onclick = () => miGo("");
}

function miBack(page, label) { return `<button type="button" class="btn-secondary btn-sm mi-back" data-mi="${page}">◀ ${esc(label)}</button>`; }

function miSafe() {
  return `<p class="pl-note mi-safe">${ico("warning")}<span>Esto acompaña, no reemplaza a un profesional. Si hay abuso, violencia, crisis de pánico o llevas más de dos semanas muy mal, pide ayuda. Si piensas en hacerte daño, llama ya: 123 en Colombia, 112 o 024 en España, o el número de emergencias de tu país.</span></p>`;
}

/* ---------- Portada ---------- */

function miTile(f) {
  const last = miData().tests[f.id]?.last, n = last?.total ?? miData().tests[f.zone ? "mapavoz" : "mapa"]?.last?.p?.[f.id], lock = !miOpen(f);
  return `<button type="button" class="mi-tile" style="${pc(f.color)}" data-mi="m:${f.id}">
    <span class="mi-tico">${ico(lock ? "lock" : f.icon)}</span>
    <span class="mi-ttxt"><b>${esc(f.n)}</b><span><i aria-hidden="true">→</i> ${esc(f.to)}</span></span>
    ${lock ? `<em>18+</em>` : n != null ? `<em title="Tu último resultado, de 0 a 100">${n}</em>` : ""}
  </button>`;
}

function miRow(page, icon, name, sub) {
  return `<button type="button" class="mi-row" data-mi="${page}"><span>${ico(icon)}</span><span><b>${esc(name)}</b><span>${esc(sub)}</span></span></button>`;
}
function miTecRow(t) { return miRow(`t:${t.id}`, t.icon, t.n, t.w); }

function miTop(list, sub) {
  return `<div class="mi-top">${list.map(([id, v]) => { const f = miOf(id); return `<button type="button" style="${pc(f.color)}" data-mi="m:${id}"><span class="mi-num">${v}<small>/100</small></span><b>${esc(f.n)}</b><span>${esc(sub(f, v))}</span></button>`; }).join("")}</div>`;
}

function miHome(ws) {
  const d = miData(), map = d.tests.mapa?.last, run = d.tests.mapa?.run, draft = d.draft?.f && miSame(miOf(d.draft.f)) ? d.draft : null;
  const pending = d.log.map((x, i) => ({ x, i })).filter(o => !o.x.lived && miOf(o.x.f) && miSame(miOf(o.x.f))).slice(-1)[0];
  ws.innerHTML = `
    <div class="mi">
      <header class="mi-hero">
        <div>
          <h2>${MI_NAME}</h2>
          <p>El miedo es energía que aprendió a cuidarte de una sola manera: frenándote. Aquí no lo vas a matar ni a esconder. Vas a escucharlo, quitarle la mentira y darle otro trabajo.</p>
          <div class="row-actions">
            ${draft ? `<button type="button" class="btn-primary" data-mi="proc">Seguir mi transmutación</button>` : `<button type="button" class="btn-primary" data-mi="test:mapa">${run?.a?.length ? "Seguir el mapa de mis miedos" : map ? "Repetir el mapa de mis miedos" : "Descubrir mis miedos"}</button>`}
            <button type="button" class="btn-secondary" data-mi="now">Tengo miedo ahora</button>
          </div>
        </div>
        <div class="mi-hero-i">${ico(MI_ICON)}</div>
      </header>

      ${pending ? `<section class="mi-open" style="${pc(miOf(pending.x.f).color)}"><div><b>Tu paso pendiente</b><p>${esc(pending.x.step)}</p></div><button type="button" class="btn-secondary" data-mi="done:${pending.i}">Ya lo hice</button></section>` : ""}

      ${map ? `<section><h3 class="mi-h">Lo que más pesa hoy</h3>${miTop(miRank(map.p).slice(0, 3), (f, v) => miBand(v))}<button type="button" class="mi-link" data-mi="res:mapa">Ver el mapa completo</button></section>` : ""}

      <section><h3 class="mi-h">Elige el miedo que quieres transformar</h3>
        <div class="mi-grid">${MD.filter(f => f.top).map(miTile).join("")}</div>
        <h4 class="mi-h4">Otros miedos que también mandan sin que lo notes</h4>
        <div class="mi-grid">${MD.filter(f => !f.top).map(miTile).join("")}</div>
      </section>

      <section class="mi-seven"><h3 class="mi-h">Los siete pasos de la transmutación</h3>
        <p class="mi-p">Sirven para cualquier miedo. Son unos quince minutos en un lugar tranquilo. Puedes parar y seguir después.</p>
        <ol>${MD_STEPS.map(s => `<li><b>${esc(s.n)}</b><span>${esc(s.p)}</span></li>`).join("")}</ol>
        <div class="row-actions"><button type="button" class="btn-primary" data-miproc="">${draft ? "Empezar una nueva" : "Hacer mi transmutación"}</button></div>
      </section>

      <section><h3 class="mi-h">Conócete un poco más</h3>
        <div class="mi-two">${[MD_STYLE, MD_FUEL].map(t => miRow(`${d.tests[t.id]?.last ? "res" : "test"}:${t.id}`, t.icon, t.n, t.sub)).join("")}</div>
      </section>

      <section><h3 class="mi-h">Tu caja de herramientas</h3>
        <div class="mi-two">
          ${miRow("tecs", "books", `${miTecList().length} técnicas, paso a paso`, "Para el cuerpo, la mente, la raíz, los demás y la vida diaria.")}
          ${miRow("hist", "notebook", "Mis transmutaciones", miLogN() ? `${miLogN()} ${miLogN() === 1 ? "guardada" : "guardadas"}. Mira cuánto has cambiado.` : "Aquí se guardan tu antes y tu después.")}
        </div>
      </section>
      ${miSafe()}
    </div>`;
}

/* ---------- Un miedo ---------- */

/* El paso de la ruta que mejor ataca el sitio donde más vive este miedo. */
function miBest(f, p) {
  const place = MD_PLACES.map(x => [x, p?.[x.id] ?? 0]).sort((a, b) => b[1] - a[1])[0][0];
  const i = f.route.map(r => miTec(r[0])).findIndex(t => t.p ? t.p === place.id : place.g.includes(t.g));
  return { place, i, tec: i >= 0 ? f.route[i][0] : place.tec };
}

function miFear(ws, f) {
  const d = miData(), last = d.tests[f.id]?.last, best = last && miBest(f, last.p), done = d.steps[f.id] || {};
  const n = f.route.filter(r => done[r[0]]).length, lib = libOf(`mf_${f.id}`);
  ws.innerHTML = `
    <div class="mi" style="${pc(f.color)}">
      ${miBack(f.zone ? `p:${mxPartOf(f.id).id}` : "", f.zone ? mxPartOf(f.id).n : "Todos los miedos")}
      <header class="mi-from">
        <div class="mi-fico">${ico(f.icon)}</div>
        <h2><span>${esc(f.n)}</span><i aria-hidden="true"></i><strong><small>se transforma en</small>${esc(f.to)}</strong></h2>
        <p class="mi-hook">${esc(f.hook)}</p>
        <div class="row-actions">
          <button type="button" class="btn-primary" data-miproc="${f.id}">${f.zone ? "Transformarlo ahora" : "Transmutarlo ahora"}</button>
          <button type="button" class="btn-secondary" data-mi="${last ? "res" : "test"}:${f.id}">${last ? "Ver mi resultado" : "Hacer el test"}</button>
          ${miReadBtn()}
        </div>
      </header>

      ${lib ? libHtml(lib) : `<section class="mi-cols">
        <div><h3>Qué intenta cuidar</h3><p>${esc(f.care_)}</p></div>
        <div><h3>De dónde suele venir</h3><p>${esc(f.root)}</p></div>
      </section>`}

      <section class="mi-cols">
        <div><h3>El círculo que lo mantiene vivo</h3><ol class="mi-loop">${f.loop.map(x => `<li>${esc(x)}</li>`).join("")}</ol><p class="mi-dim">Y vuelve a empezar. Basta con cambiar un solo eslabón para romperlo.</p></div>
        <div><h3>Cómo se disfraza</h3><ul class="mi-list">${f.hide.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      </section>

      ${f.vs ? mxVs(f.vs) : ""}

      <section class="mi-lie"><div><small>Lo que te dice</small><p>${esc(f.lie)}</p></div><div><small>Lo que es verdad</small><p>${esc(f.truth)}</p></div></section>

      <section><h3 class="mi-h">${f.zone ? "El camino" : "La transmutación"}, paso a paso</h3>
        <p class="mi-p">Un paso a la vez, en orden. Quédate en cada uno los días que haga falta.${n ? ` Llevas ${n} de ${f.route.length}.` : ""}</p>
        ${best ? `<p class="mi-best">${ico("compass")}<span>Según tu test, ${f.zone ? "esto" : "este miedo"} vive sobre todo <b>${esc(miUncap(best.place.n))}</b>. ${best.i >= 0 ? `Pon más atención en el paso ${best.i + 1}.` : `Empieza por <button type="button" class="mi-link" data-mi="t:${best.tec}">${esc(miTec(best.tec).n)}</button> y luego sigue la ruta.`}</span></p>` : ""}
        <ol class="mi-route">${f.route.map((r, i) => miRouteHtml(r, i, done, best?.i === i)).join("")}</ol>
      </section>

      <section class="mi-force"><small>Tu frase</small><blockquote>${esc(f.frase)}</blockquote></section>
      ${mdPracHtml(f)}

      <section class="mi-cols">
        <div><h3>Señales de que está cambiando</h3><ul class="mi-list mi-ok">${f.signs.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div><h3>Si vuelve</h3><p>${esc(f.back)}</p></div>
      </section>
      <section class="card mi-prof"><div>${pfImg("happy")}</div><div><h3>¿Quieres hablar de tu caso?</h3><p>Cuéntaselo a tu profesor. Ya sabe qué ${f.zone ? "camino" : "miedo"} estás mirando.</p><button type="button" class="btn-secondary" data-miprof>Hablar con el profesor</button></div></section>
      <p class="pl-note mi-safe">${ico("warning")}<span><b>Cuándo pedir ayuda.</b> ${esc(f.help)}</span></p>
    </div>`;
  const read = ws.querySelector(".mi-read");
  if (read) read.onclick = () => miRead([`${f.n}. Se transforma en ${f.to}.`, f.hook, ...(lib ? libSpeech(lib) : ["¿Qué intenta cuidar?", f.care_, "¿De dónde suele venir?", f.root]), "El círculo que lo mantiene vivo.", ...f.loop.map(miDot), ...(MD_EJ[f.id] ? ["Así se ve en la vida.", ...MD_EJ[f.id].map(([a, b]) => `${miDot(a)} ${b}`)] : []), f.zone ? "Lo que te dice:" : "Lo que te dice el miedo:", f.lie, "Lo que es verdad:", f.truth, f.zone ? "El camino, paso a paso." : "La transmutación, paso a paso.", ...f.route.flatMap((r, i) => [`Paso ${i + 1}. ${r[1]}.`, r[2]]), "Tu frase.", f.frase, "Si vuelve.", f.back], read);
  mdPracBind(ws, f);
  ws.querySelectorAll("[data-mistep]").forEach(b => { b.onclick = () => {
    const S = miData().steps, rec = S[f.id] || (S[f.id] = {}), k = b.dataset.mistep, on = !rec[k];
    if (on) rec[k] = today(); else delete rec[k];
    b.setAttribute("aria-pressed", on);
    b.classList.toggle("on", on);
    b.lastElementChild.textContent = on ? "Ya lo viví" : "Marcar como vivido";
    b.closest("li").classList.toggle("done", on);
    sfx(on ? "ok" : "click");
    saveSoon();
  }; });
}

function miRouteHtml(r, i, done, hot) {
  const t = miTec(r[0]), on = !!done[r[0]];
  return `<li class="${on ? "done" : ""}${hot ? " hot" : ""}">
    <span class="mi-n">${i + 1}</span>
    <div>
      <h4>${esc(r[1])}</h4>
      <p>${esc(r[2])}</p>
      <details><summary>${ico(t.icon)}<span><b>${esc(t.n)}</b><small>La técnica, paso a paso</small></span></summary>
        ${miStepsHtml(t)}
        <blockquote>${esc(t.say)}</blockquote>
        <div class="row-actions">${t.rs ? `<button type="button" class="btn-secondary btn-sm" data-mirs="${t.rs}">Hacerlo con el círculo</button>` : ""}<button type="button" class="btn-secondary btn-sm" data-mi="t:${t.id}">Ver la ficha completa</button></div>
      </details>
      <button type="button" class="mi-tick${on ? " on" : ""}" data-mistep="${t.id}" aria-pressed="${on}"><i aria-hidden="true"></i><span>${on ? "Ya lo viví" : "Marcar como vivido"}</span></button>
    </div></li>`;
}

function miStepsHtml(t) { return `<ol class="mi-steps">${t.st.map(([a, b]) => `<li><b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ""}</li>`).join("")}</ol>`; }

/* ---------- Técnicas ---------- */

/* Cada módulo enseña sus grupos de técnicas; las del cuerpo sirven en los dos. */
function miGroups() { return MT_GROUPS.filter(g => miOpen(g) && (miMind() ? g.zone || g.id === "cuerpo" : !g.zone)); }
function miTecList() { const G = miGroups().map(g => g.id); return MT.filter(t => miOpen(t) && G.includes(t.g)); }
function miLogN() { return miData().log.filter(x => miOf(x.f) && miSame(miOf(x.f))).length; }

function miTecs(ws) {
  ws.innerHTML = `<div class="mi">${miBack("", miHomeName())}
    <header class="pl-head"><h2>Técnicas, paso a paso</h2><p>${miMind() ? "Salen de tus cerebros, de textos clásicos y de estudios. Cada una dice cuánto respaldo tiene." : "Salen de tus cerebros de persuasión e hipnosis, del segundo y del tercero. Cada una dice cuánto respaldo tiene."}</p></header>
    ${miGroups().map(g => `<section><h3 class="mi-h">${esc(g.n)}</h3><p class="mi-p">${esc(g.d)}</p>
      <div class="mi-two">${MT.filter(t => t.g === g.id).map(miTecRow).join("")}</div></section>`).join("")}
  </div>`;
}

function miTecPage(ws, t) {
  const lib = libOf(`mt_${t.id}`), fears = [...miFears(), ...MV].filter(f => f.route.some(r => r[0] === t.id)), mods = t.mod.map(findModule).filter(x => x && !pillarLocked(x.pillar));
  ws.innerHTML = `<div class="mi">${miBack("tecs", "Todas las técnicas")}
    <header class="mi-tech"><div class="mi-fico">${ico(t.icon)}</div><div><h2>${esc(t.n)}</h2><p>${esc(t.w)}</p></div></header>
    <div class="row-actions">${t.rs ? `<button type="button" class="btn-primary" data-mirs="${t.rs}">Hacerlo con el círculo</button>` : ""}${miReadBtn()}</div>
    ${lib ? `${libHtml(lib)}<p class="mi-ev mi-${t.ev}"><i aria-hidden="true"></i>${MT_EV[t.ev]} · ${t.mins > 1 ? `unos ${t.mins} minutos` : "un minuto"}</p>` : `<section class="mi-cols"><div><h3>Por qué funciona</h3><p>${esc(t.why)}</p></div><div><h3>Cuándo usarla</h3><p>${esc(t.when)}</p><p class="mi-ev mi-${t.ev}"><i aria-hidden="true"></i>${MT_EV[t.ev]} · ${t.mins > 1 ? `unos ${t.mins} minutos` : "un minuto"}</p></div></section>`}
    <section><h3 class="mi-h">Paso a paso</h3><div class="card">${miStepsHtml(t)}</div></section>
    <section class="mi-force"><small>Para decirte</small><blockquote>${esc(t.say)}</blockquote></section>
    <section class="mi-cols"><div><h3>Así se ve en la vida</h3><p>${esc(t.ex)}</p>${MT_EJ[t.id] ? `<p>${esc(MT_EJ[t.id])}</p>` : ""}</div><div><h3>Cuidado</h3><p>${esc(t.no)}</p></div></section>
    ${fears.length ? `<section><h3 class="mi-h">Ayuda a transformar</h3><div class="mi-grid">${fears.map(miTile).join("")}</div></section>` : ""}
    <section class="mi-foot">${mods.length ? `<p>Para profundizar: ${mods.map(x => `<button type="button" class="mi-link" data-mod="${x.mod.id}">${esc(prName(x.mod))}</button>`).join(" ")}</p>` : ""}<p class="mi-dim">De dónde sale: ${esc(t.src.join(" · "))}</p></section>
  </div>`;
  const read = ws.querySelector(".mi-read");
  if (read) read.onclick = () => miRead([`${miDot(t.n)} ${t.w}`, ...(lib ? libSpeech(lib) : [t.why, t.when]), "Paso a paso.", ...t.st.map(([a, b], i) => `Paso ${i + 1}. ${miDot(a)} ${b}`), "Para decirte:", t.say, "Así se ve en la vida.", t.ex, MT_EJ[t.id], "Cuidado.", t.no], read);
}

/* ---------- Test ---------- */

/* Devuelve el test listo para usar: {id, n, sub, items: [[dimensión, frase]], dims: [[id, nombre]]}. */
function miTest(id) {
  if (id === "mapa") {
    const L = miFears();
    return { id, n: "El mapa de tus miedos", sub: "Contesta como eres, no como te gustaría ser. No hay respuestas malas.", items: [0, 1].flatMap(k => L.map(f => [f.id, f.m[k]])), dims: L.map(f => [f.id, f.n]) };
  }
  if (id === "mapavoz") return { id, n: "¿Desde dónde vives hoy?", sub: "Piensa en el último mes. Contesta como eres, no como te gustaría ser.", items: [0, 1].flatMap(k => MV.map(f => [f.id, f.m[k]])), dims: MV.map(f => [f.id, f.n]) };
  const g = [MD_STYLE, MD_FUEL, MV_CHAR, MV_WORTH, MV_PILOT, TR_TEST].find(x => x.id === id);
  if (g) return { ...g, full: g, sub: g.zone ? `${g.sub} Contesta lo que haces casi siempre.` : "Contesta lo que haces casi siempre, no lo que te gustaría hacer.", dims: g.dims.map(x => [x.id, x.n]) };
  const f = miOf(id);
  return f && { id, n: f.n, sub: "Piensa en las últimas semanas. Contesta lo primero que sientas.", items: f.items.map((x, i) => [MD_PLACES[i >> 1].id, x]), dims: MD_PLACES.map(x => [x.id, x.n]), fear: f };
}

function miRank(p) { return Object.entries(p).filter(([id]) => miOf(id) && miOpen(miOf(id))).sort((a, b) => b[1] - a[1]); }
function miBand(v) { return v >= 75 ? "Te frena mucho" : v >= 50 ? "Te frena bastante" : v >= 25 ? "Aparece a veces" : "Casi no te frena"; }

function miScore(t, a) {
  const pct = (v) => Math.round(v.reduce((s, x) => s + x, 0) / (v.length * 4) * 100), p = {};
  for (const [id] of t.dims) p[id] = pct(a.filter((_, i) => t.items[i][0] === id));
  return { d: today(), p, total: pct(a) };
}

function miQuestion(ws, t) {
  const all = miData().tests, rec = all[t.id] || (all[t.id] = {});
  // Si cambió el número de frases (al abrir lo de adultos, por ejemplo), un test a medias empieza de nuevo.
  if (!rec.run || rec.run.n !== t.items.length) rec.run = { n: t.items.length, a: [] };
  const a = rec.run.a, i = a.length;
  ws.innerHTML = `<div class="mi mi-quiz" style="${pc(t.fear?.color || miHue())}">
    <div class="mi-qtop"><button type="button" class="btn-secondary btn-sm" data-mi="${t.fear ? `m:${t.fear.id}` : ""}">Salir</button><div class="mi-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${t.items.length}" aria-valuenow="${i}" aria-label="Frases contestadas"><i style="width:${Math.round(i / t.items.length * 100)}%"></i></div><span>${i + 1} de ${t.items.length}</span></div>
    ${i ? "" : `<header class="pl-head"><h2>${esc(t.n)}</h2><p>${esc(t.sub)}</p></header>`}
    <section class="card mi-q"><h3 tabindex="-1">${esc(t.items[i][1])}</h3>
      <div class="mi-opts">${TS_SCALE.map((x, k) => `<button type="button" data-v="${k}"><span class="mi-dots" aria-hidden="true">${[0, 1, 2, 3].map(z => `<b class="${z < k ? "on" : ""}"></b>`).join("")}</span>${x}</button>`).join("")}</div></section>
    ${i ? `<button type="button" class="mi-link" id="mi-prev">Cambiar la anterior</button>` : ""}
  </div>`;
  const paint = () => { renderFearView(ws); ws.querySelector(".mi-q h3")?.focus({ preventScroll: true }); };
  ws.querySelectorAll("[data-v]").forEach(b => { b.onclick = () => {
    a.push(Number(b.dataset.v));
    if (a.length < t.items.length) { sfx("click"); saveSoon(); paint(); return; }
    if (rec.last) rec.prev = rec.last;
    rec.last = miScore(t, a);
    delete rec.run;
    persistProgress();
    sfx("success");
    go(miView(`res:${t.id}`), { miPage: `res:${t.id}` });
  }; });
  const prev = ws.querySelector("#mi-prev");
  if (prev) prev.onclick = () => { sfx("click"); a.pop(); saveSoon(); paint(); };
}

/* Filas: [nombre, valor, id, color]. prev = resultado anterior, para la marca blanca. */
function miBars(rows, prev) {
  return `<div class="mi-bars">${rows.map(([name, v, id, color]) => `<div class="mi-bar"${color ? ` style="${pc(color)}"` : ""}><span>${esc(name)}</span><div><i style="width:${v}%"></i>${prev?.[id] != null ? `<b style="left:${prev[id]}%" title="Antes: ${prev[id]}"></b>` : ""}</div><em>${v}</em></div>`).join("")}</div>${prev ? `<p class="mi-dim">La marca blanca es tu resultado anterior.</p>` : ""}`;
}

function miResult(ws, t) {
  const rec = miData().tests[t.id], r = rec.last, prev = rec.prev;
  const foot = `<div class="row-actions"><button type="button" class="btn-secondary" data-mi="test:${t.id}">Repetir el test</button></div><p class="mi-dim">Hecho el ${esc(miDate(r.d))}. Es una foto de estos días, no un diagnóstico. Repítelo en un mes.</p>`;
  if (t.fear) {
    const f = t.fear, best = miBest(f, r.p), rows = MD_PLACES.map(x => [x.n, r.p[x.id], x.id]).sort((a, b) => b[1] - a[1]), diff = prev ? prev.total - r.total : 0;
    const txt = f.zone ? (r.total >= 75 ? "Esto está decidiendo muchas cosas por ti. Lo aprendiste hace años y se puede cambiar. Ve despacio y, si puedes, con alguien al lado."
      : r.total >= 50 ? "Sigues con tu vida, pero te cobra peaje. Es un muy buen momento para transformarlo."
      : r.total >= 25 ? "Está ahí, y casi siempre manejas tú. Trabajarlo ahora es más fácil que esperar." : "Hoy no te gobierna. Mira otro camino, o guarda esta frase por si vuelve.")
      : r.total >= 75 ? "Este miedo está decidiendo muchas cosas por ti. No es debilidad: lleva años practicando. Ve despacio y, si puedes, con alguien al lado."
      : r.total >= 50 ? "Sigues con tu vida, pero te cobra peaje. Es un muy buen momento para transformarlo."
      : r.total >= 25 ? "Está ahí, y casi siempre manejas tú. Trabajarlo ahora es más fácil que esperar." : "Hoy no te gobierna. Mira otro miedo, o guarda su frase por si vuelve.";
    ws.innerHTML = `<div class="mi" style="${pc(f.color)}">${miBack(`m:${f.id}`, f.n)}
      <header class="mi-res"><div class="mi-big">${r.total}<small>/100</small></div><div><h2>${esc(miBand(r.total))}</h2><p>${txt}</p>${diff > 4 ? `<p class="mi-up">Bajó ${diff} puntos desde la vez anterior.</p>` : diff < -4 ? `<p class="mi-dim">Subió ${-diff} puntos. Pasa en épocas difíciles: mira cómo vas de sueño y de cansancio.</p>` : ""}</div></header>
      <section class="card"><h3>Dónde vive</h3>${miBars(rows, prev?.p)}</section>
      <section class="card"><h3>Por dónde empezar</h3><p>Vive sobre todo <b>${esc(miUncap(best.place.n))}</b>. ${esc(best.place.d)}</p>
        ${miTecRow(miTec(best.tec))}
        <div class="row-actions"><button type="button" class="btn-primary" data-miproc="${f.id}">${f.zone ? "Transformarlo ahora" : "Transmutarlo ahora"}</button><button type="button" class="btn-secondary" data-mi="m:${f.id}">Ver la ruta completa</button></div></section>
      ${r.total >= 50 ? `<p class="pl-note mi-safe">${ico("warning")}<span><b>Cuándo pedir ayuda.</b> ${esc(f.help)}</span></p>` : ""}${foot}</div>`;
    return;
  }
  if (t.full) {
    const rows = t.full.dims.map(x => [x.n, r.p[x.id], x.id]).sort((a, b) => b[1] - a[1]), top = rows.slice(0, 2).map(x => t.full.dims.find(y => y.id === x[2]));
    ws.innerHTML = `<div class="mi" style="${pc(miHue())}">${miBack("", miHomeName())}<header class="pl-head"><h2>${esc(t.n)}</h2><p>Nadie es una sola cosa. Abajo tienes las dos que más pesan hoy.</p></header>
      <section class="card">${miBars(rows, prev?.p)}</section>
      ${top.map(x => `<section class="card mi-dim2"><h3>${esc(x.n)} <i aria-hidden="true">→</i> ${esc(x.to)}</h3><p>${esc(x.d)}</p><p>${esc(x.how)}</p><div class="mi-two">${x.tecs.map(y => miTecRow(miTec(y))).join("")}</div></section>`).join("")}${foot}</div>`;
    return;
  }
  const rank = miRank(r.p), z = t.id === "mapavoz";
  ws.innerHTML = `<div class="mi">${miBack("", miHomeName())}<header class="pl-head"><h2>${esc(t.n)}</h2><p>${rank[0][1] < 25 ? (z ? "Hoy nada de esto te frena mucho. Estos son los que más se asoman." : "Hoy ningún miedo te frena mucho. Estos son los que más se asoman.") : "No los trabajes todos a la vez. Elige uno, el que más te cueste hoy, y quédate con él unas semanas."}</p></header>
    ${miTop(rank.slice(0, 3), f => `Se transforma en ${miUncap(f.to)}`)}
    <section class="card"><h3>${z ? "Todos tus caminos" : "Todos tus miedos"}</h3>${miBars(rank.map(([id, v]) => [miOf(id).n, v, id, miOf(id).color]), prev?.p)}</section>
    ${rank[0][1] >= 75 ? miSafe() : ""}${foot}</div>`;
}

/* ---------- Tengo miedo ahora ---------- */

function miNow(ws) {
  const f = miFears().find(x => x.id === state.miNow), calm = "Es una alarma. Puedo sentirla y seguir aquí.";
  ws.innerHTML = `<div class="mi mi-nowp">${miBack("", MI_NAME)}
    <header class="pl-head"><h2>Aquí estás. Vamos paso a paso.</h2><p>Haz solo el primero. Después miras el segundo.</p></header>
    <ol class="mi-nowl">
      <li><h3>Suelta el aire</h3><p>Entra por la nariz, un sorbito más, y sale muy largo por la boca. Tres veces.</p><button type="button" class="btn-primary" data-mirs="suspiro">Hazlo conmigo</button></li>
      <li><h3>Toca algo real</h3><p>Los pies en el piso. Nombra tres cosas que ves y una que oyes.</p></li>
      <li><h3>¿Peligro o alarma?</h3><p>Si hay un peligro de verdad, vete de ahí y pide ayuda. Si es una alarma, quédate y deja que baje sola.</p></li>
      <li><h3>Dilo en una frase</h3><p>«Estoy sintiendo miedo de que…». ¿A cuál se parece?</p><div class="mi-chips">${miFears().map(x => `<button type="button" data-minow="${x.id}" class="${f === x ? "on" : ""}" aria-pressed="${f === x}">${esc(x.n)}</button>`).join("")}</div></li>
      <li id="mi-nowf"><h3>Dite esto</h3><blockquote>${esc(f ? f.frase : calm)}</blockquote>${miReadBtn("Oírlo")}</li>
      <li><h3>Un solo movimiento</h3><p>¿Qué es lo único que sí manejas en los próximos dos minutos? Haz eso.</p></li>
    </ol>
    ${f ? `<div class="row-actions"><button type="button" class="btn-secondary" data-mi="m:${f.id}">Cuando esté en calma, transformarlo</button></div>` : ""}
    <p class="pl-note mi-safe">${ico("warning")}<span>Un dolor fuerte en el pecho, un desmayo o no poder respirar son una urgencia: llama a emergencias. Si piensas en hacerte daño, llama ya al 123 en Colombia, al 112 o 024 en España, o al número de tu país, y no te quedes a solas.</span></p></div>`;
  ws.querySelectorAll("[data-minow]").forEach(b => { b.onclick = () => { sfx("click"); state.miNow = b.dataset.minow; renderFearView(ws); ws.querySelector("#mi-nowf").scrollIntoView({ block: "center", behavior: "smooth" }); }; });
  const read = ws.querySelector(".mi-read");
  if (read) read.onclick = () => miRead([f ? f.frase : calm], read);
}

/* ---------- La transmutación guiada ---------- */

const MI_BODY = ["Pecho", "Garganta", "Barriga", "Cabeza", "Manos", "Mandíbula", "Todo el cuerpo", "No lo noto"];
const MI_CARE = ["Que no me humillen", "Que me quieran", "Mi gente", "Mi seguridad", "Mi dignidad", "No repetir un dolor", "Mi futuro"];
const MI_JOB = ["Avisarme para que me prepare", "Recordarme que esto me importa", "Distinguir un peligro de una novedad", "Darme energía para empezar", "Recordarme mis límites"];
const MI_WHEN = ["Hoy", "Mañana", "En dos días"];

/* Abre el proceso. Si había otro miedo a medias, se guarda aparte y se puede retomar desde su página. */
function miStart(id) {
  const d = miData(), old = d.draft, z = miZone(miOf(id));
  if (!old || old.f !== id || !id) {
    if (old?.f && old.i > 0) d.parked[old.f] = old;
    d.draft = (id && d.parked[id]) || { f: id || "", i: 0, a: {}, z };
    delete d.parked[id];
  }
  saveSoon();
  sfx("click");
  go(z ? "mind" : "fear", { miPage: "proc" });
}

function miChips(list, key, v) { return `<div class="mi-chips" data-key="${key}">${list.map(x => `<button type="button" class="${v === x ? "on" : ""}" aria-pressed="${v === x}">${esc(x)}</button>`).join("")}</div>`; }
function miArea(key, v, ph, label) { return `<label class="mi-lab">${esc(label)}<textarea data-txt="${key}" rows="2" maxlength="300" placeholder="${esc(ph)}">${esc(v || "")}</textarea></label>`; }
function miScale(key, v, label) { return `<div class="mi-scale"><label for="mi-${key}">${esc(label)}</label><div><input type="range" id="mi-${key}" min="0" max="10" step="1" value="${v ?? 5}" data-num="${key}"><output>${v ?? 5}</output></div><p><span>Nada</span><span>Muchísimo</span></p></div>`; }
function miValTxt(a) { const v = miUncap(String(a.valTxt || "").trim() || a.val); return `«${miMind() ? "Hoy decido desde lo que me importa" : "Tengo miedo, y esto me importa más"}${v ? `: ${v}` : ""}.»`; }

function miStepBody(s, f, a, z) {
  if (z) return mxStepBody(s, f, a);
  if (s === "nombre") {
    if (!f) return `<p>¿Cuál quieres trabajar? Elige uno solo.</p><div class="mi-chips">${miFears().map(x => `<button type="button" data-mifear="${x.id}">${esc(x.n)}</button>`).join("")}</div>`;
    return `<p class="mi-picked">${ico(f.icon)} <b>${esc(f.n)}</b> <button type="button" class="mi-link" id="mi-change">Cambiar</button></p>
      ${miArea("story", a.story, "que se rían cuando hable en la reunión del lunes", "Tengo miedo de…")}
      <p class="mi-dim">Que se pueda ver en un video: quién, dónde, cuándo. Si prefieres no escribir, piénsalo y sigue.</p>
      ${miScale("before", a.before, "¿Cuánto miedo te da ahora mismo?")}
      <p class="pl-note" id="mi-hi"${(a.before ?? 5) >= 9 ? "" : " hidden"}>${ico("warning")}<span>Es mucho para hacerlo a solas. Elige una parte más pequeña de ese miedo, o haz hoy solo el paso dos, el del cuerpo. Si viene de un trauma o de un abuso, no sigas aquí: eso se trabaja con un profesional.</span></p>`;
  }
  if (s === "cuerpo") return `<button type="button" class="btn-primary" data-mirs="suspiro">Hazlo conmigo, con el círculo</button>
      <p>Ahora busca el miedo en el cuerpo. ¿Dónde está?</p>${miChips(MI_BODY, "body", a.body)}
      <p>Respira alrededor de ese punto, como si le abrieras una habitación. No lo empujes. Quédate ahí cinco respiraciones.</p>`;
  if (s === "cuida") return `<p>Casi siempre cuida esto: ${esc(miUncap(f.care_))}</p><p>Imagínalo sentado enfrente. Pregúntale: <b>«¿De qué me estás cuidando?»</b>. Espera. Lo primero que aparezca sirve.</p>
      ${miChips(MI_CARE, "care", a.care)}${miArea("careTxt", a.careTxt, "de volver a pasar aquella vergüenza del colegio", "O con tus palabras: me cuida…")}
      <p class="mi-say">Dile, de verdad: <b>«Gracias. Me cuidaste cuando yo no sabía hacerlo.»</b></p>`;
  if (s === "historia") return `<div class="mi-lie"><div><small>La historia del miedo</small><p>${esc(f.lie)}</p></div><div><small>Lo que es verdad</small><p>${esc(f.truth)}</p></div></div>
      <p>Pregúntate tres cosas. ¿Es un hecho o una predicción? ¿Cuántas veces ha pasado de verdad? Y si pasara, ¿qué haría yo al día siguiente?</p>
      ${miArea("truth", a.truth, "Me puedo equivocar y seguir teniendo el respeto de quienes me importan", "Tu verdad, con palabras que sí te creas")}`;
  if (s === "valor") return `<p>Mira qué hay al lado del miedo. Casi siempre está parado junto a algo que quieres mucho.</p>${miChips(f.vals, "val", a.val)}${miArea("valTxt", a.valTxt, "mi hija", "U otra cosa que te importe más")}
      <p class="mi-say">Dilo en voz alta: <b id="mi-valsay">${esc(miValTxt(a))}</b></p>`;
  if (s === "trabajo") return `<p>No lo eches. Contrátalo para otra cosa. ¿Cuál va a ser su trabajo desde hoy?</p>${miChips(MI_JOB, "job", a.job)}
      ${miArea("frase", a.frase ?? f.frase, f.frase, "Y esta es tu frase nueva. Cámbiala hasta que la sientas tuya")}
      <p class="mi-say">Una mano en el pecho, una respiración larga: <b>«No me detengas. Camina a mi lado.»</b></p>`;
  return `<p>Elige un paso tan pequeño que casi dé risa. Que dependa solo de ti.</p>${miChips(f.first, "step", a.step)}${miArea("stepTxt", a.stepTxt, "Escribirle a Laura para tomar un café", "O el tuyo")}
      <p>¿Cuándo?</p>${miChips(MI_WHEN, "when", a.when)}
      <p>Cierra los ojos un momento y mírate haciéndolo, con la parte difícil incluida. Al abrirlos, mide otra vez.</p>${miScale("after", a.after, "¿Cuánto miedo hay ahora?")}`;
}

function miProc(ws) {
  const D = miData().draft;
  if (!miOf(D.f)) D.i = 0;
  const f = miOf(D.f), a = D.a, z = f ? !!f.zone : !!D.z, S = miSteps(z), s = S[D.i], last = D.i === S.length - 1;
  ws.innerHTML = `<div class="mi mi-proc" style="${pc(f?.color || miHue())}">
    <div class="mi-qtop"><button type="button" class="btn-secondary btn-sm" data-mi="${f ? `m:${f.id}` : ""}">${f ? "Guardar y salir" : "Salir"}</button>
      <ol class="mi-dotline" aria-label="Paso ${D.i + 1} de ${S.length}">${S.map((_, i) => `<li class="${i < D.i ? "done" : i === D.i ? "on" : ""}"></li>`).join("")}</ol></div>
    <section class="mi-stage"><small>Paso ${D.i + 1} de ${S.length}</small><h2 tabindex="-1">${esc(s.t)}</h2><p class="mi-lead">${esc(s.p)}</p>${miStepBody(s.id, f, a, z)}</section>
    <div class="mi-nav">${D.i ? `<button type="button" class="btn-secondary" id="mi-prevs">Atrás</button>` : "<span></span>"}<button type="button" class="btn-primary" id="mi-next"${f ? "" : " hidden"}>${last ? (z ? "Sellar el acuerdo" : "Sellar mi transmutación") : "Seguir"}</button></div>
  </div>`;
  const move = (n) => { sfx("click"); D.i = n; saveSoon(); renderFearView(ws); window.scrollTo({ top: 0 }); ws.querySelector(".mi-stage h2")?.focus({ preventScroll: true }); };
  ws.querySelectorAll("[data-mifear]").forEach(b => { b.onclick = () => { D.f = b.dataset.mifear; move(0); }; });
  const ch = ws.querySelector("#mi-change");
  if (ch) ch.onclick = () => { D.f = ""; move(0); };
  const say = () => { const b = ws.querySelector("#mi-valsay"); if (b) b.textContent = miValTxt(a); };
  ws.querySelectorAll(".mi-chips[data-key] button").forEach(b => { b.onclick = () => {
    const k = b.parentElement.dataset.key;
    sfx("click");
    a[k] = a[k] === b.textContent ? "" : b.textContent;
    b.parentElement.querySelectorAll("button").forEach(x => { const on = a[k] === x.textContent; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
    say(); saveSoon();
  }; });
  ws.querySelectorAll("[data-txt]").forEach(x => { x.oninput = () => { a[x.dataset.txt] = x.value; say(); saveSoon(); }; });
  ws.querySelectorAll("[data-num]").forEach(x => { x.oninput = () => {
    a[x.dataset.num] = Number(x.value);
    x.nextElementSibling.textContent = x.value;
    const hi = ws.querySelector("#mi-hi");
    if (hi) hi.hidden = Number(x.value) < 9;
    saveSoon();
  }; });
  const prev = ws.querySelector("#mi-prevs");
  if (prev) prev.onclick = () => move(D.i - 1);
  ws.querySelector("#mi-next").onclick = () => {
    if (!last) { move(D.i + 1); return; }
    const t = (...L) => L.map(x => String(x || "").trim()).find(Boolean)?.slice(0, 300) || "", d = miData();
    d.log.push({ f: f.id, d: today(), b: a.before ?? 5, n: a.after ?? 5, story: t(a.story), care: t(a.careTxt, a.care), truth: t(a.truth, f.truth), val: t(a.valTxt, a.val), job: t(a.job, (z ? MX_JOB : MI_JOB)[0]), frase: t(a.frase, f.frase), step: t(a.stepTxt, a.step, f.first[0]), when: t(a.when, MI_WHEN[1]) });
    d.log = d.log.slice(-60);
    delete d.draft;
    persistProgress();
    sfx("success");
    go(z ? "mind" : "fear", { miPage: `done:${d.log.length - 1}` });
  };
}

function miDone(ws, i) {
  const x = miData().log[i], f = miOf(x.f), z = f.zone, drop = x.b - x.n, line = (k, v) => v ? `<p><small>${k}</small>${esc(v)}</p>` : "";
  ws.innerHTML = `<div class="mi" style="${pc(f.color)}">${miBack("hist", z ? "Mis acuerdos" : "Mis transmutaciones")}
    <section class="mi-seal">
      <div class="mi-fico">${ico(MI_ICON)}</div>
      <h2><span>${esc(f.n)}</span><i aria-hidden="true"></i><strong>${esc(f.to)}</strong></h2>
      <blockquote>${esc(x.frase)}</blockquote>
      <p class="mi-ba"><span><b>${x.b}</b>antes</span><i aria-hidden="true">→</i><span><b>${x.n}</b>después</span>${x.lived ? `<i aria-hidden="true">→</i><span><b>${x.lived.n}</b>al vivirlo</span>` : ""}</p>
      ${x.lived ? "" : `<p class="mi-dim">${drop > 0 ? `Bajó ${drop} ${drop === 1 ? "punto" : "puntos"} y todavía no has salido de casa. El cambio de verdad lo hace el paso de abajo.` : "Si no bajó, no hiciste nada mal. A veces baja solo después de dar el paso."}</p>`}
    </section>
    <section class="card"><h3>${x.lived ? "Lo viviste" : `Tu paso: ${esc(miUncap(x.when))}`}</h3><p class="mi-step">${esc(x.step)}</p>
      ${x.lived ? `<p>${x.lived.n < x.b ? "Tu cuerpo ya sabe que se puede. Eso no se olvida fácil." : (z ? "Fue difícil y lo hiciste igual. Esa es una prueba para tu voz." : "Fue difícil y lo hiciste con miedo. Eso es exactamente el valor.")}</p><p class="mi-dim">${esc(miDate(x.lived.d))}. ${esc(x.lived.t)}</p>`
        : `<p>Cuando lo hayas dado, vuelve y cuéntalo.</p>${miArea("lt", "", "Me temblaba la voz y aun así lo dije", "¿Qué pasó de verdad? (si quieres)")}${miScale("ln", x.n, z ? "¿Cuánto te frenó la voz al vivirlo?" : "¿Cuánto miedo hubo al vivirlo?")}<button type="button" class="btn-primary" id="mi-lived">Ya lo viví</button>`}
    </section>
    <section class="card mi-pact">${line(z ? "Tu voz decía" : "El miedo decía que temías", x.story)}${line("Te quería cuidar", x.care)}${line("Lo que hoy sabes", x.truth)}${line("Te importa más", x.val)}${line("Su nuevo trabajo", x.job)}</section>
    <div class="row-actions">${miReadBtn(z ? "Escuchar mi acuerdo" : "Escuchar mi transmutación")}<button type="button" class="btn-secondary" data-mi="m:${f.id}">${z ? "Seguir este camino" : "Seguir la ruta de este miedo"}</button></div>
  </div>`;
  const read = ws.querySelector(".mi-read");
  if (read) read.onclick = () => miRead([`${f.n}. Se transforma en ${f.to}.`, x.care && `${z ? "Gracias, voz" : "Gracias, miedo"}. Me querías cuidar: ${miDot(miUncap(x.care))}`, `Hoy sé esto: ${miDot(miUncap(x.truth))}`, x.val && `${z ? "Hoy decido desde lo que me importa" : "Tengo miedo, y esto me importa más"}: ${miDot(miUncap(x.val))}`, `Tu nuevo trabajo es ${miDot(miUncap(x.job))}`, miDot(x.frase), `Mi paso: ${miDot(miUncap(x.step))}`], read);
  const lived = ws.querySelector("#mi-lived");
  if (!lived) return;
  const num = ws.querySelector("[data-num]");
  num.oninput = () => { num.nextElementSibling.textContent = num.value; };
  lived.onclick = () => {
    x.lived = { d: today(), n: Number(num.value), t: ws.querySelector("[data-txt]").value.trim().slice(0, 300) };
    persistProgress(); sfx("success"); renderFearView(ws); window.scrollTo({ top: 0, behavior: "smooth" });
  };
}

function miHist(ws) {
  const L = miData().log.map((x, i) => ({ x, i, f: miOf(x.f) })).filter(o => o.f && miOpen(o.f) && miSame(o.f)).reverse();
  ws.innerHTML = `<div class="mi">${miBack("", miHomeName())}<header class="pl-head"><h2>${miMind() ? "Mis acuerdos" : "Mis transmutaciones"}</h2><p>${L.length ? "Tu antes y tu después. Vuelve a leerlas el día que dudes." : "Todavía no hay ninguna. La primera toma unos quince minutos."}</p></header>
    ${L.length ? `<div class="mi-hist">${L.map(({ x, i, f }) => `<div style="${pc(f.color)}"><button type="button" data-mi="done:${i}"><small>${esc(miDate(x.d))} · ${esc(f.n)}</small><b>${esc(x.frase)}</b><em>${x.b} → ${x.lived ? `${x.lived.n}, ya vivido` : `${x.n}, falta vivirlo`}</em></button><button type="button" class="mi-del" data-del="${i}">Borrar</button></div>`).join("")}</div>` : `<div class="row-actions"><button type="button" class="btn-primary" data-miproc="">${miMind() ? "Hacer las paces con mi voz" : "Hacer mi transmutación"}</button></div>`}
  </div>`;
  // Dos toques para borrar: el primero pregunta.
  ws.querySelectorAll("[data-del]").forEach(b => { b.onclick = () => {
    sfx("click");
    if (!b.classList.contains("sure")) { b.classList.add("sure"); b.textContent = "¿Seguro?"; return; }
    miData().log.splice(Number(b.dataset.del), 1);
    persistProgress();
    renderFearView(ws);
  }; });
}

/* ---------- Profesor, buscador y portada de la app ---------- */

/* Tema para el profesor según la pantalla del módulo. */
function miTopic() {
  const [kind, id] = (state.miPage || "").split(":"), d = miData();
  const f = miOf(["m", "test", "res"].includes(kind) ? id : kind === "proc" ? d.draft?.f : kind === "done" ? d.log[Number(id)]?.f : ""), t = kind === "t" ? miTec(id) : null;
  const pillar = (adult) => state.curriculum.pillars.find(p => p.id === (adult ? "sexual" : "reprog")) || null;
  if (miMind()) { const x = mxTopic(kind, id); if (x) return x; }
  const rule = miMind() ? MX_RULE : "Este módulo busca transformar el miedo, no eliminarlo: calmar el cuerpo, escuchar qué cuida, revisar la historia con hechos, ponerlo detrás de un valor, darle un trabajo nuevo y dar un paso pequeño. No diagnostiques ni prometas curas. Si la persona cuenta trauma, abuso, violencia, pánico o ideas de hacerse daño, no hagas técnicas: acompáñala en dos frases y dile que busque ahora a un profesional o a emergencias (123 en Colombia, 112 en España).";
  if (f && miOpen(f)) return { key: `f:${f.id}`, title: f.n, icon: f.icon, color: f.color, pillar: pillar(f.adult), rule,
    say: [`Vamos con esto: ${miUncap(f.n)}. Se puede transformar en ${miUncap(f.to)}.`, f.care_, `${f.zone ? "La voz" : "El miedo"} te dice: ${f.lie} Lo que es verdad: ${f.truth}`, `La ruta tiene ${f.route.length} pasos. ${f.route.map((r, i) => `${i + 1}: ${miUncap(r[1])}, con la técnica ${miTec(r[0]).n}`).join("; ")}.`, "¿Qué duda tienes?"] };
  if (t && miOpen(t)) return { key: `f:t-${t.id}`, title: t.n, icon: t.icon, color: miHue(), pillar: pillar(t.adult), rule, say: [`${miDot(t.n)} ${t.w}`, t.why, ...t.st.map(([a, b], i) => `Paso ${i + 1}. ${miDot(a)} ${b}`), `Cuidado: ${t.no}`, "¿Qué duda tienes?"] };
  return { key: "f:inicio", title: MI_NAME, icon: MI_ICON, color: MI_COLOR, pillar: pillar(), rule,
    say: ["Aquí no peleamos con el miedo: lo escuchamos y le damos otro trabajo.", "Si no sabes por dónde empezar, haz el mapa de tus miedos. Si ya sabes cuál es, ábrelo y sigue su ruta, un paso a la vez.", `Puedes trabajar ${miFears().map(x => miUncap(x.n)).join("; ")}.`, "¿Cuál te pesa más?"] };
}

/* El módulo, cada miedo y cada técnica aparecen en el buscador de la app. */
const MI_SEARCH = [
  { view: "fear", icon: MI_ICON, name: MI_NAME, kw: "miedo miedos transmutar transformar ansiedad nervios panico temor inseguridad valentia valor coraje superar vencer angustia test mapa" },
  ...MD.map(f => ({ view: "fear", page: `m:${f.id}`, icon: f.icon, name: f.n, k: f.k, kw: `${f.to} ${f.hook} ${f.hide.join(" ")} ${f.m.join(" ")} ${(MD_DES[f.id] || []).join(" ")} ${f.adult ? "sexo impotencia ereccion eyaculacion orgasmo cama pareja" : ""}` })),
  ...MT.map(t => { const z = MT_GROUPS.find(g => g.id === t.g).zone; return { view: z ? "mind" : "fear", page: `t:${t.id}`, icon: t.icon, name: t.n, kw: `${z ? "mente" : "miedo"} ${t.w} ${t.when}` }; })
];

function miHomeTile() {
  const n = (state.progress.miedo?.log || []).filter(x => MD.some(f => f.id === x.f)).length;
  return `<button class="play-tile big" style="--tc:${MI_COLOR}" data-go="fear">
        ${n ? `<span class="t-badge">${n} ${n === 1 ? "transmutado" : "transmutados"}</span>` : ""}
        <span class="t-ico">${ico(MI_ICON)}</span>
        <span><span class="t-name">${MI_NAME}</span><br><span class="t-sub">Rechazo, fracaso, agradar, rendimiento, metas… Test y ruta paso a paso</span></span>
      </button>`;
}
