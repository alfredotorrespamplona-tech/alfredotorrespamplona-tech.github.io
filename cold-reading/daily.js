/* ---------- Tus 10 de hoy ----------
   Al abrir la app sale una ventana (con X para cerrarla) con una tanda de 10 de cada módulo: ejercicios o técnicas.
   - Van en secuencia: por nivel y en el orden del módulo.
   - Lo que se aprueba no vuelve a salir: un ejercicio se aprueba al acertarlo; una técnica, al ganar su estrella 1.
   - Lo que se falla vuelve al final de la misma tanda. La tanda se guarda: si sales, sigues donde ibas.
   También cuentan los aciertos del «Reto» normal de cada técnica (stageDrill llama a d10Approve).
   Cada ejercicio es una actividad distinta (practica.js: armar, completar, responder, decir en voz alta…);
   quien prefiera las preguntas con opciones puede volver a ellas con el interruptor. */

const D10_SIZE = 10;

function d10Data() {
  const p = state.progress;
  if (!p.daily10 || typeof p.daily10 !== "object") p.daily10 = {};
  const d = p.daily10;
  if (d.mode !== "tech") d.mode = "ex";
  if (d.when !== "day") d.when = "open";
  if (!d.ex || typeof d.ex !== "object") d.ex = {};
  if (!d.batch || typeof d.batch !== "object") d.batch = {};
  return d;
}

function d10Pillar(id) { return state.curriculum.pillars.find(p => p.id === id); }

function d10Modules(pillar) {
  const lv = (m) => Number(levelNum(m)) || 9;
  return [...pillar.modules].sort((a, b) => lv(a) - lv(b));
}

/* Todo lo del módulo, en orden. Ejercicio = «técnica#número»; técnica = «técnica». */
function d10All(pillar, mode) {
  const mods = d10Modules(pillar);
  return mode === "tech" ? mods.map(m => m.id) : mods.flatMap(m => drillsOf(m).map((d, i) => `${m.id}#${i}`));
}

function d10Ok(id) {
  const [mod, i] = id.split("#");
  return i === undefined ? Boolean(getMastery(mod).named) : (d10Data().ex[mod] || []).includes(Number(i));
}

/* Un ejercicio acertado queda aprobado para siempre. */
function d10Approve(modId, idx) {
  const ex = d10Data().ex;
  if (!ex[modId]) ex[modId] = [];
  if (!ex[modId].includes(idx)) ex[modId].push(idx);
}

/* La tanda actual del módulo. fresh = si ya está aprobada entera, pasa a las 10 siguientes. */
function d10Batch(pillar, mode, fresh = false) {
  const d = d10Data(), key = `${mode}:${pillar.id}`, all = d10All(pillar, mode);
  let ids = (d.batch[key] || []).filter(id => all.includes(id));
  if (!ids.length || (fresh && ids.every(d10Ok))) {
    const next = all.filter(id => !d10Ok(id)).slice(0, D10_SIZE);
    if (next.length) ids = next;
    d.batch[key] = ids;
  }
  return ids;
}

function d10Stats(pillar, mode) {
  const ids = d10Batch(pillar, mode), all = d10All(pillar, mode);
  const total = all.length, done = all.filter(d10Ok).length;
  return { total, done, n: ids.length || Math.min(D10_SIZE, total), ok: ids.length ? ids.filter(d10Ok).length : Math.min(D10_SIZE, total), full: done === total };
}

/* El siguiente módulo con algo pendiente, empezando por el último en el que se trabajó. */
function d10NextPillar(mode, skip = "") {
  const list = state.curriculum.pillars;
  const at = Math.max(0, list.findIndex(p => p.id === (skip || d10Data().pillar)));
  const turn = [...list.slice(at), ...list.slice(0, at)].filter(p => p.id !== skip);
  return turn.find(p => { const s = d10Stats(p, mode); return s.ok < s.n; }) || turn.find(p => !d10Stats(p, mode).full) || null;
}

/* ---------- Elegir módulo (en la ventana y en la pantalla «Tus 10») ---------- */

