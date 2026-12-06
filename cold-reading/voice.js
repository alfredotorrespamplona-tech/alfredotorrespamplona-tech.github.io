/* Laboratorio de voz (Pilar XVIII: Voz persuasiva).
   Analizador de micrófono (velocidad, tono, melodía, finales, pausas, volumen) con informe y coach de IA,
   partituras de frases (dónde subir o bajar volumen, tono y velocidad, y dónde pausar), metrónomo de sílabas,
   velocímetro de lectura, mapa de escenarios, ejercicios por niveles y reto de 28 días.
   El audio se analiza en este dispositivo y no se guarda ni se envía: solo se guardan los números en
   progress.voice. Si pides consejo a la IA, se envían a Groq esos números (y la transcripción si la activaste). */

const VZ_COLOR = "#ff7a59";
const VZ_SYL_PER_WORD = 2.0; // media aproximada de sílabas por palabra en español hablado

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
  { id: "fillers", name: "Quitar una muletilla", icon: "mute", mod: "vz_fillers", key: "fillersPm", better: "down", goal: "Menos de 3 muletillas por minuto (activa la transcripción para medirlo).",
    drill: ["Grábate 2 minutos y cuenta tu muletilla favorita.", "Habla 30 segundos sobre temas al azar sin ninguna muletilla.", "Pide a alguien que te avise cuando la digas en una charla de 5 minutos.", "Sustitúyela por una pausa en tus conversaciones importantes."] }
];

