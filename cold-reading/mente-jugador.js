/* ---------- Modo jugador, herramientas nuevas, gimnasio, 21 días e idiomas ----------
   Pantallas de la vista «mind» que usan los datos de mente-trucos.js y mente-matrix.js:
   trucos, tr:<código>, botin, mundo, gym, gym:<grupo>-<n>, reto.
   Guarda en progress.mente: tr {código: {on, n, got}}, radar {día: {y, a}}, marc [], gym {día: n}, reto {n: día}. */

function mxCat(t) { return TR_CATS.find(c => c.id === t.c) || { id: "", n: TR_NAME, icon: TR_ICON, color: TR_COLOR }; }
/* Todo lo anotado, también lo de códigos que ya no existen: es de la persona y no se pierde. */
function mxGot() { return Object.entries(state.progress.mente?.tr || {}).flatMap(([code, r]) => (r.got || []).map(g => ({ ...g, code, t: mxTrick(code) || { code } }))); }
function mxRuns() { return Object.values(state.progress.mente?.tr || {}).reduce((s, r) => s + Math.max(r.n || 0, (r.got || []).length), 0); }
function mxCode(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z]/g, ""); }
function mxRank() { const n = mxRuns(), i = TR_RANKS.findLastIndex(r => n >= r[0]); return { n, i, now: TR_RANKS[i], next: TR_RANKS[i + 1] }; }
function mxToday() { const s = today(); return TRUCOS[[...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) % TRUCOS.length]; }

/* ---------- Consola ---------- */

function mxHud() {
  const r = mxRank(), used = TRUCOS.filter(t => state.progress.mente?.tr?.[t.code]?.n).length, pct = r.next ? Math.round((r.n - r.now[0]) / (r.next[0] - r.now[0]) * 100) : 100;
  return `<div class="jg-rank"><div><small>Tu rango</small><b>${r.now[1]}</b><p>${esc(r.now[2])}</p></div>
      <div class="mi-prog"><i style="width:${pct}%"></i></div><small>${r.next ? `${r.next[0] - r.n === 1 ? "Falta 1 código" : `Faltan ${r.next[0] - r.n} códigos`} para ser ${r.next[1]}` : "Llegaste arriba. Ahora enséñale a alguien."}</small></div>
    <dl class="mx-hud"><div><dt>Veces que ejecutaste un código</dt><dd>${r.n}</dd></div><div><dt>Códigos descubiertos</dt><dd>${used}/${TRUCOS.length}</dd></div></dl>`;
}

function mxTricks(ws) {
  const td = mxToday(), D = mxData().tr;
  ws.innerHTML = `<div class="mi mx">${miBack("", MX_NAME)}
    <section class="mx-con"><h2>${TR_NAME}</h2><p>Un NPC repite su ruta y dice siempre la misma línea. El jugador ve el código, dobla la regla y escoge. Aquí tienes ${TRUCOS.length} trucos para hacerlo: se ejecutan ahora, en el sitio donde estás.</p>
      ${mxHud()}
      <form id="mx-form" autocomplete="off"><label for="mx-code">Escribe un código, o una palabra de lo que quieres doblar</label><div><input id="mx-code" type="text" maxlength="24" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="${td.code}"><button type="submit" class="btn-primary">Activar</button></div></form>
      <div id="mx-msg" aria-live="polite"></div>
      <div class="row-actions"><button type="button" class="btn-secondary btn-sm" data-mi="tr:${td.code}">Código de hoy: ${esc(miUncap(td.n))}</button><button type="button" class="btn-secondary btn-sm" id="mx-rand">Uno al azar</button>${mxGot().length ? `<button type="button" class="btn-secondary btn-sm" data-mi="botin">Lo que ya doblé</button>` : ""}</div>
    </section>
    <div class="mi-two">${miRow("reto", "ladder", "De NPC a jugador en 21 días", mxRetoTxt())}${mxGoRow("retos")}${mxGoRow("taller")}${miRow(`${miData().tests.npcjugador?.last ? "res" : "test"}:npcjugador`, TR_TEST.icon, TR_TEST.n, TR_TEST.sub)}</div>
    ${TR_CATS.map(c => `<section style="${pc(c.color)}"><h3 class="mi-h mx-cat">${ico(c.icon)} ${esc(c.n)}</h3><p class="mi-p">${esc(c.d)}</p><div class="mx-codes">${TRUCOS.filter(t => t.c === c.id).map(t => { const r = D[t.code]; return `<button type="button" data-mi="tr:${t.code}"><code>${t.code}</code><b>${esc(t.n)}</b><span>${esc(t.get)}</span><em>${r?.n ? `Ejecutado ${r.n} ${r.n === 1 ? "vez" : "veces"}` : r?.on ? "Pendiente" : esc(t.t)}</em></button>`; }).join("")}</div></section>`).join("")}
    <section><h3 class="mi-h">Cómo funciona el motor</h3><dl class="mx-ap">${TR_RULES.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></section></div>`;
  const inp = ws.querySelector("#mx-code"), msg = ws.querySelector("#mx-msg");
  ws.querySelector("#mx-form").onsubmit = (e) => {
    e.preventDefault();
    const k = mxCode(inp.value), t = mxTrick(k), f = TR_FAKE.find(x => x.codes.includes(k));
    if (!k) { inp.focus(); return; }
    if (t) { mxActivate(ws, t); return; }
    const near = f || TR_ALIAS[k] ? mxTrick(f ? f.go : TR_ALIAS[k]) : TRUCOS.find(x => k.length > 2 && (x.code.includes(k) || k.includes(x.code.slice(0, 5)) || mxCode(`${x.n} ${x.get}`).includes(k)));
    sfx("click");
    msg.innerHTML = `<p><b>${f ? esc(miDot(f.n)) : near ? "Ese código no está, pero este sí." : "Código no válido."}</b> ${f ? esc(f.t) : near ? esc(near.get) : "Mira la lista de abajo o prueba con tiempo, suerte, confianza o dinero."}</p>${near ? `<button type="button" class="btn-secondary btn-sm" data-try="${near.code}">${near.code}</button>` : ""}`;
    const b = msg.querySelector("[data-try]");
    if (b) b.onclick = () => mxActivate(ws, mxTrick(b.dataset.try));
  };
  ws.querySelector("#mx-rand").onclick = () => { const L = TRUCOS.filter(t => !D[t.code]?.n), P = L.length ? L : TRUCOS; mxActivate(ws, P[Math.floor(Math.random() * P.length)]); };
}

