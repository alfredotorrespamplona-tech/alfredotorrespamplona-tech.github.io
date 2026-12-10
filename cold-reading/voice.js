/* Laboratorio de voz (Pilar XVIII: Voz persuasiva): datos comunes, partituras de frases, metrónomo de sílabas,
   velocímetro de lectura, mapa de escenarios, ejercicios por niveles y reto de 28 días.
   La medición y el micrófono están en voice-engine.js; el Analizador y su informe, en voice-pro.js.
   El audio se analiza en este dispositivo y no se guarda: solo se guardan los números en progress.voice. */

const VZ_COLOR = "#ff7a59";

/* ---------- Escenarios: qué voz pide cada situación ---------- */
/* wpm: palabras por minuto · range: rango de tono en semitonos (p10-p90) · fall: mínimo de finales que bajan
   · up: máximo de afirmaciones que suben · ppm: pausas por minuto · dyn: variación mínima de volumen entre frases (dB)
   · cv: variación mínima de velocidad entre frases */
const VZ_SCEN = {
  conversa: { name: "Conversación y conexión", icon: "speech", mod: "vz_playful", wpm: [130, 165], range: [4, 11], fall: 0.4, up: 0.35, ppm: [3, 14],
    voice: "Voz lúdica, melodía viva, volumen medio, finales variados.", when: "Clientes, amigos, primera cita, saludar, pedir sin presión.",
    text: "Ayer me pasó algo curioso. Iba con prisa al trabajo y, en la puerta del metro, una señora mayor me pidió ayuda con una maleta enorme. Le dije que sí, claro. Subimos juntas las escaleras, despacio, hablando del tiempo. Al llegar arriba me dio las gracias y me dijo: «hoy vas a tener un buen día». Y, no sé por qué, lo tuve." },
  calma: { name: "Calma y límites", icon: "ng_tonality_change", mod: "vz_fm_dj", wpm: [100, 135], range: [2, 7], fall: 0.7, up: 0.15, ppm: [6, 20],
    voice: "Voz de locutor nocturno: baja, lenta, finales que bajan, muchas pausas.", when: "Decir que no, poner límites, malas noticias, alguien alterado.",
    text: "Entiendo que esto es importante para ti. Y quiero ser claro contigo. Este mes no vamos a poder hacer el cambio que pides. No es por falta de interés. Es una cuestión de tiempo y de recursos. Lo que sí puedo hacer es revisarlo contigo a principios del mes que viene. ¿Te parece que lo dejemos agendado ahora?" },
  presenta: { name: "Presentación y clase", icon: "pillar_charisma", mod: "vz_presentation", wpm: [120, 160], range: [6, 15], fall: 0.55, up: 0.25, ppm: [5, 16], dyn: 6,
    voice: "Mucho contraste: rango amplio, cambios de volumen, pausas antes y después de las ideas clave.", when: "Charlas, clases, reuniones de resultados, defensas de proyectos.",
    text: "Hay una pregunta que casi nadie se hace. ¿Por qué recordamos algunas charlas durante años y otras las olvidamos en una hora? No es el tema. No son las diapositivas. Es la voz. Una voz que cambia, que se detiene, que baja cuando algo importa, mantiene despierta la atención. Hoy vamos a ver cómo conseguirlo en tres pasos." },
  autoridad: { name: "Autoridad y liderazgo", icon: "bolt", mod: "vz_assertive", wpm: [110, 145], range: [3, 10], fall: 0.7, up: 0.15, ppm: [4, 16],
    voice: "Lenta, frases cortas, finales que bajan casi siempre, pausas.", when: "Dar instrucciones, hacer propuestas, poner precios, liderar un equipo.",
    text: "Esta es la decisión. A partir del lunes, cada proyecto tendrá un único responsable. Ese responsable decide los plazos. Si hay un problema, se lo comunicáis a él primero. Las reuniones serán de quince minutos, de pie, a las nueve. Sé que es un cambio. También sé que este equipo puede hacerlo. Empezamos el lunes." },
  venta: { name: "Venta y entusiasmo", icon: "pillar_sales", mod: "vz_sales", wpm: [145, 180], range: [6, 15], fall: 0.5, up: 0.3, ppm: [3, 12],
    voice: "Energía, tono más arriba y velocidad, con pausas en el precio y en la petición.", when: "Presentar una propuesta, motivar, lanzar una idea.",
    text: "Imagina llegar el viernes con todo el trabajo hecho y la cabeza tranquila. Eso es lo que hace este sistema. Organiza tus tareas, te avisa de lo urgente y te quita las reuniones que no sirven. Nuestros clientes ganan una media de cinco horas a la semana. La inversión es de veinte euros al mes. ¿Empezamos hoy?" },
  historia: { name: "Contar una historia", icon: "ch_story_circle", mod: "vz_storytelling", wpm: [110, 170], range: [7, 16], fall: 0.5, up: 0.35, ppm: [4, 16], dyn: 8, cv: 0.15,
    voice: "Velocidad que acelera y frena, mucho rango, susurro en el secreto y pausa antes del giro.", when: "Anécdotas, ejemplos en una charla, entrevistas, con niños.",
    text: "Eran las tres de la mañana. La casa estaba en silencio. De pronto, un ruido en la cocina. Me levanté despacio, sin encender la luz. Bajé las escaleras, una a una. Otro ruido. Abrí la puerta de golpe y entonces lo vi. Era mi hermano, comiéndose a escondidas la tarta de mi cumpleaños. Nunca me he reído tanto." },
  hipnotica: { name: "Relajación y autohipnosis", icon: "pillar_hypnotic", mod: "vz_hypnotic", wpm: [80, 115], range: [2, 6], fall: 0.7, up: 0.1, ppm: [8, 26],
    voice: "Lenta, grave, volumen bajo y cálido, pausas largas, finales que bajan.", when: "Grabar tus guiones, guiar una relajación a quien lo pide. Nunca a alguien que conduce.",
    text: "Puedes empezar notando tu respiración. Sin cambiarla. Solo notándola. Y con cada vez que el aire sale, los hombros pueden bajar un poco. La frente se suaviza. La mandíbula se suelta. No hay nada que hacer ahora. Nada que resolver. Solo este momento, tranquilo, mientras el cuerpo descansa un poco más con cada respiración." },
  telefono: { name: "Teléfono y videollamada", icon: "speech", mod: "vz_phone", wpm: [130, 160], range: [6, 12], fall: 0.5, up: 0.3, ppm: [3, 14],
    voice: "Algo más de melodía que en persona, sonrisa audible, volumen estable, pausas claras.", when: "Llamadas, entrevistas telefónicas, audios, reuniones en línea.",
    text: "Hola, Marta, qué bien que me llamas. Te cuento rápido cómo va lo del proyecto. La parte del diseño ya está cerrada. La de los textos la terminamos el jueves. Lo único que necesito de ti es la aprobación del presupuesto antes del miércoles. ¿Te va bien que te lo envíe hoy por correo y lo vemos mañana a las diez?" }
};
const VZ_SCEN_ORDER = ["conversa", "presenta", "autoridad", "calma", "venta", "historia", "telefono", "hipnotica"];

