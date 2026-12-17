/* Gimnasio de los sentidos: juegos que se adaptan a tu nivel (vista, oído, tacto) y ejercicios
   prácticos de nivel básico, medio y avanzado para los cinco sentidos. Usa las utilidades de memory.js
   (memLater, memClear, memStudy) y de app.js (ico, esc, shuffle, reward, track, persistProgress, toast). */

const SEN_SENSES = [
  { id: "sight", name: "Vista", icon: "se_sight", mod: "se_sight", who: "Sherlock", color: "#ffc83d" },
  { id: "hearing", name: "Oído", icon: "se_hearing", mod: "se_hearing", who: "Patrick Jane", color: "#38c6ff" },
  { id: "smell", name: "Olfato", icon: "se_smell", mod: "se_smell", who: "Sherlock", color: "#7dff6b" },
  { id: "taste", name: "Gusto", icon: "se_taste", mod: "se_taste", who: "un catador", color: "#ff4fa3" },
  { id: "touch", name: "Tacto", icon: "se_touch", mod: "se_touch", who: "Patrick Jane", color: "#9b6bff" }
];

const SEN_TIERS = [
  { id: "basic", tag: "BÁSICO", name: "Básico", levels: "niveles 1-3" },
  { id: "medium", tag: "MEDIO", name: "Medio", levels: "niveles 4-7" },
  { id: "adv", tag: "AVANZADO", name: "Avanzado", levels: "niveles 8-10" }
];

const SEN_GAMES = [
  { id: "hue", sense: "sight", icon: "sen_hue", name: "Matiz exacto", sub: "Un color es un poco distinto. ¿Cuál?",
    tip: "No mires casilla por casilla: mira el conjunto con la mirada relajada y deja que el distinto «salte». Si no salta, compara por filas." },
  { id: "count", sense: "sight", icon: "eye", name: "Cuenta en un vistazo", sub: "Puntos que aparecen un instante",
    tip: "No cuentes uno a uno: agrupa los puntos de 3 en 3 o de 4 en 4 y suma los grupos. Así se cuenta una sala sin que se note." },
  { id: "odd", sense: "sight", icon: "search", name: "El distinto", sub: "Una figura girada entre muchas iguales",
    tip: "Barre la cuadrícula siempre igual, como un escáner: de izquierda a derecha y de arriba abajo. Busca la abertura que apunta a otro lado." },
  { id: "pitch", sense: "hearing", icon: "sen_pitch", name: "¿Más agudo o más grave?", sub: "Dos notas casi iguales",
    tip: "Tararea por dentro la primera nota y compárala con la segunda. Con auriculares y en silencio se nota mucho más." },
  { id: "noise", sense: "hearing", icon: "sound", name: "Escucha en el ruido", sub: "¿En qué ruido hay una nota escondida?",
    tip: "Como en un café lleno: no escuches el ruido entero, busca un pitido fino y constante «por debajo». Es el efecto cóctel." },
  { id: "where", sense: "hearing", icon: "compass", name: "¿De dónde viene?", sub: "Con auriculares: localiza el sonido",
    tip: "Ponte auriculares. Cierra los ojos al escuchar y señala con la mano antes de responder: el cuerpo localiza mejor que la cabeza." },
  { id: "vibe", sense: "touch", icon: "sen_vibe", name: "Ritmo en la mano", sub: "Siente un ritmo corto y reconócelo",
    tip: "En el móvil lo notarás en la mano. Cuenta los golpes y fíjate en cuáles son largos. Si no vibra, lo oirás como golpecitos." }
];

/* ---------- Estado ---------- */

function senData() {
  const p = state.progress;
  p.senses = Object.assign({ games: {}, field: {}, wins: 0 }, p.senses || {});
  return p.senses;
}

function senGame(id) {
  const d = senData();
  if (!d.games[id]) d.games[id] = { level: 1, best: 0, plays: 0, wins: 0, fails: 0 };
  return d.games[id];
}

function senDef(id) {
  return SEN_GAMES.find(g => g.id === id);
}

function senSense(id) {
  return SEN_SENSES.find(s => s.id === id) || SEN_SENSES[0];
}

function senTierOf(level) {
  return level <= 3 ? SEN_TIERS[0] : level <= 7 ? SEN_TIERS[1] : SEN_TIERS[2];
}

