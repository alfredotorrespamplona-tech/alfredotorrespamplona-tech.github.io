/* ---------- Entrenar: aprender haciendo ----------
   Cada técnica tiene su práctica en data/practica.json (sale de data/practica/*.txt con practica_build.py):
     n = nombre llano · c = la idea sin tecnicismos · st = pasos de la fórmula [{t: paso, s: ejemplo, d: segundos}]
     e = escena · x = lo que casi todos contestan · e2 = escena nueva · f = arranques · m = misión · q = qué se mide
     k = tipo: habla (decir), mira (observar y pensar), hazlo (ejercicio guiado), voz (decirlo con la voz)
   Aquí viven: el entrenamiento guiado (stageTrain), la ficha, las misiones reales, las actividades sueltas que usan
   «Reto», «Tus 10» y «Sorpresa» (prAct), la chuleta y la prueba final de cada módulo. */

const PR_COLORS = ["#ffd23f", "#38c6ff", "#ff8ac0", "#3ef08a", "#c9a6ff", "#ffa257"];

const PR_KINDS = {
  habla: { icon: "speech", label: "Para decir", mins: 6 },
  mira: { icon: "eye", label: "Para observar y pensar", mins: 5 },
  hazlo: { icon: "stopwatch", label: "Ejercicio guiado", mins: 4 },
  voz: { icon: "sound", label: "Para tu voz", mins: 5 }
};

const PR_FLOW = {
  habla: ["idea", "try", "learn", "build", "fill", "spot", "fix", "aloud", "live", "life", "mission"],
  mira: ["idea", "try", "learn", "build", "fill", "spot", "fix", "hard", "life", "mission"],
  hazlo: ["idea", "measure", "guided", "after", "spot", "fix", "recall", "mission"],
  voz: ["idea", "rec", "learn", "build", "aloud", "fill", "spot", "fix", "rec2", "mission"],
  quick: ["recall", "fill"],
  quickHazlo: ["recall", "guided"]
};

const PR_STEPS = {
  idea: ["De qué va", "bulb"],
  spot: ["Caza el paso", "search"],
  fix: ["Arréglala", "repeat"],
  life: ["Aplícala a tu caso", "notebook"],
  try: ["Prueba tú primero", "target"],
  learn: ["Aprende la fórmula", "bulb"],
  build: ["Ármala", "package"],
  recall: ["Recuérdala", "brain"],
  fill: ["Úsala en otra escena", "notebook"],
  aloud: ["Dila en voz alta", "sound"],
  live: ["Ponte a prueba", "swords"],
  hard: ["Sin ayuda", "swords"],
  compare: ["Antes y ahora", "chart"],
  measure: ["¿Cómo estás ahora?", "chart"],
  guided: ["Hazlo conmigo", "stopwatch"],
  after: ["¿Qué cambió?", "chart"],
  rec: ["Grábate como te salga", "sound"],
  rec2: ["Grábate otra vez", "sound"],
  mission: ["Llévala a tu vida", "map"]
};

/* En estas dos, la formulación de la pregunta solo tiene sentido viendo las opciones. */
const PR_NEEDS_OPTIONS = /^\s*(elige|marca|escoge|señala)|cu[aá]l(es)? de|de est[ao]s|opci[oó]n|siguiente|respuesta aplica|verdader|fals[ao]\b/i;

const PR_TWISTS = [
  "Te contestan: «No me convence».", "Se quedan callados y te miran.", "Te interrumpen: «Sí, sí, pero…».",
  "Cambian de tema.", "Te dicen: «¿Y eso por qué?».", "Te contestan: «Déjame pensarlo».",
  "Te dicen: «Ahora no tengo tiempo».", "Suspiran y miran el móvil.", "Te dicen: «¿Y si no quiero?»."
];

const PRX = { sr: null, mr: null, stream: null, timers: new Set(), clips: {} };

/* ---------- Datos ---------- */

function prOf(id) { const d = state.practica?.[id]; return d && Array.isArray(d.st) ? d : null; }

function prData() {
  const p = state.progress;
  if (!p.practica || typeof p.practica !== "object") p.practica = {};
  const d = p.practica;
  if (!d.t || typeof d.t !== "object") d.t = {};
  if (!d.boss || typeof d.boss !== "object") d.boss = {};
  return d;
}

function prRec(id) { const t = prData().t; return t[id] || (t[id] = {}); }
function prDone(id) { return (prData().t[id]?.n || 0) > 0; }
function prName(mod) { return prOf(mod.id)?.n || mod.title; }
function prIdea(mod) { return prOf(mod.id)?.c || mod.essence || mod.theory?.[0] || ""; }
function prRunning(id) { return prData().run?.mod === id; }
function prClassic() { return prData().classic === true; }

function prMins(d) {
  return d.k === "hazlo" ? Math.max(2, Math.round(d.st.reduce((a, s) => a + (s.d || 0), 0) / 60) + 1) : PR_KINDS[d.k].mins;
}

function prHash(s) { return [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); }
function prPick(list) { return list[Math.floor(Math.random() * list.length)]; }

/* ---------- Texto: entre paréntesis va lo que se hace, no lo que se dice ---------- */

function prTxt(s) { return esc(s).replace(/\(([^()]*)\)/g, '<em class="pr-do">$1</em>'); }
/* Las piezas de la fórmula (d.f) que aparecen en un ejemplo se subrayan y resaltan, para aprender la estructura. */
function estrParts(f) {
  return (f || []).flatMap(x => x.replace(/\([^()]*\)/g, " ").split("…"))
    .map(y => y.replace(/^[\s¿¡?!.,;:«»"]+|[\s¿¡?!.,;:«»"]+$/g, "")).filter(y => (y.match(/[\p{L}\p{N}]/gu) || []).length >= 3);
}
function estrMark(html, parts) {
  if (!parts?.length) return html;
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${parts.map(p => esc(p).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).sort((a, b) => b.length - a.length).join("|")})(?![\\p{L}\\p{N}])`, "giu");
  return html.split(/(<[^>]+>)/).map(x => x.startsWith("<") ? x : x.replace(re, '<mark class="estr">$1</mark>')).join("");
}
function prEx(s, d) { return estrMark(prTxt(s), estrParts(d?.f)); }
function prSpoken(s) { return String(s || "").replace(/\([^()]*\)/g, " ").replace(/…/g, "... ").replace(/\s+/g, " ").trim(); }
function prWords(s) { return srchNorm(prSpoken(s)).split(/[^a-z0-9ñ]+/).filter(w => w.length > 2); }

/* ---------- Sonido: hablar, escuchar y grabar ---------- */

function prStop(id) { clearTimeout(id); PRX.timers.delete(id); }
function prLater(fn, ms) { const id = setTimeout(() => { PRX.timers.delete(id); fn(); }, ms); PRX.timers.add(id); return id; }

/* Calla, deja de escuchar y para los relojes. Se llama al cambiar de pantalla o de paso. */
function prHush() {
  PRX.timers.forEach(clearTimeout);
  PRX.timers.clear();
  if (PRX.sr) { const r = PRX.sr; PRX.sr = null; r.onend = null; r.onresult = null; try { r.abort(); } catch { /* ya parado */ } }
  if (PRX.mr) { const r = PRX.mr; PRX.mr = null; r.onstop = null; try { r.stop(); } catch { /* ya parado */ } }
  if (PRX.stream) { PRX.stream.getTracks().forEach(t => t.stop()); PRX.stream = null; }
  if (PRX.talking && window.speechSynthesis) { PRX.talking = false; speechSynthesis.cancel(); }
}

function prSpeak(text, { rate = 1, onend = null } = {}) {
  const t = prSpoken(text);
  if (!t || !window.speechSynthesis) { if (onend) onend(); return; }
  pfShut();
  speechSynthesis.cancel();
  PRX.talking = true;
  setTimeout(() => {
    if (!PRX.talking) return;
    const u = vozUtter(t.replace(/[«»]/g, ""), { rate });
    u.onend = () => { if (onend) onend(); };
    PRX.utt = u;
    speechSynthesis.speak(u);
  }, 60);
}

function prCanListen() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function prCanRecord() { return !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder); }

function prQuiet() {
  pfShut();
  PF.rec?.cancel();
  if (typeof vzHush === "function") vzHush();
  prHush();
}

/* Escucha una frase y la pasa a texto. onEnd(texto, error). */
function prListen(onText, onEnd) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { onEnd("", "none"); return; }
  prQuiet();
  const r = new SR();
  let text = "", failed = "";
  r.lang = /^es/i.test(navigator.language || "") ? navigator.language : "es-ES";
  r.interimResults = true;
  r.continuous = false;
  r.onresult = (e) => { text = [...e.results].map(x => x[0].transcript).join(" ").trim(); onText(text); };
  r.onerror = (e) => { failed = e.error; };
  r.onend = () => { PRX.sr = null; onEnd(text, failed); };
  PRX.sr = r;
  try { r.start(); } catch { PRX.sr = null; onEnd("", "busy"); }
}

function prListenError(code) {
  if (code === "not-allowed" || code === "service-not-allowed") return "No tengo permiso para usar el micrófono. Puedes escribirlo o decirlo y pulsar «Ya lo dije».";
  if (code === "network") return "Para escucharte necesito internet. Dilo en voz alta y pulsa «Ya lo dije».";
  return "No te oí bien. Prueba otra vez o pulsa «Ya lo dije».";
}

function prMicHtml(id) {
  return prCanListen() ? `<button type="button" class="pr-mic" data-mic="${id}" aria-label="Dictar con el micrófono" title="Díctalo">${ico("sound")}<span>Dictar</span></button>` : "";
}

function prBindMics(host) {
  host.querySelectorAll("[data-mic]").forEach(b => {
    b.onclick = () => {
      const ta = host.querySelector(`#${b.dataset.mic}`);
      if (PRX.sr) { PRX.sr.stop(); return; }
      const base = ta.value.trim() ? ta.value.replace(/\s*$/, " ") : "";
      b.classList.add("on");
      b.querySelector("span").textContent = "Te escucho…";
      prListen((t) => { ta.value = base + t; ta.dispatchEvent(new Event("input")); }, (t, err) => {
        b.classList.remove("on");
        b.querySelector("span").textContent = "Dictar";
        if (!t && err && err !== "aborted") toast("Micrófono", prListenError(err).replace(" y pulsar «Ya lo dije»", ""), "", "sound");
      });
    };
  });
}

/* ---------- Piezas visuales ---------- */

function prFace(id, mood) {
  const boy = prHash(id) % 2 === 0;
  const m = mood || ["seria", "curiosa", "neutral", "queja", "analitica", "insegura"][prHash(id) % 6];
  return `<img class="pr-face" src="icons/ui/face_${boy ? "" : "b_"}${m}.webp" alt="" draggable="false">`;
}

/* La escena. Si acaba en algo que te dicen «entre comillas», sale como un mensaje. */
function prSceneHtml(text, id, k) {
  const own = /^(le |les )?(dices|piensas|crees|sueles|te dices|quieres decir)\b/i.test(text);
  const m = (k === "habla" || k === "voz") && !own && text.match(/^(.*?)[\s:,]*«([^«»]+)»\.?$/);
  return `
    <div class="pr-scene">
      ${prFace(id)}
      <div>${m ? `${m[1] ? `<p class="pr-ctx">${esc(m[1])}:</p>` : ""}<p class="pr-bub">${esc(m[2])}</p>` : `<p class="pr-bub">${esc(text)}</p>`}</div>
    </div>`;
}

function prBlocksHtml(d, { shown = d.st.length, examples = true, why = null } = {}) {
  return `<ol class="pr-blocks">${d.st.map((s, i) => `
    <li style="--sc:${PR_COLORS[i % 6]}" class="${i < shown ? "" : "off"}">
      <span class="pr-num">${i + 1}</span>
      <div><b>${i < shown ? esc(s.t) : "¿?"}</b>${examples && i < shown ? `<span>${prEx(s.s, d)}</span>` : ""}${why?.[i] && i < shown ? `<em class="lec-why">${esc(why[i])}</em>` : ""}</div>
    </li>`).join("")}</ol>`;
}