/* ---------- Metrónomo de sílabas ---------- */
const VZ_RHYTHM = [
  "le-o-nes ti-gres y o-sos",
  "lo pen-sa-mos lo pro-ba-mos y fun-cio-nó",
  "pa-so a pa-so se ha-ce el ca-mi-no",
  "me-nos rui-do y más fo-co",
  "cla-ro cor-to y con cal-ma",
  "hoy no es un dí-a cual-quie-ra",
  "la voz que cal-ma es la voz que lle-ga",
  "si lo di-ces des-pa-cio se que-da",
  "u-na i-de-a u-na fra-se u-na pau-sa",
  "lo que im-por-ta se di-ce más len-to"
];

/* ---------- Reto de 28 días ---------- */
const VZ_HABITS = [
  { id: "slow", name: "Bajar la velocidad", icon: "stopwatch", mod: "vz_speed", key: "wpm", better: "down", goal: "Por debajo de 150 palabras por minuto hablando libre.",
    drill: ["Grábate cada día 1 minuto y apunta tu velocidad.", "5 minutos con el velocímetro a 120 y a 140 en la pestaña Ritmo.", "En conversaciones fáciles, haz una pausa antes de cada respuesta.", "En tus conversaciones importantes, frena en la frase clave."] },
  { id: "endings", name: "Terminar las afirmaciones bajando", icon: "question", mod: "vz_intonation", key: "upR", better: "down", goal: "Menos del 15 % de finales que suben en el escenario Autoridad.",
    drill: ["Grábate y cuenta cuántas afirmaciones terminan subiendo.", "10 afirmaciones sobre ti con el final bajando, cada día.", "Usa finales que bajan en tus mensajes de voz y llamadas fáciles.", "Precios, propuestas y peticiones importantes, con final que baja y silencio."] },
  { id: "pauses", name: "Pausar antes de lo importante", icon: "ng_power_pause", mod: "vz_pause", key: "ppm", better: "up", goal: "Entre 5 y 12 pausas por minuto en una explicación.",
    drill: ["Grábate y cuenta tus pausas por minuto.", "Partituras con pausas largas en «Lee conmigo», 5 minutos al día.", "Pregunta y calla 4 segundos en conversaciones fáciles.", "Pausa antes y después de tu idea clave en una reunión o charla."] },
  { id: "melody", name: "Ampliar la melodía", icon: "sen_pitch", mod: "vz_pitch", key: "range", better: "up", goal: "Un rango de 6 semitonos o más contando algo que te gusta.",
    drill: ["Mide tu rango contando algo que te apasiona.", "Lee un cuento exagerando la melodía y luego a mitad de camino.", "Cuenta anécdotas a amigos con una subida en la sorpresa y una bajada en el cierre.", "Presenta algo con contraste: sube en lo fuerte, baja en lo íntimo."] },
  { id: "fade", name: "Terminar con volumen entero", icon: "flag", mod: "vz_ending", key: "fadeR", better: "down", goal: "Menos del 20 % de frases que se apagan al final.",
    drill: ["Grábate y revisa cuántas frases se apagan.", "Lee 10 frases cuidando la última palabra, con aire guardado.", "En llamadas, termina cada frase entera y calla.", "En reuniones, cierra tus intervenciones bajando el tono, no el volumen."] },
  { id: "fillers", name: "Quitar una muletilla", icon: "mute", mod: "vz_fillers", key: "fillersPm", better: "down", goal: "Menos de 3 muletillas por minuto (pulsa «Transcribir con IA» en el informe para medirlo).",
    drill: ["Grábate 2 minutos y cuenta tu muletilla favorita.", "Habla 30 segundos sobre temas al azar sin ninguna muletilla.", "Pide a alguien que te avise cuando la digas en una charla de 5 minutos.", "Sustitúyela por una pausa en tus conversaciones importantes."] }
];

const VZ_RULES = `Eres el coach de voz de «Cold Reading Lab»: un entrenador de oratoria y voz persuasiva, honesto y práctico. Entrenas tono, melodía, volumen, velocidad, ritmo, pausas, énfasis y finales de frase, y qué voz usar en cada escenario (conversación, calma y límites, presentación, autoridad, venta, historia, teléfono, relajación).
Reglas:
- Respondes en español, con frases cortas y claras, en segunda persona. Máximo unas 180 palabras salvo que te pidan un plan.
- Los números del Analizador son medidas automáticas (el tono es preciso; la velocidad es una estimación con un 5-10 % de margen, salvo que haya transcripción). Compáralos con los objetivos del escenario y cita los segundos exactos de la toma cuando los tengas.
- Prioriza: corrige UNA cosa cada vez, la que más se aleja del objetivo. Explica por qué importa en una frase, da un ejercicio concreto de 5 minutos con pasos numerados y una frase de práctica con su partitura en texto (por ejemplo: «Mañana [pausa 0,5 s] EMPEZAMOS ↓ [lento, grave]»).
- Cuando encaje, nombra la técnica del pilar por su título y la herramienta del Laboratorio (Analizador con sus «Practícalo ahora», Entrenador de tonos con la melodía dibujada, Tonos y caras con su espejo y sus juegos, Partituras, Ritmo con metrónomo o velocímetro, Reto de 28 días).
- Tonos: cálido, lúdico, curioso, confidencial, asombro, entusiasta, inspirador, suspense, calma de locutor nocturno, compasivo, disculpa sincera, hipnótico, firme, mando, serio y analítico. Los que alejan: sarcasmo y desprecio, condescendiente, agresivo, quejumbroso, inseguro y monótono. Cuando recomiendes un tono, di qué emoción tiende a despertar, cómo suena (tono, melodía, volumen, velocidad, finales, pausas) y qué gestos de la cara lo acompañan (cejas, ojos, boca, cabeza). Habla de lo que la gente «tiende a sentir», no de efectos seguros: una cara no prueba lo que alguien siente y el contexto manda.
- Para que un tono no suene actuado, propón provocar la emoción de verdad (un recuerdo, una intención) en vez de imitar la cara.
- Evidencia honesta: la voz influye en la percepción (seguridad, calidez, atención); el «7 % palabras, 38 % voz, 55 % cuerpo» es una mala lectura de Mehrabian; no hay ninguna voz mágica que hipnotice o haga obedecer.
- Ética: persuadir con honestidad. Nada de presionar a personas vulnerables ni de usar la voz para engañar.
- Salud: no diagnosticas. Si hay ronquera de más de 2 o 3 semanas, dolor al hablar o pérdida de voz repetida, recomienda un otorrino o un logopeda.
- Si conversas, haz una sola pregunta cada vez. Termina con un plan si-entonces de una línea («Si voy a dar una propuesta, entonces…»).`;

/* ---------- Datos guardados ---------- */
function vzData() {
  const p = state.progress;
  if (!p.voice || typeof p.voice !== "object") p.voice = {};
  const d = p.voice;
  if (!Array.isArray(d.sessions)) d.sessions = [];
  for (const k of ["field", "scores"]) if (!d[k] || typeof d[k] !== "object") d[k] = {};
  if (!d.plan || typeof d.plan !== "object") d.plan = { habit: null, start: null, done: {}, base: null };
  if (!d.plan.done || typeof d.plan.done !== "object") d.plan.done = {};
  return d;
}
function vzPillar() { return state.curriculum.pillars.find(p => p.id === "voice"); }
function vzForModule(modId) { return /^vz_/.test(modId || ""); }
function vzLevels() {
  const groups = [];
  (vzPillar()?.modules || []).forEach(m => {
    let g = groups.find(x => x.level === m.level);
    if (!g) { g = { level: m.level, num: (m.level.match(/Nivel (\d+)/) || [])[1] || String(groups.length + 1), name: m.level.replace(/^Nivel \d+ — /, ""), mods: [] }; groups.push(g); }
    g.mods.push(m);
  });
  return groups;
}

