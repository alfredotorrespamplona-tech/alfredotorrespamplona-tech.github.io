/* =========================================================
   Gimnasio de memoria: juegos para recordar lo que ves,
   como Sherlock (palacio mental, juego de Kim), Patrick Jane
   (salas, caras, rabillo del ojo) y L (números y horarios).
   Se carga antes de app.js y usa sus utilidades: ico, esc,
   shuffle, reward, track, persistProgress, sfx, toast, go...
   Cada juego sube de nivel (1-10) al acertar el 80 % y baja
   tras dos fallos seguidos. Todo vive en progress.memory.
   ========================================================= */

const MEM_OBJECTS = [
  ["books", "la pila de libros"], ["brain", "el cerebro"], ["bulb", "la bombilla"], ["calendar", "el calendario"],
  ["cap", "el birrete"], ["cards", "la baraja"], ["chart", "la gráfica"], ["clipboard", "la lista"],
  ["comet", "la estrella fugaz"], ["compass", "la brújula"], ["crown", "la corona"], ["dice", "el dado"],
  ["elephant", "el elefante"], ["eye", "el ojo"], ["flag", "la bandera de meta"], ["flame", "el fuego"],
  ["folder", "la carpeta"], ["gem", "el diamante"], ["gift", "el regalo"], ["globe", "el globo terráqueo"],
  ["heart", "el corazón"], ["home", "la casita"], ["ladder", "la escalera"], ["lock", "el candado"],
  ["map", "el mapa del tesoro"], ["medal", "la medalla"], ["notebook", "la libreta"], ["package", "la caja de cartón"],
  ["party", "el cono de confeti"], ["question", "la interrogación"], ["save", "el disquete"], ["scroll", "el pergamino"],
  ["search", "la lupa"], ["sound", "el megáfono"], ["star", "la estrella"], ["stopwatch", "el cronómetro"],
  ["swords", "el par de espadas"], ["target", "la diana"], ["telescope", "el telescopio"], ["trophy", "el trofeo"],
  ["warning", "la señal de peligro"], ["bolt", "el rayo"]
];

const MEM_DEFAULT_PALACE = [
  "la puerta de entrada", "el recibidor", "el sofá", "la tele", "la mesa del comedor",
  "la cocina", "la nevera", "el baño", "tu cama", "la ventana"
];

const MEM_PEGS = [
  ["un balón", "redondo como el 0"], ["una vela", "recta como el 1"], ["un cisne", "su cuello dibuja un 2"],
  ["un tridente", "el 3 tumbado tiene tres puntas"], ["un velero", "la vela forma un 4"], ["un gancho", "la tripa del 5 es un gancho"],
  ["un caracol", "el 6 se enrolla como un caracol"], ["una bandera", "el 7 es un mástil con su bandera"],
  ["un muñeco de nieve", "el 8 son dos bolas de nieve"], ["un globo", "el 9 es un globo con su cuerda"]
];

const MEM_VIVID = [
  (o, p) => `${o} explota en confeti justo en ${p}.`,
  (o, p) => `${o} canta a gritos encima de ${p}.`,
  (o, p) => `Al llegar a ${p}, ${o} te salpica agua helada en la cara.`,
  (o, p) => `${o} arde con llamas verdes en ${p} y huele a caramelo.`,
  (o, p) => `${o} baila sin parar sobre ${p}.`,
  (o, p) => `${o} rompe ${p} con un ruido enorme.`,
  (o, p) => `${o} brilla tanto en ${p} que tienes que cerrar los ojos.`,
  (o, p) => `${o}, del tamaño de un coche, bloquea ${p}.`,
  (o, p) => `${o} está pegado a ${p} con chicle de fresa.`,
  (o, p) => `Cientos de copias de ${o} llueven sobre ${p}.`
];

const MEM_PROFILE = [
  { key: "Nombre", icon: "detective", q: "¿Cómo se llamaba?", pool: ["Marta", "Lucía", "Carmen", "Elena", "Sofía", "Andrés", "Javier", "Raúl", "Diego", "Tomás"], say: v => `Se llama ${v}.` },
  { key: "Edad", icon: "calendar", q: "¿Cuántos años tenía?", pool: ["24 años", "31 años", "38 años", "45 años", "52 años", "63 años"], say: v => `Tiene ${v}.` },
  { key: "Trabajo", icon: "folder", q: "¿En qué trabajaba?", pool: ["taxista", "policía", "electricista", "periodista", "dentista", "piloto", "chef", "guía de turismo"], say: v => `Trabaja de ${v}.` },
  { key: "Reloj", icon: "stopwatch", q: "¿Dónde llevaba el reloj?", pool: ["en la muñeca izquierda", "en la muñeca derecha", "no lleva reloj"], say: v => v === "no lleva reloj" ? "No lleva reloj." : `Lleva el reloj ${v}.` },
  { key: "Calzado", icon: "sh_shoes_posture", q: "¿Qué calzado llevaba?", pool: ["botas de trabajo gastadas", "zapatillas blancas nuevas", "zapatos negros brillantes", "sandalias", "mocasines marrones"], say: v => `Lleva ${v}.` },
  { key: "Manos", icon: "sh_hands", q: "¿Qué tenía en las manos?", pool: ["tinta en el dedo índice", "una tirita en el pulgar", "las uñas muy cortas", "un anillo en el pulgar", "callos en la palma"], say: v => `En las manos tiene ${v}.` },
  { key: "Bebe", icon: "sparkles", q: "¿Qué estaba bebiendo?", pool: ["café solo", "té verde", "zumo de naranja", "agua con gas", "chocolate caliente"], say: v => `Está bebiendo ${v}.` },
  { key: "Chaqueta", icon: "sh_clothing_wear", q: "¿De qué color era su chaqueta?", pool: ["azul marino", "verde oliva", "roja", "gris", "amarilla", "negra"], say: v => `Su chaqueta es ${v}.` },
  { key: "Viene de", icon: "map", q: "¿De dónde venía?", pool: ["el hospital", "el gimnasio", "el aeropuerto", "una boda", "el mercado", "la universidad"], say: v => `Viene de ${v}.` },
  { key: "Bolsillo", icon: "sh_personal_objects", q: "¿Qué asomaba de su bolsillo?", pool: ["unas llaves de coche", "un ticket de parking", "unas gafas de sol", "un bolígrafo mordido", "unos auriculares"], say: v => `Del bolsillo le asoman ${v}.` },
  { key: "Pista en la ropa", icon: "search", q: "¿Qué pista tenía en la ropa?", pool: ["pelos de perro en el pantalón", "serrín en los zapatos", "harina en la manga", "arena en el dobladillo", "pintura en el codo"], say: v => `Tiene ${v}.` }
];

