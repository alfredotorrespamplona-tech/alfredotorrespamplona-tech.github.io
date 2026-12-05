/* =========================================================
   Gimnasio de imaginación: sesiones guiadas paso a paso
   (con voz opcional para tener los ojos cerrados), una
   puntuación de viveza del 1 al 5 por sentido al acabar,
   y los ejercicios prácticos de cada técnica del Pilar XVI.
   Usa utilidades de app.js (ico, esc, go, reward, track,
   persistProgress, toast, sfx, today, findModule), de
   memory.js (memLater, memClear) y de senses.js (senTimer,
   senTone). Todo se guarda en progress.imagery.
   ========================================================= */

const IMG_COLOR = "#5ad1e6";

const IMG_SENSES = [
  { id: "sight", name: "Vista", icon: "se_sight" },
  { id: "hearing", name: "Oído", icon: "se_hearing" },
  { id: "touch", name: "Tacto", icon: "se_touch" },
  { id: "smell", name: "Olfato", icon: "se_smell" },
  { id: "taste", name: "Gusto", icon: "se_taste" },
  { id: "motion", name: "Movimiento", icon: "se_kinesthetic" }
];

const IMG_TIERS = {
  basic: "Básico",
  medium: "Medio",
  creative: "Creativa",
  adv: "Avanzado"
};

const IMG_PREP = ["Siéntate cómodo con la espalda recta, cierra los ojos y suelta el aire despacio tres veces, más despacio de lo que entra.", 20];
const IMG_END = ["Respira, mueve un poco los dedos y abre los ojos cuando quieras. Ahora puntúa cada sentido.", 10];

