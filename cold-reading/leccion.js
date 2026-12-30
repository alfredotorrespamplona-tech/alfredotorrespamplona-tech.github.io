/* ---------- La lección de cada técnica ----------
   data/lecciones.json sale de data/lecciones/*.txt con practica_build.py. Por cada técnica:
     q = de qué trata · f = el concepto contado con sencillez (método Feynman, solo aquí)
     u = cómo se usa en la vida [[ámbito, uso]] · w = por qué sirve cada paso del ejemplo 1 (el de practica.json)
     s = ejemplo 2 resuelto [[lo que se dice o se hace, por qué]] · v = su escena (si no, la e2 de practica.json)
     b = el error más común [mal, por qué falla, bien] · g = gráficos [[tipo, título, …datos]] (grafico.js)
   «_modulos» lleva lo mismo para cada módulo. Aquí viven la pestaña Lección, los pasos «De qué va», «Caza el paso»,
   «Arréglala» y «Tu caso», y la explicación de cada módulo. */

const LEC_AREAS = {
  pareja: ["heart", "En pareja"], familia: ["home", "En familia"], hijos: ["home", "Con tus hijos"], casa: ["home", "En casa"],
  trabajo: ["clipboard", "En el trabajo"], negocio: ["chart", "En tu negocio"], ventas: ["chart", "Al vender"], compras: ["gift", "Al comprar"],
  dinero: ["gem", "Con el dinero"], amigos: ["party", "Con amigos"], calle: ["map", "En la calle"], citas: ["heart", "En una cita"],
  internet: ["globe", "En internet"], estudio: ["books", "Al estudiar"], entrevista: ["target", "En una entrevista"], publico: ["speech", "Al hablar en público"],
  salud: ["flame", "Con tu salud"], deporte: ["flame", "En el deporte"], tu: ["brain", "Contigo"], viaje: ["compass", "De viaje"],
  seguridad: ["lock", "Para cuidarte"], discusion: ["swords", "En una discusión"], telefono: ["speech", "Por teléfono"], equipo: ["cap", "Con tu equipo"]
};

function lecOf(id) { const l = state.lecciones?.[id]; return l && l.q ? l : null; }
function lecModule(pillarId) { return state.lecciones?._modulos?.[pillarId] || null; }
function lecArea(key) { return LEC_AREAS[key] || ["map", key.charAt(0).toUpperCase() + key.slice(1)]; }

/* La escena del ejemplo 2: la suya o la de «otra escena». */
function lecScene2(d, l) { return l.v || d.e2 || ""; }

/* ---------- Piezas ---------- */

function lecUsesHtml(u) {
  return `<ul class="lec-uses">${u.map(([a, t]) => { const [icon, name] = lecArea(a); return `<li>${ico(icon)}<div><b>${esc(name)}</b><span>${esc(t)}</span></div></li>`; }).join("")}</ul>`;
}

/* Un ejemplo línea a línea: lo que se dice (o se hace), qué paso es y qué está logrando. */
function lecLinesHtml(rows, parts) {
  return `<ol class="lec-lines">${rows.map((r, i) => `
    <li style="--sc:${PR_COLORS[i % 6]}">
      <span class="lec-step"><span class="pr-num">${i + 1}</span>${esc(r.t)}</span>
      <p class="lec-said">${estrMark(prTxt(r.s), parts)}</p>
      ${r.w ? `<p class="lec-why">${esc(r.w)}</p>` : ""}
    </li>`).join("")}</ol>`;
}

function lecRows1(d, l) { return d.st.map((s, i) => ({ t: s.t, s: s.s, w: l.w[i] })); }
function lecRows2(d, l) { return d.st.map((s, i) => ({ t: s.t, s: l.s[i]?.[0] || "", w: l.s[i]?.[1] })); }

function lecErrorHtml(b, k, parts) {
  return `
    <div class="pr-versus">
      <div class="pr-say bad"><small>${ico("cross")} Así falla</small><p>${prTxt(b[0])}</p></div>
      <div class="pr-say good"><small>${ico("check")} Así funciona</small><p>${estrMark(prTxt(b[2]), parts)}</p></div>
    </div>
    <p class="pr-why"><b>¿Por qué?</b> ${esc(b[1])}</p>`;
}