function prMixHtml(parts) {
  return parts.map((p, i) => `<span class="pr-hl" style="--sc:${PR_COLORS[i % 6]}">${prTxt(p)}</span>`).join(" ");
}

function prVersusHtml(d) {
  return `
    <div class="pr-versus">
      <div class="pr-say bad"><small>${ico("cross")} Lo que casi todos hacen</small><p>${prTxt(d.x)}</p></div>
      <div class="pr-say good"><small>${ico("check")} Con la fórmula</small><p>${prMixHtml(d.st.map(s => s.s))}</p></div>
    </div>`;
}

function prScaleHtml(label) {
  return `
    <p class="pr-q">${esc(label)}</p>
    <div class="pr-scale" role="group" aria-label="${esc(label)}">${Array.from({ length: 11 }, (_, n) => `<button type="button" data-n="${n}">${n}</button>`).join("")}</div>
    <div class="pr-scale-ends"><span>0 = nada</span><span>10 = muchísimo</span></div>`;
}

function prBindScale(host, cb) {
  host.querySelectorAll(".pr-scale button").forEach(b => {
    b.onclick = () => {
      sfx("click");
      host.querySelectorAll(".pr-scale button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      cb(Number(b.dataset.n));
    };
  });
}

/* ---------- Actividades (las usan el entrenamiento, Tus 10, el Reto y la Sorpresa) ----------
   Cada una pinta en host y llama a done(ok, datos) una sola vez cuando el alumno la termina. */

/* Ármala: toca las piezas en orden. hard = sin ver el nombre de los pasos. */
function prBuild(host, d, { hard = false } = {}, done) {
  const doing = d.k === "hazlo";
  const text = (s) => doing ? s.t : s.s;
  const decoy = !doing && d.x && !d.st.some(s => s.s === d.x) ? d.x : "";
  let pool = shuffle([...d.st.map(text), ...(decoy ? [decoy] : [])]);
  if (pool.length > 1 && pool.every((p, i) => p === (d.st[i] ? text(d.st[i]) : decoy))) pool = [...pool.slice(1), pool[0]];
  let at = 0, bad = 0;
  host.innerHTML = `
    ${doing ? "" : prSceneHtml(d.e, d.n, d.k)}
    <p class="pr-q">${doing ? "¿En qué orden se hace? Toca los pasos del primero al último." : `Toca las piezas en orden.${decoy ? " Ojo: hay una que sobra." : ""}`}</p>
    <ol class="pr-slots">${d.st.map((s, i) => `<li style="--sc:${PR_COLORS[i % 6]}" class="${i ? "" : "next"}"><span class="pr-num">${i + 1}</span><div>${hard || doing ? "" : `<b>${esc(s.t)}</b>`}<span class="pr-slot-txt"></span></div></li>`).join("")}</ol>
    <div class="pr-pool">${pool.map((p, i) => `<button type="button" class="pr-piece" data-i="${i}">${prTxt(p)}</button>`).join("")}</div>
    <p class="pr-tip" role="status" aria-live="polite"></p>`;
  const tip = host.querySelector(".pr-tip");
  const slots = [...host.querySelectorAll(".pr-slots li")];
  host.querySelectorAll(".pr-piece").forEach(b => {
    b.onclick = () => {
      const p = pool[Number(b.dataset.i)];
      if (p === text(d.st[at])) {
        sfx(at === d.st.length - 1 ? "ok" : "flip");
        slots[at].classList.add("full");
        slots[at].classList.remove("next");
        slots[at].querySelector(".pr-slot-txt").innerHTML = prTxt(p);
        if (hard) slots[at].querySelector("div").insertAdjacentHTML("afterbegin", doing ? "" : `<b>${esc(d.st[at].t)}</b>`);
        b.remove();
        at += 1;
        tip.textContent = "";
        tip.className = "pr-tip";
        if (at < d.st.length) { slots[at].classList.add("next"); return; }
        host.querySelectorAll(".pr-piece").forEach(x => { x.disabled = true; x.classList.add("out"); });
        tip.textContent = bad ? `¡Armada! Con ${bad === 1 ? "1 fallo" : `${bad} fallos`}. La próxima te sale del tirón.` : "¡Armada a la primera!";
        tip.className = "pr-tip good";
        done(bad <= 1, { bad });
        return;
      }
      bad += 1;
      sfx("bad");
      b.classList.remove("shake");
      void b.offsetWidth;
      b.classList.add("shake");
      tip.className = "pr-tip bad";
      if (decoy && p === decoy) { tip.textContent = "Esa es la que dice casi todo el mundo. Déjala fuera."; b.disabled = true; b.classList.add("out"); }
      else tip.textContent = hard || doing ? "Esa va después. ¿Qué haces antes?" : `Esa va después. Ahora toca: ${d.st[at].t}.`;
    };
  });
}

/* Complétala: escribe tu propia versión, pieza a pieza, en una escena nueva. */
function prFill(host, d, old, done) {
  const starts = d.st.map((_, i) => {
    const f = d.f[i] || "…";
    const only = f.match(/^\(([^()]*)\)$/);
    const dir = !only && f.match(/^\(([^()]*)\)/);
    const rest = f.replace(/^\([^()]*\)/, "").trim();
    const pre = /^[¿¡]?…[?!]?$/.test(rest) ? "" : rest.replace(/…[?!.]*$/, "").trim();
    return { fixed: only ? f : "", dir: dir ? dir[1] : "", pre: pre ? `${pre} ` : "", hint: rest };
  });
  host.innerHTML = `
    ${prSceneHtml(d.e2, `${d.n}2`, d.k)}
    <p class="pr-q">Escribe tu versión, paso a paso. No busques la perfecta: busca la tuya.</p>
    <div class="pr-fields">
      ${d.st.map((s, i) => `
        <div class="pr-field" style="--sc:${PR_COLORS[i % 6]}">
          <div class="pr-field-top"><label for="pr-f${i}"><span class="pr-num">${i + 1}</span> ${esc(s.t)}</label><button type="button" class="link-btn pr-see" data-i="${i}">Ver ejemplo</button></div>
          <p class="pr-ex" id="pr-ex${i}" hidden>En la otra escena: «${prEx(s.s, d)}»</p>
          ${starts[i].fixed ? `<p class="pr-fixed">${prTxt(starts[i].fixed)}</p>` : `${starts[i].dir ? `<p class="pr-fixed"><em class="pr-do">${esc(starts[i].dir)}</em></p>` : ""}<textarea id="pr-f${i}" rows="2" placeholder="${esc(starts[i].hint || "Escribe aquí…")}">${esc(old?.[i] ?? starts[i].pre)}</textarea>`}
        </div>`).join("")}
    </div>
    <div class="pr-live"><small>Así va quedando</small><p></p></div>
    <p class="pr-tip" role="status" aria-live="polite"></p>
    <div class="row-actions"><button type="button" class="btn-primary pr-ok">${ico("check")} Listo</button></div>
    <div class="pr-post"></div>`;
  const val = (i) => starts[i].fixed || host.querySelector(`#pr-f${i}`).value.trim();
  const parts = () => d.st.map((_, i) => val(i));
  const live = host.querySelector(".pr-live p");
  const paint = () => { live.innerHTML = prMixHtml(parts().map(p => p || "…")); };
  host.querySelectorAll("textarea").forEach(t => { t.oninput = paint; });
  host.querySelectorAll(".pr-see").forEach(b => { b.onclick = () => { sfx("flip"); const ex = host.querySelector(`#pr-ex${b.dataset.i}`); ex.hidden = !ex.hidden; b.textContent = ex.hidden ? "Ver ejemplo" : "Ocultar ejemplo"; }; });
  paint();
  host.querySelector(".pr-ok").onclick = () => {
    const miss = d.st.findIndex((_, i) => !starts[i].fixed && val(i).replace(starts[i].pre.trim(), "").replace(/[…\s.¿?¡!]/g, "").length < 2);
    const tip = host.querySelector(".pr-tip");
    if (miss >= 0) {
      sfx("bad");
      tip.className = "pr-tip bad";
      tip.textContent = `Te falta el paso ${miss + 1}: ${d.st[miss].t}. Mira el ejemplo si te atascas.`;
      host.querySelector(`#pr-f${miss}`).focus();
      return;
    }
    tip.textContent = "";
    sfx("ok");
    const out = parts();
    host.querySelector(".pr-ok").parentElement.remove();
    host.querySelectorAll("textarea").forEach(t => { t.readOnly = true; });
    host.querySelector(".pr-live small").textContent = "Tu frase";
    done(true, { parts: out, text: out.join(" ") });
  };
}

/* Corrección de la IA (si hay clave): qué está bien, qué mejorar y una versión mejor. */
function prCoach(host, mod, d, scene, answer) {
  if (!aiHasKey() || !host) return;
  host.innerHTML = `<button type="button" class="btn-secondary btn-sm">${ico("ai_lab")} Que la IA me corrija</button><div class="pr-coach" aria-live="polite"></div>`;
  const btn = host.querySelector("button"), box = host.querySelector(".pr-coach");
  btn.onclick = async () => {
    btn.disabled = true;
    box.innerHTML = `<p class="muted">${ico("ai_lab")} Leyendo tu respuesta…</p>`;
    try {
      const pillar = findModule(mod.id)?.pillar;
      const r = await aiChat([
        { role: "system", content: `${aiRulesFor(pillar)}\n\nEl alumno practica «${d.n}»: ${d.c}\nPasos de la fórmula:\n${d.st.map((s, i) => `${i + 1}. ${s.t}. Ejemplo: ${s.s}`).join("\n")}\n\nCorrige su respuesta como un entrenador amable y concreto, con palabras de todos los días. Contesta SOLO con un JSON: {"nota": número de 0 a 10, "bien": "una frase con lo que hizo bien", "mejora": "una frase con un solo cambio concreto", "version": "su misma respuesta, mejorada y natural, en menos de 45 palabras"}` },
        { role: "user", content: `Escena: ${scene}\nMi respuesta: ${answer}` }
      ], { json: true, maxTokens: 700, temperature: 0.4 });
      if (!box.isConnected) return;
      if (!r.version && !r.bien) { box.innerHTML = `<p class="muted">Estás en el modo de prueba de la IA. Con tu clave real te corrijo esta respuesta.</p>`; return; }
      box.innerHTML = `
        <div class="pr-coach-card">
          ${Number.isFinite(Number(r.nota)) ? `<b class="pr-grade">${Math.round(Number(r.nota))}<small>/10</small></b>` : ""}
          <div>
            ${r.bien ? `<p>${ico("check")} ${esc(r.bien)}</p>` : ""}
            ${r.mejora ? `<p>${ico("bulb")} ${esc(r.mejora)}</p>` : ""}
            ${r.version ? `<p class="pr-bub mine">${esc(r.version)}</p>` : ""}
          </div>
        </div>`;
      btn.remove();
    } catch (e) {
      btn.disabled = false;
      box.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(e.message)}</p>`;
    }
  };
}

/* Responde tú: una escena sin opciones. Contestas, ves una buena respuesta y te pones nota. */
function prOpen(host, mod, drill, done) {
  if (PR_NEEDS_OPTIONS.test(drill.question)) { prJudge(host, drill, done); return; }
  const d = prOf(mod.id);
  const good = drill.options[drill.correct_index];
  const wrong = drill.options.filter((_, i) => i !== drill.correct_index);
  host.innerHTML = `
    <div class="pr-scene">${prFace(drill.scenario)}<div><p class="pr-bub">${esc(drill.scenario)}</p></div></div>
    <p class="pr-q">${esc(drill.question)}</p>
    <textarea id="pr-open" rows="3" placeholder="Escribe lo primero que se te ocurra…" aria-label="Tu respuesta"></textarea>
    ${d && d.k !== "hazlo" ? `<details class="pr-hint"><summary>${ico("bulb")} Dame una pista</summary>${prBlocksHtml(d, { examples: false })}</details>` : ""}
    <p class="pr-tip" role="status" aria-live="polite"></p>
    <div class="row-actions pr-acts">
      <button type="button" class="btn-primary pr-ok">${ico("check")} Comprobar</button>
      <button type="button" class="btn-secondary pr-said">${ico("speech")} Ya lo dije en voz alta</button>
      ${prMicHtml("pr-open")}
    </div>
    <div class="pr-post"></div>`;
  prBindMics(host);
  const ta = host.querySelector("#pr-open");
  const reveal = () => {
    prHush();
    sfx("flip");
    ta.readOnly = true;
    host.querySelector(".pr-acts").remove();
    host.querySelector(".pr-hint")?.remove();
    const post = host.querySelector(".pr-post");
    post.innerHTML = `
      <div class="pr-say good"><small>${ico("check")} Una buena respuesta</small><p>${esc(good)}</p></div>
      <p class="pr-why">${esc(drill.explanation)}</p>
      ${wrong.length ? `<details class="pr-hint"><summary>${ico("cross")} Respuestas flojas que suelen salir</summary><ul>${wrong.map(w => `<li>${esc(w)}</li>`).join("")}</ul></details>` : ""}
      <p class="pr-q">¿Se parece a la tuya?</p>
      <div class="pr-grades">
        <button type="button" data-g="2">${ico("star")} Sí, se parece</button>
        <button type="button" data-g="1">${ico("bulb")} Me faltó algo</button>
        <button type="button" data-g="0">${ico("repeat")} No iba por ahí</button>
      </div>
      <div class="pr-coach-slot"></div>`;
    if (d && ta.value.trim()) prCoach(post.querySelector(".pr-coach-slot"), mod, d, `${drill.scenario} ${drill.question}`, ta.value.trim());
    post.querySelectorAll("[data-g]").forEach(b => {
      b.onclick = () => {
        post.querySelectorAll("[data-g]").forEach(x => { x.disabled = true; x.classList.toggle("on", x === b); });
        done(Number(b.dataset.g) === 2, { text: ta.value.trim(), el: b });
      };
    });
    post.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
  host.querySelector(".pr-ok").onclick = () => {
    if (ta.value.trim().length < 4) {
      const tip = host.querySelector(".pr-tip");
      tip.className = "pr-tip bad";
      tip.textContent = "Escribe algo, aunque sea corto. Así se te queda.";
      ta.focus();
      return;
    }
    reveal();
  };
  host.querySelector(".pr-said").onclick = reveal;
}

/* ¿Buena o mala idea?: te enseño una respuesta y decides rápido. */
function prJudge(host, drill, done) {
  const ok = Math.random() < 0.5;
  const wrong = drill.options.filter((_, i) => i !== drill.correct_index);
  const good = drill.options[drill.correct_index];
  const shown = ok || !wrong.length ? good : prPick(wrong);
  const isGood = shown === good;
  host.innerHTML = `
    <div class="pr-scene">${prFace(drill.scenario)}<div><p class="pr-bub">${esc(drill.scenario)}</p></div></div>
    <p class="pr-q">Alguien responde esto. ¿Buena o mala idea?</p>
    <p class="pr-card">${esc(shown)}</p>
    <div class="pr-thumbs">
      <button type="button" class="yes" data-v="1">${ico("check")} Buena</button>
      <button type="button" class="no" data-v="0">${ico("cross")} Mala</button>
    </div>
    <div class="pr-post" aria-live="polite"></div>`;
  host.querySelectorAll("[data-v]").forEach(b => {
    b.onclick = () => {
      const hit = (b.dataset.v === "1") === isGood;
      host.querySelectorAll("[data-v]").forEach(x => { x.disabled = true; x.classList.toggle("on", x === b); });
      host.querySelector(".pr-post").innerHTML = `
        <p class="pr-tip ${hit ? "good" : "bad"}">${hit ? "¡Bien visto!" : isGood ? "Era buena." : "Era mala."}</p>
        ${isGood ? "" : `<div class="pr-say good"><small>${ico("check")} Mejor así</small><p>${esc(good)}</p></div>`}
        <p class="pr-why">${esc(drill.explanation)}</p>`;
      done(hit, { el: b });
    };
  });
}

/* Dila en voz alta: tres vueltas y cada vez con menos ayuda. */
function prAloud(host, d, parts, done) {
  const full = parts.map(prSpoken).filter(Boolean).join(" ");
  const words = [...new Set(prWords(full))];
  const ROUNDS = ["Léela en voz alta", "Ahora con huecos", "De memoria: solo los pasos"];
  let round = 0, odd = 0;
  const gaps = (s) => prTxt(s).replace(/(<em[^>]*>.*?<\/em>)|([\p{L}\p{N}]{3,})/gu, (all, tag, w) => tag || (odd++ % 2 ? `<i class="pr-gap">${"·".repeat(Math.min(6, w.length))}</i>` : w));
  const paint = () => {
    odd = 0;
    const body = round === 2
      ? prBlocksHtml(d, { examples: false })
      : `<p class="pr-script">${round === 1 ? parts.map((p, i) => `<span class="pr-hl" style="--sc:${PR_COLORS[i % 6]}">${gaps(p)}</span>`).join(" ") : prMixHtml(parts)}</p>`;
    host.innerHTML = `
      <p class="pr-rounds" aria-label="Vuelta ${round + 1} de 3">${[0, 1, 2].map(k => `<i class="${k < round ? "done" : k === round ? "on" : ""}"></i>`).join("")} Vuelta ${round + 1} de 3</p>
      <p class="pr-q">${ROUNDS[round]}</p>
      ${body}
      <p class="pr-heard" aria-live="polite"></p>
      <div class="row-actions">
        ${prCanListen() ? `<button type="button" class="btn-primary pr-dilo">${ico("speech")} Dilo, te escucho</button>` : ""}
        <button type="button" class="${prCanListen() ? "btn-secondary" : "btn-primary"} pr-said">${ico("check")} Ya lo dije</button>
        <button type="button" class="btn-secondary pr-hear">${ico("sound")} Oírla</button>
      </div>`;
    const heard = host.querySelector(".pr-heard");
    const next = () => {
      prHush();
      round += 1;
      if (round < 3) { sfx("flip"); paint(); return; }
      sfx("ok");
      host.querySelectorAll("button").forEach(b => { b.disabled = true; });
      heard.className = "pr-heard good";
      heard.textContent = "¡Tres veces! Ya casi te sale sola.";
      done(true, {});
    };
    host.querySelector(".pr-said").onclick = next;
    host.querySelector(".pr-hear").onclick = () => prSpeak(full, { rate: 0.95 });
    const dilo = host.querySelector(".pr-dilo");
    if (dilo) dilo.onclick = () => {
      if (PRX.sr) { PRX.sr.stop(); return; }
      dilo.classList.add("pr-hot");
      dilo.innerHTML = `${ico("speech")} Te escucho… (toca al acabar)`;
      heard.className = "pr-heard";
      prListen((t) => { heard.textContent = `«${t}»`; }, (t, err) => {
        if (!host.isConnected) return;
        dilo.classList.remove("pr-hot");
        dilo.innerHTML = `${ico("repeat")} Otra vez`;
        if (!t) { heard.className = "pr-heard bad"; heard.textContent = prListenError(err); return; }
        const said = new Set(prWords(t));
        const hit = words.filter(w => said.has(w)).length;
        const ok = !words.length || hit / words.length >= 0.5 || (round === 2 && said.size >= 4);
        heard.className = `pr-heard ${ok ? "good" : "bad"}`;
        heard.textContent = ok ? `Te oí: «${t}». ¡Bien dicho!` : `Te oí: «${t}». Dijiste ${hit} de ${words.length} palabras. Otra vez, sin prisa.`;
        if (ok) { sfx("ok"); dilo.disabled = true; host.querySelector(".pr-said").className = "btn-primary pr-said"; host.querySelector(".pr-said").innerHTML = round < 2 ? "Siguiente vuelta ▶" : `${ico("check")} Terminar`; }
      });
    };
  };
  paint();
}

/* Ejercicio guiado: la voz te lleva paso a paso, con reloj. */
function prGuided(host, d, done) {
  const total = d.st.reduce((a, s) => a + s.d, 0);
  let i = -1, left = 0, paused = false, over = false, voice = prData().guideVoice !== false;
  host.innerHTML = `
    <div class="pr-guide">
      <div class="pr-orb" aria-hidden="true"><span>${prClock(total)}</span></div>
      <p class="pr-g-n">${d.st.length} pasos · la voz te guía</p>
      <h4 class="pr-g-t" tabindex="-1">${esc(d.n)}</h4>
      <p class="pr-g-s" aria-live="polite">Ponte cómodo. Nada de conducir ni de usar máquinas mientras lo haces.</p>
      <div class="bar"><div style="width:0%"></div></div>
      <div class="row-actions">
        <button type="button" class="btn-primary pr-play">${ico("stopwatch")} Empezar</button>
        <button type="button" class="btn-secondary pr-next" hidden>Siguiente paso ▶</button>
        <button type="button" class="btn-secondary pr-voice" aria-pressed="${voice}">${ico(voice ? "sound" : "mute")} Voz: ${voice ? "sí" : "no"}</button>
      </div>
    </div>`;
  const q = (s) => host.querySelector(s);
  const paintTime = () => {
    q(".pr-orb span").textContent = left;
    const spent = d.st.slice(0, Math.max(0, i)).reduce((a, s) => a + s.d, 0) + (i >= 0 ? d.st[i].d - left : 0);
    q(".bar div").style.width = `${Math.min(100, Math.round((spent / total) * 100))}%`;
  };
  const step = () => {
    i += 1;
    if (i >= d.st.length) { end(); return; }
    left = d.st[i].d;
    q(".pr-g-n").textContent = `Paso ${i + 1} de ${d.st.length}`;
    q(".pr-g-t").textContent = d.st[i].t;
    q(".pr-g-s").textContent = d.st[i].s;
    q(".pr-orb").style.setProperty("--sc", PR_COLORS[i % 6]);
    if (i > 0 && typeof senTone === "function") senTone(660, 0, 0.18, 0.08);
    if (voice) prSpeak(`${d.st[i].t}. ${d.st[i].s}`, { rate: 0.9 });
    paintTime();
  };
  const tick = () => {
    if (over || !host.isConnected) return;
    if (!paused) { left -= 1; if (left <= 0) step(); else paintTime(); }
    if (!over) prLater(tick, 1000);
  };
  const end = () => {
    over = true;
    prHush();
    if (typeof senTone === "function") { senTone(880, 0, 0.25, 0.12); senTone(1320, 0.3, 0.35, 0.12); }
    q(".bar div").style.width = "100%";
    q(".pr-orb").classList.remove("on");
    q(".pr-orb span").innerHTML = ico("check");
    q(".pr-g-n").textContent = "Terminado";
    q(".pr-g-t").textContent = "¡Hecho!";
    q(".pr-g-s").textContent = "Quédate un segundo con lo que notas.";
    q(".row-actions").remove();
    done(true, {});
  };
  q(".pr-play").onclick = () => {
    if (i < 0) {
      pfShut();
      q(".pr-orb").classList.add("on");
      q(".pr-next").hidden = false;
      q(".pr-play").textContent = "Pausa";
      step();
      prLater(tick, 1000);
      return;
    }
    paused = !paused;
    q(".pr-orb").classList.toggle("on", !paused);
    q(".pr-play").textContent = paused ? "Seguir" : "Pausa";
    if (paused && window.speechSynthesis) speechSynthesis.cancel();
    else if (voice) prSpeak(d.st[i].s, { rate: 0.9 });
  };
  q(".pr-next").onclick = () => { if (!over) { sfx("flip"); step(); } };
  q(".pr-voice").onclick = (e) => {
    voice = !voice;
    prData().guideVoice = voice;
    saveSoon();
    e.currentTarget.innerHTML = `${ico(voice ? "sound" : "mute")} Voz: ${voice ? "sí" : "no"}`;
    e.currentTarget.setAttribute("aria-pressed", String(voice));
    if (!voice && window.speechSynthesis) speechSynthesis.cancel();
    else if (i >= 0 && !paused) prSpeak(d.st[i].s, { rate: 0.9 });
  };
}

function prClock(secs) { return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`; }

/* Grabarte y oírte. El audio no sale del aparato ni se guarda. */
function prRecorder(host, key, done) {
  if (!prCanRecord()) {
    host.innerHTML = `<p class="muted small">Aquí no hay micrófono. Dilo en voz alta y sigue.</p><div class="row-actions"><button type="button" class="btn-primary pr-said">${ico("check")} Ya lo dije</button></div>`;
    host.querySelector(".pr-said").onclick = (e) => { e.currentTarget.disabled = true; done(true, {}); };
    return;
  }
  const paint = (msg = "") => {
    const url = PRX.clips[key];
    host.innerHTML = `
      <div class="row-actions">
        <button type="button" class="${url ? "btn-secondary" : "btn-primary"} pr-rec">${ico(url ? "repeat" : "sound")} ${url ? "Grabar otra vez" : "Grabarme"}</button>
        <button type="button" class="btn-secondary pr-said">${ico("check")} Ya lo dije, sin grabar</button>
      </div>
      <p class="pr-heard ${msg ? "bad" : ""}" aria-live="polite">${esc(msg)}</p>
      ${url ? `<audio controls src="${url}"></audio>` : ""}
      <p class="muted small">La grabación se queda en este aparato y se borra al cerrar.</p>`;
    host.querySelector(".pr-said").onclick = (e) => { e.currentTarget.disabled = true; done(true, {}); };
    host.querySelector(".pr-rec").onclick = async () => {
      prQuiet();
      let stream;
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch { paint("No tengo permiso para usar el micrófono. Dilo en voz alta y pulsa «Ya lo dije»."); return; }
      if (!host.isConnected) { stream.getTracks().forEach(t => t.stop()); return; }
      const mr = new MediaRecorder(stream), chunks = [];
      PRX.mr = mr; PRX.stream = stream;
      mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      mr.onstop = () => {
        PRX.mr = null;
        stream.getTracks().forEach(t => t.stop());
        PRX.stream = null;
        if (!chunks.length) { paint("No se grabó nada. Prueba otra vez."); return; }
        if (PRX.clips[key]) URL.revokeObjectURL(PRX.clips[key]);
        PRX.clips[key] = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || "audio/webm" }));
        if (host.isConnected) { paint(); done(true, { recorded: true }); }
      };
      mr.start();
      let s = 0;
      const btn = host.querySelector(".pr-rec");
      host.querySelector(".pr-said").hidden = true;
      btn.className = "btn-primary pr-rec pr-hot";
      const paintBtn = () => { btn.innerHTML = `${ico("sound")} Parar · ${prClock(s)}`; };
      paintBtn();
      const tick = () => { if (PRX.mr !== mr) return; s += 1; paintBtn(); if (s >= 60) mr.stop(); else prLater(tick, 1000); };
      prLater(tick, 1000);
      btn.onclick = () => { if (mr.state !== "inactive") mr.stop(); };
    };
  };
  paint();
}