const IMG_SESSIONS = [
  { id: "lemon", name: "El limón", icon: "se_taste", tier: "basic", mod: "im_lemon",
    sub: "Tu primera imagen con cinco sentidos",
    senses: ["sight", "touch", "hearing", "smell", "taste"],
    steps: [IMG_PREP,
      ["Imagina un limón encima de la mesa, delante de ti. Mira su amarillo brillante, su forma ovalada y la puntita de cada extremo.", 25],
      ["Cógelo con la mano. Nota su peso, la piel rugosa llena de poros y lo frío que está, recién sacado de la nevera.", 25],
      ["Ponlo en una tabla y córtalo por la mitad. Oye el cuchillo atravesando la piel y mira cómo sale el zumo.", 25],
      ["Acércate una mitad a la nariz. Haz una pequeña inspiración y deja que llegue el olor ácido y fresco.", 25],
      ["Ahora muerde la mitad. Siente el zumo ácido en la boca, cómo se te arruga la cara y cómo se te hace la boca agua.", 25],
      ["Quédate unos segundos con todo a la vez: el amarillo, el frío, el sonido, el olor y el sabor.", 20],
      IMG_END] },
  { id: "safe", name: "Tu lugar seguro", icon: "heart", tier: "basic", mod: "im_emotion_care",
    sub: "Un sitio tranquilo al que volver cuando haya nervios",
    senses: ["sight", "hearing", "touch", "smell"],
    steps: [["Siéntate cómodo y cierra los ojos. Respira despacio, alargando cada salida del aire.", 25],
      ["Piensa en un lugar donde te sientas tranquilo y seguro, real o inventado: una playa, una habitación, un bosque, una montaña.", 25],
      ["Mira a tu alrededor. La luz es suave. Fíjate en tres cosas concretas que ves.", 25],
      ["Escucha los sonidos tranquilos de ese lugar, cerca y lejos.", 25],
      ["Nota una temperatura agradable en la piel y algo cómodo bajo tu cuerpo.", 25],
      ["Respira el olor de ese sitio y deja que te calme.", 25],
      ["Elige una palabra para este lugar y repítela por dentro mientras respiras despacio. Esa palabra te traerá aquí cuando la necesites.", 30],
      ["Quédate un poco más disfrutando del lugar.", 25],
      IMG_END] },
  { id: "beach", name: "La playa por capas", icon: "map", tier: "basic", mod: "im_layers",
    sub: "Monta una escena capa a capa",
    senses: ["sight", "hearing", "touch", "smell", "taste", "motion"],
    steps: [IMG_PREP,
      ["Estás de pie, descalzo, en una playa. Nota la arena bajo los pies: caliente arriba y más fresca al hundir los dedos.", 25],
      ["Levanta la vista. Es media tarde y el sol está a tu derecha, bajo. Mira cómo la luz dora la arena y brilla sobre el agua.", 25],
      ["Mira el mar: las olas llegan en filas, rompen en blanco y se retiran dejando la arena oscura y brillante.", 25],
      ["Escucha: el rumor de las olas, una gaviota a lo lejos y el viento en los oídos.", 25],
      ["Respira el olor a sal y a algas. Pásate la lengua por los labios: saben un poco salados.", 25],
      ["Camina hacia la orilla. Una ola te moja los pies: está fría, y la arena se escapa bajo tus talones al retirarse.", 30],
      ["Haz una ronda: mira, escucha, siente el frío, huele la sal, nota el viento. Un par de segundos en cada sentido.", 30],
      IMG_END] },
  { id: "kitchen", name: "La cocina de un recuerdo", icon: "sh_mind_palace", tier: "medium", mod: "im_memory_rebuild",
    sub: "Reconstruye un recuerdo con todos los sentidos",
    senses: ["sight", "hearing", "touch", "smell", "taste"],
    steps: [IMG_PREP,
      ["Elige una cocina de tu pasado: la de tu infancia, la de tus abuelos o una que recuerdes con cariño. Estás en la puerta.", 25],
      ["¿Qué luz hay? ¿Entra por una ventana? ¿Qué hora del día es? Deja que aparezca sin forzarla.", 25],
      ["Recorre la cocina con la mirada de izquierda a derecha: los muebles, la mesa y lo que hay sobre la encimera.", 30],
      ["Escucha: ¿hay algo hirviendo, una radio, voces, una nevera zumbando?", 25],
      ["Respira. ¿A qué huele esa cocina? Deja que el olor traiga más detalles.", 25],
      ["Toca algo: la mesa, el tirador de un cajón, un vaso. Nota su textura y su temperatura.", 25],
      ["Si recuerdas un sabor de esa cocina, saboréalo ahora.", 25],
      ["Antes de salir, separa por dentro lo que recuerdas seguro de lo que estás rellenando con la imaginación.", 25],
      IMG_END] },
  { id: "forest", name: "Bosque bajo la lluvia", icon: "pillar_senses", tier: "medium", mod: "im_multisense_stack",
    sub: "Los seis sentidos encendidos a la vez",
    senses: ["sight", "hearing", "touch", "smell", "taste", "motion"],
    steps: [IMG_PREP,
      ["Estás en un sendero dentro de un bosque. Árboles altos, troncos oscuros y musgo verde. La luz entra gris y suave.", 25],
      ["Empieza a llover. Primero oyes las gotas en las hojas de arriba, un tamborileo que crece poco a poco.", 25],
      ["Las gotas te alcanzan: frías en la cara y en las manos. La ropa empieza a pesar un poco.", 25],
      ["Respira: huele a tierra mojada, a madera y a musgo. Es un olor intenso y limpio.", 25],
      ["Camina. Nota el barro blando que cede bajo tus botas y las ramas mojadas que rozas al pasar.", 30],
      ["Abre la boca un momento: una gota cae en tu lengua, fresca, casi sin sabor.", 20],
      ["Ahora haz rondas: vista, oído, piel, olor, gusto y movimiento. Tres segundos en cada uno y vuelta a empezar.", 40],
      ["Encuentra un árbol grande y refúgiate debajo. La lluvia suena más lejos, arriba. Respira.", 25],
      IMG_END] },
  { id: "creature", name: "Inventa una criatura", icon: "gem", tier: "creative", mod: "im_creatures",
    sub: "Diseña un ser que no existe y conócelo",
    senses: ["sight", "hearing", "touch", "smell", "motion"],
    steps: [IMG_PREP,
      ["Vas a inventar una criatura que no existe. Primero su mundo: imagina un lugar raro, como una cueva de cristal, un desierto de sal o un bosque bajo el mar.", 30],
      ["En ese mundo vive tu criatura. Decide cómo se mueve: ¿camina, flota, se arrastra, planea?", 25],
      ["Decide cómo percibe: ¿tiene ojos, o siente el calor, las vibraciones o el eco? Deja que eso cambie la forma de su cuerpo.", 30],
      ["Ahora mírala: su tamaño comparado contigo, su piel o su caparazón, sus colores y cómo le da la luz.", 30],
      ["Escucha cómo suena al moverse y qué sonido hace para comunicarse.", 25],
      ["Se acerca a ti. ¿A qué huele? ¿Notas calor o frío cuando está cerca?", 25],
      ["Acércale la mano y tócala con cuidado. ¿Cómo es su textura? ¿Cómo reacciona?", 25],
      ["Ponle un nombre. Al abrir los ojos, si quieres, dibújala en dos minutos.", 15],
      IMG_END] },
  { id: "city", name: "La ciudad imposible", icon: "repeat", tier: "creative", mod: "im_transform",
    sub: "Cambia las reglas de un lugar real",
    senses: ["sight", "hearing", "touch", "motion"],
    steps: [IMG_PREP,
      ["Estás en la plaza de una ciudad que conoces. Mírala bien: los edificios, el suelo y la gente.", 25],
      ["Ahora cambia una regla: la gravedad baja a la mitad. Da un paso y nota cómo tu cuerpo sube más de lo esperado.", 30],
      ["Mira a la gente: dan saltos largos y lentos, y el agua de la fuente sube en bolas que flotan.", 30],
      ["Cambia el material de los edificios: ahora son de cristal. La luz los atraviesa y ves a la gente dentro.", 30],
      ["Escucha la ciudad: los pasos ligeros, el agua que flota, el viento entre los edificios de cristal.", 25],
      ["Toca la pared de un edificio: fría, lisa, y vibra un poco con el ruido de la calle.", 25],
      ["Busca tres consecuencias más de estas dos reglas y míralas con detalle.", 40],
      ["Devuelve la gravedad a la normalidad y nota el peso de tu cuerpo otra vez.", 15],
      IMG_END] },
  { id: "dragon", name: "Vuela en un dragón", icon: "flame", tier: "adv", mod: "im_dragon",
    sub: "El proyecto final: todo el cuerpo en vuelo",
    senses: ["sight", "hearing", "touch", "smell", "taste", "motion"],
    steps: [["Siéntate con la espalda recta, cierra los ojos y respira despacio tres veces. Nota tu cuerpo apoyado y pesado.", 25],
      ["Estás en un prado al pie de una montaña. Hace fresco y huele a hierba. Delante de ti, tumbado, hay un dragón.", 25],
      ["Míralo: es tan grande como un autobús. Sus escamas son oscuras con reflejos de cobre y brillan cada vez que respira.", 30],
      ["Escucha su respiración: lenta y profunda, como un fuelle enorme. Al exhalar te llega un soplo de aire caliente que huele a humo y a piedra caliente.", 30],
      ["Acércate y pon la mano en su costado: escamas duras y lisas como el cuero viejo de una cartera y, debajo, el calor de su cuerpo.", 30],
      ["Sube a su lomo. Siéntate en la base del cuello y abrázalo con las piernas, como a un caballo. Nota cómo se mueve al respirar.", 30],
      ["El dragón se levanta y todo sube de golpe. Abre las alas: oyes un chasquido enorme, como una vela gigante tensándose al viento.", 25],
      ["Despegue: un salto, dos aletazos fuertes y el suelo se aleja. El estómago se te queda abajo, como en un ascensor rápido. Te agarras fuerte.", 30],
      ["Ya estás arriba. El viento te empuja la cara y el pecho, te silba en los oídos y te hace llorar un poco los ojos. Hace frío.", 30],
      ["Mira abajo: el prado es una mancha verde, los árboles parecen musgo y un río brilla como un hilo de plata.", 30],
      ["Siente el ritmo de las alas: cada aletazo te sube un poco y después planeas. Tu cuerpo sube y baja con él.", 30],
      ["El dragón gira a la izquierda. Tu cuerpo se inclina hacia dentro y aprietas las piernas. El horizonte se tumba y el paisaje gira debajo de ti.", 30],
      ["Atravesáis una nube: todo se vuelve blanco, el aire es húmedo y frío en la cara y sabe a lluvia. Salís al sol de golpe.", 30],
      ["Ahora un picado hacia un lago. El estómago te sube a la garganta, el viento ruge y el agua se acerca muy deprisa.", 25],
      ["En el último momento el dragón abre las alas y frena. Notas el tirón en todo el cuerpo y pasáis rozando el agua: te salpican gotas frías.", 30],
      ["Haz una ronda con todos los sentidos: vista, oído, piel, olor, el sabor del aire y el movimiento.", 35],
      ["El dragón vuelve al prado y aterriza con un golpe suave. Bajas de su lomo con las piernas temblando. Pon la mano en su cuello y dale las gracias.", 30],
      IMG_END] },
  { id: "rehearsal", name: "Ensaya tu reto", icon: "target", tier: "adv", mod: "im_mental_rehearsal",
    sub: "Ensayo mental de algo real que vas a hacer",
    senses: ["sight", "hearing", "touch", "motion"],
    steps: [["Piensa en algo que vas a hacer pronto y que te importa: una charla, un partido, una entrevista o una conversación. Elige uno.", 25],
      ["Ponte en una postura parecida a la de ese momento, de pie si estarás de pie. Cierra los ojos y respira despacio.", 25],
      ["Imagina el sitio real: la sala o el campo, la luz, la temperatura y quién estará.", 30],
      ["Llega desde dentro, con tus propios ojos. ¿Qué oyes? ¿Qué sientes en el cuerpo?", 30],
      ["Empieza la acción a velocidad real. Haz los primeros pasos con calma y siente cada gesto.", 40],
      ["Aparece un imprevisto: te quedas en blanco, fallas un pase o te hacen una pregunta difícil. Respira, nota la emoción y resuélvelo con calma.", 40],
      ["Sigue hasta el final con buen nivel, no perfecto. Nota cómo cierras.", 35],
      ["Sal un momento y mírate desde fuera, como en un vídeo. Busca un detalle de postura o de tono que quieras mejorar.", 30],
      ["Vuelve a ensayar solo ese trozo, ya mejorado, desde dentro.", 30],
      IMG_END] }
];