/* Ejercicios prácticos: salen de los pasos de cada técnica del pilar (líneas «BÁSICO · Nombre: texto»). */
function senField(senseId) {
  const s = senSense(senseId);
  const found = typeof findModule === "function" ? findModule(s.mod) : null;
  const mod = found ? found.mod : null;
  const out = { basic: [], medium: [], adv: [] };
  (mod?.protocol || []).forEach(line => {
    const m = line.match(/^(BÁSICO|MEDIO|AVANZADO) · ([^:]+): (.+)$/);
    if (!m) return;
    const tier = SEN_TIERS.find(t => t.tag === m[1]);
    const list = out[tier.id];
    const mins = line.match(/(\d+) minutos?/);
    const secs = line.match(/(\d+) segundos/);
    list.push({
      id: `${senseId}_${tier.id}_${list.length + 1}`,
      name: m[2].trim(),
      text: m[3].trim(),
      timer: mins ? Number(mins[1]) * 60 : secs ? Number(secs[1]) : 60
    });
  });
  return out;
}

function senDoneCount(list) {
  const f = senData().field;
  return list.filter(ex => (f[ex.id]?.done || 0) > 0).length;
}

/* Un nivel se abre al hacer 2 ejercicios del anterior. Se puede mirar igualmente. */
function senTierOpen(field, tierId) {
  if (tierId === "basic") return true;
  if (tierId === "medium") return senDoneCount(field.basic) >= 2;
  return senDoneCount(field.medium) >= 2;
}

function senForModule(modId) {
  const map = { se_sight: "sight", se_hearing: "hearing", se_smell: "smell", se_taste: "taste", se_touch: "touch",
    se_training_plan: "sight", sh_five_senses: "sight", pj_muscle_reading: "touch", pv_paralinguistics: "hearing", se_kinesthetic: "touch", sh_naturalist: "smell" };
  return map[modId] || null;
}

/* ---------- Sonido (Web Audio) ---------- */

function senAudio(secs = 0) {
  if (!state.senCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    state.senCtx = new AC();
  }
  batWake(state.senCtx);
  batRest(state.senCtx, secs);
  return state.senCtx;
}