const MEM_NAMES = ["Rosa", "Pedro", "Lola", "Bruno", "Clara", "Mario", "Nuria", "Hugo", "Irene", "Óscar", "Paula", "Iván", "Alba", "Rubén", "Vera", "Sergio", "Luna", "Gonzalo", "Inés", "Teo"];
const MEM_FEATURES = [
  "gafas rojas", "barba canosa", "una cicatriz en la ceja", "pendientes de aro", "pelo rizado pelirrojo",
  "una gorra de béisbol", "un bigote fino", "pecas en la nariz", "una coleta muy alta", "un tatuaje de ancla en la mano",
  "una bufanda amarilla", "un diente de oro", "la cabeza rapada", "un flequillo recto", "un lunar en la mejilla", "una pajarita azul"
];
const MEM_FACE_COLORS = ["#ff4fa3", "#9b6bff", "#38c6ff", "#3ef08a", "#ffd23f", "#ff9f1c", "#14b8a6", "#e0446a"];

const MEM_DAY = [
  "Se despierta sin alarma", "Sale a correr", "Desayuna en un bar", "Compra el periódico", "Coge el metro",
  "Llega tarde a una reunión", "Llama a su hermana", "Saca dinero del cajero", "Come con un cliente",
  "Recoge un paquete en correos", "Discute por teléfono", "Pasa por la farmacia", "Va al gimnasio",
  "Recoge a su hijo del colegio", "Compra flores", "Cena en un restaurante italiano", "Pasea al perro",
  "Ve una película", "Escribe un correo largo", "Apaga la luz"
];

const MEM_GAMES = [
  { id: "kim", who: "sherlock", icon: "sh_kim_game", name: "Mira y recuerda", sub: "Juego de Kim: memoriza objetos y búscalos después", mods: ["sh_kim_game"],
    tip: "Di el nombre de cada objeto por dentro y agrúpalos de 3 en 3 (por ejemplo: «cosas que brillan», «cosas de papel»). Tres grupos se recuerdan mejor que nueve cosas sueltas." },
  { id: "missing", who: "sherlock", icon: "search", name: "¿Qué falta?", sub: "Desaparece un objeto. ¿Cuál era?", mods: ["sh_microclues", "sh_missing"],
    tip: "No memorices una lista: inventa una historia que una todos los objetos. Si falta uno, la historia se rompe y lo notas." },
  { id: "palace", who: "sherlock", icon: "sh_mind_palace", name: "Palacio de la memoria", sub: "Guarda cada cosa en un lugar de tu casa", mods: ["sh_mind_palace"],
    tip: "Haz la imagen grande, absurda y en movimiento, y que el objeto toque el lugar (lo rompa, lo moje, lo queme). Lo raro se recuerda; lo normal se olvida." },
  { id: "changed", who: "jane", icon: "sh_room_reading", name: "¿Qué cambió?", sub: "La sala cambia mientras parpadeas", mods: ["sh_room_reading", "cl_situational"],
    tip: "Recorre la cuadrícula siempre igual (de izquierda a derecha y de arriba abajo), como Jane al entrar en una sala. Fíjate también en los huecos vacíos." },
  { id: "peripheral", who: "jane", icon: "pj_peripheral_vision", name: "Rabillo del ojo", sub: "Mira el centro y capta lo que pasa a los lados", mods: ["pj_peripheral_vision", "pj_grey_man"],
    tip: "No muevas los ojos del centro. Relaja la mirada, como si miraras «a través» de la pantalla: así entra más información por los lados." },
  { id: "profile", who: "jane", icon: "pj_baseline", name: "Ficha relámpago", sub: "Una persona, muchos detalles, pocos segundos", mods: ["pj_baseline", "sh_body_marks", "sh_personal_objects", "sh_plain_sight"],
    tip: "Une los detalles en una mini película: «Marta, taxista, café solo, reloj en la derecha... sale del aeropuerto con prisa mirando el reloj»." },
  { id: "names", who: "jane", icon: "pj_rapport_pacing", name: "Nombres y caras", sub: "Une cada nombre a un rasgo de la cara", mods: ["pj_rapport_pacing"],
    tip: "Convierte el nombre en una imagen y pégala al rasgo: «Rosa» → una rosa saliendo de sus gafas rojas; «Pedro» → una piedra encima de su gorra." },
  { id: "numbers", who: "l_method", icon: "l_routine_patterns", name: "Números en imágenes", sub: "Matrículas, teléfonos y códigos", mods: ["l_routine_patterns"],
    tip: "Cada número tiene forma de algo (0 balón, 1 vela, 2 cisne...). Cambia los números por esas cosas y haz con ellas una historia rara y rápida." },
  { id: "timeline", who: "l_method", icon: "l_timeline_contradiction", name: "Línea de tiempo", sub: "Recuerda el orden y la hora de los hechos", mods: ["l_timeline_contradiction"],
    tip: "Como L: pega cada hecho a su hora y pregúntate «¿y justo después qué pasó?». Si recuerdas la cadena, recuerdas el día entero." }
];

const MEM_RULES = [
  ["bolt", "Exagera", "Hazlo enorme, diminuto o multiplicado por cien."],
  ["party", "Que sea absurdo", "Un elefante en la nevera se recuerda; un vaso en la mesa, no."],
  ["repeat", "Ponlo en movimiento", "Que salte, se rompa, explote o baile."],
  ["sound", "Usa los sentidos", "Añade un ruido, un olor, algo frío o pegajoso."],
  ["home", "Que toque el lugar", "El objeto tiene que hacerle algo al sitio donde lo dejas."]
];

/* ---------- Estado y utilidades ---------- */

function memData() {
  const p = state.progress;
  p.memory = Object.assign({ games: {}, palace: [...MEM_DEFAULT_PALACE], wins: 0 }, p.memory || {});
  if (!Array.isArray(p.memory.palace) || p.memory.palace.length < 5) p.memory.palace = [...MEM_DEFAULT_PALACE];
  return p.memory;
}

function memGame(id) {
  const m = memData();
  if (!m.games[id]) m.games[id] = { level: 1, best: 0, plays: 0, wins: 0, fails: 0 };
  return m.games[id];
}

function memDef(id) {
  return MEM_GAMES.find(g => g.id === id);
}

function memColor(who) {
  const p = state.curriculum?.pillars.find(x => x.id === who);
  return p ? p.color : "#9b6bff";
}

function memWho(who) {
  return { sherlock: "Sherlock", jane: "Patrick Jane", l_method: "L" }[who] || "";
}