/* Una actividad suelta de una técnica. type: build | recall | fill | open | judge | aloud | guided. */
function prAct(host, mod, type, drill, done) {
  const d = prOf(mod.id);
  if (!d) { prOpen(host, mod, drill, done); return; }
  if (type === "build") prBuild(host, d, {}, done);
  else if (type === "recall") prBuild(host, d, { hard: true }, done);
  else if (type === "fill" && d.k !== "hazlo") prFill(host, d, null, (ok, x) => { prCoach(host.querySelector(".pr-post"), mod, d, d.e2, x.text); done(ok, x); });
  else if (type === "aloud" && d.k !== "hazlo") prAloud(host, d, d.st.map(s => s.s), done);
  else if (type === "guided" && d.k === "hazlo") { if (rsOf(mod.id)) rsGuided(host, mod, d, done); else prGuided(host, d, done); }
  else if (type === "judge") prJudge(host, drill, done);
  else if (type === "spot" && lecOf(mod.id)) lecSpot(host, mod, done);
  else if (type === "fix" && lecOf(mod.id)) lecFix(host, mod, done);
  else if (type === "life" && lecOf(mod.id)) lecLife(host, mod, done);
  else prOpen(host, mod, drill, done);
}

/* Qué actividad toca en cada ejercicio: así nunca salen dos iguales seguidas. */
const PR_MIX = ["build", "open", "fix", "fill", "spot", "aloud", "judge", "life", "recall", "open"];
const PR_MIX_HAZLO = ["guided", "open", "fix", "spot", "open", "judge", "recall", "life", "judge", "open"];
function prMixType(mod, idx) {
  const d = prOf(mod.id);
  if (!d) return "open";
  return (d.k === "hazlo" ? PR_MIX_HAZLO : PR_MIX)[idx % 10];
}