function imgData() {
  const p = state.progress;
  p.imagery = Object.assign({ sessions: [], field: {}, voice: true }, p.imagery || {});
  return p.imagery;
}

function imgPillar() {
  return state.curriculum.pillars.find(p => p.id === "imagery");
}

function imgForModule(modId) {
  return /^im_/.test(modId || "");
}

function imgMins(s) {
  return Math.max(1, Math.round(s.steps.reduce((a, st) => a + st[1], 0) / 60));
}

/* Niveles del pilar, en el orden en que aparecen (Nivel 1, 2, 3 escenas, 3 creativa, 4). */
function imgLevels() {
  const out = [];
  (imgPillar()?.modules || []).forEach(m => {
    let g = out.find(x => x.level === m.level);
    if (!g) {
      g = { level: m.level, name: (m.level.split(" — ")[1] || m.level), num: (m.level.match(/Nivel (\d)/) || [])[1] || "?", mods: [] };
      out.push(g);
    }
    g.mods.push(m);
  });
  return out;
}

/* Ejercicios prácticos de una técnica: sus pasos «BÁSICO · Nombre: texto». */
function imgField(mod) {
  const tiers = { "BÁSICO": "Básico", "MEDIO": "Medio", "AVANZADO": "Avanzado" };
  const out = [];
  (mod.protocol || []).forEach((line, k) => {
    const m = line.match(/^(BÁSICO|MEDIO|AVANZADO) · ([^:]+): (.+)$/);
    if (!m) return;
    const mins = line.match(/(\d+) minutos?/);
    const secs = line.match(/(\d+) segundos/);
    out.push({ id: `${mod.id}_${k + 1}`, tier: tiers[m[1]], name: m[2].trim(), text: m[3].trim().replace(/^./, ch => ch.toUpperCase()),
      timer: mins ? Number(mins[1]) * 60 : secs ? Number(secs[1]) : 120 });
  });
  return out;
}

