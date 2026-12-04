/* ---------- IA (Groq) ----------
   Mismo esquema que la app Charla: la clave de Groq se guarda SOLO en este aparato (localStorage propio),
   nunca en el progreso ni en el servidor. Se prueban los modelos de Groq en orden; si uno llega a su
   límite gratis se pausa y se pasa al siguiente. La clave «demo» da respuestas de ejemplo sin gastar nada. */

const AI_STORE = "crl.ai.v1";
const GROQ_BASE = "https://api.groq.com/openai/v1";
const GROQ_MODELS = ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"];
const AI_TIMEOUT_MS = 35000;

class AiError extends Error {}

function aiCfg() {
  try { return Object.assign({ groqKey: "", groqModel: GROQ_MODELS[0], pause: {} }, JSON.parse(localStorage.getItem(AI_STORE) || "{}")); }
  catch { return { groqKey: "", groqModel: GROQ_MODELS[0], pause: {} }; }
}
function aiSave(cfg) { localStorage.setItem(AI_STORE, JSON.stringify(cfg)); }
function aiHasKey() { return !!aiCfg().groqKey.trim(); }
function aiIsDemo() { return aiCfg().groqKey.trim().toLowerCase() === "demo"; }

function aiModels(cfg = aiCfg(), now = Date.now()) {
  return [cfg.groqModel || GROQ_MODELS[0], ...GROQ_MODELS]
    .filter((m, i, a) => m && a.indexOf(m) === i)
    .filter(m => !((cfg.pause || {})[m] > now));
}

function aiRetryMs(res, body = "") {
  const h = Number(res.headers.get("retry-after"));
  if (h > 0) return h * 1000;
  const m = /try again in\s+((?:\d+(?:\.\d+)?[hms]\s*)+)/i.exec(body);
  if (m) {
    let ms = 0;
    for (const [, n, u] of m[1].matchAll(/(\d+(?:\.\d+)?)([hms])/g)) ms += Number(n) * { h: 3600000, m: 60000, s: 1000 }[u];
    if (ms > 0) return ms;
  }
  return 60000;
}

function aiPause(model, ms) {
  const cfg = aiCfg();
  const now = Date.now();
  for (const k of Object.keys(cfg.pause || {})) if (cfg.pause[k] <= now) delete cfg.pause[k];
  cfg.pause = cfg.pause || {};
  cfg.pause[model] = now + Math.max(5000, ms);
  aiSave(cfg);
}

async function aiFetch(url, init) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), AI_TIMEOUT_MS);
  try { return await fetch(url, { ...init, signal: ctrl.signal }); }
  catch (e) {
    if (e.name === "AbortError") throw new AiError("Groq tardó demasiado en responder. Revisa tu conexión e inténtalo otra vez.");
    throw new AiError("No hay conexión con Groq. Revisa tu internet.");
  }
  finally { clearTimeout(t); }
}

/* Llamada principal. messages = [{role, content}]. json = true pide un objeto JSON. */
async function aiChat(messages, { json = false, maxTokens = 1400, temperature = 0.6 } = {}) {
  const cfg = aiCfg();
  const key = cfg.groqKey.trim();
  if (!key) throw new AiError("Falta tu clave de Groq. Ponla en «Pregúntale a la IA» → Ajustes.");
  if (key.toLowerCase() === "demo") return aiDemo(messages, json);
  const models = aiModels(cfg);
  if (!models.length) {
    const until = Math.min(...Object.values(cfg.pause || {}));
    throw new AiError(`Groq llegó a su límite gratis. Vuelve a las ${new Date(until).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}.`);
  }
  let lastErr = null;
  for (const model of models) {
    const body = { model, messages, temperature, max_tokens: maxTokens };
    if (json) body.response_format = { type: "json_object" };
    if (/gpt-oss/.test(model)) body.reasoning_effort = "low";
    else if (/qwen/.test(model)) body.reasoning_effort = "none";
    const res = await aiFetch(GROQ_BASE + "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
      body: JSON.stringify(body)
    });
    if (res.ok) {
      const data = await res.json();
      const text = data.choices?.[0]?.message?.content?.trim() || "";
      if (!text) { lastErr = new AiError("La IA devolvió una respuesta vacía."); continue; }
      if (!json) return text;
      try { return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, "")); }
      catch { lastErr = new AiError("La IA no devolvió el formato esperado. Inténtalo otra vez."); continue; }
    }
    const txt = await res.text().catch(() => "");
    if (res.status === 401) throw new AiError("La clave de Groq no es válida (401). Revísala en Ajustes.");
    if (res.status === 429) { aiPause(model, aiRetryMs(res, txt)); lastErr = new AiError("Groq llegó a su límite gratis por ahora. Prueba en un rato."); continue; }
    if ((res.status === 400 || res.status === 404) && /model/i.test(txt)) { lastErr = new AiError(`El modelo «${model}» no está disponible.`); continue; }
    if (res.status >= 500) { lastErr = new AiError("Groq está ocupado. Inténtalo en un momento."); continue; }
    throw new AiError(`Groq respondió ${res.status}: ${txt.slice(0, 160)}`);
  }
  throw lastErr || new AiError("No se pudo obtener respuesta de la IA.");
}

/* Lista los modelos para «Probar conexión». */
async function aiTest() {
  const key = aiCfg().groqKey.trim();
  if (!key) throw new AiError("Escribe primero tu clave.");
  if (key.toLowerCase() === "demo") return "Modo demo activo: respuestas de ejemplo, sin conexión real.";
  const res = await aiFetch(GROQ_BASE + "/models", { headers: { Authorization: "Bearer " + key } });
  if (res.status === 401) throw new AiError("La clave no es válida (401).");
  if (!res.ok) throw new AiError(`Groq respondió ${res.status}.`);
  const ids = ((await res.json()).data || []).map(m => m.id);
  const ok = GROQ_MODELS.filter(m => ids.includes(m));
  return ok.length ? `Conexión correcta. Modelos disponibles: ${ok.join(", ")}.` : `Conexión correcta, pero ninguno de los modelos previstos está disponible (${ids.slice(0, 5).join(", ")}…).`;
}