/* Más escenas del módulo, ya resueltas y explicadas. */
function lecMoreExamples(mod) {
  return drillsOf(mod).filter(x => x.scenario.length > 25 && !/evidencia|definici[oó]n|raz[oó]n|qui[eé]n (cre|inv|dij)|qu[eé] es |para qu[eé]|cierto|verdad|fals/i.test(x.question) && !/evidencia/i.test(x.scenario)).slice(0, 8);
}

/* ---------- Pestaña «Lección» ---------- */

/* La teoría de la técnica como en los cerebros (data/libro): «## título», párrafos, «- » listas, «> » ejemplos, **negrita** y *cursiva*. */
function libOf(id) { return state.lecciones?._libro?.[id] || ""; }
function libInline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>"); }
function libHtml(text, parts) {
  const out = [];
  let list = null, ex = null;
  const flush = () => {
    if (list) out.push(`<ul class="lib-ul">${list.map(t => `<li>${libInline(t)}</li>`).join("")}</ul>`);
    if (ex) out.push(`<div class="lib-ex">${ex.map(t => `<p>${estrMark(libInline(t), parts)}</p>`).join("")}</div>`);
    list = ex = null;
  };
  for (const raw of text.split("\n")) {
    const s = raw.trim();
    if (s.startsWith("- ")) { if (ex) flush(); (list ||= []).push(s.slice(2)); continue; }
    if (s.startsWith(">")) { if (list) flush(); (ex ||= []).push(s.replace(/^>\s?/, "")); continue; }
    flush();
    if (s.startsWith("## ")) out.push(`<h5 class="lib-h">${libInline(s.slice(3))}</h5>`);
    else if (s) out.push(`<p class="lec-p">${libInline(s)}</p>`);
  }
  flush();
  return `<section class="lec-sec lib"><h4>${ico("books")} Teoría</h4>${out.join("")}</section>`;
}
function libSpeech(text) {
  return text.split("\n").map(s => s.trim().replace(/^(## |- |>\s?)/, "").replace(/\*/g, "")).filter(Boolean).map(s => s.replace(/([^.!?…:»])$/, "$1."));
}

function lecIntroHtml(l, id) {
  const fig = id ? fgFigure(id) : "";
  const lib = id ? libOf(id) : "";
  return `
    ${lib ? libHtml(lib, estrParts(prOf(id)?.f)) : `<section class="lec-sec"><h4>${ico("question")} De qué trata</h4><p class="lec-p">${esc(l.q)}</p></section>
    <section class="lec-sec lec-concept"><h4>${ico("bulb")} La idea, explicada fácil</h4><p class="lec-p">${esc(l.f)}</p></section>`}
    ${fig || l.g?.length ? `<section class="lec-sec"><h4>${ico("chart")} Míralo</h4>${fig}${l.g?.length ? gfHtml(l.g) : ""}</section>` : ""}
    <section class="lec-sec"><h4>${ico("map")} Para qué la usas en la vida</h4>${lecUsesHtml(l.u)}</section>`;
}

function lecHtml(mod) {
  const d = prOf(mod.id), l = lecOf(mod.id);
  if (!d || !l) return "";
  const doing = d.k === "hazlo", more = lecMoreExamples(mod);
  return `
    <div class="card lec">
      <div class="lec-top"><h3>${esc(d.n)}</h3><button type="button" class="btn-secondary lec-hear">${ico("sound")} Escuchar la lección</button></div>
      ${rsBanner(mod.id)}
      ${lecIntroHtml(l, mod.id)}
      <section class="lec-sec"><h4>${ico(doing ? "stopwatch" : "speech")} ${doing ? "Cómo se hace y por qué" : "Ejemplo 1, explicado línea a línea"}</h4>
        ${doing ? "" : `${prSceneHtml(d.e, d.n, d.k)}<p class="lec-bad">${ico("cross")} <span>Casi todos hacen esto: <q>${prTxt(d.x)}</q></span></p>`}
        ${doing ? gfDurations(d) : ""}
        ${lecLinesHtml(lecRows1(d, l), estrParts(d.f))}
        ${doing ? gfGain(prData().t[mod.id], d.q) : ""}
      </section>
      <section class="lec-sec"><h4>${ico("sparkles")} ${doing ? "Así lo hizo otra persona" : "Ejemplo 2, en otra situación"}</h4>
        ${prSceneHtml(lecScene2(d, l), `${d.n}2`, d.k)}
        ${lecLinesHtml(lecRows2(d, l), estrParts(d.f))}
      </section>
      <section class="lec-sec"><h4>${ico("warning")} El error más común</h4>${lecErrorHtml(l.b, d.k, estrParts(d.f))}</section>
      ${more.length ? `<details class="pr-more-details lec-more"><summary>${ico("books")} ${more.length} ejemplos más, resueltos</summary><ol class="lec-ex">${more.map(x => `
        <li><p>${esc(x.scenario)}</p><p class="lec-ans">${ico("check")} <span>${estrMark(esc(x.options[x.correct_index]), estrParts(d.f))}</span></p><p class="lec-why">${esc(x.explanation)}</p></li>`).join("")}</ol></details>` : ""}
      <p class="pr-bigmission">${ico("map")} <span><small>Tu misión</small>${esc(d.m)}</span></p>
      <div class="row-actions lec-go">
        <button type="button" class="btn-primary pr-ficha-go">${ico("bolt")} Entrenarla · ${prMins(d)} min</button>
        <button type="button" class="btn-secondary lec-life">${ico("notebook")} Aplicarla a mi caso</button>
      </div>
      <div class="pr-host lec-life-slot"></div>
    </div>`;
}

function lecBind(host, mod) {
  const root = host.querySelector(".lec");
  if (!root) return;
  root.querySelector(".pr-ficha-go").onclick = () => { sfx("click"); prLaunch(mod.id); };
  const hear = root.querySelector(".lec-hear");
  const idle = () => { hear.innerHTML = `${ico("sound")} Escuchar la lección`; hear.dataset.on = ""; };
  hear.onclick = () => {
    if (hear.dataset.on) { prHush(); idle(); return; }
    hear.dataset.on = "1";
    hear.innerHTML = `${ico("mute")} Parar`;
    prSpeak(lecSpeech(mod).join(" "), { rate: 0.97, onend: idle });
  };
  root.querySelector(".lec-life").onclick = (e) => {
    sfx("click");
    e.currentTarget.remove();
    const slot = root.querySelector(".lec-life-slot");
    lecLife(slot, mod, () => {});
    slot.scrollIntoView({ behavior: "smooth", block: "start" });
  };
}

/* La lección contada en voz alta. */
function lecSpeech(mod) {
  const d = prOf(mod.id), l = lecOf(mod.id);
  if (!d || !l) return [];
  const end = (s) => String(s).trim().replace(/([^.!?…])$/, "$1.");
  const N = ["Uno", "Dos", "Tres", "Cuatro", "Cinco", "Seis"];
  const lib = libOf(mod.id);
  const out = [`${d.n}.`, ...(lib ? libSpeech(lib) : [end(l.q), "Para entenderlo fácil.", end(l.f)]), "¿Y para qué la usas?", ...l.u.map(([a, t]) => `${lecArea(a)[1]}: ${end(t)}`)];
  if (d.k === "hazlo") out.push("Se hace así.", ...d.st.map((s, i) => `${N[i]}. ${end(s.s)} ${end(l.w[i] || "")}`));
  else out.push("Un ejemplo.", end(d.e), ...d.st.map((s, i) => `${N[i]}: ${end(s.t)} ${prSpoken(s.s) ? `Dices: «${prSpoken(s.s).replace(/[.…]+$/, "")}».` : ""} ${end(l.w[i] || "")}`));
  out.push("Otro ejemplo.", end(lecScene2(d, l)), ...l.s.map(x => `${end(prSpoken(x[0]) || x[0])} ${end(x[1] || "")}`));
  out.push("Cuidado con el error más común.", end(l.b[1]), `Tu misión: ${end(d.m)}`);
  return out;
}

/* ---------- Ejercicios nuevos ---------- */

/* Caza el paso: un ejemplo resuelto llega desordenado; dices qué paso es cada trozo y ves qué está logrando. */
function lecSpot(host, mod, done) {
  const d = prOf(mod.id), l = lecOf(mod.id);
  const rows = lecRows2(d, l);
  const order = shuffle(rows.map((_, i) => i));
  let at = 0, bad = 0, missed = false;
  host.innerHTML = `
    ${prSceneHtml(lecScene2(d, l), `${d.n}2`, d.k)}
    <p class="pr-q">Alguien aplicó la técnica aquí. ¿Qué paso es cada trozo?</p>
    <div class="lec-hunt"></div>
    <div class="pr-chips lec-steps">${d.st.map((s, i) => `<button type="button" class="pr-chip" style="--sc:${PR_COLORS[i % 6]}" data-i="${i}">${esc(s.t)}</button>`).join("")}</div>
    <p class="pr-tip" role="status" aria-live="polite"></p>
    <div class="pr-post"></div>`;
  const hunt = host.querySelector(".lec-hunt"), tip = host.querySelector(".pr-tip");
  const paint = () => { hunt.innerHTML = `<p class="pr-rounds">Trozo ${at + 1} de ${rows.length}</p><p class="pr-card lec-piece">${prTxt(rows[order[at]].s)}</p>`; };
  paint();
  host.querySelectorAll(".lec-steps button").forEach(b => {
    b.onclick = () => {
      const i = order[at], same = Number(b.dataset.i) === i || rows[Number(b.dataset.i)].s === rows[i].s;
      if (!same) {
        if (!missed) bad += 1;
        missed = true;
        sfx("bad");
        b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
        tip.className = "pr-tip bad";
        tip.textContent = `No: pista, ese trozo logra esto… ${rows[i].w || ""}`;
        return;
      }
      missed = false;
      sfx(at === rows.length - 1 ? "ok" : "flip");
      tip.className = "pr-tip good";
      tip.textContent = `Sí: ${d.st[i].t}. ${rows[i].w || ""}`;
      at += 1;
      if (at < rows.length) { paint(); return; }
      host.querySelector(".lec-steps").remove();
      hunt.remove();
      tip.className = `pr-tip ${bad ? "" : "good"}`;
      tip.textContent = bad ? "Ya los tienes todos. Mira el ejemplo completo:" : "¡Todos a la primera! Mira el ejemplo completo:";
      host.querySelector(".pr-post").innerHTML = lecLinesHtml(rows, estrParts(d.f));
      done(bad <= 1, { bad });
    };
  });
}

/* Arréglala: ves el error típico, lo corriges tú y comparas. */
function lecFix(host, mod, done) {
  const d = prOf(mod.id), l = lecOf(mod.id), [mal, falla, bien] = l.b;
  const doing = d.k === "hazlo" || d.k === "mira";
  host.innerHTML = `
    <p class="pr-lead">Alguien usó mal «${esc(d.n)}». Encuentra el fallo y arréglalo.</p>
    <div class="pr-say bad"><small>${ico("cross")} Lo que ${doing ? "hizo" : "dijo"}</small><p>${prTxt(mal)}</p></div>
    <label class="pr-q" for="lec-fix">${doing ? "¿Qué harías tú?" : "¿Cómo lo dirías tú?"}</label>
    <textarea id="lec-fix" rows="3" placeholder="Tu versión arreglada…"></textarea>
    <details class="pr-hint"><summary>${ico("bulb")} Ver los pasos</summary>${prBlocksHtml(d, { examples: false })}</details>
    <p class="pr-tip" role="status" aria-live="polite"></p>
    <div class="row-actions pr-acts"><button type="button" class="btn-primary pr-ok">${ico("check")} Comprobar</button>${prMicHtml("lec-fix")}</div>
    <div class="pr-post"></div>`;
  prBindMics(host);
  const ta = host.querySelector("#lec-fix");
  host.querySelector(".pr-ok").onclick = () => {
    const mine = ta.value.trim(), tip = host.querySelector(".pr-tip");
    if (mine.length < 4) { tip.className = "pr-tip bad"; tip.textContent = "Escribe tu versión, aunque sea corta."; ta.focus(); return; }
    prHush();
    sfx("flip");
    tip.textContent = "";
    ta.readOnly = true;
    host.querySelector(".pr-acts").remove();
    host.querySelector(".pr-hint")?.remove();
    const post = host.querySelector(".pr-post");
    post.innerHTML = `
      <p class="pr-why"><b>El fallo:</b> ${esc(falla)}</p>
      <div class="pr-say good"><small>${ico("check")} Una buena versión</small><p>${prEx(bien, d)}</p></div>
      <div class="pr-coach-slot"></div>
      <p class="pr-q">¿Arreglaste el fallo?</p>
      <div class="pr-grades">
        <button type="button" data-g="2">${ico("star")} Sí</button>
        <button type="button" data-g="1">${ico("bulb")} A medias</button>
        <button type="button" data-g="0">${ico("repeat")} No lo vi</button>
      </div>`;
    prCoach(post.querySelector(".pr-coach-slot"), mod, d, `Hay que corregir este intento fallido: ${mal} (falla porque: ${falla})`, mine);
    post.querySelectorAll("[data-g]").forEach(b => {
      b.onclick = () => {
        post.querySelectorAll("[data-g]").forEach(x => { x.disabled = true; x.classList.toggle("on", x === b); });
        done(Number(b.dataset.g) > 0, { text: mine, el: b });
      };
    });
    post.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
}

/* Tu caso: eliges dónde la vas a usar y te escribes el guion para esa situación de verdad. */
function lecLife(host, mod, done) {
  const d = prOf(mod.id), l = lecOf(mod.id), rec = prRec(mod.id);
  let area = "";
  host.innerHTML = `
    <p class="pr-q">¿Dónde la quieres usar tú?</p>
    <div class="pr-chips">${[...l.u.map(([a]) => a), "otra"].map(a => `<button type="button" class="pr-chip" data-a="${esc(a)}" aria-pressed="false">${a === "otra" ? "En otra cosa" : esc(lecArea(a)[1])}</button>`).join("")}</div>
    <p class="pr-tip lec-idea"></p>
    <label class="pr-q" for="lec-case">Cuenta tu situación: qué pasa y con quién.</label>
    <textarea id="lec-case" rows="2" placeholder="${d.k === "hazlo" ? "Antes de hablar con mi jefe me pongo muy nervioso…" : "Mi hermano siempre llega tarde y…"}"></textarea>
    <div class="lec-plan" hidden>
      <p class="pr-q">${d.k === "hazlo" ? "¿Cuándo y dónde harás cada paso?" : "Escribe qué dirás o harás en cada paso."}</p>
      <div class="pr-fields">${d.st.map((s, i) => `
        <div class="pr-field" style="--sc:${PR_COLORS[i % 6]}"><label for="lec-p${i}"><span class="pr-num">${i + 1}</span> ${esc(s.t)}</label><p class="pr-ex">Por ejemplo: ${prEx(s.s, d)}</p><textarea id="lec-p${i}" rows="2" placeholder="En tu caso…"></textarea></div>`).join("")}</div>
    </div>
    <p class="pr-tip lec-msg" role="status" aria-live="polite"></p>
    <div class="row-actions"><button type="button" class="btn-primary pr-ok">Seguir ▶</button>${prMicHtml("lec-case")}</div>
    <div class="pr-post"></div>`;
  prBindMics(host);
  const plan = host.querySelector(".lec-plan"), msg = host.querySelector(".lec-msg"), ok = host.querySelector(".pr-ok");
  host.querySelectorAll("[data-a]").forEach(b => {
    b.onclick = () => {
      sfx("click");
      area = b.dataset.a;
      host.querySelectorAll("[data-a]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      const use = l.u.find(([a]) => a === area);
      host.querySelector(".lec-idea").textContent = use ? `Por ejemplo: ${use[1]}` : "";
    };
  });
  ok.onclick = () => {
    const what = host.querySelector("#lec-case").value.trim();
    msg.className = "pr-tip lec-msg bad";
    if (what.length < 8) { msg.textContent = "Cuenta tu situación en una frase."; host.querySelector("#lec-case").focus(); return; }
    if (plan.hidden) { plan.hidden = false; msg.textContent = ""; ok.innerHTML = `${ico("save")} Guardar mi guion`; sfx("flip"); plan.querySelector("textarea").focus(); return; }
    const parts = d.st.map((_, i) => host.querySelector(`#lec-p${i}`).value.trim());
    const miss = parts.findIndex(x => x.length < 2);
    if (miss >= 0) { msg.textContent = `Te falta el paso ${miss + 1}: ${d.st[miss].t}.`; host.querySelector(`#lec-p${miss}`).focus(); return; }
    msg.textContent = "";
    rec.caso = { what: what.slice(0, 240), area, parts: parts.map(x => x.slice(0, 240)), at: today() };
    rec.mine = parts.join(" ").slice(0, 600);
    saveSoon();
    sfx("ok");
    ok.parentElement.remove();
    host.querySelectorAll("textarea").forEach(t => { t.readOnly = true; });
    host.querySelector(".pr-post").innerHTML = `
      <div class="pr-say good"><small>${ico("check")} Tu guion, guardado</small><p>${prMixHtml(parts)}</p></div>
      <div class="pr-coach-slot"></div>
      <p class="pr-why">Léelo en voz alta una vez y úsalo hoy. Lo tienes siempre en la pestaña Misión de esta técnica.</p>`;
    prCoach(host.querySelector(".pr-coach-slot"), mod, d, what, parts.join(" "));
    done(true, { text: parts.join(" ") });
  };
}

/* Tu guion guardado (pestaña Misión). */
function lecCaseHtml(mod) {
  const d = prOf(mod.id), c = prData().t[mod.id]?.caso;
  if (!d || !c) return "";
  return `<div class="card lec-case"><h3>${ico("notebook")} Tu guion</h3><p class="muted">${esc(c.what)}</p>${lecLinesHtml(d.st.map((s, i) => ({ t: s.t, s: c.parts[i] || "" })))}</div>`;
}

/* ---------- El módulo: qué es, para qué sirve y un caso explicado ---------- */

function lecModuleHtml(pillar) {
  const l = lecModule(pillar.id), lib = libOf(`mp_${pillar.id}`);
  if (!l) return "";
  return `
    <details class="card lec lec-mod" ${pillar.modules.some(m => prDone(m.id)) ? "" : "open"}>
      <summary><h3>${ico("question")} De qué trata y cómo te cambia la vida</h3></summary>
      ${lib ? libHtml(lib) : `<p class="lec-p">${esc(l.q)}</p>
      <section class="lec-sec lec-concept"><h4>${ico("bulb")} La idea, explicada fácil</h4><p class="lec-p">${esc(l.f)}</p></section>`}
      ${gfHtml(l.g)}
      <section class="lec-sec"><h4>${ico("map")} Para qué lo usas en la vida</h4>${lecUsesHtml(l.u)}</section>
      <section class="lec-sec"><h4>${ico("speech")} Un caso, explicado</h4><p class="pr-bub">${esc(l.v)}</p>${lecLinesHtml(l.s.map(x => ({ t: x[0], s: x[1], w: x[2] })))}</section>
    </details>`;
}

/* ---------- Pasos del entrenamiento ---------- */

Object.assign(PR_PLAY, {
  idea(host, c) {
    const l = lecOf(c.mod.id);
    if (!l) { host.innerHTML = `<p class="pr-lead">${esc(c.d.c)}</p>`; c.ready(); return; }
    host.innerHTML = `<div class="lec">${lecIntroHtml(l, c.mod.id)}</div>`;
    c.ready("Entendido, a practicar ▶");
  },
  spot(host, c) { if (lecOf(c.mod.id)) lecSpot(host, c.mod, () => c.ready()); else { host.innerHTML = prBlocksHtml(c.d); c.ready(); } },
  fix(host, c) { if (lecOf(c.mod.id)) lecFix(host, c.mod, () => c.ready()); else { host.innerHTML = prBlocksHtml(c.d); c.ready(); } },
  life(host, c) { if (lecOf(c.mod.id)) lecLife(host, c.mod, () => c.ready()); else { host.innerHTML = prBlocksHtml(c.d); c.ready(); } }
});