/* Letrero de «truco activado» y a la ficha. */
function mxActivate(ws, t) {
  const b = document.createElement("div");
  b.className = "mx-flash";
  b.setAttribute("role", "status");
  b.innerHTML = `<b>Truco activado</b><code>${t.code}</code>`;
  ws.querySelector(".mi").append(b);
  sfx("success");
  setTimeout(() => { if (b.isConnected) go("mind", { miPage: `tr:${t.code}` }); }, 850);
}

/* ---------- Ficha y ejecución de un código ---------- */

const TR_BENT = ["Cambió lo que vi", "Cambió lo que sentí", "Cambió lo que hice", "Alguien respondió distinto", "Apareció algo nuevo", "Todavía nada"];

function mxTrickPage(ws, t) {
  const D = mxData().tr, r = D[t.code] || {}, c = mxCat(t), got = r.got || [], lv = Math.min(2, r.n || 0);
  ws.innerHTML = `<div class="mi mx mx-lesson" style="${pc(c.color)}">${miBack("trucos", TR_NAME)}
    <header class="mx-con mx-tr"><code>${t.code}</code><h2>${esc(t.n)}</h2><p>${esc(t.get)}</p><ul><li>${esc(c.n)}</li><li>${esc(t.t)}</li>${r.n ? `<li>Ejecutado ${r.n} ${r.n === 1 ? "vez" : "veces"}</li>` : ""}</ul>
      <div class="row-actions"><button type="button" class="btn-primary" id="jg-go">Ejecutar ahora</button>${r.on ? "" : `<button type="button" class="btn-secondary" id="jg-later">Lo haré más tarde</button>`}</div></header>
    <div id="jg-run"></div>
    <section>${libOf(`tr_${t.code}`) ? libHtml(libOf(`tr_${t.code}`)) : `<h3 class="mi-h">Qué es lo que dobla</h3><p class="mx-why">${esc(t.why)}</p>`}<p class="mi-ev mi-${t.ev} mx-ev"><i aria-hidden="true"></i>${MT_EV[t.ev]}</p></section>
    <section class="card"><h3>La secuencia</h3>${miStepsHtml(t)}</section>
    <section><h3 class="mi-h">Así lo ejecutaron</h3><div class="tl-ej">${TR_EJ[t.code].map(x => `<article><p>${esc(x)}</p></article>`).join("")}</div></section>
    ${t.tool ? `<section class="card"><h3>${esc(MX_TOOLS[t.tool].n)}</h3><div class="mx-tool" id="mx-tool"></div></section>` : ""}
    <section class="mi-force"><small>Frase de mando</small><blockquote>${esc(t.say)}</blockquote></section>
    <section><h3 class="mi-h">Sube de nivel</h3><ol class="jg-up">${[`${miDot(t.n)} Tal como está arriba.`, ...t.up].map((x, i) => `<li class="${i < lv || r.n > 2 ? "done" : i === lv ? "now" : ""}"><b>Nivel ${i + 1}</b><span>${esc(x)}</span></li>`).join("")}</ol></section>
    ${tlLinks(t.code, TR_LINK)}
    ${got.length ? `<section><h3 class="mi-h">Lo que ya doblaste con este</h3><ul class="mi-list mi-ok">${got.slice(-6).reverse().map(g => `<li>${esc(g.x)}${g.m ? ` · ${mxMoney(g.m)}` : ""} <small class="mi-dim">${esc(miDate(g.d))}</small></li>`).join("")}</ul></section>` : ""}
    <p class="pl-note mi-safe">${ico("warning")}<span><b>Límite del truco.</b> ${esc(t.lim)}</span></p>
    <p class="mi-dim mi-foot">De dónde sale: ${esc(t.src)}</p></div>`;
  if (t.tool) MX_TOOLS[t.tool].mount(ws.querySelector("#mx-tool"), true);
  const box = ws.querySelector("#jg-run"), later = ws.querySelector("#jg-later");
  ws.querySelector("#jg-go").onclick = () => { sfx("ok"); ws.querySelector(".mx-tr .row-actions").remove(); mxRun(ws, box, t); };
  if (later) later.onclick = () => { D[t.code] = { ...r, on: today() }; persistProgress(); sfx("ok"); later.remove(); toast("Guardado", "Te espera en la portada del módulo.", "", c.icon); };
}