const VZ_RULES = `Eres el coach de voz de «Cold Reading Lab»: un entrenador de oratoria y voz persuasiva, honesto y práctico. Entrenas tono, melodía, volumen, velocidad, ritmo, pausas, énfasis y finales de frase, y qué voz usar en cada escenario (conversación, calma y límites, presentación, autoridad, venta, historia, teléfono, relajación).
Reglas:
- Respondes en español, con frases cortas y claras, en segunda persona. Máximo unas 180 palabras salvo que te pidan un plan.
- Los números del Analizador son estimaciones automáticas (velocidad por sílabas detectadas, tono por autocorrelación). Úsalos para orientar, sin presentarlos como medidas exactas, y compáralos con los objetivos del escenario.
- Prioriza: corrige UNA cosa cada vez, la que más se aleja del objetivo. Explica por qué importa en una frase, da un ejercicio concreto de 5 minutos con pasos numerados y una frase de práctica con su partitura en texto (por ejemplo: «Mañana [pausa 0,5 s] EMPEZAMOS ↓ [lento, grave]»).
- Cuando encaje, nombra la técnica del pilar por su título y la herramienta del Laboratorio (Analizador, Tonos y caras con su espejo y sus juegos, Partituras, Ritmo con metrónomo o velocímetro, Reto de 28 días).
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
const vzPct = (arr, p) => { if (!arr.length) return 0; const s = [...arr].sort((a, b) => a - b); const i = Math.min(s.length - 1, Math.max(0, Math.round((p / 100) * (s.length - 1)))); return s[i]; };
const vzMean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const vzSd = (a) => { if (a.length < 2) return 0; const m = vzMean(a); return Math.sqrt(vzMean(a.map(x => (x - m) ** 2))); };
const vzSt = (hz) => 12 * Math.log2(hz / 100);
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

/* ---------- Motor de análisis ---------- */
function vzDecimate(x, sr) {
  const k = Math.max(1, Math.round(sr / 16000));
  if (k === 1) return { y: x, sr };
  const n = Math.floor(x.length / k), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j++) s += x[i * k + j]; y[i] = s / k; }
  return { y, sr: sr / k };
}

function vzPitch(y, sr) {
  const n = y.length;
  let mean = 0; for (let i = 0; i < n; i++) mean += y[i]; mean /= n;
  const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = y[i] - mean;
  const sq = new Float64Array(n + 1); for (let i = 0; i < n; i++) sq[i + 1] = sq[i] + x[i] * x[i];
  if (sq[n] < 1e-7) return 0;
  const minL = Math.max(2, Math.floor(sr / 420)), maxL = Math.min(Math.floor(n / 2), Math.ceil(sr / 65));
  const nr = new Float32Array(maxL + 2);
  let best = 0;
  for (let L = minL; L <= maxL; L++) {
    let r = 0; for (let i = 0; i < n - L; i++) r += x[i] * x[i + L];
    const e = Math.sqrt(sq[n - L] * (sq[n] - sq[L]));
    nr[L] = e > 0 ? r / e : 0;
    if (nr[L] > best) best = nr[L];
  }
  if (best < 0.6) return 0;
  let bestL = 0;
  for (let L = minL + 1; L < maxL; L++) if (nr[L] >= best * 0.9 && nr[L] >= nr[L - 1] && nr[L] >= nr[L + 1]) { bestL = L; break; }
  if (!bestL) return 0;
  const a = nr[bestL - 1], b = nr[bestL], c = nr[bestL + 1], d = a - 2 * b + c;
  const shift = d ? Math.max(-0.5, Math.min(0.5, 0.5 * (a - c) / d)) : 0;
  const hz = sr / (bestL + shift);
  return hz >= 65 && hz <= 420 ? hz : 0;
}

/* Rasgos de un fragmento de ~40 ms: volumen (dBFS) y tono (Hz, 0 si no hay voz sonora). */
function vzFeat(buf, sr, t) {
  let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  const db = 20 * Math.log10(Math.sqrt(s / buf.length) + 1e-10);
  let hz = 0;
  if (db > -62) { const { y, sr: sr2 } = vzDecimate(buf, sr); hz = vzPitch(y, sr2); }
  return { t, db, hz };
}

/* Analiza un audio completo (archivo o prueba) con los mismos pasos que el micrófono. */
function vzAnalyzeBuffer(data, sr) {
  const win = Math.round(0.043 * sr), hop = Math.round(0.02 * sr), frames = [];
  for (let end = win; end <= data.length; end += hop) frames.push(vzFeat(data.subarray(end - win, end), sr, end / sr));
  return frames;
}

function vzSummarize(frames, transcript = "") {
  if (!frames || frames.length < 40) return { error: "La toma es demasiado corta. Habla al menos 10 segundos." };
  const dts = []; for (let i = 1; i < frames.length; i++) dts.push(frames[i].t - frames[i - 1].t);
  const dt = Math.min(0.05, Math.max(0.01, vzPct(dts, 50)));
  const dbs = frames.map(f => f.db);
  const floor = vzPct(dbs, 10), peak = vzPct(dbs, 97);
  if (peak - floor < 10) return { error: "No detecto voz clara. Acércate al micrófono, habla un poco más alto o busca un sitio más silencioso." };
  const thr = floor + Math.max(8, 0.3 * (peak - floor));
  const sp = frames.map(f => f.db > thr);
  // Rellena huecos cortos (consonantes, < 0,25 s) y quita ruidos sueltos (< 0,08 s).
  const runsOf = (val) => { const out = []; let i = 0; while (i < sp.length) { if (sp[i] === val) { let j = i; while (j + 1 < sp.length && sp[j + 1] === val) j++; out.push([i, j]); i = j + 1; } else i++; } return out; };
  for (const [a, b] of runsOf(false)) if (a > 0 && b < sp.length - 1 && frames[b].t - frames[a].t + dt < 0.25) for (let k = a; k <= b; k++) sp[k] = true;
  for (const [a, b] of runsOf(true)) if (frames[b].t - frames[a].t + dt < 0.08) for (let k = a; k <= b; k++) sp[k] = false;
  const runs = runsOf(true).map(([a, b]) => ({ a, b, t0: frames[a].t - dt / 2, t1: frames[b].t + dt / 2 }));
  if (!runs.length) return { error: "No detecto voz clara." };
  runs.forEach(r => { r.dur = r.t1 - r.t0; });
  const T = runs[runs.length - 1].t1 - runs[0].t0;
  const speak = runs.reduce((s, r) => s + r.dur, 0);
  if (speak < 3) return { error: "Hay muy poca voz en la toma. Habla al menos 10 segundos seguidos." };
  const pauses = []; for (let i = 1; i < runs.length; i++) pauses.push(runs[i].t0 - runs[i - 1].t1);

  // Sílabas: picos de energía en tramos de voz, separados al menos 0,1 s y con 2 dB de relieve.
  const env = dbs.map((_, i) => (dbs[Math.max(0, i - 1)] + dbs[i] + dbs[Math.min(dbs.length - 1, i + 1)]) / 3);
  const voicedNear = (i) => { for (let k = Math.max(0, i - 2); k <= Math.min(frames.length - 1, i + 2); k++) if (frames[k].hz > 0) return true; return false; };
  let syl = 0;
  runs.forEach(r => {
    r.syl = 0;
    let lastT = -1, valley = env[r.a];
    for (let i = r.a; i <= r.b; i++) {
      valley = Math.min(valley, env[i]);
      const lo = Math.max(r.a, i - 2), hi = Math.min(r.b, i + 2);
      let isMax = true; for (let k = lo; k <= hi; k++) if (env[k] > env[i]) { isMax = false; break; }
      if (isMax && env[i] > thr && env[i] - valley >= 2 && voicedNear(i) && (lastT < 0 || frames[i].t - lastT >= 0.1)) {
        r.syl += 1; lastT = frames[i].t; valley = env[i];
      }
    }
    syl += r.syl;
  });
  const sylRate = syl / T, artic = syl / speak;
  const wpm = sylRate * 60 / VZ_SYL_PER_WORD;

  // Tono y melodía (semitonos sobre 100 Hz, sin saltos de octava).
  const voiced = [];
  runs.forEach(r => { for (let i = r.a; i <= r.b; i++) if (frames[i].hz > 0) voiced.push(vzSt(frames[i].hz)); });
  const med = vzPct(voiced, 50);
  const vClean = voiced.filter(s => Math.abs(s - med) <= 12);
  const range = vClean.length > 20 ? vzPct(vClean, 90) - vzPct(vClean, 10) : NaN;
  const hz = vClean.length ? 100 * 2 ** (vzPct(vClean, 50) / 12) : NaN;

  // Finales de frase: pendiente del tono en los últimos 0,45 s de cada tramo.
  const ends = { n: 0, up: 0, fall: 0, flat: 0 };
  let fadeN = 0, fadeBase = 0;
  runs.forEach(r => {
    r.end = null;
    if (r.dur >= 0.5) {
      const pts = [];
      for (let i = r.a; i <= r.b; i++) if (frames[i].hz > 0 && frames[i].t >= r.t1 - 0.45) { const s = vzSt(frames[i].hz); if (Math.abs(s - med) <= 12) pts.push([frames[i].t, s]); }
      if (pts.length >= 4) {
        const mx = vzMean(pts.map(p => p[0])), my = vzMean(pts.map(p => p[1]));
        let num = 0, den = 0; pts.forEach(([x, y]) => { num += (x - mx) * (y - my); den += (x - mx) ** 2; });
        const slope = den ? num / den : 0, delta = slope * (pts[pts.length - 1][0] - pts[0][0]);
        r.end = delta > 1.5 ? "up" : delta < -1.5 ? "fall" : "flat";
        ends.n += 1; ends[r.end] += 1;
      }
    }
    if (r.dur >= 0.6) {
      const body = [], tail = [];
      for (let i = r.a; i <= r.b; i++) { const f = frames[i]; body.push(f.db); if (f.t >= r.t1 - 0.3 && f.t <= r.t1 - 0.08) tail.push(f.db); }
      if (tail.length) { fadeBase += 1; r.fade = vzPct(body, 50) - vzMean(tail) > 9; if (r.fade) fadeN += 1; }
    }
    const loud = []; for (let i = r.a; i <= r.b; i++) loud.push(dbs[i]); r.loud = vzPct(loud, 75);
  });

  const big = runs.filter(r => r.dur >= 0.5);
  const dyn = big.length >= 3 ? Math.max(...big.map(r => r.loud)) - Math.min(...big.map(r => r.loud)) : NaN;
  const rates = runs.filter(r => r.dur >= 1).map(r => r.syl / r.dur);
  const rateCV = rates.length >= 3 ? vzSd(rates) / (vzMean(rates) || 1) : NaN;
  const spDb = []; runs.forEach(r => { for (let i = r.a; i <= r.b; i++) spDb.push(dbs[i]); });

  // Transcripción opcional (reconocimiento del navegador).
  const words = (transcript || "").trim() ? transcript.trim().split(/\s+/).length : 0;
  const FILLERS = /\b(eh+|e+m+|mm+|este|o sea|digamos|en plan|tipo que|sabes|¿no\?|pues nada|bueno pues)\b/gi;
  const fillers = words ? ((transcript.match(FILLERS) || []).length) : NaN;

  return {
    T, speak, syl, sylRate, artic, wpm, wpmText: words >= 15 ? words / (T / 60) : NaN, words,
    hz, range, sd: vClean.length > 20 ? vzSd(vClean) : NaN,
    ends, upR: ends.n ? ends.up / ends.n : NaN, fallR: ends.n ? ends.fall / ends.n : NaN,
    fadeR: fadeBase ? fadeN / fadeBase : NaN,
    pauses: pauses.length, ppm: pauses.length / (T / 60), longP: pauses.filter(p => p >= 0.7).length, meanP: vzMean(pauses),
    dyn, rateCV, meanRun: speak / runs.length, longRun: Math.max(...runs.map(r => r.dur)),
    level: vzPct(spDb, 50), fillers, fillersPm: words ? fillers / (T / 60) : NaN,
    runs: runs.map(r => ({ t0: r.t0, t1: r.t1, end: r.end, fade: !!r.fade })), thr, med
  };
}

/* Compara con el escenario: cada criterio da ok / warn / bad, una explicación y qué practicar. */
function vzFeedback(m, scenId) {
  const S = VZ_SCEN[scenId] || VZ_SCEN.conversa;
  const items = [];
  const add = (o) => items.push(o);
  const band = (v, [lo, hi], tol = 0.1) => v >= lo && v <= hi ? "ok" : (v >= lo * (1 - tol) && v <= hi * (1 + tol)) ? "warn" : "bad";

  if (Number.isFinite(m.wpm)) {
    const st = band(m.wpm, S.wpm);
    add({ key: "wpm", name: "Velocidad", icon: "stopwatch", st, value: `≈ ${vzFmt(m.wpm)} palabras/min`, target: `${S.wpm[0]}–${S.wpm[1]}`, mod: "vz_speed", tool: "rhythm",
      tip: m.wpm > S.wpm[1] ? `Vas rápido para este escenario. Practica con el velocímetro a ${S.wpm[1] - 10} y añade una pausa antes de cada idea clave.`
         : m.wpm < S.wpm[0] ? `Vas lento para este escenario. Acelera un poco en detalles y ejemplos, y frena solo en lo importante.`
         : "Tu velocidad encaja con el escenario." });
  }
  if (Number.isFinite(m.range)) {
    const st = m.range < S.range[0] ? (m.range >= S.range[0] - 1.5 ? "warn" : "bad") : m.range > S.range[1] + 3 ? "warn" : "ok";
    add({ key: "range", name: "Melodía (rango de tono)", icon: "sen_pitch", st, value: `${vzFmt(m.range, 1)} semitonos`, target: `${S.range[0]}–${S.range[1]}`, mod: m.range < S.range[0] ? "vz_pitch" : "vz_match_content", tool: "scores",
      tip: m.range < S.range[0] ? "Suenas plano. Sube el tono en lo que sorprende y bájalo en los cierres; ensaya exagerando y vuelve a un punto natural."
         : m.range > S.range[1] + 3 ? "Tu melodía es más movida de lo que pide este escenario. Suaviza los picos y deja que los finales bajen."
         : "Tu melodía tiene vida y encaja con el escenario." });
  }
  if (m.ends.n >= 3) {
    const st = m.upR > S.up + 0.15 ? "bad" : m.upR > S.up ? "warn" : m.fallR >= S.fall ? "ok" : (m.fallR >= S.fall - 0.15 ? "warn" : "bad");
    add({ key: "ends", name: "Finales de frase", icon: "question", st, value: `${vzPctTxt(m.fallR)} bajan · ${vzPctTxt(m.upR)} suben`, target: `≥ ${Math.round(S.fall * 100)} % bajan, ≤ ${Math.round(S.up * 100)} % suben`, mod: "vz_intonation", tool: "scores",
      tip: m.upR > S.up ? "Muchas frases terminan subiendo y suenan a pregunta o a duda. En las afirmaciones, deja caer la última palabra."
         : m.fallR < S.fall ? "Tus finales se quedan planos. Para sonar seguro, termina las afirmaciones con el tono bajando (sin bajar el volumen)."
         : "Tus finales cierran bien las ideas." });
  }
  if (Number.isFinite(m.ppm)) {
    const st = band(m.ppm, S.ppm, 0.25);
    add({ key: "ppm", name: "Pausas", icon: "ng_power_pause", st, value: `${vzFmt(m.ppm, 1)} por minuto · ${m.longP} largas`, target: `${S.ppm[0]}–${S.ppm[1]} por minuto`, mod: "vz_pause", tool: "scores",
      tip: m.ppm < S.ppm[0] ? "Haces pocas pausas: hablas en bloques largos. Pausa antes de la idea clave y después de un dato fuerte."
         : m.ppm > S.ppm[1] ? "Haces muchas pausas y el discurso se trocea. Junta las ideas cortas en una sola frase."
         : "Usas bien el silencio." });
  }
  if (Number.isFinite(m.fadeR)) {
    const st = m.fadeR <= 0.2 ? "ok" : m.fadeR <= 0.35 ? "warn" : "bad";
    add({ key: "fade", name: "Volumen al final", icon: "flag", st, value: `${vzPctTxt(m.fadeR)} de frases se apagan`, target: "≤ 20 %", mod: "vz_ending", tool: "scores",
      tip: st === "ok" ? "Terminas las frases con la voz entera." : "La última palabra se te apaga. Guarda aire para el final y baja el tono, no el volumen." });
  }
  if (S.dyn && Number.isFinite(m.dyn)) {
    const st = m.dyn >= S.dyn ? "ok" : m.dyn >= S.dyn - 2 ? "warn" : "bad";
    add({ key: "dyn", name: "Contraste de volumen", icon: "sparkles", st, value: `${vzFmt(m.dyn, 1)} dB entre frases`, target: `≥ ${S.dyn} dB`, mod: "vz_contrast", tool: "scores",
      tip: st === "ok" ? "Hay contraste de volumen entre frases." : "Casi todo va al mismo volumen. Sube en la idea fuerte y baja en lo íntimo o confidencial." });
  }
  if (S.cv && Number.isFinite(m.rateCV)) {
    const st = m.rateCV >= S.cv ? "ok" : m.rateCV >= S.cv - 0.05 ? "warn" : "bad";
    add({ key: "cv", name: "Cambios de velocidad", icon: "repeat", st, value: `${vzPctTxt(m.rateCV)} de variación`, target: `≥ ${Math.round(S.cv * 100)} %`, mod: "vz_storytelling", tool: "rhythm",
      tip: st === "ok" ? "Aceleras y frenas: la historia respira." : "Cuentas todo a la misma velocidad. Acelera en la acción y frena antes del giro." });
  }
  if (Number.isFinite(m.meanRun)) {
    const st = m.meanRun <= 4.5 ? "ok" : m.meanRun <= 6 ? "warn" : "bad";
    add({ key: "chunks", name: "Longitud de las frases", icon: "package", st, value: `${vzFmt(m.meanRun, 1)} s entre pausas`, target: "1–4,5 s", mod: "vz_chunking", tool: "scores",
      tip: st === "ok" ? "Hablas en bloques cortos y fáciles de seguir." : "Encadenas mucho sin parar. Una idea, una frase, una respiración." });
  }
  if (Number.isFinite(m.level) && m.level < -42) {
    add({ key: "level", name: "Volumen general", icon: "sound", st: "warn", value: `${vzFmt(m.level)} dBFS`, target: "voz bien presente", mod: "vz_volume", tool: "analyzer",
      tip: "Tu voz llega muy baja al micrófono. Puede ser la distancia o el micro, pero también hablar demasiado bajo: proyecta hacia el fondo, sin gritar." });
  }
  if (Number.isFinite(m.fillersPm)) {
    const st = m.fillersPm <= 3 ? "ok" : m.fillersPm <= 6 ? "warn" : "bad";
    add({ key: "fillers", name: "Muletillas (transcripción)", icon: "mute", st, value: `${vzFmt(m.fillersPm, 1)} por minuto`, target: "≤ 3 por minuto", mod: "vz_fillers", tool: "analyzer",
      tip: st === "ok" ? "Pocas muletillas." : "Cambia el «eh», «este» u «o sea» por un segundo de silencio." });
  }
  const pts = { ok: 1, warn: 0.5, bad: 0 };
  const score = items.length ? Math.round(100 * items.reduce((s, x) => s + pts[x.st], 0) / items.length) : 0;
  const order = { bad: 0, warn: 1, ok: 2 };
  const top = items.filter(x => x.st !== "ok").sort((a, b) => order[a.st] - order[b.st]).slice(0, 3);
  return { items, score, top, scen: S };
}

/* ---------- Micrófono ---------- */
const VZ = { ctx: null, stream: null, timer: null, frames: [], t0: 0, rec: null, chunks: [], recog: null, transcript: "", audioUrl: null, live: false, onStop: null };

async function vzMicStart({ onFrame, onStop, maxSec = 180, transcribe = false } = {}) {
  vzMicStop(true);
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("Este navegador no permite usar el micrófono aquí. Abre la app en Chrome o Edge (con https).");
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctx();
  const src = ctx.createMediaStreamSource(stream);
  const an = ctx.createAnalyser(); an.fftSize = 2048; src.connect(an);
  const buf = new Float32Array(an.fftSize);
  Object.assign(VZ, { ctx, stream, frames: [], t0: performance.now(), chunks: [], transcript: "", live: true, onStop });
  if (VZ.audioUrl && VZ.audioUrl !== state.vzLast?.audio) URL.revokeObjectURL(VZ.audioUrl); VZ.audioUrl = null;
  try {
    VZ.rec = new MediaRecorder(stream);
    VZ.rec.ondataavailable = (e) => { if (e.data.size) VZ.chunks.push(e.data); };
    VZ.rec.start();
  } catch { VZ.rec = null; }
  if (transcribe) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      const r = new SR(); r.lang = "es-ES"; r.continuous = true; r.interimResults = false;
      r.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) VZ.transcript += " " + e.results[i][0].transcript; };
      r.onend = () => { if (VZ.live && VZ.recog === r) { try { r.start(); } catch { /* ya terminó */ } } };
      try { r.start(); VZ.recog = r; } catch { VZ.recog = null; }
    }
  }
  VZ.timer = setInterval(() => {
    an.getFloatTimeDomainData(buf);
    const t = (performance.now() - VZ.t0) / 1000;
    const f = vzFeat(buf, ctx.sampleRate, t);
    VZ.frames.push(f);
    if (onFrame) onFrame(f);
    if (t > maxSec) vzMicStop();
  }, 20);
}

function vzMicStop(silent = false) {
  if (!VZ.live) return;
  VZ.live = false;
  clearInterval(VZ.timer); VZ.timer = null;
  if (VZ.recog) { const r = VZ.recog; VZ.recog = null; try { r.stop(); } catch { /* nada */ } }
  const finish = () => {
    VZ.stream?.getTracks().forEach(t => t.stop());
    VZ.ctx?.close().catch(() => {});
    VZ.stream = null; VZ.ctx = null;
    const cb = VZ.onStop; VZ.onStop = null;
    if (!silent && cb) cb();
  };
  if (VZ.rec && VZ.rec.state !== "inactive") {
    VZ.rec.onstop = () => { if (VZ.chunks.length) VZ.audioUrl = URL.createObjectURL(new Blob(VZ.chunks, { type: VZ.rec.mimeType || "audio/webm" })); finish(); };
    try { VZ.rec.stop(); } catch { finish(); }
  } else finish();
}

/* Para todo lo que suena o escucha (al salir de la vista). */
function vzHush() {
  vzMicStop(true);
  vzMetroStop();
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (VZ.karaoke) { clearTimeout(VZ.karaoke); VZ.karaoke = null; }
  if (VZ.pacer) { clearTimeout(VZ.pacer); VZ.pacer = null; }
}

/* ---------- Dibujo ---------- */
function vzDrawTake(canvas, frames, m, { live = false, windowSec = 12 } = {}) {
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.clientWidth || 600, H = canvas.clientHeight || 180;
  if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  const g = canvas.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  if (!frames.length) return;
  const tEnd = frames[frames.length - 1].t;
  const tStart = live ? Math.max(0, tEnd - windowSec) : frames[0].t;
  const span = Math.max(1, tEnd - tStart);
  const X = (t) => ((t - tStart) / span) * (W - 8) + 4;
  const pitchH = H * 0.62, volTop = H * 0.68;
  const vis = frames.filter(f => f.t >= tStart);
  const voiced = vis.filter(f => f.hz > 0).map(f => vzSt(f.hz));
  const center = m?.med ?? (voiced.length ? vzPct(voiced, 50) : 10);
  const Y = (st) => pitchH / 2 - ((st - center) / 12) * (pitchH / 2 - 6);
  // pausas y tramos
  if (m?.runs) {
    g.fillStyle = "rgba(56,198,255,0.08)";
    for (let i = 1; i < m.runs.length; i++) { const a = X(m.runs[i - 1].t1), b = X(m.runs[i].t0); if (b > 0) g.fillRect(a, 0, b - a, H); }
  }
  // líneas guía
  g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 1;
  [-6, 0, 6].forEach(k => { g.beginPath(); g.moveTo(0, Y(center + k)); g.lineTo(W, Y(center + k)); g.stroke(); });
  g.fillStyle = "rgba(170,163,216,0.8)"; g.font = "10px sans-serif";
  g.fillText("tono", 4, 11); g.fillText("volumen", 4, volTop + 10);
  // volumen
  const dbs = vis.map(f => f.db), lo = Math.min(...dbs, -70), hi = Math.max(...dbs, -10);
  g.beginPath(); g.strokeStyle = "rgba(255,210,63,0.75)"; g.lineWidth = 1.5;
  vis.forEach((f, i) => { const y = H - 3 - ((f.db - lo) / Math.max(1, hi - lo)) * (H - volTop - 6); if (i) g.lineTo(X(f.t), y); else g.moveTo(X(f.t), y); });
  g.stroke();
  // tono
  g.fillStyle = VZ_COLOR;
  vis.forEach(f => { if (f.hz > 0) { const s = vzSt(f.hz); if (Math.abs(s - center) <= 12) { g.beginPath(); g.arc(X(f.t), Y(s), 2, 0, Math.PI * 2); g.fill(); } } });
  // finales
  if (m?.runs) {
    g.font = "bold 14px sans-serif";
    m.runs.forEach(r => {
      if (!r.end || X(r.t1) < 0) return;
      g.fillStyle = r.end === "fall" ? "#3ef08a" : r.end === "up" ? "#ff5470" : "#aaa3d8";
      g.fillText(r.end === "fall" ? "↓" : r.end === "up" ? "↑" : "→", X(r.t1) - 4, 14);
    });
  }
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
      const m = vzSummarize(VZ.frames);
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

function vzMicError(e) {
  const n = e?.name || "";
  if (n === "NotAllowedError" || n === "SecurityError") return "No tengo permiso para usar el micrófono. Permítelo en el candado de la barra de direcciones y vuelve a intentarlo.";
  if (n === "NotFoundError") return "No encuentro ningún micrófono conectado.";
  return e?.message || "No pude abrir el micrófono.";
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

/* ---------- Pestaña: Analizador ---------- */
function vzPaintAnalyzer() {
  const host = document.getElementById("vz-panel-analyzer");
  if (!host) return;
  const scen = state.vzScen || "conversa";
  const S = VZ_SCEN[scen];
  const d = vzData();
  const hasSR = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  host.innerHTML = `
    <div class="card">
      <h3>${ico("se_hearing")} Analiza tu voz</h3>
      <p class="muted small">Elige el escenario, pulsa «Grabar» y habla o lee el texto entre 30 segundos y 2 minutos. Al parar verás tu velocidad, tu melodía, tus finales, tus pausas y tu volumen comparados con lo que pide el escenario, y qué corregir primero. El audio se analiza en este dispositivo y no se guarda.</p>
      <div class="ai-quick vz-scen-pick">${VZ_SCEN_ORDER.map(id => `<button class="chip ${id === scen ? "active selected" : ""}" data-vzscen="${id}">${ico(VZ_SCEN[id].icon)} ${esc(VZ_SCEN[id].name)}</button>`).join("")}</div>
      <p class="small"><b>Voz que pide:</b> ${esc(S.voice)} <span class="muted">· ${S.wpm[0]}–${S.wpm[1]} palabras/min · melodía ${S.range[0]}–${S.range[1]} semitonos</span></p>
      <details class="vz-text"><summary>${ico("scroll")} Texto para leer (opcional)</summary><p>${esc(S.text)}</p></details>
      <div class="row-actions">
        <button class="btn-primary" id="vz-rec">${ico("se_hearing")} Grabar</button>
        <label class="btn-secondary vz-file">${ico("folder")} Analizar un audio<input type="file" accept="audio/*" hidden id="vz-file"></label>
        ${hasSR ? `<label class="small vz-check"><input type="checkbox" id="vz-tr" ${state.vzTranscribe ? "checked" : ""}> Transcribir para contar muletillas (usa el reconocimiento de voz del navegador; en Chrome el audio pasa por Google)</label>` : ""}
      </div>
      <div class="vz-live" id="vz-live" hidden>
        <div class="vz-readout"><span id="vz-time">0:00</span><span id="vz-wpm">— ppm</span><span id="vz-hz">— Hz</span><span id="vz-db" class="vz-meter"><i></i></span></div>
        <canvas class="vz-canvas" id="vz-canvas"></canvas>
      </div>
      <div id="vz-report"></div>
    </div>
    <div class="card" id="vz-history"></div>
    <div class="card">
      <h3>${ico("ai_lab")} Coach de voz con IA</h3>
      <p class="muted small">Pregúntale lo que quieras sobre tu voz. Si has hecho una toma, ve tus números (no tu audio) y te dice qué corregir primero con un ejercicio concreto. Lo que escribes y tus números viajan a Groq con tu clave.</p>
      <div id="ai-settings-host">${aiSettingsHtml()}</div>
      <div id="vz-chat"></div>
    </div>`;
  host.querySelectorAll("[data-vzscen]").forEach(b => { b.onclick = () => { sfx("click"); state.vzScen = b.dataset.vzscen; vzPaintAnalyzer(); }; });
  const tr = host.querySelector("#vz-tr"); if (tr) tr.onchange = () => { state.vzTranscribe = tr.checked; };
  aiBindSettings(host.querySelector("#ai-settings-host"), () => vzPaintAnalyzer());
  const btn = host.querySelector("#vz-rec");
  btn.onclick = () => { if (VZ.live) { vzMicStop(); return; } vzStartTake(host, btn); };
  host.querySelector("#vz-file").onchange = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const rep = host.querySelector("#vz-report");
    rep.innerHTML = `<p class="muted">${ico("stopwatch")} Analizando…</p>`;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext; const ctx = new Ctx();
      const ab = await ctx.decodeAudioData(await file.arrayBuffer()); ctx.close();
      const ch = ab.getChannelData(0).slice(0, Math.min(ab.length, ab.sampleRate * 300));
      if (VZ.audioUrl && VZ.audioUrl !== state.vzLast?.audio) URL.revokeObjectURL(VZ.audioUrl);
      VZ.audioUrl = URL.createObjectURL(file); VZ.transcript = "";
      VZ.frames = vzAnalyzeBuffer(ch, ab.sampleRate);
      vzShowReport(host);
    } catch (err) { rep.innerHTML = `<p class="ai-err">${ico("warning")} No pude leer ese audio (${esc(err.message || "formato no compatible")}).</p>`; }
  };
  vzPaintHistory();
  vzMountCoach();
  if (state.vzLast) vzRenderReport(host, state.vzLast.m, scen);
}

function vzStartTake(host, btn) {
  const live = host.querySelector("#vz-live"), canvas = host.querySelector("#vz-canvas");
  const rep = host.querySelector("#vz-report");
  rep.innerHTML = "";
  let lastUi = 0;
  vzMicStart({
    transcribe: !!state.vzTranscribe,
    onFrame: (f) => {
      const now = performance.now();
      if (now - lastUi < 120) return;
      lastUi = now;
      const sec = Math.floor(f.t);
      host.querySelector("#vz-time").textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
      const voicedRecent = VZ.frames.slice(-15).filter(x => x.hz > 0);
      if (voicedRecent.length) host.querySelector("#vz-hz").textContent = `${Math.round(vzPct(voicedRecent.map(x => x.hz), 50))} Hz`;
      const lv = Math.max(0, Math.min(1, (f.db + 70) / 60));
      host.querySelector("#vz-db i").style.width = `${Math.round(lv * 100)}%`;
      if (sec >= 6 && sec % 2 === 0 && now - (VZ.lastSum || 0) > 1500) {
        VZ.lastSum = now;
        const m = vzSummarize(VZ.frames.slice(-1500));
        if (!m.error) host.querySelector("#vz-wpm").textContent = `≈ ${Math.round(m.wpm)} ppm`;
      }
      vzDrawTake(canvas, VZ.frames, null, { live: true });
    },
    onStop: () => {
      btn.innerHTML = `${ico("se_hearing")} Grabar otra vez`;
      btn.classList.remove("vz-recording");
      live.hidden = true;
      vzShowReport(host);
    }
  }).then(() => {
    btn.innerHTML = `${ico("check")} Parar y analizar`;
    btn.classList.add("vz-recording");
    live.hidden = false;
    sfx("click");
  }).catch(e => { rep.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(vzMicError(e))}</p>`; });
}