function memLabel(obj) {
  const name = obj[1].replace(/^(el|la|los|las|un|una) /, "");
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function memCap(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* Contracciones del español en frases generadas: «de el» → «del», «a el» → «al». */
function memFix(text) {
  return text.replace(/(^|[\s¿¡(])([Dd])e el(?=\s)/g, "$1$2el").replace(/(^|[\s¿¡(])([Aa]) el(?=\s)/g, "$1$2l");
}

function memLater(fn, ms) {
  state.memTimers = state.memTimers || [];
  state.memTimers.push(setTimeout(fn, ms));
}

function memWait(ms) {
  return new Promise(resolve => memLater(resolve, ms));
}

function memClear() {
  (state.memTimers || []).forEach(clearTimeout);
  state.memTimers = [];
}

function memPick(list, n, exclude = []) {
  return shuffle(list.filter(x => !exclude.includes(x))).slice(0, n);
}

function memObjHtml(obj, attrs = "", tag = "div") {
  return `<${tag} class="mem-obj" ${attrs}>${ico(obj[0])}<span>${esc(memLabel(obj))}</span></${tag}>`;
}

/* Fase de estudio: muestra el contenido con una barra de tiempo que se vacía y un botón para seguir antes. */
function memStudy(stage, html, seconds, onDone) {
  let fired = false;
  const finish = () => {
    if (fired) return;
    fired = true;
    memClear();
    onDone();
  };
  stage.innerHTML = `
    <div class="mem-study-head">
      <span class="timer-pill">${ico("eye")} Observa · <b id="mem-secs">${seconds}</b> s</span>
      <button class="btn-secondary btn-sm" id="mem-ready">${ico("check")} Ya lo tengo</button>
    </div>
    <div class="mem-timer"><div style="animation-duration:${seconds}s"></div></div>
    ${html}
  `;
  let left = seconds;
  const tick = () => {
    left -= 1;
    const el = document.getElementById("mem-secs");
    if (el) el.textContent = Math.max(0, left);
    if (left <= 0) finish();
    else memLater(tick, 1000);
  };
  memLater(tick, 1000);
  document.getElementById("mem-ready").onclick = () => { sfx("click"); finish(); };
}

/* Pregunta de opción única con respuesta inmediata. Devuelve una promesa con true/false. */
function memAsk(stage, headHtml, options, correct, render = o => esc(o)) {
  return new Promise(resolve => {
    stage.innerHTML = `${headHtml}<div class="drill-options mem-ask"></div>`;
    const box = stage.querySelector(".mem-ask");
    shuffle(options).forEach(opt => {
      const b = document.createElement("button");
      b.className = "option-btn";
      b.innerHTML = render(opt);
      b.onclick = () => {
        const ok = opt === correct;
        [...box.children].forEach((ch, i) => { ch.disabled = true; });
        b.classList.add(ok ? "correct" : "wrong");
        if (!ok) [...box.children].find(ch => ch.dataset.v === "1")?.classList.add("correct");
        sfx(ok ? "ok" : "bad");
        memLater(() => resolve(ok), ok ? 650 : 1300);
      };
      if (opt === correct) b.dataset.v = "1";
      box.appendChild(b);
    });
    bindOptionKeys(box);
  });
}

function memQuestionHead(i, n, text) {
  return `<div class="mem-q-head"><span class="timer-pill">Pregunta ${i + 1}/${n}</span></div><p class="mem-instr">${text}</p>`;
}

/* ---------- Vista principal ---------- */

function renderMemoryView(ws) {
  memClear();
  const m = memData();
  if (state.memGameId) {
    const id = state.memGameId;
    state.memGameId = null;
    memStart(ws, id);
    return;
  }
  const circuit = state.memCircuit;

  ws.innerHTML = `
    <section class="mem-hero">
      <div class="mem-hero-ico">${ico("sh_mind_palace")}</div>
      <div>
        <span class="level-pill">Gimnasio de memoria · ${m.wins} juegos superados</span>
        <h2>Entrena la memoria de Sherlock, Jane y L</h2>
        <p class="muted">Nadie nace con una memoria así: se entrena. Cada juego dura 1 o 2 minutos, sube de nivel solo cuando aciertas el 80 % y baja si fallas dos veces seguidas. Así siempre estás en tu punto justo.</p>
      </div>
    </section>

    <div class="card mem-circuit">
      <div>
        <h3>${ico("flame")} Circuito de hoy</h3>
        <p class="muted small">3 juegos seguidos: uno de Sherlock, uno de Jane y uno de L. Si completas el circuito ganas +30 XP extra.</p>
      </div>
      <button class="btn-primary" id="mem-circuit-start">${ico("bolt")} ${circuit ? "Seguir circuito" : "Empezar circuito"}</button>
    </div>

    ${["sherlock", "jane", "l_method"].map(who => `
      <h3 class="section-title" style="--pc:${esc(memColor(who))}">${ico(state.curriculum.pillars.find(p => p.id === who)?.icon || "star")} Como ${memWho(who)}</h3>
      <div class="play-grid">
        ${MEM_GAMES.filter(g => g.who === who).map(g => {
          const s = memGame(g.id);
          return `
            <button class="play-tile" style="--tc:${esc(memColor(g.who))}" data-mem="${g.id}">
              <span class="t-badge">Nv ${s.level}/10</span>
              <span class="t-ico">${ico(g.icon)}</span>
              <span><span class="t-name">${esc(g.name)}</span><br><span class="t-sub">${esc(g.sub)}</span></span>
              <span class="mem-lvbar"><i style="width:${s.level * 10}%"></i></span>
            </button>`;
        }).join("")}
      </div>
    `).join("")}

    <div class="grid-2 grid-even">
      <div class="card">
        <h3>${ico("bulb")} Las 5 reglas de una imagen que no se olvida</h3>
        ${MEM_RULES.map(r => `<div class="mem-rule">${ico(r[0])}<div><b>${esc(r[1])}</b><br><span class="muted small">${esc(r[2])}</span></div></div>`).join("")}
        <h3 style="margin-top:16px;">${ico("calendar")} Repasa para no olvidar</h3>
        <p class="muted small">Lo que guardas hoy se borra en unos días si no lo repasas. Vuelve a recorrer tu palacio a los 10 minutos, al día siguiente y a la semana. Cada repaso tarda menos y dura más.</p>
      </div>
      <div class="card">
        <h3>${ico("home")} Mi palacio</h3>
        <p class="muted small">Escribe 10 lugares de tu casa en el orden en que los recorres de verdad. Usa lugares que conozcas muy bien; el juego del palacio los usará.</p>
        <div class="mem-palace-edit">
          ${Array.from({ length: 10 }, (_, i) => `<label><span>${i + 1}</span><input class="search-input" data-loc="${i}" value="${esc(m.palace[i] || "")}" placeholder="${esc(MEM_DEFAULT_PALACE[i])}" /></label>`).join("")}
        </div>
        <div class="row-actions">
          <button class="btn-primary btn-sm" id="mem-palace-save">${ico("save")} Guardar mi palacio</button>
          <button class="btn-secondary btn-sm" id="mem-palace-walk">${ico("eye")} Recorrerlo</button>
        </div>
        <div class="export-status" id="mem-palace-status"></div>
      </div>
    </div>
  `;

  ws.querySelectorAll("[data-mem]").forEach(el => {
    el.onclick = () => { sfx("click"); state.memCircuit = null; memStart(ws, el.dataset.mem); };
  });
  document.getElementById("mem-circuit-start").onclick = () => {
    sfx("click");
    if (!state.memCircuit) {
      const pickOne = who => shuffle(MEM_GAMES.filter(g => g.who === who))[0].id;
      state.memCircuit = { list: [pickOne("sherlock"), pickOne("jane"), pickOne("l_method")], idx: 0 };
    }
    memStart(ws, state.memCircuit.list[state.memCircuit.idx]);
  };
  document.getElementById("mem-palace-save").onclick = async () => {
    const vals = [...ws.querySelectorAll("[data-loc]")].map(i => i.value.trim()).filter(Boolean);
    const status = document.getElementById("mem-palace-status");
    if (vals.length < 5) {
      status.textContent = "Escribe al menos 5 lugares.";
      return;
    }
    memData().palace = vals;
    memData().palace_custom = true;
    await persistProgress();
    sfx("ok");
    status.textContent = `Palacio guardado con ${vals.length} lugares.`;
  };
  document.getElementById("mem-palace-walk").onclick = () => memWalkPalace(ws);
}

/* Recorrido guiado del palacio: un lugar cada vez, para fijar el camino antes de usarlo. */
function memWalkPalace(ws) {
  memClear();
  const places = memData().palace;
  let i = 0;
  const show = () => {
    ws.innerHTML = `
      <div class="module-header"><button class="btn-secondary btn-sm" id="mem-back">← Gimnasio</button>
        <h2>${ico("home")} Recorre tu palacio</h2>
        <p class="muted small">Cierra los ojos un segundo en cada lugar: mira la luz, los colores, qué hay a la izquierda y a la derecha.</p></div>
      <div class="card loci-card" style="--pc:${esc(memColor("sherlock"))}">
        <div class="loci-route">${places.map((p, k) => `<i class="${k < i ? "past" : k === i ? "now" : ""}"></i>`).join("")}</div>
        <div class="loci-step">Lugar ${i + 1} de ${places.length}</div>
        <div class="loci-place">${esc(memCap(places[i]))}</div>
        <div class="row-actions" style="justify-content:center;">
          <button class="btn-primary" id="mem-walk-next">${i < places.length - 1 ? "Siguiente lugar →" : `${ico("check")} Terminado`}</button>
        </div>
      </div>`;
    document.getElementById("mem-back").onclick = () => go("memory");
    document.getElementById("mem-walk-next").onclick = () => {
      sfx("click");
      if (i < places.length - 1) { i += 1; show(); }
      else go("memory");
    };
  };
  show();
}

/* ---------- Marco común de cada juego ---------- */

function memStart(ws, id) {
  memClear();
  const def = memDef(id);
  const s = memGame(id);
  const color = memColor(def.who);
  const circuit = state.memCircuit;
  ws.innerHTML = `
    <div class="mem-game-head" style="--pc:${esc(color)}">
      <button class="btn-secondary btn-sm" id="mem-back">← Gimnasio</button>
      <div class="mem-game-title">
        <span class="mem-game-ico">${ico(def.icon)}</span>
        <div>
          <div class="crumb">Como ${memWho(def.who)}${circuit ? ` · circuito ${circuit.idx + 1}/3` : ""}</div>
          <h2>${esc(def.name)}</h2>
        </div>
        <span class="timer-pill">Nivel ${s.level}/10</span>
      </div>
      <details class="mem-tip" ${s.plays < 2 ? "open" : ""}><summary>${ico("bulb")} Truco para este juego</summary><p>${esc(def.tip)}</p>
        ${id === "numbers" ? `<div class="mem-pegs">${MEM_PEGS.map((p, d) => `<span><b>${d}</b> ${esc(p[0])}<small>${esc(p[1])}</small></span>`).join("")}</div>` : ""}
      </details>
    </div>
    <div class="card mem-stage" id="mem-stage" style="--pc:${esc(color)}"></div>
    <div id="mem-result"></div>
  `;
  document.getElementById("mem-back").onclick = () => { state.memCircuit = null; go("memory"); };
  const stage = document.getElementById("mem-stage");
  const done = (score, total, detail) => memFinish(ws, id, score, total, detail);
  MEM_RUN[id](stage, s.level, done);
}

async function memFinish(ws, id, score, total, detail = "") {
  memClear();
  const def = memDef(id);
  const s = memGame(id);
  const pct = total ? Math.max(0, Math.min(1, score / total)) : 0;
  const pass = pct >= 0.8;
  const prev = s.level;
  s.plays += 1;
  if (pass) {
    s.wins += 1;
    s.fails = 0;
    s.best = Math.max(s.best, prev);
    s.level = Math.min(10, prev + 1);
    memData().wins += 1;
    track("memory");
  } else {
    s.fails = (s.fails || 0) + 1;
    if (s.fails >= 2) {
      s.level = Math.max(1, prev - 1);
      s.fails = 0;
    }
  }
  const result = document.getElementById("mem-result");
  const anchor = document.getElementById("mem-stage");
  reward(pass, anchor, { base: 10 + prev * 3 });

  let circuitDone = false;
  const c = state.memCircuit;
  if (c) {
    c.idx += 1;
    if (c.idx >= c.list.length) {
      circuitDone = true;
      state.memCircuit = null;
      state.progress.game.bonus_xp += 30;
    }
  }
  await persistProgress();

  const msg = pass
    ? (s.level > prev ? `¡Subes al nivel ${s.level}!` : "¡Nivel máximo superado!")
    : (s.level < prev ? `Bajas al nivel ${s.level} para afianzar.` : "Casi. Necesitas el 80 % para subir de nivel.");
  const nextInCircuit = state.memCircuit ? memDef(state.memCircuit.list[state.memCircuit.idx]) : null;
  result.innerHTML = `
    <div class="card mem-result ${pass ? "win" : "lose"}" style="--pc:${esc(memColor(def.who))}">
      <div class="ring" style="--p:${Math.round(pct * 100)}"><span class="ring-num">${Math.round(pct * 100)}%</span></div>
      <div>
        <h3>${pass ? ico("trophy") : ico("repeat")} ${esc(msg)}</h3>
        <p class="muted small">${score} de ${total} · ${esc(def.name)}${circuitDone ? " · circuito completado: +30 XP" : ""}</p>
        ${detail ? `<div class="mem-detail">${detail}</div>` : ""}
        <div class="row-actions">
          ${nextInCircuit ? `<button class="btn-primary" id="mem-next-circuit">${ico("bolt")} Siguiente: ${esc(nextInCircuit.name)}</button>` : ""}
          <button class="${nextInCircuit ? "btn-secondary" : "btn-primary"}" id="mem-again">${ico("repeat")} Otra vez (nivel ${s.level})</button>
          <button class="btn-secondary" id="mem-home">Volver al gimnasio</button>
        </div>
      </div>
    </div>
  `;
  if (pass && s.level > prev) toast("Memoria: sube de nivel", `${def.name} · nivel ${s.level}`, "quest", def.icon);
  if (circuitDone) {
    toast("Circuito completado", "3 juegos de memoria · +30 XP", "quest", "flame");
    setTimeout(() => confetti(), 250);
  }
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  document.getElementById("mem-again").onclick = () => { sfx("click"); memStart(ws, id); };
  document.getElementById("mem-home").onclick = () => { state.memCircuit = null; go("memory"); };
  if (nextInCircuit) document.getElementById("mem-next-circuit").onclick = () => { sfx("click"); memStart(ws, nextInCircuit.id); };
}

/* ---------- Los juegos ---------- */

/* Juego de Kim: ver N objetos y luego elegirlos entre 2N. */
function memRunKim(stage, L, done) {
  const n = Math.min(3 + L, 13);
  const secs = Math.max(6, Math.round(n * (2.4 - L * 0.12)));
  const pool = shuffle(MEM_OBJECTS);
  const seen = pool.slice(0, n);
  const extra = pool.slice(n, n * 2);
  memStudy(stage, `<p class="mem-instr">Memoriza estos <b>${n}</b> objetos.</p><div class="mem-objs">${seen.map(o => memObjHtml(o)).join("")}</div>`, secs, () => {
    const all = shuffle([...seen, ...extra]);
    const picked = new Set();
    stage.innerHTML = `
      <p class="mem-instr">Toca los <b>${n}</b> objetos que viste. Llevas <b id="kim-count">0</b>/${n}.</p>
      <div class="mem-objs">${all.map((o, i) => memObjHtml(o, `data-i="${i}"`, "button")).join("")}</div>
      <button class="btn-primary" id="mem-check" disabled>${ico("check")} Comprobar</button>`;
    stage.querySelectorAll("[data-i]").forEach(b => {
      b.onclick = () => {
        const i = Number(b.dataset.i);
        if (picked.has(i)) picked.delete(i); else picked.add(i);
        b.classList.toggle("sel");
        sfx("click");
        document.getElementById("kim-count").textContent = picked.size;
        document.getElementById("mem-check").disabled = picked.size === 0;
      };
    });
    document.getElementById("mem-check").onclick = () => {
      let hits = 0;
      let wrong = 0;
      stage.querySelectorAll("[data-i]").forEach(b => {
        const i = Number(b.dataset.i);
        const wasSeen = seen.includes(all[i]);
        b.disabled = true;
        b.classList.remove("sel");
        if (picked.has(i) && wasSeen) { hits += 1; b.classList.add("ok"); }
        else if (picked.has(i)) { wrong += 1; b.classList.add("bad"); }
        else if (wasSeen) b.classList.add("miss");
      });
      document.getElementById("mem-check").remove();
      done(Math.max(0, hits - wrong), n, `${ico("check")} ${hits} bien · ${ico("cross")} ${wrong} de más · ${ico("eye")} ${n - hits} se te escaparon (con borde discontinuo).`);
    };
  });
}

/* ¿Qué falta?: ver N objetos; vuelven N-k desordenados; elegir los que faltan. */
function memRunMissing(stage, L, done) {
  const n = Math.min(4 + L, 14);
  const k = L >= 6 ? 2 : 1;
  const secs = Math.max(5, Math.round(n * (2 - L * 0.08)));
  const pool = shuffle(MEM_OBJECTS);
  const seen = pool.slice(0, n);
  const gone = seen.slice(0, k);
  const decoys = pool.slice(n, n + 6 - k);
  memStudy(stage, `<p class="mem-instr">Memoriza estos <b>${n}</b> objetos. Después ${k === 1 ? "uno desaparecerá" : "dos desaparecerán"}.</p><div class="mem-objs">${seen.map(o => memObjHtml(o)).join("")}</div>`, secs, () => {
    const rest = shuffle(seen.slice(k));
    const options = shuffle([...gone, ...decoys]);
    const picked = new Set();
    stage.innerHTML = `
      <p class="mem-instr">Estos son los que quedan, mezclados:</p>
      <div class="mem-objs small">${rest.map(o => memObjHtml(o)).join("")}</div>
      <p class="mem-instr">¿${k === 1 ? "Cuál falta" : "Cuáles dos faltan"}?</p>
      <div class="mem-objs">${options.map((o, i) => memObjHtml(o, `data-i="${i}"`, "button")).join("")}</div>`;
    const check = () => {
      let hits = 0;
      stage.querySelectorAll("[data-i]").forEach(b => {
        const o = options[Number(b.dataset.i)];
        b.disabled = true;
        b.classList.remove("sel");
        if (picked.has(o) && gone.includes(o)) { hits += 1; b.classList.add("ok"); }
        else if (picked.has(o)) b.classList.add("bad");
        else if (gone.includes(o)) b.classList.add("miss");
      });
      done(hits, k, `Faltaba${k > 1 ? "n" : ""}: <b>${gone.map(o => esc(memLabel(o))).join(" y ")}</b>.`);
    };
    stage.querySelectorAll("[data-i]").forEach(b => {
      b.onclick = () => {
        const o = options[Number(b.dataset.i)];
        if (picked.has(o)) picked.delete(o); else picked.add(o);
        b.classList.toggle("sel");
        sfx("click");
        if (picked.size === k) check();
      };
    });
  });
}

/* ¿Qué cambió?: cuadrícula con objetos; tras un parpadeo, algunas casillas cambian. */
function memRunChanged(stage, L, done) {
  const cols = L <= 3 ? 3 : 4;
  const cells = cols * cols;
  const n = Math.min(cells - 3, 3 + L);
  const changes = 1 + Math.floor((L - 1) / 3);
  const secs = Math.max(5, Math.round(n * (1.8 - L * 0.07)));
  const pool = shuffle(MEM_OBJECTS);
  const before = Array(cells).fill(null);
  shuffle([...Array(cells).keys()]).slice(0, n).forEach((pos, i) => { before[pos] = pool[i]; });
  const after = [...before];
  const touched = new Set();
  let spare = pool.slice(n);
  for (let c = 0; c < changes; c++) {
    const full = [...after.keys()].filter(i => after[i] && !touched.has(i));
    const empty = [...after.keys()].filter(i => !after[i] && !touched.has(i));
    const type = shuffle(["replace", "move", "swap"])[0];
    if (type === "move" && full.length && empty.length) {
      const from = shuffle(full)[0];
      const to = shuffle(empty)[0];
      after[to] = after[from];
      after[from] = null;
      touched.add(from); touched.add(to);
    } else if (type === "swap" && full.length >= 2) {
      const [a, b] = shuffle(full);
      [after[a], after[b]] = [after[b], after[a]];
      touched.add(a); touched.add(b);
    } else if (full.length) {
      const at = shuffle(full)[0];
      after[at] = spare[0];
      spare = spare.slice(1);
      touched.add(at);
    }
  }
  const changed = [...Array(cells).keys()].filter(i => before[i] !== after[i]);
  const board = (arr, clickable) => `
    <div class="mem-board" style="grid-template-columns:repeat(${cols},1fr)">
      ${arr.map((o, i) => clickable
        ? `<button class="mem-cell ${o ? "" : "empty"}" data-c="${i}">${o ? ico(o[0]) : ""}</button>`
        : `<div class="mem-cell ${o ? "" : "empty"}">${o ? ico(o[0]) : ""}</div>`).join("")}
    </div>`;
  memStudy(stage, `<p class="mem-instr">Mira bien dónde está cada cosa (y qué huecos están vacíos).</p>${board(before, false)}`, secs, async () => {
    stage.innerHTML = `<div class="mem-blink">${ico("eye")} Parpadeo...</div>`;
    await memWait(900);
    const picked = new Set();
    stage.innerHTML = `
      <p class="mem-instr">Toca las casillas que cambiaron: objeto nuevo, objeto movido o hueco que se vació o se llenó. Han cambiado <b>${changed.length}</b> casillas.</p>
      ${board(after, true)}
      <button class="btn-primary" id="mem-check" disabled>${ico("check")} Comprobar</button>`;
    stage.querySelectorAll("[data-c]").forEach(b => {
      b.onclick = () => {
        const i = Number(b.dataset.c);
        if (picked.has(i)) picked.delete(i); else picked.add(i);
        b.classList.toggle("sel");
        sfx("click");
        document.getElementById("mem-check").disabled = picked.size === 0;
      };
    });
    document.getElementById("mem-check").onclick = () => {
      let hits = 0;
      let wrong = 0;
      stage.querySelectorAll("[data-c]").forEach(b => {
        const i = Number(b.dataset.c);
        b.disabled = true;
        b.classList.remove("sel");
        if (picked.has(i) && changed.includes(i)) { hits += 1; b.classList.add("ok"); }
        else if (picked.has(i)) { wrong += 1; b.classList.add("bad"); }
        else if (changed.includes(i)) b.classList.add("miss");
      });
      document.getElementById("mem-check").remove();
      const was = changed.map(i => before[i] ? memLabel(before[i]) : "hueco").join(", ");
      done(Math.max(0, hits - wrong), changed.length, `Antes, en esas casillas había: <b>${esc(was)}</b>.`);
    };
  });
}

/* Palacio de la memoria: cada objeto se deja en un lugar del palacio con una imagen loca. */
function memRunPalace(stage, L, done) {
  const places = memData().palace;
  const n = Math.min(places.length, 3 + L);
  const items = memPick(MEM_OBJECTS, n);
  const auto = L >= 4 ? Math.max(3, 10 - L) : 0;
  let i = 0;

  const learn = () => {
    memClear();
    const obj = items[i];
    const place = places[i];
    const vivid = memCap(memFix(MEM_VIVID[(i + L) % MEM_VIVID.length](obj[1], place)));
    stage.innerHTML = `
      <div class="loci-route">${items.map((_, k) => `<i class="${k < i ? "past" : k === i ? "now" : ""}"></i>`).join("")}</div>
      <div class="loci-card">
        <div class="loci-step">Lugar ${i + 1} de ${n}</div>
        <div class="loci-place">${ico("home")} ${esc(memCap(place))}</div>
        <div class="loci-obj">${ico(obj[0])}<b>${esc(memLabel(obj))}</b></div>
        <p class="loci-img">${ico("sparkles")} Imagina: ${esc(vivid)}</p>
        ${auto ? `<div class="mem-timer"><div style="animation-duration:${auto}s"></div></div>` : ""}
        <button class="btn-primary" id="loci-next">${i < n - 1 ? "Lo veo → siguiente lugar" : `${ico("check")} Lo veo → empezar a recordar`}</button>
      </div>`;
    const next = () => {
      sfx("click");
      if (i < n - 1) { i += 1; learn(); }
      else recall();
    };
    document.getElementById("loci-next").onclick = next;
    if (auto) memLater(next, auto * 1000);
  };

  const recall = async () => {
    memClear();
    stage.innerHTML = `<div class="mem-blink">${ico("home")} Ahora recorre tu palacio de memoria...</div>`;
    await memWait(1200);
    let order = [...Array(n).keys()];
    if (L >= 4) order = shuffle(order);
    let score = 0;
    const missed = [];
    for (let q = 0; q < n; q++) {
      const k = order[q];
      const reverse = L >= 7 && q % 2 === 1;
      let ok;
      if (reverse) {
        const opts = [places[k], ...memPick(places.slice(0, n), 3, [places[k]])];
        ok = await memAsk(stage, memQuestionHead(q, n, `¿En qué lugar dejaste <b>${esc(items[k][1])}</b>? ${ico(items[k][0])}`), opts, places[k], p => esc(memCap(p)));
      } else {
        const others = memPick(items, 3, [items[k]]);
        while (others.length < 3) others.push(memPick(MEM_OBJECTS, 1, [items[k], ...others])[0]);
        ok = await memAsk(stage, memQuestionHead(q, n, `${L < 4 ? "Recorre en orden. " : ""}¿Qué dejaste en <b>${esc(places[k])}</b>?`), [items[k], ...others], items[k], o => `${ico(o[0])} ${esc(memLabel(o))}`);
      }
      if (ok) score += 1; else missed.push(`${memCap(places[k])} → ${memLabel(items[k])}`);
    }
    done(score, n, missed.length ? `Repasa: ${missed.map(esc).join(" · ")}` : `${ico("home")} Palacio perfecto. Recórrelo otra vez mañana sin mirar.`);
  };

  learn();
}

/* Rabillo del ojo: mirar el centro mientras aparecen objetos en los bordes durante milisegundos. */
function memRunPeripheral(stage, L, done) {
  const rounds = 5;
  const ms = Math.max(250, 1000 - (L - 1) * 80);
  const k = L <= 3 ? 1 : L <= 7 ? 2 : 3;
  const SLOTS = [[10, 16], [50, 12], [90, 16], [93, 50], [90, 84], [50, 88], [10, 84], [7, 50]];
  const LETTERS = "ABDEFHKLMNPRSTUVXZ".split("");
  let score = 0;
  const total = rounds * (1 + k);

  const box = (center, objs = []) => `
    <div class="peri-box">
      ${SLOTS.map((s, i) => {
        const o = objs.find(x => x.slot === i);
        return `<span class="peri-slot" style="left:${s[0]}%;top:${s[1]}%">${o ? ico(o.obj[0]) : ""}</span>`;
      }).join("")}
      <span class="peri-center">${center}</span>
    </div>`;

  (async () => {
    for (let r = 0; r < rounds; r++) {
      const letter = shuffle(LETTERS)[0];
      const objs = memPick(MEM_OBJECTS, k).map((obj, i) => ({ obj, slot: 0 }));
      shuffle([...SLOTS.keys()]).slice(0, k).forEach((slot, i) => { objs[i].slot = slot; });
      stage.innerHTML = `<p class="mem-instr">Ronda ${r + 1}/${rounds} · Mira solo la cruz del centro. Aparecerá una letra y ${k === 1 ? "un objeto" : `${k} objetos`} en los bordes durante ${ms} ms.</p>${box("+")}`;
      await memWait(1500);
      stage.querySelector(".peri-box").outerHTML = box(letter, objs);
      await memWait(ms);
      stage.querySelector(".peri-box").outerHTML = box("·");
      await memWait(250);
      const letterOpts = [letter, ...memPick(LETTERS, 3, [letter])];
      if (await memAsk(stage, `<p class="mem-instr">Ronda ${r + 1}/${rounds} · ¿Qué letra había en el centro?</p>`, letterOpts, letter)) score += 1;
      const seen = objs.map(o => o.obj);
      const options = shuffle([...seen, ...memPick(MEM_OBJECTS, 6 - k, seen)]);
      const hits = await new Promise(resolve => {
        const picked = new Set();
        stage.innerHTML = `<p class="mem-instr">¿Qué ${k === 1 ? "objeto apareció" : `${k} objetos aparecieron`} en los bordes?</p>
          <div class="mem-objs">${options.map((o, i) => memObjHtml(o, `data-i="${i}"`, "button")).join("")}</div>`;
        stage.querySelectorAll("[data-i]").forEach(b => {
          b.onclick = () => {
            const o = options[Number(b.dataset.i)];
            if (picked.has(o)) return;
            picked.add(o);
            b.classList.add("sel");
            sfx("click");
            if (picked.size === k) {
              let h = 0;
              stage.querySelectorAll("[data-i]").forEach(x => {
                const ox = options[Number(x.dataset.i)];
                x.disabled = true;
                x.classList.remove("sel");
                if (picked.has(ox) && seen.includes(ox)) { h += 1; x.classList.add("ok"); }
                else if (picked.has(ox)) x.classList.add("bad");
                else if (seen.includes(ox)) x.classList.add("miss");
              });
              sfx(h === k ? "ok" : "bad");
              memLater(() => resolve(h), 1100);
            }
          };
        });
      });
      score += hits;
    }
    done(score, total, `Velocidad: ${ms} ms por destello. ${L < 10 ? "En el siguiente nivel será más rápido." : ""}`);
  })();
}

/* Ficha relámpago: una persona con varios rasgos; luego preguntas sobre ellos. */
function memRunProfile(stage, L, done) {
  const nTraits = Math.min(MEM_PROFILE.length, 3 + L);
  const traits = [MEM_PROFILE[0], ...memPick(MEM_PROFILE.slice(1), nTraits - 1)];
  traits.sort((a, b) => MEM_PROFILE.indexOf(a) - MEM_PROFILE.indexOf(b));
  const values = traits.map(t => shuffle(t.pool)[0]);
  const secs = Math.max(7, Math.round(nTraits * (3 - L * 0.15)));
  const asStory = L >= 5;
  const name = values[0];
  const html = asStory
    ? `<div class="mem-person"><span class="mem-face" style="--fc:${MEM_FACE_COLORS[name.length % MEM_FACE_COLORS.length]}">${ico("detective")}</span>
         <p class="mem-story">${traits.map((t, i) => esc(memFix(t.say(values[i])))).join(" ")}</p></div>`
    : `<div class="mem-person"><span class="mem-face" style="--fc:${MEM_FACE_COLORS[name.length % MEM_FACE_COLORS.length]}">${ico("detective")}</span>
         <div class="mem-traits">${traits.map((t, i) => `<div>${ico(t.icon)}<span class="muted small">${esc(t.key)}</span><b>${esc(memCap(values[i]))}</b></div>`).join("")}</div></div>`;
  memStudy(stage, `<p class="mem-instr">${asStory ? "Lee la escena una vez, como si la vieras." : "Memoriza la ficha de esta persona."}</p>${html}`, secs, async () => {
    const qCount = Math.min(nTraits, 3 + Math.ceil(L / 2));
    const ask = shuffle([...traits.keys()]).slice(0, qCount);
    let score = 0;
    const missed = [];
    for (let q = 0; q < ask.length; q++) {
      const t = traits[ask[q]];
      const v = values[ask[q]];
      const opts = [v, ...memPick(t.pool, 3, [v])];
      const ok = await memAsk(stage, memQuestionHead(q, ask.length, `${ico(t.icon)} ${esc(t.q)}`), opts, v, o => esc(memCap(o)));
      if (ok) score += 1; else missed.push(`${t.key}: ${v}`);
    }
    done(score, ask.length, missed.length ? `Se te escapó: ${missed.map(esc).join(" · ")}` : "Ficha completa. Jane estaría orgulloso.");
  });
}

/* Nombres y caras: unir cada nombre con su rasgo. */
function memRunNames(stage, L, done) {
  const n = Math.min(8, 2 + L);
  const names = memPick(MEM_NAMES, n);
  const feats = memPick(MEM_FEATURES, n);
  const people = names.map((nm, i) => ({ name: nm, feat: feats[i], color: MEM_FACE_COLORS[i % MEM_FACE_COLORS.length] }));
  const secs = Math.max(8, Math.round(n * (4.2 - L * 0.2)));
  memStudy(stage, `
    <p class="mem-instr">Te presentan a ${n} personas. Une cada nombre con su rasgo${L <= 3 ? " haciendo una imagen loca" : ""}.</p>
    <div class="mem-people">${people.map(p => `
      <div class="mem-pcard"><span class="mem-face" style="--fc:${p.color}">${ico("detective")}</span>
        <b>${esc(p.name)}</b><span class="muted small">${esc(memCap(p.feat))}</span></div>`).join("")}</div>`, secs, async () => {
    const order = shuffle(people);
    let score = 0;
    const missed = [];
    for (let q = 0; q < order.length; q++) {
      const p = order[q];
      const reverse = L >= 6 && q % 2 === 1;
      let ok;
      if (reverse) {
        const opts = [p.feat, ...memPick(people.map(x => x.feat), 3, [p.feat])];
        while (opts.length < 4) opts.push(memPick(MEM_FEATURES, 1, opts)[0]);
        ok = await memAsk(stage, memQuestionHead(q, n, `¿Qué rasgo tenía <b>${esc(p.name)}</b>?`), opts, p.feat, o => esc(memCap(o)));
      } else {
        const opts = [p.name, ...memPick(people.map(x => x.name), 3, [p.name])];
        while (opts.length < 4) opts.push(memPick(MEM_NAMES, 1, opts)[0]);
        ok = await memAsk(stage, memQuestionHead(q, n, `<span class="mem-face inline" style="--fc:${p.color}">${ico("detective")}</span> ¿Cómo se llama la persona con <b>${esc(p.feat)}</b>?`), opts, p.name);
      }
      if (ok) score += 1; else missed.push(`${p.name} = ${p.feat}`);
    }
    done(score, n, missed.length ? `Repasa: ${missed.map(esc).join(" · ")}` : "Todos los nombres en su sitio. Úsalo hoy con alguien nuevo: repite su nombre en voz alta al saludar.");
  });
}

/* Números en imágenes: memorizar una cifra larga con el sistema de formas. */
function memRunNumbers(stage, L, done) {
  const len = Math.min(14, 3 + L);
  const digits = Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join("");
  const label = shuffle(["Matrícula del coche sospechoso", "Teléfono apuntado en una servilleta", "Código de la caja fuerte", "Número de la habitación y del vuelo", "Hora exacta del ticket y número de caja"])[0];
  const grouped = digits.match(/.{1,3}/g).join(" ");
  const pegs = L <= 4;
  const secs = Math.max(5, Math.round(len * (pegs ? 2.4 : 1.8) - L * 0.3));
  memStudy(stage, `
    <p class="mem-instr">${ico("l_routine_patterns")} ${esc(label)}:</p>
    <div class="mem-digits">${grouped}</div>
    ${pegs ? `<div class="mem-pegline">${[...digits].map(d => `<span><b>${d}</b>${esc(MEM_PEGS[d][0])}</span>`).join("")}</div>
      <p class="muted small" style="text-align:center;">Haz una historia: ${esc(memCap(MEM_PEGS[digits[0]][0]))} choca con ${esc(MEM_PEGS[digits[1]][0])}, que cae sobre ${esc(MEM_PEGS[digits[2]][0])}...</p>`
      : `<p class="muted small" style="text-align:center;">Cambia tú cada número por su imagen (abre «Truco» si la necesitas).</p>`}`, secs, () => {
    stage.innerHTML = `
      <p class="mem-instr">Escribe el número completo (los espacios no importan).</p>
      <input class="mem-input" id="mem-num" inputmode="numeric" autocomplete="off" placeholder="${"·".repeat(len)}" />
      <button class="btn-primary" id="mem-check">${ico("check")} Comprobar</button>`;
    const input = document.getElementById("mem-num");
    input.focus();
    const check = () => {
      const typed = input.value.replace(/\D/g, "");
      let hits = 0;
      const marks = [...digits].map((d, i) => {
        const ok = typed[i] === d;
        if (ok) hits += 1;
        return `<span class="${ok ? "ok" : "bad"}">${d}</span>`;
      }).join("");
      input.disabled = true;
      document.getElementById("mem-check").remove();
      done(hits, len, `Número real: <span class="mem-digit-marks">${marks}</span> (en rojo, los que fallaste).`);
    };
    document.getElementById("mem-check").onclick = check;
    input.onkeydown = e => { if (e.key === "Enter") check(); };
  });
}

/* Línea de tiempo: ver los hechos de un día y reconstruir su orden y sus horas. */
function memRunTimeline(stage, L, done) {
  const n = Math.min(10, 3 + L);
  const idx = shuffle([...MEM_DAY.keys()]).slice(0, n).sort((a, b) => a - b);
  const slots = shuffle(Array.from({ length: 200 }, (_, i) => 390 + i * 5)).slice(0, n).sort((a, b) => a - b);
  const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const events = idx.map((e, i) => ({ text: MEM_DAY[e], time: hhmm(slots[i]) }));
  const per = Math.max(1.8, 3.6 - L * 0.18);
  let i = 0;

  const show = () => {
    memClear();
    const ev = events[i];
    stage.innerHTML = `
      <div class="loci-route">${events.map((_, k) => `<i class="${k < i ? "past" : k === i ? "now" : ""}"></i>`).join("")}</div>
      <p class="mem-instr">${ico("l_timeline_contradiction")} El día del sospechoso · hecho ${i + 1} de ${n}</p>
      <div class="tl-event"><span class="tl-time">${ev.time}</span><span>${esc(ev.text)}</span></div>
      <div class="mem-timer"><div style="animation-duration:${per}s"></div></div>`;
    memLater(() => {
      if (i < n - 1) { i += 1; show(); }
      else orderPhase();
    }, per * 1000);
  };

  const orderPhase = () => {
    memClear();
    const shuffled = shuffle(events);
    let next = 0;
    let mistakes = 0;
    stage.innerHTML = `
      <p class="mem-instr">Toca los hechos en el orden en que pasaron.</p>
      <div class="tl-built" id="tl-built"></div>
      <div class="drill-options" id="tl-opts">${shuffled.map((e, k) => `<button class="option-btn" data-k="${k}">${esc(e.text)}</button>`).join("")}</div>`;
    stage.querySelectorAll("[data-k]").forEach(b => {
      b.onclick = async () => {
        const e = shuffled[Number(b.dataset.k)];
        if (e === events[next]) {
          sfx("ok");
          b.disabled = true;
          b.classList.add("correct");
          document.getElementById("tl-built").insertAdjacentHTML("beforeend", `<div class="tl-event small"><span class="tl-time">${e.time}</span><span>${esc(e.text)}</span></div>`);
          next += 1;
          if (next === n) {
            await memWait(600);
            timePhase(Math.max(0, n - mistakes));
          }
        } else {
          mistakes += 1;
          sfx("bad");
          b.classList.add("wrong", "shake");
          memLater(() => b.classList.remove("wrong", "shake"), 500);
        }
      };
    });
  };

  const timePhase = async (orderScore) => {
    const qn = L >= 3 ? 2 : 0;
    let score = orderScore;
    const asks = shuffle(events).slice(0, qn);
    for (let q = 0; q < asks.length; q++) {
      const e = asks[q];
      const opts = [e.time, ...memPick(events.map(x => x.time), 3, [e.time])];
      while (opts.length < 4) opts.push(hhmm(390 + Math.floor(Math.random() * 200) * 5));
      if (await memAsk(stage, memQuestionHead(q, qn, `${ico("stopwatch")} ¿A qué hora: <b>${esc(e.text.toLowerCase())}</b>?`), [...new Set(opts)], e.time)) score += 1;
    }
    done(score, n + qn, `El día completo: ${events.map(e => `${e.time} ${esc(e.text.toLowerCase())}`).join(" → ")}.`);
  };

  show();
}

const MEM_RUN = {
  kim: memRunKim,
  missing: memRunMissing,
  changed: memRunChanged,
  palace: memRunPalace,
  peripheral: memRunPeripheral,
  profile: memRunProfile,
  names: memRunNames,
  numbers: memRunNumbers,
  timeline: memRunTimeline
};

/* Técnicas del currículo que tienen un juego de memoria asociado. */
function memGameForModule(modId) {
  return MEM_GAMES.find(g => g.mods.includes(modId)) || null;
}