/* Un paso a la vez, con un reloj que acompaña pero no obliga. */
function mxRun(ws, box, t) {
  let i = 0, timer = 0;
  const step = () => {
    clearInterval(timer);
    miHush();
    const [a, b, sec] = t.st[i], end = Date.now() + sec * 1000, last = i === t.st.length - 1;
    box.innerHTML = `<section class="jg-stage"><small>Comando ${i + 1} de ${t.st.length}</small><h3 tabindex="-1">${esc(a)}</h3><p>${esc(b)}</p>
      <div class="mx-aro" aria-hidden="true"><b></b></div>
      <div class="row-actions">${miReadBtn("Oírlo")}<button type="button" class="btn-primary" data-n>${last ? "Hecho" : "Siguiente"}</button></div>${i ? `<button type="button" class="mi-link" data-p>Volver al anterior</button>` : ""}</section>`;
    const aro = box.querySelector(".mx-aro"), lab = aro.firstElementChild, tick = () => {
      if (!aro.isConnected) { clearInterval(timer); return; }
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      lab.textContent = s > 59 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : s || "Ya";
      aro.style.setProperty("--p", `${Math.min(100, 100 - (end - Date.now()) / (sec * 10))}%`);
      if (!s) clearInterval(timer);
    };
    tick();
    timer = setInterval(tick, 200);
    const read = box.querySelector(".mi-read"), back = box.querySelector("[data-p]");
    if (read) read.onclick = () => miRead([miDot(a), b], read);
    if (back) back.onclick = () => { sfx("click"); i -= 1; step(); };
    box.querySelector("[data-n]").onclick = () => { sfx("click"); if (last) { done(); return; } i += 1; step(); };
    box.scrollIntoView({ block: "center", behavior: "smooth" });
    box.querySelector("h3").focus({ preventScroll: true });
  };
  const done = () => {
    clearInterval(timer);
    miHush();
    const D = mxData().tr, r = D[t.code] || (D[t.code] = {}), before = mxRank().i;
    r.n = (r.n || 0) + 1;
    delete r.on;
    persistProgress();
    const up = mxRank();
    sfx("success");
    let pick = "";
    box.innerHTML = `<section class="jg-stage jg-end"><small>${t.code}</small><h3 tabindex="-1">Código ejecutado</h3>${up.i > before ? `<p class="jg-lvup">Subiste de rango: ${up.now[1]}</p>` : ""}
      <p>¿Qué se dobló?</p><div class="mi-chips">${TR_BENT.map(x => `<button type="button" data-b="${esc(x)}" aria-pressed="false">${esc(x)}</button>`).join("")}</div>
      ${miArea("x", "", "Le pregunté y me dijo que sí", "Cuéntalo en una línea, si quieres")}
      ${t.code === "DINERO" ? `<label class="mi-lab">¿Cuánto apareció? (opcional)<input type="text" inputmode="numeric" id="jg-m" placeholder="80.000"></label>` : ""}
      <div class="row-actions"><button type="button" class="btn-primary" data-s>Guardar</button><button type="button" class="btn-secondary" data-mi-back>Otro código</button></div><p class="mi-dim" id="jg-tip" aria-live="polite"></p></section>`;
    box.querySelectorAll("[data-b]").forEach(b => { b.onclick = () => {
      pick = b.dataset.b;
      box.querySelectorAll("[data-b]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      box.querySelector("#jg-tip").textContent = pick === "Todavía nada" ? "No pasa nada: ningún truco les sirve a todos. Repítelo en otra escena o prueba el nivel 2." : "";
      sfx("click");
    }; });
    const m = box.querySelector("#jg-m");
    if (m) m.oninput = () => { const n = mxNum(m.value); m.value = n ? mxMoney(n) : ""; };
    box.querySelector("[data-mi-back]").onclick = () => miGo("trucos");
    box.querySelector("[data-s]").onclick = () => {
      const x = box.querySelector("[data-txt=x]").value.trim().slice(0, 200), n = mxNum(m?.value);
      if (!x && !n && (!pick || pick === "Todavía nada")) { if (pick) miGo("trucos"); else box.querySelector("[data-txt=x]").focus(); return; }
      r.got = [...(r.got || []), { d: today(), x: x || (n ? "Dinero" : pick), ...(n ? { m: n } : {}) }].slice(-30);
      persistProgress();
      sfx("success");
      toast("Guardado", "Eso no estaba en tu guion. Lo escogiste tú.", "", mxCat(t).icon);
      renderFearView(ws);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    box.querySelector("h3").focus({ preventScroll: true });
  };
  step();
}

function mxLoot(ws) {
  const G = mxGot().sort((a, b) => b.d.localeCompare(a.d)), money = G.reduce((s, g) => s + (g.m || 0), 0);
  ws.innerHTML = `<div class="mi mx mx-lesson">${miBack("trucos", TR_NAME)}<section class="mx-con"><h2>Lo que ya doblaste</h2><p>Nada de esto estaba en el guion de un NPC.</p>${mxHud()}${money ? `<p>Dinero que hiciste aparecer: <b>${mxMoney(money)}</b></p>` : ""}</section>
    ${G.length ? `<ul class="mx-loot">${G.map(g => `<li style="${pc(mxCat(g.t).color)}"><b>${esc(g.x)}</b>${g.m ? `<strong>${mxMoney(g.m)}</strong>` : ""}<span>${esc(miDate(g.d))} · ${esc(g.code)}</span></li>`).join("")}</ul>` : `<p>Todavía nada. Ejecuta tu primer código.</p>`}</div>`;
}

/* ---------- 21 días ---------- */

function mxRetoData() { const d = mxData(); if (!d.reto || typeof d.reto !== "object") d.reto = {}; return d.reto; }
function mxRetoTxt() { const n = Object.keys(state.progress.mente?.reto || {}).length; return n >= 21 ? "Completo. Puedes repetirlo con otra misión." : n ? `Llevas ${n} de 21. Sigue: ${miUncap(MX_21[MX_21.findIndex((_, i) => !state.progress.mente.reto[i])][1])}.` : "Una acción corta al día: ver, romper y crear."; }

function mxReto(ws) {
  const R = mxRetoData(), next = MX_21.findIndex((_, i) => !R[i]), n = Object.keys(R).length, D = { Ver: "Semana 1: ver el código", Romper: "Semana 2: romper el guion", Crear: "Semana 3: crear algo real" };
  ws.innerHTML = `<div class="mi mx mx-lesson">${miBack("", MX_NAME)}<header class="pl-head"><h2>De NPC a jugador en 21 días</h2><p>Una cosa al día. Si te saltas uno, no vuelves a empezar: sigues donde ibas.</p></header>
    <div class="mi-prog"><i style="width:${Math.round(n / 21 * 100)}%"></i></div>
    ${Object.keys(D).map(k => `<section><h3 class="mi-h">${D[k]}</h3><ol class="jg-days">${MX_21.map((x, i) => (x[0] !== k ? "" : `<li class="${R[i] ? "done" : i === next ? "now" : ""}"><button type="button" class="jg-tick" data-d="${i}" aria-pressed="${!!R[i]}" aria-label="Día ${i + 1} hecho">${R[i] ? ico("check") : i + 1}</button><button type="button" class="jg-open" data-mi="${x[2]}"><b>${esc(x[1])}</b><span>${R[i] ? `Hecho el ${esc(miDate(R[i]))}` : i === next ? "Este es el de hoy" : ""}</span></button></li>`)).join("")}</ol></section>`).join("")}
    <p class="mi-dim">Toca el número cuando lo termines. Veintiún días son un buen arranque; un hábito suele tardar más, y eso es normal.</p></div>`;
  ws.querySelectorAll("[data-d]").forEach(b => { b.onclick = () => {
    const i = b.dataset.d, y = window.scrollY;
    if (R[i]) delete R[i]; else R[i] = today();
    sfx(R[i] ? "success" : "click");
    persistProgress();
    renderFearView(ws);
    window.scrollTo({ top: y });
  }; });
}

/* ---------- Gimnasio ---------- */

function mxGymN() { return Object.values(state.progress.mente?.gym || {}).reduce((s, n) => s + n, 0); }

function mxGym(ws, id) {
  const [g, k] = String(id || "").split("-"), grp = MX_GYM.find(x => x.id === g), ex = grp?.L[k];
  if (ex) { mxGymEx(ws, grp, Number(k)); return; }
  const n = mxGymN(), all = MX_GYM.reduce((s, x) => s + x.L.length, 0);
  ws.innerHTML = `<div class="mi mx">${miBack("", MX_NAME)}<header class="pl-head"><h2>Gimnasio de la mente</h2><p>${all} ejercicios cortos, de uno a diez minutos. No hay que hacerlos en orden: escoge lo que necesitas hoy.${n ? ` Llevas ${n} ${n === 1 ? "hecho" : "hechos"}.` : ""}</p></header>
    <button type="button" class="btn-primary jg-start" id="gy-rand">Escoge uno por mí</button>
    ${MX_GYM.map(x => `<section><h3 class="mi-h mx-cat">${ico(x.icon)} ${esc(x.n)}</h3><div class="jg-gym">${x.L.map((e, i) => `<button type="button" data-mi="gym:${x.id}-${i}"><b>${esc(e[0])}</b><span>${e[1]} min</span></button>`).join("")}</div></section>`).join("")}</div>`;
  ws.querySelector("#gy-rand").onclick = () => mxGymRand();
}

function mxGymRand(not) {
  const L = MX_GYM.flatMap(x => x.L.map((_, i) => `gym:${x.id}-${i}`)).filter(x => x !== not);
  miGo(L[Math.floor(Math.random() * L.length)]);
}

function mxGymEx(ws, grp, k) {
  const [n, min, txt] = grp.L[k], page = `gym:${grp.id}-${k}`;
  ws.innerHTML = `<div class="mi mx mx-lesson">${miBack("gym", "Gimnasio")}<header class="mi-tech"><div class="mi-fico">${ico(grp.icon)}</div><div><h2>${esc(n)}</h2><p>${esc(grp.n)} · ${min} ${min === 1 ? "minuto" : "minutos"}</p></div></header>
    <section class="mx-idea"><p>${esc(txt)}</p>${miReadBtn("Oírlo")}</section>
    <div class="mx-foco" id="gy"><button type="button" class="btn-primary" data-go1>Empezar</button></div></div>`;
  const box = ws.querySelector("#gy"), read = ws.querySelector(".mi-read");
  if (read) read.onclick = () => miRead([miDot(n), txt], read);
  const end = () => {
    const G = mxData().gym || (mxData().gym = {});
    G[today()] = (G[today()] || 0) + 1;
    Object.keys(G).sort().slice(0, -120).forEach(x => delete G[x]);
    persistProgress();
    sfx("success");
    const h = G[today()];
    box.innerHTML = `<h3>Hecho</h3><p>${h === 1 ? "El primero de hoy." : `Van ${h} hoy.`} ¿Qué notaste?</p><div class="row-actions"><button type="button" class="btn-primary" data-x>Otro ejercicio</button><button type="button" class="btn-secondary" data-y>Ver todos</button></div>`;
    box.querySelector("[data-x]").onclick = () => mxGymRand(page);
    box.querySelector("[data-y]").onclick = () => miGo("gym");
  };
  box.querySelector("[data-go1]").onclick = () => {
    sfx("click");
    const stop = Date.now() + min * 60000;
    box.innerHTML = `<div class="mx-aro"><b>${min}:00</b></div><button type="button" class="btn-secondary" data-e>Ya terminé</button>`;
    const aro = box.firstElementChild, timer = setInterval(() => {
      if (!aro.isConnected) { clearInterval(timer); return; }
      const s = Math.max(0, Math.round((stop - Date.now()) / 1000));
      aro.firstElementChild.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
      aro.style.setProperty("--p", `${100 - s / (min * 60) * 100}%`);
      if (!s) { clearInterval(timer); end(); }
    }, 250);
    box.querySelector("[data-e]").onclick = () => { clearInterval(timer); end(); };
  };
}

/* ---------- Manifestar en todos los idiomas ---------- */

const MX_LANG = { "Alemán": "de", "Inglés": "en", "Inglés británico": "en-GB", "Japonés": "ja", "Chino": "zh", "Sánscrito": "sa", "Árabe": "ar", "Coreano": "ko", "Suajili": "sw", "Turco": "tr", "Latín": "la", "Ruso": "ru", "Francés": "fr", "Español": "es" };
const MX_CHAIN = [["Imagina", "con todos los sentidos"], ["Choca", "con lo que te frena"], ["Decide", "cuándo, dónde y cómo"], ["Haz", "una pieza hoy"], ["Mide", "y enséñaselo a alguien"]];

function mxWorld(ws) {
  ws.innerHTML = `<div class="mi mx">${miBack("p:manifestar", "Manifestar en serio")}<header class="pl-head"><h2>Manifestar en todos los idiomas</h2><p>Buscamos en alemán, japonés, chino, ruso, árabe, francés, inglés y más. Cambian las palabras, pero lo que sirve se repite: nadie que lo haya probado en serio dice que baste con desear.</p></header>
    <section class="mi-seven mx-seven"><h3 class="mi-h">Lo que se repite en casi todos</h3><ol class="jg-chain">${MX_CHAIN.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join("")}</ol><div class="row-actions"><button type="button" class="btn-primary" data-mi="l:n1">Aprenderlo paso a paso</button></div></section>
    ${MX_WORLD.map(g => `<section><h3 class="mi-h">${esc(g.g)}</h3><div class="jg-world">${g.L.map(([lang, w, say, what, take, care, page], i) => `<article><small>${esc(lang)}</small><h4 lang="${MX_LANG[lang]}"${lang === "Árabe" ? ` dir="rtl"` : ""}>${esc(w)}</h4>${say ? `<em>${esc(say)}</em>` : ""}<p>${esc(what)}</p><p><b>Te llevas:</b> ${esc(take)}</p>${care ? `<p class="mx-care"><b>Ojo.</b> ${esc(care)}</p>` : ""}<button type="button" class="mi-link" data-mi="${page}">Practicarlo</button>${ptDeepBtn(`w:${MX_WORLD.slice(0, MX_WORLD.indexOf(g)).reduce((n, x) => n + x.L.length, i)}`)}</article>`).join("")}</div></section>`).join("")}
    <p class="mi-dim">La pronunciación es aproximada, para que la puedas decir. Son resúmenes propios.</p></div>`;
}

/* ---------- Herramienta: la moneda ---------- */

function mxCoin(box) {
  const start = (a = "", b = "") => {
    box.innerHTML = `<label class="mi-lab">Cara: cambiar<input type="text" id="co-a" maxlength="80" placeholder="Irme a vivir a otra ciudad" value="${esc(a)}"></label><label class="mi-lab">Sello: seguir igual<input type="text" id="co-b" maxlength="80" placeholder="Quedarme un año más" value="${esc(b)}"></label>
      <button type="button" class="btn-primary" data-t>Lanzar la moneda</button><p class="mi-dim">No la uses para salud, deudas grandes ni la seguridad de alguien.</p>`;
    box.querySelector("[data-t]").onclick = () => toss(box.querySelector("#co-a").value.trim() || "Cambiar", box.querySelector("#co-b").value.trim() || "Seguir igual");
  };
  const toss = (a, b) => {
    const head = Math.random() < 0.5;
    sfx("click");
    box.innerHTML = `<div class="jg-coin on"><b>?</b></div><p class="mx-q" role="status">Está en el aire. ¿Qué quieres que salga?</p>`;
    const c = box.querySelector(".jg-coin");
    setTimeout(() => {
      if (!c.isConnected) return;
      sfx("ok");
      box.innerHTML = `<div class="jg-coin"><b>${head ? "Cara" : "Sello"}</b></div><p class="mx-q" role="status">${esc(head ? a : b)}</p><p>¿Qué sentiste en el primer segundo?</p><div class="mi-chips">${[["si", "Alivio"], ["no", "Ganas de lanzarla otra vez"], ["nada", "Nada"]].map(([k, n]) => `<button type="button" data-f="${k}">${n}</button>`).join("")}</div><div id="co-r" aria-live="polite"></div>`;
      box.querySelectorAll("[data-f]").forEach(x => { x.onclick = () => {
        const f = x.dataset.f, want = f === "si" ? (head ? a : b) : head ? b : a;
        sfx("success");
        box.querySelectorAll("[data-f]").forEach(y => y.classList.toggle("on", y === x));
        box.querySelector("#co-r").innerHTML = `<p class="mx-cuenta">${f === "nada" ? "Quizá las dos te sirven, o ninguna te importa tanto." : `Entonces ya lo sabías: ${esc(miUncap(want))}`}</p><p>${f === "nada" ? "Escoge la que se pueda deshacer y sigue con tu día." : "La moneda no decidió. Solo te quitó la excusa. Da hoy un paso pequeño que se pueda deshacer."}</p><button type="button" class="btn-secondary" data-again>Otra decisión</button>`;
        box.querySelector("[data-again]").onclick = () => { sfx("click"); start(); };
      }; });
    }, 2200);
  };
  start();
}

/* ---------- Herramienta: el radar ---------- */

function mxRadar(box) {
  const paint = () => {
    const D = mxData().radar || (mxData().radar = {}), h = D[today()] || { y: 0, a: 0 }, t = h.y + h.a, days = Object.keys(D).sort().slice(-7);
    box.innerHTML = `<div class="jg-radar"><button type="button" data-k="y"><b>${h.y}</b><span>Lo escogí yo</span></button><button type="button" data-k="a"><b>${h.a}</b><span>Salió solo</span></button></div>
      <p>${t ? `Hoy cazaste ${t} ${t === 1 ? "momento" : "momentos"}. ${h.y >= h.a ? "Hay alguien al mando." : "Darte cuenta de que salió solo ya es despertar: un NPC no lo nota."}` : "Durante el día, cuando hagas algo, toca uno de los dos. Cada toque es un segundo despierto."}</p>
      ${days.length > 1 ? `<div class="jg-week" role="img" aria-label="Tus últimos días">${days.map(d => { const x = D[d], s = Math.max(1, x.y + x.a); return `<div><i style="height:${Math.round(x.y / s * 100)}%"></i><small>${esc(miDate(d))}</small></div>`; }).join("")}</div><p class="mi-dim">La parte verde es lo que escogiste tú.</p>` : ""}${t ? `<button type="button" class="mi-link" data-u>Deshacer el último</button>` : ""}`;
    box.querySelectorAll("[data-k]").forEach(b => { b.onclick = () => { const r = D[today()] || (D[today()] = { y: 0, a: 0 }); r[b.dataset.k] += 1; r.l = b.dataset.k; Object.keys(D).sort().slice(0, -90).forEach(x => delete D[x]); sfx(b.dataset.k === "y" ? "ok" : "click"); saveSoon(); paint(); }; });
    const u = box.querySelector("[data-u]");
    if (u) u.onclick = () => { const k = h.l && h[h.l] ? h.l : h.y ? "y" : "a"; h[k] -= 1; sfx("click"); saveSoon(); paint(); };
  };
  paint();
}

/* ---------- Herramienta: pelea con tu automático (tarea de Stroop) ---------- */

function mxStroop(box) {
  const C = [["rojo", "#ff5a4d"], ["azul", "#4aa8ff"], ["verde", "#46d17f"], ["amarillo", "#ffd23f"]], N = 16;
  const menu = () => {
    box.innerHTML = `<p>Vas a ver palabras pintadas. Toca el color de la <b>tinta</b>, no lo que dice la palabra. Son ${N}, lo más rápido que puedas.</p><button type="button" class="btn-primary" data-x>Empezar</button>`;
    box.querySelector("[data-x]").onclick = () => { sfx("click"); run(); };
  };
  const run = () => {
    const L = Array.from({ length: N }, (_, i) => { const w = Math.floor(Math.random() * 4); return [w, i % 2 ? w : (w + 1 + Math.floor(Math.random() * 3)) % 4]; }).sort(() => Math.random() - 0.5), T = { eq: [], no: [] };
    let i = 0, bad = 0;
    const one = () => {
      const [w, k] = L[i], t0 = performance.now();
      box.innerHTML = `<p class="mi-dim">${i + 1} de ${N}</p><p class="jg-word" style="color:${C[k][1]}">${C[w][0].toUpperCase()}</p><div class="jg-inks">${C.map(([n, c], j) => `<button type="button" data-c="${j}"><i style="background:${c}"></i>${n}</button>`).join("")}</div>`;
      box.querySelectorAll("[data-c]").forEach(b => { b.onclick = () => {
        if (Number(b.dataset.c) === k) T[w === k ? "eq" : "no"].push(performance.now() - t0); else bad += 1;
        sfx("click");
        i += 1;
        if (i < N) one(); else end();
      }; });
    };
    const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0), end = () => {
      const eq = avg(T.eq), no = avg(T.no), d = Math.round(no - eq);
      sfx("success");
      box.innerHTML = `<p class="mx-big">${N - bad}/${N}</p><p>${eq && no ? (d > 30 ? `Cuando la palabra y la tinta peleaban, tardaste <b>${d} milésimas más</b>. Ese pedacito de tiempo es tu automático leyendo sin permiso, y tú corrigiéndolo.` : "Casi no se te notó la pelea. Puede ser buena atención o que ya le agarraste el truco.") : "Hubo muchos errores seguidos para comparar tiempos. Hazlo un poco más despacio."}</p><p>Leer te sale solo. Lo mismo pasa con juzgar, quejarte o mirar el celular. No puedes evitar que arranque. Sí puedes corregirlo, y cada vez lo haces más rápido.</p><button type="button" class="btn-secondary" data-x>Otra ronda</button>`;
      box.querySelector("[data-x]").onclick = () => { sfx("click"); run(); };
    };
    one();
  };
  menu();
}

/* ---------- Herramienta: entra en la escena ---------- */

const MX_SENTIR = [["Cierra los ojos si quieres. Suelta el aire, largo.", 9], ["Ya pasó. Lo que querías es un martes cualquiera. ¿Dónde estás? Mira lo que tienes delante.", 13], ["¿De dónde viene la luz? ¿Qué colores hay?", 10], ["Escucha. ¿Qué se oye cerca? ¿Y lejos?", 10], ["Toca algo de ese lugar. ¿Está frío, áspero, tibio?", 10], ["¿Huele a algo? ¿Hay algún sabor?", 9], ["¿Quién está contigo? Mírale la cara.", 11], ["¿Cómo se siente tu cuerpo ahora que esto es normal? Busca el lugar y quédate ahí.", 12], ["Ahora devuelve la película. Es mañana. ¿Cuál es el primer movimiento de tus manos?", 12], ["Algo se complica. Mira qué es. Y mírate seguir.", 13], ["Terminas el paso de mañana. Siente ese pequeño «ya está».", 10], ["Suelta el aire. Mueve los dedos. Vuelve con una sola cosa por hacer.", 9]];

function mxFeel(box) {
  let voice = !!window.speechSynthesis, timer = 0;
  const menu = () => {
    box.innerHTML = `<div class="mx-foco"><p>Dos minutos para vivir por dentro lo que quieres y, sobre todo, el paso de mañana. Busca un lugar tranquilo y siéntate.</p><div class="row-actions"><button type="button" class="btn-primary" data-v="1"${window.speechSynthesis ? "" : " hidden"}>Con voz</button><button type="button" class="btn-secondary" data-v="0">En silencio, leyendo</button></div></div>`;
    box.querySelectorAll("[data-v]").forEach(b => { b.onclick = () => { voice = b.dataset.v === "1"; sfx("click"); run(0); }; });
  };
  const run = (i) => {
    clearTimeout(timer);
    prHush();
    if (i >= MX_SENTIR.length) {
      sfx("success");
      box.innerHTML = `<div class="mx-foco"><h3>Ya estuviste ahí</h3><p>Antes de que se enfríe, haz ahora la parte más pequeña del paso de mañana: dejar algo listo, escribir un mensaje, poner la alarma.</p><button type="button" class="btn-secondary" data-x>Repetir</button></div>`;
      box.querySelector("[data-x]").onclick = menu;
      return;
    }
    const [txt, s] = MX_SENTIR[i];
    box.innerHTML = `<div class="mx-foco jg-feel"><p class="jg-line" aria-live="polite">${esc(txt)}</p><div class="mi-prog"><i style="width:${Math.round(i / MX_SENTIR.length * 100)}%"></i></div><div class="row-actions"><button type="button" class="btn-secondary btn-sm" data-n>Siguiente</button><button type="button" class="mi-link" data-x>Parar</button></div></div>`;
    const el = box.firstElementChild;
    if (voice) prSpeak(txt, { rate: 0.85 });
    timer = setTimeout(() => { if (el.isConnected) run(i + 1); }, (s + (voice ? 3 : 0)) * 1000);
    el.querySelector("[data-n]").onclick = () => run(i + 1);
    el.querySelector("[data-x]").onclick = () => { clearTimeout(timer); prHush(); sfx("click"); menu(); };
  };
  menu();
}

/* ---------- Herramienta: el marcador ---------- */

function mxScore(box) {
  const D = mxData();
  if (!Array.isArray(D.marc)) D.marc = [];
  const last = (m) => m.log[m.log.length - 1].v, pct = (m) => (m.a === m.de ? 0 : Math.max(0, Math.min(100, Math.round((last(m) - m.de) / (m.a - m.de) * 100))));
  const line = (m) => {
    if (m.log.length < 2) return "";
    const V = m.log.map(x => x.v), lo = Math.min(...V, m.de, m.a), hi = Math.max(...V, m.de, m.a), y = (v) => 70 - (v - lo) / (hi - lo || 1) * 60, P = V.map((v, i) => [6 + i / (V.length - 1) * 288, y(v)]);
    return `<svg class="jg-line2" viewBox="0 0 300 80" role="img" aria-label="Avance de ${esc(m.que)}"><path d="M0 ${y(m.a)}H300" stroke="#ffd75e" stroke-width="1.5" stroke-dasharray="5 5"/><polyline points="${P.map(p => p.join()).join(" ")}" fill="none" stroke="#3ddc97" stroke-width="3" stroke-linejoin="round"/><circle cx="${P[P.length - 1][0]}" cy="${P[P.length - 1][1]}" r="5" fill="#fff"/></svg>`;
  };
  const list = () => {
    box.innerHTML = `${D.marc.map((m, i) => `<article class="card jg-marc"><h3>${esc(m.que)}</h3><p class="mx-big">${mxMoney(last(m))}<small>de ${mxMoney(m.a)}${m.u ? ` ${esc(m.u)}` : ""}</small></p><div class="mi-prog"><i style="width:${pct(m)}%"></i></div>${line(m)}
        <p class="mi-dim">Saliste de ${mxMoney(m.de)}. Última vez: ${esc(miDate(m.log[m.log.length - 1].d))}.${pct(m) >= 100 ? " Llegaste. Celébralo y escoge el siguiente." : ""}</p>
        <form data-f="${i}"><label class="mi-lab">¿En cuánto vas hoy?<input type="text" inputmode="numeric" placeholder="${mxMoney(last(m))}"></label><button type="submit" class="btn-primary btn-sm">Anotar</button></form>
        <div class="row-actions"><button type="button" class="btn-secondary btn-sm" data-c="${i}">Copiar para contárselo a alguien</button><button type="button" class="mi-link" data-r="${i}">Borrar</button></div></article>`).join("")}
      <button type="button" class="${D.marc.length ? "btn-secondary" : "btn-primary"}" data-new>${D.marc.length ? "Otro marcador" : "Abrir mi marcador"}</button>`;
    box.querySelectorAll("[data-f] input").forEach(x => { x.oninput = () => { x.value = x.value.replace(/\D/g, "") ? mxMoney(mxNum(x.value)) : ""; }; });
    box.querySelectorAll("[data-f]").forEach(f => { f.onsubmit = (e) => {
      e.preventDefault();
      const x = f.querySelector("input"), m = D.marc[f.dataset.f];
      if (!x.value.trim()) { x.focus(); return; }
      const v = mxNum(x.value), z = m.log[m.log.length - 1];
      if (z.d === today() && m.log.length > 1) z.v = v; else m.log.push({ d: today(), v });
      m.log = [m.log[0], ...m.log.slice(1).slice(-60)];
      persistProgress();
      sfx("success");
      list();
    }; });
    box.querySelectorAll("[data-c]").forEach(b => { b.onclick = async () => { const m = D.marc[b.dataset.c]; try { await navigator.clipboard.writeText(`Mi meta: ${m.que}. Hoy voy en ${mxMoney(last(m))} de ${mxMoney(m.a)}${m.u ? ` ${m.u}` : ""}. Pregúntame la próxima semana.`); b.textContent = "Copiado"; sfx("ok"); } catch { b.textContent = "No se pudo copiar"; } }; });
    box.querySelectorAll("[data-r]").forEach(b => { b.onclick = () => { sfx("click"); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "¿Seguro? Toca otra vez"; return; } D.marc.splice(Number(b.dataset.r), 1); persistProgress(); list(); }; });
    box.querySelector("[data-new]").onclick = () => { sfx("click"); form(); };
  };
  const form = () => {
    box.innerHTML = `<form class="card mx-form"><label class="mi-lab">¿Qué quieres mover?<input type="text" data-k="que" maxlength="80" placeholder="Conversaciones con clientes"></label><label class="mi-lab">¿En qué se mide? (opcional)<input type="text" data-k="u" maxlength="30" placeholder="conversaciones"></label>
      <div class="mx-nums"><label class="mi-lab">Hoy estás en<input type="text" inputmode="numeric" data-k="de" placeholder="0"></label><label class="mi-lab">Quieres llegar a<input type="text" inputmode="numeric" data-k="a" placeholder="50"></label></div>
      <p class="mi-dim">Si lo que mides es tu peso o la comida y eso te angustia, escoge otra cosa: los días que caminaste, por ejemplo.</p>
      <div class="row-actions"><button type="submit" class="btn-primary">Guardar</button>${D.marc.length ? `<button type="button" class="btn-secondary" data-no>Cancelar</button>` : ""}</div></form>`;
    const q = (k) => box.querySelector(`[data-k=${k}]`), no = box.querySelector("[data-no]");
    ["de", "a"].forEach(k => { q(k).oninput = () => { const x = q(k); x.value = x.value.replace(/\D/g, "") ? mxMoney(mxNum(x.value)) : ""; }; });
    if (no) no.onclick = () => { sfx("click"); list(); };
    box.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      if (!q("que").value.trim()) { q("que").focus(); return; }
      if (!q("a").value || mxNum(q("a").value) === mxNum(q("de").value)) { q("a").focus(); return; }
      const de = mxNum(q("de").value);
      D.marc.unshift({ que: q("que").value.trim(), u: q("u").value.trim(), de, a: mxNum(q("a").value), log: [{ d: today(), v: de }] });
      D.marc = D.marc.slice(0, 6);
      persistProgress();
      sfx("success");
      list();
    };
  };
  if (D.marc.length) list(); else form();
}