function d10PickerHtml() {
  const d = d10Data(), mode = d.mode;
  const word = mode === "tech" ? "técnicas" : "ejercicios";
  const stats = state.curriculum.pillars.map(p => ({ p, s: d10Stats(p, mode) }));
  const ok = stats.reduce((a, x) => a + x.s.ok, 0), n = stats.reduce((a, x) => a + x.s.n, 0);
  const next = d10NextPillar(mode);
  const nextS = next && d10Stats(next, mode);
  return `
    <div class="d10-seg" role="group" aria-label="Qué practicar">
      <button type="button" data-mode="ex" class="${mode === "ex" ? "on" : ""}" aria-pressed="${mode === "ex"}">${ico("target")} 10 ejercicios</button>
      <button type="button" data-mode="tech" class="${mode === "tech" ? "on" : ""}" aria-pressed="${mode === "tech"}">${ico("cap")} 10 técnicas</button>
    </div>
    ${next ? `<button type="button" class="btn-primary d10-start" data-start="${esc(next.id)}">${ico(next.icon)} ${nextS.ok && nextS.ok < nextS.n ? "Continuar" : "Empezar"}: ${esc(shortName(next))}</button>`
      : `<p class="d10-done">${ico("trophy")} Has aprobado todos los ${word} de todos los módulos.</p>`}
    <div class="d10-sum"><span>O elige un módulo</span><span>${ok} de ${n} aprobados en esta tanda</span></div>
    <div class="d10-grid">
      ${stats.map(({ p, s }) => `
        <button type="button" class="d10-mod ${s.ok >= s.n ? "done" : ""}" style="${pc(p.color)}" data-start="${esc(p.id)}">
          ${ico(p.icon)}
          <span class="d10-name">${esc(shortName(p))}</span>
          <span class="d10-count">${s.full ? `${ico("check")} Completo` : `${s.ok}/${s.n}`}</span>
          <span class="bar"><span style="width:${s.n ? Math.round((s.ok / s.n) * 100) : 0}%"></span></span>
          <span class="d10-tot">${s.done} de ${s.total} en total</span>
        </button>`).join("")}
    </div>
    <div class="d10-when" role="group" aria-label="Cuándo mostrar la ventana">Mostrar esta ventana:
      <button type="button" class="chip ${d.when === "open" ? "active" : ""}" data-when="open" aria-pressed="${d.when === "open"}">Cada vez que abra</button>
      <button type="button" class="chip ${d.when === "day" ? "active" : ""}" data-when="day" aria-pressed="${d.when === "day"}">Una vez al día</button>
    </div>`;
}

function d10BindPicker(host, repaint, onStart) {
  const d = d10Data();
  host.querySelectorAll("[data-mode]").forEach(b => { b.onclick = () => { sfx("click"); d.mode = b.dataset.mode; saveSoon(); repaint(); }; });
  host.querySelectorAll("[data-when]").forEach(b => { b.onclick = () => { sfx("click"); d.when = b.dataset.when; saveSoon(); repaint(); }; });
  host.querySelectorAll("[data-start]").forEach(b => { b.onclick = () => { sfx("click"); if (onStart) onStart(); d10Start(b.dataset.start); }; });
}

/* ---------- Ventana al abrir la app ---------- */

function d10Popup(force = false) {
  const d = d10Data(), root = document.getElementById("modal-root");
  if (!force && d.when === "day" && d.last === today()) return;
  if (root.children.length) return;
  d.last = today();
  state.curriculum.pillars.forEach(p => { d10Batch(p, "ex", true); d10Batch(p, "tech", true); });
  saveSoon();
  root.innerHTML = `
    <div class="modal-backdrop" id="d10-back">
      <div class="d10-modal" role="dialog" aria-modal="true" aria-labelledby="d10-title" tabindex="-1">
        <button class="about-close d10-x" type="button" aria-label="Cerrar" title="Cerrar">✕</button>
        <div class="d10-head">${pfImg("happy")}<div><h3 id="d10-title">Tus 10 de hoy</h3><p>10 de cada módulo, en orden. Lo que apruebas no vuelve a salir.</p></div></div>
        <div id="d10-body"></div>
      </div>
    </div>`;
  const back = document.getElementById("d10-back"), box = back.firstElementChild, body = document.getElementById("d10-body");
  const close = () => { if (document.getElementById("d10-back") === back) root.innerHTML = ""; };
  const paint = () => { body.innerHTML = d10PickerHtml(); d10BindPicker(body, paint, close); };
  paint();
  back.querySelector(".d10-x").onclick = () => { sfx("click"); close(); };
  back.onclick = (e) => { if (e.target === back) close(); };
  back.onkeydown = (e) => {
    if (e.key === "Escape") { close(); return; }
    if (e.key !== "Tab") return;
    const f = [...box.querySelectorAll("button")], i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  };
  box.focus({ preventScroll: true });
}