function aiDemo(messages, json) {
  if (json) {
    return Promise.resolve({
      scenario: "(Demo) En la cola del banco, un hombre trajeado mira el reloj cada pocos segundos y tiene la chaqueta mojada solo en el hombro derecho.",
      question: "¿Qué deducción es más prudente?",
      options: ["Ha venido andando con un paraguas pequeño o inclinado y tiene prisa por una cita: hipótesis que se pueden comprobar.", "Es un ladrón nervioso planeando algo.", "Está enfermo y tiene fiebre."],
      correct_index: 0,
      explanation: "(Demo) Dos pistas concretas, dos hipótesis comprobables. Saltar a «ladrón» ignora explicaciones comunes."
    });
  }
  return Promise.resolve("## Hechos\n- (Demo) Esta es una respuesta de ejemplo: pon tu clave real de Groq en Ajustes para obtener análisis de verdad.\n\n## Hipótesis\n- **A (60 %)**: la explicación más común.\n- **B (30 %)**: una alternativa.\n- **C (10 %)**: la menos probable.\n\n## Qué comprobar\n- Una pregunta o una observación que separe A de B.");
}

/* ---------- Prompts ---------- */

const AI_BASE_RULES = `Eres el mentor de «Cold Reading Lab», una app para aprender a observar como Sherlock Holmes, leer a las personas como Patrick Jane y pensar en probabilidades como L.
Responde SIEMPRE en español sencillo, de tú, con frases cortas y sin tecnicismos innecesarios. Usa títulos con «## » y listas con «- ». Máximo unas 250 palabras salvo que pidan más.
Reglas que nunca rompes:
- Separa hechos observables de interpretaciones. Da varias hipótesis con un porcentaje aproximado (estilo L) y di qué comprobar para separarlas. Incluye siempre la explicación inocente o más común.
- Nunca afirmes certezas sobre personas reales ni diagnostiques enfermedades; habla de posibilidades.
- Si hay posible riesgo (sangre, heridas, violencia, alguien en peligro), lo primero es la seguridad: ofrecer ayuda, llamar a emergencias (112) si hace falta.
- No ayudes a manipular, engañar, acosar ni dañar a nadie. Si te lo piden, explica cómo defenderse en su lugar.
- Recuerda los mitos: no hay una señal única de mentira; la grafología no revela la personalidad; mirar a un lado no significa mentir.`;

const AI_MODES = {
  deduce: {
    label: "Deducir de una observación",
    icon: "pillar_sherlock",
    placeholder: "Ej.: Vi a un señor con un costado del pantalón roto y con sangre, cojeando un poco y con las manos sucias de grasa.",
    instruction: "El usuario describe algo que observó. Analízalo como Sherlock y L: ## Hechos (solo lo observable), ## Hipótesis (3-4, con % aproximado y la pista que apoya cada una), ## Qué comprobar (preguntas u observaciones concretas para descartar), ## Lo que no puedes saber, y si aplica ## Seguridad."
  },
  explain: {
    label: "Explícame qué significa",
    icon: "bulb",
    placeholder: "Ej.: ¿Qué significa que alguien se toque el cuello cuando habla de su jefe?",
    instruction: "Explica el significado de lo que pregunta el usuario de forma sencilla: ## Qué es, ## Por qué ocurre, ## Cuándo NO significa eso (explicaciones alternativas), ## Cómo comprobarlo."
  },
  examples: {
    label: "Dame ejemplos",
    icon: "sparkles",
    placeholder: "Ej.: Dame ejemplos de la técnica del perro que no ladró en la vida diaria.",
    instruction: "Da 4 ejemplos concretos y cotidianos (trabajo, familia, calle, internet) de lo que pide el usuario. Para cada uno: la escena en 1-2 frases y qué se deduce o qué se debe hacer."
  },
  myth: {
    label: "¿Es una señal fiable?",
    icon: "question",
    placeholder: "Ej.: ¿Es verdad que si alguien cruza los brazos es porque está a la defensiva?",
    instruction: "Evalúa si la creencia del usuario tiene base científica: ## Veredicto (fiable / depende / mito), ## Qué dice la investigación (cita autores o estudios conocidos solo si estás seguro), ## Cómo usarlo bien."
  }
};

/* Qué hace el botón de práctica de cada pilar dentro de una técnica. */
const AI_PILLAR_PRACTICE = {
  sherlock: { label: "Analiza mi observación", placeholder: "Describe algo que viste (una persona, un lugar, un objeto) y lo analizamos con esta técnica." },
  jane: { label: "Lee esta situación", placeholder: "Describe cómo se comportaba alguien (gestos, voz, contexto) y lo leemos con esta técnica." },
  forensic: { label: "Analiza este caso", placeholder: "Cuenta un caso (una noticia, algo que pasó en tu barrio) y lo analizamos con esta técnica." },
  l_method: { label: "Calcula conmigo las hipótesis", placeholder: "Plantea una situación con varias explicaciones posibles y les ponemos números." },
  verbal: { label: "Analiza esta frase o mensaje", placeholder: "Pega una frase, un mensaje o un correo y lo analizamos con esta técnica." },
  defense: { label: "¿Me están manipulando?", placeholder: "Cuenta la situación (qué te dijeron, qué te piden, cómo te sientes) y vemos si encaja con esta técnica." },
  senses: { label: "Ponme un ejercicio a mi medida", placeholder: "Dime dónde estás y cuánto tiempo tienes, y te propongo un ejercicio de sentidos." }
};