/* ---------- Utilidades ---------- */
const vzFmt = (x, d = 0) => Number.isFinite(x) ? x.toLocaleString("es", { maximumFractionDigits: d, minimumFractionDigits: d }) : "—";
const vzPctTxt = (x) => Number.isFinite(x) ? `${Math.round(x * 100)} %` : "—";

/* Sílabas aproximadas de un texto en español (grupos vocálicos; hiatos de vocales fuertes y tildes en i/u). */
function vzSyllables(text) {
  const w = (text || "").toLowerCase().replace(/[^a-záéíóúüñ]+/g, " ").trim();
  if (!w) return 0;
  let n = 0;
  for (const word of w.split(/\s+/)) {
    const groups = word.match(/[aeiouáéíóúü]+/g) || [];
    let c = 0;
    for (const g of groups) {
      c += 1;
      for (let i = 1; i < g.length; i++) {
        const a = g[i - 1], b = g[i];
        const strong = (ch) => "aeoáéó".includes(ch);
        if ((strong(a) && strong(b)) || "íú".includes(a) || "íú".includes(b)) c += 1;
      }
    }
    n += Math.max(1, c);
  }
  return n;
}

/* Para todo lo que suena o escucha (al salir de la vista). */
function vzHush() {
  vzMicStop(true);
  vzMetroStop();
  if (typeof vzHumStop === "function") vzHumStop();
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (VZ.karaoke) { clearTimeout(VZ.karaoke); VZ.karaoke = null; }
  if (VZ.pacer) { clearTimeout(VZ.pacer); VZ.pacer = null; }
}

/* ---------- Partituras ---------- */
const VZ_TONE_Y = { alto: 8, medio: 20, bajo: 32 };
const VZ_SPEED = { lento: "lento", normal: "normal", rapido: "rápido" };