/* ---------- La tanda ---------- */

function d10Start(pillarId) {
  const d = d10Data(), pillar = d10Pillar(pillarId), mode = d.mode;
  d.pillar = pillarId;
  const ids = d10Batch(pillar, mode, true);
  state.d10s = { mode, pillarId, ids, queue: ids.filter(id => !d10Ok(id)), cur: null };
  d10Pick();
  go("daily");
}

/* Pone en pantalla lo siguiente de la cola. */
function d10Pick() {
  const s = state.d10s;
  while (s.queue.length && d10Ok(s.queue[0])) s.queue.shift();
  if (!s.queue.length) { s.cur = null; return; }
  const id = s.queue[0], [modId, i] = id.split("#");
  const mod = findModule(modId)?.mod;
  if (!mod) { s.queue.shift(); d10Pick(); return; }
  const list = drillsOf(mod);
  let idx = Number(i);
  if (i === undefined) {
    // Técnica: su primer ejercicio sin aprobar; si ya se falló en esta tanda, otro distinto.
    s.tries = s.tries || {};
    const open = list.map((d, k) => k).filter(k => !d10Ok(`${modId}#${k}`));
    const pool = open.length ? open : list.map((d, k) => k);
    idx = pool[(s.tries[modId] || 0) % pool.length];
  }
  s.cur = { id, mod, idx, drill: list[idx], answered: false, phase: i === undefined ? "learn" : "drill" };
}

function d10Count(s, ok) {
  return s.mode === "tech" ? `${ok} de ${s.ids.length} técnicas aprobadas` : `${ok} de ${s.ids.length} ejercicios aprobados`;
}

function renderDailyView(ws) {
  const s = state.d10s;
  if (!s) {
    ws.innerHTML = `
      <div class="module-header"><span class="level-pill">${ico("calendar")} Tus 10</span><h2>Tus 10 de hoy</h2>
        <p class="muted small" style="margin-top:6px;">10 de cada módulo, en orden. Lo que apruebas no vuelve a salir.</p></div>
      <div class="card" id="d10-page"></div>`;
    const host = document.getElementById("d10-page");
    const paint = () => { host.innerHTML = d10PickerHtml(); d10BindPicker(host, paint); };
    paint();
    return;
  }
  if (s.cur?.answered) d10Pick(); // ya contestado (se volvió a pintar la pantalla): pasa al siguiente
  const pillar = d10Pillar(s.pillarId);
  const ok = s.ids.filter(d10Ok).length;
  ws.innerHTML = `
    <div class="d10-top" style="${pc(pillar.color)}">
      ${ico(pillar.icon)}
      <div class="d10-top-txt"><b>${esc(shortName(pillar))}</b><span>${d10Count(s, ok)}</span>
        <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${s.ids.length}" aria-valuenow="${ok}"><div style="width:${s.ids.length ? Math.round((ok / s.ids.length) * 100) : 100}%"></div></div></div>
      <button class="icon-btn" id="d10-exit" type="button" aria-label="Salir de la tanda" title="Salir (se guarda lo aprobado)">✕</button>
    </div>
    <div class="card" id="d10-card" style="${pc(pillar.color)}"></div>`;
  document.getElementById("d10-exit").onclick = () => { sfx("click"); state.d10s = null; go("home"); };
  const card = document.getElementById("d10-card");
  if (!s.cur) d10End(card, pillar);
  else if (s.cur.phase === "learn") d10Learn(card);
  else d10Drill(card, ws);
}