/* Atajos propios de algunas técnicas (mandan sobre el del pilar). */
const AI_MODULE_PRACTICE = {
  l_source_grading: { label: "Califica esta información", placeholder: "Pega o cuenta una noticia, un rumor o un mensaje que te ha llegado y quién te lo pasó.",
    instruction: "Separa lo que cuenta el usuario en hechos, interpretaciones, rumores y opiniones. Califica la fuente (A–F) y el dato (1–6) con el código del Almirantazgo explicando por qué, señala posibles ecos o confirmaciones circulares y propón cómo comprobarlo por un camino independiente (lectura horizontal, buscar el original). No afirmes si es verdad o mentira sin datos." },
  l_decision_threshold: { label: "Ayúdame a fijar el umbral", placeholder: "Cuéntame la decisión que tienes delante y qué te preocupa que salga mal.",
    instruction: "Ayuda al usuario a decidir con la regla del umbral: identifica los dos errores posibles (actuar sin necesidad y no actuar cuando hacía falta), pídele o estima con él sus costes, calcula el umbral aproximado, di si la decisión es reversible o no y qué información cambiaría la decisión. Termina con una recomendación y un cable trampa con fecha. No decidas por él en temas médicos o legales graves: recomienda un profesional." },
  l_game_theory: { label: "¿Qué le conviene al otro?", placeholder: "Describe una negociación o un conflicto: quiénes están, qué quiere cada uno y qué opciones tienen.",
    instruction: "Analiza la situación como un juego: lista los incentivos visibles y ocultos de cada parte, dibuja en texto una tabla de pagos sencilla, señala si alguien tiene una estrategia dominante, qué amenazas o promesas son creíbles y qué señal costosa o cambio de reglas mejoraría el resultado para todos. Lenguaje sencillo y ético: nada de manipular." },
  pj_duping_delight: { label: "¿Era placer de engañar?", placeholder: "Describe la sonrisa o expresión que viste, en qué momento exacto de la conversación y cómo es esa persona normalmente.",
    instruction: "Ayuda al usuario a valorar si la expresión que describe encaja con el placer de engañar (sonrisa breve, en el momento en que el engaño parece funcionar, que se intenta tapar) o con otras explicaciones (nervios, vergüenza, desprecio, educación, su forma de ser). Pide la línea base y otras señales que coincidan, da porcentajes prudentes y propone una pregunta concreta para comprobarlo. Recuerda que una expresión nunca prueba culpa." },
  sh_spatial_memory: { label: "Revisa mi plano de memoria", placeholder: "Describe de memoria un sitio que acabas de ver (qué había y dónde) y, si puedes, lo que viste de verdad.",
    instruction: "El usuario describe de memoria un lugar. Ordénalo como un plano (puntos fijos, zonas y posiciones), señala qué posiciones son vagas o parecen rellenadas por suposición y propón un ejercicio de barrido por zonas para mejorar." },
  sh_naturalist: { label: "¿Qué me dice esta pista natural?", placeholder: "Describe barro, plantas, huellas, animales o el clima que viste y el contexto.",
    instruction: "Clasifica las pistas naturales que describe el usuario (tipo de suelo, planta, animal, huella, clima), explica qué podrían indicar sobre dónde o cuándo, con porcentajes prudentes, y qué comprobarías. No inventes datos de una zona concreta que no conoces." },
  se_kinesthetic: { label: "Ejercicio corporal a mi medida", placeholder: "Dime dónde estás, cuánto tiempo tienes y qué quieres mejorar (calma, coordinación, leer a otros…).",
    instruction: "Propón un ejercicio corporal breve y seguro (escáner corporal, propiocepción, respiración o imitación discreta de posturas) adaptado a lo que cuenta el usuario, con pasos numerados y cómo medir el progreso. Nada que pueda lesionar." },
  l_intrapersonal: { label: "Hazme un WOOP con mi meta", placeholder: "Escribe una meta que tengas y qué te suele frenar.",
    instruction: "Ayuda al usuario a convertir su meta en un WOOP (Deseo, Resultado, Obstáculo interno, Plan «si… entonces…»). Hazle 1-2 preguntas si falta el obstáculo real y termina con un plan concreto y medible." },
  pj_emotion_map: { label: "¿Qué siente y qué necesita?", placeholder: "Cuenta qué dijo o hizo la persona y cómo lo dijo.",
    instruction: "Identifica con palabras precisas 2-3 emociones posibles (con porcentajes), el mensaje y la necesidad de cada una, y escribe una respuesta modelo que nombre, valide y pregunte qué necesita, sin aconsejar todavía." },
  pj_life_reading: { label: "Ayúdame a comprender (con ética)", placeholder: "Describe la conducta de la persona y el contexto, sin nombres reales.",
    instruction: "Ofrece hipótesis comprensivas (no diagnósticos) sobre qué historia o estilo de apego podría explicar la conducta, qué las apoyaría o contradiría y cómo tratar a la persona. Si aparece cualquier indicio de maltrato, abuso o peligro para un menor o un adulto, prioriza la seguridad: indica no interrogar, creer, no prometer secretos y avisar a servicios de protección o al 112." },
  pj_behavior_design: { label: "Analiza el ABC de esta conducta", placeholder: "Describe una conducta (tuya o de otra persona) que quieras entender o cambiar.",
    instruction: "Haz el análisis ABC (antecedente, conducta, consecuencia que la mantiene) y propón un plan con el modelo B=MAP: quitar o añadir fricción, disparador y refuerzo. Avisa del estallido de extinción si aplica. Nada de castigos humillantes." },
  pj_tailored_persuasion: { label: "Prepara mi mensaje para esta persona", placeholder: "Describe a la persona (cómo habla, qué valora) y qué quieres proponerle.",
    instruction: "Analiza si la persona decidirá por ruta central o periférica, si su foco es de promoción o de prevención y qué valores le importan. Escribe dos versiones del mensaje, 3 preguntas para que dé sus propias razones y una salida digna. Solo persuasión ética: información veraz y libertad para decir que no." },
  cl_dark_personalities: { label: "¿Es un patrón oscuro?", placeholder: "Cuenta hechos concretos de cómo se comporta esa persona (sin nombres).",
    instruction: "Compara los hechos con los patrones de personalidades oscuras (prueba del camarero, reacción al «no», juego de la lástima, falta de remordimiento) sin diagnosticar. Di qué encaja, qué no y qué falta observar, y propón límites y respuestas de roca gris. Si hay peligro, recomienda ayuda profesional o el 112." },
  l_pattern_recognition: { label: "¿Es un patrón o una casualidad?", placeholder: "Describe lo que crees que se repite y cuántas veces lo has visto.",
    instruction: "Evalúa si lo que describe el usuario es un patrón real: pide o estima la línea base y la tasa normal, señala el riesgo de ver rachas en el azar y propón cómo comprobarlo con más observaciones." },
  l_strategy: { label: "Diseña conmigo la estrategia", placeholder: "Cuenta tu objetivo, con qué cuentas y quién más juega en esta situación.",
    instruction: "Construye una estrategia con fines, medios y caminos; aplica el ciclo OODA; indica la señal que marcará el momento de actuar, cómo responderán los demás (piensa si el juego se repite) y un plan B con su señal de cambio. Solo estrategias éticas." }
};