const PR_ACT_NAMES = { build: "Ármala", recall: "Recuérdala", fill: "Úsala tú", open: "Responde tú", judge: "¿Buena o mala idea?", aloud: "Dila en voz alta", guided: "Ejercicio guiado", spot: "Caza el paso", fix: "Arréglala", life: "Tu caso" };

/* ---------- El entrenamiento ---------- */

function prStart(mod, flow) {
  const d = prOf(mod.id), old = prData().run;
  if (old && old.mod !== mod.id && old.i && !old.quick) prRec(old.mod).pause = old;
  delete prRec(mod.id).pause;
  prData().run = { mod: mod.id, flow: flow || PR_FLOW[d.k], i: 0, quick: Boolean(flow), first: "", parts: null, m0: null, m1: null };
  saveSoon();
}

/* Sigue por el paso en el que lo dejaste. */
function prResume(mod) {
  const run = prRec(mod.id).pause;
  prStart(mod);
  prData().run = run;
  saveSoon();
}

/* Abre una técnica y arranca su entrenamiento. */
function prLaunch(modId, quick = false) {
  const f = findModule(modId), d = f && prOf(modId);
  if (!f) return;
  state.moduleStage[modId] = d ? "train" : "hook";
  if (d && !quick && !prRunning(modId) && prRec(modId).pause) prResume(f.mod);
  if (d && !prRunning(modId)) prStart(f.mod, quick ? (d.k === "hazlo" ? PR_FLOW.quickHazlo : PR_FLOW.quick) : null);
  go("module", { activeModuleId: modId, expandedPillar: f.pillar.id });
}

function stageTrain(body, mod, pillar, ws) {
  const d = prOf(mod.id);
  if (!d) { stageHook(body, mod, pillar, ws); return; }
  if (prRunning(mod.id)) { prPlay(body, mod, pillar, ws); return; }
  const rec = prRec(mod.id), flow = PR_FLOW[d.k];
  body.innerHTML = `
    <div class="card pr-cover">
      <span class="level-pill">${ico(PR_KINDS[d.k].icon)} ${PR_KINDS[d.k].label} · ${prMins(d)} min</span>
      <h3>${esc(d.n)}</h3>
      <p class="pr-idea">${esc(d.c)}</p>
      <ol class="pr-plan">${flow.map(s => `<li>${ico(PR_STEPS[s][1])}<span>${PR_STEPS[s][0]}</span></li>`).join("")}</ol>
      <div class="row-actions">
        ${rec.pause ? `<button type="button" class="btn-primary pr-resume">${ico("bolt")} Seguir por el paso ${rec.pause.i + 1}</button>` : ""}
        <button type="button" class="${rec.pause ? "btn-secondary" : "btn-primary"} pr-go">${ico(rec.pause ? "repeat" : "bolt")} ${rec.pause ? "Empezar de nuevo" : rec.n ? "Entrenar otra vez" : "Empezar a entrenar"}</button>
        ${rec.n ? `<button type="button" class="btn-secondary pr-quick">${ico("stopwatch")} Repaso de 1 minuto</button>` : ""}
      </div>
    </div>
    <div class="pr-mission-slot"></div>`;
  body.querySelector(".pr-go").onclick = () => { sfx("click"); prStart(mod); renderModuleView(ws); window.scrollTo({ top: 0 }); };
  const res = body.querySelector(".pr-resume");
  if (res) res.onclick = () => { sfx("click"); prResume(mod); renderModuleView(ws); window.scrollTo({ top: 0 }); };
  const quick = body.querySelector(".pr-quick");
  if (quick) quick.onclick = () => { sfx("click"); prStart(mod, d.k === "hazlo" ? PR_FLOW.quickHazlo : PR_FLOW.quick); renderModuleView(ws); window.scrollTo({ top: 0 }); };
  if (rec.n || rec.m) prMissionPanel(body.querySelector(".pr-mission-slot"), mod, d);
}