/* Media de viveza por sentido: últimas 5 sesiones y cambio frente a las 5 primeras. */
function imgTrend() {
  const d = imgData();
  return IMG_SENSES.map(s => {
    const vals = d.sessions.map(x => x.r?.[s.id]).filter(v => v >= 1);
    const avg = list => list.reduce((a, v) => a + v, 0) / list.length;
    const last = vals.length ? avg(vals.slice(-5)) : null;
    const delta = vals.length >= 6 ? last - avg(vals.slice(0, 5)) : null;
    return { ...s, n: vals.length, last, delta };
  });
}

function imgFmt(n) {
  return n.toFixed(1).replace(".", ",");
}

/* ---------- Voz ---------- */

function imgSpeak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "es-ES";
  u.rate = 0.88;
  const voice = window.speechSynthesis.getVoices().find(v => /^es(-|_)ES/i.test(v.lang)) || window.speechSynthesis.getVoices().find(v => /^es/i.test(v.lang));
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}

function imgHush() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

/* ---------- Vista principal ---------- */

function renderImageryView(ws) {
  memClear();
  imgHush();
  if (state.imgSessionId) {
    const id = state.imgSessionId;
    state.imgSessionId = null;
    imgPlay(ws, id);
    return;
  }
  const d = imgData();
  const levels = imgLevels();
  if (state.imgOpen) {
    const k = levels.findIndex(g => g.mods.some(m => m.id === state.imgOpen));
    if (k >= 0) state.imgLevel = k;
  }
  const li = Math.min(state.imgLevel || 0, Math.max(0, levels.length - 1));
  const lv = levels[li];
  const trend = imgTrend();
  const rated = trend.some(t => t.n > 0);
  const doneEx = Object.values(d.field).filter(f => f.done > 0).length;
  const doneBy = id => d.sessions.filter(x => x.id === id).length;

  ws.innerHTML = `
    <section class="mem-hero">
      <div class="mem-hero-ico">${ico("comet")}</div>
      <div>
        <span class="level-pill">Gimnasio de imaginación · ${d.sessions.length} sesiones · ${doneEx} ejercicios hechos</span>
        <h2>Imagina con todos tus sentidos</h2>
        <p class="muted">Sesiones guiadas paso a paso: cierra los ojos y deja que la voz te lleve. Al acabar, puntúa del 1 al 5 lo claro que fue cada sentido y verás cómo cambia con las semanas. Empieza por el limón y termina volando en un dragón.</p>
        <div class="row-actions">
          <button class="btn-secondary btn-sm" id="img-voice">${ico("sound")} Voz guía: ${d.voice ? "sí" : "no"}</button>
          <button class="btn-secondary btn-sm" id="img-open-pillar">${ico("scroll")} Ver las ${imgPillar()?.modules.length || 0} técnicas</button>
        </div>
      </div>
    </section>

    <div class="card img-trend" style="--pc:${IMG_COLOR}">
      <h3>${ico("chart")} Tu mapa de viveza</h3>
      ${rated ? `
        <p class="muted small">Media de tus últimas 5 puntuaciones por sentido (1 = solo lo sé, 5 = casi como verlo de verdad).</p>
        ${trend.map(t => `
          <div class="img-trend-row">
            <span class="img-trend-name">${ico(t.icon)} ${esc(t.name)}</span>
            <span class="mem-lvbar img-trend-bar"><i style="width:${t.last ? t.last * 20 : 0}%"></i></span>
            <span class="img-trend-val">${t.last ? imgFmt(t.last) : "—"}${t.delta !== null && Math.abs(t.delta) >= 0.1 ? ` <small class="${t.delta > 0 ? "up" : "down"}">${t.delta > 0 ? "+" : ""}${imgFmt(t.delta)}</small>` : ""}</span>
          </div>`).join("")}
        <p class="muted small">${ico("bulb")} Lo que más suele mejorar con la práctica es el control y lo bien que notas tu imagen; la nitidez cambia distinto en cada persona. Mira la tendencia, no un día suelto.</p>` : `
        <p class="muted small">Haz tu primera sesión y puntúa cada sentido: aquí verás tu punto de partida y cómo sube.</p>`}
    </div>

    <h3 class="section-title" style="--pc:${IMG_COLOR}">${ico("sound")} Sesiones guiadas <span class="muted small">(ojos cerrados, con voz)</span></h3>
    <div class="play-grid">
      ${IMG_SESSIONS.map(s => `
        <button class="play-tile" style="--tc:${IMG_COLOR}" data-img="${s.id}">
          <span class="t-badge">${IMG_TIERS[s.tier]}${doneBy(s.id) ? ` · ${doneBy(s.id)}×` : ""}</span>
          <span class="t-ico">${ico(s.icon)}</span>
          <span><span class="t-name">${esc(s.name)}</span><br><span class="t-sub">${esc(s.sub)} · ${imgMins(s)} min</span></span>
        </button>`).join("")}
    </div>

    <h3 class="section-title" style="--pc:${IMG_COLOR}">${ico("map")} Ejercicios prácticos de cada técnica</h3>
    <div class="img-levels">
      ${levels.map((g, k) => {
        const all = g.mods.flatMap(imgField);
        const done = all.filter(ex => (d.field[ex.id]?.done || 0) > 0).length;
        return `<button class="sen-tab ${k === li ? "active" : ""}" style="--tc:${IMG_COLOR}" data-lv="${k}"><span>Nivel ${esc(g.num)}</span><small>${esc(g.name)}</small><small>${done}/${all.length}</small></button>`;
      }).join("")}
    </div>
    ${lv ? lv.mods.map((m, k) => {
      const list = imgField(m);
      const done = list.filter(ex => (d.field[ex.id]?.done || 0) > 0).length;
      const open = state.imgOpen ? state.imgOpen === m.id : k === 0;
      return `
        <details class="card sen-tier img-mod" style="--pc:${IMG_COLOR}" ${open ? "open" : ""}>
          <summary class="sen-tier-head"><span>${ico(m.icon)} <b>${esc(m.title)}</b></span><span class="muted small">${done}/${list.length} hechos</span></summary>
          <p class="muted small">${esc(m.essence)} <button class="link-btn" data-mod="${m.id}">Ver la técnica</button></p>
          ${list.map(ex => {
            const rec = d.field[ex.id] || {};
            return `
              <div class="sen-ex ${rec.done ? "done" : ""}">
                <div class="sen-ex-text">
                  <b>${rec.done ? ico("check") : ""} ${esc(ex.tier)} · ${esc(ex.name)}</b>
                  <p>${esc(ex.text)}</p>
                  ${rec.done ? `<span class="muted small">Hecho ${rec.done} ${rec.done === 1 ? "vez" : "veces"}${rec.notes?.length ? ` · última nota: «${esc(rec.notes[rec.notes.length - 1])}»` : ""}</span>` : ""}
                </div>
                <div class="sen-ex-actions">
                  <button class="btn-secondary btn-sm" data-timer="${ex.timer}">${ico("stopwatch")} ${ex.timer >= 60 ? `${Math.round(ex.timer / 60)} min` : `${ex.timer} s`}</button>
                  <button class="btn-primary btn-sm" data-done="${ex.id}">${ico("check")} Lo hice</button>
                </div>
                <div class="sen-ex-note" id="note-${ex.id}"></div>
              </div>`;
          }).join("")}
        </details>`;
    }).join("") : ""}

    <div class="card">
      <h3>${ico("bulb")} Las reglas para imaginar mejor</h3>
      <div class="mem-rule">${ico("calendar")}<div><b>10 minutos al día</b><br><span class="muted small">Poco y a menudo vale más que una sesión larga el fin de semana.</span></div></div>
      <div class="mem-rule">${ico("ladder")}<div><b>Por capas y por partes</b><br><span class="muted small">Primero dónde estás y la luz; luego objetos, sonidos, olores y movimiento. Nunca todo de golpe.</span></div></div>
      <div class="mem-rule">${ico("eye")}<div><b>Mira, cierra y compara</b><br><span class="muted small">Observar bien la realidad da material a tu imaginación; comparar te dice qué faltaba.</span></div></div>
      <div class="mem-rule">${ico("sparkles")}<div><b>Lo imposible se monta con piezas reales</b><br><span class="muted small">El viento de una moto, la bajada de una montaña rusa, el calor de una hoguera: así se vuela en un dragón.</span></div></div>
      <div class="mem-rule">${ico("heart")}<div><b>Úsala a tu favor</b><br><span class="muted small">Imagina el camino y no solo la meta, y no ensayes catástrofes. Si te vienen imágenes que te angustian y no paran, habla con un profesional.</span></div></div>
    </div>
  `;
  state.imgOpen = null;

  document.getElementById("img-voice").onclick = async () => {
    d.voice = !d.voice;
    sfx("click");
    await persistProgress();
    renderImageryView(ws);
  };
  document.getElementById("img-open-pillar").onclick = () => {
    const first = imgPillar()?.modules[0];
    if (first) go("module", { activeModuleId: first.id, expandedPillar: "imagery" });
  };
  ws.querySelectorAll("[data-img]").forEach(el => {
    el.onclick = () => { sfx("click"); imgPlay(ws, el.dataset.img); };
  });
  ws.querySelectorAll("[data-lv]").forEach(el => {
    el.onclick = () => { sfx("click"); state.imgLevel = Number(el.dataset.lv); renderImageryView(ws); };
  });
  ws.querySelectorAll("[data-mod]").forEach(el => {
    el.onclick = () => go("module", { activeModuleId: el.dataset.mod, expandedPillar: "imagery" });
  });
  ws.querySelectorAll("[data-timer]").forEach(el => {
    el.onclick = () => senTimer(el, Number(el.dataset.timer));
  });
  ws.querySelectorAll("[data-done]").forEach(el => {
    el.onclick = () => imgAskNote(ws, el.dataset.done, el);
  });
}