function aiModuleContext(mod, pillar) {
  return `Técnica que el usuario está estudiando: «${mod.title}» (${pillar.name || pillar.id}, ${mod.level}).
Idea clave: ${mod.essence || ""}
Para qué sirve: ${mod.purpose || ""}
Cuándo se usa: ${mod.when || ""}
Autor o fuente principal: ${mod.author || ""}
Teoría:
- ${(mod.theory || []).join("\n- ")}
Protocolo:
- ${(mod.protocol || []).join("\n- ")}
Errores típicos:
- ${(mod.errors || []).join("\n- ")}
Básate en este contenido y amplíalo con conocimiento fiable. Si algo no tiene relación con la técnica, dilo y redirige.`;
}

/* Markdown mínimo y seguro: escapa todo y luego aplica ##, **negrita**, listas y saltos de línea. */
function aiFormat(text) {
  const lines = esc(text).split(/\r?\n/);
  let html = "";
  let inList = false;
  for (const raw of lines) {
    const line = raw.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    const li = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
    if (li) { if (!inList) { html += "<ul>"; inList = true; } html += `<li>${li[1]}</li>`; continue; }
    if (inList) { html += "</ul>"; inList = false; }
    const h = /^\s*#{1,4}\s+(.*)$/.exec(line);
    if (h) html += `<h4>${h[1]}</h4>`;
    else if (line.trim()) html += `<p>${line}</p>`;
  }
  if (inList) html += "</ul>";
  return html;
}

/* ---------- Ajustes de la clave ---------- */

function aiSettingsHtml() {
  const cfg = aiCfg();
  return `
    <details class="card ai-settings" ${cfg.groqKey ? "" : "open"}>
      <summary>${ico("lock")} Ajustes de la IA (Groq) ${cfg.groqKey ? `<span class="ai-ok">${aiIsDemo() ? "modo demo" : "clave guardada"}</span>` : `<span class="ai-missing">falta la clave</span>`}</summary>
      <p class="muted small">La IA usa <strong>Groq</strong>, que es gratis con un límite diario. Crea tu clave en <a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com/keys</a> y pégala aquí. Se guarda <strong>solo en este aparato</strong>: no se sube a tu progreso ni a ningún servidor. Escribe <code>demo</code> para probar sin clave.</p>
      <div class="ai-key-row">
        <input id="ai-key" type="password" autocomplete="off" spellcheck="false" placeholder="gsk_..." value="${esc(cfg.groqKey)}" />
        <select id="ai-model">${GROQ_MODELS.map(m => `<option value="${m}" ${m === cfg.groqModel ? "selected" : ""}>${m}</option>`).join("")}</select>
      </div>
      <div class="row-actions">
        <button class="btn-primary" id="ai-save">${ico("save")} Guardar</button>
        <button class="btn-secondary" id="ai-test">${ico("check")} Probar conexión</button>
        <button class="btn-secondary" id="ai-clear">${ico("cross")} Borrar clave</button>
      </div>
      <p class="muted small" id="ai-test-out"></p>
      <p class="muted small">Lo que escribes se envía a Groq para generar la respuesta. No pongas nombres completos ni datos privados de otras personas.</p>
    </details>`;
}

function aiBindSettings(root, onChange) {
  const out = root.querySelector("#ai-test-out");
  const save = () => {
    const cfg = aiCfg();
    cfg.groqKey = root.querySelector("#ai-key").value.trim();
    cfg.groqModel = root.querySelector("#ai-model").value;
    aiSave(cfg);
  };
  root.querySelector("#ai-save").onclick = () => { save(); toast("IA", aiHasKey() ? "Clave guardada en este aparato." : "Sin clave.", "good", "lock"); onChange && onChange(); };
  root.querySelector("#ai-clear").onclick = () => { const cfg = aiCfg(); cfg.groqKey = ""; aiSave(cfg); onChange && onChange(); };
  root.querySelector("#ai-test").onclick = async () => {
    save();
    out.textContent = "Probando…";
    try { out.textContent = await aiTest(); } catch (e) { out.textContent = e.message; }
  };
}

/* ---------- Conversación reutilizable ---------- */