function vzShowReport(host) {
  const scen = state.vzScen || "conversa";
  const m = vzSummarize(VZ.frames, VZ.transcript);
  if (m.error) { host.querySelector("#vz-report").innerHTML = `<p class="ai-err">${ico("warning")} ${esc(m.error)}</p>`; return; }
  const fb = vzFeedback(m, scen);
  state.vzLast = { m, scen, fb, transcript: VZ.transcript.trim(), frames: VZ.frames, audio: VZ.audioUrl };
  const d = vzData();
  d.sessions.push({ d: today(), scen, score: fb.score, wpm: Math.round(m.wpm), range: +(m.range || 0).toFixed(1), upR: +(m.upR || 0).toFixed(2), fallR: +(m.fallR || 0).toFixed(2),
    ppm: +m.ppm.toFixed(1), fadeR: +(m.fadeR || 0).toFixed(2), dyn: Number.isFinite(m.dyn) ? +m.dyn.toFixed(1) : null, fillersPm: Number.isFinite(m.fillersPm) ? +m.fillersPm.toFixed(1) : null, T: Math.round(m.T), hz: Number.isFinite(m.hz) ? Math.round(m.hz) : null });
  d.sessions = d.sessions.slice(-60);
  track("voice");
  reward(true, host.querySelector("#vz-rec"), { base: 30 });
  persistProgress();
  vzRenderReport(host, m, scen);
  vzPaintHistory();
  vzMountCoach();
}