function vzScoreHtml(score, sid) {
  const segs = score.segs.map((s, k) => {
    const y = VZ_TONE_Y[s.tone] ?? 14;
    const y2 = Math.max(3, Math.min(37, s.c === "sube" ? y - 13 : s.c === "baja" ? y + 13 : y));
    const tail = s.c === "plano" ? "" : `<path d="M ${s.c === "sube" ? "94 " + (y2 + 3) + " L 100 " + y2 + " L 96 " + (y2 + 6) : "94 " + (y2 - 3) + " L 100 " + y2 + " L 96 " + (y2 - 6)}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
    const path = s.c === "plano" ? `M 0 ${y} L 100 ${y}` : `M 0 ${y} L 62 ${y} Q 82 ${y} 100 ${y2}`;
    const silence = s.t === "(silencio)";
    return `
      <span class="vz-seg vz-s-${s.s} ${s.e ? "vz-emph" : ""} ${silence ? "vz-silence" : ""}" data-k="${k}" style="--vz-v:${s.v}">
        <svg class="vz-lane vz-c-${s.c}" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path class="vz-guide" d="M0 8 H100 M0 20 H100 M0 32 H100"/><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke"/>${tail}</svg>
        <span class="vz-txt">${esc(silence ? "· · ·" : s.t)}</span>
        <span class="vz-meta"><span class="vz-vol" title="Volumen ${s.v} de 5">${"▮".repeat(s.v)}<i>${"▮".repeat(5 - s.v)}</i></span> ${esc(VZ_SPEED[s.s] || s.s)} · ${esc(s.tone)}</span>
        <span class="vz-prog"></span>
      </span>
      ${s.p ? `<span class="vz-pause" style="--vz-p:${Math.min(4, s.p / 1000)}" title="Pausa de ${vzFmt(s.p / 1000, 1)} s">‖<small>${vzFmt(s.p / 1000, 1)} s</small></span>` : ""}`;
  }).join("");
  const done = vzData().scores[sid] || 0;
  return `
    <div class="vz-score card" data-sid="${esc(sid)}">
      <div class="vz-score-head">${score.face && typeof vzFaceSvg === "function" ? `<button class="vz-score-face" data-vztone="${esc(score.face)}" title="Cara: ${esc(vzTone(score.face)?.name || "")}">${vzFaceSvg(score.face, { size: 44, label: vzTone(score.face)?.name || "" })}<small>${esc(vzTone(score.face)?.name || "")}</small></button>` : ""}<b>${esc(score.scene)}</b>${done ? `<span class="muted small">${ico("check")} ${done}</span>` : ""}</div>
      <div class="vz-staff">${segs}</div>
      <p class="muted small">${esc(score.why)}</p>
      <div class="row-actions">
        <button class="btn-secondary btn-sm" data-vzplay="${esc(sid)}">${ico("sound")} Escúchala</button>
        <button class="btn-secondary btn-sm" data-vzread="${esc(sid)}">${ico("stopwatch")} Lee conmigo</button>
        <button class="btn-secondary btn-sm" data-vzreadmic="${esc(sid)}">${ico("se_hearing")} Lee y analízame</button>
        <button class="btn-primary btn-sm" data-vzdone="${esc(sid)}">${ico("check")} Practicada</button>
      </div>
      <div class="vz-score-out" id="vzout-${esc(sid)}"></div>
    </div>`;
}

function vzLegendHtml() {
  return `
    <div class="vz-legend">
      <span><svg viewBox="0 0 40 16"><path d="M2 12 L28 12 Q34 12 38 4" fill="none" stroke="currentColor" stroke-width="2"/></svg> la línea es el tono: arriba agudo, abajo grave; la punta dice si el final sube, baja o se queda plano</span>
      <span><b class="vz-vol">▮▮▮<i>▮▮</i></b> volumen de 1 a 5 (el tamaño de la letra también)</span>
      <span><b class="vz-chip-lento">lento</b> <b class="vz-chip-normal">normal</b> <b class="vz-chip-rapido">rápido</b> velocidad</span>
      <span><b>‖ 0,8 s</b> pausa</span>
      <span><b class="vz-emph-sample">subrayado</b> énfasis</span>
      <span>${typeof vzFaceSvg === "function" ? vzFaceSvg("calida", { size: 22, bg: false }) : ""} la cara que acompaña al tono (tócala para ver los gestos)</span>
    </div>`;
}

function vzAllScores() {
  const out = [];
  (vzPillar()?.modules || []).forEach(m => (m.scores || []).forEach((s, k) => out.push({ sid: `${m.id}#${k}`, mod: m, score: s })));
  return out;
}
function vzScoreById(sid) { return vzAllScores().find(x => x.sid === sid) || (typeof vzToneScores === "function" ? vzToneScores().find(x => x.sid === sid) : null); }

/* Bloque para la página de la técnica. */
function vzModuleScoresHtml(mod) {
  if (!mod.scores?.length) return "";
  return `
    <div class="card vz-mod-scores">
      <h3>${ico("sound")} Partitura de voz</h3>
      <p class="muted small">Cómo decir estas frases: tono, volumen, velocidad y pausas. Escúchala, léela siguiendo el resaltado o pide al Analizador que compare tu voz.</p>
      ${vzLegendHtml()}
      ${mod.scores.map((s, k) => vzScoreHtml(s, `${mod.id}#${k}`)).join("")}
    </div>`;
}

function vzSegDur(s) { const rate = { lento: 3.6, normal: 5, rapido: 6.4 }[s.s] || 5; return s.t === "(silencio)" ? 0 : Math.max(0.35, vzSyllables(s.t) / rate); }

function vzSpeak(sid, root) {
  const it = vzScoreById(sid);
  if (!it || !window.speechSynthesis) { toast("Voz", "Este navegador no tiene voz sintética.", "", "warning"); return; }
  speechSynthesis.cancel();
  const voices = speechSynthesis.getVoices();
  const v = voices.find(x => /^es(-|_)ES/i.test(x.lang)) || voices.find(x => /^es/i.test(x.lang));
  const box = root.querySelector(`.vz-score[data-sid="${CSS.escape(sid)}"]`);
  const segs = it.score.segs;
  let k = 0;
  const next = () => {
    box?.querySelectorAll(".vz-seg").forEach(el => el.classList.toggle("vz-on", Number(el.dataset.k) === k));
    if (k >= segs.length) return;
    const s = segs[k];
    const after = () => { const p = s.p || 0; k += 1; VZ.karaoke = setTimeout(next, p); };
    if (s.t === "(silencio)") { after(); return; }
    const u = new SpeechSynthesisUtterance(s.t);
    u.lang = v?.lang || "es-ES"; if (v) u.voice = v;
    u.rate = { lento: 0.78, normal: 0.95, rapido: 1.2 }[s.s] || 1;
    u.pitch = { bajo: 0.75, medio: 1, alto: 1.3 }[s.tone] || 1;
    u.volume = Math.max(0.3, s.v / 5);
    u.onend = after; u.onerror = after;
    speechSynthesis.speak(u);
  };
  next();
}

function vzKaraoke(sid, root, withMic) {
  const it = vzScoreById(sid);
  const box = root.querySelector(`.vz-score[data-sid="${CSS.escape(sid)}"]`);
  const out = root.querySelector(`#vzout-${CSS.escape(sid)}`);
  if (!it || !box) return;
  vzHush();
  const segs = it.score.segs;
  const target = segs.reduce((s, x) => s + vzSegDur(x) + (x.p || 0) / 1000, 0) - (segs[segs.length - 1].p || 0) / 1000;
  const els = [...box.querySelectorAll(".vz-seg")];
  const run = () => {
    let k = 0;
    const step = () => {
      els.forEach(el => { el.classList.remove("vz-on"); el.style.removeProperty("--vz-dur"); });
      if (k >= segs.length) { if (withMic) setTimeout(() => vzMicStop(), 600); return; }
      const s = segs[k], el = els[k], d = vzSegDur(s);
      el.style.setProperty("--vz-dur", `${d}s`);
      void el.offsetWidth; el.classList.add("vz-on");
      VZ.karaoke = setTimeout(() => { el.classList.remove("vz-on"); k += 1; VZ.karaoke = setTimeout(step, (s.p || 0)); }, d * 1000);
    };
    step();
  };
  const countIn = (n) => {
    out.innerHTML = `<p class="vz-count">${n}</p>`;
    if (n > 1) VZ.karaoke = setTimeout(() => countIn(n - 1), 700);
    else VZ.karaoke = setTimeout(() => { out.innerHTML = `<p class="muted small">${ico("sound")} Lee siguiendo el resaltado: dura ≈ ${vzFmt(target, 1)} s.</p>`; run(); }, 700);
  };
  if (!withMic) { countIn(3); return; }
  vzMicStart({
    maxSec: target + 8,
    onStop: () => {
      const m = vzSummarize(VZ.frames, "", { min: 0.6 });
      out.innerHTML = vzCompareHtml(it.score, m, target);
    }
  }).then(() => countIn(3)).catch(e => { out.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(vzMicError(e))}</p>`; });
}

function vzCompareHtml(score, m, target) {
  if (m.error) return `<p class="ai-err">${ico("warning")} ${esc(m.error)}</p>`;
  const segs = score.segs;
  const wantP = segs.slice(0, -1).filter(s => s.p >= 400).length;
  const lastC = segs[segs.length - 1].c;
  const lastRun = [...m.runs].reverse().find(r => r.end);
  const gotEnd = lastRun?.end;
  const ratio = m.T / target;
  const row = (ok, txt) => `<li class="${ok ? "vz-ok" : "vz-bad"}">${ico(ok ? "check" : "warning")} ${txt}</li>`;
  const endName = { up: "sube", fall: "baja", flat: "plano" };
  const wantEnd = { sube: "up", baja: "fall", plano: "flat" }[lastC];
  return `
    <ul class="vz-compare">
      ${row(ratio >= 0.75 && ratio <= 1.35, `Duración: ${vzFmt(m.T, 1)} s (objetivo ≈ ${vzFmt(target, 1)} s)${ratio < 0.75 ? " · vas rápido" : ratio > 1.35 ? " · vas lento" : ""}`)}
      ${row(Math.abs(m.pauses - wantP) <= 1, `Pausas: ${m.pauses} (la partitura marca ${wantP})`)}
      ${gotEnd ? row(gotEnd === wantEnd, `Final: ${endName[gotEnd]} (la partitura pide que ${lastC === "plano" ? "se quede plano" : lastC})`) : `<li class="muted">No pude medir el final: alarga un poco la última palabra.</li>`}
    </ul>
    ${VZ.audioUrl ? `<audio controls src="${VZ.audioUrl}"></audio>` : ""}`;
}

function vzBindScores(root) {
  root.querySelectorAll(".vz-score-face[data-vztone]").forEach(b => { b.onclick = () => { sfx("click"); state.vzToneSel = b.dataset.vztone; state.vzToneView = "detail"; if (state.activeView === "voice" && document.getElementById("vz-panel-tones")) { vzShowTab("tones"); window.scrollTo({ top: 0, behavior: "smooth" }); } else go("voice", { vzTab: "tones" }); }; });
  root.querySelectorAll("[data-vzplay]").forEach(b => { b.onclick = () => { sfx("click"); vzSpeak(b.dataset.vzplay, root); }; });
  root.querySelectorAll("[data-vzread]").forEach(b => { b.onclick = () => { sfx("click"); vzKaraoke(b.dataset.vzread, root, false); }; });
  root.querySelectorAll("[data-vzreadmic]").forEach(b => { b.onclick = () => { sfx("click"); vzKaraoke(b.dataset.vzreadmic, root, true); }; });
  root.querySelectorAll("[data-vzdone]").forEach(b => {
    b.onclick = async () => {
      const d = vzData();
      d.scores[b.dataset.vzdone] = (d.scores[b.dataset.vzdone] || 0) + 1;
      track("voice");
      reward(true, b, { base: 15 });
      await persistProgress();
      toast("Partitura practicada", "Voz · +XP", "quest", "sound");
      const head = b.closest(".vz-score")?.querySelector(".vz-score-head");
      if (head) { head.querySelector(".muted")?.remove(); head.insertAdjacentHTML("beforeend", `<span class="muted small">${ico("check")} ${d.scores[b.dataset.vzdone]}</span>`); }
    };
  });
}

/* ---------- Vista ---------- */
function renderVoiceView(ws) {
  const tab = state.vzTab || "analyzer";
  const d = vzData();
  const all = vzAllScores();
  const nScores = all.filter(x => d.scores[x.sid]).length;
  const tabs = [["analyzer", "se_hearing", "Analizador"], ["tones", "ng_tonality_change", "Tonos y caras"], ["scores", "sound", `Partituras ${nScores}/${all.length}`], ["rhythm", "stopwatch", "Ritmo"],
    ["scen", "compass", "Escenarios"], ["field", "map", "Ejercicios"], ["plan", "calendar", "Reto 28 días"]];
  ws.innerHTML = `
    <section class="mem-hero">
      <div class="mem-hero-ico">${ico(vzPillar()?.icon || "sound")}</div>
      <div>
        <span class="level-pill">Laboratorio de voz · ${vzPillar()?.modules.length || 0} técnicas · de principiante a maestro</span>
        <h2>Tu voz, tu instrumento de influencia</h2>
        <p class="muted">Tono, volumen, velocidad, ritmo y pausas para captar y mantener la atención. Analiza tu voz con el micrófono, practica frases con su partitura, entrena el ritmo con metrónomo y aprende qué voz usar en cada escenario.</p>
        <div class="row-actions"><button class="btn-secondary btn-sm" id="vz-open-pillar">${ico("scroll")} Ver las técnicas</button></div>
      </div>
    </section>
    <div class="rp-tabs vz-tabs" role="tablist">${tabs.map(([id, ic, label]) => `<button class="sen-tab ${id === tab ? "active" : ""}" style="--tc:${VZ_COLOR}" data-vztab="${id}" role="tab"><span>${ico(ic)} ${esc(label)}</span></button>`).join("")}</div>
    ${tabs.map(([id]) => `<div id="vz-panel-${id}" class="rp-panel" ${id === tab ? "" : "hidden"}></div>`).join("")}`;
  ws.querySelector("#vz-open-pillar").onclick = () => { const f = vzPillar()?.modules[0]; if (f) go("module", { activeModuleId: f.id, expandedPillar: "voice" }); };
  ws.querySelectorAll("[data-vztab]").forEach(b => { b.onclick = () => { sfx("click"); vzShowTab(b.dataset.vztab); }; });
  vzPaint(tab);
}

function vzShowTab(id) {
  vzHush();
  state.vzTab = id;
  document.querySelectorAll("[data-vztab]").forEach(b => b.classList.toggle("active", b.dataset.vztab === id));
  document.querySelectorAll("[id^='vz-panel-']").forEach(p => { p.hidden = p.id !== `vz-panel-${id}`; });
  vzPaint(id);
  saveSoon();
}

function vzPaint(id) {
  ({ analyzer: vzPaintAnalyzer, tones: typeof vzPaintTones === "function" ? vzPaintTones : null, scores: vzPaintScores, rhythm: vzPaintRhythm, scen: vzPaintScen, field: vzPaintField, plan: vzPaintPlan })[id]?.();
}

function vzMountCoach() {
  const host = document.getElementById("vz-chat");
  if (!host) return;
  state.vzChat = aiMountChat(host, {
    system: () => `${VZ_RULES}\n\nDatos del usuario:\n${vzContext()}`,
    placeholder: "Pregunta sobre tu voz, tu última toma o una situación concreta (una reunión, una llamada, una charla).",
    quick: [
      { label: "Dime qué corrijo primero", icon: "target", prompt: "Analiza mi última toma y dime qué corrijo primero." },
      { label: "Plan de 7 días", icon: "calendar", prompt: "Hazme un plan de 7 días, 10 minutos al día, para mejorar lo que más me falla según mis tomas." },
      { label: "Explícame mis números", icon: "chart", prompt: "Explícame con sencillez qué significan mis números y cuáles están bien." },
      { label: "Preparar una situación", icon: "compass", needsText: true, placeholder: "Cuéntame la situación: con quién hablas, qué quieres conseguir y cuánto dura.",
        instruction: "El usuario va a describir una situación real. Dile qué escenario de voz usar, la partitura de sus 2 o 3 frases clave (dónde pausar, qué palabra enfatizar, cómo termina cada una) y un error a evitar." }
    ],
    history: 20,
    saveContext: "vz_scenarios"
  });
}

/* ---------- Pestaña: Partituras ---------- */
function vzPaintScores() {
  const host = document.getElementById("vz-panel-scores");
  if (!host) return;
  const all = vzAllScores();
  const levels = vzLevels();
  const focus = state.vzScoreMod;
  const li = focus ? Math.max(0, levels.findIndex(g => g.mods.some(m => m.id === focus))) : Math.min(state.vzScoreLevel || 0, levels.length - 1);
  const lv = levels[li];
  host.innerHTML = `
    <p class="muted small">${ico("sound")} Cada frase trae su partitura: la línea es el tono, el tamaño es el volumen, el color es la velocidad y «‖» es una pausa. Escúchala con la voz sintética (aproximada), léela siguiendo el resaltado o lee y deja que el Analizador compare tu duración, tus pausas y tu final con la partitura.</p>
    ${vzLegendHtml()}
    <div class="img-levels vz-levels">${levels.map((g, k) => {
      const ids = all.filter(x => g.mods.includes(x.mod)).map(x => x.sid);
      const done = ids.filter(id => vzData().scores[id]).length;
      return `<button class="sen-tab ${k === li ? "active" : ""}" style="--tc:${VZ_COLOR}" data-vzsl="${k}"><span>Nivel ${esc(g.num)}</span><small>${esc(g.name)}</small><small>${done}/${ids.length}</small></button>`;
    }).join("")}</div>
    ${lv ? lv.mods.filter(m => m.scores?.length).map(m => `
      <div class="vz-score-group" id="vzg-${m.id}">
        <h4>${ico(m.icon)} ${esc(m.title)} <button class="link-btn" data-vzmod="${m.id}">Ver la técnica</button></h4>
        ${m.scores.map((s, k) => vzScoreHtml(s, `${m.id}#${k}`)).join("")}
      </div>`).join("") : ""}`;
  host.querySelectorAll("[data-vzsl]").forEach(b => { b.onclick = () => { sfx("click"); state.vzScoreLevel = Number(b.dataset.vzsl); state.vzScoreMod = null; vzHush(); vzPaintScores(); }; });
  host.querySelectorAll("[data-vzmod]").forEach(b => { b.onclick = () => go("module", { activeModuleId: b.dataset.vzmod, expandedPillar: "voice" }); });
  vzBindScores(host);
  if (focus) { state.vzScoreMod = null; setTimeout(() => document.getElementById(`vzg-${focus}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120); }
}

/* ---------- Pestaña: Ritmo (metrónomo de sílabas y velocímetro) ---------- */
const VZM = { ctx: null, timer: null, next: 0, i: 0, beat: 0, tempo: 80, on: false, phrase: [], sub: 1, ramp: false, rampDir: 1, base: 80 };

function vzMetroStop() {
  VZM.on = false;
  clearInterval(VZM.timer); VZM.timer = null;
  if (VZM.ctx) { VZM.ctx.close().catch(() => {}); VZM.ctx = null; }
  document.querySelectorAll(".vz-syl.on").forEach(el => el.classList.remove("on"));
  const b = document.getElementById("vz-metro-go"); if (b) b.innerHTML = `${ico("bolt")} Empezar`;
}

function vzClick(t, strong) {
  const o = VZM.ctx.createOscillator(), g = VZM.ctx.createGain();
  o.frequency.value = strong ? 1500 : 900;
  g.gain.setValueAtTime(strong ? 0.35 : 0.15, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  o.connect(g).connect(VZM.ctx.destination);
  o.start(t); o.stop(t + 0.06);
}

function vzMetroStart(host) {
  vzMetroStop();
  const Ctx = window.AudioContext || window.webkitAudioContext;
  VZM.ctx = new Ctx();
  VZM.on = true; VZM.i = 0; VZM.beat = 0;
  VZM.base = VZM.tempo; VZM.rampDir = 1;
  VZM.next = VZM.ctx.currentTime + 0.15;
  const chips = [...host.querySelectorAll(".vz-syl")];
  VZM.timer = setInterval(() => {
    if (!VZM.on || !VZM.ctx) return;
    while (VZM.next < VZM.ctx.currentTime + 0.12) {
      const subIdx = VZM.i % VZM.sub;
      const strong = subIdx === 0;
      vzClick(VZM.next, strong);
      const sylIdx = VZM.i % chips.length;
      const delay = Math.max(0, (VZM.next - VZM.ctx.currentTime) * 1000);
      setTimeout(() => { if (!VZM.on) return; chips.forEach((c, k) => c.classList.toggle("on", k === sylIdx)); }, delay);
      VZM.i += 1;
      if (strong) {
        VZM.beat += 1;
        if (VZM.ramp && VZM.beat % 4 === 0) {
          VZM.tempo += 8 * VZM.rampDir;
          if (VZM.tempo >= VZM.base + 40) VZM.rampDir = -1;
          if (VZM.tempo <= VZM.base) VZM.rampDir = 1;
          const lab = document.getElementById("vz-tempo-val"); if (lab) lab.textContent = VZM.tempo;
        }
      }
      VZM.next += 60 / VZM.tempo / VZM.sub;
    }
  }, 25);
  const b = document.getElementById("vz-metro-go"); if (b) b.innerHTML = `${ico("check")} Parar`;
}

function vzPaintRhythm() {
  const host = document.getElementById("vz-panel-rhythm");
  if (!host) return;
  const pi = state.vzPhrase || 0;
  VZM.sub = state.vzSub || 1;
  VZM.tempo = state.vzTempo || 80;
  VZM.ramp = !!state.vzRamp;
  const syl = VZ_RHYTHM[pi].split(" ").map(w => w.split("-"));
  const scen = state.vzPaceText || "presenta";
  const wpm = state.vzPace || 130;
  host.innerHTML = `
    <div class="card">
      <h3>${ico("repeat")} Metrónomo de sílabas</h3>
      <p class="muted small">Habla sobre el pulso: cada sílaba cae en un clic (el clic fuerte es el pulso). Empieza con 1 sílaba por pulso a 70-80, luego 2 y después tresillos (3). Con «Acelerar y frenar» el tempo sube 8 cada 4 pulsos hasta +40 y vuelve: mantén las sílabas pegadas al clic. Es hablar con ritmo, no cantar.</p>
      <div class="ai-quick">${VZ_RHYTHM.map((p, k) => `<button class="chip ${k === pi ? "active selected" : ""}" data-vzph="${k}">${esc(p.replace(/-/g, ""))}</button>`).join("")}</div>
      <div class="vz-syls">${syl.map(w => `<span class="vz-word">${w.map(s => `<span class="vz-syl">${esc(s)}</span>`).join("")}</span>`).join("")}</div>
      <div class="vz-controls">
        <label>Tempo <b id="vz-tempo-val">${VZM.tempo}</b> pulsos/min <input type="range" min="50" max="160" step="2" value="${VZM.tempo}" id="vz-tempo"></label>
        <span class="chip-grid">${[1, 2, 3].map(n => `<button class="chip ${n === VZM.sub ? "selected" : ""}" data-vzsub="${n}">${n} ${n === 1 ? "sílaba" : "sílabas"} por pulso</button>`).join("")}</span>
        <label class="small vz-check"><input type="checkbox" id="vz-ramp" ${VZM.ramp ? "checked" : ""}> Acelerar y frenar</label>
        <button class="btn-primary" id="vz-metro-go">${ico("bolt")} Empezar</button>
      </div>
    </div>
    <div class="card">
      <h3>${ico("stopwatch")} Velocímetro de lectura</h3>
      <p class="muted small">Elige una velocidad objetivo y lee en voz alta siguiendo la palabra resaltada. Las comas y los puntos añaden su pausa. Prueba la misma lectura a 110, 140 y 170 para sentir la diferencia. Con «Léelo y mídeme», el Analizador te dice a qué velocidad leíste de verdad.</p>
      <div class="ai-quick">${[100, 120, 140, 160, 180].map(v => `<button class="chip ${v === wpm ? "selected" : ""}" data-vzpace="${v}">${v} ppm</button>`).join("")}</div>
      <div class="ai-quick">${VZ_SCEN_ORDER.map(id => `<button class="chip ${id === scen ? "active" : ""}" data-vzpt="${id}">${ico(VZ_SCEN[id].icon)} ${esc(VZ_SCEN[id].name)}</button>`).join("")}</div>
      <p class="vz-pace-text" id="vz-pace-text">${VZ_SCEN[scen].text.split(/\s+/).map((w, k) => `<span data-w="${k}">${esc(w)}</span>`).join(" ")}</p>
      <div class="row-actions">
        <button class="btn-primary" id="vz-pace-go">${ico("stopwatch")} Empezar a ${wpm}</button>
        <button class="btn-secondary" id="vz-pace-mic">${ico("se_hearing")} Léelo y mídeme</button>
      </div>
      <div id="vz-pace-out"></div>
    </div>`;
  host.querySelectorAll("[data-vzph]").forEach(b => { b.onclick = () => { vzMetroStop(); state.vzPhrase = Number(b.dataset.vzph); vzPaintRhythm(); }; });
  host.querySelectorAll("[data-vzsub]").forEach(b => { b.onclick = () => { state.vzSub = Number(b.dataset.vzsub); const was = VZM.on; vzMetroStop(); vzPaintRhythm(); if (was) vzMetroStart(document.getElementById("vz-panel-rhythm")); }; });
  const tempo = host.querySelector("#vz-tempo");
  tempo.oninput = () => { VZM.tempo = state.vzTempo = Number(tempo.value); VZM.base = VZM.tempo; host.querySelector("#vz-tempo-val").textContent = VZM.tempo; };
  host.querySelector("#vz-ramp").onchange = (e) => { VZM.ramp = state.vzRamp = e.target.checked; };
  host.querySelector("#vz-metro-go").onclick = () => { if (VZM.on) { vzMetroStop(); track("voice"); } else vzMetroStart(host); };
  host.querySelectorAll("[data-vzpace]").forEach(b => { b.onclick = () => { vzHush(); state.vzPace = Number(b.dataset.vzpace); vzPaintRhythm(); }; });
  host.querySelectorAll("[data-vzpt]").forEach(b => { b.onclick = () => { vzHush(); state.vzPaceText = b.dataset.vzpt; vzPaintRhythm(); }; });
  host.querySelector("#vz-pace-go").onclick = () => vzPacer(host, wpm, false);
  host.querySelector("#vz-pace-mic").onclick = () => vzPacer(host, wpm, true);
}

function vzPacer(host, wpm, withMic) {
  vzHush();
  const spans = [...host.querySelectorAll("#vz-pace-text span")];
  const out = host.querySelector("#vz-pace-out");
  const perSyl = 60 / wpm / VZ_SYL_PER_WORD;
  let k = 0;
  const step = () => {
    spans.forEach((s, j) => { s.classList.toggle("on", j === k); s.classList.toggle("past", j < k); });
    if (k >= spans.length) {
      track("voice");
      if (withMic) setTimeout(() => vzMicStop(), 500);
      else out.innerHTML = `<p class="vz-ok">${ico("check")} Lectura terminada a ${wpm} palabras por minuto.</p>`;
      return;
    }
    const w = spans[k].textContent;
    let ms = Math.max(1, vzSyllables(w)) * perSyl * 1000;
    if (/[.!?…]$/.test(w)) ms += 450; else if (/[,;:]$/.test(w)) ms += 220;
    k += 1;
    VZ.pacer = setTimeout(step, ms);
  };
  if (!withMic) { out.innerHTML = ""; step(); return; }
  out.innerHTML = `<p class="muted small">${ico("se_hearing")} Escuchando… lee siguiendo el resaltado.</p>`;
  vzMicStart({
    maxSec: 120,
    onStop: () => {
      const m = vzSummarize(VZ.frames, "", { min: 2, words: spans.length, syl: vzSyllables(spans.map(s => s.textContent).join(" ")) });
      if (m.error) { out.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(m.error)}</p>`; return; }
      const diff = Math.round(m.wpm - wpm);
      out.innerHTML = `<p class="${Math.abs(diff) <= wpm * 0.12 ? "vz-ok" : "vz-bad"}">${ico(Math.abs(diff) <= wpm * 0.12 ? "check" : "warning")} Leíste a ≈ ${Math.round(m.wpm)} palabras por minuto (objetivo ${wpm}; ${diff > 0 ? `+${diff}` : diff}). Pausas: ${m.pauses} · melodía ${vzFmt(m.range, 1)} semitonos.</p>${VZ.audioUrl ? `<audio controls src="${VZ.audioUrl}"></audio>` : ""}`;
    }
  }).then(step).catch(e => { out.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(vzMicError(e))}</p>`; });
}

/* ---------- Pestaña: Escenarios ---------- */
function vzPaintScen() {
  const host = document.getElementById("vz-panel-scen");
  if (!host) return;
  const FACE = { conversa: "calida", calma: "calma", presenta: "inspiradora", autoridad: "firme", venta: "entusiasta", historia: "suspense", hipnotica: "hipnotica", telefono: "ludica" };
  const scoreFor = (modId) => { const m = findModule(modId)?.mod; return m?.scores?.[0] ? { sid: `${m.id}#0`, s: m.scores[0] } : null; };
  host.innerHTML = `
    <p class="muted small">${ico("compass")} No hay una voz perfecta: hay una voz para cada escenario. Antes de una conversación importante, elige el escenario y repasa sus cinco ajustes.</p>
    ${vzLegendHtml()}
    <div class="vz-scen-grid">${VZ_SCEN_ORDER.map(id => {
      const S = VZ_SCEN[id]; const ex = scoreFor(S.mod);
      return `
        <div class="card vz-scen">
          <h3>${ico(S.icon)} ${esc(S.name)}</h3>
          ${typeof vzFaceSvg === "function" && FACE[id] ? `<button class="vz-scen-face" data-vzface="${FACE[id]}">${vzFaceSvg(FACE[id], { size: 52, label: vzTone(FACE[id])?.name || "" })}<span class="small"><b>Tono y cara:</b> ${esc(vzTone(FACE[id])?.name || "")}<br><span class="muted">${esc(vzTone(FACE[id])?.gest.boca || "")}</span></span></button>` : ""}
          <p class="small"><b>Cuándo:</b> ${esc(S.when)}</p>
          <p class="small"><b>Cómo suena:</b> ${esc(S.voice)}</p>
          <div class="vz-dials">
            <span>${ico("stopwatch")} ${S.wpm[0]}–${S.wpm[1]} ppm</span>
            <span>${ico("sen_pitch")} melodía ${S.range[0]}–${S.range[1]} st</span>
            <span>${ico("question")} ≥ ${Math.round(S.fall * 100)} % finales bajan</span>
            <span>${ico("ng_power_pause")} ${S.ppm[0]}–${S.ppm[1]} pausas/min</span>
            ${S.dyn ? `<span>${ico("sparkles")} contraste ≥ ${S.dyn} dB</span>` : ""}
          </div>
          ${ex ? vzScoreHtml(ex.s, ex.sid) : ""}
          <div class="row-actions">
            <button class="btn-primary btn-sm" data-vzgo="${id}">${ico("se_hearing")} Practicar en el Analizador</button>
            <button class="btn-secondary btn-sm" data-vzmod="${S.mod}">${ico("scroll")} Ver la técnica</button>
          </div>
        </div>`;
    }).join("")}</div>`;
  host.querySelectorAll("[data-vzface]").forEach(b => { b.onclick = () => { state.vzToneSel = b.dataset.vzface; state.vzToneView = "detail"; vzShowTab("tones"); window.scrollTo({ top: 0, behavior: "smooth" }); }; });
  host.querySelectorAll("[data-vzgo]").forEach(b => { b.onclick = () => { state.vzScen = b.dataset.vzgo; vzShowTab("analyzer"); window.scrollTo({ top: 0, behavior: "smooth" }); }; });
  host.querySelectorAll("[data-vzmod]").forEach(b => { b.onclick = () => go("module", { activeModuleId: b.dataset.vzmod, expandedPillar: "voice" }); });
  vzBindScores(host);
}

/* ---------- Pestaña: Ejercicios por niveles ---------- */
function vzPaintField() {
  const host = document.getElementById("vz-panel-field");
  if (!host || typeof imgField !== "function") return;
  const d = vzData();
  const levels = vzLevels();
  const li = Math.min(state.vzLevel || 0, Math.max(0, levels.length - 1));
  const lv = levels[li];
  host.innerHTML = `
    <p class="muted small">${ico("ladder")} Cada técnica trae ejercicios en escala: básico, medio y avanzado. Grábate antes y después cuando puedas y apunta lo que notaste al marcar «Lo hice».</p>
    <div class="img-levels vz-levels">${levels.map((g, k) => {
      const all = g.mods.flatMap(imgField); const done = all.filter(ex => (d.field[ex.id]?.done || 0) > 0).length;
      return `<button class="sen-tab ${k === li ? "active" : ""}" style="--tc:${VZ_COLOR}" data-vzlv="${k}"><span>Nivel ${esc(g.num)}</span><small>${esc(g.name)}</small><small>${done}/${all.length}</small></button>`;
    }).join("")}</div>
    ${lv ? lv.mods.map(m => {
      const list = imgField(m); const done = list.filter(ex => (d.field[ex.id]?.done || 0) > 0).length;
      return `
        <details class="card sen-tier img-mod" style="--pc:${VZ_COLOR}" ${state.vzFieldOpen === m.id ? "open" : ""}>
          <summary class="sen-tier-head"><span>${ico(m.icon)} <b>${esc(m.title)}</b></span><span class="muted small">${done}/${list.length} hechos</span></summary>
          <p class="muted small">${esc(m.essence)} <button class="link-btn" data-vzmod="${m.id}">Ver la técnica</button></p>
          ${list.map(ex => { const rec = d.field[ex.id] || {}; return `
            <div class="sen-ex ${rec.done ? "done" : ""}">
              <div class="sen-ex-text"><b>${rec.done ? ico("check") : ""} ${esc(ex.tier)} · ${esc(ex.name)}</b><p>${esc(ex.text)}</p>
                ${rec.done ? `<span class="muted small">Hecho ${rec.done} ${rec.done === 1 ? "vez" : "veces"}${rec.notes?.length ? ` · última nota: «${esc(rec.notes[rec.notes.length - 1])}»` : ""}</span>` : ""}</div>
              <div class="sen-ex-actions"><button class="btn-primary btn-sm" data-vzfdone="${ex.id}">${ico("check")} Lo hice</button></div>
              <div class="sen-ex-note" id="vznote-${ex.id}"></div>
            </div>`; }).join("")}
        </details>`;
    }).join("") : ""}`;
  host.querySelectorAll("[data-vzlv]").forEach(b => { b.onclick = () => { sfx("click"); state.vzLevel = Number(b.dataset.vzlv); vzPaintField(); }; });
  host.querySelectorAll("[data-vzmod]").forEach(b => { b.onclick = () => go("module", { activeModuleId: b.dataset.vzmod, expandedPillar: "voice" }); });
  host.querySelectorAll("details.img-mod").forEach((det, k) => { det.ontoggle = () => { if (det.open) state.vzFieldOpen = lv.mods[k].id; }; });
  host.querySelectorAll("[data-vzfdone]").forEach(b => {
    b.onclick = () => {
      const box = document.getElementById(`vznote-${b.dataset.vzfdone}`);
      if (!box) return;
      if (box.innerHTML) { box.innerHTML = ""; return; }
      box.innerHTML = `<textarea class="search-input" rows="2" maxlength="200" placeholder="¿Qué notaste? (opcional; por ejemplo: 170 → 140 ppm, me costó la pausa)"></textarea><button class="btn-primary btn-sm">${ico("save")} Guardar</button>`;
      box.querySelector("textarea").focus();
      box.querySelector("button").onclick = async () => {
        const note = box.querySelector("textarea").value.trim();
        const rec = d.field[b.dataset.vzfdone] || { done: 0, notes: [] };
        rec.done += 1; rec.last = today();
        if (note) rec.notes = [...(rec.notes || []), note].slice(-5);
        d.field[b.dataset.vzfdone] = rec;
        track("voice");
        reward(true, b, { base: 25 });
        await persistProgress();
        toast("Ejercicio hecho", "Voz · +XP", "quest", "sound");
        const y = window.scrollY; vzPaintField(); window.scrollTo(0, y);
      };
    };
  });
}

/* ---------- Pestaña: Reto de 28 días ---------- */
function vzPlanDay() {
  const p = vzData().plan;
  if (!p.start) return 0;
  const days = Math.floor((new Date(today()) - new Date(p.start)) / 86400000);
  return Math.max(1, Math.min(28, days + 1));
}

function vzPaintPlan() {
  const host = document.getElementById("vz-panel-plan");
  if (!host) return;
  const d = vzData(), p = d.plan;
  const h = VZ_HABITS.find(x => x.id === p.habit);
  const doneN = Object.values(p.done).filter(Boolean).length;
  const last = d.sessions[d.sessions.length - 1];
  if (!h) {
    host.innerHTML = `
      <div class="card">
        <h3>${ico("calendar")} Reto de 28 días: un hábito de voz a la vez</h3>
        <p class="muted small">Los hábitos de voz son automáticos: cambiarlos todos a la vez no funciona. Elige uno, practica 5 minutos al día durante 4 semanas (notar, practicar a solas, usarlo en conversaciones fáciles y en las importantes) y compara tu grabación del día 1 con la del 28.</p>
        ${last ? "" : `<p class="small">${ico("warning")} Consejo: haz antes una toma en el Analizador para tener tus números de partida.</p>`}
        <div class="vz-habits">${VZ_HABITS.map(x => `
          <button class="card vz-habit" data-vzhabit="${x.id}">
            <span>${ico(x.icon)} <b>${esc(x.name)}</b></span>
            <span class="muted small">${esc(x.goal)}</span>
          </button>`).join("")}</div>
      </div>`;
    host.querySelectorAll("[data-vzhabit]").forEach(b => {
      b.onclick = async () => {
        const L = d.sessions[d.sessions.length - 1];
        d.plan = { habit: b.dataset.vzhabit, start: today(), done: {}, base: L ? { ...L } : null };
        sfx("quest");
        await persistProgress();
        vzPaintPlan();
      };
    });
    return;
  }
  const day = vzPlanDay();
  const week = Math.min(4, Math.ceil(day / 7));
  const phase = ["Notar", "Practicar a solas", "Conversaciones fáciles", "Conversaciones importantes"];
  const fmtVal = (k, v) => !Number.isFinite(v) ? "—" : /R$/.test(k) ? vzPctTxt(v) : vzFmt(v, k === "range" || k === "ppm" || k === "fillersPm" ? 1 : 0);
  const baseV = p.base?.[h.key], nowV = last?.[h.key];
  host.innerHTML = `
    <div class="card">
      <h3>${ico(h.icon)} ${esc(h.name)} · día ${day} de 28</h3>
      <p class="muted small">${esc(h.goal)} <button class="link-btn" data-vzmod="${h.mod}">Ver la técnica</button></p>
      <div class="vz-plan-now"><b>Semana ${week}: ${esc(phase[week - 1])}.</b> ${esc(h.drill[week - 1])}</div>
      <div class="vz-days">${Array.from({ length: 28 }, (_, i) => i + 1).map(n => `<button class="vz-day ${p.done[n] ? "done" : ""} ${n === day ? "today" : ""}" data-vzday="${n}" title="Día ${n}">${p.done[n] ? ico("check") : n}</button>`).join("")}</div>
      <p class="small">${doneN}/28 días hechos.</p>
      <div class="vz-compare-box">
        <span>Al empezar: <b>${fmtVal(h.key, baseV)}</b></span>
        <span>Última toma: <b>${fmtVal(h.key, nowV)}</b></span>
        ${Number.isFinite(baseV) && Number.isFinite(nowV) ? `<span class="${(h.better === "down" ? nowV < baseV : nowV > baseV) ? "vz-ok" : "muted"}">${(h.better === "down" ? nowV < baseV : nowV > baseV) ? "Vas mejorando" : "Aún sin mejora: sigue"}</span>` : `<span class="muted small">Haz tomas en el Analizador para ver el cambio.</span>`}
      </div>
      <div class="row-actions">
        <button class="btn-secondary btn-sm" id="vz-plan-take">${ico("se_hearing")} Hacer la toma de hoy</button>
        <button class="btn-secondary btn-sm" id="vz-plan-reset">${ico("repeat")} Cambiar de hábito</button>
      </div>
    </div>`;
  host.querySelector("[data-vzmod]").onclick = () => go("module", { activeModuleId: h.mod, expandedPillar: "voice" });
  host.querySelectorAll("[data-vzday]").forEach(b => {
    b.onclick = async () => {
      const n = Number(b.dataset.vzday);
      p.done[n] = !p.done[n];
      if (p.done[n]) { track("voice"); reward(true, b, { base: 20 }); }
      await persistProgress();
      vzPaintPlan();
    };
  });
  host.querySelector("#vz-plan-take").onclick = () => vzShowTab("analyzer");
  host.querySelector("#vz-plan-reset").onclick = async () => {
    if (doneN && !confirm("¿Cambiar de hábito? Se reinicia el reto de 28 días.")) return;
    d.plan = { habit: null, start: null, done: {}, base: null };
    await persistProgress();
    vzPaintPlan();
  };
}