/* Crea un panel de chat dentro de `host`. system = texto de sistema; history se guarda en memoria (no en disco). */
function aiMountChat(host, { system, placeholder, quick = [], intro = "", saveContext = "" }) {
  const convo = [];
  host.innerHTML = `
    ${intro ? `<p class="muted small">${intro}</p>` : ""}
    ${quick.length ? `<div class="ai-quick">${quick.map((q, i) => `<button class="chip" data-q="${i}">${ico(q.icon || "sparkles")} ${esc(q.label)}</button>`).join("")}</div>` : ""}
    <div class="ai-thread" aria-live="polite"></div>
    <form class="ai-form">
      <textarea rows="3" placeholder="${esc(placeholder)}"></textarea>
      <div class="row-actions">
        <button class="btn-primary" type="submit">${ico("sparkles")} Preguntar</button>
        <button class="btn-secondary ai-reset" type="button">${ico("repeat")} Empezar de nuevo</button>
      </div>
    </form>`;
  const thread = host.querySelector(".ai-thread");
  const form = host.querySelector(".ai-form");
  const ta = form.querySelector("textarea");
  const btn = form.querySelector("button[type=submit]");

  const addBubble = (role, html) => {
    const div = document.createElement("div");
    div.className = `ai-msg ai-${role}`;
    div.innerHTML = html;
    thread.appendChild(div);
    div.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return div;
  };

  async function send(userText, extraInstruction = "", shown = "") {
    if (!userText.trim()) return;
    if (!aiHasKey()) { toast("IA", "Primero pon tu clave de Groq en los Ajustes de la IA.", "", "lock"); return; }
    addBubble("user", `<p>${esc(shown || userText)}</p>`);
    convo.push({ role: "user", content: extraInstruction ? `${extraInstruction}\n\n${userText}` : userText });
    const wait = addBubble("bot", `<p class="muted">${ico("ai_lab")} Pensando…</p>`);
    btn.disabled = true;
    try {
      const msgs = [{ role: "system", content: system }, ...convo.slice(-10)];
      const answer = await aiChat(msgs);
      convo.push({ role: "assistant", content: answer });
      wait.innerHTML = aiFormat(answer) + `<div class="ai-actions"><button class="link-btn ai-to-log">${ico("notebook")} Guardar en la Bitácora</button></div>`;
      wait.querySelector(".ai-to-log").onclick = () => aiSaveToLog(shown || userText, answer, saveContext);
    } catch (e) {
      convo.pop();
      wait.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(e.message)}</p>`;
    } finally {
      btn.disabled = false;
    }
  }

  ta.onkeydown = (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); form.requestSubmit(); } };
  host.querySelector(".ai-reset").onclick = () => { convo.length = 0; thread.innerHTML = ""; };
  host.querySelectorAll("[data-q]").forEach(b => {
    b.onclick = () => {
      const q = quick[Number(b.dataset.q)];
      if (q.run) return q.run({ send, addBubble, thread, ta });
      if (q.needsText) { ta.placeholder = q.placeholder || ta.placeholder; ta.focus(); host._pending = q; return; }
      const val = (x) => (typeof x === "function" ? x() : x) || "";
      send(val(q.prompt), val(q.instruction), q.shown ? val(q.shown) : q.label);
    };
  });
  // Si hay un atajo «necesita texto» pendiente, su instrucción acompaña al siguiente envío.
  form.onsubmit = (e) => {
    e.preventDefault();
    const t = ta.value; ta.value = "";
    const p = host._pending; host._pending = null;
    send(t, p ? (typeof p.instruction === "function" ? p.instruction() : p.instruction) : "");
  };
  return { send, addBubble };
}

/* Guarda una respuesta en la Bitácora como borrador para que el usuario la complete. */
function aiSaveToLog(question, answer, moduleId) {
  state.progress.calibration_notes.unshift({
    date: new Date().toISOString(),
    module: moduleId || null,
    context: "Consulta a la IA",
    cue: question.slice(0, 400),
    hypothesis: answer.replace(/[#*]/g, "").replace(/\s+/g, " ").slice(0, 500),
    lesson: "",
    outcome: "Parcial"
  });
  persistProgress();
  toast("Bitácora", "Guardado. Compruébalo en la vida real y actualiza el resultado.", "good", "notebook");
}

/* ---------- Vista «Pregúntale a la IA» ---------- */

function renderAiView(ws) {
  const mode = state.aiMode || "deduce";
  const m = AI_MODES[mode];
  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">${ico("ai_lab")} Pregúntale a la IA · Groq</span>
      <h2>Laboratorio de deducción</h2>
      <p class="muted small" style="margin-top:6px;">Cuéntale lo que viste y la IA lo analiza como Sherlock y L: hechos, hipótesis con probabilidades y qué comprobar. También te explica significados y te da ejemplos.</p>
    </div>
    <div id="ai-settings-host">${aiSettingsHtml()}</div>
    <div class="ai-modes">${Object.entries(AI_MODES).map(([id, x]) => `<button class="chip ${id === mode ? "active" : ""}" data-mode="${id}">${ico(x.icon)} ${esc(x.label)}</button>`).join("")}</div>
    <div class="card" id="ai-chat"></div>`;
  aiBindSettings(ws.querySelector("#ai-settings-host"), () => renderAiView(ws));
  ws.querySelectorAll("[data-mode]").forEach(b => { b.onclick = () => { state.aiMode = b.dataset.mode; renderAiView(ws); }; });
  aiMountChat(ws.querySelector("#ai-chat"), {
    system: `${AI_BASE_RULES}\n\nModo: ${m.label}. ${m.instruction}`,
    placeholder: m.placeholder,
    intro: "Consejo: describe solo lo que viste (hechos) y el contexto. Puedes seguir preguntando sobre la misma respuesta."
  });
}

/* ---------- Etapa «IA» dentro de cada técnica ---------- */

function stageAi(body, mod, pillar) {
  const practice = AI_MODULE_PRACTICE[mod.id] || AI_PILLAR_PRACTICE[pillar.id] || AI_PILLAR_PRACTICE.sherlock;
  body.innerHTML = `<div id="ai-settings-host">${aiSettingsHtml()}</div><div class="card" id="ai-chat"></div><div class="card" id="ai-drill" style="display:none;"></div>`;
  aiBindSettings(body.querySelector("#ai-settings-host"), () => stageAi(body, mod, pillar));
  const system = `${AI_BASE_RULES}\n\n${aiModuleContext(mod, pillar)}`;
  aiMountChat(body.querySelector("#ai-chat"), {
    system,
    saveContext: mod.id,
    placeholder: practice.placeholder,
    intro: `Pregunta lo que quieras sobre «${esc(mod.title)}», o usa un atajo:`,
    quick: [
      { label: practice.label, icon: pillar.icon || "target", needsText: true, placeholder: practice.placeholder,
        instruction: practice.instruction || "Aplica ESTA técnica al caso que cuenta el usuario, paso a paso, siguiendo su protocolo. Señala qué hizo bien y qué se le escapa." },
      { label: "Explícamelo más fácil", icon: "bulb", prompt: `Explícame «${mod.title}» como si tuviera 12 años, con una comparación de la vida diaria.` },
      { label: "Dame 3 ejemplos reales", icon: "sparkles", prompt: `Dame 3 ejemplos cotidianos y concretos de «${mod.title}»: en el trabajo, en casa y en la calle o en internet.` },
      { label: "Ponme un reto nuevo", icon: "target", run: () => aiDrill(body.querySelector("#ai-drill"), mod, system) },
      { label: "Corrige mi deducción", icon: "check", needsText: true, placeholder: "Escribe lo que viste y lo que dedujiste. La IA te dice qué está bien, qué es un salto y qué te falta comprobar.",
        instruction: "El usuario te da una observación y su deducción. Corrígela con amabilidad: ## Lo que está bien, ## Saltos sin pruebas, ## Hipótesis que se le escaparon, ## Cómo comprobarlo. Pon una nota de 0 a 10." }
    ]
  });
}

/* Retos generados por la IA, con el mismo formato que los de la app.
   opts: count (1 o una ronda), level (facil|medio|dificil), focus (texto en el que centrarse). */
const AI_LEVELS = {
  facil: "FÁCIL: escena clara con una pista evidente y errores fáciles de descartar.",
  medio: "MEDIO: dos o tres pistas, una de ellas distractora, y errores típicos creíbles.",
  dificil: "DIFÍCIL: pistas sutiles, una explicación inocente muy plausible y errores típicos muy tentadores; exige aplicar el protocolo con cuidado."
};

async function aiDrill(host, mod, system, opts = {}) {
  const { count = 1, level = "medio", focus = "" } = opts;
  if (!aiHasKey()) { toast("IA", "Primero pon tu clave de Groq en la pestaña IA de esta técnica.", "", "lock"); return; }
  host.style.display = "";
  host.innerHTML = `<p class="muted">${ico("ai_lab")} ${count > 1 ? `Creando una ronda de ${count} retos…` : "Creando un reto nuevo…"}</p>`;
  host.scrollIntoView({ behavior: "smooth", block: "nearest" });
  const shape = `"scenario" (2-3 frases, escena cotidiana concreta), "question" (pregunta corta), "options" (array de 3 respuestas: la correcta y dos errores típicos creíbles, de longitud parecida), "correct_index" (0, 1 o 2, varía la posición), "explanation" (2-3 frases: por qué es la correcta y qué error enseñan las otras)`;
  const ask = `Crea ${count > 1 ? `${count} retos nuevos, distintos entre sí (contextos variados: trabajo, familia, calle, internet, viajes)` : "UN reto nuevo"} para practicar «${mod.title}», distinto de los ejemplos de la teoría.
Nivel ${AI_LEVELS[level] || AI_LEVELS.medio}
${focus ? `Céntrate en esto: ${focus}\n` : ""}Devuelve SOLO un objeto JSON con la clave "items": un array de objetos con ${shape}.`;
  try {
    const d = await aiChat([{ role: "system", content: system }, { role: "user", content: ask }],
      { json: true, maxTokens: count > 1 ? 3200 : 1000, temperature: 0.9 });
    const items = (Array.isArray(d?.items) ? d.items : d?.scenario ? [d] : [])
      .filter(x => x && x.scenario && Array.isArray(x.options) && x.options.length >= 2);
    if (!items.length) throw new AiError("Los retos no vinieron completos. Pide otros.");
    aiQuizPlay(host, items, { mod, system, opts });
  } catch (e) {
    host.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(e.message)}</p>`;
  }
}

function aiQuizPlay(host, items, ctx) {
  let k = 0, hits = 0;
  const levelName = { facil: "fácil", medio: "medio", dificil: "difícil" }[ctx.opts.level || "medio"];
  const paint = () => {
    const d = items[k];
    const correct = Math.max(0, Math.min(d.options.length - 1, Number(d.correct_index) || 0));
    const order = d.options.map((o, i) => i).sort(() => Math.random() - 0.5);
    host.innerHTML = `
      <div class="ai-quiz-head">
        <span class="level-pill">${ico("sparkles")} Reto de la IA · nivel ${levelName}${items.length > 1 ? ` · ${k + 1} de ${items.length}` : ""}</span>
        ${items.length > 1 ? `<span class="muted small">Aciertos: <b>${hits}</b></span>` : ""}
      </div>
      <p class="scenario" style="margin-top:10px;">${esc(d.scenario)}</p>
      <p><strong>${esc(d.question || "¿Qué es lo más acertado?")}</strong></p>
      <div class="options">${order.map(i => `<button class="option-btn" data-i="${i}">${esc(d.options[i])}</button>`).join("")}</div>
      <div class="ai-drill-out"></div>`;
    host.querySelectorAll(".option-btn").forEach(b => {
      b.onclick = () => {
        const ok = Number(b.dataset.i) === correct;
        if (ok) hits += 1;
        host.querySelectorAll(".option-btn").forEach(x => {
          x.disabled = true;
          if (Number(x.dataset.i) === correct) x.classList.add("correct");
        });
        if (!ok) b.classList.add("wrong");
        reward(ok, b, { base: 5 });
        persistProgress();
        const last = k + 1 >= items.length;
        host.querySelector(".ai-drill-out").innerHTML = `
          <div class="explanation ${ok ? "good" : "bad"}">${ok ? "¡Bien visto!" : "No era esa."} ${esc(d.explanation || "")}</div>
          ${last && items.length > 1 ? `<div class="gain">${ico(hits === items.length ? "trophy" : "chart")} Ronda terminada: ${hits} de ${items.length}. ${hits === items.length ? "¡Perfecta! Sube de nivel." : hits >= items.length * 0.6 ? "Bien. Repasa la explicación de los fallos." : "Vuelve a las cartas y repite en nivel más fácil."}</div>` : ""}
          <div class="row-actions" style="margin-top:10px;">
            ${last ? `
              <button class="btn-primary" data-again="${ctx.opts.level || "medio"}">${ico("dice")} ${items.length > 1 ? "Otra ronda" : "Otro reto"}</button>
              ${ctx.opts.level !== "dificil" ? `<button class="btn-secondary" data-again="dificil">${ico("flame")} Más difícil</button>` : ""}
              ${ctx.opts.level !== "facil" ? `<button class="btn-secondary" data-again="facil">${ico("bulb")} Más fácil</button>` : ""}`
            : `<button class="btn-primary" id="ai-quiz-next">${ico("check")} Siguiente</button>`}
          </div>`;
        const nx = host.querySelector("#ai-quiz-next");
        if (nx) nx.onclick = () => { k += 1; paint(); };
        host.querySelectorAll("[data-again]").forEach(a => {
          a.onclick = () => aiDrill(host, ctx.mod, ctx.system, { ...ctx.opts, level: a.dataset.again });
        });
      };
    });
  };
  paint();
}

/* ---------- «Profundiza con la IA» en cada sección de una técnica ----------
   Cada sección (Esencia, Reto, Cartas, Misión, Enséñalo) tiene sus propios atajos,
   construidos con el contenido de esa técnica y con lo que el usuario está viendo. */

function aiCurrentCard(mod) {
  const i = Math.min((state.cardIndex || {})[mod.id] || 0, mod.theory.length - 1);
  return { i, text: mod.theory[i] };
}

function aiCurrentDrill(mod) {
  const list = drillsOf(mod);
  return list[((state.drillIndices || {})[mod.id] || 0) % list.length];
}

function aiSiblingTitles(mod, pillar) {
  return pillar.modules.filter(m => m.id !== mod.id).map(m => `«${m.title}»`).slice(0, 14).join(", ");
}

const AI_SECTIONS = {
  hook: {
    title: "Profundiza la idea con la IA",
    sub: "Entiende por qué funciona, de dónde viene y dónde la vas a usar.",
    quick: (mod, pillar, quiz, system) => [
      { label: "Explícamelo con una analogía", icon: "bulb", prompt: () => `Explícame la idea central de «${mod.title}» con dos analogías de la vida diaria y luego en una frase sencilla. Idea: ${mod.essence}` },
      { label: "¿Por qué funciona? La ciencia", icon: "brain", prompt: () => `¿Por qué funciona «${mod.title}»? Explica el mecanismo psicológico o científico de fondo, qué estudios o autores lo apoyan (solo si estás seguro) y cuáles son sus límites. Puedes extenderte hasta 350 palabras.` },
      { label: "Un caso real famoso", icon: "detective", prompt: () => `Cuéntame un caso real y documentado (historia, crimen, espionaje, negocios o deporte) donde se vea «${mod.title}» en acción: qué pasó, qué se observó o decidió y qué lección deja. Si no conoces uno seguro, dilo y pon un ejemplo verosímil marcado como inventado.` },
      { label: "¿Dónde la usaré esta semana?", icon: "calendar", needsText: true, placeholder: "Cuéntame tu semana: trabajo, estudios, familia, planes, gente que vas a ver…",
        instruction: () => `Con lo que cuenta el usuario de su semana, señala 4 momentos concretos donde puede aplicar «${mod.title}», qué hacer exactamente en cada uno (siguiendo el protocolo) y qué apuntar después.` },
      { label: "Mapa mental de la técnica", icon: "compass", prompt: () => `Haz un mapa mental en texto de «${mod.title}»: idea central, 4-5 ramas (qué es, cómo se hace, señales, errores, ética) con 2-3 puntos cada una, y cómo se conecta con otras técnicas de su mundo: ${aiSiblingTitles(mod, pillar)}.` }
    ]
  },
  cards: {
    title: "Profundiza esta carta con la IA",
    sub: "Los botones usan la carta que tienes delante. Cambia de carta y vuelve a pulsar.",
    quick: (mod, pillar, quiz, system) => [
      { label: "Más ejemplos de esta carta", icon: "sparkles", shown: () => `Más ejemplos de la carta ${aiCurrentCard(mod).i + 1}`,
        prompt: () => `Dame 4 ejemplos nuevos y concretos (trabajo, casa, calle e internet) de esta carta de «${mod.title}». Para cada uno: la escena en 1-2 frases y qué se observa o se deduce. Carta: «${aiCurrentCard(mod).text}»` },
      { label: "Profundiza la carta", icon: "telescope", shown: () => `Profundiza la carta ${aiCurrentCard(mod).i + 1}`,
        prompt: () => `Profundiza esta carta de «${mod.title}»: ## Matices que no dice, ## Qué dice la investigación (autores o estudios solo si estás seguro), ## Cuándo NO se cumple, ## Un ejercicio de 5 minutos para practicarla. Carta: «${aiCurrentCard(mod).text}». Puedes extenderte hasta 350 palabras.` },
      { label: "Explícamela más fácil", icon: "bulb", shown: () => `Explícame más fácil la carta ${aiCurrentCard(mod).i + 1}`,
        prompt: () => `Explícame esta carta como si tuviera 12 años, con una comparación de la vida diaria y una frase para recordarla: «${aiCurrentCard(mod).text}»` },
      { label: "Pregúntame sobre esta carta", icon: "question", run: () => aiDrill(quiz, mod, system, { count: 3, level: "medio", focus: `comprobar si se entendió esta carta: «${aiCurrentCard(mod).text}»` }) },
      { label: "Truco para recordarla", icon: "sh_mind_palace", shown: () => `Truco para recordar la carta ${aiCurrentCard(mod).i + 1}`,
        prompt: () => `Crea un truco de memoria para esta carta: una imagen mental exagerada para el palacio de la memoria, una sigla o rima corta y una pregunta de repaso. Carta: «${aiCurrentCard(mod).text}»` }
    ]
  },
  drill: {
    title: "Más entrenamiento con la IA",
    sub: "Retos nuevos de esta técnica a tu nivel, rondas completas y explicaciones a fondo.",
    quick: (mod, pillar, quiz, system) => [
      { label: "Reto fácil", icon: "bulb", run: () => aiDrill(quiz, mod, system, { level: "facil" }) },
      { label: "Reto medio", icon: "target", run: () => aiDrill(quiz, mod, system, { level: "medio" }) },
      { label: "Reto difícil", icon: "flame", run: () => aiDrill(quiz, mod, system, { level: "dificil" }) },
      { label: "Ronda de 5 retos", icon: "swords", run: () => aiDrill(quiz, mod, system, { count: 5, level: "medio" }) },
      { label: "Más retos como este", icon: "repeat", run: () => { const d = aiCurrentDrill(mod); aiDrill(quiz, mod, system, { count: 3, level: "medio", focus: `la misma habilidad que este reto, con escenas distintas: «${d.scenario}» → «${d.question}»` }); } },
      { label: "Explícame este reto a fondo", icon: "search", shown: "Explícame a fondo el reto que tengo delante",
        prompt: () => { const d = aiCurrentDrill(mod); return `Explícame a fondo este reto de «${mod.title}». Escenario: «${d.scenario}». Pregunta: «${d.question}». Respuesta correcta: «${d.options[d.correct_index]}». Otras opciones: «${d.options.filter((o, i) => i !== d.correct_index).join("» / «")}». Explica: ## El razonamiento paso a paso (qué pista mirar primero), ## Por qué fallan las otras opciones (qué error de pensamiento representan), ## Cómo reconocer este patrón la próxima vez.`; } }
    ]
  },
  mission: {
    title: "Personaliza la misión con la IA",
    sub: "Adapta los pasos a tu vida, sube la dificultad o prepara un plan de entrenamiento.",
    quick: (mod, pillar, quiz, system) => {
      const practice = AI_MODULE_PRACTICE[mod.id] || AI_PILLAR_PRACTICE[pillar.id] || AI_PILLAR_PRACTICE.sherlock;
      return [
        { label: "Adapta la misión a mi día", icon: "map", needsText: true, placeholder: "¿Dónde vas a estar hoy, con quién y cuánto tiempo tienes?",
          instruction: () => `Adapta la misión de campo de «${mod.title}» a lo que cuenta el usuario. Reescribe los pasos del protocolo para su día concreto (dónde, con quién, cuándo), con una forma de comprobar cada uno y qué apuntar en la Bitácora. Seguro, discreto y ético.` },
        { label: "Plan de 7 días", icon: "calendar", prompt: () => `Diseña un plan de entrenamiento de 7 días para dominar «${mod.title}», de 10-15 minutos al día, de menos a más difícil, basado en su protocolo. Para cada día: ejercicio, dónde hacerlo y cómo saber si lo hiciste bien. Puedes extenderte hasta 400 palabras.` },
        { label: "Una variante más difícil", icon: "flame", prompt: () => `Dame una versión avanzada de la misión de campo de «${mod.title}» para alguien que ya hizo la básica: 5 pasos más exigentes, cómo medir el progreso y un error nuevo que puede aparecer al subir de nivel.` },
        { label: "Hoja de registro", icon: "clipboard", prompt: () => `Crea una hoja de registro sencilla para la misión de «${mod.title}»: los campos que debo apuntar (con un ejemplo rellenado en cada uno) y 3 preguntas para revisar al final del día.` },
        { label: "¿Cómo evito las trampas?", icon: "warning", prompt: () => `Para cada uno de estos errores típicos de «${mod.title}», explica cómo darme cuenta de que lo estoy cometiendo y qué hacer en su lugar: ${(mod.errors || []).map(e => `«${e}»`).join(" ")}` },
        { label: practice.label, icon: pillar.icon || "target", needsText: true, placeholder: practice.placeholder,
          instruction: () => practice.instruction || `Aplica ESTA técnica al caso que cuenta el usuario, paso a paso, siguiendo su protocolo. Señala qué hizo bien y qué se le escapa.` }
      ];
    }
  },
  teach: {
    title: "Mejora tu explicación con la IA",
    sub: "Enseñar es la mejor prueba de que lo sabes. La IA te evalúa y te pone a prueba.",
    quick: (mod, pillar, quiz, system) => [
      { label: "Evalúa mi explicación", icon: "check", run: ({ send }) => {
        const t = (document.getElementById("teach-text")?.value || "").trim();
        if (t.length < 30) { toast("IA", "Escribe primero tu explicación (al menos un par de frases).", "", "cap"); return; }
        send(`Mi explicación de «${mod.title}»: «${t}»`, `Evalúa la explicación del usuario comparándola con la teoría y el protocolo de la técnica: ## Nota de 0 a 10, ## Lo que está bien, ## Lo que falta o es inexacto, ## Tu ejemplo es bueno porque… / mejóralo así, ## Una versión mejorada con sus propias palabras (máximo 120 palabras). Sé amable y concreto.`, "Evalúa mi explicación");
      } },
      { label: "Hazme preguntas de alumno", icon: "question", prompt: () => `Hazme de alumno curioso y algo escéptico: plantéame 3 preguntas difíciles sobre «${mod.title}» (una de «¿y si…?», una de «¿cómo sabes que no es otra cosa?» y una de ética). No las respondas: espera mis respuestas y luego corrígelas.` },
      { label: "Resumen para recordarla", icon: "scroll", prompt: () => `Resume «${mod.title}» para repasarla en 1 minuto: una frase, 5 puntos clave, el error más peligroso y una pregunta de autoevaluación.` },
      { label: "Ejemplo de buena explicación", icon: "cap", prompt: () => `Escribe un ejemplo de buena explicación de «${mod.title}» para un amigo, de unas 120 palabras, con un ejemplo cotidiano. Después indica en 3 puntos qué la hace buena, para que yo escriba la mía con mis palabras.` },
      { label: "Conéctala con otras técnicas", icon: "compass", prompt: () => `¿Cómo se combina «${mod.title}» con otras técnicas de su mundo (${aiSiblingTitles(mod, pillar)})? Elige las 3 más útiles y da un ejemplo de cómo usarlas juntas en una misma situación.` }
    ]
  }
};