function vzRenderReport(host, m, scen) {
  const fb = vzFeedback(m, scen);
  if (state.vzLast) { state.vzLast.scen = scen; state.vzLast.fb = fb; }
  const frames = state.vzLast?.frames || VZ.frames;
  const audio = state.vzLast?.audio || VZ.audioUrl;
  const rep = host.querySelector("#vz-report");
  const col = fb.score >= 75 ? "var(--ok)" : fb.score >= 50 ? "var(--accent)" : "var(--warn)";
  rep.innerHTML = `
    <div class="vz-report">
      <div class="vz-score-big"><div class="ring" style="--p:${fb.score};--ring-c:${col}"><span>${fb.score}</span></div>
        <div><b>${esc(fb.scen.name)}</b><p class="muted small">${vzFmt(m.T)} s analizados · ${vzFmt(m.speak)} s de voz · ≈ ${vzFmt(m.syl)} sílabas${m.words ? ` · ${m.words} palabras transcritas` : ""}</p></div></div>
      <canvas class="vz-canvas vz-canvas-full" id="vz-canvas-full"></canvas>
      <p class="muted small">Puntos naranjas: tu tono · línea amarilla: tu volumen · franjas azules: tus pausas · flechas: cómo terminó cada frase (↓ baja, ↑ sube, → plano).</p>
      ${audio ? `<audio controls src="${audio}"></audio>` : ""}
      ${fb.top.length ? `<h4>${ico("target")} Qué corregir primero</h4>
      <ol class="vz-top">${fb.top.map(x => `<li><b>${esc(x.name)}</b>: ${esc(x.tip)} <button class="link-btn" data-vzmod="${x.mod}">Ver la técnica</button> · <button class="link-btn" data-vztool="${x.tool}">Practicar</button></li>`).join("")}</ol>`
      : `<p class="vz-ok">${ico("medal")} Todo dentro de lo que pide el escenario. Prueba uno más exigente o graba una situación real.</p>`}
      ${typeof vzToneGuessHtml === "function" ? vzToneGuessHtml(m) : ""}
      <div class="vz-grid">${fb.items.map(x => `
        <div class="vz-metric vz-${x.st}">
          <span class="vz-m-name">${ico(x.icon)} ${esc(x.name)}</span>
          <b>${esc(x.value)}</b>
          <span class="muted small">Objetivo: ${esc(x.target)}</span>
        </div>`).join("")}</div>
      <p class="muted small">Estimaciones automáticas: la velocidad sale de contar golpes de voz (sílabas) y dividir entre ${VZ_SYL_PER_WORD} sílabas por palabra; el tono, de un detector de periodicidad. Sirven para compararte contigo con el mismo micrófono.${Number.isFinite(m.wpmText) ? ` Con la transcripción: ${vzFmt(m.wpmText)} palabras por minuto.` : ""}</p>
      <div class="row-actions"><button class="btn-primary btn-sm" id="vz-ask-coach">${ico("ai_lab")} Que la IA me diga qué corregir</button></div>
    </div>`;
  vzDrawTake(rep.querySelector("#vz-canvas-full"), frames || [], m);
  rep.querySelectorAll("[data-vzmod]").forEach(b => { b.onclick = () => go("module", { activeModuleId: b.dataset.vzmod, expandedPillar: "voice" }); });
  rep.querySelectorAll(".vz-guess [data-vztone]").forEach(b => { b.onclick = () => { state.vzToneSel = b.dataset.vztone; state.vzToneView = "detail"; vzShowTab("tones"); window.scrollTo({ top: 0, behavior: "smooth" }); }; });
  rep.querySelectorAll("[data-vztool]").forEach(b => { b.onclick = () => vzShowTab(b.dataset.vztool === "analyzer" ? "field" : b.dataset.vztool); });
  rep.querySelector("#vz-ask-coach").onclick = () => {
    document.getElementById("vz-chat")?.scrollIntoView({ behavior: "smooth", block: "center" });
    state.vzChat?.send("Analiza mi última toma y dime qué corrijo primero.", "", "Analiza mi última toma");
  };
}