function imgAskNote(ws, exId, btn) {
  const box = document.getElementById(`note-${exId}`);
  if (!box) return;
  if (box.innerHTML) {
    box.innerHTML = "";
    return;
  }
  box.innerHTML = `
    <textarea class="search-input" rows="2" maxlength="200" placeholder="¿Qué notaste? (opcional; por ejemplo: vista 4, olfato 2, el olor llegó al final)"></textarea>
    <button class="btn-primary btn-sm">${ico("save")} Guardar</button>`;
  box.querySelector("textarea").focus();
  box.querySelector("button").onclick = async () => {
    const note = box.querySelector("textarea").value.trim();
    const d = imgData();
    const rec = d.field[exId] || { done: 0, notes: [] };
    rec.done += 1;
    rec.last = today();
    if (note) rec.notes = [...(rec.notes || []), note].slice(-5);
    d.field[exId] = rec;
    track("imagery");
    reward(true, btn, { base: 25 });
    await persistProgress();
    toast("Ejercicio hecho", "Imaginación · +XP", "quest", "comet");
    state.imgOpen = exId.replace(/_\d+$/, "");
    renderImageryView(ws);
  };
}

/* ---------- Reproductor de una sesión guiada ---------- */

function imgPlay(ws, id) {
  memClear();
  imgHush();
  const s = IMG_SESSIONS.find(x => x.id === id);
  if (!s) { renderImageryView(ws); return; }
  const d = imgData();
  let i = 0;
  let left = s.steps[0][1];
  let paused = false;
  let finished = false;

  ws.innerHTML = `
    <div class="mem-game-head" style="--pc:${IMG_COLOR}">
      <button class="btn-secondary btn-sm" id="img-back">← Imaginación</button>
      <div class="mem-game-title">
        <span class="mem-game-ico">${ico(s.icon)}</span>
        <div>
          <div class="crumb">Sesión guiada · ${IMG_TIERS[s.tier]} · ${imgMins(s)} min</div>
          <h2>${esc(s.name)}</h2>
        </div>
      </div>
      <details class="mem-tip" ${d.sessions.length < 2 ? "open" : ""}><summary>${ico("bulb")} Cómo hacerla</summary><p>${d.voice ? "Pulsa empezar, cierra los ojos y escucha: la voz lee cada paso y suena un aviso al cambiar. Puedes pausar cuando quieras." : "Lee cada paso, cierra los ojos y vívelo hasta que suene el aviso del siguiente. Si prefieres no leer, activa la voz guía."} No fuerces la imagen: si se va, vuelve con calma.</p></details>
    </div>
    <div class="card img-player" id="img-player" style="--pc:${IMG_COLOR}">
      <div class="crumb" id="img-count"></div>
      <p class="img-step" id="img-text"></p>
      <span class="mem-lvbar img-bar"><i id="img-bar"></i></span>
      <div class="img-time" id="img-time"></div>
      <div class="row-actions img-ctrl">
        <button class="btn-secondary btn-sm" id="img-prev">‹ Anterior</button>
        <button class="btn-primary" id="img-pause">Empezar</button>
        <button class="btn-secondary btn-sm" id="img-next">Siguiente ›</button>
        <button class="btn-secondary btn-sm" id="img-vo">${ico("sound")} Voz: ${d.voice ? "sí" : "no"}</button>
      </div>
    </div>
    <div id="img-rate"></div>
  `;
  const player = document.getElementById("img-player");
  const total = s.steps.reduce((a, st) => a + st[1], 0);
  const elapsed = () => s.steps.slice(0, i).reduce((a, st) => a + st[1], 0) + (s.steps[i][1] - left);
  const paint = () => {
    document.getElementById("img-count").textContent = `Paso ${i + 1} de ${s.steps.length}`;
    document.getElementById("img-bar").style.width = `${Math.min(100, (elapsed() / total) * 100)}%`;
    document.getElementById("img-time").textContent = paused ? "En pausa" : `${left} s`;
    document.getElementById("img-pause").textContent = paused ? (i === 0 && left === s.steps[0][1] ? "Empezar" : "Seguir") : "Pausa";
  };
  const show = (chime) => {
    document.getElementById("img-text").textContent = s.steps[i][0];
    left = s.steps[i][1];
    if (chime && typeof senTone === "function") senTone(660, 0, 0.18, 0.08);
    if (d.voice && !paused) imgSpeak(s.steps[i][0]);
    paint();
  };
  const finish = () => {
    finished = true;
    imgHush();
    if (typeof senTone === "function") { senTone(880, 0, 0.25, 0.12); senTone(1320, 0.3, 0.35, 0.12); }
    player.classList.add("done");
    document.getElementById("img-text").textContent = "Sesión terminada. Puntúa cada sentido mientras la impresión está fresca.";
    document.getElementById("img-time").textContent = "";
    player.querySelector(".img-ctrl").style.display = "none";
    document.getElementById("img-bar").style.width = "100%";
    imgRate(ws, s);
  };
  const step = (dir) => {
    if (finished) return;
    const n = i + dir;
    if (n >= s.steps.length) { finish(); return; }
    i = Math.max(0, n);
    show(true);
  };
  const tick = () => {
    if (!document.body.contains(player)) { imgHush(); return; }
    if (finished) return;
    if (!paused) {
      left -= 1;
      if (left <= 0) step(1);
      else paint();
    }
    memLater(tick, 1000);
  };

  paused = true;
  show(false);
  document.getElementById("img-pause").onclick = () => {
    sfx("click");
    const starting = paused;
    paused = !paused;
    if (paused) imgHush();
    else if (starting && d.voice) imgSpeak(s.steps[i][0]);
    paint();
  };
  document.getElementById("img-prev").onclick = () => step(-1);
  document.getElementById("img-next").onclick = () => step(1);
  document.getElementById("img-vo").onclick = async e => {
    d.voice = !d.voice;
    e.currentTarget.innerHTML = `${ico("sound")} Voz: ${d.voice ? "sí" : "no"}`;
    if (!d.voice) imgHush();
    else if (!paused) imgSpeak(s.steps[i][0]);
    await persistProgress();
  };
  document.getElementById("img-back").onclick = () => { imgHush(); memClear(); go("imagery"); };
  memLater(tick, 1000);
}