function prPlay(body, mod, pillar, ws) {
  prHush();
  const hint = document.getElementById("prof-hint");
  if (hint) hint.hidden = true;
  const d = prOf(mod.id), run = prData().run;
  if (run.i >= run.flow.length) { prFinish(body, mod, pillar, ws); return; }
  const kind = run.flow[run.i], [title, icon] = PR_STEPS[kind];
  body.innerHTML = `
    <div class="pr-top" style="${pc(pillar.color)}">
      <button type="button" class="icon-btn pr-x" aria-label="Salir del entrenamiento" title="Salir (se guarda por dónde vas)">✕</button>
      <div class="pr-prog" role="progressbar" aria-label="Avance del entrenamiento" aria-valuemin="0" aria-valuemax="${run.flow.length}" aria-valuenow="${run.i}">${run.flow.map((_, k) => `<i class="${k < run.i ? "done" : k === run.i ? "on" : ""}"></i>`).join("")}</div>
      <span class="pr-count">${run.i + 1}/${run.flow.length}</span>
    </div>
    <div class="card pr-card" style="${pc(pillar.color)}">
      <p class="pr-kick">${esc(d.n)}</p>
      <h3 class="pr-title" tabindex="-1">${ico(icon)} ${title}</h3>
      <div class="pr-body"></div>
      <div class="pr-foot" aria-live="polite"></div>
    </div>
    <div class="pr-under"><button type="button" class="link-btn pr-back" ${run.i ? "" : "hidden"}>◀ Paso anterior</button><button type="button" class="link-btn pr-skip">Saltar este paso ▶</button></div>`;
  const move = (k) => { run.i += k; saveSoon(); prPlay(body, mod, pillar, ws); window.scrollTo({ top: 0 }); body.querySelector(".pr-title")?.focus({ preventScroll: true }); };
  const ctx = {
    mod, pillar, d, run, ws,
    next: () => { sfx("click"); run.did = (run.did || 0) + 1; move(1); },
    ready: (label = "Seguir ▶") => {
      const foot = body.querySelector(".pr-foot");
      if (!foot || foot.children.length) return;
      foot.innerHTML = `<button type="button" class="btn-primary pr-nextbtn">${label}</button>`;
      foot.querySelector("button").onclick = ctx.next;
      prLater(() => foot.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
    }
  };
  body.querySelector(".pr-x").onclick = () => { sfx("click"); prExit(mod, ws); };
  body.querySelector(".pr-skip").onclick = () => { sfx("click"); move(1); };
  body.querySelector(".pr-back").onclick = () => { sfx("click"); move(-1); };
  PR_PLAY[kind](body.querySelector(".pr-body"), ctx);
}

/* Salir: se guarda el paso en el que ibas (la Base te ofrece seguir). */
function prExit(mod, ws) {
  prHush();
  const run = prData().run;
  if (run) { prRec(mod.id).pause = run; delete prData().run; }
  if (run && (!run.i || run.quick)) delete prRec(mod.id).pause;
  saveSoon();
  renderModuleView(ws);
  window.scrollTo({ top: 0 });
}

const PR_PLAY = {
  try(host, c) {
    const { d, run } = c;
    const ask = d.k === "mira" ? "¿Qué pensarías o qué harías tú?" : "¿Qué le dirías tú?";
    host.innerHTML = `
      <p class="pr-lead">Sin mirar nada, contesta como te salga. Ahora verás cómo mejorarlo.</p>
      ${prSceneHtml(d.e, d.n, d.k)}
      <p class="pr-q">${ask}</p>
      <textarea id="pr-first" rows="3" placeholder="Escribe lo primero que se te ocurra…" aria-label="Tu respuesta">${esc(run.first)}</textarea>
      <div class="row-actions">
        <button type="button" class="btn-primary pr-ok">${ico("check")} Listo</button>
        ${prMicHtml("pr-first")}
        <button type="button" class="btn-secondary pr-blank">No se me ocurre nada</button>
      </div>`;
    prBindMics(host);
    const ta = host.querySelector("#pr-first");
    ta.oninput = () => { run.first = ta.value.trim(); saveSoon(); };
    host.querySelector(".pr-ok").onclick = () => { if (!ta.value.trim()) { ta.focus(); ta.placeholder = "Lo que sea: una frase basta."; sfx("bad"); return; } run.first = ta.value.trim(); c.next(); };
    host.querySelector(".pr-blank").onclick = () => { run.first = ""; c.next(); };
  },

  learn(host, c) {
    const { d } = c;
    let shown = 0;
    const paint = () => {
      const all = shown >= d.st.length;
      host.innerHTML = `
        <p class="pr-lead">${esc(d.c)}</p>
        ${prSceneHtml(d.e, d.n, d.k)}
        ${prBlocksHtml(d, { shown, why: lecOf(c.mod.id)?.w })}
        ${all && c.run.first ? `<div class="pr-say bad"><small>Tu primera respuesta</small><p>${esc(c.run.first)}</p></div><p class="pr-why">¿Qué pasos te faltaron? Los vas a practicar ahora.</p>` : all && d.x ? prVersusHtml(d) : ""}
        <div class="row-actions">
          ${all ? `<button type="button" class="btn-secondary pr-hear">${ico("sound")} Oírla</button>` : `<button type="button" class="btn-primary pr-more">${shown ? "Siguiente paso ▶" : "Ver el paso 1 ▶"}</button>`}
        </div>`;
      const more = host.querySelector(".pr-more");
      if (more) more.onclick = () => { shown += 1; sfx("flip"); paint(); };
      const hear = host.querySelector(".pr-hear");
      if (hear) hear.onclick = () => prSpeak(d.st.map(s => s.s).join(" "), { rate: 0.95 });
      if (all) c.ready("Ya la tengo ▶");
      else host.querySelector(".pr-more").focus({ preventScroll: true });
    };
    paint();
    if (c.d.k === "voz" && c.mod.scores?.length && typeof vzModuleScoresHtml === "function") {
      const slot = document.createElement("details");
      slot.className = "pr-hint";
      slot.innerHTML = `<summary>${ico("sound")} Ver y oír cómo sube y baja la voz</summary>${vzModuleScoresHtml(c.mod)}`;
      host.after(slot);
      vzBindScores(slot);
    }
  },

  build(host, c) { prBuild(host, c.d, {}, () => c.ready()); },
  recall(host, c) { prBuild(host, c.d, { hard: true }, () => c.ready()); },

  fill(host, c) {
    prFill(host, c.d, c.run.parts, (ok, x) => {
      c.run.parts = x.parts;
      saveSoon();
      prCoach(host.querySelector(".pr-post"), c.mod, c.d, c.d.e2, x.text);
      c.ready();
    });
  },

  aloud(host, c) {
    const own = c.d.k !== "voz" && c.run.parts?.length ? c.run.parts : c.d.st.map(s => s.s);
    prAloud(host, c.d, own, () => c.ready());
  },

  live(host, c) {
    if (aiHasKey() && !aiIsDemo()) { prRoleplay(host, c); return; }
    prTwist(host, c);
  },

  hard(host, c) {
    const pool = drillsOf(c.mod).filter(x => !PR_NEEDS_OPTIONS.test(x.question));
    prOpen(host, c.mod, prPick(pool.length ? pool : drillsOf(c.mod)), () => c.ready());
  },

  compare(host, c) {
    const { d, run } = c;
    const own = run.parts?.length ? run.parts : d.st.map(s => s.s);
    const had = new Set();
    host.innerHTML = `
      <div class="pr-versus">
        <div class="pr-say bad"><small>Al empezar</small><p>${run.first ? esc(run.first) : "Nada: te quedaste en blanco."}</p></div>
        <div class="pr-say good"><small>Ahora</small><p>${prMixHtml(own)}</p></div>
      </div>
      <p class="pr-q">Toca los pasos que ya llevaba tu primera respuesta:</p>
      <div class="pr-chips">${d.st.map((s, i) => `<button type="button" class="pr-chip" style="--sc:${PR_COLORS[i % 6]}" data-i="${i}" aria-pressed="false">${esc(s.t)}</button>`).join("")}</div>
      <p class="pr-score" aria-live="polite"></p>`;
    const paint = () => { host.querySelector(".pr-score").innerHTML = `Has pasado de <b>${had.size}</b> a <b>${d.st.length}</b> pasos de ${d.st.length}.`; };
    host.querySelectorAll(".pr-chip").forEach(b => {
      b.onclick = () => {
        sfx("click");
        const i = Number(b.dataset.i);
        if (had.has(i)) had.delete(i); else had.add(i);
        b.classList.toggle("on", had.has(i));
        b.setAttribute("aria-pressed", String(had.has(i)));
        paint();
      };
    });
    paint();
    c.ready();
  },

  measure(host, c) {
    host.innerHTML = `<p class="pr-lead">${esc(c.d.c)}</p>${prScaleHtml(c.d.q)}<p class="muted small">No hay nota buena ni mala. La repites al final para ver qué cambió.</p>`;
    prBindScale(host, (n) => { c.run.m0 = n; saveSoon(); c.ready("Empezar el ejercicio ▶"); });
  },

  guided(host, c) { if (rsOf(c.mod.id)) rsGuided(host, c.mod, c.d, () => c.ready()); else prGuided(host, c.d, () => c.ready()); },

  after(host, c) {
    host.innerHTML = `${prScaleHtml(c.d.q)}<p class="pr-score" aria-live="polite"></p>
      <label class="pr-q" for="pr-note">¿Qué notaste? <span class="muted small">(si quieres)</span></label>
      <textarea id="pr-note" rows="2" placeholder="Una frase: «noté los hombros más sueltos»">${esc(prRec(c.mod.id).note || "")}</textarea>`;
    host.querySelector("#pr-note").oninput = (e) => { prRec(c.mod.id).note = e.target.value.trim(); saveSoon(); };
    prBindScale(host, (n) => {
      c.run.m1 = n;
      saveSoon();
      const m0 = c.run.m0, gain = m0 === null ? null : n - m0;
      host.querySelector(".pr-score").innerHTML = gain === null ? "" : `De <b>${m0}</b> a <b>${n}</b>. ${gain > 0 ? `Subiste ${gain} ${gain === 1 ? "punto" : "puntos"}.` : gain === 0 ? "Igual. A veces hace falta repetirlo unos días." : "Bajó, y también es información: hazlo otro día, más corto y con calma."}`;
      c.ready();
    });
  },

  rec(host, c) {
    const say = prSpoken(c.d.st.map(s => s.s).join(" "));
    host.innerHTML = `
      <p class="pr-lead">Sin pensar mucho: di esta frase como la dirías hoy. Al final comparas.</p>
      ${prSceneHtml(c.d.e, c.d.n, c.d.k)}
      ${say ? `<p class="pr-script">${esc(say)}</p>` : ""}
      <div class="pr-rec-slot"></div>`;
    delete PRX.clips.a; delete PRX.clips.b;
    prRecorder(host.querySelector(".pr-rec-slot"), "a", () => c.ready());
  },

  rec2(host, c) {
    host.innerHTML = `
      <p class="pr-lead">Misma frase, ahora con la fórmula.</p>
      ${prBlocksHtml(c.d)}
      <div class="pr-rec-slot"></div>
      <div class="pr-post"></div>`;
    prRecorder(host.querySelector(".pr-rec-slot"), "b", () => {
      host.querySelector(".pr-post").innerHTML = `
        ${PRX.clips.a && PRX.clips.b ? `<div class="pr-versus"><div class="pr-say bad"><small>Al empezar</small><audio controls src="${PRX.clips.a}"></audio></div><div class="pr-say good"><small>Ahora</small><audio controls src="${PRX.clips.b}"></audio></div></div>` : ""}
        <p class="pr-q">Toca lo que sí se notó:</p>
        <div class="pr-chips">${c.d.st.map((s, i) => `<button type="button" class="pr-chip" style="--sc:${PR_COLORS[i % 6]}" aria-pressed="false">${esc(s.t)}</button>`).join("")}</div>`;
      host.querySelectorAll(".pr-chip").forEach(b => { b.onclick = () => { sfx("click"); b.classList.toggle("on"); b.setAttribute("aria-pressed", String(b.classList.contains("on"))); }; });
      c.ready();
    });
  },

  mission(host, c) {
    const { d, mod } = c;
    const alone = d.k === "hazlo";
    const WHO = ["Familia", "Pareja", "Amigos", "Trabajo", "Un desconocido"];
    const WHEN = alone ? ["Ahora mismo", "Después de comer", "Al llegar a casa", "Antes de dormir", "Mañana al despertar"] : ["Ahora mismo", "Al mediodía", "Esta tarde", "Esta noche", "Mañana"];
    let who = alone ? "-" : "", when = "";
    const chips = (list, name) => `<div class="pr-chips" data-g="${name}">${list.map(x => `<button type="button" class="pr-chip" data-v="${esc(x)}" aria-pressed="false">${esc(x)}</button>`).join("")}</div>`;
    host.innerHTML = `
      <p class="pr-bigmission">${ico("map")} <span>${esc(d.m)}</span></p>
      ${alone ? "" : `<p class="pr-q">¿Con quién?</p>${chips(WHO, "who")}`}
      <p class="pr-q">¿Cuándo?</p>${chips(WHEN, "when")}
      <p class="muted small">Quien decide el momento de antemano, lo cumple mucho más. Mañana te pregunto cómo te fue.</p>`;
    host.querySelectorAll(".pr-chip").forEach(b => {
      b.onclick = () => {
        sfx("click");
        const g = b.closest("[data-g]");
        g.querySelectorAll(".pr-chip").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
        if (g.dataset.g === "who") who = b.dataset.v; else when = b.dataset.v;
        if (who && when) {
          prRec(mod.id).m = { who: who === "-" ? "" : who, when, at: today(), st: "p" };
          saveSoon();
          c.ready(`${ico("flag")} Me comprometo`);
        }
      };
    });
  }
};

/* Sin IA: imprevistos. Te contestan algo inesperado y tienes 20 segundos para responder en voz alta. */
function prTwist(host, c) {
  const list = shuffle(PR_TWISTS);
  let k = 0;
  const paint = () => {
    host.innerHTML = `
      ${prSceneHtml(c.d.e2, `${c.d.n}2`, c.d.k)}
      ${c.run.parts?.length ? `<p class="pr-bub mine">${prMixHtml(c.run.parts)}</p>` : ""}
      <div class="pr-twist"><small>${ico("bolt")} ¡Imprevisto!</small><p>${esc(list[k])}</p></div>
      <p class="pr-q">Contesta en voz alta antes de que acabe el tiempo.</p>
      <div class="pr-count20" aria-live="off"><span>20</span></div>
      <div class="row-actions"><button type="button" class="btn-primary pr-go20">${ico("stopwatch")} ¡Ya!</button></div>`;
    host.querySelector(".pr-go20").onclick = () => {
      let left = 20;
      const num = host.querySelector(".pr-count20 span");
      host.querySelector(".pr-count20").classList.add("on");
      host.querySelector(".row-actions").innerHTML = `<button type="button" class="btn-primary pr-did">${ico("check")} Ya contesté</button>`;
      const ask = () => {
        prHush();
        host.querySelector(".row-actions").innerHTML = `<button type="button" class="btn-primary" data-ok="1">${ico("star")} Me salió</button><button type="button" class="btn-secondary" data-ok="0">${ico("repeat")} Me trabé</button>`;
        host.querySelectorAll("[data-ok]").forEach(b => {
          b.onclick = () => {
            const ok = b.dataset.ok === "1";
            if (ok) { sfx("ok"); host.querySelector(".row-actions").innerHTML = `<p class="pr-tip good">¡Eso es soltura! Nada te pilla de sorpresa.</p>`; c.ready(); return; }
            k = (k + 1) % list.length;
            sfx("flip");
            paint();
            host.insertAdjacentHTML("afterbegin", `<p class="pr-tip">Trabarse es practicar. Recuerda: ${c.d.st.map(s => esc(s.t).toLowerCase()).join(" → ")}. Otra vez.</p>`);
          };
        });
      };
      host.querySelector(".pr-did").onclick = ask;
      const tick = () => { if (!host.isConnected) return; left -= 1; num.textContent = left; if (left <= 0) { sfx("bad"); ask(); } else prLater(tick, 1000); };
      prLater(tick, 1000);
    };
  };
  paint();
}

/* Con IA: conversación de tres turnos con un personaje. */
function prRoleplay(host, c) {
  const { d, mod, pillar } = c;
  const faces = ["seria", "curiosa", "neutral", "queja", "calida", "insegura", "asombro", "agresiva", "ludica", "analitica"];
  const boy = prHash(d.n) % 2 === 0;
  const msgs = [];
  let turn = 0;
  host.innerHTML = `
    <p class="pr-lead">Conversación de verdad: la IA hace de la otra persona. Tienes tres turnos.</p>
    ${prSceneHtml(d.e2, `${d.n}2`, d.k)}
    <details class="pr-hint"><summary>${ico("bulb")} Ver la fórmula</summary>${prBlocksHtml(d, { examples: false })}</details>
    <div class="pr-chat" aria-live="polite"></div>
    <form class="pr-chatform">
      <textarea id="pr-talk" rows="2" placeholder="¿Qué le dices?" aria-label="Lo que le dices"></textarea>
      <div class="row-actions"><button type="submit" class="btn-primary">Decírselo ▶</button>${prMicHtml("pr-talk")}</div>
    </form>`;
  prBindMics(host);
  const chat = host.querySelector(".pr-chat"), form = host.querySelector("form"), ta = host.querySelector("#pr-talk");
  const sys = `${aiRulesFor(pillar)}\n\nJUEGO DE ROL PARA PRACTICAR. Escena: ${d.e2}\nTú haces SOLO de la otra persona, natural y creíble. El alumno practica «${d.n}»: ${d.c}\nPasos que debería usar:\n${d.st.map((s, i) => `${i + 1}. ${s.t} (por ejemplo: ${s.s})`).join("\n")}\nNo cedas a la primera; ablándate si lo hace bien. Si el alumno insulta, amenaza o engaña, díselo en el consejo.\nContesta SIEMPRE y SOLO con un JSON: {"dice": "lo que contesta tu personaje, máximo 25 palabras", "cara": "una de: ${faces.join(", ")}", "consejo": "una frase corta para el alumno: algo que hizo bien o un cambio concreto", "pasos": [${d.st.map(() => "true o false").join(", ")}]}. En "pasos" marca los que el alumno ya usó en algún turno.`;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = ta.value.trim();
    if (!text) { ta.focus(); return; }
    prHush();
    chat.querySelectorAll(".ai-err").forEach(x => x.remove());
    ta.value = "";
    form.querySelectorAll("button, textarea").forEach(x => { x.disabled = true; });
    chat.insertAdjacentHTML("beforeend", `<p class="pr-bub mine">${esc(text)}</p><div class="pr-scene pr-wait">${`<img class="pr-face" src="icons/ui/face_${boy ? "" : "b_"}neutral.webp" alt="">`}<div><p class="pr-bub">…</p></div></div>`);
    msgs.push({ role: "user", content: text });
    try {
      const r = await aiChat([{ role: "system", content: sys }, ...msgs], { json: true, maxTokens: 500, temperature: 0.7 });
      if (!host.isConnected) return;
      msgs.push({ role: "assistant", content: JSON.stringify(r) });
      turn += 1;
      const face = faces.includes(r.cara) ? r.cara : "neutral";
      const wait = chat.querySelector(".pr-wait");
      wait.classList.remove("pr-wait");
      wait.querySelector("img").src = `icons/ui/face_${boy ? "" : "b_"}${face}.webp`;
      wait.querySelector(".pr-bub").textContent = r.dice || "…";
      if (r.consejo) wait.insertAdjacentHTML("afterend", `<p class="pr-advice">${ico("bulb")} ${esc(r.consejo)}</p>`);
      const used = Array.isArray(r.pasos) ? r.pasos : [];
      if (turn >= 3) {
        form.remove();
        const n = used.filter(Boolean).length;
        chat.insertAdjacentHTML("beforeend", `<div class="pr-chips">${d.st.map((s, i) => `<span class="pr-chip ${used[i] ? "on" : ""}" style="--sc:${PR_COLORS[i % 6]}">${used[i] ? ico("check") : ""} ${esc(s.t)}</span>`).join("")}</div><p class="pr-score">Usaste ${n} de ${d.st.length} pasos.</p>`);
        c.ready();
      }
    } catch (err) {
      msgs.pop();
      chat.querySelector(".pr-wait")?.remove();
      chat.lastElementChild?.remove();
      ta.value = text;
      chat.insertAdjacentHTML("beforeend", `<p class="ai-err">${ico("warning")} ${esc(err.message)} <button type="button" class="link-btn pr-off">Practicar sin IA</button></p>`);
      chat.querySelector(".pr-off").onclick = () => prTwist(host, c);
    }
    form.querySelectorAll("button, textarea").forEach(x => { x.disabled = false; });
    if (form.isConnected) ta.focus();
  };
}