function vzPaintHistory() {
  const host = document.getElementById("vz-history");
  if (!host) return;
  const s = vzData().sessions;
  if (!s.length) { host.innerHTML = `<h3>${ico("chart")} Tu progreso</h3><p class="muted small">Aquí verás la evolución de tus tomas: puntuación, velocidad y melodía.</p>`; return; }
  const last = s.slice(-12);
  const spark = (key, color, fmt) => {
    const vals = last.map(x => x[key]).filter(v => Number.isFinite(v));
    if (vals.length < 2) return `<span class="muted small">${fmt(vals[0] ?? NaN)}</span>`;
    const lo = Math.min(...vals), hi = Math.max(...vals), w = 120, h = 30;
    const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * w},${h - 3 - ((v - lo) / Math.max(1e-6, hi - lo)) * (h - 6)}`).join(" ");
    return `<svg viewBox="0 0 ${w} ${h}" class="vz-spark"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2"/></svg><b>${fmt(vals[vals.length - 1])}</b>`;
  };
  host.innerHTML = `
    <h3>${ico("chart")} Tu progreso · ${s.length} ${s.length === 1 ? "toma" : "tomas"}</h3>
    <div class="vz-hist">
      <div><span class="muted small">Puntuación</span>${spark("score", "#3ef08a", v => vzFmt(v))}</div>
      <div><span class="muted small">Velocidad (ppm)</span>${spark("wpm", "#ffd23f", v => vzFmt(v))}</div>
      <div><span class="muted small">Melodía (semitonos)</span>${spark("range", VZ_COLOR, v => vzFmt(v, 1))}</div>
      <div><span class="muted small">Finales que suben</span>${spark("upR", "#ff5470", v => vzPctTxt(v))}</div>
    </div>
    <p class="muted small">Última: ${esc(VZ_SCEN[s[s.length - 1].scen]?.name || "")} · ${esc(s[s.length - 1].d)}</p>`;
}

