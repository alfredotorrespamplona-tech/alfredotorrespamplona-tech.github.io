/* ---------- Buscador: encuentra cualquier técnica, carta, caso o juego ----------
   Búsqueda local (sin acentos, por raíces de palabra y con pesos por sección) y,
   si no lo encuentras, búsqueda con IA: describes lo que buscas con tus palabras
   y la IA te dice en qué técnica y sección está. */

const SRCH_STOP = new Set("de la el los las un una unos unas y o u que en a para con por como del al se lo le mi me es son quiero busco buscar tecnica tecnicas modulo donde esta cual algo sobre cuando hay mas muy cosa cosas eso esto ese esta este".split(" "));

const SRCH_VIEWS = [
  { view: "brains", icon: "books", name: "Pregúntale a tus repositorios", kw: "repositorio repositorios repos cerebros cerebro segundo tercer apuntes notas carpetas biblioteca preguntar preguntas fuentes temas archivos locales" },
  { view: "plans", icon: "calendar", name: "Planes de 21 días", kw: "plan planes cambiar vida 21 dias meta habitos mision diario seguimiento objetivo ansiedad calma pareja trabajo dinero amigos limites" },
  { view: "now", icon: "warning", name: "Lo necesito ahora", kw: "ahora urgente ayuda emergencia nervios ansiedad pelea discusion humillacion decir que no prisa estafa dormir perdon publico bloqueado que digo" },
  { view: "tests", icon: "clipboard", name: "Tests y plan de acción", kw: "test tests prueba examen cuestionario diagnostico resultado plan accion persuasion negociacion pnl imaginacion como soy puntuacion debilidades fortalezas" },
  { view: "dojo", icon: "pillar_negotiation", name: "Simulador de persuasión y negociación", kw: "simulador practicar rol conversacion jefe cliente casero negociar convencer persuadir regatear aumento venta dialogo entrenar" },
  { view: "breath", icon: "pj_breathing_physiology", name: "Respira: ejercicios con conteo", kw: "respirar respiracion aire conteo circulo temporizador ansiedad calma nervios dormir kegel inverso pelvis suelo pelvico musculo pc testicular sacro orbita dantian eyaculacion precoz ereccion durar mas excitacion sexual energia kung fu tantra pareja vibracion" },
  { view: "calib", icon: "cal_game", name: "Juego de calibración", kw: "calibracion seguridad porcentaje probabilidad brier confianza exceso prediccion" },
  { view: "memory", icon: "sh_mind_palace", name: "Gimnasio de memoria", kw: "memoria palacio mental recordar kim caras numeros nombres" },
  { view: "senses", icon: "pillar_senses", name: "Gimnasio de los sentidos", kw: "sentidos vista oido olfato gusto tacto colores sonidos" },
  { view: "reprog", icon: "pillar_reprog", name: "Laboratorio de reprogramación", kw: "reprogramacion reprogramar mente mentalidad victima esclavo abundancia riqueza dinero creencias alter ego test agente hipnosis autohipnosis pnl sugestiones submodalidades programa" },
  { view: "voice", icon: "sound", name: "Laboratorio de voz", kw: "voz tono tonalidad ritmo volumen velocidad pausas entonacion oratoria hablar en publico microfono analizador partitura metronomo persuasion locutor muletillas presentacion emociones emocion caras cara expresiones faciales gestos avatar sonrisa calido firme entusiasta espejo" },
  { view: "imagery", icon: "pillar_imagery", name: "Gimnasio de imaginación", kw: "imaginacion imaginar visualizacion visualizar creativa dragon escenas sesiones guiadas viveza afantasia" },
  { view: "simulator", icon: "detective", name: "Casos", kw: "casos crimen pistas simulador detective reales practica" },
  { view: "verbal", icon: "speech", name: "Laboratorio verbal", kw: "frases trampa palabras declaraciones lenguaje verbal mentira" },
  { view: "flash", icon: "bolt", name: "Flash de microseñales", kw: "flash microexpresiones rapido 200 ms escenas" },
  { view: "challenges", icon: "swords", name: "Arena 60 s", kw: "arena contrarreloj vidas preguntas rapidas" },
  { view: "forensic", icon: "cards", name: "Tarjetas de repaso", kw: "tarjetas repaso anki memoria espaciada estudiar" },
  { view: "silent", icon: "mute", name: "Sin audio", kw: "observacion silencio video lenguaje corporal" },
  { view: "ai", icon: "ai_lab", name: "Pregúntale a la IA", kw: "ia inteligencia artificial groq deducir preguntar chat" },
  { view: "guide", icon: "compass", name: "Guía: mitos, hábitos y ética", kw: "mitos etica habitos guia niveles pupilas brazos cruzados" },
  { view: "log", icon: "notebook", name: "Bitácora", kw: "bitacora diario observaciones apuntar registro" },
  { view: "stats", icon: "chart", name: "Desempeño", kw: "estadisticas progreso desempeño logros xp" },
  { view: "surprise", icon: "dice", name: "Reto sorpresa", kw: "sorpresa azar aleatorio" }
];