function imgRate(ws, s) {
  const box = document.getElementById("img-rate");
  const r = {};
  box.innerHTML = `
    <div class="card img-rate" style="--pc:${IMG_COLOR}">
      <h3>${ico("chart")} ¿Cómo de claro fue cada sentido?</h3>
      <p class="muted small">1 = nada, solo sé lo que es · 2 = vago · 3 = claro pero apagado · 4 = claro y con detalles · 5 = casi como de verdad. Sé honesto: sirve para ver tu progreso.</p>
      ${s.senses.map(id => {
        const sn = IMG_SENSES.find(x => x.id === id);
        return `
          <div class="img-rate-row">
            <span class="img-trend-name">${ico(sn.icon)} ${esc(sn.name)}</span>
            <span class="img-rate-btns">${[1, 2, 3, 4, 5].map(v => `<button class="option-btn img-rate-btn" data-s="${id}" data-v="${v}">${v}</button>`).join("")}</span>
          </div>`;
      }).join("")}
      <textarea class="search-input" id="img-note" rows="2" maxlength="200" placeholder="Nota opcional: ¿qué fue lo más vivo? ¿qué se te escapó?"></textarea>
      <div class="row-actions">
        <button class="btn-primary" id="img-save">${ico("save")} Guardar sesión</button>
        <button class="btn-secondary" id="img-skip">Salir sin guardar</button>
      </div>
    </div>`;
  box.querySelectorAll(".img-rate-btn").forEach(b => {
    b.onclick = () => {
      sfx("click");
      r[b.dataset.s] = Number(b.dataset.v);
      box.querySelectorAll(`.img-rate-btn[data-s="${b.dataset.s}"]`).forEach(x => x.classList.toggle("correct", x === b));
    };
  });
  document.getElementById("img-skip").onclick = () => go("imagery");
  document.getElementById("img-save").onclick = async e => {
    const d = imgData();
    const note = document.getElementById("img-note").value.trim();
    d.sessions.push({ id: s.id, date: today(), r: { ...r }, ...(note ? { note } : {}) });
    d.sessions = d.sessions.slice(-300);
    track("imagery");
    reward(true, e.currentTarget, { base: 30 });
    await persistProgress();
    toast("Sesión guardada", `${s.name} · +XP`, "quest", s.icon);
    const vals = Object.values(r);
    const avg = vals.length ? vals.reduce((a, v) => a + v, 0) / vals.length : 0;
    box.innerHTML = `
      <div class="card mem-result win" style="--pc:${IMG_COLOR}">
        <div class="ring" style="--p:${Math.round(avg * 20)}"><span class="ring-num">${vals.length ? imgFmt(avg) : "—"}</span></div>
        <div>
          <h3>${ico("trophy")} ¡Sesión hecha!</h3>
          <p class="muted small">${vals.length ? `Viveza media de hoy: ${imgFmt(avg)} sobre 5.` : "Sesión guardada sin puntuaciones."} Repite la misma sesión dentro de unos días y compara.</p>
          <div class="row-actions">
            <button class="btn-primary" id="img-again">${ico("repeat")} Repetir</button>
            <button class="btn-secondary" id="img-home">Volver al gimnasio</button>
            <button class="btn-secondary" id="img-mod">${ico("scroll")} Ver la técnica</button>
          </div>
        </div>
      </div>`;
    document.getElementById("img-again").onclick = () => imgPlay(ws, s.id);
    document.getElementById("img-home").onclick = () => go("imagery");
    document.getElementById("img-mod").onclick = () => go("module", { activeModuleId: s.mod, expandedPillar: "imagery" });
  };
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