function vzContext() {
  const d = vzData();
  const L = state.vzLast;
  const lines = [];
  if (L) {
    const m = L.m, S = VZ_SCEN[L.scen];
    lines.push(`Última toma (escenario «${S.name}», ${Math.round(m.T)} s):`,
      `- Velocidad ≈ ${Math.round(m.wpm)} palabras/min (objetivo ${S.wpm[0]}-${S.wpm[1]})`,
      `- Melodía: ${vzFmt(m.range, 1)} semitonos (objetivo ${S.range[0]}-${S.range[1]}); tono medio ≈ ${Math.round(m.hz) || "?"} Hz`,
      `- Finales: ${vzPctTxt(m.fallR)} bajan, ${vzPctTxt(m.upR)} suben (objetivo ≥ ${Math.round(S.fall * 100)} % bajan, ≤ ${Math.round(S.up * 100)} % suben)`,
      `- Pausas: ${vzFmt(m.ppm, 1)} por minuto, ${m.longP} de más de 0,7 s (objetivo ${S.ppm[0]}-${S.ppm[1]})`,
      `- Frases que se apagan al final: ${vzPctTxt(m.fadeR)}; longitud media entre pausas: ${vzFmt(m.meanRun, 1)} s`,
      Number.isFinite(m.dyn) ? `- Contraste de volumen entre frases: ${vzFmt(m.dyn, 1)} dB${S.dyn ? ` (objetivo ≥ ${S.dyn})` : ""}` : "",
      Number.isFinite(m.rateCV) ? `- Variación de velocidad entre frases: ${vzPctTxt(m.rateCV)}${S.cv ? ` (objetivo ≥ ${Math.round(S.cv * 100)} %)` : ""}` : "",
      Number.isFinite(m.fillersPm) ? `- Muletillas: ${vzFmt(m.fillersPm, 1)} por minuto` : "",
      `- Puntuación automática: ${L.fb.score}/100. Prioridades: ${L.fb.top.map(x => x.name).join(", ") || "ninguna"}`);
    if (L.transcript) lines.push(`Transcripción (fragmento): «${L.transcript.slice(0, 600)}»`);
  } else lines.push("Todavía no hay ninguna toma analizada.");
  const prev = d.sessions.slice(-6, -1);
  if (prev.length) lines.push(`Tomas anteriores: ${prev.map(x => `${x.d} ${VZ_SCEN[x.scen]?.name || x.scen}: ${x.score}/100, ${x.wpm} ppm, ${x.range} st`).join(" | ")}`);
  if (d.plan.habit) { const h = VZ_HABITS.find(x => x.id === d.plan.habit); lines.push(`Reto de 28 días activo: «${h?.name}» (${Object.values(d.plan.done).filter(Boolean).length}/28 días).`); }
  lines.push(`Técnicas del pilar: ${(vzPillar()?.modules || []).map(m => m.title).join("; ")}.`);
  return lines.filter(Boolean).join("\n");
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
      const m = vzSummarize(VZ.frames);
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