/* Fin: estrella, XP y qué sigue. */
async function prFinish(body, mod, pillar, ws) {
  const d = prOf(mod.id), run = prData().run, rec = prRec(mod.id), g = state.progress.game;
  const first = !rec.n;
  // Saltarse casi todo no cuenta como entrenarla.
  if ((run.did || 0) < Math.ceil(run.flow.length / 2)) {
    run.i = 0; run.did = 0;
    body.innerHTML = `
      <div class="card pr-end" style="${pc(pillar.color)}">
        ${pfImg("think")}
        <h3>Te saltaste casi todo</h3>
        <p class="pr-idea">Se aprende haciéndola. ¿Le das otra vuelta?</p>
        <div class="row-actions pr-end-acts"><button type="button" class="btn-primary pr-again">${ico("bolt")} Entrenarla</button><button type="button" class="btn-secondary pr-leave">Salir</button></div>
      </div>`;
    body.querySelector(".pr-again").onclick = () => { sfx("click"); prPlay(body, mod, pillar, ws); };
    body.querySelector(".pr-leave").onclick = () => { sfx("click"); prExit(mod, ws); };
    return;
  }
  delete prData().run;
  delete rec.pause;
  rec.r = today();
  if (run.quick) rec.rv = (rec.rv || 0) + 1;
  else {
    rec.n = (rec.n || 0) + 1;
    rec.at = today();
    if (run.parts) rec.mine = run.parts.join(" ").slice(0, 600);
    if (run.m0 !== null && run.m1 !== null) rec.gain = [...(rec.gain || []), [today(), run.m0, run.m1]].slice(-12);
  }
  prData().last = mod.id;
  const xp = run.quick ? 15 : first ? 60 : 25;
  g.bonus_xp += xp;
  track("train");
  track("correct");
  const star = run.quick ? false : setMastery(mod.id, "named");
  state.combo += 1;
  g.best_combo = Math.max(g.best_combo, state.combo);
  prMarkPractised(mod.id);
  body.innerHTML = `
    <div class="card pr-end" style="${pc(pillar.color)}">
      ${pfImg("happy")}
      <h3 class="pr-title" tabindex="-1">${run.quick ? "¡Repasada!" : first ? "¡Ya sabes hacerla!" : "¡Otra vez dominada!"}</h3>
      <p class="pr-idea">«${esc(d.n)}»</p>
      ${prBlocksHtml(d, { examples: false })}
      ${run.m0 !== null && run.m1 !== null ? `<p class="pr-score">De <b>${run.m0}</b> a <b>${run.m1}</b></p>` : ""}
      <p class="pr-gain">${star ? `${ico("star")} Estrella 1 · ` : ""}+${xp} XP</p>
      ${rec.m?.st === "p" && !run.quick ? `<p class="pr-bigmission">${ico("map")} <span><b>${esc([rec.m.when, rec.m.who].filter(Boolean).join(" · "))}</b><br>${esc(d.m)}</span></p>` : ""}
      <div class="row-actions pr-end-acts"></div>
    </div>`;
  const acts = body.querySelector(".pr-end-acts");
  const nxt = prNext(pillar.id, mod.id);
  const add = (html, cls, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = html; b.onclick = () => { sfx("click"); fn(); }; acts.appendChild(b); };
  const inPlan = typeof plTodayTech === "function" && plTodayTech() === mod.id;
  if (inPlan) add(`${ico("calendar")} Volver a mi plan`, "btn-primary", () => go("plans", { planPick: "", planList: false }));
  if (nxt) add(`${ico("bolt")} Siguiente: ${esc(prName(nxt.mod))}`, inPlan ? "btn-secondary" : "btn-primary", () => prLaunch(nxt.mod.id));
  if (d.k === "voz") add(`${ico("chart")} Medir mi voz`, "btn-secondary", () => go("voice", { vzTab: "analyzer" }));
  add(`${ico("bulb")} Ver la lección`, "btn-secondary", () => setStage(mod, "hook", ws));
  add(`${ico("home")} Ir a la Base`, "btn-secondary", () => go("home"));
  sfx("quest");
  if (first) confetti(); else burst(body.querySelector(".pr-end .prof-img"), 40);
  await persistProgress();
  renderSidebar();
}

/* Al dominar la técnica, su primer ejercicio de «Tus 10» cuenta como aprobado. */
function prMarkPractised(modId) {
  state.progress.drill_results[modId] = true;
  if (typeof d10Approve === "function") d10Approve(modId, 0);
}

/* La siguiente técnica sin entrenar: primero en el mismo módulo, luego en los demás. */
function prNext(pillarId, skip = "") {
  const list = openPillars();
  const at = Math.max(0, list.findIndex(p => p.id === pillarId));
  for (const p of [...list.slice(at), ...list.slice(0, at)]) {
    const m = d10Modules(p).find(x => x.id !== skip && prOf(x.id) && !prDone(x.id));
    if (m) return { mod: m, pillar: p };
  }
  return null;
}

/* ---------- Misiones en la vida real ---------- */

function prPending() {
  return Object.entries(prData().t).filter(([id, r]) => r.m?.st === "p" && findModule(id) && prOf(id)).map(([id, r]) => ({ id, m: r.m })).sort((a, b) => (a.m.at < b.m.at ? -1 : 1));
}

function prMissionPanel(host, mod, d, after = null) {
  if (!host) return;
  const rec = prRec(mod.id), m = rec.m;
  host.innerHTML = `
    <div class="card pr-mission">
      <h3>${ico("map")} Tu misión${m?.st === "p" ? ` <span class="timer-pill">${esc([m.when, m.who].filter(Boolean).join(" · "))}</span>` : ""}</h3>
      <p class="pr-bigmission"><span>${esc(d.m)}</span></p>
      ${m?.st === "ok" ? `<p class="pr-tip good">La usaste el ${esc(m.done || m.at)}${m.what ? `: «${esc(m.what)}»` : "."}</p>` : ""}
      <div class="row-actions">
        <button type="button" class="btn-primary pr-used">${ico("check")} ${m?.st === "ok" ? "La usé otra vez" : "Ya la usé"}</button>
        ${m?.st === "p" ? `<button type="button" class="btn-secondary pr-drop">Quitar el compromiso</button>` : ""}
      </div>
      <div class="pr-usedform"></div>
    </div>`;
  host.querySelector(".pr-used").onclick = () => { sfx("click"); prUsedForm(host.querySelector(".pr-usedform"), mod, d, () => { if (after) after(); else prMissionPanel(host, mod, d); }); };
  const drop = host.querySelector(".pr-drop");
  if (drop) drop.onclick = () => { sfx("click"); delete rec.m; saveSoon(); if (after) after(); else prMissionPanel(host, mod, d); };
}