function aiSectionTools(host, mod, pillar, section) {
  const cfg = AI_SECTIONS[section];
  if (!host || !cfg) { if (host) host.innerHTML = ""; return; }
  if (!state.aiToolsOpen) state.aiToolsOpen = {};
  const open = state.aiToolsOpen[section] === true;
  const hasKey = aiHasKey();
  host.innerHTML = `
    <details class="card ai-tools" ${open ? "open" : ""}>
      <summary>
        <span class="ai-tools-ico">${ico("ai_lab")}</span>
        <span><b>${esc(cfg.title)}</b><br><span class="muted small">${esc(cfg.sub)}</span></span>
      </summary>
      ${hasKey ? "" : `<div class="ai-tools-nokey">${ico("lock")} Para usar estos botones pon tu clave gratis de Groq (se guarda solo en este dispositivo). <button class="btn-secondary btn-sm" id="ai-tools-setup">${ico("ai_lab")} Configurar la IA</button></div>`}
      <div class="ai-tools-quiz" style="display:none;"></div>
      <div class="ai-tools-chat"></div>
    </details>`;
  const det = host.querySelector("details");
  det.ontoggle = () => { state.aiToolsOpen[section] = det.open; };
  const setup = host.querySelector("#ai-tools-setup");
  if (setup) setup.onclick = () => { state.moduleStage[mod.id] = "ai"; renderModuleView(document.getElementById("workspace")); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const system = `${AI_BASE_RULES}\n\n${aiModuleContext(mod, pillar)}\n\nEl usuario está en la sección «${section}» de la técnica y quiere profundizar.`;
  const quiz = host.querySelector(".ai-tools-quiz");
  aiMountChat(host.querySelector(".ai-tools-chat"), {
    system,
    saveContext: mod.id,
    placeholder: `Pregunta lo que quieras sobre esta parte de «${mod.title}»…`,
    quick: cfg.quick(mod, pillar, quiz, system)
  });
}