const SRCH_TYPES = [
  { id: "all", name: "Todo" },
  { id: "mod", name: "Técnicas" },
  { id: "case", name: "Casos" },
  { id: "game", name: "Juegos y secciones" }
];

function srchNorm(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function srchStem(t) {
  if (t.length > 6) return t.slice(0, Math.max(5, t.length - 3));
  return t.length > 3 ? t.replace(/(es|s)$/, "") : t;
}

function srchTerms(q) {
  return [...new Set(srchNorm(q).split(/[^a-z0-9ñ]+/).filter(t => t.length > 1 && !SRCH_STOP.has(t)))].map(t => ({ raw: t, stem: srchStem(t) }));
}

let srchIndexCache = null;

/* Cada entrada: dónde está (técnica + sección), su texto y su peso. */
function srchIndex() {
  if (srchIndexCache) return srchIndexCache;
  const out = [];
  const add = (o) => out.push({ ...o, norm: srchNorm(o.text) });
  for (const pillar of state.curriculum.pillars) {
    for (const mod of pillar.modules) {
      const base = { type: "mod", mod, pillar };
      add({ ...base, where: "Título", stage: "hook", text: mod.title, w: 10 });
      const easy = typeof prOf === "function" && prOf(mod.id);
      if (easy) add({ ...base, where: "En palabras sencillas", stage: "train", text: `${easy.n}. ${easy.c} ${easy.e || ""} ${easy.m}`, w: 6 });
      if (mod.essence) add({ ...base, where: "La idea en una frase", stage: "hook", text: mod.essence, w: 5 });
      if (mod.purpose) add({ ...base, where: "Para qué sirve", stage: "hook", text: `${mod.purpose} ${mod.when || ""}`, w: 4, about: true });
      if (mod.author) add({ ...base, where: "Autor", stage: "hook", text: mod.author, w: 3, about: true });
      (mod.theory || []).forEach((t, k) => add({ ...base, where: `Carta ${k + 1}`, stage: "cards", card: k, text: t, w: 3 }));
      (mod.protocol || []).forEach((t, k) => add({ ...base, where: `Misión · paso ${k + 1}`, stage: "mission", text: t, w: 2 }));
      (mod.errors || []).forEach((t, k) => add({ ...base, where: `Trampa ${k + 1}`, stage: "mission", text: t, w: 2 }));
      drillsOf(mod).forEach((d, k) => add({ ...base, where: `Reto ${k + 1}`, stage: "drill", drill: k, text: `${d.scenario} ${d.question}`, w: 1 }));
      (mod.sources || []).forEach(t => add({ ...base, where: "Fuentes", stage: "cards", card: mod.theory.length - 1, text: t, w: 1.5 }));
    }
  }
  (state.cases || []).forEach((c, i) => {
    add({ type: "case", c, i, where: "Título", text: `${c.title} ${c.difficulty}`, w: 10 });
    add({ type: "case", c, i, where: "Pistas", text: (c.clues || []).join(" "), w: 2 });
    add({ type: "case", c, i, where: "Explicación", text: `${c.debrief || ""} ${c.source || ""}`, w: 2 });
  });
  const games = [
    ...(typeof MEM_GAMES !== "undefined" ? MEM_GAMES.map(g => ({ g, kind: "memory" })) : []),
    ...(typeof SEN_GAMES !== "undefined" ? SEN_GAMES.map(g => ({ g, kind: "senses" })) : [])
  ];
  games.forEach(({ g, kind }) => add({ type: "game", g, kind, where: kind === "memory" ? "Gimnasio de memoria" : "Gimnasio de los sentidos", text: `${g.name} ${g.sub || ""} ${g.tip || ""}`, w: 6 }));
  SRCH_VIEWS.forEach(v => add({ type: "view", v, where: "Sección de la app", text: `${v.name} ${v.kw}`, w: 6 }));
  miEntries().forEach(v => { add({ type: "view", v, where: miEntryOf(v), text: v.name, w: 10 }); add({ type: "view", v, where: "De qué trata", text: v.kw, w: 5, about: true }); if (v.k) add({ type: "view", v, where: "También se busca como", text: v.k, w: 12 }); });
  srchIndexCache = out;
  return out;
}

function srchKey(e) {
  if (e.type === "mod") return `mod:${e.mod.id}`;
  if (e.type === "case") return `case:${e.c.id}`;
  if (e.type === "game") return `game:${e.kind}:${e.g.id}`;
  return `view:${e.v.view}${e.v.page ? `/${e.v.page}` : ""}`;
}

/* Devuelve resultados agrupados por destino, con las secciones donde aparece cada término. */
function srchRun(q, type = "all") {
  const terms = srchTerms(q);
  if (!terms.length) return [];
  const phrase = srchNorm(q).trim();
  const groups = new Map();
  for (const e of srchIndex()) {
    const t = e.type === "view" ? "game" : e.type;
    if (type !== "all" && t !== type) continue;
    let hit = 0;
    const found = [];
    for (const term of terms) {
      const re = new RegExp(`(^|[^a-z0-9ñ])${term.stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`);
      if (re.test(e.norm)) { hit += 1; found.push(term.raw); }
      else if (term.stem.length >= 5 && e.norm.includes(term.stem)) { hit += 0.6; found.push(term.raw); }
    }
    if (!hit) continue;
    const key = srchKey(e);
    if (!groups.has(key)) groups.set(key, { key, entry: e, termsFound: new Set(), score: 0, spots: [] });
    const g = groups.get(key);
    found.forEach(f => g.termsFound.add(f));
    const bonus = phrase.length > 4 && e.norm.includes(phrase) ? 2 : 1;
    g.score += e.w * hit * bonus;
    g.spots.push({ e, hit: hit * e.w * bonus, found });
  }
  const res = [...groups.values()].map(g => {
    const cover = g.termsFound.size / terms.length;
    g.spots.sort((a, b) => b.hit - a.hit);
    return { ...g, cover, final: Math.min(g.score, 40) * cover * cover };
  });
  return res.filter(r => r.cover >= (terms.length > 2 ? 0.5 : 0.99) || r.final > 6).sort((a, b) => b.final - a.final || b.spots[0].hit - a.spots[0].hit).slice(0, 30);
}

function srchSnippet(text, terms) {
  const n = srchNorm(text);
  let pos = -1;
  for (const t of terms) { const p = n.indexOf(t.stem); if (p >= 0 && (pos < 0 || p < pos)) pos = p; }
  const start = Math.max(0, pos - 60);
  let snip = (start > 0 ? "…" : "") + text.slice(start, start + 200) + (start + 200 < text.length ? "…" : "");
  // Resalta (sobre el texto ya escapado) las palabras que empiezan por cada raíz.
  let html = esc(snip);
  const plain = srchNorm(html);
  const marks = [];
  for (const t of terms) {
    const re = new RegExp(`${t.stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[a-z0-9ñ]*`, "g");
    let m;
    while ((m = re.exec(plain))) marks.push([m.index, m.index + m[0].length]);
  }
  marks.sort((a, b) => b[0] - a[0]);
  let last = Infinity;
  for (const [a, b] of marks) {
    if (b > last) continue;
    html = html.slice(0, a) + "<mark>" + html.slice(a, b) + "</mark>" + html.slice(b);
    last = a;
  }
  return html;
}

function srchOpen(e, spot) {
  sfx("click");
  if (e.type === "mod") {
    const s = spot || e;
    state.moduleStage[e.mod.id] = s.stage || "hook";
    if (s.stage === "cards") { state.cardIndex = state.cardIndex || {}; state.cardIndex[e.mod.id] = s.card || 0; }
    if (s.stage === "drill" && s.drill !== undefined) { state.drillIndices[e.mod.id] = s.drill; }
    go("module", { activeModuleId: e.mod.id, expandedPillar: e.pillar.id });
  } else if (e.type === "case") {
    go("simulator", { caseIndex: e.i, caseFilter: "todos" });
  } else if (e.type === "game") {
    if (e.kind === "memory") go("memory", { memGameId: e.g.id, memCircuit: null });
    else go("senses", { senFocus: e.g.sense });
  } else {
    go(e.v.view, ["fear", "mind", "brains"].includes(e.v.view) ? { miPage: e.v.page || "" } : {});
  }
}

function srchCardHtml(r, terms, idx) {
  const e = r.entry;
  let icon, title, crumb, color;
  if (e.type === "mod") {
    icon = e.mod.icon; title = e.mod.title; color = e.pillar.color;
    crumb = `${ico(e.pillar.icon)} ${esc(shortName(e.pillar))} · ${esc(e.mod.level || "")}`;
  } else if (e.type === "case") {
    icon = "detective"; title = e.c.title; color = "#14b8a6";
    crumb = `${ico("detective")} Casos · ${esc(e.c.difficulty || "")}`;
  } else if (e.type === "game") {
    icon = e.g.icon; title = e.g.name; color = e.kind === "memory" ? "#14b8a6" : "#e0a800";
    crumb = `${ico(e.kind === "memory" ? "sh_mind_palace" : "pillar_senses")} ${esc(e.where)}`;
  } else {
    icon = e.v.icon; title = e.v.name; color = "#9b6bff";
    crumb = e.v.page ? `${ico(e.v.view === "mind" ? MX_ICON : MI_ICON)} ${miEntryOf(e.v)}` : `${ico("home")} Sección de la app`;
  }
  const spots = r.spots.filter((s, k, arr) => arr.findIndex(x => x.e.where === s.e.where) === k).slice(0, 4);
  const best = spots[0];
  return `
    <div class="srch-result" style="--tc:${esc(color || "#9b6bff")}">
      <button class="srch-main" data-r="${idx}" data-s="0">
        <span class="srch-ico">${ico(icon)}</span>
        <span class="srch-body">
          <span class="srch-crumb">${crumb}</span>
          <span class="srch-title">${esc(title)}</span>
          ${best && best.e.where !== "Título" && best.e.where !== "Sección de la app" ? `<span class="srch-snip"><b>${esc(best.e.where)}:</b> ${srchSnippet(best.e.text, terms)}</span>` : ""}
        </span>
      </button>
      ${e.type === "mod" && spots.length > 1 ? `<div class="srch-spots"><span class="muted small">Aparece en:</span> ${spots.map((s, k) => `<button class="chip" data-r="${idx}" data-s="${k}">${esc(s.e.where)}</button>`).join("")}</div>` : ""}
    </div>`;
}

function renderSearchView(ws) {
  const q = state.searchQuery || "";
  const type = state.searchType || "all";
  const total = state.curriculum.pillars.reduce((a, p) => a + p.modules.length, 0);
  ws.innerHTML = `
    <section class="mem-hero">
      <div class="mem-hero-ico">${ico("search")}</div>
      <div>
        <span class="level-pill">Buscador · ${total} técnicas · ${(state.cases || []).length} casos · juegos y secciones</span>
        <h2>¿Qué técnica buscas?</h2>
        <p class="muted">Escribe una palabra, una idea o un autor y te digo en qué mundo, técnica y sección está (carta, reto o misión). Si no sabes cómo se llama, descríbelo con tus palabras y pregunta a la IA.</p>
      </div>
    </section>
    <div class="card srch-box">
      <div class="srch-input-row">
        <input class="search-input srch-input" id="srch-q" type="search" autocomplete="off" placeholder="Ej.: mentira, sonrisa, Ekman, memoria, negociar, rumores…" value="${esc(q)}" />
        <button class="btn-primary" id="srch-ai-btn">${ico("ai_lab")} Buscar con IA</button>
      </div>
      <div class="srch-types">${SRCH_TYPES.map(t => `<button class="chip ${t.id === type ? "active" : ""}" data-type="${t.id}">${esc(t.name)}</button>`).join("")}</div>
      <div class="srch-examples"><span class="muted small">Prueba:</span> ${["mentira", "microexpresiones", "Ekman", "negociar", "rumores", "memoria", "manipulación", "estrategia", "olfato", "probabilidad"].map(x => `<button class="chip chip-sm" data-ex="${esc(x)}">${esc(x)}</button>`).join("")}</div>
    </div>
    <div id="srch-ai"></div>
    <div id="srch-results"></div>
  `;
  const input = document.getElementById("srch-q");
  const paintResults = () => {
    const val = input.value;
    state.searchQuery = val;
    const host = document.getElementById("srch-results");
    const terms = srchTerms(val);
    if (!terms.length) {
      host.innerHTML = `<p class="muted srch-empty">${ico("bulb")} Escribe al menos una palabra. Atajo: pulsa <b>/</b> en cualquier pantalla para abrir el buscador.</p>`;
      return;
    }
    const res = srchRun(val, state.searchType || "all");
    host.innerHTML = res.length
      ? `<p class="muted small srch-count">${res.length}${res.length === 30 ? "+" : ""} resultado${res.length === 1 ? "" : "s"} para «${esc(val)}»</p>${res.map((r, i) => srchCardHtml(r, terms, i)).join("")}`
      : `<div class="card srch-none"><p>${ico("question")} No hay resultados exactos para «${esc(val)}».</p><p class="muted small">Prueba con otra palabra o pulsa <b>Buscar con IA</b>: entiende descripciones como «cuando alguien sonríe al mentir» o «saber si un rumor es verdad».</p></div>`;
    host.querySelectorAll("[data-r]").forEach(b => {
      b.onclick = () => { const r = res[Number(b.dataset.r)]; srchOpen(r.entry, r.spots[Number(b.dataset.s)]?.e); };
    });
  };
  let timer = null;
  input.oninput = () => { clearTimeout(timer); timer = setTimeout(paintResults, 120); };
  input.onkeydown = (e) => { if (e.key === "Enter" && e.ctrlKey) document.getElementById("srch-ai-btn").click(); };
  ws.querySelectorAll("[data-type]").forEach(b => {
    b.onclick = () => {
      state.searchType = b.dataset.type;
      ws.querySelectorAll("[data-type]").forEach(x => x.classList.toggle("active", x === b));
      paintResults();
    };
  });
  ws.querySelectorAll("[data-ex]").forEach(b => { b.onclick = () => { input.value = b.dataset.ex; paintResults(); input.focus(); }; });
  document.getElementById("srch-ai-btn").onclick = () => srchAi(document.getElementById("srch-ai"), input.value);
  paintResults();
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
}

/* ---------- Búsqueda con IA ---------- */

function srchCatalog(q) {
  const lines = [];
  for (const p of state.curriculum.pillars) for (const m of p.modules) lines.push(`${m.id} | ${shortName(p)} | ${m.title}`);
  (state.cases || []).forEach(c => lines.push(`${c.id} | Casos | ${c.title}`));
  SRCH_VIEWS.forEach(v => lines.push(`view:${v.view} | Sección | ${v.name}`));
  miEntries().forEach(v => lines.push(`view:${v.view}${v.page ? `/${v.page}` : ""} | ${miEntryOf(v)} | ${v.name}`));
  // Las técnicas que más se parecen en la búsqueda local llevan además su idea clave.
  const near = srchRun(q, "mod").slice(0, 10).map(r => `${r.entry.mod.id}: ${r.entry.mod.essence || ""}`);
  return { lines, near };
}

async function srchAi(host, q) {
  q = (q || "").trim();
  if (q.length < 3) { toast("Buscador", "Describe primero lo que buscas (unas palabras o una frase).", "", "search"); return; }
  if (!aiHasKey()) {
    host.innerHTML = `<div class="card srch-ai-card"><p>${ico("lock")} Para buscar con IA pon tu clave gratis de Groq en <b>Pregúntale a la IA</b> → Ajustes (se guarda solo en este dispositivo).</p><button class="btn-secondary btn-sm" id="srch-ai-setup">${ico("ai_lab")} Ir a la IA</button></div>`;
    document.getElementById("srch-ai-setup").onclick = () => go("ai");
    return;
  }
  host.innerHTML = `<div class="card srch-ai-card"><p class="muted">${ico("ai_lab")} Buscando en todo el contenido…</p></div>`;
  const byId = new Map();
  for (const p of state.curriculum.pillars) for (const m of p.modules) byId.set(m.id, { type: "mod", mod: m, pillar: p });
  (state.cases || []).forEach((c, i) => byId.set(c.id, { type: "case", c, i }));
  SRCH_VIEWS.forEach(v => byId.set(`view:${v.view}`, { type: "view", v }));
  miEntries().forEach(v => byId.set(`view:${v.view}${v.page ? `/${v.page}` : ""}`, { type: "view", v }));
  let data;
  try {
    if (aiIsDemo()) {
      data = { results: srchRun(q).filter(r => r.entry.type !== "game").slice(0, 3).map(r => ({ id: r.entry.type === "mod" ? r.entry.mod.id : r.entry.type === "case" ? r.entry.c.id : `view:${r.entry.v.view}`, why: "(Demo) Coincide con tus palabras. Con una clave real, la IA entiende descripciones." })), tip: "(Demo) Pon tu clave de Groq para búsquedas por significado." };
    } else {
      const { lines, near } = srchCatalog(q);
      data = await aiChat([
        { role: "system", content: `Eres el buscador de «Cold Reading Lab». Tu único trabajo es decir en qué técnica, caso o sección de la app está lo que busca el usuario. Solo puedes elegir ids del catálogo; nunca inventes ids. Responde en español sencillo.` },
        { role: "user", content: `Catálogo (id | mundo | título):\n${lines.join("\n")}\n\nIdeas clave de algunas técnicas parecidas:\n${near.join("\n")}\n\nEl usuario busca: «${q}»\n\nDevuelve SOLO un objeto JSON: {"results": [hasta 5 objetos {"id": id exacto del catálogo, "why": "1 frase: por qué encaja y qué encontrará allí"}], ordenados del más al menos relevante, "tip": "1 frase: por dónde empezar o qué combinar"}. Si nada encaja, results vacío y explica en tip qué técnica se acerca más.` }
      ], { json: true, maxTokens: 900, temperature: 0.2 });
    }
  } catch (e) {
    host.innerHTML = `<div class="card srch-ai-card"><p class="ai-err">${ico("warning")} ${esc(e.message)}</p></div>`;
    return;
  }
  const results = (Array.isArray(data?.results) ? data.results : []).map(r => ({ ...r, e: byId.get(String(r.id || "").trim()) })).filter(r => r.e).slice(0, 5);
  host.innerHTML = `
    <div class="card srch-ai-card">
      <h3>${ico("ai_lab")} La IA cree que lo que buscas está aquí</h3>
      ${results.length ? results.map((r, i) => {
        const e = r.e;
        const title = e.type === "mod" ? e.mod.title : e.type === "case" ? e.c.title : e.v.name;
        const where = e.type === "mod" ? `${shortName(e.pillar)} · ${e.mod.level || ""}` : e.type === "case" ? "Casos" : "Sección de la app";
        const icon = e.type === "mod" ? e.mod.icon : e.type === "case" ? "detective" : e.v.icon;
        return `<button class="srch-main srch-ai-hit" data-ai="${i}">
          <span class="srch-ico">${ico(icon)}</span>
          <span class="srch-body"><span class="srch-crumb">${i === 0 ? `${ico("star")} Mejor coincidencia · ` : ""}${esc(where)}</span><span class="srch-title">${esc(title)}</span><span class="srch-snip">${esc(r.why || "")}</span></span>
        </button>`;
      }).join("") : `<p class="muted">No encontró una técnica que encaje exactamente.</p>`}
      ${data?.tip ? `<p class="muted small srch-tip">${ico("bulb")} ${esc(data.tip)}</p>` : ""}
    </div>`;
  host.querySelectorAll("[data-ai]").forEach(b => { b.onclick = () => srchOpen(results[Number(b.dataset.ai)].e); });
}

/* Atajo global: «/» o Ctrl+K abren el buscador desde cualquier pantalla. */
window.addEventListener("keydown", (e) => {
  const tag = (e.target && e.target.tagName) || "";
  if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;
  if (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
    e.preventDefault();
    if (typeof go === "function" && state.curriculum) go("search");
  }
});