function d10Learn(card) {
  const c = state.d10s.cur, m = c.mod;
  card.innerHTML = `
    <div class="d10-tech">${ico(m.icon)}<div><span class="level-pill">Nivel ${levelNum(m)}</span><h2>${esc(prName(m))}</h2></div></div>
    ${prOf(m.id) ? `<div class="pr-host">
      <p class="pr-idea">${esc(prIdea(m))}</p>
      ${prBlocksHtml(prOf(m.id), { examples: prOf(m.id).k === "hazlo" })}
      ${prOf(m.id).k === "hazlo" ? "" : `${prSceneHtml(prOf(m.id).e, prOf(m.id).n, prOf(m.id).k)}${prVersusHtml(prOf(m.id))}`}
    </div>` : `
    <div class="essence"><span class="essence-label">La idea en una frase</span>${esc(m.essence || m.theory[0])}</div>
    ${m.purpose ? `<p>${esc(m.purpose)}</p>` : ""}
    ${(m.protocol || []).length ? `<h3>Cómo se hace</h3><ol>${m.protocol.slice(0, 5).map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}`}
    <div class="row-actions">
      <button class="btn-primary" id="d10-test">${ico("bolt")} A practicar</button>
      ${prOf(m.id) ? `<button class="btn-secondary" id="d10-full">${ico("stopwatch")} Entrenamiento completo · ${prMins(prOf(m.id))} min</button>` : ""}
      <button class="btn-secondary" data-prof="lesson">${ico("sound")} Que el profesor me lo explique</button>
    </div>`;
  const full = document.getElementById("d10-full");
  if (full) full.onclick = () => { sfx("click"); prLaunch(m.id); };
  document.getElementById("d10-test").onclick = () => { sfx("click"); c.phase = "drill"; renderWorkspace(); window.scrollTo({ top: 0 }); };
}

/* Al resolver un ejercicio (de cualquier tipo): aprobado o al final de la tanda. */
async function d10Resolve(ws, ok, anchor, why, next) {
  const s = state.d10s, c = s.cur;
  reward(ok, anchor, { base: 20 });
  state.progress.drill_results[c.mod.id] = Boolean(state.progress.drill_results[c.mod.id]) || ok;
  s.queue.shift();
  let star = false;
  if (ok) { d10Approve(c.mod.id, c.idx); star = setMastery(c.mod.id, "named"); }
  else {
    s.queue.push(c.id);
    if (s.mode === "tech") s.tries[c.mod.id] = (s.tries[c.mod.id] || 0) + 1;
  }
  document.getElementById("d10-after").innerHTML = `
    <div class="explanation ${ok ? "good" : "bad"}">
      <strong>${ok ? `${ico("check")} Aprobado.` : `${ico("cross")} Casi. Vuelve al final de la tanda.`}</strong> ${why}
      ${star ? `<div class="gain">${ico("star")} Estrella 1 desbloqueada</div>` : ""}
    </div>
    <div class="row-actions" style="margin-top:12px;">
      <button class="btn-primary" id="d10-next">Siguiente ▶</button>
      <button class="btn-secondary" data-prof="explain">${ico("sound")} Que el profesor me lo explique</button>
    </div>`;
  document.getElementById("d10-next").onclick = next;
  document.onkeydown = (e) => { if (e.key === "Enter" && !["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(e.target.tagName)) { e.preventDefault(); next(); } };
  const top = ws.querySelector(".d10-top-txt");
  const n = s.ids.filter(d10Ok).length;
  if (top) {
    top.querySelector("span").textContent = d10Count(s, n);
    top.querySelector(".bar div").style.width = `${Math.round((n / s.ids.length) * 100)}%`;
  }
  await persistProgress();
  renderSidebar();
}

/* Ejercicio activo: armar, completar, responder, decir en voz alta… */
function d10Active(card, ws) {
  const s = state.d10s, c = s.cur;
  const type = s.mode === "tech" ? (prOf(c.mod.id)?.k === "hazlo" ? "recall" : "build") : prMixType(c.mod, c.idx);
  c.answered = false;
  c.act = type;
  card.innerHTML = `
    <div class="surprise-head"><button class="link-btn" id="d10-mod" type="button">${ico(c.mod.icon)} ${esc(prName(c.mod))}</button>${prModeToggleHtml()}</div>
    <p class="pr-kick">${esc(PR_ACT_NAMES[type] || "Responde tú")}</p>
    <div class="pr-host"></div>
    <div id="d10-after"></div>`;
  document.getElementById("d10-mod").onclick = () => { sfx("click"); go("module", { activeModuleId: c.mod.id, expandedPillar: s.pillarId }); };
  prBindMode(card, () => renderWorkspace());
  const next = () => { sfx("flip"); pfShut(); prHush(); d10Pick(); renderWorkspace(); window.scrollTo({ top: 0 }); };
  prAct(card.querySelector(".pr-host"), c.mod, type, c.drill, (ok, x) => {
    if (c.answered) return;
    c.answered = true;
    d10Resolve(ws, ok, x?.el || null, "", next);
  });
}

function d10Drill(card, ws) {
  if (!prClassic()) { d10Active(card, ws); return; }
  const s = state.d10s, c = s.cur, d = c.drill;
  const opts = shuffle(d.options.map((text, i) => ({ text, ok: i === d.correct_index })));
  c.answered = false;
  card.innerHTML = `
    <div class="surprise-head"><button class="link-btn" id="d10-mod" type="button">${ico(c.mod.icon)} ${esc(prName(c.mod))}</button>${prModeToggleHtml()}</div>
    <div class="scenario">${esc(d.scenario)}</div>
    <p><strong>${esc(d.question)}</strong></p>
    <div class="drill-options" id="d10-opts"></div>
    <div id="d10-after"></div>`;
  document.getElementById("d10-mod").onclick = () => { sfx("click"); go("module", { activeModuleId: c.mod.id, expandedPillar: s.pillarId }); };
  prBindMode(card, () => renderWorkspace());
  const box = document.getElementById("d10-opts");
  const next = () => { sfx("flip"); pfShut(); d10Pick(); renderWorkspace(); window.scrollTo({ top: 0 }); };
  opts.forEach((o, k) => {
    const b = document.createElement("button");
    b.className = "option-btn";
    b.textContent = `${k + 1}. ${o.text}`;
    b.onclick = async () => {
      if (c.answered) return;
      c.answered = true;
      [...box.children].forEach((ch, j) => { ch.disabled = true; if (opts[j].ok) ch.classList.add("correct"); else if (j === k) ch.classList.add("wrong"); });
      await d10Resolve(ws, o.ok, b, esc(d.explanation), next);
    };
    box.appendChild(b);
  });
  bindOptionKeys(box);
}

function d10End(card, pillar) {
  const s = state.d10s, st = d10Stats(pillar, s.mode), next = d10NextPillar(s.mode, pillar.id);
  const word = s.mode === "tech" ? "técnicas" : "ejercicios";
  const left = st.total - st.done;
  card.innerHTML = `
    <div class="d10-finish">
      ${pfImg("happy")}
      <h2>${st.full ? `Módulo completo: aprobaste ${s.mode === "tech" ? "las" : "los"} ${st.total} ${word}` : "Tanda aprobada"}</h2>
      <p class="muted">${st.full ? esc(shortName(pillar)) : `Llevas ${st.done} de ${st.total} ${word} de ${esc(shortName(pillar))}.`}</p>
      <div class="row-actions">
        ${next ? `<button class="btn-primary" data-start="${esc(next.id)}">${ico(next.icon)} Seguir con ${esc(shortName(next))}</button>` : ""}
        ${left ? `<button class="btn-secondary" data-start="${esc(pillar.id)}">Seguir en este módulo: ${left === 1 ? "falta 1" : `${Math.min(D10_SIZE, left)} más`}</button>` : ""}
        <button class="btn-secondary" id="d10-home">${ico("home")} Ir a la Base</button>
      </div>
    </div>`;
  card.querySelectorAll("[data-start]").forEach(b => { b.onclick = () => { sfx("click"); d10Start(b.dataset.start); }; });
  document.getElementById("d10-home").onclick = () => { sfx("click"); state.d10s = null; go("home"); };
  if (!s.cheered) { s.cheered = true; sfx("quest"); confetti(); }
}