/* «Ya la usé»: cuentas qué pasó y ganas la estrella 3. */
function prUsedForm(slot, mod, d, after) {
  let how = "";
  const id = `pr-what-${mod.id}`;
  slot.innerHTML = `
    <label class="pr-q" for="${id}">¿Qué pasó?</label>
    <textarea id="${id}" rows="2" placeholder="Se lo dije a mi hermana y…"></textarea>
    <p class="pr-q">¿Cómo te salió?</p>
    <div class="pr-chips">${["Bien", "A medias", "Mal, pero lo intenté"].map(x => `<button type="button" class="pr-chip" data-how="${x}" aria-pressed="false">${x}</button>`).join("")}</div>
    <p class="pr-tip" role="status"></p>
    <div class="row-actions">${prMicHtml(id)}<button type="button" class="btn-primary pr-save">${ico("star")} Guardar (estrella 3)</button></div>`;
  prBindMics(slot);
  slot.querySelectorAll("[data-how]").forEach(b => { b.onclick = () => { sfx("click"); how = b.dataset.how; slot.querySelectorAll("[data-how]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); }; });
  slot.querySelector(".pr-save").onclick = async () => {
    const text = slot.querySelector("textarea").value.trim();
    if (text.length < 5 || !how) {
      const tip = slot.querySelector(".pr-tip");
      tip.className = "pr-tip bad";
      tip.textContent = text.length < 5 ? "Cuenta en una frase qué pasó." : "Toca cómo te salió.";
      return;
    }
    const rec = prRec(mod.id);
    state.progress.calibration_notes.unshift({
      module: mod.id, date: new Date().toISOString(),
      context: `Misión: ${d.n}${rec.m?.who ? ` · ${rec.m.who}` : ""}`.slice(0, 120),
      cue: text.slice(0, 400), hypothesis: d.m, lesson: "",
      outcome: how === "Bien" ? "Confirmada" : how === "A medias" ? "Parcial" : "Refutada (aprendizaje)"
    });
    rec.m = Object.assign(rec.m || { at: today() }, { st: "ok", done: today(), what: text.slice(0, 160) });
    const star = setMastery(mod.id, "applied");
    state.progress.game.missions[mod.id] = true;
    track("log");
    track("mission");
    sfx("quest");
    toast("¡La usaste de verdad!", star ? "Estrella 3 conseguida." : "Apuntada en tu bitácora.", "good", "star");
    await persistProgress();
    renderSidebar();
    if (typeof refreshModuleChrome === "function") refreshModuleChrome(mod);
    after();
  };
}

/* ---------- Ficha: la técnica en una pantalla, sin tecnicismos ---------- */

function prFichaHtml(mod) {
  const d = prOf(mod.id);
  if (!d) return "";
  return `
    <div class="card pr-ficha">
      <p class="pr-idea">${esc(d.c)}</p>
      <h4>${d.k === "hazlo" ? "Cómo se hace" : "La fórmula"}</h4>
      ${prBlocksHtml(d, { examples: d.k === "hazlo" })}
      ${d.k === "hazlo" ? "" : `<h4>Un ejemplo</h4>${prSceneHtml(d.e, d.n, d.k)}${prVersusHtml(d)}`}
      <div class="row-actions">
        <button type="button" class="btn-primary pr-ficha-go">${ico("bolt")} Entrenarla · ${prMins(d)} min</button>
        <button type="button" class="btn-secondary pr-ficha-hear">${ico("sound")} Oírla</button>
      </div>
    </div>`;
}

function prFichaBind(host, mod) {
  const d = prOf(mod.id), go1 = host.querySelector(".pr-ficha-go");
  if (!d || !go1) return;
  go1.onclick = () => { sfx("click"); prLaunch(mod.id); };
  host.querySelector(".pr-ficha-hear").onclick = () => prSpeak(`${d.n}. ${d.c} ${d.k === "hazlo" ? d.st.map(s => s.t).join(". ") : `Por ejemplo. ${d.e} Le dices: ${d.st.map(s => s.s).join(" ")}`}`, { rate: 0.95 });
}

/* ---------- Reto: responde tú (sin opciones) ---------- */

function prModeToggleHtml() {
  return `<div class="pr-mode" role="group" aria-label="Cómo responder"><button type="button" data-classic="0" class="${prClassic() ? "" : "on"}" aria-pressed="${!prClassic()}">Respondo yo</button><button type="button" data-classic="1" class="${prClassic() ? "on" : ""}" aria-pressed="${prClassic()}">Con opciones</button></div>`;
}

function prBindMode(host, repaint) {
  host.querySelectorAll("[data-classic]").forEach(b => { b.onclick = () => { sfx("click"); prData().classic = b.dataset.classic === "1"; saveSoon(); repaint(); }; });
}

function prDrill(body, mod, pillar, ws) {
  const list = drillsOf(mod);
  const idx = (state.drillIndices[mod.id] || 0) % list.length;
  const drill = list[idx];
  const type = idx % 3 === 2 ? "judge" : "open";
  body.innerHTML = `
    <div class="card drill-box">
      <div class="timer-bar"><span class="timer-pill">Reto ${idx + 1} / ${list.length}</span>${prModeToggleHtml()}</div>
      <div class="pr-host"></div>
      <div class="pr-drill-after"></div>
    </div>`;
  prBindMode(body, () => renderModuleView(ws));
  prAct(body.querySelector(".pr-host"), mod, type, drill, async (ok, x) => {
    reward(ok, x?.el || null, { base: 20 });
    const star = ok ? setMastery(mod.id, "named") : false;
    state.progress.drill_results[mod.id] = Boolean(state.progress.drill_results[mod.id]) || ok;
    if (ok) d10Approve(mod.id, idx);
    if (!state.drillRuns) state.drillRuns = {};
    const run = idx === 0 || !state.drillRuns[mod.id] ? { hits: 0, n: 0 } : state.drillRuns[mod.id];
    run.n += 1;
    if (ok) run.hits += 1;
    state.drillRuns[mod.id] = run;
    const last = idx === list.length - 1;
    const slot = body.querySelector(".pr-drill-after");
    if (last) {
      mountEndBanner(slot, mod, pillar, {
        kicker: "Fin de los retos",
        title: `Terminaste los ${list.length} retos`,
        text: run.n === list.length ? `Esta vuelta te salieron <strong>${run.hits} de ${list.length}</strong>. Ahora úsala con alguien de verdad.` : "Ahora úsala con alguien de verdad.",
        actions: [
          { primary: true, label: `${ico("map")} Mi misión`, run: () => setStage(mod, "mission", ws) },
          nextModuleAction(mod, pillar),
          { label: `${ico("repeat")} Otra vuelta`, run: () => { state.drillIndices[mod.id] = 0; state.drillRuns[mod.id] = { hits: 0, n: 0 }; renderModuleView(ws); } }
        ]
      });
    } else {
      slot.innerHTML = `${star ? `<div class="gain">${ico("star")} Estrella 1 desbloqueada</div>` : ""}<div class="row-actions" style="margin-top:12px;"><button type="button" class="btn-primary pr-nextdrill">Siguiente reto ▶</button><button type="button" class="btn-secondary" data-prof="explain">${ico("sound")} Que el profesor me lo explique</button></div>`;
      slot.querySelector(".pr-nextdrill").onclick = () => { sfx("flip"); pfShut(); state.drillIndices[mod.id] = (idx + 1) % list.length; renderModuleView(ws); window.scrollTo({ top: 0 }); };
    }
    await persistProgress();
    renderSidebar();
    refreshModuleChrome(mod);
  });
}

/* ---------- Base: «Tu entrenamiento de hoy» ---------- */

const PR_GAPS = [1, 3, 7, 21];
function prHomeData() {
  const d = prData();
  const run = d.run && findModule(d.run.mod) ? d.run : null;
  const paused = Object.entries(d.t).find(([id, r]) => r.pause && findModule(id));
  const anchor = findModule(d.last) || findModule(state.progress.resume?.module);
  const go1 = run ? findModule(run.mod) : paused ? findModule(paused[0]) : prNext(anchor?.pillar.id || state.curriculum.pillars[0].id);
  // Repaso espaciado: 1, 3, 7 y 21 días tras cada repaso (Cepeda y colegas, 2006).
  const review = Object.entries(d.t).filter(([id, r]) => r.n && prOf(id) && findModule(id) && (r.r || r.at || "") <= today(PR_GAPS[Math.min(r.rv || 0, 3)])).sort((a, b) => ((a[1].r || a[1].at) < (b[1].r || b[1].at) ? -1 : 1))[0];
  return { resume: Boolean(run || paused), next: go1, review: review ? findModule(review[0]).mod : null, pending: prPending() };
}

function prHomeHtml() {
  if (!state.practica || !Object.keys(state.practica).length) return "";
  const { resume, next, review, pending } = prHomeData();
  const trained = allModules().filter(m => prDone(m.id)).length, total = allModules().length;
  const p = pending[0], pm = p && findModule(p.id);
  return `
    <section class="pr-home" aria-label="Tu entrenamiento de hoy">
      ${p ? `
        <div class="pr-home-mission">
          <div><small>${ico("map")} Tu misión pendiente · ${esc([p.m.when, p.m.who].filter(Boolean).join(" · "))}</small><p>${esc(prOf(p.id).m)}</p></div>
          <div class="row-actions"><button type="button" class="btn-primary btn-sm" data-used="${esc(p.id)}">${ico("check")} Ya la hice</button><button type="button" class="btn-secondary btn-sm" data-open-mission="${esc(p.id)}">Verla</button></div>
          <div class="pr-usedform"></div>
        </div>` : ""}
      ${next ? `
        <div class="pr-home-main" style="${pc(next.pillar.color)}">
          <span class="pr-home-ico">${ico(next.mod.icon)}</span>
          <div class="pr-home-txt">
            <small>Tu entrenamiento de hoy · ${esc(shortName(next.pillar))}</small>
            <h3>${esc(prName(next.mod))}</h3>
            <p>${esc(prIdea(next.mod))}</p>
          </div>
          <button type="button" class="btn-primary" data-train="${esc(next.mod.id)}">${ico("bolt")} ${resume ? "Seguir" : "Entrenar"} · ${prMins(prOf(next.mod.id))} min</button>
        </div>` : ""}
      <div class="pr-home-foot">
        <span>${ico("check")} ${trained} de ${total} técnicas entrenadas</span>
        ${review ? `<button type="button" class="btn-secondary btn-sm" data-review="${esc(review.id)}" title="Repasar a los 1, 3, 7 y 21 días fija mejor lo aprendido (Cepeda y colegas, 2006)">${ico("repeat")} Repaso de 1 min: ${esc(prName(review))}</button>` : ""}
      </div>
    </section>`;
}

function prHomeBind(ws) {
  ws.querySelectorAll("[data-train]").forEach(b => {
    b.onclick = () => {
      sfx("click");
      prLaunch(b.dataset.train);
    };
  });
  ws.querySelectorAll("[data-review]").forEach(b => { b.onclick = () => { sfx("click"); delete prData().run; prLaunch(b.dataset.review, true); }; });
  ws.querySelectorAll("[data-open-mission]").forEach(b => { b.onclick = () => { sfx("click"); state.moduleStage[b.dataset.openMission] = "mission"; go("module", { activeModuleId: b.dataset.openMission, expandedPillar: findModule(b.dataset.openMission).pillar.id }); }; });
  ws.querySelectorAll("[data-used]").forEach(b => {
    b.onclick = () => { sfx("click"); const { mod } = findModule(b.dataset.used); prUsedForm(b.closest(".pr-home-mission").querySelector(".pr-usedform"), mod, prOf(mod.id), () => renderWorkspace()); };
  });
}

/* ---------- Módulo: qué sabrás hacer, chuleta y prueba final ---------- */

function prWorldHtml(pillar) {
  const f = state.practica?._finales?.[pillar.id];
  if (!f) return "";
  const n = pillar.modules.filter(m => prDone(m.id)).length, total = pillar.modules.length;
  const best = prData().boss[pillar.id];
  const nxt = pillar.modules.some(m => prOf(m.id) && !prDone(m.id)) ? prNext(pillar.id) : null;
  return `
    <div class="card pr-road" style="${pc(pillar.color)}">
      <div>
        <h3>Al terminar sabrás…</h3>
        <ul class="pr-can">${f.can.map(x => `<li>${ico("check")} ${esc(x)}</li>`).join("")}</ul>
      </div>
      <div class="pr-road-side">
        <div class="pr-road-bar"><span>${n} de ${total} técnicas entrenadas</span><div class="bar"><div style="width:${Math.round((n / total) * 100)}%"></div></div></div>
        ${nxt ? `<button type="button" class="btn-primary" data-train="${esc(nxt.mod.id)}">${ico("bolt")} Entrenar: ${esc(prName(nxt.mod))}</button>` : ""}
        <button type="button" class="btn-secondary" data-pr-go="cheat">${ico("scroll")} Chuleta del módulo</button>
        <button type="button" class="btn-secondary" data-pr-go="boss">${ico("trophy")} Prueba final: ${esc(f.t)}${best !== undefined ? ` · ${best}/8` : ""}</button>
      </div>
    </div>`;
}

function prWorldBind(ws, pillar) {
  prHomeBind(ws);
  ws.querySelectorAll("[data-pr-go]").forEach(b => { b.onclick = () => { sfx("click"); go(b.dataset.prGo, { activePillar: pillar.id, expandedPillar: pillar.id, prBoss: null }); }; });
}

function prPillar() { return state.curriculum.pillars.find(p => p.id === state.activePillar) || state.curriculum.pillars[0]; }

/* Chuleta: todas las fórmulas del módulo en una página. */
function renderCheatView(ws) {
  const pillar = prPillar();
  const mods = d10Modules(pillar).filter(m => prOf(m.id));
  ws.innerHTML = `
    <div class="module-header">
      <button type="button" class="btn-secondary btn-sm" id="pr-back">← ${esc(shortName(pillar))}</button>
      <h2>Chuleta de ${esc(shortName(pillar))}</h2>
      <p class="muted small" style="margin-top:6px;">Todas las fórmulas en una página. Míralas justo antes de usarlas.</p>
      <input class="sidebar-search pr-cheat-q" type="search" placeholder="Buscar en la chuleta…" aria-label="Buscar en la chuleta">
    </div>
    <div class="pr-cheat" style="${pc(pillar.color)}">
      ${mods.map(m => {
        const d = prOf(m.id);
        return `
          <article class="pr-cheat-card" data-q="${esc(srchNorm(`${d.n} ${d.c} ${m.title} ${d.st.map(s => `${s.t} ${s.s}`).join(" ")}`))}">
            <h3>${ico(m.icon)} ${esc(d.n)} ${prDone(m.id) ? ico("check") : ""}</h3>
            <p>${esc(d.c)}</p>
            ${prBlocksHtml(d)}
            <button type="button" class="btn-secondary btn-sm" data-train="${esc(m.id)}">${ico("bolt")} Entrenar</button>
          </article>`;
      }).join("")}
    </div>`;
  document.getElementById("pr-back").onclick = () => { sfx("click"); go("world", { activePillar: pillar.id }); };
  ws.querySelector(".pr-cheat-q").oninput = (e) => { const q = srchNorm(e.target.value.trim()); ws.querySelectorAll(".pr-cheat-card").forEach(x => { x.hidden = Boolean(q) && !x.dataset.q.includes(q); }); };
  prHomeBind(ws);
}

/* Prueba final: una situación completa de cuatro momentos y un proyecto real. */
function renderBossView(ws) {
  const pillar = prPillar();
  const f = state.practica?._finales?.[pillar.id];
  if (!f) { go("world", { activePillar: pillar.id }); return; }
  if (!state.prBoss || state.prBoss.p !== pillar.id) state.prBoss = { p: pillar.id, i: -1, pts: 0 };
  const b = state.prBoss;
  const boy = prHash(pillar.id) % 2 === 0;
  const face = (m) => `<img class="pr-face" src="icons/ui/face_${boy ? "" : "b_"}${m}.webp" alt="" draggable="false">`;
  const top = `
    <div class="pr-top" style="${pc(pillar.color)}">
      <button type="button" class="icon-btn pr-x" aria-label="Salir de la prueba" title="Salir">✕</button>
      <div class="pr-prog">${f.turns.map((_, k) => `<i class="${k < b.i ? "done" : k === b.i ? "on" : ""}"></i>`).join("")}</div>
      <span class="pr-count">${b.pts} pts</span>
    </div>`;
  const exit = () => { sfx("click"); prHush(); state.prBoss = null; go("world", { activePillar: pillar.id }); };
  if (b.i < 0) {
    ws.innerHTML = `
      <div class="card pr-cover" style="${pc(pillar.color)}">
        <span class="level-pill">${ico("trophy")} Prueba final · ${esc(shortName(pillar))}</span>
        <h3>${esc(f.t)}</h3>
        <p class="pr-idea">${esc(f.e)}</p>
        <p class="muted">Cuatro momentos. En cada uno contestas tú; no hay opciones para elegir. Al final, un proyecto para hacerlo de verdad.</p>
        <div class="row-actions"><button type="button" class="btn-primary pr-go">${ico("swords")} Empezar la prueba</button><button type="button" class="btn-secondary pr-x">Volver al módulo</button></div>
      </div>`;
    ws.querySelector(".pr-go").onclick = () => { sfx("click"); b.i = 0; renderBossView(ws); window.scrollTo({ top: 0 }); };
    ws.querySelector(".pr-x").onclick = exit;
    return;
  }
  if (b.i >= f.turns.length) {
    const best = Math.max(prData().boss[pillar.id] || 0, b.pts);
    const isNew = prData().boss[pillar.id] === undefined;
    prData().boss[pillar.id] = best;
    if (!b.paid) { b.paid = true; state.progress.game.bonus_xp += isNew ? 80 : 30; track("train"); sfx("quest"); confetti(); persistProgress(); }
    ws.innerHTML = `
      <div class="card pr-end" style="${pc(pillar.color)}">
        ${pfImg("happy")}
        <h3>${b.pts >= 7 ? "¡Prueba superada con nota!" : b.pts >= 4 ? "¡Prueba superada!" : "Buen intento: repítela mañana"}</h3>
        <p class="pr-score"><b>${b.pts}</b> de 8 puntos</p>
        <p class="pr-bigmission">${ico("flag")} <span><b>Tu proyecto de verdad</b><br>${esc(f.p)}</span></p>
        <div class="row-actions pr-end-acts"><button type="button" class="btn-primary pr-again">${ico("repeat")} Repetir la prueba</button><button type="button" class="btn-secondary pr-x">Volver al módulo</button></div>
      </div>`;
    ws.querySelector(".pr-again").onclick = () => { sfx("click"); state.prBoss = null; renderBossView(ws); };
    ws.querySelector(".pr-x").onclick = exit;
    return;
  }
  const t = f.turns[b.i];
  ws.innerHTML = `
    ${top}
    <div class="card pr-card" style="${pc(pillar.color)}">
      <p class="pr-kick">${esc(f.t)}</p>
      <div class="pr-scene big">${face(t.f)}<div><p class="pr-bub">${esc(t.s)}</p></div></div>
      <textarea id="pr-boss" rows="3" placeholder="¿Qué dices o qué haces?" aria-label="Tu respuesta"></textarea>
      <p class="pr-tip" role="status"></p>
      <div class="row-actions pr-acts">
        <button type="button" class="btn-primary pr-ok">Responder ▶</button>
        ${prMicHtml("pr-boss")}
        <button type="button" class="btn-secondary pr-clue">${ico("bulb")} Pista</button>
      </div>
      <div class="pr-post"></div>
    </div>`;
  prBindMics(ws);
  ws.querySelector(".pr-x").onclick = exit;
  const ta = ws.querySelector("#pr-boss"), tip = ws.querySelector(".pr-tip"), post = ws.querySelector(".pr-post");
  ws.querySelector(".pr-clue").onclick = () => { sfx("flip"); tip.className = "pr-tip"; tip.textContent = t.h; };
  ws.querySelector(".pr-ok").onclick = () => {
    const mine = ta.value.trim();
    if (mine.length < 3) { tip.className = "pr-tip bad"; tip.textContent = "Contesta algo, aunque sea corto."; ta.focus(); return; }
    prHush();
    sfx("flip");
    ta.remove();
    tip.textContent = "";
    ws.querySelector(".pr-acts").remove();
    post.innerHTML = `
      <p class="pr-bub mine">${esc(mine)}</p>
      <p class="pr-advice">${ico("bulb")} ${esc(t.h)}</p>
      <div class="pr-say good"><small>${ico("check")} Una buena respuesta</small><p>${prTxt(t.a)}</p></div>
      <div class="pr-coach-slot"></div>
      <p class="pr-q">¿Cómo estuvo la tuya?</p>
      <div class="pr-grades"><button type="button" data-g="2">${ico("star")} Igual de buena</button><button type="button" data-g="1">${ico("bulb")} Cerca</button><button type="button" data-g="0">${ico("repeat")} Lejos</button></div>`;
    prCoach(post.querySelector(".pr-coach-slot"), pillar.modules[0], { n: f.t, c: f.e, st: [{ t: t.h, s: t.a }] }, t.s, mine);
    post.querySelectorAll("[data-g]").forEach(x => { x.onclick = () => { sfx(x.dataset.g === "0" ? "click" : "ok"); b.pts += Number(x.dataset.g); b.i += 1; renderBossView(ws); window.scrollTo({ top: 0 }); }; });
  };
}

/* ---------- Para el profesor y la IA ---------- */

/* La lección hablada del profesor, en palabras de todos los días. */
function prLesson(mod) {
  const d = prOf(mod.id);
  if (!d) return null;
  if (lecOf(mod.id)) return [...lecSpeech(mod), "¿La entrenamos, o tienes alguna duda?"];
  const out = [`Vamos con esta: «${d.n}».`, d.c];
  if (d.k === "hazlo") {
    out.push("Se hace así.", ...d.st.map((s, i) => `${["Primero", "Segundo", "Tercero", "Cuarto", "Quinto", "Sexto"][i]}: ${s.s}`));
  } else {
    out.push(`Imagina esto. ${d.e}`, `Casi todo el mundo contesta: ${prSpoken(d.x) || "nada"}`.replace(/([^.!?…])$/, "$1."), `Con la fórmula son ${d.st.length} pasos.`);
    d.st.forEach((s, i) => out.push(`${["Uno", "Dos", "Tres", "Cuatro", "Cinco", "Seis"][i]}: ${s.t.replace(/([^.!?…])$/, "$1.")}${prSpoken(s.s) ? ` Por ejemplo: «${prSpoken(s.s).replace(/[.…]+$/, "")}».` : ""}`));
  }
  out.push(`Tu misión: ${d.m}`, "¿La entrenamos, o tienes alguna duda?");
  return out;
}

function prContext(mod) {
  const d = prOf(mod.id);
  if (!d) return "";
  return `\nEn la app la llamamos «${d.n}»: ${d.c}${lecOf(mod.id) ? `\nDe qué trata: ${lecOf(mod.id).q}` : ""}\nFórmula:\n${d.st.map((s, i) => `${i + 1}. ${s.t}: ${s.s}`).join("\n")}${d.e ? `\nEscena de ejemplo: ${d.e} (respuesta floja: ${d.x})` : ""}\nMisión de hoy: ${d.m}\nEl alumno quiere PRACTICAR, no teoría: explica con palabras de todos los días, pon ejemplos que se puedan decir en voz alta y pídele que lo intente.`;
}