function senTone(freq, start, dur, gain = 0.18, pan = 0) {
  const ctx = senAudio(start + dur);
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.setValueAtTime(gain, t0 + dur - 0.03);
  g.gain.linearRampToValueAtTime(0, t0 + dur);
  let node = osc.connect(g);
  if (pan && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    node = g.connect(p);
  }
  node.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function senNoise(start, dur, gain = 0.12, pan = 0) {
  const ctx = senAudio(start + dur);
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const g = ctx.createGain();
  const t0 = ctx.currentTime + start;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.setValueAtTime(gain, t0 + dur - 0.03);
  g.gain.linearRampToValueAtTime(0, t0 + dur);
  let node = src.connect(g);
  if (pan && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    node = g.connect(p);
  }
  node.connect(ctx.destination);
  src.start(t0);
}

/* ---------- Vista principal ---------- */

function renderSensesView(ws) {
  memClear();
  if (state.senGameId) {
    const id = state.senGameId;
    state.senGameId = null;
    senStart(ws, id);
    return;
  }
  const d = senData();
  const focus = senSense(state.senFocus || "sight");
  const field = senField(focus.id);
  const games = SEN_GAMES.filter(g => g.sense === focus.id);
  const pillar = state.curriculum.pillars.find(p => p.id === "senses");
  const totalDone = Object.values(d.field).filter(f => f.done > 0).length;

  ws.innerHTML = `
    <section class="mem-hero">
      <div class="mem-hero-ico">${ico("pillar_senses")}</div>
      <div>
        <span class="level-pill">Gimnasio de los sentidos · ${d.wins} juegos superados · ${totalDone} ejercicios hechos</span>
        <h2>Afina tus sentidos como Sherlock, Jane y L</h2>
        <p class="muted">Cada sentido tiene tres niveles: <b>básico</b>, <b>medio</b> y <b>avanzado</b>. Los juegos suben de nivel solos cuando aciertas el 80 %. Los ejercicios prácticos se hacen en la vida real; el nivel medio se abre al hacer 2 básicos y el avanzado al hacer 2 medios. 10 minutos al día bastan.</p>
      </div>
    </section>

    <div class="sen-tabs">
      ${SEN_SENSES.map(s => {
        const f = senField(s.id);
        const done = senDoneCount([...f.basic, ...f.medium, ...f.adv]);
        const all = f.basic.length + f.medium.length + f.adv.length;
        return `<button class="sen-tab ${s.id === focus.id ? "active" : ""}" style="--tc:${s.color}" data-sense="${s.id}">${ico(s.icon)}<span>${esc(s.name)}</span><small>${done}/${all}</small></button>`;
      }).join("")}
    </div>

    <div class="card sen-intro" style="--pc:${focus.color}">
      <div class="sen-intro-ico">${ico(focus.icon)}</div>
      <div>
        <h3>${esc(focus.name)}: entrena como ${esc(focus.who)}</h3>
        <p class="muted small">${esc(findModule(focus.mod)?.mod.essence || "")}</p>
        <button class="btn-secondary btn-sm" id="sen-open-mod">${ico("scroll")} Ver la técnica completa</button>
      </div>
    </div>

    ${games.length ? `
      <h3 class="section-title" style="--pc:${focus.color}">${ico("dice")} Juegos de ${esc(focus.name.toLowerCase())} <span class="muted small">(se adaptan a tu nivel)</span></h3>
      <div class="play-grid">
        ${games.map(g => {
          const s = senGame(g.id);
          const tier = senTierOf(s.level);
          return `
            <button class="play-tile" style="--tc:${focus.color}" data-sen="${g.id}">
              <span class="t-badge">${tier.name} · Nv ${s.level}</span>
              <span class="t-ico">${ico(g.icon)}</span>
              <span><span class="t-name">${esc(g.name)}</span><br><span class="t-sub">${esc(g.sub)}</span></span>
              <span class="mem-lvbar"><i style="width:${s.level * 10}%"></i></span>
            </button>`;
        }).join("")}
      </div>` : `
      <div class="card sen-nogame"><p class="muted small">${ico("bulb")} El ${esc(focus.name.toLowerCase())} no se puede entrenar con una pantalla: aquí todo son ejercicios prácticos con cosas de casa. Pide ayuda a alguien para prepararlos a ciegas.</p></div>`}

    <h3 class="section-title" style="--pc:${focus.color}">${ico("map")} Ejercicios prácticos de ${esc(focus.name.toLowerCase())}</h3>
    ${SEN_TIERS.map(t => {
      const list = field[t.id];
      const open = senTierOpen(field, t.id) || (state.senPeek || []).includes(`${focus.id}_${t.id}`);
      const done = senDoneCount(list);
      return `
        <div class="card sen-tier ${open ? "" : "locked"}" style="--pc:${focus.color}">
          <div class="sen-tier-head">
            <span class="sen-tier-name">${t.name}</span>
            <span class="muted small">${done}/${list.length} hechos</span>
          </div>
          ${open ? list.map(ex => {
            const rec = d.field[ex.id] || {};
            return `
              <div class="sen-ex ${rec.done ? "done" : ""}">
                <div class="sen-ex-text">
                  <b>${rec.done ? ico("check") : ""} ${esc(ex.name)}</b>
                  <p>${esc(ex.text)}</p>
                  ${rec.done ? `<span class="muted small">Hecho ${rec.done} ${rec.done === 1 ? "vez" : "veces"}${rec.notes?.length ? ` · última nota: «${esc(rec.notes[rec.notes.length - 1])}»` : ""}</span>` : ""}
                </div>
                <div class="sen-ex-actions">
                  <button class="btn-secondary btn-sm" data-timer="${ex.timer}" data-ex="${ex.id}">${ico("stopwatch")} ${ex.timer >= 60 ? `${Math.round(ex.timer / 60)} min` : `${ex.timer} s`}</button>
                  <button class="btn-primary btn-sm" data-done="${ex.id}">${ico("check")} Lo hice</button>
                </div>
                <div class="sen-ex-note" id="note-${ex.id}"></div>
              </div>`;
          }).join("") : `
            <p class="muted small">${ico("lock")} Se abre al hacer 2 ejercicios del nivel ${t.id === "medium" ? "básico" : "medio"}. Así el ${esc(focus.name.toLowerCase())} sube paso a paso.</p>
            <button class="btn-secondary btn-sm" data-peek="${focus.id}_${t.id}">Ver los ejercicios igualmente</button>`}
        </div>`;
    }).join("")}

    <div class="card">
      <h3>${ico("bulb")} Las reglas para que un sentido mejore</h3>
      <div class="mem-rule">${ico("calendar")}<div><b>Poco y a menudo</b><br><span class="muted small">10 minutos al día valen más que una hora el domingo.</span></div></div>
      <div class="mem-rule">${ico("check")}<div><b>Comprueba siempre</b><br><span class="muted small">Sin saber si acertaste, el cerebro no sabe qué corregir.</span></div></div>
      <div class="mem-rule">${ico("ladder")}<div><b>Sube al 80 %</b><br><span class="muted small">Pasa de nivel cuando aciertas 8 de cada 10; si te atascas, baja uno dos días.</span></div></div>
      <div class="mem-rule">${ico("mute")}<div><b>Aísla y luego mezcla</b><br><span class="muted small">Primero con los ojos cerrados y en silencio; después en la calle, con ruido y prisa.</span></div></div>
      <div class="mem-rule">${ico("speech")}<div><b>Ponle nombre</b><br><span class="muted small">Lo que describes con palabras exactas lo notas mejor la próxima vez.</span></div></div>
    </div>
  `;

  ws.querySelectorAll("[data-sense]").forEach(el => {
    el.onclick = () => { sfx("click"); go("senses", { senFocus: el.dataset.sense }); };
  });
  ws.querySelectorAll("[data-sen]").forEach(el => {
    el.onclick = () => { sfx("click"); senStart(ws, el.dataset.sen); };
  });
  ws.querySelectorAll("[data-peek]").forEach(el => {
    el.onclick = () => { state.senPeek = [...(state.senPeek || []), el.dataset.peek]; go("senses"); };
  });
  ws.querySelectorAll("[data-timer]").forEach(el => {
    el.onclick = () => senTimer(el, Number(el.dataset.timer));
  });
  ws.querySelectorAll("[data-done]").forEach(el => {
    el.onclick = () => senAskNote(ws, el.dataset.done, el);
  });
  document.getElementById("sen-open-mod").onclick = () => go("module", { activeModuleId: focus.mod, expandedPillar: pillar?.id || "senses" });
}

/* Temporizador sencillo dentro del botón: cuenta atrás y suena al terminar. */
function senTimer(btn, secs) {
  memClear();
  document.querySelectorAll("[data-timer].running").forEach(b => {
    b.classList.remove("running");
    const t = Number(b.dataset.timer);
    b.innerHTML = `${ico("stopwatch")} ${t >= 60 ? `${Math.round(t / 60)} min` : `${t} s`}`;
  });
  let left = secs;
  btn.classList.add("running");
  const paint = () => { btn.innerHTML = `${ico("stopwatch")} ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`; };
  paint();
  sfx("click");
  const tick = () => {
    left -= 1;
    if (!document.body.contains(btn)) return;
    if (left <= 0) {
      btn.classList.remove("running");
      btn.innerHTML = `${ico("check")} ¡Tiempo!`;
      senTone(880, 0, 0.25, 0.15);
      senTone(1320, 0.3, 0.35, 0.15);
      return;
    }
    paint();
    memLater(tick, 1000);
  };
  memLater(tick, 1000);
}

function senAskNote(ws, exId, btn) {
  const box = document.getElementById(`note-${exId}`);
  if (!box) return;
  if (box.innerHTML) {
    box.innerHTML = "";
    return;
  }
  box.innerHTML = `
    <textarea class="search-input" rows="2" maxlength="200" placeholder="¿Qué notaste? (opcional; por ejemplo: 9 sonidos, el más lejano un tren)"></textarea>
    <button class="btn-primary btn-sm">${ico("save")} Guardar</button>`;
  box.querySelector("textarea").focus();
  box.querySelector("button").onclick = async () => {
    const note = box.querySelector("textarea").value.trim();
    const d = senData();
    const rec = d.field[exId] || { done: 0, notes: [] };
    rec.done += 1;
    rec.last = today();
    if (note) rec.notes = [...(rec.notes || []), note].slice(-5);
    d.field[exId] = rec;
    track("senses");
    reward(true, btn, { base: 25 });
    await persistProgress();
    toast("Ejercicio hecho", "Sentidos · +XP", "quest", senSense(exId.split("_")[0]).icon);
    renderSensesView(ws);
  };
}

/* ---------- Marco de cada juego ---------- */

function senStart(ws, id) {
  memClear();
  const def = senDef(id);
  const s = senGame(id);
  const sense = senSense(def.sense);
  const tier = senTierOf(s.level);
  ws.innerHTML = `
    <div class="mem-game-head" style="--pc:${sense.color}">
      <button class="btn-secondary btn-sm" id="sen-back">← Sentidos</button>
      <div class="mem-game-title">
        <span class="mem-game-ico">${ico(def.icon)}</span>
        <div>
          <div class="crumb">${esc(sense.name)} · ${tier.name}</div>
          <h2>${esc(def.name)}</h2>
        </div>
        <span class="timer-pill">Nivel ${s.level}/10</span>
      </div>
      <details class="mem-tip" ${s.plays < 2 ? "open" : ""}><summary>${ico("bulb")} Truco para este juego</summary><p>${esc(def.tip)}</p></details>
    </div>
    <div class="card mem-stage" id="mem-stage" style="--pc:${sense.color}"></div>
    <div id="mem-result"></div>
  `;
  document.getElementById("sen-back").onclick = () => go("senses", { senFocus: def.sense });
  const stage = document.getElementById("mem-stage");
  SEN_RUN[id](stage, s.level, (score, total, detail) => senFinish(ws, id, score, total, detail));
}

async function senFinish(ws, id, score, total, detail = "") {
  memClear();
  const def = senDef(id);
  const s = senGame(id);
  const sense = senSense(def.sense);
  const pct = total ? Math.max(0, Math.min(1, score / total)) : 0;
  const pass = pct >= 0.8;
  const prev = s.level;
  s.plays += 1;
  if (pass) {
    s.wins += 1;
    s.fails = 0;
    s.best = Math.max(s.best, prev);
    s.level = Math.min(10, prev + 1);
    senData().wins += 1;
    track("senses");
  } else {
    s.fails = (s.fails || 0) + 1;
    if (s.fails >= 2) {
      s.level = Math.max(1, prev - 1);
      s.fails = 0;
    }
  }
  reward(pass, document.getElementById("mem-stage"), { base: 10 + prev * 3 });
  await persistProgress();
  const before = senTierOf(prev);
  const after = senTierOf(s.level);
  const msg = pass
    ? (s.level > prev ? `¡Subes al nivel ${s.level}!` : "¡Nivel máximo superado!")
    : (s.level < prev ? `Bajas al nivel ${s.level} para afianzar.` : "Casi. Necesitas el 80 % para subir de nivel.");
  const result = document.getElementById("mem-result");
  result.innerHTML = `
    <div class="card mem-result ${pass ? "win" : "lose"}" style="--pc:${sense.color}">
      <div class="ring" style="--p:${Math.round(pct * 100)}"><span class="ring-num">${Math.round(pct * 100)}%</span></div>
      <div>
        <h3>${pass ? ico("trophy") : ico("repeat")} ${esc(msg)}</h3>
        <p class="muted small">${score} de ${total} · ${esc(def.name)}${after.id !== before.id && s.level > prev ? ` · ¡Entras en nivel ${after.name.toLowerCase()}!` : ""}</p>
        ${detail ? `<div class="mem-detail">${detail}</div>` : ""}
        <div class="row-actions">
          <button class="btn-primary" id="sen-again">${ico("repeat")} Otra vez (nivel ${s.level})</button>
          <button class="btn-secondary" id="sen-home">Volver a ${esc(sense.name.toLowerCase())}</button>
        </div>
      </div>
    </div>`;
  if (pass && s.level > prev) toast("Sentidos: sube de nivel", `${def.name} · nivel ${s.level}`, "quest", def.icon);
  if (after.id !== before.id && s.level > prev) setTimeout(() => confetti(), 250);
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  document.getElementById("sen-again").onclick = () => { sfx("click"); senStart(ws, id); };
  document.getElementById("sen-home").onclick = () => go("senses", { senFocus: def.sense });
}

/* Ronda genérica: pinta la pregunta y espera la respuesta; resuelve true/false. */
function senChoice(stage, headHtml, bodyHtml, options, correct, render = o => esc(String(o))) {
  return new Promise(resolve => {
    stage.innerHTML = `${headHtml}${bodyHtml}<div class="drill-options mem-ask sen-ask"></div>`;
    const box = stage.querySelector(".sen-ask");
    options.forEach(opt => {
      const b = document.createElement("button");
      b.className = "option-btn";
      b.innerHTML = render(opt);
      if (opt === correct) b.dataset.v = "1";
      b.onclick = () => {
        const ok = opt === correct;
        [...box.children].forEach(ch => { ch.disabled = true; });
        b.classList.add(ok ? "correct" : "wrong");
        if (!ok) box.querySelector("[data-v='1']")?.classList.add("correct");
        sfx(ok ? "ok" : "bad");
        memLater(() => resolve(ok), ok ? 650 : 1300);
      };
      box.appendChild(b);
    });
    if (typeof bindOptionKeys === "function") bindOptionKeys(box);
  });
}

function senHead(i, n, text) {
  return `<div class="mem-q-head"><span class="timer-pill">Ronda ${i + 1}/${n}</span></div><p class="mem-instr">${text}</p>`;
}

function senAudioCheck(stage, done, run) {
  if (!senAudio()) {
    stage.innerHTML = `<p class="mem-instr">${ico("warning")} Este navegador no puede reproducir sonido.</p>`;
    memLater(() => done(0, 1, "Sin sonido no se puede jugar."), 1500);
    return;
  }
  stage.innerHTML = `
    <p class="mem-instr">${ico("sound")} Mejor con <b>auriculares</b> y en un lugar tranquilo. Sube un poco el volumen.</p>
    <div class="row-actions" style="justify-content:center;"><button class="btn-primary" id="sen-go">${ico("bolt")} Empezar</button></div>`;
  document.getElementById("sen-go").onclick = () => { senAudio(); run(); };
}

/* ---------- Juegos ---------- */

/* Vista 1: cuadrícula de un color con una casilla un poco más clara u oscura. */
async function senRunHue(stage, L, done) {
  const rounds = 5;
  let score = 0;
  for (let i = 0; i < rounds; i++) {
    const side = Math.min(7, 3 + Math.floor(L / 2));
    const n = side * side;
    const h = Math.floor(Math.random() * 360);
    const s = 45 + Math.floor(Math.random() * 25);
    const l = 42 + Math.floor(Math.random() * 16);
    const diff = Math.max(1.4, 13 - L * 1.25) * (Math.random() < 0.5 ? -1 : 1);
    const odd = Math.floor(Math.random() * n);
    const cells = Array.from({ length: n }, (_, k) => k);
    const ok = await new Promise(resolve => {
      stage.innerHTML = `${senHead(i, rounds, "Toca la casilla de un color <b>un poco distinto</b>.")}
        <div class="sen-hue" style="grid-template-columns:repeat(${side},1fr)">
          ${cells.map(k => `<button class="sen-hue-cell" data-k="${k}" style="background:hsl(${h} ${s}% ${k === odd ? l + diff : l}%)" aria-label="Casilla ${k + 1}"></button>`).join("")}
        </div>`;
      stage.querySelectorAll(".sen-hue-cell").forEach(b => {
        b.onclick = () => {
          const hit = Number(b.dataset.k) === odd;
          stage.querySelectorAll(".sen-hue-cell").forEach(x => { x.disabled = true; });
          stage.querySelector(`[data-k="${odd}"]`).classList.add("target");
          if (!hit) b.classList.add("miss");
          sfx(hit ? "ok" : "bad");
          memLater(() => resolve(hit), hit ? 600 : 1300);
        };
      });
    });
    if (ok) score += 1;
  }
  done(score, rounds, `Diferencia de luz en este nivel: ${Math.max(1.4, 13 - L * 1.25).toFixed(1)} %.`);
}

/* Vista 2: puntos que aparecen unos milisegundos; ¿cuántos había? */
async function senRunCount(stage, L, done) {
  const rounds = 5;
  let score = 0;
  const ms = Math.max(150, 900 - L * 75);
  for (let i = 0; i < rounds; i++) {
    const n = Math.min(16, 3 + L + Math.floor(Math.random() * 4));
    const pts = [];
    let guard = 0;
    while (pts.length < n && guard++ < 2000) {
      const p = [6 + Math.random() * 88, 8 + Math.random() * 84];
      if (pts.every(q => Math.hypot(q[0] - p[0], (q[1] - p[1]) * 0.6) > 9)) pts.push(p);
    }
    stage.innerHTML = `${senHead(i, rounds, `Mira el centro. Los puntos aparecerán <b>${ms} ms</b>.`)}<div class="sen-dots"><span class="sen-fix">+</span></div>`;
    await memWait(900);
    const box = stage.querySelector(".sen-dots");
    if (!box) return;
    box.innerHTML = pts.map(p => `<i style="left:${p[0]}%;top:${p[1]}%"></i>`).join("");
    await memWait(ms);
    box.innerHTML = `<span class="sen-fix">?</span>`;
    const opts = shuffle([...new Set([n, n - 1, n + 1, n + (Math.random() < 0.5 ? -2 : 2)])]).slice(0, 4);
    if (!opts.includes(n)) opts[0] = n;
    const ok = await senChoice(stage, senHead(i, rounds, "¿Cuántos puntos había?"), "", opts.sort((a, b) => a - b), n);
    if (ok) score += 1;
  }
  done(score, rounds, `Tiempo de vista en este nivel: ${ms} ms.`);
}

/* Vista 3: anillos con una abertura (anillos de Landolt); uno apunta a otro lado. */
async function senRunOdd(stage, L, done) {
  const rounds = 5;
  let score = 0;
  const angles = [180, 90, 90, 60, 45, 45, 30, 25, 20, 15];
  for (let i = 0; i < rounds; i++) {
    const side = Math.min(9, 4 + Math.floor(L / 2));
    const n = side * side;
    const base = 90 * Math.floor(Math.random() * 4);
    const delta = angles[L - 1] * (Math.random() < 0.5 ? -1 : 1);
    const odd = Math.floor(Math.random() * n);
    const limit = Math.max(5, 14 - L);
    const ring = rot => `<svg viewBox="0 0 40 40" style="transform:rotate(${rot}deg)"><circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" stroke-width="6" stroke-dasharray="70 12" /></svg>`;
    const ok = await new Promise(resolve => {
      let answered = false;
      stage.innerHTML = `${senHead(i, rounds, `Encuentra el anillo que apunta a <b>otro lado</b>. Tienes <b id="sen-left">${limit}</b> s.`)}
        <div class="sen-odd" style="grid-template-columns:repeat(${side},1fr)">
          ${Array.from({ length: n }, (_, k) => `<button class="sen-odd-cell" data-k="${k}" aria-label="Anillo ${k + 1}">${ring(k === odd ? base + delta : base)}</button>`).join("")}
        </div>`;
      const finish = hit => {
        if (answered) return;
        answered = true;
        stage.querySelectorAll(".sen-odd-cell").forEach(x => { x.disabled = true; });
        stage.querySelector(`[data-k="${odd}"]`)?.classList.add("target");
        sfx(hit ? "ok" : "bad");
        memLater(() => resolve(hit), hit ? 600 : 1400);
      };
      stage.querySelectorAll(".sen-odd-cell").forEach(b => {
        b.onclick = () => {
          const hit = Number(b.dataset.k) === odd;
          if (!hit) b.classList.add("miss");
          finish(hit);
        };
      });
      let left = limit;
      const tick = () => {
        if (answered) return;
        left -= 1;
        const el = document.getElementById("sen-left");
        if (el) el.textContent = Math.max(0, left);
        if (left <= 0) finish(false);
        else memLater(tick, 1000);
      };
      memLater(tick, 1000);
    });
    if (ok) score += 1;
  }
  done(score, rounds, `Giro del anillo distinto en este nivel: ${angles[L - 1]}°.`);
}

/* Oído 1: dos notas; ¿la segunda es más aguda o más grave? Diferencia en «cents» (100 = medio tono). */
function senRunPitch(stage, L, done) {
  const cents = [100, 70, 50, 35, 25, 18, 12, 8, 6, 4][L - 1];
  senAudioCheck(stage, done, async () => {
    const rounds = 6;
    let score = 0;
    for (let i = 0; i < rounds; i++) {
      const f1 = 300 + Math.random() * 400;
      const up = Math.random() < 0.5;
      const f2 = f1 * Math.pow(2, (up ? cents : -cents) / 1200);
      const play = () => { senTone(f1, 0.05, 0.45); senTone(f2, 0.8, 0.45); };
      const correct = up ? "Más aguda" : "Más grave";
      const p = senChoice(stage, senHead(i, rounds, "¿La <b>segunda</b> nota es más aguda o más grave que la primera?"),
        `<div class="row-actions" style="justify-content:center;"><button class="btn-secondary btn-sm" id="sen-replay">${ico("sound")} Escuchar otra vez</button></div>`,
        ["Más grave", "Más aguda"], correct);
      document.getElementById("sen-replay").onclick = play;
      play();
      if (await p) score += 1;
    }
    done(score, rounds, `Diferencia en este nivel: ${cents} cents (100 cents = medio tono de piano).`);
  });
}

/* Oído 2: dos ruidos; en uno hay una nota débil escondida. */
function senRunNoise(stage, L, done) {
  const factor = [0.5, 0.36, 0.26, 0.19, 0.14, 0.1, 0.075, 0.055, 0.04, 0.03][L - 1];
  senAudioCheck(stage, done, async () => {
    const rounds = 6;
    let score = 0;
    for (let i = 0; i < rounds; i++) {
      const which = Math.random() < 0.5 ? 1 : 2;
      const freq = 700 + Math.random() * 700;
      const play = () => {
        senNoise(0.05, 0.6, 0.12);
        senNoise(1.05, 0.6, 0.12);
        senTone(freq, which === 1 ? 0.15 : 1.15, 0.4, 0.12 * factor);
      };
      const p = senChoice(stage, senHead(i, rounds, "Vas a oír <b>dos ruidos</b>. ¿En cuál había una nota escondida?"),
        `<div class="row-actions" style="justify-content:center;"><button class="btn-secondary btn-sm" id="sen-replay">${ico("sound")} Escuchar otra vez</button></div>`,
        ["En el primero", "En el segundo"], which === 1 ? "En el primero" : "En el segundo");
      document.getElementById("sen-replay").onclick = play;
      play();
      if (await p) score += 1;
    }
    done(score, rounds, `En este nivel la nota suena al ${Math.round(factor * 100)} % del ruido.`);
  });
}

/* Oído 3: ¿de dónde viene el sonido? Más posiciones cuanto más nivel (necesita auriculares). */
function senRunWhere(stage, L, done) {
  const count = L <= 3 ? 3 : L <= 6 ? 5 : 7;
  const names = {
    3: ["Izquierda", "Centro", "Derecha"],
    5: ["Muy a la izquierda", "Algo a la izquierda", "Centro", "Algo a la derecha", "Muy a la derecha"],
    7: ["Izquierda total", "Izquierda", "Poco a la izquierda", "Centro", "Poco a la derecha", "Derecha", "Derecha total"]
  }[count];
  const pans = names.map((_, k) => -1 + (2 * k) / (count - 1));
  senAudioCheck(stage, done, async () => {
    const rounds = 6;
    let score = 0;
    for (let i = 0; i < rounds; i++) {
      const k = Math.floor(Math.random() * count);
      const vol = L >= 8 ? 0.08 + Math.random() * 0.08 : 0.12;
      const play = () => { senNoise(0.05, 0.25, vol, pans[k]); senNoise(0.45, 0.25, vol, pans[k]); };
      const p = senChoice(stage, senHead(i, rounds, "¿De dónde viene el sonido?"),
        `<div class="row-actions" style="justify-content:center;"><button class="btn-secondary btn-sm" id="sen-replay">${ico("sound")} Escuchar otra vez</button></div>`,
        names, names[k]);
      stage.querySelector(".sen-ask").classList.add("sen-row");
      document.getElementById("sen-replay").onclick = play;
      play();
      if (await p) score += 1;
    }
    done(score, rounds, `${count} posiciones en este nivel. Sin auriculares es casi imposible: es normal.`);
  });
}

/* Tacto: ritmo de vibraciones (o golpecitos si el aparato no vibra); elige el dibujo que coincide. */
function senRunVibe(stage, L, done) {
  const canVibrate = typeof navigator.vibrate === "function" && /Android|Mobile/i.test(navigator.userAgent);
  const len = Math.min(7, 2 + Math.floor(L / 2));
  const short = Math.max(60, 120 - L * 5);
  const long = Math.max(200, 380 - L * 15);
  const gap = Math.max(110, 200 - L * 8);
  const randPattern = () => Array.from({ length: len }, () => (Math.random() < 0.5 ? "s" : "l")).join("");
  const draw = pat => `<span class="sen-pat">${[...pat].map(c => (c === "s" ? "<i class=\"s\"></i>" : "<i class=\"l\"></i>")).join("")}</span>`;
  const play = pat => {
    if (canVibrate) {
      const seq = [];
      [...pat].forEach((c, k) => { seq.push(c === "s" ? short : long); if (k < pat.length - 1) seq.push(gap); });
      navigator.vibrate(seq);
    } else {
      let t = 0.05;
      [...pat].forEach(c => {
        const d = (c === "s" ? short : long) / 1000;
        senTone(180, t, d, 0.22);
        t += d + gap / 1000;
      });
    }
  };
  const start = async () => {
    const rounds = 5;
    let score = 0;
    for (let i = 0; i < rounds; i++) {
      const pat = randPattern();
      const opts = new Set([pat]);
      let guard = 0;
      while (opts.size < 4 && guard++ < 50) {
        const arr = [...pat];
        const j = Math.floor(Math.random() * arr.length);
        arr[j] = arr[j] === "s" ? "l" : "s";
        if (L >= 6 && Math.random() < 0.5) {
          const j2 = Math.floor(Math.random() * arr.length);
          arr[j2] = arr[j2] === "s" ? "l" : "s";
        }
        opts.add(arr.join(""));
        if (opts.size < 4 && Math.random() < 0.3) opts.add(randPattern());
      }
      const p = senChoice(stage, senHead(i, rounds, canVibrate ? "Siente el ritmo en la mano. ¿Cuál es? (punto = corto, raya = largo)" : "Escucha el ritmo. ¿Cuál es? (punto = corto, raya = largo)"),
        `<div class="row-actions" style="justify-content:center;"><button class="btn-secondary btn-sm" id="sen-replay">${ico(canVibrate ? "sen_vibe" : "sound")} Otra vez</button></div>`,
        shuffle([...opts]), pat, draw);
      document.getElementById("sen-replay").onclick = () => play(pat);
      play(pat);
      if (await p) score += 1;
    }
    done(score, rounds, `${len} golpes por ritmo en este nivel${canVibrate ? "" : " (sin vibración: con sonido)"}.`);
  };
  if (canVibrate) {
    stage.innerHTML = `
      <p class="mem-instr">${ico("sen_vibe")} Sujeta el móvil con la mano relajada y no mires la pantalla mientras vibra.</p>
      <div class="row-actions" style="justify-content:center;"><button class="btn-primary" id="sen-go">${ico("bolt")} Empezar</button></div>`;
    document.getElementById("sen-go").onclick = start;
  } else {
    senAudioCheck(stage, done, start);
  }
}

const SEN_RUN = {
  hue: senRunHue,
  count: senRunCount,
  odd: senRunOdd,
  pitch: senRunPitch,
  noise: senRunNoise,
  where: senRunWhere,
  vibe: senRunVibe
};
