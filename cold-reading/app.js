const state = {
  curriculum: null,
  forensicCards: [],
  cases: [],
  verbalLab: { markers: [], items: [] },
  reference: null,
  progress: { completed_modules: [], drill_results: {}, calibration_notes: [] },
  activeView: "home",
  activeModuleId: null,
  activePillar: "sherlock",
  moduleStage: {},
  combo: 0,
  lastXp: null,
  forensicIndex: 0,
  forensicReveal: false,
  forensicFilter: "",
  caseIndex: 0,
  verbalIndex: 0,
  sidebarFilter: "",
  expandedPillar: "sherlock",
  drillIndices: {}
};

const STORAGE_KEY = "cold_reading_progress_v1";
const MASTERY_KEYS = ["named", "unnamed", "applied", "taught"];
const MASTERY_LABELS = {
  named: "Estrella 1: entrenar la técnica de principio a fin o superar un reto",
  unnamed: "Estrella 2: reconocerla sin ver su nombre (Arena o Sorpresa)",
  applied: "Estrella 3: usarla en la vida real (Bitácora)",
  taught: "Estrella 4: explicarla con tus palabras"
};

/* ---------- Utilidades ---------- */

function ico(name, cls = "") {
  const n = String(name || "sparkles").replace(/[^a-z0-9_]/gi, "") || "sparkles";
  if (n.startsWith("face_") && typeof vzFaceSvg === "function") return `<span class="ico ico-face${cls ? " " + cls : ""}" aria-hidden="true">${vzFaceSvg(n.slice(5), { size: 64, bg: false })}</span>`;
  return `<img class="ico${cls ? " " + cls : ""}" src="icons/ui/${n}.webp" alt="" aria-hidden="true" draggable="false">`;
}

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* El módulo para adultos solo entra en sorteos, rutas y totales cuando la persona ya dijo que tiene 18 o más. */
function pillarLocked(p) { return p.id === "sexual" && !rsAdult(); }
function openPillars() { return state.curriculum.pillars.filter(p => !pillarLocked(p)); }

function allModules() {
  return openPillars().flatMap(p => p.modules.map(m => ({ ...m, pillarId: p.id, pillarName: p.name, pillarColor: p.color, pillarIcon: p.icon })));
}

function shortName(pillar) {
  const parts = pillar.name.split(": ");
  return parts[1] || pillar.name;
}

function roman(pillar) {
  return pillar.name.split(":")[0];
}

function pc(color) {
  return `--pc:${esc(color || "#9b6bff")};`;
}

function levelNum(mod) {
  return (mod.level || "").match(/Nivel (\d)/)?.[1] || "?";
}

function findModule(id) {
  for (const p of state.curriculum.pillars) {
    for (const m of p.modules) {
      if (m.id === id) return { pillar: p, mod: m };
    }
  }
  return null;
}

function drillsOf(mod) {
  return mod.drills && mod.drills.length ? mod.drills : [mod.drill];
}

function ensureProgressShape() {
  const p = state.progress;
  p.completed_modules = p.completed_modules || [];
  p.drill_results = p.drill_results || {};
  p.calibration_notes = p.calibration_notes || [];
  p.mastery = p.mastery || {};
  p.teachbacks = p.teachbacks || {};
  p.case_results = p.case_results || {};
  p.verbal_stats = p.verbal_stats || { total: 0, perfect: 0, hits: 0, misses: 0 };
  p.game = Object.assign({
    bonus_xp: 0,
    best_combo: 0,
    streak: { count: 0, last: null, best: 0 },
    achievements: [],
    daily: { day: null, counters: {}, claimed: [] },
    sound: true,
    visited: [],
    cards_seen: {},
    missions: {},
    surprise_wins: 0
  }, p.game || {});
}

/* ---------- Dominio (4 niveles) ---------- */

function getMastery(modId) {
  return state.progress.mastery[modId] || {};
}

function masteryCount(modId) {
  const m = getMastery(modId);
  return MASTERY_KEYS.filter(k => m[k]).length;
}

function setMastery(modId, key) {
  if (!state.progress.mastery[modId]) state.progress.mastery[modId] = {};
  const already = state.progress.mastery[modId][key];
  state.progress.mastery[modId][key] = true;
  if (masteryCount(modId) === 4 && !state.progress.completed_modules.includes(modId)) {
    state.progress.completed_modules.push(modId);
  }
  return !already;
}

function doneIn(mods) { return mods.filter(m => state.progress.completed_modules.includes(m.id)).length; }

function masteryDots(modId) {
  const m = getMastery(modId);
  return `<span class="mini-dots" title="${MASTERY_KEYS.map(k => `${MASTERY_LABELS[k]}: ${m[k] ? "sí" : "no"}`).join(" · ")}">${MASTERY_KEYS.map(k => `<i class="${m[k] ? "on" : ""}">${ico("star")}</i>`).join("")}</span>`;
}

function masteryStars(modId) {
  const m = getMastery(modId);
  return `<span class="stars">${MASTERY_KEYS.map(k => `<span class="star ${m[k] ? "on" : ""}" title="${esc(MASTERY_LABELS[k])}${m[k] ? " (conseguida)" : ""}">${ico("star")}</span>`).join("")}</span>`;
}

/* ---------- Carga ---------- */

async function fetchJson(url) {
  try {
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function init() {
  const [curriculum, progress, cards, cases, verbal, reference, practica, lecciones] = await Promise.all([
    fetchJson("data/curriculum.json"),
    fetchJson("api/progress"),
    fetchJson("data/forensic_cards.json"),
    fetchJson("data/cases.json"),
    fetchJson("data/verbal_lab.json"),
    fetchJson("data/reference.json"),
    fetchJson("data/practica.json"),
    fetchJson("data/lecciones.json")
  ]);

  state.curriculum = curriculum;
  pickProgress(progress);
  ensureProgressShape();
  state.forensicCards = cards || [];
  state.cases = cases || [];
  state.verbalLab = verbal || { markers: [], items: [] };
  state.reference = reference;
  state.practica = practica || {};
  state.lecciones = lecciones || {};

  const firstModule = state.curriculum.pillars[0]?.modules[0];
  if (firstModule) state.activeModuleId = firstModule.id;
  const resumed = restorePosition();
  state.lastXp = computeXp();

  bindShellActions();
  autosaveInit();
  navRestoring = true;
  try { go(state.activeView); } finally { navRestoring = false; }
  navInit();
  if (resumed) toast("Sigues donde lo dejaste", resumed.title, "", "save");
  const fab = document.getElementById("btn-home-fab");
  if (fab) fab.onclick = () => { sfx("click"); go("home"); };
  d10Popup();
}

function go(view, extra = {}) {
  if (state.arenaTimer) {
    clearInterval(state.arenaTimer);
    state.arenaTimer = null;
  }
  memClear();
  if (typeof imgHush === "function") imgHush();
  if (typeof vzHush === "function") vzHush();
  prHush();
  document.onkeydown = null;
  state.activeView = view;
  Object.assign(state, extra);
  if (view === "module") {
    const found = findModule(state.activeModuleId);
    const visited = state.progress.game.visited;
    if (found && !visited.includes(found.pillar.id)) visited.push(found.pillar.id);
  }
  document.getElementById("app-shell").classList.remove("menu-open");
  renderSidebar();
  renderWorkspace();
  window.scrollTo({ top: 0 });
  navPush();
  updateHomeFab();
  pfSync();
}

/* ---------- Botón «atrás» del móvil: vuelve a la pantalla anterior ----------
   Cada pantalla (vista, técnica, pilar y sección de la técnica) se anota en el historial del
   navegador. Así el botón atrás del teléfono vuelve a donde estabas en vez de cerrar la app.
   Primero cierra lo que esté abierto (ventana o menú); en la Base, pide pulsar otra vez para salir. */
let navRestoring = false;

function navSnap() {
  const s = { v: state.activeView, m: state.activeModuleId, p: state.activePillar, e: state.expandedPillar };
  if (state.activeView === "module" && state.activeModuleId) s.s = stageOf(state.activeModuleId);
  if (["fear", "mind", "brains"].includes(state.activeView)) s.f = state.miPage || "";
  return s;
}

function navPush() {
  if (state.progress && state.curriculum) saveSoon();
  if (navRestoring || !window.history || !history.pushState) return;
  const cur = history.state && history.state.crl;
  const snap = navSnap();
  if (cur && JSON.stringify(cur) === JSON.stringify(snap)) return;
  history.pushState({ crl: snap }, "");
}

function navRestore(snap) {
  navRestoring = true;
  try {
    if (snap.m && snap.s) state.moduleStage[snap.m] = snap.s;
    go(snap.v, { activeModuleId: snap.m, activePillar: snap.p, expandedPillar: snap.e, miPage: snap.f || "" });
  } finally {
    navRestoring = false;
  }
}

function navInit() {
  if (!window.history || !history.pushState) return;
  history.replaceState({ crlGuard: true }, "");
  history.pushState({ crl: navSnap() }, "");
  window.addEventListener("popstate", (ev) => {
    const root = document.getElementById("modal-root");
    const shell = document.getElementById("app-shell");
    if (rsIsOpen()) { rsAskClose(); history.pushState({ crl: navSnap() }, ""); return; }
    if (root && root.children.length) {
      const closer = root.querySelector("#br-close, .about-close, .modal-x");
      if (closer) closer.click(); else root.innerHTML = "";
      history.pushState({ crl: navSnap() }, "");
      return;
    }
    if (shell.classList.contains("menu-open")) {
      shell.classList.remove("menu-open");
      history.pushState({ crl: navSnap() }, "");
      return;
    }
    const st = ev.state || {};
    if (st.crl) {
      navRestore(st.crl);
      return;
    }
    if (state.activeView !== "home") {
      navRestoring = true;
      try { go("home"); } finally { navRestoring = false; }
      history.pushState({ crl: navSnap() }, "");
      return;
    }
    toast("¿Quieres salir?", "Pulsa atrás otra vez para cerrar la app.", "", "home");
  });
}

function updateHomeFab() {
  const fab = document.getElementById("btn-home-fab");
  if (fab) fab.classList.toggle("show", state.activeView !== "home");
}

function bindShellActions() {
  document.querySelectorAll("#topbar-nav .nav-pill[data-view]").forEach(btn => {
    btn.onclick = () => { if (btn.dataset.view === "daily") d10Popup(true); else go(btn.dataset.view, { planPick: "", planList: false, nowOpen: "", testOpen: "", testResult: "", dojoOpen: "", miPage: "" }); };
  });
  document.getElementById("btn-menu").onclick = (e) => {
    e.stopPropagation();
    document.getElementById("app-shell").classList.toggle("menu-open");
  };
  document.querySelector(".main-area").addEventListener("click", () => {
    document.getElementById("app-shell").classList.remove("menu-open");
  });
  const soundBtn = document.getElementById("btn-sound");
  const paintSound = () => { soundBtn.innerHTML = ico(state.progress.game.sound ? "sound" : "mute"); };
  paintSound();
  soundBtn.onclick = () => {
    state.progress.game.sound = !state.progress.game.sound;
    paintSound();
    sfx("click");
    saveSoon();
  };
  document.getElementById("sidebar-filter").oninput = (e) => {
    state.sidebarFilter = e.target.value.toLowerCase().trim();
    renderSidebar();
  };
  // Enter en el filtro lateral abre el buscador completo con esa búsqueda.
  document.getElementById("sidebar-filter").onkeydown = (e) => {
    if (e.key === "Enter" && e.target.value.trim()) go("search", { searchQuery: e.target.value.trim() });
  };

  document.getElementById("btn-keys").onclick = () => { sfx("click"); openKeysVault(); };

  document.getElementById("btn-export-anki").onclick = async () => {
    const statusEl = document.getElementById("export-status");
    statusEl.textContent = "Generando Cold_Reading_Mastery.apkg...";
    try {
      const res = await fetch("api/export-anki", { method: "POST", body: "{}" });
      const data = await res.json();
      statusEl.textContent = data.exported ? `Exportado: ${data.exported}` : "Error al exportar";
    } catch {
      statusEl.textContent = "Exportación Anki solo disponible con el servidor local.";
    }
  };

  document.getElementById("btn-backup-export").onclick = () => {
    const blob = new Blob([JSON.stringify(state.progress, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cold-reading-progreso-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    document.getElementById("export-status").textContent = "Respaldo descargado.";
  };

  document.getElementById("btn-backup-import").onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const statusEl = document.getElementById("export-status");
    try {
      const data = JSON.parse(await file.text());
      if (typeof data !== "object" || !Array.isArray(data.completed_modules)) throw new Error("formato");
      state.progress = data;
      ensureProgressShape();
      await persistProgress();
      statusEl.textContent = "Progreso restaurado.";
      go(state.activeView);
    } catch {
      statusEl.textContent = "Archivo no válido: no se restauró nada.";
    }
    e.target.value = "";
  };
}

/* ---------- Guardado automático ----------
   El progreso vive en el dispositivo (localStorage) y, si existe, también en el servidor local.
   - Cada copia lleva su hora de guardado (updated_at): al abrir se usa la más reciente.
   - Se guarda también dónde estabas (vista, técnica, sección, reto, carta y pasos de misión).
   - Además de en cada acierto o avance, se guarda al cambiar de pantalla y siempre que la app
     pasa a segundo plano o se cierra (visibilitychange / pagehide), para no perder nada. */
const SAVE_DELAY = 700;
let saveTimer = null;
let saveWarned = false;

function readLocalProgress(key = STORAGE_KEY) {
  try {
    const raw = localStorage.getItem(key);
    const data = raw ? JSON.parse(raw) : null;
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}

function pickProgress(server) {
  const local = readLocalProgress();
  const stamp = (x) => Number(x && x.updated_at) || 0;
  state.serverOk = Boolean(server);
  if (server && local) {
    if (stamp(local) > stamp(server)) {
      state.progress = local;
      postProgress();
    } else {
      // Gana el servidor: guarda la copia del dispositivo aparte por si acaso.
      const rawLocal = JSON.stringify(local);
      if (rawLocal !== JSON.stringify(server)) {
        try { localStorage.setItem(STORAGE_KEY + "_prev", rawLocal); } catch { /* sin espacio */ }
      }
      state.progress = server;
    }
  } else if (server || local) {
    state.progress = server || local;
  }
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress)); } catch { /* sin espacio */ }
}

function snapPosition() {
  state.progress.resume = {
    view: state.activeView,
    module: state.activeModuleId,
    pillar: state.activePillar,
    expanded: state.expandedPillar,
    stages: state.moduleStage,
    drills: state.drillIndices,
    cards: state.cardIndex || {},
    missions: state.missionChecks || {},
    runs: state.drillRuns || {}
  };
}

function restorePosition() {
  const r = state.progress.resume;
  if (!r || typeof r !== "object") return null;
  Object.assign(state.moduleStage, r.stages || {});
  state.drillIndices = Object.assign({}, r.drills || {});
  state.cardIndex = Object.assign({}, r.cards || {});
  state.missionChecks = Object.assign({}, r.missions || {});
  state.drillRuns = Object.assign({}, r.runs || {});
  const found = r.module && findModule(r.module);
  if (!found) return null;
  state.activeModuleId = found.mod.id;
  state.activePillar = found.pillar.id;
  state.expandedPillar = found.pillar.id;
  if (r.view !== "module") return null;
  state.activeView = "module";
  return found.mod;
}

function writeLocal() {
  snapPosition();
  state.progress.updated_at = Date.now();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
    return true;
  } catch {
    if (!saveWarned) {
      saveWarned = true;
      toast("No se pudo guardar en el dispositivo", "Falta espacio. Descarga un respaldo en Ajustes para no perder tu avance.", "bad", "warning");
    }
    return false;
  }
}

function postProgress() {
  if (!state.serverOk) return Promise.resolve();
  return fetch("api/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(state.progress)
  }).catch(() => { /* sin servidor: el dispositivo es la fuente de verdad */ });
}

// Guardado silencioso poco después de cada cambio (posición, cartas, pasos de misión, borradores).
function saveSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    if (writeLocal()) postProgress();
  }, SAVE_DELAY);
}

// Guardado inmediato al salir o pasar a segundo plano.
function flushSave() {
  clearTimeout(saveTimer);
  saveTimer = null;
  if (!state.progress || !state.curriculum) return;
  writeLocal();
  if (state.serverOk && navigator.sendBeacon) {
    try { navigator.sendBeacon("api/progress", new Blob([JSON.stringify(state.progress)], { type: "application/json" })); } catch { /* nada */ }
  }
}

function showSaved() {
  let el = document.getElementById("save-ind");
  if (!el) {
    el = document.createElement("div");
    el.id = "save-ind";
    el.className = "save-ind";
    el.setAttribute("role", "status");
    el.innerHTML = `${ico("check")} Guardado`;
    document.body.appendChild(el);
  }
  el.classList.add("on");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("on"), 1400);
}

function autosaveInit() {
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushSave(); });
  window.addEventListener("pagehide", flushSave);
  window.addEventListener("beforeunload", flushSave);
  // Pide al navegador que no borre los datos de la app aunque falte espacio.
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persisted().then(ok => ok || navigator.storage.persist()).catch(() => {});
  }
}

async function persistProgress() {
  checkQuests();
  checkAchievements();
  clearTimeout(saveTimer);
  saveTimer = null;
  if (writeLocal()) showSaved();
  updateStats();
  const xp = computeXp();
  if (state.lastXp !== null) {
    const delta = xp - state.lastXp;
    if (delta > 0) floatXp(delta);
    const before = levelInfo(state.lastXp).level;
    const after = levelInfo(xp).level;
    if (after > before) setTimeout(() => levelUp(after), 650);
  }
  state.lastXp = xp;
  // Offline / APK / GitHub Pages: el dispositivo (localStorage) es la fuente de verdad.
  await postProgress();
}

/* ---------- XP y niveles ---------- */

const TIERS = [
  { from: 1, name: "Observador", icon: "eye" },
  { from: 5, name: "Lector", icon: "target" },
  { from: 10, name: "Analista", icon: "brain" },
  { from: 15, name: "Perfilador", icon: "detective" },
  { from: 20, name: "Maestro", icon: "crown" }
];

function xpToNext(level) {
  return 100 + (level - 1) * 40;
}

function levelInfo(xp) {
  let level = 1;
  let floor = 0;
  while (xp >= floor + xpToNext(level)) {
    floor += xpToNext(level);
    level += 1;
  }
  const need = xpToNext(level);
  const tier = [...TIERS].reverse().find(t => level >= t.from);
  return { level, into: xp - floor, need, pct: Math.round(((xp - floor) / need) * 100), tier };
}

function computeXp() {
  const p = state.progress;
  const modXp = p.completed_modules.length * 100;
  const drillXp = Object.values(p.drill_results).filter(Boolean).length * 40;
  const flashXp = ((p.flash_stats || {}).correct || 0) * 20;
  const srsXp = Object.keys(p.srs || {}).length * 10;
  const logXp = p.calibration_notes.length * 30;
  const challengeXp = (p.challenge_wins || 0) * 50;
  const masteryXp = Object.keys(p.mastery).reduce((acc, id) => acc + masteryCount(id) * 25, 0);
  const caseXp = Object.values(p.case_results).filter(r => r && r.best === 3).length * 60;
  const verbalXp = (p.verbal_stats.perfect || 0) * 30;
  const bonus = p.game?.bonus_xp || 0;
  return modXp + drillXp + flashXp + srsXp + logXp + challengeXp + masteryXp + caseXp + verbalXp + bonus;
}

function updateStats() {
  const total = allModules().length;
  const xp = computeXp();
  const info = levelInfo(xp);
  const g = state.progress.game;
  const stars = Object.keys(state.progress.mastery).reduce((a, id) => a + masteryCount(id), 0);
  document.getElementById("hud-level").textContent = info.level;
  document.getElementById("hud-ring").style.setProperty("--p", info.pct);
  document.getElementById("rank-label").innerHTML = `${ico(info.tier.icon)} ${esc(info.tier.name)}`;
  document.getElementById("stat-xp").textContent = `${info.into} / ${info.need} XP · total ${xp}`;
  document.getElementById("xp-bar").style.width = `${info.pct}%`;
  document.getElementById("stat-streak").innerHTML = `${ico("flame")} ${liveStreak()} días`;
  const sm = document.getElementById("stat-modules"), done = doneIn(allModules());
  sm.innerHTML = `${ico("check")} ${done}/${total} lecciones`;
  sm.title = `${done} de ${total} lecciones dominadas (con sus 4 estrellas) · ${stars} estrellas`;
  document.getElementById("top-streak").innerHTML = `${ico("flame")} ${liveStreak()}`;
  document.getElementById("top-level").textContent = `Nv ${info.level}`;
}

/* ---------- Motor de juego: racha, combo, misiones, logros ---------- */

function today(offsetDays = 0) {
  return new Date(Date.now() - offsetDays * 86400000).toLocaleDateString("en-CA");
}

function liveStreak() {
  const s = state.progress.game.streak;
  return s.last === today() || s.last === today(1) ? s.count : 0;
}

function dailyState() {
  const g = state.progress.game;
  if (g.daily.day !== today()) g.daily = { day: today(), counters: {}, claimed: [] };
  return g.daily;
}

function touchStreak() {
  const s = state.progress.game.streak;
  if (s.last === today()) return;
  s.count = s.last === today(1) ? s.count + 1 : 1;
  s.last = today();
  s.best = Math.max(s.best || 0, s.count);
}

function track(kind, n = 1, asMax = false) {
  const d = dailyState();
  touchStreak();
  d.counters[kind] = asMax ? Math.max(d.counters[kind] || 0, n) : (d.counters[kind] || 0) + n;
}

function reward(ok, anchorEl, opts = {}) {
  const g = state.progress.game;
  if (anchorEl) state.fxAnchor = anchorEl.getBoundingClientRect();
  if (ok) {
    state.combo += 1;
    g.best_combo = Math.max(g.best_combo, state.combo);
    track("correct");
    track("combo", state.combo, true);
    let bonus = opts.base ?? 10;
    if (opts.hint) bonus = Math.round(bonus / 2);
    if (state.combo >= 3) bonus += state.combo * 5;
    g.bonus_xp += bonus;
    sfx(state.combo >= 3 ? "combo" : "ok");
    if (anchorEl) {
      anchorEl.classList.add("pop");
      burst(anchorEl, state.combo >= 3 ? 70 : 34);
    }
  } else {
    state.combo = 0;
    track("attempt");
    sfx("bad");
    if (anchorEl) anchorEl.classList.add("shake");
  }
  showCombo();
}

const QUEST_POOL = [
  { id: "train", icon: "bolt", text: "Entrena 1 técnica de principio a fin", target: 1, xp: 60 },
  { id: "correct", icon: "target", text: "Acierta 5 retos (cualquier modo)", target: 5, xp: 40 },
  { id: "combo", icon: "flame", text: "Encadena un combo x4", target: 4, xp: 40 },
  { id: "case", icon: "detective", text: "Completa 1 caso", target: 1, xp: 50 },
  { id: "cards", icon: "cards", text: "Repasa 8 tarjetas", target: 8, xp: 30 },
  { id: "verbal", icon: "speech", text: "Analiza 2 declaraciones", target: 2, xp: 30 },
  { id: "arena", icon: "swords", text: "Juega una Arena 60s", target: 1, xp: 40 },
  { id: "theory", icon: "scroll", text: "Desbloquea 6 cartas de teoría", target: 6, xp: 20 },
  { id: "surprise", icon: "dice", text: "Supera 3 retos sorpresa", target: 3, xp: 40 },
  { id: "log", icon: "notebook", text: "Registra una observación real", target: 1, xp: 60 },
  { id: "flash", icon: "bolt", text: "Acierta 3 flash de microseñales", target: 3, xp: 30 },
  { id: "mission", icon: "map", text: "Completa la misión de campo de una técnica", target: 1, xp: 40 },
  { id: "memory", icon: "sh_mind_palace", text: "Supera 2 juegos del Gimnasio de memoria", target: 2, xp: 40 },
  { id: "senses", icon: "pillar_senses", text: "Haz 2 ejercicios o juegos de los sentidos", target: 2, xp: 40 },
  { id: "imagery", icon: "pillar_imagery", text: "Haz 1 sesión guiada o ejercicio de imaginación", target: 1, xp: 40 },
  { id: "reprog", icon: "pillar_reprog", text: "Haz 1 test, ejercicio o día del programa de reprogramación", target: 1, xp: 40 },
  { id: "voice", icon: "sound", text: "Haz 1 toma, partitura, ejercicio o día del reto de voz", target: 1, xp: 40 }
];
const CHEST_XP = 100;

function todaysQuests() {
  let seed = [...today()].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pool = [...QUEST_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

function checkQuests() {
  const d = dailyState();
  const g = state.progress.game;
  const quests = todaysQuests();
  for (const q of quests) {
    if (!d.claimed.includes(q.id) && (d.counters[q.id] || 0) >= q.target) {
      d.claimed.push(q.id);
      g.bonus_xp += q.xp;
      toast("Misión cumplida", `${q.text} · +${q.xp} XP`, "quest", q.icon);
      sfx("quest");
    }
  }
  if (!d.claimed.includes("chest") && quests.every(q => d.claimed.includes(q.id))) {
    d.claimed.push("chest");
    g.bonus_xp += CHEST_XP;
    toast("Cofre diario abierto", `Las 3 misiones de hoy · +${CHEST_XP} XP`, "quest", "gift");
    setTimeout(() => confetti(), 300);
  }
}

const ACHIEVEMENTS = [
  { id: "first_hit", icon: "target", name: "Primer acierto", desc: "Acierta tu primer reto", test: p => Object.values(p.drill_results).some(Boolean) || (p.game.daily.counters.correct || 0) > 0 },
  { id: "combo5", icon: "flame", name: "En llamas", desc: "Combo x5", test: p => p.game.best_combo >= 5 },
  { id: "combo10", icon: "comet", name: "Imparable", desc: "Combo x10", test: p => p.game.best_combo >= 10 },
  { id: "streak3", icon: "calendar", name: "Constancia", desc: "3 días seguidos", test: p => (p.game.streak.best || 0) >= 3 },
  { id: "streak7", icon: "calendar", name: "Semana perfecta", desc: "7 días seguidos", test: p => (p.game.streak.best || 0) >= 7 },
  { id: "explorer", icon: "compass", name: "Explorador", desc: "Visita los 6 mundos", test: p => p.game.visited.length >= 6 },
  { id: "star10", icon: "star", name: "Coleccionista", desc: "Gana 10 estrellas", test: p => Object.keys(p.mastery).reduce((a, id) => a + masteryCount(id), 0) >= 10 },
  { id: "master1", icon: "medal", name: "Primera maestría", desc: "Una técnica con las 4 estrellas", test: p => p.completed_modules.length >= 1 },
  { id: "master10", icon: "trophy", name: "Maestro de 10", desc: "10 técnicas con las 4 estrellas", test: p => p.completed_modules.length >= 10 },
  { id: "teacher", icon: "cap", name: "Profesor", desc: "Enseña una técnica", test: p => Object.values(p.mastery).some(m => m.taught) },
  { id: "field", icon: "notebook", name: "Trabajo de campo", desc: "Primera observación real", test: p => p.calibration_notes.length >= 1 },
  { id: "field10", icon: "telescope", name: "Ojo entrenado", desc: "10 observaciones reales", test: p => p.calibration_notes.length >= 10 },
  { id: "case1", icon: "detective", name: "Caso cerrado", desc: "Un caso 3/3", test: p => Object.values(p.case_results).some(r => r && r.best === 3) },
  { id: "case5", icon: "folder", name: "Detective", desc: "5 casos 3/3", test: p => Object.values(p.case_results).filter(r => r && r.best === 3).length >= 5 },
  { id: "verbal1", icon: "speech", name: "Oído fino", desc: "Lectura verbal perfecta", test: p => (p.verbal_stats.perfect || 0) >= 1 },
  { id: "arena1", icon: "swords", name: "Gladiador", desc: "Supera la Arena", test: p => (p.challenge_wins || 0) >= 1 },
  { id: "cards50", icon: "elephant", name: "Memoria de elefante", desc: "50 tarjetas estudiadas", test: p => Object.keys(p.srs || {}).length >= 50 },
  { id: "flash5", icon: "eye", name: "Ojo de halcón", desc: "5 flash acertados", test: p => ((p.flash_stats || {}).correct || 0) >= 5 },
  { id: "surprise10", icon: "dice", name: "Sin red", desc: "10 retos sorpresa", test: p => (p.game.surprise_wins || 0) >= 10 },
  { id: "mem_palace", icon: "sh_mind_palace", name: "Palacio mental", desc: "Nivel 5 en el Palacio de la memoria", test: p => ((p.memory?.games?.palace?.level) || 1) >= 5 },
  { id: "mem_all", icon: "brain", name: "Memoria entrenada", desc: "Supera los 9 juegos de memoria", test: p => MEM_GAMES.every(g => ((p.memory?.games?.[g.id]?.wins) || 0) >= 1) },
  { id: "sen_all", icon: "pillar_senses", name: "Cinco sentidos", desc: "Un ejercicio práctico de cada sentido", test: p => SEN_SENSES.every(s => Object.entries(p.senses?.field || {}).some(([k, v]) => k.startsWith(`${s.id}_`) && v.done > 0)) },
  { id: "calib5", icon: "cal_game", name: "Bien calibrado", desc: "Completa 5 rondas de calibración", test: p => (p.calib?.rounds || 0) >= 5 },
  { id: "calib_sharp", icon: "l_confidence", name: "Superpronosticador", desc: "Brier por debajo de 0,12 en una ronda", test: p => p.calib?.best_brier !== null && p.calib?.best_brier !== undefined && p.calib.best_brier < 0.12 },
  { id: "sen_sharp", icon: "se_sight", name: "Sentidos afilados", desc: "Nivel avanzado (8) en un juego de los sentidos", test: p => Object.values(p.senses?.games || {}).some(g => (g.level || 1) >= 8) },
  { id: "img_first", icon: "pillar_imagery", name: "Primera visión", desc: "Completa una sesión guiada de imaginación", test: p => (p.imagery?.sessions || []).length >= 1 },
  { id: "img_dragon", icon: "im_dragon", name: "Jinete de dragón", desc: "Completa la sesión «Vuela en un dragón»", test: p => (p.imagery?.sessions || []).some(s => s.id === "dragon") },
  { id: "img_ten", icon: "sparkles", name: "Imaginación entrenada", desc: "10 sesiones guiadas de imaginación", test: p => (p.imagery?.sessions || []).length >= 10 },
  { id: "img_rot5", icon: "im_mental_rotation", name: "Mente que gira", desc: "Nivel 5 en «Gira la figura»", test: p => (p.imagery?.rot?.best || 1) >= 5 },
  { id: "rp_tests", icon: "clipboard", name: "Me conozco", desc: "Haz los seis tests de reprogramación", test: p => Object.keys(p.reprog?.tests || {}).length >= 6 },
  { id: "rp_alterego", icon: "rp_ae_intro", name: "Identidad secreta", desc: "Ponle nombre a tu alter ego", test: p => !!(p.reprog?.ae?.nombre || "").trim() },
  { id: "rp_program", icon: "medal", name: "Seis semanas", desc: "Completa los 42 días del programa de reprogramación", test: p => Object.values(p.reprog?.program?.done || {}).filter(Boolean).length >= 42 },
  { id: "vz_first", icon: "se_hearing", name: "Me escucho", desc: "Analiza tu voz por primera vez", test: p => (p.voice?.sessions || []).length >= 1 },
  { id: "vz_scores", icon: "sound", name: "Partitura viva", desc: "Practica 20 partituras de voz distintas", test: p => Object.keys(p.voice?.scores || {}).length >= 20 },
  { id: "vz_faces", icon: "ng_tonality_change", name: "Mil caras", desc: "Practica 12 tonos de voz distintos con su cara", test: p => Object.keys(p.voice?.tones?.practiced || {}).length >= 12 },
  { id: "vz_28", icon: "medal", name: "Voz nueva", desc: "Completa los 28 días del reto de voz", test: p => Object.values(p.voice?.plan?.done || {}).filter(Boolean).length >= 28 },
  { id: "pl_week", icon: "calendar", name: "Una semana entera", desc: "Cierra 7 días de un plan", test: p => Object.values(p.plans?.runs || {}).some(r => (r.days || []).length >= 7) },
  { id: "pl_end", icon: "trophy", name: "Otra persona", desc: "Termina un plan de 21 días", test: p => Object.values(p.plans?.runs || {}).some(r => r.end) },
  { id: "ts_three", icon: "clipboard", name: "Sin engañarme", desc: "Haz tres tests", test: p => Object.values(p.tests || {}).filter(x => x?.h?.length).length >= 3 },
  { id: "dj_deal", icon: "swords", name: "Trato hecho", desc: "Consigue un acuerdo en el simulador", test: p => Object.values(p.dojo?.best || {}).some(x => x >= 80) },
  { id: "dj_all", icon: "trophy", name: "Máquina de la persuasión", desc: "Consigue ocho acuerdos distintos en el simulador", test: p => Object.values(p.dojo?.best || {}).filter(x => x >= 80).length >= 8 }
];
const ACHIEVEMENT_XP = 50;

function checkAchievements() {
  const g = state.progress.game;
  for (const a of ACHIEVEMENTS) {
    if (g.achievements.includes(a.id)) continue;
    let ok = false;
    try { ok = a.test(state.progress); } catch { ok = false; }
    if (!ok) continue;
    g.achievements.push(a.id);
    g.bonus_xp += ACHIEVEMENT_XP;
    toast("Logro desbloqueado", `${a.name} · +${ACHIEVEMENT_XP} XP`, "achv", a.icon);
    sfx("achv");
  }
}

/* ---------- Efectos: XP flotante, combo, toasts, confeti, sonido ---------- */

function floatXp(delta) {
  const layer = document.getElementById("fx-layer");
  const el = document.createElement("div");
  el.className = "xp-float";
  el.textContent = `+${delta} XP`;
  const r = state.fxAnchor;
  const x = r ? r.left + r.width / 2 : window.innerWidth / 2;
  const y = r ? Math.max(40, r.top - 10) : 90;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  layer.appendChild(el);
  state.fxAnchor = null;
  setTimeout(() => el.remove(), 1400);
  const bar = document.getElementById("xp-bar");
  bar.classList.remove("pop");
  void bar.offsetWidth;
  bar.classList.add("pop");
}

function showCombo() {
  const el = document.getElementById("combo-badge");
  if (state.combo >= 2) {
    el.innerHTML = `${ico("flame")} Combo x${state.combo}`;
    el.className = `combo-badge show ${state.combo >= 5 ? "hot" : ""}`;
    void el.offsetWidth;
  } else {
    el.className = "combo-badge";
  }
}

function toast(title, body, kind = "", icon = "") {
  const stack = document.getElementById("toast-stack");
  while (stack.children.length >= 3) stack.firstChild.remove();
  const el = document.createElement("div");
  el.className = `toast ${kind}`;
  el.innerHTML = `${icon ? ico(icon, "toast-ico") : ""}<div><div class="toast-title">${esc(title)}</div><div class="toast-body">${esc(body)}</div></div>`;
  stack.appendChild(el);
  setTimeout(() => el.classList.add("out"), 3200);
  setTimeout(() => el.remove(), 3600);
}

function levelUp(level) {
  const info = levelInfo(computeXp());
  const tierChange = TIERS.find(t => t.from === level);
  const root = document.getElementById("modal-root");
  root.innerHTML = `
    <div class="modal-backdrop" id="lu-backdrop">
      <div class="levelup" role="dialog" aria-label="Subiste de nivel">
        <div class="lu-kicker">${ico("levelup")} ¡Subiste de nivel!</div>
        <div class="ring"><div><span class="ring-num">${level}</span><span class="ring-cap">Nivel</span></div></div>
        <h3>${ico(info.tier.icon)} ${esc(info.tier.name)}</h3>
        <p>${tierChange ? `Nuevo rango desbloqueado: <strong>${esc(tierChange.name)}</strong>.` : `Siguiente nivel en ${info.need - info.into} XP.`}</p>
        <button class="btn-primary" id="lu-ok">¡A por más!</button>
      </div>
    </div>
  `;
  sfx("level");
  confetti();
  const close = () => { root.innerHTML = ""; };
  document.getElementById("lu-ok").onclick = close;
  document.getElementById("lu-backdrop").onclick = (e) => { if (e.target.id === "lu-backdrop") close(); };
  document.getElementById("lu-ok").focus();
}

/* ---------- Ficha «?» de cada técnica: de qué trata, para qué sirve, cuándo se usa y fuentes ---------- */
function openAbout(mod, pillar, ws) {
  const root = document.getElementById("modal-root");
  const brain = (mod.sources || []).filter(s => /^Cerebro\s*·/.test(s)).map(s => s.replace(/^Cerebro\s*·\s*/, ""));
  const hyp = (mod.sources || []).filter(s => /^Cerebro hipnosis\s*·/.test(s)).map(s => s.replace(/^Cerebro hipnosis\s*·\s*/, ""));
  const science = (mod.sources || []).filter(s => !/^Cerebro(\s+hipnosis)?\s*·/.test(s));
  const stars = masteryCount(mod.id);
  root.innerHTML = `
    <div class="modal-backdrop" id="ab-backdrop">
      <div class="about-modal" role="dialog" aria-modal="true" aria-labelledby="ab-title" style="${pc(pillar.color)}">
        <button class="about-close" id="ab-close" aria-label="Cerrar">${ico("cross")}</button>
        <div class="about-head">
          ${ico(mod.icon, "about-ico")}
          <div>
            <div class="crumb">${ico(pillar.icon)} ${esc(shortName(pillar))} · ${esc(mod.level || "")}</div>
            <h3 id="ab-title">${esc(mod.title)}</h3>
          </div>
        </div>
        <div class="about-sec"><h4>${ico("bulb")} De qué trata</h4><p>${esc(mod.essence || mod.theory[0])}</p></div>
        <div class="about-sec"><h4>${ico("target")} Para qué sirve</h4><p>${esc(mod.purpose || "")}</p></div>
        <div class="about-sec"><h4>${ico("calendar")} Cuándo se utiliza</h4><p>${esc(mod.when || "")}</p></div>
        <div class="about-sec"><h4>${ico("cap")} Autor o fuente principal</h4><p>${esc(mod.author || science[0] || "")}</p></div>
        ${science.length || brain.length || hyp.length ? `
          <details class="about-sources">
            <summary>${ico("books")} Todas las fuentes (${science.length + brain.length + hyp.length})</summary>
            ${science.length ? `<p class="muted small">Investigación y libros</p><ul>${science.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
            ${brain.length ? `<p class="muted small">Cerebro «Ciencia de la persuasión»</p><ul>${brain.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
            ${hyp.length ? `<p class="muted small">Cerebro de hipnosis y reprogramación</p><ul>${hyp.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
          </details>` : ""}
        <p class="muted small about-path">Cómo se aprende aquí: ${mod.theory.length} cartas · ${drillsOf(mod).length} retos · misión de ${mod.protocol.length} pasos · enséñalo. Llevas ${stars}/4 estrellas.</p>
        <div class="row-actions">
          <button class="btn-primary" data-ab="drill">${ico("target")} Ponme a prueba</button>
          <button class="btn-secondary" data-ab="cards">${ico("cards")} Ver las cartas</button>
          <button class="btn-secondary" data-ab="ai">${ico("ai_lab")} Pregúntale a la IA</button>
        </div>
      </div>
    </div>`;
  const close = () => { root.innerHTML = ""; document.removeEventListener("keydown", onKey); };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  document.getElementById("ab-close").onclick = close;
  document.getElementById("ab-backdrop").onclick = (e) => { if (e.target.id === "ab-backdrop") close(); };
  root.querySelectorAll("[data-ab]").forEach(b => { b.onclick = () => { close(); setStage(mod, b.dataset.ab, ws); }; });
  document.getElementById("ab-close").focus();
}

/* ---------- Respiración táctica guiada (4-4-6) ---------- */
const BREATH_MODS = ["cl_calm_pressure", "pj_poker_face", "pv_provocation", "cl_loyalty_tests", "cl_fear_f3"];
function openBreathing() { rsOpen("tactica"); }

const CONFETTI_COLORS = ["#ffd23f", "#ff4fa3", "#9b6bff", "#38c6ff", "#3ef08a", "#ff9f1c"];
let confettiParts = [];
let confettiRunning = false;

function reducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function spawnConfetti(x, y, count, spread) {
  for (let i = 0; i < count; i++) {
    const angle = spread ? (Math.random() * Math.PI * 2) : (-Math.PI / 2 + (Math.random() - 0.5) * 1.6);
    const speed = spread ? 2 + Math.random() * 5 : 7 + Math.random() * 9;
    confettiParts.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 4 + Math.random() * 6,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      life: spread ? 45 + Math.random() * 20 : 110 + Math.random() * 40
    });
  }
  if (!confettiRunning) runConfetti();
}

function runConfetti() {
  const canvas = document.getElementById("confetti");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  confettiRunning = true;
  const step = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiParts = confettiParts.filter(p => p.life > 0 && p.y < canvas.height + 20);
    for (const p of confettiParts) {
      p.vy += 0.22;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.min(1, p.life / 20);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
    if (confettiParts.length) requestAnimationFrame(step);
    else {
      canvas.width = canvas.height = 0; // suelta la memoria de la capa
      confettiRunning = false;
    }
  };
  requestAnimationFrame(step);
}

function confetti() {
  if (reducedMotion()) return;
  const w = window.innerWidth;
  spawnConfetti(w * 0.25, window.innerHeight * 0.9, 90, false);
  spawnConfetti(w * 0.75, window.innerHeight * 0.9, 90, false);
}

function burst(el, count = 34) {
  if (reducedMotion() || !el) return;
  const r = el.getBoundingClientRect();
  spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, count, true);
}

let audioCtx = null;
const SFX = {
  ok: [[660, 0.07], [990, 0.1]],
  combo: [[660, 0.05], [880, 0.05], [1320, 0.12]],
  bad: [[200, 0.12], [150, 0.16]],
  level: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.3]],
  achv: [[784, 0.08], [988, 0.08], [1175, 0.18]],
  quest: [[587, 0.08], [880, 0.16]],
  click: [[520, 0.03]],
  flip: [[420, 0.04], [620, 0.05]]
};

function sfx(kind) {
  if (!state.progress.game?.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    batWake(audioCtx);
    let t = audioCtx.currentTime;
    for (const [freq, dur] of SFX[kind] || []) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = kind === "bad" ? "sawtooth" : "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(kind === "bad" ? 0.05 : 0.11, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
      t += dur * 0.85;
    }
    batRest(audioCtx, 1);
  } catch {
    // Sin audio disponible: el juego sigue en silencio
  }
}

/* ---------- Sidebar ---------- */

function moduleMatches(mod, q) {
  if (!q) return true;
  const hay = srchNorm([mod.title, mod.level, mod.essence, ...(mod.theory || []), ...(mod.protocol || []), ...(mod.errors || []), ...(mod.sources || [])].join(" "));
  return srchNorm(q).split(/\s+/).filter(Boolean).every(t => hay.includes(t));
}

function renderSidebar() {
  updateStats();
  document.querySelectorAll("#topbar-nav .nav-pill[data-view]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === state.activeView);
  });

  const nav = document.getElementById("sidebar-nav");
  nav.innerHTML = "";
  const q = state.sidebarFilter;

  sdRender(nav, q);
  for (const pillar of state.curriculum.pillars) {
    const mods = pillar.modules.filter(m => moduleMatches(m, q));
    if (q && !mods.length) continue;

    const group = document.createElement("div");
    group.className = "pillar-group";
    group.style.cssText = pc(pillar.color);
    const isExpanded = Boolean(q) || state.expandedPillar === pillar.id;
    const done = doneIn(pillar.modules), total = pillar.modules.length;

    const header = document.createElement("button");
    header.className = "pillar-header";
    header.innerHTML = `
      <span class="pillar-emoji">${ico(pillar.icon)}</span>
      <span class="pillar-name">${esc(shortName(pillar))}</span>
      <span class="pillar-count" title="${done} de ${total} lecciones dominadas (con sus 4 estrellas)">${done}/${total} ${isExpanded ? "▾" : "▸"}</span>
    `;
    header.onclick = () => {
      const onWorld = state.activeView === "world" && state.activePillar === pillar.id;
      if (onWorld && state.expandedPillar === pillar.id) {
        state.expandedPillar = null;
        renderSidebar();
        return;
      }
      go("world", { activePillar: pillar.id, expandedPillar: pillar.id });
    };
    group.appendChild(header);

    if (isExpanded) {
      const list = document.createElement("div");
      list.className = "pillar-modules";
      for (const mod of mods) {
        const btn = document.createElement("button");
        const isActive = state.activeView === "module" && state.activeModuleId === mod.id;
        btn.className = `module-btn ${isActive ? "active" : ""}`;
        btn.innerHTML = `<span><span class="mod-ico">${ico(mod.icon)}</span>${esc(mod.title)}</span>${masteryDots(mod.id)}`;
        btn.onclick = () => go("module", { activeModuleId: mod.id, expandedPillar: pillar.id });
        list.appendChild(btn);
      }
      group.appendChild(list);
    }
    nav.appendChild(group);
  }
  if (!nav.children.length) {
    nav.innerHTML = `<p class="muted small">Sin resultados para «${esc(q)}».</p>`;
  }
}

/* ---------- Router ---------- */

const VIEWS = {
  home: renderHomeView,
  world: renderWorldView,
  surprise: renderSurpriseView,
  daily: renderDailyView,
  plans: renderPlansView,
  now: renderNowView,
  tests: renderTestsView,
  dojo: renderDojoView,
  breath: renderBreathView,
  cheat: renderCheatView,
  boss: renderBossView,
  levels: renderLevelsView,
  guide: renderGuideView,
  challenges: renderChallengesView,
  routine: renderRoutineView,
  flash: renderFlashTestView,
  memory: renderMemoryView,
  senses: renderSensesView,
  imagery: renderImageryView,
  reprog: renderReprogView,
  fear: renderFearView,
  mind: renderFearView,
  voice: renderVoiceView,
  calib: renderCalibView,
  search: renderSearchView,
  brains: renderReposView,
  silent: renderSilentLabView,
  simulator: renderSimulatorView,
  verbal: renderVerbalLabView,
  forensic: renderForensicView,
  stats: renderStatsView,
  log: renderLogView,
  ai: renderAiView
};

function renderWorkspace() {
  const ws = document.getElementById("workspace");
  const view = VIEWS[state.activeView];
  if (view) {
    view(ws);
    return;
  }
  renderModuleView(ws);
}

/* ---------- Atajos de teclado ---------- */

function bindOptionKeys(container) {
  document.onkeydown = (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    const n = Number(e.key);
    if (n >= 1 && n <= 9) {
      const btn = container.querySelectorAll(".option-btn")[n - 1];
      if (btn && !btn.disabled) btn.click();
    }
  };
}

/* ---------- Base de operaciones (inicio) ---------- */

function suggestModule() {
  const mods = allModules();
  const open = mods.filter(m => masteryCount(m.id) < 4);
  if (!open.length) return mods[0];
  return [...open].sort((a, b) => (masteryCount(b.id) - masteryCount(a.id)) || (levelNum(a) - levelNum(b)))[0];
}

function renderHomeView(ws) {
  const xp = computeXp();
  const info = levelInfo(xp);
  const g = state.progress.game;
  const d = dailyState();
  const quests = todaysQuests();
  const srs = state.progress.srs || {};
  const now = Date.now();
  const due = state.forensicCards.filter(c => srs[c.id] && srs[c.id].due <= now).length;
  const fresh = state.forensicCards.filter(c => !srs[c.id]).length;
  const unsolved = state.cases.filter(c => !(state.progress.case_results[c.id]?.best === 3)).length;
  const next = suggestModule();
  const chestOpen = d.claimed.includes("chest");
  const streak = liveStreak();

  ws.innerHTML = `
    <section class="hero">
      <div class="ring" style="--p:${info.pct}"><div><span class="ring-num">${info.level}</span><span class="ring-cap">Nivel</span></div></div>
      <div>
        <div class="hero-tier">${ico(info.tier.icon)} ${esc(info.tier.name)}</div>
        <h2>Base de operaciones</h2>
        <div class="xp-track"><div class="xp-fill" style="width:${info.pct}%"></div></div>
        <div class="muted small">${info.into} / ${info.need} XP para el nivel ${info.level + 1} · ${xp} XP en total</div>
      </div>
      <div class="hero-stats">
        <div class="stat-bubble"><small>Racha</small>${ico("flame")} ${streak} ${streak === 1 ? "día" : "días"}</div>
        <div class="stat-bubble"><small>Mejor combo</small>${ico("bolt")} x${g.best_combo}</div>
        <div class="stat-bubble"><small>Logros</small>${ico("medal")} ${g.achievements.length}/${ACHIEVEMENTS.length}</div>
      </div>
    </section>

    ${plHomeHtml()}
    ${prHomeHtml()}

    <h3 class="pr-tiles-title">Juega y practica</h3>
    <div class="play-grid">
      <button class="play-tile" style="--tc:#22c08a" id="tile-d10">
        <span class="t-ico">${ico("calendar")}</span>
        <span><span class="t-name">Tus 10 de hoy</span><br><span class="t-sub">10 ejercicios cortos de cada módulo: armar, decir, completar…</span></span>
      </button>
      <button class="play-tile big" style="--tc:#ff4fa3" data-go="surprise">
        <span class="t-badge">combo = +XP</span>
        <span class="t-ico">${ico("dice")}</span>
        <span><span class="t-name">Reto sorpresa</span><br><span class="t-sub">Una escena al azar de cualquier mundo. ¿Qué harías tú?</span></span>
      </button>
      <button class="play-tile" style="--tc:#ff9f1c" data-go="challenges">
        <span class="t-ico">${ico("swords")}</span>
        <span><span class="t-name">Arena 60s</span><br><span class="t-sub">5 preguntas · 3 vidas</span></span>
      </button>
      <button class="play-tile" style="--tc:#38c6ff" data-go="search">
        <span class="t-ico">${ico("search")}</span>
        <span><span class="t-name">Buscador</span><br><span class="t-sub">¿No sabes dónde está una técnica? Búscala (también con IA)</span></span>
      </button>
      <button class="play-tile" style="--tc:#a855f7" data-go="ai">
        <span class="t-ico">${ico("ai_lab")}</span>
        <span><span class="t-name">Pregúntale a la IA</span><br><span class="t-sub">Cuéntale lo que viste y deduce contigo</span></span>
      </button>
      <button class="play-tile" style="--tc:#14b8a6" data-go="simulator">
        <span class="t-badge">${unsolved} abiertos</span>
        <span class="t-ico">${ico("detective")}</span>
        <span><span class="t-name">Casos</span><br><span class="t-sub">Pistas → explicación → qué hacer</span></span>
      </button>
      <button class="play-tile" style="--tc:#1e9bd7" data-go="verbal">
        <span class="t-ico">${ico("speech")}</span>
        <span><span class="t-name">Lab verbal</span><br><span class="t-sub">Caza frases-trampa</span></span>
      </button>
      <button class="play-tile" style="--tc:#14b8a6" data-go="memory">
        <span class="t-badge">9 juegos</span>
        <span class="t-ico">${ico("sh_mind_palace")}</span>
        <span><span class="t-name">Memoria</span><br><span class="t-sub">Palacio mental, Kim, caras y números</span></span>
      </button>
      <button class="play-tile" style="--tc:#e0a800" data-go="senses">
        <span class="t-badge">5 sentidos</span>
        <span class="t-ico">${ico("pillar_senses")}</span>
        <span><span class="t-name">Sentidos</span><br><span class="t-sub">Vista, oído, olfato, gusto y tacto</span></span>
      </button>
      <button class="play-tile" style="--tc:#5ad1e6" data-go="imagery">
        <span class="t-badge">${(state.progress.imagery?.sessions || []).length} sesiones</span>
        <span class="t-ico">${ico("pillar_imagery")}</span>
        <span><span class="t-name">Imaginación</span><br><span class="t-sub">Visualiza con todos los sentidos: del limón al dragón</span></span>
      </button>
      ${mxHomeTile()}
      ${rqHomeTile()}
      ${miHomeTile()}
      <button class="play-tile" style="--tc:#f5b93b" data-go="reprog">
        <span class="t-badge">${Object.keys(state.progress.reprog?.tests || {}).length}/6 tests</span>
        <span class="t-ico">${ico("pillar_reprog")}</span>
        <span><span class="t-name">Reprogramación</span><br><span class="t-sub">Tests, alter ego, programa de 6 semanas y agente de IA</span></span>
      </button>
      <button class="play-tile" style="--tc:#ff7a59" data-go="voice">
        <span class="t-badge">${(state.progress.voice?.sessions || []).length} tomas</span>
        <span class="t-ico">${ico(state.curriculum.pillars.find(p => p.id === "voice")?.icon || "sound")}</span>
        <span><span class="t-name">Voz</span><br><span class="t-sub">Analiza tu voz con el micrófono, partituras y ritmo</span></span>
      </button>
      <button class="play-tile" style="--tc:#9b6bff" data-go="calib">
        <span class="t-badge">${(state.progress.calib?.rounds || 0)} rondas</span>
        <span class="t-ico">${ico("cal_game")}</span>
        <span><span class="t-name">Calibración</span><br><span class="t-sub">¿Cuánto de seguro estás? Demuéstralo</span></span>
      </button>
      <button class="play-tile" style="--tc:#d18a00" data-go="flash">
        <span class="t-ico">${ico("bolt")}</span>
        <span><span class="t-name">Flash</span><br><span class="t-sub">Microseñales en 200 ms</span></span>
      </button>
      <button class="play-tile" style="--tc:#7c4dff" data-go="forensic">
        <span class="t-badge">${due} vencidas</span>
        <span class="t-ico">${ico("cards")}</span>
        <span><span class="t-name">Tarjetas</span><br><span class="t-sub">${fresh} nuevas por descubrir</span></span>
      </button>
      <button class="play-tile" style="--tc:#e0446a" data-go="silent">
        <span class="t-ico">${ico("mute")}</span>
        <span><span class="t-name">Sin audio</span><br><span class="t-sub">60 s de observación pura</span></span>
      </button>
    </div>

    <div class="grid-2 grid-even">
      <div class="card">
        <h3>${ico("clipboard")} Misiones de hoy</h3>
        ${quests.map(q => {
          const have = Math.min(d.counters[q.id] || 0, q.target);
          const done = d.claimed.includes(q.id);
          return `
            <div class="quest ${done ? "done" : ""}">
              <span class="quest-ico">${ico(done ? "check" : q.icon)}</span>
              <div>
                <div class="quest-text">${esc(q.text)}</div>
                <div class="bar ${done ? "ok" : "gold"}"><div style="width:${Math.round((have / q.target) * 100)}%"></div></div>
              </div>
              <span class="quest-xp">${have}/${q.target} · +${q.xp}</span>
            </div>
          `;
        }).join("")}
        <div class="chest ${chestOpen ? "open" : ""}">
          <span class="chest-ico">${ico(chestOpen ? "party" : "gift")}</span>
          <span>${chestOpen ? `Cofre diario abierto (+${CHEST_XP} XP). Vuelve mañana para mantener la racha.` : `Completa las 3 misiones para abrir el cofre: +${CHEST_XP} XP.`}</span>
        </div>
      </div>
      <div class="card" style="${pc(next.pillarColor)}">
        <h3>${ico(next.icon)} Te faltan pocas estrellas</h3>
        <p style="font-size:18px;font-weight:800;">${esc(prName(next))}</p>
        <p class="muted" style="margin:4px 0 10px;">${esc(prIdea(next))}</p>
        ${masteryStars(next.id)}
        <div class="row-actions" style="margin-top:14px;">
          <button class="btn-primary" data-mod="${esc(next.id)}">${ico("bolt")} Abrir técnica</button>
        </div>
        <div class="quick-links">
          <button class="btn-secondary btn-sm" data-go="routine">${ico("stopwatch")} Rutina de 12 min</button>
          <button class="btn-secondary btn-sm" data-go="levels">${ico("ladder")} Ruta por niveles</button>
          <button class="btn-secondary btn-sm" data-go="guide">${ico("compass")} Mitos y ética</button>
        </div>
      </div>
    </div>

    <h3 class="section-title">${ico("globe")} Mundos <span class="muted small">— entra por donde quieras, no hay orden obligatorio</span></h3>
    <div class="world-grid">
      ${sdWorlds()}
      ${state.curriculum.pillars.map(p => {
        const stars = p.modules.reduce((a, m) => a + masteryCount(m.id), 0);
        const max = p.modules.length * 4;
        const pct = Math.round((stars / max) * 100);
        return `
          <button class="world-card" style="${pc(p.color)}" data-world="${esc(p.id)}">
            <div>
              <div class="w-roman">${esc(roman(p))}</div>
              <div class="w-name"><span class="w-ico">${ico(p.icon)}</span> ${esc(shortName(p))}</div>
              <div class="w-meta">${p.modules.length} lecciones · ${doneIn(p.modules)} dominadas · ${ico("star")} ${stars}</div>
            </div>
            <div class="ring" style="--p:${pct}"><span class="ring-num">${pct}%</span></div>
          </button>
        `;
      }).join("")}
    </div>

    <h3 class="section-title">${ico("medal")} Logros <span class="muted small">— ${g.achievements.length} de ${ACHIEVEMENTS.length} · +${ACHIEVEMENT_XP} XP cada uno</span></h3>
    <div class="badge-grid">
      ${ACHIEVEMENTS.map(a => {
        const got = g.achievements.includes(a.id);
        return `<div class="badge ${got ? "unlocked" : "locked"}"><span class="b-ico">${ico(got ? a.icon : "lock")}</span><span class="b-name">${esc(a.name)}</span><span class="b-desc">${esc(a.desc)}</span></div>`;
      }).join("")}
    </div>
  `;

  plHomeBind(ws);
  prHomeBind(ws);
  document.getElementById("tile-d10").onclick = () => { sfx("click"); d10Popup(true); };
  ws.querySelectorAll("[data-go]").forEach(el => { el.onclick = () => { sfx("click"); go(el.dataset.go, { miPage: "" }); }; });
  ws.querySelectorAll("[data-mod]").forEach(el => {
    el.onclick = () => {
      sfx("click");
      if (el.dataset.stage) state.moduleStage[el.dataset.mod] = el.dataset.stage;
      go("module", { activeModuleId: el.dataset.mod, expandedPillar: findModule(el.dataset.mod).pillar.id });
    };
  });
  ws.querySelectorAll("[data-sd]").forEach(el => { el.onclick = () => { const g = sdGroups().find(x => x.id === el.dataset.sd); sdOpen(g, g.id); }; });
  ws.querySelectorAll("[data-world]").forEach(el => {
    el.onclick = () => { sfx("click"); go("world", { activePillar: el.dataset.world, expandedPillar: el.dataset.world }); };
  });
}

/* ---------- Mundo: mapa de técnicas de un pilar ---------- */

function renderWorldView(ws) {
  const pillar = state.curriculum.pillars.find(p => p.id === state.activePillar) || state.curriculum.pillars[0];
  if (pillarLocked(pillar)) { rsGateView(ws, pillar); return; }
  const stars = pillar.modules.reduce((a, m) => a + masteryCount(m.id), 0);
  const mods = [...pillar.modules].sort((a, b) => levelNum(a) - levelNum(b));

  ws.innerHTML = `
    <div class="world-banner" style="${pc(pillar.color)}">${ico(pillar.icon, "wm")}
      <span class="level-pill">${esc(roman(pillar))} · ${doneIn(pillar.modules)}/${pillar.modules.length} lecciones dominadas · ${ico("star")} ${stars}</span>
      <h2 style="margin-top:8px;">${ico(pillar.icon)} ${esc(shortName(pillar))}</h2>
      <p>${esc(pillar.description || "")}</p>
      <div class="row-actions" style="margin-top:14px;">
        <button class="btn-secondary" id="world-rand">${ico("dice")} Técnica al azar</button>
        <button class="btn-secondary" id="world-arena">${ico("swords")} Arena de este mundo</button>
      </div>
    </div>
    ${lecModuleHtml(pillar)}
    ${tsWorldHtml(pillar)}
    ${djWorldHtml(pillar)}
    ${prWorldHtml(pillar)}
    ${pdWorldHtml(pillar)}
    ${pfStripHtml("Te cuento de qué va este módulo y resuelvo tus dudas.")}
    <div class="node-grid" style="${pc(pillar.color)}">
      ${mods.map(m => `
        <button class="node ${masteryCount(m.id) === 4 ? "mastered" : ""}" data-id="${esc(m.id)}">
          <div class="node-top"><span class="node-ico">${ico(m.icon)}</span>${prDone(m.id) ? `<span class="pr-ok-mark" title="Entrenada">${ico("check")}</span>` : ""}<span class="node-lvl">Nivel ${levelNum(m)}</span></div>
          ${prOf(m.id) ? `<div class="node-plain">${esc(prName(m))}</div><div class="node-title sub">${esc(m.title)}</div>` : `<div class="node-title">${esc(m.title)}</div>`}
          <div class="node-essence">${esc(prIdea(m))}</div>
          ${masteryStars(m.id)}
        </button>
      `).join("")}
    </div>
  `;

  prWorldBind(ws, pillar);
  pdWorldBind(ws, pillar);
  tsWorldBind(ws);
  djWorldBind(ws);
  ws.querySelectorAll(".node").forEach(n => {
    n.onclick = () => { sfx("click"); go("module", { activeModuleId: n.dataset.id, expandedPillar: pillar.id }); };
  });
  document.getElementById("world-rand").onclick = () => {
    const open = pillar.modules.filter(m => masteryCount(m.id) < 4);
    const pool = open.length ? open : pillar.modules;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    sfx("flip");
    state.moduleStage[pick.id] = prOf(pick.id) ? "train" : "drill";
    go("module", { activeModuleId: pick.id, expandedPillar: pillar.id });
  };
  document.getElementById("world-arena").onclick = () => go("challenges", { challengePillar: pillar.id, challengeLevel: "Todos" });
}

/* ---------- Técnica por etapas (no lineal) ---------- */

const STAGES = [
  { id: "hook", label: "Lección", icon: "bulb" },
  { id: "train", label: "Entrenar", icon: "bolt" },
  { id: "drill", label: "Reto", icon: "target" },
  { id: "mission", label: "Misión", icon: "map" },
  { id: "ai", label: "IA", icon: "ai_lab" },
  { id: "more", label: "Más", icon: "books" }
];
const MORE_STAGES = ["more", "cards", "teach"];

/* La sección en la que se abre una técnica: la primera vez, la lección; después, a entrenar. */
function stageOf(modId) {
  const s = state.moduleStage[modId];
  if (s && (s !== "train" || prOf(modId))) return s;
  if (prRunning(modId)) return "train";
  return prOf(modId) && (prDone(modId) || !lecOf(modId)) ? "train" : "hook";
}

function stageDone(mod, stage) {
  const g = state.progress.game;
  const m = getMastery(mod.id);
  if (stage === "train") return prDone(mod.id);
  if (stage === "drill") return Boolean(m.named);
  if (stage === "cards") return (g.cards_seen[mod.id] || 0) >= mod.theory.length;
  if (stage === "mission") return g.missions[mod.id] === true;
  if (stage === "teach") return Boolean(m.taught);
  return false;
}

function stageLabel(mod, s) {
  const done = s.id !== "hook" && s.id !== "ai" && stageDone(mod, s.id);
  return `${ico(s.icon)} ${s.label}${done ? ` <span class="tick">${ico("check")}</span>` : ""}`;
}

function refreshModuleChrome(mod) {
  const stars = document.querySelector(".mod-hero .stars");
  if (stars) stars.outerHTML = masteryStars(mod.id);
  const count = document.getElementById("hero-star-count");
  if (count) count.textContent = `${masteryCount(mod.id)}/4 estrellas`;
  document.querySelectorAll(".stage-tab[data-stage]").forEach(tab => {
    const s = STAGES.find(x => x.id === tab.dataset.stage);
    tab.innerHTML = stageLabel(mod, s);
    tab.classList.toggle("done", s.id !== "hook" && stageDone(mod, s.id));
  });
}

function renderModuleView(ws) {
  document.onkeydown = null;
  const found = findModule(state.activeModuleId);
  if (!found) {
    go("home");
    return;
  }
  const { pillar, mod } = found;
  if (pillarLocked(pillar)) { rsGateView(ws, pillar); return; }
  const stage = stageOf(mod.id);
  prHush();
  // Entrenando: pantalla limpia, solo el ejercicio.
  if (stage === "train" && prRunning(mod.id)) {
    ws.innerHTML = `<div id="stage-body"></div>`;
    stageTrain(document.getElementById("stage-body"), mod, pillar, ws);
    navPush();
    return;
  }

  ws.innerHTML = `
    <div class="mod-hero" style="${pc(pillar.color)}">${ico(mod.icon, "wm")}
      <div class="crumb">${ico(pillar.icon)} ${esc(shortName(pillar))} · Nivel ${levelNum(mod)}</div>
      <h2>${esc(mod.title)}</h2>
      ${prOf(mod.id) && stage !== "train" && prName(mod) !== mod.title ? `<p class="mod-plain">${esc(prName(mod))}</p>` : ""}
      <button class="about-btn" id="btn-about" aria-label="¿De qué trata esta técnica?" title="¿De qué trata? Para qué sirve, cuándo se usa y fuentes">?</button>
      <div class="mod-hero-row">${masteryStars(mod.id)}<span class="muted small" id="hero-star-count">${masteryCount(mod.id)}/4 estrellas</span></div>
    </div>
    ${stage === "train" ? "" : pfStripHtml(`Te explico «${prName(mod)}» en voz alta y resuelvo tus dudas.`)}
    <div class="stage-tabs" style="${pc(pillar.color)}">
      ${STAGES.map(s => `<button class="stage-tab ${s.id === stage || (s.id === "more" && MORE_STAGES.includes(stage)) ? "active" : ""} ${s.id !== "hook" && stageDone(mod, s.id) ? "done" : ""}" data-stage="${s.id}">${stageLabel(mod, s)}</button>`).join("")}
      <button class="stage-tab surprise" id="btn-mod-surprise">${ico("dice")} Sorpresa</button>
    </div>
    <div id="stage-body" style="${pc(pillar.color)}"></div>
    <div id="stage-ai-tools" style="${pc(pillar.color)}"></div>
  `;

  ws.querySelectorAll(".stage-tab[data-stage]").forEach(tab => {
    tab.onclick = () => {
      sfx("click");
      state.moduleStage[mod.id] = tab.dataset.stage;
      renderModuleView(ws);
    };
  });
  document.getElementById("btn-mod-surprise").onclick = () => go("surprise", { surprise: null });
  document.getElementById("btn-about").onclick = () => { sfx("click"); openAbout(mod, pillar, ws); };

  const body = document.getElementById("stage-body");
  const renderers = { train: stageTrain, more: stageMore, hook: stageHook, drill: stageDrill, cards: stageCards, mission: stageMission, teach: stageTeach, ai: stageAi };
  (renderers[stage] || stageHook)(body, mod, pillar, ws);
  navPush();
  // «Profundiza con la IA»: atajos propios de cada sección (la pestaña IA ya tiene su chat completo).
  if (stage !== "ai" && typeof aiSectionTools === "function") aiSectionTools(document.getElementById("stage-ai-tools"), mod, pillar, stage);
}

function setStage(mod, stage, ws) {
  state.moduleStage[mod.id] = stage;
  renderModuleView(ws);
  window.scrollTo({ top: 0, behavior: "smooth" });
  navPush();
}

/* «Más»: lo que sirve para profundizar, fuera del camino principal. */
function stageMore(body, mod, pillar, ws) {
  const seen = Math.min(state.progress.game.cards_seen[mod.id] || 0, mod.theory.length);
  body.innerHTML = `
    <div class="pr-morecards">
      <button type="button" data-more="cards">${ico("cards")}<b>Cartas de teoría</b><span>El porqué, en ${mod.theory.length} cartas. Llevas ${seen}.</span></button>
      <button type="button" data-more="teach">${ico("cap")}<b>Enséñalo</b><span>Explícala con tus palabras y gana la estrella 4.</span></button>
      <button type="button" data-more="about">${ico("question")}<b>De dónde sale</b><span>Para qué sirve, cuándo usarla, autor y fuentes.</span></button>
    </div>`;
  body.querySelectorAll("[data-more]").forEach(b => {
    b.onclick = () => { sfx("click"); if (b.dataset.more === "about") openAbout(mod, pillar, ws); else setStage(mod, b.dataset.more, ws); };
  });
}

/* ---------- Letrero de fin: al acabar las cartas, los retos, la misión o la técnica ----------
   Dice qué terminaste y ofrece seguir con la siguiente sección o con la siguiente técnica
   (en el orden del mapa: por pilar y nivel; tras la última técnica de un pilar, el siguiente pilar). */
function moduleOrder() {
  const lv = (m) => Number(levelNum(m)) || 9;
  return openPillars().flatMap(p => [...p.modules].sort((a, b) => lv(a) - lv(b)).map(m => ({ mod: m, pillar: p })));
}
function nextModuleAfter(mod) {
  const order = moduleOrder();
  const i = order.findIndex(x => x.mod.id === mod.id);
  if (i < 0 || order.length < 2) return null;
  return order[(i + 1) % order.length];
}

function nextModuleAction(mod, pillar, primary = false) {
  const n = nextModuleAfter(mod);
  if (!n) return null;
  const other = n.pillar.id !== pillar.id;
  return {
    primary,
    label: `${ico(n.mod.icon)} ${other ? "Siguiente pilar" : "Siguiente técnica"}: ${esc(n.mod.title)}`,
    note: other ? `Era la última técnica de ${esc(shortName(pillar))}. Sigues en ${esc(shortName(n.pillar))}.` : "",
    run: () => go("module", { activeModuleId: n.mod.id, activePillar: n.pillar.id, expandedPillar: n.pillar.id })
  };
}

function mountEndBanner(slot, mod, pillar, { kicker, title, text, actions }) {
  if (!slot) return;
  const list = actions.filter(Boolean);
  const note = list.map(a => a.note).find(Boolean);
  slot.innerHTML = `
    <div class="end-banner" style="${pc(pillar.color)}" role="status">
      <div class="eb-kicker">${ico("flag")} ${esc(kicker)}</div>
      <h3>${esc(title)}</h3>
      <p>${text}</p>
      ${note ? `<p class="muted small">${note}</p>` : ""}
      <div class="eb-actions">
        ${list.map((a, k) => `<button class="${a.primary ? "btn-primary" : "btn-secondary"}" data-eb="${k}">${a.label}</button>`).join("")}
      </div>
    </div>`;
  slot.querySelectorAll("[data-eb]").forEach(b => {
    b.onclick = () => { sfx("click"); list[Number(b.dataset.eb)].run(); };
  });
  sfx("quest");
  setTimeout(() => slot.scrollIntoView({ behavior: "smooth", block: "center" }), 150);
}

function stageHook(body, mod, pillar, ws) {
  const plain = prOf(mod.id);
  body.innerHTML = `
    ${lecOf(mod.id) ? lecHtml(mod) : prFichaHtml(mod)}
    ${plain ? `<details class="pr-more-details"><summary>${ico("books")} Saber más: la idea original, animación y laboratorios</summary>` : ""}
    <div class="grid-2">
      <div class="card">
        <div class="essence"><span class="essence-label">La idea en una frase</span>${esc(mod.essence || mod.theory[0])}</div>
        <div class="stage-cta">
          <button class="btn-primary" id="cta-drill">${ico("target")} Ponme a prueba ya</button>
          <span class="cta-note">Primero intenta, después aprende. Si dudas, el reto tiene pistas (a mitad de XP) y las cartas te esperan.</span>
          <div class="row-actions">
            <button class="btn-secondary" id="cta-cards">${ico("cards")} Ver las ${mod.theory.length} cartas</button>
            <button class="btn-secondary" id="cta-mission">${ico("map")} Misión de campo</button>
            ${memGameForModule(mod.id) ? `<button class="btn-secondary" id="cta-memory">${ico(memGameForModule(mod.id).icon)} Entrénalo: ${esc(memGameForModule(mod.id).name)}</button>` : ""}
            ${senForModule(mod.id) ? `<button class="btn-secondary" id="cta-senses">${ico("pillar_senses")} Entrénalo: Gimnasio de los sentidos</button>` : ""}
            ${imgForModule(mod.id) ? `<button class="btn-secondary" id="cta-imagery">${ico("pillar_imagery")} Entrénalo: Gimnasio de imaginación</button>` : ""}
            ${rpForModule(mod.id) ? `<button class="btn-secondary" id="cta-reprog">${ico("pillar_reprog")} Entrénalo: Laboratorio de reprogramación</button>` : ""}
            ${typeof vzForModule === "function" && vzForModule(mod.id) ? `<button class="btn-secondary" id="cta-voice">${ico(pillar.icon)} Entrénalo: Laboratorio de voz</button>` : ""}
            <button class="btn-secondary" id="cta-ai">${ico("ai_lab")} Pregúntale a la IA</button>
            ${CAL_MODS.includes(mod.id) ? `<button class="btn-secondary" id="cta-calib">${ico("cal_game")} Entrénalo: Juego de calibración</button>` : ""}
            ${BREATH_MODS.includes(mod.id) ? `<button class="btn-secondary" id="cta-breath">${ico("cl_calm_pressure")} Respira conmigo (4-4-6)</button>` : ""}
          </div>
        </div>
      </div>
      <div class="card">
        <div class="gif-frame">
          <img src="${esc(mod.gif)}" alt="${esc(mod.title)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" />
          <div class="gif-placeholder" style="display:none;">${ico(mod.icon)} Sin animación para esta técnica todavía.</div>
        </div>
      </div>
    </div>
    ${plain ? "</details>" : ""}
    ${typeof vzModuleTonesHtml === "function" ? vzModuleTonesHtml(mod) : ""}
    ${typeof vzModuleScoresHtml === "function" ? vzModuleScoresHtml(mod) : ""}
  `;
  if (typeof vzBindScores === "function" && mod.scores?.length) vzBindScores(body);
  if (typeof vzBindModuleTones === "function") vzBindModuleTones(body);
  if (lecOf(mod.id)) lecBind(body, mod); else prFichaBind(body, mod);
  document.getElementById("cta-drill").onclick = () => setStage(mod, "drill", ws);
  document.getElementById("cta-cards").onclick = () => setStage(mod, "cards", ws);
  document.getElementById("cta-mission").onclick = () => setStage(mod, "mission", ws);
  document.getElementById("cta-ai").onclick = () => setStage(mod, "ai", ws);
  const memBtn = document.getElementById("cta-memory");
  if (memBtn) memBtn.onclick = () => { sfx("click"); go("memory", { memGameId: memGameForModule(mod.id).id, memCircuit: null }); };
  const senBtn = document.getElementById("cta-senses");
  if (senBtn) senBtn.onclick = () => { sfx("click"); go("senses", { senFocus: senForModule(mod.id) }); };
  const imgBtn = document.getElementById("cta-imagery");
  if (imgBtn) imgBtn.onclick = () => { sfx("click"); go("imagery", { imgOpen: mod.id }); };
  const rpBtn = document.getElementById("cta-reprog");
  if (rpBtn) rpBtn.onclick = () => {
    sfx("click");
    const lv = rpLevels().findIndex(g => g.mods.some(m => m.id === mod.id));
    const ae = RP_AE.find(s => s.mod === mod.id);
    go("reprog", ae ? { rpTab: "ae", rpAeOpen: ae.n } : /^rp_(tests|program)$/.test(mod.id) ? { rpTab: mod.id === "rp_tests" ? "tests" : "program" } : { rpTab: "field", rpLevel: Math.max(0, lv), rpFieldOpen: mod.id });
  };
  const vzBtn = document.getElementById("cta-voice");
  if (vzBtn) vzBtn.onclick = () => {
    sfx("click");
    if (mod.tones?.length) { go("voice", { vzTab: "tones", vzToneView: mod.toneView || "detail", vzToneSel: mod.tones[0], vzMirrorTone: mod.tones[0] }); return; }
    const tab = mod.id === "vz_scenarios" ? "scen" : mod.id === "vz_28_days" ? "plan" : /^vz_(baseline|read_voice)$/.test(mod.id) ? "analyzer" : /^vz_(rhythm_pulse|speed)$/.test(mod.id) ? "rhythm" : mod.scores?.length ? "scores" : "field";
    go("voice", { vzTab: tab, vzScoreMod: tab === "scores" ? mod.id : null });
  };
  const calBtn = document.getElementById("cta-calib");
  if (calBtn) calBtn.onclick = () => { sfx("click"); go("calib"); };
  const breathBtn = document.getElementById("cta-breath");
  if (breathBtn) breathBtn.onclick = () => { sfx("click"); openBreathing(); };
}

function stageDrill(body, mod, pillar, ws) {
  if (!prClassic()) { prDrill(body, mod, pillar, ws); return; }
  const drillList = drillsOf(mod);
  const dIdx = (state.drillIndices[mod.id] || 0) % drillList.length;
  const d = drillList[dIdx];
  const opts = shuffle(d.options.map((text, i) => ({ text, ok: i === d.correct_index })));
  let hintsUsed = 0;
  let answered = false;

  body.innerHTML = `
    <div class="card drill-box">
      <div class="timer-bar">
        <span class="timer-pill">Reto ${dIdx + 1} / ${drillList.length}</span>
        <button class="btn-secondary btn-sm" id="btn-hint">${ico("bulb")} Pista (−50% XP)</button>
        <button class="btn-secondary btn-sm" id="btn-5s-mode">${ico("stopwatch")} Modo 5 s</button>
        <span class="timer-pill" id="timer-pill" style="display:none;">5s</span>
        ${prModeToggleHtml()}
      </div>
      <div class="scenario" id="drill-scenario"><strong>Escenario:</strong> ${esc(d.scenario)}</div>
      <div id="hint-slot"></div>
      <p><strong>${esc(d.question)}</strong></p>
      <div class="drill-options" id="drill-options"></div>
      <p class="muted small">Atajo: teclas 1–${opts.length}.</p>
      <div id="drill-after"></div>
    </div>
  `;

  prBindMode(body, () => renderModuleView(ws));
  const hintBtn = document.getElementById("btn-hint");
  hintBtn.onclick = () => {
    if (answered || hintsUsed >= mod.theory.length) return;
    document.getElementById("hint-slot").insertAdjacentHTML("beforeend", `<div class="hint-box">${ico("bulb")} ${esc(mod.theory[hintsUsed])}</div>`);
    hintsUsed += 1;
    sfx("flip");
    if (hintsUsed >= mod.theory.length) hintBtn.disabled = true;
  };

  const scenarioEl = document.getElementById("drill-scenario");
  const timerPill = document.getElementById("timer-pill");
  const btn5s = document.getElementById("btn-5s-mode");
  let timerId = null;
  btn5s.onclick = () => {
    clearInterval(timerId);
    let left = 5;
    scenarioEl.style.display = "block";
    timerPill.style.display = "inline-block";
    timerPill.textContent = `${left}s`;
    btn5s.disabled = true;
    timerId = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(timerId);
        scenarioEl.style.display = "none";
        timerPill.textContent = "Oculto — deduce de memoria";
      } else {
        timerPill.textContent = `${left}s`;
      }
    }, 1000);
  };

  const optsEl = document.getElementById("drill-options");
  opts.forEach((o, idx) => {
    const b = document.createElement("button");
    b.className = "option-btn";
    b.textContent = `${idx + 1}. ${o.text}`;
    b.onclick = async () => {
      if (answered) return;
      answered = true;
      clearInterval(timerId);
      scenarioEl.style.display = "block";
      hintBtn.disabled = true;
      [...optsEl.children].forEach((child, cIdx) => {
        child.disabled = true;
        if (opts[cIdx].ok) child.classList.add("correct");
        else if (cIdx === idx && !o.ok) child.classList.add("wrong");
      });
      reward(o.ok, b, { base: 20, hint: hintsUsed > 0 });
      const gained = o.ok ? setMastery(mod.id, "named") : false;
      state.progress.drill_results[mod.id] = Boolean(state.progress.drill_results[mod.id]) || o.ok;
      if (o.ok) d10Approve(mod.id, dIdx);
      // Marcador de la vuelta actual (del reto 1 al último).
      if (!state.drillRuns) state.drillRuns = {};
      const run = dIdx === 0 || !state.drillRuns[mod.id] ? { hits: 0, n: 0 } : state.drillRuns[mod.id];
      run.n += 1;
      if (o.ok) run.hits += 1;
      state.drillRuns[mod.id] = run;
      const isLast = drillList.length > 1 && dIdx === drillList.length - 1;
      document.getElementById("drill-after").innerHTML = `
        <div class="explanation ${o.ok ? "good" : "bad"}">
          <strong>${o.ok ? `${ico("check")} ¡Correcto!` : `${ico("cross")} Casi...`}</strong> ${esc(d.explanation)}
          ${gained ? `<div class="gain">${ico("star")} Estrella 1 desbloqueada</div>` : ""}
          ${o.ok && hintsUsed ? `<div class="gain">${ico("bulb")} Usaste ${hintsUsed} pista${hintsUsed > 1 ? "s" : ""}: XP del acierto a la mitad</div>` : ""}
        </div>
        <div class="row-actions" style="margin-top:12px;">
          <button class="btn-primary" id="btn-next-drill">${ico("repeat")} ${drillList.length > 1 ? "Otro reto" : "Reintentar"}</button>
          ${o.ok
            ? `<button class="btn-secondary" id="go-mission">${ico("map")} Misión de campo</button><button class="btn-secondary" id="go-surprise">${ico("dice")} Sorpresa</button>`
            : `<button class="btn-secondary" id="go-cards">${ico("cards")} Repasar las cartas</button>`}
        </div>
      `;
      document.getElementById("btn-next-drill").onclick = () => {
        state.drillIndices[mod.id] = (dIdx + 1) % drillList.length;
        renderModuleView(ws);
      };
      const goCards = document.getElementById("go-cards");
      if (goCards) goCards.onclick = () => setStage(mod, "cards", ws);
      const goMission = document.getElementById("go-mission");
      if (goMission) goMission.onclick = () => setStage(mod, "mission", ws);
      const goSurprise = document.getElementById("go-surprise");
      if (goSurprise) goSurprise.onclick = () => go("surprise", { surprise: null });
      if (isLast) {
        const full = run.n === drillList.length;
        document.querySelector("#drill-after .row-actions").remove();
        mountEndBanner(document.getElementById("drill-after").appendChild(document.createElement("div")), mod, pillar, {
          kicker: "Fin de los retos",
          title: `Terminaste los ${drillList.length} retos de esta técnica`,
          text: full
            ? `Esta vuelta acertaste <strong>${run.hits} de ${drillList.length}</strong>.${run.hits < drillList.length * 0.7 ? " Repasa las cartas y haz otra vuelta para afianzarla." : " ¡Buen dominio! Ahora llévala a la vida real con la misión."}`
            : "Llegaste al último reto. Sigue con la misión de campo o pasa a la siguiente técnica.",
          actions: [
            { primary: true, label: `${ico("map")} Sigue: Misión de campo`, run: () => setStage(mod, "mission", ws) },
            nextModuleAction(mod, pillar),
            { label: `${ico("repeat")} Otra vuelta desde el reto 1`, run: () => { state.drillIndices[mod.id] = 0; state.drillRuns[mod.id] = { hits: 0, n: 0 }; renderModuleView(ws); window.scrollTo({ top: 0, behavior: "smooth" }); } },
            o.ok ? null : { label: `${ico("cards")} Repasar las cartas`, run: () => setStage(mod, "cards", ws) }
          ]
        });
      }
      await persistProgress();
      renderSidebar();
      refreshModuleChrome(mod);
    };
    optsEl.appendChild(b);
  });
  bindOptionKeys(optsEl);
}

function stageCards(body, mod, pillar, ws) {
  const g = state.progress.game;
  const items = mod.theory;
  if (!state.cardIndex) state.cardIndex = {};
  let i = Math.min(state.cardIndex[mod.id] || 0, items.length - 1);

  const markSeen = (k) => {
    const seen = g.cards_seen[mod.id] || 0;
    if (k + 1 <= seen) return false;
    const gainedCards = k + 1 - seen;
    g.cards_seen[mod.id] = k + 1;
    track("theory", gainedCards);
    g.bonus_xp += 3 * gainedCards;
    return true;
  };

  const paint = () => {
    state.cardIndex[mod.id] = i;
    const isNew = markSeen(i);
    const seen = g.cards_seen[mod.id] || 0;
    body.innerHTML = `
      <div class="carousel">
        <div class="lore-card" id="lore">
          <span class="lore-n">Carta ${i + 1} de ${items.length}${isNew ? " · nueva" : ""}</span>
          <div>${esc(items[i])}</div>
        </div>
        <div class="dots">${items.map((_, k) => `<button class="${k === i ? "cur" : ""} ${k < seen ? "seen" : ""}" data-k="${k}" aria-label="Carta ${k + 1}"></button>`).join("")}</div>
        <div class="row-actions">
          <button class="btn-secondary" id="lore-prev" ${i === 0 ? "disabled" : ""}>◀</button>
          ${i < items.length - 1
            ? `<button class="btn-primary" id="lore-next">Siguiente carta ▶</button>`
            : ""}
        </div>
        <p class="muted small">Flechas ← → del teclado o toca los puntos.</p>
        <div id="cards-end"></div>
      </div>
      ${mod.sources && mod.sources.length ? `
        <details class="sources">
          <summary>${ico("books")} Fuentes (cerebro de persuasión)</summary>
          <ul class="source-list">${mod.sources.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
        </details>` : ""}
    `;
    if (isNew) {
      state.fxAnchor = document.getElementById("lore").getBoundingClientRect();
      sfx("flip");
      persistProgress();
      refreshModuleChrome(mod);
    }
    saveSoon();
    document.getElementById("lore-prev").onclick = () => { if (i > 0) { i -= 1; paint(); } };
    const nextBtn = document.getElementById("lore-next");
    if (nextBtn) nextBtn.onclick = () => { i += 1; paint(); };
    if (i === items.length - 1) {
      mountEndBanner(document.getElementById("cards-end"), mod, pillar, {
        kicker: "Fin de las cartas",
        title: `Leíste las ${items.length} cartas`,
        text: "Ya tienes la teoría de esta técnica. Ahora ponla a prueba con los retos.",
        actions: [
          { primary: true, label: `${ico("target")} Sigue: ¡Al reto!`, run: () => setStage(mod, "drill", ws) },
          nextModuleAction(mod, pillar)
        ]
      });
    }
    body.querySelectorAll(".dots button").forEach(dot => {
      dot.onclick = () => { i = Number(dot.dataset.k); paint(); };
    });
  };

  document.onkeydown = (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    if (e.key === "ArrowRight" && i < items.length - 1) { i += 1; paint(); }
    if (e.key === "ArrowLeft" && i > 0) { i -= 1; paint(); }
  };
  paint();
}

function stageMission(body, mod, pillar, ws) {
  const g = state.progress.game;
  const steps = mod.protocol;
  if (!state.missionChecks) state.missionChecks = {};
  const done = g.missions[mod.id] === true;
  const checked = new Set(done ? steps.map((_, k) => k) : (state.missionChecks[mod.id] || []));

  const plain = prOf(mod.id);
  body.innerHTML = `
    ${plain ? `<div id="pr-mission-slot"></div>${lecCaseHtml(mod)}<details class="pr-more-details"><summary>${ico("clipboard")} La guía larga, paso a paso, y los errores típicos</summary>` : ""}
    <div class="grid-2 grid-even">
      <div class="card">
        <h3>${ico("map")} Misión de campo</h3>
        <p class="muted small" style="margin-bottom:12px;">Hazla hoy con una persona real o un vídeo. Marca cada paso al cumplirlo.</p>
        <div class="mission-progress">
          <div class="bar ok"><div id="mission-bar" style="width:${Math.round((checked.size / steps.length) * 100)}%"></div></div>
          <span class="timer-pill" id="mission-count">${checked.size}/${steps.length}</span>
        </div>
        <div class="protocol-list">
          ${steps.map((s, k) => `<label class="protocol-item ${checked.has(k) ? "checked" : ""}"><input type="checkbox" data-k="${k}" ${checked.has(k) ? "checked" : ""} /><span>${esc(s)}</span></label>`).join("")}
        </div>
        <div id="mission-after">${done ? `<div class="gain">${ico("check")} Misión completada</div>` : ""}</div>
        <div class="row-actions" style="margin-top:14px;">
          <button class="btn-primary" id="btn-log-mod">${ico("notebook")} Registrar en la vida real (estrella 3)</button>
        </div>
      </div>
      ${mod.errors && mod.errors.length ? `
        <div class="card card-warn">
          <h3>${ico("warning")} Trampas: señales de que lo haces mal</h3>
          <ul class="theory-list">${mod.errors.map(e => `<li>${esc(e)}</li>`).join("")}</ul>
        </div>` : `
        <div class="card">
          <h3>${ico("warning")} Regla de oro</h3>
          <p class="muted">Una señal sola no prueba nada: busca 3 o más que coincidan y compáralas con cómo es esa persona normalmente.</p>
        </div>`}
    </div>
    ${plain ? "</details>" : ""}
  `;
  if (plain) prMissionPanel(document.getElementById("pr-mission-slot"), mod, plain);

  body.querySelectorAll(".protocol-item input").forEach(box => {
    box.onchange = async () => {
      const k = Number(box.dataset.k);
      if (box.checked) checked.add(k); else checked.delete(k);
      box.closest(".protocol-item").classList.toggle("checked", box.checked);
      state.missionChecks[mod.id] = [...checked];
      saveSoon();
      document.getElementById("mission-bar").style.width = `${Math.round((checked.size / steps.length) * 100)}%`;
      document.getElementById("mission-count").textContent = `${checked.size}/${steps.length}`;
      sfx("click");
      if (checked.size === steps.length && !g.missions[mod.id]) {
        g.missions[mod.id] = true;
        g.bonus_xp += 30;
        track("mission");
        state.fxAnchor = box.getBoundingClientRect();
        sfx("quest");
        burst(document.getElementById("mission-bar"), 60);
        mountEndBanner(document.getElementById("mission-after"), mod, pillar, {
          kicker: "Fin de la misión",
          title: "¡Misión completada!",
          text: "Anótala en la Bitácora para ganar la estrella 3 y después explícala con tus palabras.",
          actions: [
            { primary: true, label: `${ico("cap")} Sigue: Enséñalo`, run: () => setStage(mod, "teach", ws) },
            { label: `${ico("notebook")} Anotar en la Bitácora`, run: () => go("log", { logPrefillModule: mod.id }) },
            nextModuleAction(mod, pillar)
          ]
        });
        await persistProgress();
        refreshModuleChrome(mod);
      }
    };
  });
  document.getElementById("btn-log-mod").onclick = () => go("log", { logPrefillModule: mod.id });
}

function stageTeach(body, mod, pillar, ws) {
  const teach = state.progress.teachbacks[mod.id] || "";
  const isDone = state.progress.completed_modules.includes(mod.id);
  const meter = (len) => Math.min(100, Math.round((len / 120) * 100));

  body.innerHTML = `
    <div class="card teach-box">
      <h3>${ico("cap")} Enséñalo (estrella 4)</h3>
      <p class="muted small">Escribe con tus palabras qué es, cómo se hace y cuándo la usaste tú. Sin mirar la lección.</p>
      <textarea id="teach-text" rows="5" placeholder="Esta técnica consiste en... Un ejemplo de mi vida fue...">${esc(teach)}</textarea>
      <div class="teach-meter">
        <div class="bar gold"><div id="teach-bar" style="width:${meter(teach.length)}%"></div></div>
        <span class="muted small" id="teach-status">${getMastery(mod.id).taught ? "Estrella 4 conseguida" : `${teach.length}/120 caracteres para la estrella 4`}</span>
      </div>
      <div class="row-actions"><button class="btn-primary" id="btn-save-teach">${ico("save")} Guardar explicación</button></div>
      <div id="teach-end"></div>
    </div>
    <div class="card" style="margin-top:18px;">
      <h3>${ico("flag")} Maestría</h3>
      <p class="muted small">Con las 4 estrellas la técnica queda dominada automáticamente. También puedes marcarla tú.</p>
      <div class="row-actions" style="margin-top:10px;">
        <button class="btn-secondary" id="btn-complete-mod">${isDone ? `${ico("check")} Dominada (desmarcar)` : "Marcar como dominada"}</button>
      </div>
    </div>
  `;

  const ta = document.getElementById("teach-text");
  ta.oninput = () => {
    const len = ta.value.trim().length;
    document.getElementById("teach-bar").style.width = `${meter(len)}%`;
    if (!getMastery(mod.id).taught) document.getElementById("teach-status").textContent = `${len}/120 caracteres para la estrella 4`;
    // Borrador guardado sin pulsar el botón (la estrella 4 sigue pidiendo «Guardar explicación»).
    state.progress.teachbacks[mod.id] = ta.value.trim();
    saveSoon();
  };

  document.getElementById("btn-save-teach").onclick = async (e) => {
    const text = ta.value.trim();
    state.progress.teachbacks[mod.id] = text;
    const status = document.getElementById("teach-status");
    state.fxAnchor = e.currentTarget.getBoundingClientRect();
    if (text.length >= 120) {
      const gained = setMastery(mod.id, "taught");
      status.textContent = "Guardado · estrella 4 conseguida";
      if (gained) {
        touchStreak();
        sfx("achv");
        burst(e.currentTarget, 70);
        if (masteryCount(mod.id) === 4) setTimeout(() => confetti(), 250);
      }
    } else {
      status.textContent = `Guardado (${text.length}/120 caracteres para la estrella 4).`;
    }
    await persistProgress();
    renderSidebar();
    refreshModuleChrome(mod);
    if (text.length >= 120) {
      const stars = masteryCount(mod.id);
      mountEndBanner(document.getElementById("teach-end"), mod, pillar, {
        kicker: "Fin de la técnica",
        title: stars === 4 ? "¡Técnica dominada!" : "Terminaste esta técnica",
        text: stars === 4
          ? `Tienes las 4 estrellas de «${esc(mod.title)}». Ya es tuya.`
          : `Llevas ${stars}/4 estrellas en «${esc(mod.title)}». Puedes volver cuando quieras a por las que faltan.`,
        actions: [
          nextModuleAction(mod, pillar, true),
          { label: `${ico("ai_lab")} Profundizar con la IA`, run: () => setStage(mod, "ai", ws) }
        ]
      });
    }
  };

  document.getElementById("btn-complete-mod").onclick = async () => {
    if (!state.progress.completed_modules.includes(mod.id)) {
      state.progress.completed_modules.push(mod.id);
      sfx("achv");
      confetti();
    } else {
      state.progress.completed_modules = state.progress.completed_modules.filter(x => x !== mod.id);
    }
    await persistProgress();
    renderSidebar();
    renderModuleView(ws);
  };
}

/* ---------- Reto sorpresa (aprendizaje intercalado) ---------- */

function pickSurprise() {
  const mods = allModules();
  const weighted = mods.flatMap(m => Array(5 - masteryCount(m.id)).fill(m));
  const mod = weighted[Math.floor(Math.random() * weighted.length)];
  const drills = drillsOf(mod);
  return { mod, drill: drills[Math.floor(Math.random() * drills.length)], answered: false };
}

function renderSurpriseView(ws) {
  if (!state.surprise || state.surprise.answered) state.surprise = pickSurprise();
  const { mod, drill } = state.surprise;
  const g = state.progress.game;
  if (!prClassic()) { surpriseOpen(ws); return; }
  const opts = shuffle(drill.options.map((text, i) => ({ text, ok: i === drill.correct_index })));

  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">${ico("dice")} Reto sorpresa · ganados: ${g.surprise_wins || 0} · combo actual x${state.combo}</span>
      <h2>¿Qué técnica es esta?</h2>
      <p class="muted small" style="margin-top:6px;">Una escena al azar de cualquier mundo. El nombre se revela al responder; cada acierto te da la estrella 2 de esa técnica. Encadena aciertos para multiplicar XP.</p>
    </div>
    <div class="card" style="${pc(mod.pillarColor)}">
      <div class="surprise-head"><span class="mystery" id="mystery">${ico("question")} Técnica oculta</span>${prModeToggleHtml()}</div>
      <div class="scenario">${esc(drill.scenario)}</div>
      <p><strong>${esc(drill.question)}</strong></p>
      <div class="drill-options" id="sp-opts"></div>
      <p class="muted small">Atajo: teclas 1–${opts.length} · Enter para la siguiente.</p>
      <div id="sp-after"></div>
    </div>
  `;

  prBindMode(ws, () => renderSurpriseView(ws));
  const optsEl = document.getElementById("sp-opts");
  const next = () => { state.surprise = null; sfx("flip"); renderSurpriseView(ws); };
  opts.forEach((o, idx) => {
    const b = document.createElement("button");
    b.className = "option-btn";
    b.textContent = `${idx + 1}. ${o.text}`;
    b.onclick = async () => {
      if (state.surprise.answered) return;
      state.surprise.answered = true;
      [...optsEl.children].forEach((ch, ci) => {
        ch.disabled = true;
        if (opts[ci].ok) ch.classList.add("correct");
        else if (ci === idx && !o.ok) ch.classList.add("wrong");
      });
      reward(o.ok, b, { base: 25 });
      let gained = false;
      if (o.ok) {
        g.surprise_wins = (g.surprise_wins || 0) + 1;
        track("surprise");
        gained = setMastery(mod.id, "unnamed");
      }
      const mystery = document.getElementById("mystery");
      mystery.className = "mystery revealed";
      mystery.innerHTML = `${ico(mod.pillarIcon)} ${ico(mod.icon)} ${esc(mod.title)}`;
      document.getElementById("sp-after").innerHTML = `
        <div class="explanation ${o.ok ? "good" : "bad"}">
          <strong>${o.ok ? `${ico("check")} ¡La leíste!` : `${ico("cross")} Esta vez no.`}</strong> ${esc(drill.explanation)}
          ${mod.essence ? `<div style="margin-top:8px;">${ico("gem")} <strong>Esencia:</strong> ${esc(mod.essence)}</div>` : ""}
          ${gained ? `<div class="gain">${ico("star")} Estrella 2 desbloqueada: ${esc(mod.title)}</div>` : ""}
        </div>
        <div class="row-actions" style="margin-top:12px;">
          <button class="btn-primary" id="sp-next">${ico("dice")} Siguiente sorpresa</button>
          <button class="btn-secondary" id="sp-open">Abrir la técnica</button>
        </div>
      `;
      document.getElementById("sp-next").onclick = next;
      document.getElementById("sp-open").onclick = () => go("module", { activeModuleId: mod.id, expandedPillar: mod.pillarId });
      document.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); next(); } };
      await persistProgress();
      renderSidebar();
    };
    optsEl.appendChild(b);
  });
  bindOptionKeys(optsEl);
}

/* La sorpresa sin opciones: contestas tú y después se descubre la técnica. */
function surpriseOpen(ws) {
  const { mod, drill } = state.surprise;
  const g = state.progress.game;
  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">${ico("dice")} Reto sorpresa · ganados: ${g.surprise_wins || 0} · combo x${state.combo}</span>
      <h2>¿Qué harías tú?</h2>
      <p class="muted small" style="margin-top:6px;">Una escena al azar. Contesta y se descubre la técnica; si te sale, ganas su estrella 2.</p>
    </div>
    <div class="card" style="${pc(mod.pillarColor)}">
      <div class="surprise-head"><span class="mystery" id="mystery">${ico("question")} Técnica oculta</span>${prModeToggleHtml()}</div>
      <div class="pr-host"></div>
      <div id="sp-after"></div>
    </div>`;
  prBindMode(ws, () => renderSurpriseView(ws));
  prOpen(ws.querySelector(".pr-host"), { id: "" }, drill, async (ok, x) => {
    state.surprise.answered = true;
    reward(ok, x?.el || null, { base: 25 });
    let gained = false;
    if (ok) {
      g.surprise_wins = (g.surprise_wins || 0) + 1;
      track("surprise");
      gained = setMastery(mod.id, "unnamed");
    }
    const mystery = document.getElementById("mystery");
    mystery.className = "mystery revealed";
    mystery.innerHTML = `${ico(mod.pillarIcon)} ${ico(mod.icon)} ${esc(prName(mod))}`;
    document.getElementById("sp-after").innerHTML = `
      <p style="margin-top:12px;">${ico("gem")} <strong>${esc(prName(mod))}:</strong> ${esc(prIdea(mod))}</p>
      ${gained ? `<div class="gain">${ico("star")} Estrella 2 desbloqueada</div>` : ""}
      <div class="row-actions" style="margin-top:12px;">
        <button class="btn-primary" id="sp-next">${ico("dice")} Siguiente sorpresa</button>
        <button class="btn-secondary" id="sp-open">${ico("bolt")} Entrenar esta técnica</button>
      </div>`;
    document.getElementById("sp-next").onclick = () => { state.surprise = null; sfx("flip"); renderSurpriseView(ws); window.scrollTo({ top: 0 }); };
    document.getElementById("sp-open").onclick = () => { sfx("click"); prLaunch(mod.id); };
    await persistProgress();
    renderSidebar();
  });
}

/* ---------- Tarjetas SM-2 ---------- */

function applySm2(cardId, quality) {
  if (!state.progress.srs) state.progress.srs = {};
  const prev = state.progress.srs[cardId] || { reps: 0, interval: 0, ease: 2.5, due: 0 };
  let { reps, interval, ease } = prev;
  if (quality < 3) {
    reps = 0;
    interval = quality === 1 ? 0.0007 : 1;
  } else {
    if (reps === 0) interval = 1;
    else if (reps === 1) interval = 3;
    else interval = Math.round(interval * ease);
    reps += 1;
  }
  ease = Math.max(1.3, ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  state.progress.srs[cardId] = { reps, interval, ease, due: Date.now() + interval * 86400000 };
}

function cardSource(card) {
  const tags = card.tags || [];
  if (!tags.includes("cerebro")) return "Base forense (Anki)";
  if (tags.includes("poumpouras")) return "Cerebro · Poumpouras";
  if (tags.includes("fbi")) return "Cerebro · FBI";
  if (tags.includes("garcia")) return "Cerebro · J. M. García";
  return "Cerebro de Persuasión";
}

function renderForensicView(ws) {
  const srs = state.progress.srs || {};
  const now = Date.now();
  const source = state.cardSource || "todas";
  const filtered = state.forensicCards
    .filter(c => source === "todas" || (source === "cerebro" ? (c.tags || []).includes("cerebro") : !(c.tags || []).includes("cerebro")))
    .filter(c => !state.forensicFilter || c.front.toLowerCase().includes(state.forensicFilter) || c.back.toLowerCase().includes(state.forensicFilter))
    .sort((a, b) => ((srs[a.id]?.due || 0) - (srs[b.id]?.due || 0)));

  const dueCount = filtered.filter(c => (srs[c.id]?.due || 0) <= now).length;
  const idx = Math.min(state.forensicIndex, Math.max(0, filtered.length - 1));
  const card = filtered[idx];
  const cardSrs = card ? srs[card.id] : null;

  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">Repaso inteligente · ${dueCount} pendientes hoy</span>
      <h2>Tarjetas de Lectura en Frío y Deducción (${filtered.length})</h2>
    </div>
    <div class="forensic-controls">
      <input class="search-input" id="forensic-search" placeholder="Filtrar (ej. mentira, Poumpouras, preguntas, Barnum...)" value="${esc(state.forensicFilter)}" />
      <select class="search-input select-narrow" id="card-source">
        <option value="todas" ${source === "todas" ? "selected" : ""}>Todas las fuentes</option>
        <option value="cerebro" ${source === "cerebro" ? "selected" : ""}>Cerebro de Persuasión</option>
        <option value="forense" ${source === "forense" ? "selected" : ""}>Base forense (Anki)</option>
      </select>
      <button class="btn-secondary" id="btn-prev-card">Anterior</button>
      <button class="btn-primary" id="btn-next-card">Siguiente</button>
    </div>
    ${card ? `
      <div class="flashcard">
        <div class="metric-label">Tarjeta ${idx + 1} de ${filtered.length} · ${esc(cardSource(card))} ${cardSrs ? `· Intervalo: ${cardSrs.interval < 1 ? "1 min" : cardSrs.interval + "d"}` : "· Nueva"}</div>
        <h3 class="flash-front">${esc(card.front)}</h3>
        ${state.forensicReveal ? `<div class="flashcard-back">${esc(card.back)}</div>` : ""}
        <div class="row-actions" style="margin-top:16px;">
          <button class="btn-secondary" id="btn-toggle-reveal">${state.forensicReveal ? "Ocultar respuesta" : "Revelar análisis"}</button>
          ${state.forensicReveal ? `
            <button class="btn-secondary srs-btn" data-q="1">Otra vez (1m)</button>
            <button class="btn-secondary srs-btn" data-q="2">Difícil (1d)</button>
            <button class="btn-primary srs-btn" data-q="4">Bien</button>
            <button class="btn-primary srs-btn" data-q="5">Fácil</button>
          ` : ""}
        </div>
      </div>
    ` : `<div class="card">No hay tarjetas que coincidan con el filtro.</div>`}
  `;

  document.getElementById("forensic-search").oninput = (e) => {
    state.forensicFilter = e.target.value.toLowerCase();
    state.forensicIndex = 0;
    state.forensicReveal = false;
    renderForensicView(ws);
    const input = document.getElementById("forensic-search");
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  };
  document.getElementById("card-source").onchange = (e) => {
    state.cardSource = e.target.value;
    state.forensicIndex = 0;
    state.forensicReveal = false;
    renderForensicView(ws);
  };
  document.getElementById("btn-prev-card").onclick = () => {
    state.forensicIndex = Math.max(0, idx - 1);
    state.forensicReveal = false;
    renderForensicView(ws);
  };
  document.getElementById("btn-next-card").onclick = () => {
    state.forensicIndex = Math.min(filtered.length - 1, idx + 1);
    state.forensicReveal = false;
    renderForensicView(ws);
  };
  const rev = document.getElementById("btn-toggle-reveal");
  if (rev) {
    rev.onclick = () => {
      state.forensicReveal = !state.forensicReveal;
      renderForensicView(ws);
    };
  }
  ws.querySelectorAll(".srs-btn").forEach(btn => {
    btn.onclick = async () => {
      applySm2(card.id, Number(btn.dataset.q));
      track("cards");
      state.fxAnchor = btn.getBoundingClientRect();
      sfx(Number(btn.dataset.q) >= 4 ? "ok" : "click");
      await persistProgress();
      state.forensicReveal = false;
      state.forensicIndex = 0;
      renderForensicView(ws);
    };
  });
}

/* ---------- Bitácora ---------- */

function moduleOptions(selectedId) {
  return state.curriculum.pillars.map(p => `
    <optgroup label="${esc(p.name)}">
      ${p.modules.map(m => `<option value="${esc(m.id)}" ${m.id === selectedId ? "selected" : ""}>${esc(m.title)}</option>`).join("")}
    </optgroup>
  `).join("");
}

function renderLogView(ws) {
  const notes = state.progress.calibration_notes;
  const prefill = state.logPrefillModule || "";
  state.logPrefillModule = null;

  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">${ico("notebook")} Bitácora · cada registro unido a una técnica da la estrella 3</span>
      <h2>Tus observaciones en la vida real</h2>
      <p class="muted small" style="margin-top:6px;">Un caso propio, aunque sea pequeño, afianza más que diez ajenos. Vincula cada registro a la técnica que usaste (o que debiste usar).</p>
    </div>
    <div class="card" style="margin-bottom:20px;">
      <h3>Nueva Observación</h3>
      <form class="log-form" id="log-form">
        <select id="log-module">
          <option value="">— Técnica aplicada (opcional) —</option>
          ${moduleOptions(prefill)}
        </select>
        <input id="log-context" placeholder="Contexto (ej. Reunión de trabajo, cafetería)" required />
        <textarea id="log-cue" rows="2" placeholder="Qué viste — solo hechos (ej. marca en la muñeca izquierda + parpadea más)" required></textarea>
        <input id="log-hypothesis" placeholder="Qué crees que significa (algo que puedas comprobar)" required />
        <input id="log-lesson" placeholder="Qué harías distinto la próxima vez (opcional)" />
        <select id="log-outcome">
          <option value="Confirmada">Confirmada</option>
          <option value="Parcial">Parcial</option>
          <option value="Refutada (aprendizaje)">Refutada (aprendizaje)</option>
        </select>
        <button class="btn-primary" type="submit">Guardar en bitácora</button>
      </form>
    </div>
    <div id="log-list">
      ${notes.map((n, i) => {
        const mod = n.module ? findModule(n.module)?.mod : null;
        return `
          <div class="log-entry">
            <div class="log-head">
              <strong>${esc(n.context)}</strong>
              <span class="outcome outcome-${n.outcome?.startsWith("Confirmada") ? "ok" : n.outcome?.startsWith("Parcial") ? "mid" : "bad"}">${esc(n.outcome)}</span>
              <button class="link-btn log-del" data-idx="${i}" title="Eliminar registro">Eliminar</button>
            </div>
            ${mod ? `<div class="log-tech">Técnica: ${esc(mod.title)}</div>` : ""}
            <div>Qué viste: ${esc(n.cue)}</div>
            <div class="muted">Qué crees: ${esc(n.hypothesis)}</div>
            ${n.lesson ? `<div class="muted">Lección: ${esc(n.lesson)}</div>` : ""}
            ${n.date ? `<div class="log-date">${esc(new Date(n.date).toLocaleDateString("es-ES"))}</div>` : ""}
          </div>
        `;
      }).join("") || "<p class='muted'>Aún no hay registros en la bitácora.</p>"}
    </div>
  `;

  document.getElementById("log-form").onsubmit = async (e) => {
    e.preventDefault();
    const moduleId = document.getElementById("log-module").value;
    state.progress.calibration_notes.unshift({
      module: moduleId || null,
      context: document.getElementById("log-context").value.trim(),
      cue: document.getElementById("log-cue").value.trim(),
      hypothesis: document.getElementById("log-hypothesis").value.trim(),
      lesson: document.getElementById("log-lesson").value.trim(),
      outcome: document.getElementById("log-outcome").value,
      date: new Date().toISOString()
    });
    if (moduleId) setMastery(moduleId, "applied");
    track("log");
    sfx("quest");
    state.fxAnchor = e.submitter ? e.submitter.getBoundingClientRect() : null;
    if (e.submitter) burst(e.submitter, 50);
    await persistProgress();
    renderSidebar();
    renderLogView(ws);
  };

  ws.querySelectorAll(".log-del").forEach(btn => {
    btn.onclick = async () => {
      if (!confirm("¿Eliminar este registro de la bitácora?")) return;
      state.progress.calibration_notes.splice(Number(btn.dataset.idx), 1);
      await persistProgress();
      renderLogView(ws);
    };
  });
}

/* ---------- Casos ---------- */

function renderSimulatorView(ws) {
  const list = state.cases || [];
  const filter = state.caseFilter || "todos";
  const visible = list.map((c, i) => ({ c, i })).filter(({ c }) => filter === "todos" || (filter === "reales" ? c.real : !c.real));
  if (!visible.length) {
    ws.innerHTML = `<div class="card">No hay casos disponibles.</div>`;
    return;
  }
  let pos = visible.findIndex(v => v.i === state.caseIndex);
  if (pos < 0) pos = 0;
  const { c } = visible[pos];
  state.caseIndex = visible[pos].i;
  const result = state.progress.case_results[c.id];

  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">Caso con varias pistas · ${esc(c.difficulty)}</span>
      ${c.real ? `<span class="level-pill pill-real">Caso real documentado</span>` : ""}
      <h2>${esc(c.title)}</h2>
    </div>
    <div class="forensic-controls">
      <select class="search-input select-narrow" id="case-filter">
        <option value="todos" ${filter === "todos" ? "selected" : ""}>Todos los casos (${list.length})</option>
        <option value="reales" ${filter === "reales" ? "selected" : ""}>Solo casos reales</option>
        <option value="practica" ${filter === "practica" ? "selected" : ""}>Casos de práctica</option>
      </select>
      <button class="btn-secondary" id="btn-prev-case" ${pos === 0 ? "disabled" : ""}>Anterior</button>
      <span class="timer-pill" style="align-self:center;">Caso ${pos + 1} de ${visible.length}${result ? ` · Mejor: ${result.best}/3` : ""}</span>
      <button class="btn-primary" id="btn-next-case" ${pos >= visible.length - 1 ? "disabled" : ""}>Siguiente</button>
    </div>
    <div class="grid-2">
      <div class="card">
        <h3>Escena Conductual</h3>
        <div class="gif-frame"><img src="${esc(c.gif)}" alt="${esc(c.title)}" loading="lazy" /></div>
      </div>
      <div class="card">
        <h3>Pistas Observables (Hechos)</h3>
        <ul class="clue-list">${c.clues.map(clue => `<li class="clue-item">${esc(clue)}</li>`).join("")}</ul>
      </div>
    </div>
    <div class="card">
      <h3>Entrenamiento en 3 Pasos (Holmes · Jane · L)</h3>
      ${[1, 2, 3].map(n => `
        <div class="${n > 1 ? "case-step" : ""}" id="sim-step-${n}" style="${n > 1 ? "display:none;" : ""}">
          <p><strong>${esc(c[`step${n}_question`])}</strong></p>
          <div class="drill-options" id="sim-opts-${n}"></div>
        </div>
      `).join("")}
      <div class="explanation" id="sim-debrief" style="display:none;"></div>
    </div>
  `;

  document.getElementById("case-filter").onchange = (e) => {
    state.caseFilter = e.target.value;
    state.caseIndex = -1;
    renderSimulatorView(ws);
  };
  document.getElementById("btn-prev-case").onclick = () => {
    state.caseIndex = visible[Math.max(0, pos - 1)].i;
    renderSimulatorView(ws);
  };
  document.getElementById("btn-next-case").onclick = () => {
    state.caseIndex = visible[Math.min(visible.length - 1, pos + 1)].i;
    renderSimulatorView(ws);
  };

  let score = 0;
  function wireStep(n) {
    const el = document.getElementById(`sim-opts-${n}`);
    const options = c[`step${n}_options`];
    const correctIdx = c[`step${n}_correct`];
    const order = shuffle(options.map((text, i) => ({ text, i })));
    order.forEach(({ text, i: origIdx }) => {
      const b = document.createElement("button");
      b.className = "option-btn";
      b.textContent = text;
      b.onclick = async () => {
        [...el.children].forEach((ch, cIdx) => {
          ch.disabled = true;
          if (order[cIdx].i === correctIdx) ch.classList.add("correct");
          else if (ch === b) ch.classList.add("wrong");
        });
        if (origIdx === correctIdx) score += 1;
        reward(origIdx === correctIdx, b, { base: 15 });
        if (n < 3) {
          document.getElementById(`sim-step-${n + 1}`).style.display = "block";
          return;
        }
        const prev = state.progress.case_results[c.id];
        state.progress.case_results[c.id] = { best: Math.max(prev?.best || 0, score), last: score, date: new Date().toISOString() };
        track("case");
        if (score === 3) setTimeout(() => confetti(), 200);
        await persistProgress();
        const deb = document.getElementById("sim-debrief");
        deb.style.display = "block";
        deb.innerHTML = `
          <strong>${score === 3 ? `${ico("trophy")} ¡Caso cerrado!` : "Resultado:"} ${score}/3.</strong> ${esc(c.debrief)}
          ${c.source ? `<div class="source-line">Fuente: ${esc(c.source)}</div>` : ""}
          ${score === 3 && (!prev || prev.best < 3) ? `<div class="gain">${ico("trophy")} Caso resuelto sin errores</div>` : ""}
        `;
      };
      el.appendChild(b);
    });
  }
  [1, 2, 3].forEach(wireStep);
}

/* ---------- Laboratorio verbal ---------- */

function renderVerbalLabView(ws) {
  const { markers, items } = state.verbalLab;
  if (!items.length) {
    ws.innerHTML = `<div class="card">No se pudo cargar el banco del laboratorio verbal.</div>`;
    return;
  }
  if (!state.verbalOrder || state.verbalOrder.length !== items.length) state.verbalOrder = shuffle(items.map((_, i) => i));
  const item = items[state.verbalOrder[state.verbalIndex % items.length]];
  const vs = state.progress.verbal_stats;
  const precision = vs.hits + vs.misses ? Math.round((vs.hits / (vs.hits + vs.misses)) * 100) : null;
  const selected = new Set();

  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">Laboratorio verbal · Poumpouras · ${vs.total} analizadas · ${vs.perfect} perfectas${precision !== null ? ` · aciertos ${precision}%` : ""}</span>
      <h2>Detector de frases que delatan</h2>
      <p class="muted small" style="margin-top:6px;">Lee la declaración y marca TODAS las señales que aparecen. Las ámbar son alertas para seguir preguntando; las verdes son señales de verdad (solo funcionan en un sentido). Ninguno prueba nada por sí solo.</p>
    </div>
    <div class="card">
      <h3>Contexto · ${(state.verbalIndex % items.length) + 1} de ${items.length}</h3>
      <p class="muted" style="margin-bottom:10px;">${esc(item.context)}</p>
      <blockquote class="statement">«${esc(item.statement)}»</blockquote>
      <div class="chip-grid" id="chip-grid">
        ${markers.map(m => `<button class="chip chip-${m.kind}" data-id="${esc(m.id)}">${esc(m.label)}</button>`).join("")}
      </div>
      <div class="row-actions">
        <button class="btn-primary" id="btn-verbal-check">Evaluar</button>
        <button class="btn-secondary" id="btn-verbal-next">Siguiente declaración</button>
      </div>
      <div class="explanation" id="verbal-exp" style="display:none;"></div>
    </div>
  `;

  const grid = document.getElementById("chip-grid");
  let checked = false;
  grid.querySelectorAll(".chip").forEach(chip => {
    chip.onclick = () => {
      if (checked) return;
      const id = chip.dataset.id;
      if (selected.has(id)) selected.delete(id); else selected.add(id);
      chip.classList.toggle("selected");
    };
  });

  document.getElementById("btn-verbal-check").onclick = async () => {
    if (checked) return;
    checked = true;
    const truth = new Set(item.markers);
    let hits = 0;
    let misses = 0;
    grid.querySelectorAll(".chip").forEach(chip => {
      const id = chip.dataset.id;
      const isTrue = truth.has(id);
      const isSel = selected.has(id);
      chip.disabled = true;
      if (isTrue && isSel) { chip.classList.add("hit"); hits += 1; }
      else if (isTrue && !isSel) { chip.classList.add("missed"); misses += 1; }
      else if (!isTrue && isSel) { chip.classList.add("false"); misses += 1; }
    });
    const perfect = misses === 0;
    vs.total += 1;
    vs.hits += hits;
    vs.misses += misses;
    if (perfect) vs.perfect += 1;
    reward(perfect, document.getElementById("btn-verbal-check"), { base: 20 });
    track("verbal");
    await persistProgress();
    const labels = item.markers.map(id => markers.find(m => m.id === id)?.label || id);
    const exp = document.getElementById("verbal-exp");
    exp.style.display = "block";
    exp.innerHTML = `
      <strong>${perfect ? `${ico("target")} ¡Lectura perfecta!` : `Aciertos: ${hits}/${truth.size} · errores: ${misses}.`}</strong>
      <div style="margin-top:6px;">Señales presentes: ${labels.map(esc).join(" · ")}.</div>
      <div style="margin-top:6px;">${esc(item.explanation)}</div>
      <div class="legend"><span class="chip hit">acertado</span><span class="chip missed">no marcado</span><span class="chip false">falso positivo</span></div>
    `;
  };

  document.getElementById("btn-verbal-next").onclick = () => {
    state.verbalIndex += 1;
    renderVerbalLabView(ws);
  };
}

/* ---------- Guía de referencia ---------- */

function renderGuideView(ws) {
  const ref = state.reference;
  const pillars = state.curriculum.pillars;
  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">Guía rápida</span>
      <h2>Mapa del Programa, Mitos y Reglas de Oro</h2>
      <p class="muted small" style="margin-top:6px;">${esc(state.curriculum.program.philosophy)}</p>
    </div>
    ${libOf("gd_guia") ? `<div class="card lec" style="margin-bottom:18px;">${libHtml(libOf("gd_guia"))}</div>` : ""}

    <div class="pillar-map">
      ${pillars.map(p => {
        const done = p.modules.filter(m => state.progress.completed_modules.includes(m.id)).length;
        return `
          <button class="pillar-tile" data-pillar="${esc(p.id)}" style="${pc(p.color)}">
            <span class="tile-ico">${ico(p.icon)}</span>
            <div>
              <div class="tile-title">${esc(p.name)}</div>
              <div class="tile-desc">${esc(p.description)}</div>
              <div class="tile-meta">${p.modules.length} módulos · ${done} dominados</div>
            </div>
          </button>
        `;
      }).join("")}
    </div>

    ${ref ? `
      <div class="card" style="margin-top:18px;">
        <h3>Mitos desmontados</h3>
        <div class="myth-grid">
          ${ref.myths.map(m => `
            <div class="myth">
              <div class="myth-false">${ico("cross")} ${esc(m.myth)}</div>
              <div class="myth-true">${ico("check")} ${esc(m.truth)}</div>
              <div class="source-line">${esc(m.source)}</div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="grid-2 grid-even" style="margin-top:18px;">
        <div class="card">
          <h3>Los 4 niveles de dominio</h3>
          <ol class="steps-list">
            ${ref.mastery_levels.map(l => `<li><strong>${esc(l.name)}.</strong> ${esc(l.how)}</li>`).join("")}
          </ol>
        </div>
        <div class="card">
          <h3>Prueba ética antes de aplicar</h3>
          <ol class="steps-list">${ref.ethics.map(e => `<li>${esc(e)}</li>`).join("")}</ol>
          <button class="btn-secondary" style="margin-top:12px;" id="btn-go-ethics">Abrir módulo de ética</button>
        </div>
      </div>

      <div class="card" style="margin-top:18px;">
        <h3>Micro-hábitos diarios para entrenar el ojo</h3>
        <ul class="theory-list">${ref.daily_habits.map(h => `<li>${esc(h)}</li>`).join("")}</ul>
      </div>
    ` : ""}
  `;

  ws.querySelectorAll(".pillar-tile").forEach(tile => {
    tile.onclick = () => {
      go("world", { activePillar: tile.dataset.pillar, expandedPillar: tile.dataset.pillar });
    };
  });
  const ethicsBtn = document.getElementById("btn-go-ethics");
  if (ethicsBtn && findModule("cl_ethics")) {
    ethicsBtn.onclick = () => go("module", { activeModuleId: "cl_ethics", expandedPillar: "defense" });
  }
}

/* ---------- Rutina diaria ---------- */

function weakestPillar() {
  let worst = null;
  for (const p of openPillars()) {
    const score = p.modules.reduce((acc, m) => acc + masteryCount(m.id), 0) / (p.modules.length * 4);
    if (!worst || score < worst.score) worst = { p, score };
  }
  return worst?.p;
}

function renderRoutineView(ws) {
  const daySeed = Math.floor(Date.now() / 86400000);
  const weak = weakestPillar();
  const pool = weak.modules.filter(m => !state.progress.completed_modules.includes(m.id));
  const targetMod = (pool.length ? pool : weak.modules)[daySeed % (pool.length || weak.modules.length)];
  const unsolved = state.cases.map((c, i) => ({ c, i })).filter(({ c }) => !(state.progress.case_results[c.id]?.best === 3));
  const casePool = unsolved.length ? unsolved : state.cases.map((c, i) => ({ c, i }));
  const target = casePool[daySeed % casePool.length];

  const srs = state.progress.srs || {};
  const now = Date.now();
  const due = state.forensicCards.filter(c => srs[c.id] && srs[c.id].due <= now);
  const fresh = state.forensicCards.filter(c => !srs[c.id]);
  const off = (daySeed * 5) % Math.max(1, fresh.length);
  const dailyCards = [...due, ...fresh.slice(off), ...fresh.slice(0, off)].slice(0, 5);

  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">Práctica diaria · 12 minutos</span>
      <h2>Rutina diaria de observación</h2>
      <p class="muted small" style="margin-top:6px;">Enfocada en tu pilar más débil hoy: <strong>${esc(weak.name)}</strong>.</p>
    </div>
    <div class="grid-2 grid-even">
      <div class="card">
        <h3>1. Módulo del día (3 min)</h3>
        <p><strong>${esc(targetMod.title)}</strong></p>
        <p class="muted small" style="margin:6px 0 12px;">Lee la teoría, resuelve el drill y escribe tu explicación de nivel 4.</p>
        <button class="btn-primary" id="routine-go-mod">Abrir módulo</button>
      </div>
      <div class="card">
        <h3>2. Caso del día (4 min)</h3>
        <p><strong>${esc(target.c.title)}</strong></p>
        <p class="muted small" style="margin:6px 0 12px;">Separa los hechos, piensa una explicación y elige qué harías.</p>
        <button class="btn-primary" id="routine-go-case">Abrir caso</button>
      </div>
    </div>
    <div class="grid-2 grid-even">
      <div class="card">
        <h3>3. Laboratorio verbal (2 min)</h3>
        <p class="muted small" style="margin-bottom:12px;">Analiza dos declaraciones y marca frases-trampa e indicadores de verdad.</p>
        <button class="btn-secondary" id="routine-go-verbal">Ir al laboratorio</button>
      </div>
      <div class="card">
        <h3>4. Hábito de campo (hoy)</h3>
        <p class="muted small" style="margin-bottom:12px;">${esc(state.reference?.daily_habits?.[daySeed % (state.reference?.daily_habits?.length || 1)] || "Observa a una persona 60 s y anota cómo se comporta normalmente.")}</p>
        <button class="btn-secondary" id="routine-go-log">Registrar en bitácora</button>
      </div>
    </div>
    <div class="card">
      <h3>5. Repaso activo: ${dailyCards.length} tarjetas (${due.length} vencidas)</h3>
      <div class="stack">
        ${dailyCards.map((c, idx) => `
          <div class="log-entry">
            <strong>${idx + 1}. ${esc(c.front)}</strong>
            <div class="routine-ans" id="r-ans-${idx}" style="display:none;margin-top:8px;color:#cbd5e1;white-space:pre-wrap;">${esc(c.back)}</div>
            <div style="margin-top:8px;"><button class="btn-secondary btn-sm routine-rev-btn" data-idx="${idx}">Revelar respuesta</button></div>
          </div>
        `).join("")}
      </div>
    </div>
  `;

  document.getElementById("routine-go-mod").onclick = () => go("module", { activeModuleId: targetMod.id, expandedPillar: weak.id });
  document.getElementById("routine-go-case").onclick = () => go("simulator", { caseIndex: target.i, caseFilter: "todos" });
  document.getElementById("routine-go-verbal").onclick = () => go("verbal");
  document.getElementById("routine-go-log").onclick = () => go("log");
  ws.querySelectorAll(".routine-rev-btn").forEach(btn => {
    btn.onclick = () => {
      const el = document.getElementById(`r-ans-${btn.dataset.idx}`);
      const open = el.style.display === "block";
      el.style.display = open ? "none" : "block";
      btn.textContent = open ? "Revelar respuesta" : "Ocultar respuesta";
    };
  });
}

/* ---------- Laboratorio sin audio ---------- */

function renderSilentLabView(ws) {
  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">Ejercicio real sin audio · Juan Manuel García / Ekman</span>
      <h2>Laboratorio de Observación Sin Audio (60s)</h2>
    </div>
    <div class="grid-2">
      <div class="card">
        <h3>1. Escena o vídeo local (silenciado)</h3>
        <div style="margin-bottom:10px;">
          <input type="file" id="silent-video-input" accept="video/*" class="file-input" />
        </div>
        <div class="gif-frame" id="silent-stage">
          <img id="silent-gif" src="assets/gifs/silent_observation_lab.gif" alt="Escena sin audio" />
          <video id="silent-video" controls muted style="display:none;max-width:100%;max-height:300px;border-radius:6px;"></video>
        </div>
        <div class="row-actions" style="margin-top:10px;">
          <button class="btn-secondary" id="btn-silent-60s">Iniciar cronómetro 60s</button>
          <button class="btn-secondary" id="btn-toggle-audio" style="display:none;">Activar audio para comprobar</button>
          <span class="timer-pill" id="silent-timer">60s</span>
        </div>
      </div>
      <div class="card">
        <h3>2. Anota solo hechos y qué señales coinciden</h3>
        <form class="log-form" id="silent-form">
          <input id="silent-context" placeholder="Escena observada (ej. entrevista de TV sin sonido)" required />
          <textarea id="silent-facts" rows="3" placeholder="Hechos puros con tiempo (ej. 0:12 cruzó pies, 0:24 comprimió labios, 0:40 tocó cuello)" required></textarea>
          <input id="silent-hypothesis" placeholder="Qué crees que sentía o quería" required />
          <select id="silent-outcome">
            <option value="Confirmada">Confirmada al revisar el audio</option>
            <option value="Parcial">Parcial</option>
            <option value="Refutada (aprendizaje)">Refutada (aprendizaje)</option>
          </select>
          <button class="btn-primary" type="submit">Guardar en bitácora</button>
        </form>
      </div>
    </div>
  `;

  const videoInput = document.getElementById("silent-video-input");
  const videoEl = document.getElementById("silent-video");
  const gifEl = document.getElementById("silent-gif");
  const audioBtn = document.getElementById("btn-toggle-audio");

  videoInput.onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    videoEl.src = URL.createObjectURL(file);
    videoEl.muted = true;
    videoEl.style.display = "block";
    gifEl.style.display = "none";
    audioBtn.style.display = "inline-block";
    videoEl.play();
  };

  audioBtn.onclick = () => {
    videoEl.muted = !videoEl.muted;
    audioBtn.textContent = videoEl.muted ? "Activar audio para comprobar" : "Silenciar audio";
  };

  let sTimer = null;
  document.getElementById("btn-silent-60s").onclick = () => {
    clearInterval(sTimer);
    let left = 60;
    const pill = document.getElementById("silent-timer");
    pill.textContent = `${left}s`;
    sTimer = setInterval(() => {
      left -= 1;
      pill.textContent = left <= 0 ? "Tiempo — ¿qué crees que pasa?" : `${left}s`;
      if (left <= 0) clearInterval(sTimer);
    }, 1000);
  };

  document.getElementById("silent-form").onsubmit = async (e) => {
    e.preventDefault();
    state.progress.calibration_notes.unshift({
      module: null,
      context: `[Sin Audio] ${document.getElementById("silent-context").value.trim()}`,
      cue: document.getElementById("silent-facts").value.trim(),
      hypothesis: document.getElementById("silent-hypothesis").value.trim(),
      outcome: document.getElementById("silent-outcome").value,
      date: new Date().toISOString()
    });
    track("log");
    sfx("quest");
    await persistProgress();
    go("log");
  };
}

/* ---------- Desempeño ---------- */

function renderStatsView(ws) {
  const p = state.progress;
  const srs = p.srs || {};
  const mods = allModules();
  const levelCounts = [0, 0, 0, 0, 0];
  mods.forEach(m => { levelCounts[masteryCount(m.id)] += 1; });
  const vs = p.verbal_stats;
  const verbalPrec = vs.hits + vs.misses ? `${Math.round((vs.hits / (vs.hits + vs.misses)) * 100)}%` : "—";
  const casesSolved = Object.values(p.case_results).filter(r => r.best === 3).length;
  const flash = p.flash_stats || { total: 0, correct: 0 };

  const pillarRows = state.curriculum.pillars.map(pl => {
    const total = pl.modules.length;
    const masteryPts = pl.modules.reduce((acc, m) => acc + masteryCount(m.id), 0);
    const pct = total ? Math.round((masteryPts / (total * 4)) * 100) : 0;
    const drills = pl.modules.map(m => p.drill_results[m.id]).filter(v => v !== undefined);
    const ok = drills.filter(Boolean).length;
    const acc = drills.length ? `${Math.round((ok / drills.length) * 100)}%` : "sin drills";
    return `
      <div class="pillar-row">
        <div class="pillar-row-head">
          <strong>${esc(pl.name)}</strong>
          <span class="timer-pill">Dominio ${pct}% · Precisión ${acc}</span>
        </div>
        <div class="bar"><div style="width:${pct}%;"></div></div>
      </div>
    `;
  }).join("");

  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">Tu progreso · ${computeXp()} XP</span>
      <h2>Desempeño por Habilidad y Pilar</h2>
    </div>
    <div class="kpi-grid">
      <div class="kpi"><span class="kpi-label">Tarjetas estudiadas</span><span class="kpi-value">${Object.keys(srs).length}<small>/${state.forensicCards.length}</small></span></div>
      <div class="kpi"><span class="kpi-label">Registros en bitácora</span><span class="kpi-value">${p.calibration_notes.length}</span></div>
      <div class="kpi"><span class="kpi-label">Casos perfectos</span><span class="kpi-value">${casesSolved}<small>/${state.cases.length}</small></span></div>
      <div class="kpi"><span class="kpi-label">Precisión verbal</span><span class="kpi-value">${verbalPrec}</span></div>
      <div class="kpi"><span class="kpi-label">Flash test</span><span class="kpi-value">${flash.total ? Math.round((flash.correct / flash.total) * 100) + "%" : "—"}</span></div>
      <div class="kpi"><span class="kpi-label">Arena superada</span><span class="kpi-value">${p.challenge_wins || 0}</span></div>
    </div>
    <div class="card" style="margin-bottom:18px;">
      <h3>Distribución de dominio (${mods.length} técnicas)</h3>
      <div class="level-dist">
        ${levelCounts.map((n, lvl) => `
          <div class="level-col">
            <div class="level-bar"><div style="height:${mods.length ? Math.round((n / mods.length) * 100) : 0}%;"></div></div>
            <div class="level-num">${n}</div>
            <div class="level-name">${lvl === 0 ? "Sin empezar" : `${lvl} de 4 niveles`}</div>
          </div>
        `).join("")}
      </div>
    </div>
    <div class="card">
      <h3>Dominio por pilar</h3>
      ${pillarRows}
    </div>
  `;
}

/* ---------- Flash test ---------- */

const FLASH_ITEMS = [
  { gif: "assets/gifs/pj_microexpressions.gif", cue: "Una sola esquina del labio sube y luego aparece una sonrisa educada", answer: "Desprecio rápido tapado con una sonrisa social", options: ["Desprecio rápido tapado con una sonrisa social", "Alegría de verdad", "Miedo fuerte"] },
  { gif: "assets/gifs/pj_fade_period_cluster.gif", cue: "Sonrisa amplia sin arrugas en los ojos que se apaga de golpe", answer: "Sonrisa social (fingida): lo real se apaga despacio", options: ["Sonrisa social (fingida): lo real se apaga despacio", "Emoción real que dura", "Sorpresa de verdad"] },
  { gif: "assets/gifs/pj_jaw_lips_tension.gif", cue: "Mandíbula apretada, labios apretados y un hombro levantado", answer: "Se aguanta un desacuerdo y tiene dudas", options: ["Se aguanta un desacuerdo y tiene dudas", "Está totalmente relajado", "Está entusiasmado"] },
  { gif: "assets/gifs/pj_pacifiers_blink.gif", cue: "Deja de parpadear, se toca el cuello y luego parpadea muchas veces seguidas", answer: "Momento de estrés y un gesto para calmarse", options: ["Momento de estrés y un gesto para calmarse", "Aburrimiento", "Está de acuerdo en todo"] },
  { gif: "assets/gifs/pj_proxemics_barriers.gif", cue: "Echa el cuerpo hacia atrás, gira los hombros y pone la taza o la libreta en medio", answer: "Pone una barrera porque está incómodo o no está de acuerdo", options: ["Pone una barrera porque está incómodo o no está de acuerdo", "Tiene mucho interés", "Tiene frío"] },
  { gif: "assets/gifs/l_falsification.gif", cue: "La parte de arriba del cuerpo quieta y rígida mientras los dedos aprietan la silla", answer: "Finge calma, pero los nervios se escapan por las manos", options: ["Finge calma, pero los nervios se escapan por las manos", "Calma natural y segura", "Sueño o cansancio"] },
  { gif: "assets/gifs/sh_room_reading.gif", cue: "Un rectángulo limpio en el polvo y la silla mirando a la puerta", answer: "Alguien quitó algo hace poco y prefiere vigilar la entrada", options: ["Alguien quitó algo hace poco y prefiere vigilar la entrada", "La habitación lleva meses sin usarse", "Alguien lee los libros cada día"] },
  { gif: "assets/gifs/pj_breathing_physiology.gif", cue: "Respira alto en el pecho, se le ve el pulso en el cuello y se humedece los labios", answer: "Su cuerpo se ha puesto en alerta con ese tema", options: ["Su cuerpo se ha puesto en alerta con ese tema", "Está muy relajado", "No le interesa el tema"] },
  { gif: "assets/gifs/pj_truth_plane_angle.gif", cue: "Palmas abiertas a la altura del ombligo y cuerpo un poco de lado", answer: "Postura que da confianza y no enfrenta", options: ["Postura que da confianza y no enfrenta", "Quiere imponerse", "Esconde algo"] },
  { gif: "assets/gifs/sh_body_marks.gif", cue: "Cara morena, muñeca con una franja clara y un agujero del cinturón gastado", answer: "Pasó tiempo al sol con ropa que cubre y cambió de talla hace poco", options: ["Pasó tiempo al sol con ropa que cubre y cambió de talla hace poco", "Es moreno de nacimiento", "Viene de la playa"] },
  { gif: "assets/gifs/sh_personal_objects.gif", cue: "Arañazos alrededor del cargador del móvil y una tarjeta de gimnasio muy gastada", answer: "Carga el móvil a oscuras o con prisa y va mucho al gimnasio", options: ["Carga el móvil a oscuras o con prisa y va mucho al gimnasio", "El móvil es nuevo", "Nunca va al gimnasio"] },
  { gif: "assets/gifs/pj_peripheral_vision.gif", cue: "Ella no gira la cabeza, pero nota a quien se levanta y a quien deja una bolsa", answer: "Usa el rabillo del ojo: lo capta todo sin reaccionar", options: ["Usa el rabillo del ojo: lo capta todo sin reaccionar", "No se ha dado cuenta de nada", "Está vigilando a una sola persona"] },
  { gif: "assets/gifs/pj_muscle_reading.gif", cue: "El brazo se tensa al ir a la izquierda y se relaja hacia la estantería", answer: "El cuerpo «empuja» sin querer hacia el lugar escondido", options: ["El cuerpo «empuja» sin querer hacia el lugar escondido", "La persona está cansada", "El objeto está a la izquierda"] },
  { gif: "assets/gifs/pj_eyes_blink.gif", cue: "Mientras lee casi no parpadea; al levantar la vista parpadea muy rápido muchas veces", answer: "Primero está muy concentrada y luego algo la pone nerviosa", options: ["Primero está muy concentrada y luego algo la pone nerviosa", "Está mintiendo todo el rato", "Tiene sueño"] },
  { gif: "assets/gifs/pj_rapport_pacing.gif", cue: "Uno se reclina y, poco después, el otro hace lo mismo sin darse cuenta", answer: "Hay conexión real: el otro te sigue cuando cambias", options: ["Hay conexión real: el otro te sigue cuando cambias", "Se están burlando el uno del otro", "Los dos están aburridos"] },
  { gif: "assets/gifs/pj_game_tells.gif", cue: "Se queda muy quieto y aprieta los labios, empuja las fichas con la mano temblando y luego se recuesta", answer: "Tiene una mano muy buena y le cuesta disimularlo", options: ["Tiene una mano muy buena y le cuesta disimularlo", "Va de farol con una mano mala", "No le importa la partida"] },
  { gif: "assets/gifs/pj_mirror_trap.gif", cue: "Él grita; ella no le copia: respira, baja la voz y muestra las palmas", answer: "No se contagia del enfado y así él se va calmando", options: ["No se contagia del enfado y así él se va calmando", "Ella tiene miedo y se rinde", "Ella lo está provocando"] },
  { gif: "assets/gifs/pj_misdirection.gif", cue: "Uno señala lejos con un mapa mientras otro acerca la mano a su bolso", answer: "Te desvían la mirada para que no veas lo importante", options: ["Te desvían la mirada para que no veas lo importante", "Le están ayudando de verdad", "Es una casualidad"] },
  { gif: "assets/gifs/sh_brain_glitches.gif", cue: "Tras un parpadeo, el jarrón cambió de color y el cuadro se torció", answer: "El cerebro no ve los cambios si no miras a propósito", options: ["El cerebro no ve los cambios si no miras a propósito", "Nadie podría verlo nunca", "Solo cambió la luz"] },
  { gif: "assets/gifs/sh_five_senses.gif", cue: "Llaves que suenan, olor a tabaco, mano con callos y abrigo que gotea", answer: "Las pistas también se oyen, se huelen y se tocan", options: ["Las pistas también se oyen, se huelen y se tocan", "Solo importa lo que se ve", "Son detalles sin valor"] },
  { gif: "assets/gifs/fp_staging.gif", cue: "Cristales caídos hacia fuera, suelo limpio, joyero intacto y papeles en fila", answer: "El robo está preparado: alguien montó la escena", options: ["El robo está preparado: alguien montó la escena", "Fue un robo normal", "Fue el viento"] },
  { gif: "assets/gifs/cl_your_signal.gif", cue: "Aparta la carpeta, descruza los brazos y enseña las palmas", answer: "Se quita barreras y transmite confianza", options: ["Se quita barreras y transmite confianza", "Se prepara para irse", "Está enfadado"] },
  { gif: "assets/gifs/l_routine_patterns.gif", cue: "Siempre pasa a las 8:00 con café; un día llega a las 9:40, sin café y corriendo", answer: "Un cambio brusco en su rutina: algo le está pasando", options: ["Un cambio brusco en su rutina: algo le está pasando", "Es un día normal", "Es otra persona"] },
  { gif: "assets/gifs/sh_plain_sight.gif", cue: "Cuatro objetos corrientes en una mesa; una mano los junta y unos hilos los unen", answer: "Datos sueltos sin valor que juntos cuentan una historia", options: ["Datos sueltos sin valor que juntos cuentan una historia", "Cada objeto es una prueba definitiva", "Desorden sin importancia"] },
  { gif: "assets/gifs/sh_missing.gif", cue: "Alguien entra de noche y el perro de la casa lo mira y no ladra", answer: "El perro conocía a quien entró: la ausencia es la pista", options: ["El perro conocía a quien entró: la ausencia es la pista", "El perro estaba dormido y no importa", "Nadie entró en la casa"] },
  { gif: "assets/gifs/pj_poker_face.gif", cue: "Una chispa de sorpresa al ver las cartas y, tras soltar el aire despacio, la cara vuelve a su expresión de siempre", answer: "Control: el gesto se escapa, pero vuelve rápido a la cara base", options: ["Control: el gesto se escapa, pero vuelve rápido a la cara base", "Tiene una mano mala y se rinde", "Está aburrido"] },
  { gif: "assets/gifs/pj_grey_man.gif", cue: "En una estación, una persona con ropa corriente camina al ritmo de todos y observa de reojo; otra se para de golpe y mira atrás", answer: "La primera pasa desapercibida; la segunda llama la atención por su movimiento errático", options: ["La primera pasa desapercibida; la segunda llama la atención por su movimiento errático", "Las dos pasan igual de desapercibidas", "La primera es la más sospechosa"] },
  { gif: "assets/gifs/pv_provocation.gif", cue: "Le lanzan una pulla delante de todos; suelta el aire, baja los hombros y responde con una pregunta tranquila", answer: "No muerde el anzuelo: devuelve la presión sin reaccionar", options: ["No muerde el anzuelo: devuelve la presión sin reaccionar", "Está a punto de explotar", "Se rinde y da la razón"] },
  { gif: "assets/gifs/cl_manipulation_tactics.gif", cue: "Ante una prueba, niega, ataca tu tono y acaba diciendo que la víctima es él", answer: "DARVO: negar, atacar e invertir víctima y culpable", options: ["DARVO: negar, atacar e invertir víctima y culpable", "Una disculpa sincera", "Un malentendido sin importancia"] },
  { gif: "assets/gifs/cl_calm_pressure.gif", cue: "Hombros tensos y puños cerrados; respira con la salida del aire más larga y los hombros bajan", answer: "Respiración táctica: el cuerpo se calma y vuelve a pensar con claridad", options: ["Respiración táctica: el cuerpo se calma y vuelve a pensar con claridad", "Se está quedando dormido", "Se prepara para discutir"] },
  { gif: "assets/gifs/cl_situational.gif", cue: "Al entrar, mira las salidas, el ambiente y se sienta de cara a la puerta", answer: "Conciencia situacional: tres segundos para tener un mapa", options: ["Conciencia situacional: tres segundos para tener un mapa", "Está buscando a un amigo", "Está nervioso sin motivo"] },
  { gif: "assets/gifs/fp_mo_signature.gif", cue: "Dos casos con herramientas distintas (palanca y piedra), pero en los dos aparece la misma grulla de papel que no hacía falta", answer: "El modus operandi cambió, pero la firma se repite: posible mismo autor", options: ["El modus operandi cambió, pero la firma se repite: posible mismo autor", "Son autores distintos porque usaron herramientas distintas", "La grulla es un detalle sin importancia"] },
  { gif: "assets/gifs/fp_geographic.gif", cue: "Cinco puntos en un mapa; se dibuja un círculo con los dos más alejados y la búsqueda se concentra hacia el centro", answer: "Perfil geográfico: la base suele estar dentro del círculo, cerca pero no encima de los hechos", options: ["Perfil geográfico: la base suele estar dentro del círculo, cerca pero no encima de los hechos", "El autor vive en el último punto", "Los puntos son al azar y no dicen nada"] },
  { gif: "assets/gifs/pv_truth_criteria.gif", cue: "Un relato con olores, una frase citada, un contratiempo y una corrección; el otro, una línea recta sin detalles", answer: "El primero tiene los criterios de un relato vivido; el segundo no prueba nada, pero pide más preguntas", options: ["El primero tiene los criterios de un relato vivido; el segundo no prueba nada, pero pide más preguntas", "El segundo es más creíble por ser directo", "Los dos son igual de creíbles"] },
  { gif: "assets/gifs/pv_cognitive_load.gif", cue: "Le piden dibujar el lugar y contarlo al revés; la bañera de su mente se desborda y el dibujo queda incompleto", answer: "Carga mental: lo inventado se rompe con preguntas que no esperaba", options: ["Carga mental: lo inventado se rompe con preguntas que no esperaba", "Está cansado y no significa nada", "Dibuja mal porque es zurdo"] },
  { gif: "assets/gifs/pj_influence_principles.gif", cue: "Un regalo pequeño, siluetas que hacen lo mismo, una bata blanca y un reloj de arena: las cerraduras giran una a una", answer: "Los atajos de Cialdini: reciprocidad, prueba social, autoridad y escasez", options: ["Los atajos de Cialdini: reciprocidad, prueba social, autoridad y escasez", "Una persona que decide con calma y por razones", "Una cerradura que se abre por casualidad"] },
  { gif: "assets/gifs/cl_influence_defense.gif", cue: "La mano va a firmar con prisa; se para, da la vuelta al reloj de arena y el regalo deja ver un anzuelo", answer: "Defensa ante los atajos: pausa, quitar la prisa y ver el regalo como táctica", options: ["Defensa ante los atajos: pausa, quitar la prisa y ver el regalo como táctica", "Firmar rápido para no perder la oferta", "Devolver el favor firmando"] },
  { gif: "assets/gifs/l_mice_motives.gif", cue: "Cuatro símbolos alrededor de una silueta: moneda, bandera, candado y corona; se enciende la corona unida a una grieta en el pecho", answer: "MICE: el ego (sentirse reconocido) es lo que más le mueve", options: ["MICE: el ego (sentirse reconocido) es lo que más le mueve", "Solo le mueve el dinero", "No tiene ningún motivo"] },
  { gif: "assets/gifs/cl_recruitment.gif", cue: "Alguien amable ofrece un café; luego peldaños pequeños que suben y los de abajo desaparecen", answer: "Reclutamiento por escalada: primero confianza, luego tareas pequeñas, al final el punto de no retorno", options: ["Reclutamiento por escalada: primero confianza, luego tareas pequeñas, al final el punto de no retorno", "Una amistad normal sin ningún patrón", "Un ascenso en el trabajo"] },
  { gif: "assets/gifs/cl_dark_tactics.gif", cue: "Una persona en un laberinto: cada salida se cierra con un muro; al mirar desde arriba, los muros eran solo sombras", answer: "El doble vínculo: no hay respuesta correcta dentro; hay que salir del marco y nombrarlo", options: ["El doble vínculo: no hay respuesta correcta dentro; hay que salir del marco y nombrarlo", "Hay que probar todas las salidas hasta acertar", "Un laberinto normal sin ninguna trampa"] },
  { gif: "assets/gifs/cl_scams.gif", cue: "Un mensaje amable, pequeñas monedas que llegan, un reloj de arena con prisa y luego piden meter un montón grande", answer: "El guion de las estafas: contacto, confianza, pequeña ganancia, prisa y pago irreversible", options: ["El guion de las estafas: contacto, confianza, pequeña ganancia, prisa y pago irreversible", "Una inversión que funciona porque ya pagó algo", "Un amigo que comparte su suerte"] },
  { gif: "assets/gifs/cl_obedience.gif", cue: "Una figura con bata señala interruptores; la persona duda, pero cuando otros dos se levantan, ella también aparta la mano", answer: "Obediencia a la autoridad (Milgram): un aliado que dice «no» hace que los demás también se atrevan", options: ["Obediencia a la autoridad (Milgram): un aliado que dice «no» hace que los demás también se atrevan", "La autoridad siempre tiene razón", "La gente obedece solo cuando la amenazan"] },
  { gif: "assets/gifs/cl_fear_f3.gif", cue: "Ante una sombra, de la persona salen tres siluetas: puños en alto, corriendo y quieta como piedra; luego da un paso fuera de una X", answer: "Patrón F3 (luchar, huir o congelarse) y «sal de la X»", options: ["Patrón F3 (luchar, huir o congelarse) y «sal de la X»", "La persona se queda helada porque es cobarde", "Una persona haciendo ejercicio"] },
  { gif: "assets/gifs/pv_authorship.gif", cue: "Una lupa pasa por un texto; los trazos sueltan una huella dorada que encaja con la de otra hoja y aparece una silueta con maletín", answer: "Huella lingüística: el idiolecto y la jerga de oficio delatan quién escribió el texto", options: ["Huella lingüística: el idiolecto y la jerga de oficio delatan quién escribió el texto", "Análisis de la letra para saber la personalidad", "Una hoja copiada de otra"] },
  { gif: "assets/gifs/sh_spatial_memory.gif", cue: "Una habitación vista desde arriba se divide en cuatro zonas que se iluminan por turnos; luego un plano dorado delata la silla que se movió", answer: "Memoria espacial: barrido por zonas y plano mental para detectar cambios", options: ["Memoria espacial: barrido por zonas y plano mental para detectar cambios", "Decorar una habitación con orden", "Contar cuántos muebles hay"] },
  { gif: "assets/gifs/sh_naturalist.gif", cue: "Una lupa sobre el barro de un zapato descubre polen y una semilla; de ahí sale un mapa hasta un bosque junto a un río", answer: "Inteligencia naturalista: barro, polen y semillas cuentan dónde estuvo alguien", options: ["Inteligencia naturalista: barro, polen y semillas cuentan dónde estuvo alguien", "Limpiar zapatos con cuidado", "Adivinar el tiempo que hará"] },
  { gif: "assets/gifs/se_kinesthetic.gif", cue: "Una luz recorre el cuerpo de alguien y suelta sus hombros tensos; luego copia un instante la postura encogida de otra persona y le tiende la mano", answer: "Inteligencia corporal: escanear tu cuerpo, calmarlo e imitar para sentir lo que siente el otro", options: ["Inteligencia corporal: escanear tu cuerpo, calmarlo e imitar para sentir lo que siente el otro", "Una clase de baile", "Corregir la postura para no tener dolor de espalda"] },
  { gif: "assets/gifs/l_intrapersonal.gif", cue: "Alguien mira su reflejo, ve engranajes que se atascan y traza un desvío alrededor de la roca que bloquea su camino hacia una estrella", answer: "Inteligencia intrapersonal: conocer tus fallos, planear el obstáculo y dirigir tu mente", options: ["Inteligencia intrapersonal: conocer tus fallos, planear el obstáculo y dirigir tu mente", "Mirarse al espejo para ganar confianza", "Arreglar una máquina estropeada"] },
  { gif: "assets/gifs/pj_emotion_map.gif", cue: "Alguien escucha inclinado a una persona encogida; la nube gris de su pecho toma forma, se aclara y aparece un camino de luz entre las dos", answer: "Inteligencia interpersonal: nombrar la emoción, validarla y preguntar qué necesita", options: ["Inteligencia interpersonal: nombrar la emoción, validarla y preguntar qué necesita", "Una sesión de hipnosis", "Convencer a alguien de que no está triste"] },
  { gif: "assets/gifs/pj_life_reading.gif", cue: "Un adulto en un banco proyecta la sombra encogida de un niño; alguien le escucha y un hilo dorado hace que la sombra se levante y brille", answer: "Leer la historia de una vida: las heridas de la infancia se comprenden y se acompañan, no se etiquetan", options: ["Leer la historia de una vida: las heridas de la infancia se comprenden y se acompañan, no se etiquetan", "Recordar la infancia con nostalgia", "Adivinar la edad de alguien"] },
  { gif: "assets/gifs/pj_behavior_design.gif", cue: "Una luz se enciende, alguien tira de una palanca y a veces cae una moneda; unos hilos atan sus muñecas a la máquina hasta que los corta", answer: "Psicología conductual: disparador, conducta y recompensa impredecible que engancha", options: ["Psicología conductual: disparador, conducta y recompensa impredecible que engancha", "Ganar dinero con suerte", "Arreglar una máquina tragaperras"] },
  { gif: "assets/gifs/pj_tailored_persuasion.gif", cue: "Alguien le habla a tres personas con un símbolo distinto sobre cada una (escalera, escudo, corazón) y a cada una le ofrece lo que encaja con su símbolo", answer: "Persuasión a medida: hablar según cómo decide y qué valora cada persona", options: ["Persuasión a medida: hablar según cómo decide y qué valora cada persona", "Repartir regalos en una reunión", "Dar la misma charla a todo el mundo"] },
  { gif: "assets/gifs/cl_dark_personalities.gif", cue: "Una persona encantadora ofrece una flor, pero desprecia a un camarero y su sombra en la pared es angulosa y enorme; cuando le dicen «alto», finge tristeza", answer: "Personalidades oscuras: el patrón se ve en cómo tratan a quien no les sirve y en su reacción al «no»", options: ["Personalidades oscuras: el patrón se ve en cómo tratan a quien no les sirve y en su reacción al «no»", "Una persona tímida que se pone nerviosa", "Un actor ensayando un papel"] },
  { gif: "assets/gifs/l_pattern_recognition.gif", cue: "Sobre un tablero de ajedrez las piezas se agrupan en bloques dorados; en un tablero al azar no se forma ninguno, y una pieza que rompe el patrón brilla en rojo", answer: "Reconocer patrones: el experto ve bloques conocidos y nota lo que no encaja", options: ["Reconocer patrones: el experto ve bloques conocidos y nota lo que no encaja", "Memorizar todas las piezas una a una", "Mover las piezas al azar"] },
  { gif: "assets/gifs/l_strategy.gif", cue: "En un mapa, una ficha dorada con un círculo de cuatro flechas espera junto a un río mientras la gris se atasca, y cruza cuando se ilumina el puente", answer: "Estrategia: objetivo claro, ciclo observar-orientarse-decidir-actuar y elegir el momento", options: ["Estrategia: objetivo claro, ciclo observar-orientarse-decidir-actuar y elegir el momento", "Un juego de mesa de carreras", "Ir siempre por el camino más corto"] },
  { gif: "assets/gifs/l_source_grading.gif", cue: "Cinco hojas iguales llegan a la mesa; sus hilos dorados se juntan en una sola hoja sin firma y el analista solo sella la que viene por otro camino", answer: "Higiene de la información: separar la fuente del dato y no confundir eco con confirmación", options: ["Higiene de la información: separar la fuente del dato y no confundir eco con confirmación", "Ordenar papeles por fecha", "Fotocopiar un documento importante"] },
  { gif: "assets/gifs/l_decision_threshold.gif", cue: "Una balanza: con una casa en juego la línea dorada está casi en el suelo y la persona sale corriendo; con una persona en juego, la línea está muy arriba y espera con una lupa", answer: "Umbrales de decisión: actuar según lo que cuesta cada error", options: ["Umbrales de decisión: actuar según lo que cuesta cada error", "Pesar objetos para venderlos", "Equilibrar la dieta"] },
  { gif: "assets/gifs/l_game_theory.gif", cue: "Dos figuras frente a un tablero dorado; una mueve un saco de monedas y la otra sigue el saco con su pieza; detrás de una, un barco se hunde y la otra retrocede", answer: "Teoría de juegos: incentivos, compromiso creíble y la jugada del otro", options: ["Teoría de juegos: incentivos, compromiso creíble y la jugada del otro", "Una partida de ajedrez normal", "Un naufragio"] },
  { gif: "assets/gifs/pj_duping_delight.gif", cue: "Al ver que le aceptan la explicación, a alguien se le escapa una sonrisa y aprieta los labios para taparla; el otro vuelve a coger los papeles", answer: "El placer de engañar: una sonrisa que no encaja y se intenta tapar", options: ["El placer de engañar: una sonrisa que no encaja y se intenta tapar", "Una sonrisa de alegría sincera", "Nervios normales de cualquier entrevista"] },
  { gif: "assets/gifs/pe_active_listening.gif", cue: "Alguien guarda el móvil, asiente, resume en una frase lo que oyó y deja un silencio; la otra persona sonríe y sigue contando más", answer: "Escucha activa: preguntar, resumir con tus palabras y dejar silencios", options: ["Escucha activa: preguntar, resumir con tus palabras y dejar silencios", "Una entrevista de trabajo", "Dar un consejo rápido"] },
  { gif: "assets/gifs/pe_voss_calibrated.gif", cue: "Ante una petición enorme, alguien abre las manos y pregunta con calma; un signo de interrogación dorado flota y el otro tacha su cifra y escribe una menor", answer: "Preguntas calibradas de Chris Voss: «¿Cómo se supone que voy a hacer eso?»", options: ["Preguntas calibradas de Chris Voss: «¿Cómo se supone que voy a hacer eso?»", "Un ultimátum en una negociación", "Regatear gritando"] },
  { gif: "assets/gifs/pe_voss_bargain.gif", cue: "Una mano ofrece monedas en pilas que crecen cada vez menos y al final añade una pequeña llave; la otra mano empuja el coche en miniatura hacia ella", answer: "El método Ackerman: escalones cada vez más pequeños y un extra no monetario al final", options: ["El método Ackerman: escalones cada vez más pequeños y un extra no monetario al final", "Pagar el precio que piden", "Una subasta con varios compradores"] },
  { gif: "assets/gifs/pe_conversational_hypnosis.gif", cue: "Alguien asiente dos veces a cosas obvias mientras unas ondas doradas salen de la voz del otro; sus hombros bajan y se relaja en el sillón", answer: "Hipnosis conversacional: acompasar con verdades y luego guiar con sugerencias", options: ["Hipnosis conversacional: acompasar con verdades y luego guiar con sugerencias", "Una conversación aburrida", "Una orden directa"] },
  { gif: "assets/gifs/pe_compliance_sequences.gif", cue: "Alguien firma un papel pequeño, sube un escalón, firma otro mayor y sube otro; ante un papel enorme se para, mira atrás y lo deja en el suelo", answer: "Secuencias del «sí»: el pie en la puerta (y cómo frenarlo)", options: ["Secuencias del «sí»: el pie en la puerta (y cómo frenarlo)", "Subir escaleras para hacer ejercicio", "Firmar un contrato de alquiler"] },
  { gif: "assets/gifs/pe_chase_hughes.gif", cue: "Alguien entra tranquilo, aguanta una pausa larga sin moverse y, al hablar, el otro se lleva la mano al pecho con orgullo y le brilla una insignia dorada", answer: "Chase Hughes: comodidad, autoridad sobre uno mismo y acuerdo de identidad", options: ["Chase Hughes: comodidad, autoridad sobre uno mismo y acuerdo de identidad", "Una entrega de premios", "Un interrogatorio agresivo"] },
  { gif: "assets/gifs/pe_needs_map.gif", cue: "Alguien presume y una corona dorada brilla al recibir un aplauso; cuando otro presume más, la corona se apaga y la persona se va molesta", answer: "El mapa de necesidades: dar al otro lo que busca y no robárselo", options: ["El mapa de necesidades: dar al otro lo que busca y no robárselo", "Una coronación", "Una competición de oratoria"] },
  { gif: "assets/gifs/pe_framing.gif", cue: "El mismo vaso a medio llenar dentro de un marco dorado hace sonreír y dentro de un marco roto hace fruncir el ceño; al quitar el marco, alguien mide el agua con una regla", answer: "El encuadre: el mismo dato presentado de otra forma cambia la decisión", options: ["El encuadre: el mismo dato presentado de otra forma cambia la decisión", "Un experimento de física", "Decorar una mesa"] },
  { gif: "assets/gifs/pe_storytelling.gif", cue: "Junto a una hoguera, del humo sale un personaje dorado que tropieza con una roca y la escala; los oyentes descruzan los brazos y se inclinan hacia delante", answer: "Persuadir con historias: el transporte narrativo baja la guardia", options: ["Persuadir con historias: el transporte narrativo baja la guardia", "Una acampada con amigos", "Una clase de historia"] },
  { gif: "assets/gifs/pe_cialdini_reciprocity.gif", cue: "Un camarero deja un caramelo con la cuenta, se aleja, vuelve con otro como sorpresa y el cliente deja más propina", answer: "Cialdini: reciprocidad con un regalo significativo, inesperado y personal", options: ["Cialdini: reciprocidad con un regalo significativo, inesperado y personal", "Escasez de caramelos", "Un camarero distraído"] },
  { gif: "assets/gifs/pe_cialdini_social_proof.gif", cue: "Una persona mira al cielo, luego otra, luego un grupo, y al final toda la acera mira hacia arriba aunque solo hay una estrella", answer: "Cialdini: prueba social, copiamos lo que hacen los demás", options: ["Cialdini: prueba social, copiamos lo que hacen los demás", "Un eclipse de luna", "Una manifestación"] },
  { gif: "assets/gifs/pe_cialdini_authority_scarcity.gif", cue: "Dos tarros de galletas iguales; uno se vacía hasta quedar en dos galletas y la persona va a por él, pero se detiene y coge del tarro lleno", answer: "Cialdini: la escasez hace que algo parezca más valioso (y cómo frenarla)", options: ["Cialdini: la escasez hace que algo parezca más valioso (y cómo frenarla)", "Una receta de galletas", "Elegir el tarro más bonito"] },
  { gif: "assets/gifs/pe_cialdini_liking.gif", cue: "Dos desconocidos descubren que llevan la misma insignia dorada, se ríen, encajan juntos una pieza de puzle y se dan la mano", answer: "Cialdini: simpatía por semejanza, elogio y colaboración", options: ["Cialdini: simpatía por semejanza, elogio y colaboración", "Un concurso de puzles", "Una entrega de medallas"] },
  { gif: "assets/gifs/pe_presuasion.gif", cue: "Antes de abrir la carpeta, alguien hace una pregunta y el otro se lleva la mano al pecho orgulloso; una luz dorada ilumina la carpeta y el otro asiente", answer: "Pre-suasión: preparar el momento justo antes de pedir", options: ["Pre-suasión: preparar el momento justo antes de pedir", "Firmar un contrato con prisa", "Una entrevista policial"] },
  { gif: "assets/gifs/pe_harvard_interests.gif", cue: "Dos personas tiran de la misma naranja; tras preguntarse para qué la quieren, una se queda la cáscara y la otra la pulpa", answer: "Negociación de Harvard: intereses, no posiciones", options: ["Negociación de Harvard: intereses, no posiciones", "Partir la diferencia", "Una pelea por la comida"] },
  { gif: "assets/gifs/pe_harvard_batna.gif", cue: "Detrás de una persona se ilumina una puerta abierta y se relaja; sobre la mesa se marca una franja entre dos límites y ahí se dan la mano", answer: "Harvard: la MAAN (tu alternativa) y la zona de posible acuerdo", options: ["Harvard: la MAAN (tu alternativa) y la zona de posible acuerdo", "Una salida de emergencia", "Medir una mesa"] },
  { gif: "assets/gifs/pe_ury_past_no.gif", cue: "Ante un ataque, alguien respira, mira la escena desde un balcón, vuelve a escuchar y tiende un puente dorado que el otro cruza", answer: "William Ury: subir al balcón y tender un puente de oro", options: ["William Ury: subir al balcón y tender un puente de oro", "Una visita turística", "Huir de una discusión"] },
  { gif: "assets/gifs/pe_difficult_conversations.gif", cue: "Dos personas tensas en un sofá, cada una con su nube gris; al hablar y escucharse aparece una nube dorada común y apartan el cojín que las separaba", answer: "Conversaciones difíciles: qué pasó, sentimientos e identidad, empezando por la tercera historia", options: ["Conversaciones difíciles: qué pasó, sentimientos e identidad, empezando por la tercera historia", "Una tarde de lluvia", "Una terapia de relajación"] },
];

function renderFlashTestView(ws) {
  const stats = state.progress.flash_stats || { total: 0, correct: 0 };
  const idx = state.flashIndex || 0;
  const item = FLASH_ITEMS[idx % FLASH_ITEMS.length];
  const acc = stats.total ? `${Math.round((stats.correct / stats.total) * 100)}%` : "—";

  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">Percepción rápida · aciertos: ${acc} (${stats.correct}/${stats.total})</span>
      <h2>Flash Test de Microseñales (200 ms – 1000 ms)</h2>
    </div>
    <div class="card" style="margin-bottom:18px;">
      <div class="forensic-controls" style="margin-bottom:12px;">
        <select id="flash-speed" class="search-input select-narrow">
          <option value="200">200 ms (microexpresión real)</option>
          <option value="500" selected>500 ms (rápido)</option>
          <option value="1000">1000 ms (base)</option>
        </select>
        <button class="btn-primary" id="btn-flash-start">Iniciar destello</button>
        <button class="btn-secondary" id="btn-flash-next">Siguiente señal</button>
      </div>
      <div class="gif-frame" id="flash-stage">
        <img id="flash-img" src="${esc(item.gif)}" alt="Flash cue" style="display:none;" />
        <div id="flash-msg" class="gif-placeholder">Pulsa «Iniciar destello» para observar la señal durante unos milisegundos.</div>
      </div>
    </div>
    <div class="card">
      <h3>Identifica la señal observada</h3>
      <div class="drill-options" id="flash-options"></div>
      <div class="explanation" id="flash-exp" style="display:none;"></div>
    </div>
  `;

  document.getElementById("btn-flash-start").onclick = () => {
    const ms = Number(document.getElementById("flash-speed").value);
    const img = document.getElementById("flash-img");
    const msg = document.getElementById("flash-msg");
    msg.style.display = "none";
    img.style.display = "block";
    setTimeout(() => {
      img.style.display = "none";
      msg.style.display = "block";
      msg.textContent = `Destello completado (${ms} ms). Selecciona qué viste.`;
    }, ms);
  };

  document.getElementById("btn-flash-next").onclick = () => {
    state.flashIndex = ((state.flashIndex || 0) + 1) % FLASH_ITEMS.length;
    renderFlashTestView(ws);
  };

  const opts = document.getElementById("flash-options");
  shuffle(item.options).forEach(opt => {
    const b = document.createElement("button");
    b.className = "option-btn";
    b.textContent = opt;
    b.onclick = async () => {
      const ok = opt === item.answer;
      [...opts.children].forEach(ch => {
        ch.disabled = true;
        if (ch.textContent === item.answer) ch.classList.add("correct");
        else if (ch === b && !ok) ch.classList.add("wrong");
      });
      const exp = document.getElementById("flash-exp");
      exp.style.display = "block";
      exp.innerHTML = `<strong>${ok ? "Acierto:" : "Revisa la señal:"}</strong> ${esc(item.cue)} → <em>${esc(item.answer)}</em>.`;
      if (!state.progress.flash_stats) state.progress.flash_stats = { total: 0, correct: 0 };
      state.progress.flash_stats.total += 1;
      if (ok) state.progress.flash_stats.correct += 1;
      reward(ok, b, { base: 15 });
      if (ok) track("flash");
      await persistProgress();
    };
    opts.appendChild(b);
  });
}

/* ---------- Niveles ---------- */

function renderLevelsView(ws) {
  const levels = [
    { key: "Nivel 1", title: "Nivel 1 — Lo básico", desc: "Entrenar la atención (juego de Kim, mirar sin que se note), leer manos y zapatos en orden lugar → cuerpo → gesto, saber qué es normal en cada persona y usar esto con ética." },
    { key: "Nivel 2", title: "Nivel 2 — Practicando", desc: "Palacio mental, piel y objetos personales, gestos rápidos de la cara, mirada, distancias, conexión, empezar por lo más común, buenas preguntas y que no te lean." },
    { key: "Nivel 3", title: "Nivel 3 — Avanzado", desc: "Leer lugares, leer los músculos, practicar con cartas, patrones en la rutina, palabras que delatan, tipos de mentira, empatía que calma (FBI), la voz y tus propios errores al leer." },
    { key: "Nivel 4", title: "Nivel 4 — Experto", desc: "Ir del efecto a la causa, pensar varias jugadas adelante, leer en vivo, entrevistar a dos personas juntas, el método Scharff y reconocer un interrogatorio de presión." }
  ];
  const mods = allModules();

  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">Tu avance por niveles · ${computeXp()} XP</span>
      <h2>Ruta de Entrenamiento (Nivel 1 → Nivel 4)</h2>
    </div>
    ${levels.map(lv => {
      const list = mods.filter(m => m.level.startsWith(lv.key));
      const done = list.filter(m => state.progress.completed_modules.includes(m.id)).length;
      return `
        <div class="card" style="margin-bottom:16px;">
          <div class="pillar-row-head">
            <h3 style="margin:0;">${esc(lv.title)}</h3>
            <span class="timer-pill">${done} / ${list.length} dominados</span>
          </div>
          <p class="muted small" style="margin:6px 0 12px;">${esc(lv.desc)}</p>
          <div class="level-grid">
            ${list.map(m => {
              const isDone = state.progress.completed_modules.includes(m.id);
              return `
                <button class="option-btn level-mod-btn ${isDone ? "correct" : ""}" data-id="${esc(m.id)}">
                  <div class="lvl-title">${esc(m.title)} ${isDone ? ico("check") : ""}</div>
                  <div class="lvl-meta">${esc(m.pillarName)} ${masteryDots(m.id)}</div>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }).join("")}
  `;

  ws.querySelectorAll(".level-mod-btn").forEach(btn => {
    btn.onclick = () => go("module", { activeModuleId: btn.dataset.id });
  });
}

/* ---------- Arena 60s (nivel 2: reconocer sin nombre) ---------- */

function renderChallengesView(ws) {
  const bestStreak = state.progress.best_streak || 0;
  const wins = state.progress.challenge_wins || 0;
  const levelFilter = state.challengeLevel || "Todos";
  const pillarFilter = state.challengePillar || "todos";

  ws.innerHTML = `
    <div class="module-header">
      <span class="level-pill">Arena 60 s · mejor racha: ${bestStreak} · retos superados: ${wins}</span>
      <h2>Desafíos Cronometrados — Reconocer sin Nombre</h2>
      <p class="muted small" style="margin-top:6px;">El nombre de la técnica se oculta hasta que respondes: cada acierto desbloquea el nivel 2 de dominio de esa técnica.</p>
    </div>
    <div class="card" style="margin-bottom:18px;">
      <div class="forensic-controls" style="margin-bottom:0;">
        <select id="chal-level" class="search-input select-narrow">
          ${["Todos", "Nivel 1", "Nivel 2", "Nivel 3", "Nivel 4"].map(l => `<option value="${l}" ${levelFilter === l ? "selected" : ""}>${l === "Todos" ? "Todos los niveles" : l}</option>`).join("")}
        </select>
        <select id="chal-pillar" class="search-input select-narrow">
          <option value="todos">Todos los pilares</option>
          ${openPillars().map(p => `<option value="${esc(p.id)}" ${pillarFilter === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}
        </select>
        <button class="btn-primary" id="btn-start-challenge">Iniciar desafío (5 preguntas · 3 vidas)</button>
      </div>
    </div>
    <div id="challenge-arena"></div>
  `;

  document.getElementById("chal-level").onchange = (e) => { state.challengeLevel = e.target.value; };
  document.getElementById("chal-pillar").onchange = (e) => { state.challengePillar = e.target.value; };

  document.getElementById("btn-start-challenge").onclick = () => {
    const lv = document.getElementById("chal-level").value;
    const pil = document.getElementById("chal-pillar").value;
    const filtered = allModules()
      .filter(m => lv === "Todos" || m.level.startsWith(lv))
      .filter(m => pil === "todos" || m.pillarId === pil);
    const pool = filtered.flatMap(m => drillsOf(m).map(d => ({ ...d, modId: m.id, modTitle: m.title, gif: m.gif })));
    const arena = document.getElementById("challenge-arena");
    if (pool.length < 5) {
      arena.innerHTML = `<div class="card">No hay suficientes ejercicios con ese filtro. Amplía nivel o pilar.</div>`;
      return;
    }
    const deck = shuffle(pool).slice(0, 5);

    let qIdx = 0;
    let lives = 3;
    let streak = 0;
    let maxStreak = 0;
    let score = 0;
    let timeLeft = 60;
    let finished = false;

    const timer = setInterval(() => {
      if (finished) return;
      timeLeft -= 1;
      const tEl = document.getElementById("arena-timer");
      if (tEl) tEl.textContent = `${timeLeft}s`;
      if (timeLeft <= 0) finishArena("Tiempo agotado");
    }, 1000);
    state.arenaTimer = timer;

    async function finishArena(reason) {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      const passed = score >= 4 && lives > 0;
      if (passed) state.progress.challenge_wins = (state.progress.challenge_wins || 0) + 1;
      if (maxStreak > (state.progress.best_streak || 0)) state.progress.best_streak = maxStreak;
      track("arena");
      if (passed) {
        sfx("achv");
        setTimeout(() => confetti(), 150);
      }
      await persistProgress();
      renderSidebar();
      arena.innerHTML = `
        <div class="card">
          <h3>${passed ? `${ico("trophy")} ¡Desafío superado!` : `${ico("swords")} Desafío finalizado`}</h3>
          <p style="margin:10px 0;">Motivo: <strong>${esc(reason)}</strong> · Aciertos: <strong>${score}/5</strong> · Racha máxima: <strong>${maxStreak}</strong></p>
          <button class="btn-primary" id="btn-retry-arena">Jugar otro desafío</button>
        </div>
      `;
      document.getElementById("btn-retry-arena").onclick = () => renderChallengesView(ws);
    }

    function renderQ() {
      if (finished) return;
      if (lives <= 0) return finishArena("Sin vidas");
      if (qIdx >= deck.length) return finishArena("Completado");
      const q = deck[qIdx];
      const opts = shuffle(q.options.map((t, i) => ({ t, ok: i === q.correct_index })));
      arena.innerHTML = `
        <div class="card">
          <div class="pillar-row-head" style="margin-bottom:12px;">
            <span class="timer-pill">Pregunta ${qIdx + 1}/5 · <span id="arena-tech">técnica oculta</span></span>
            <span class="timer-pill">${ico("heart").repeat(lives)}${ico("heart", "ico-off").repeat(3 - lives)} · Racha ${streak} · ${ico("stopwatch")} <span id="arena-timer">${timeLeft}s</span></span>
          </div>
          <div class="scenario">${esc(q.scenario)}</div>
          <p><strong>${esc(q.question)}</strong></p>
          <div class="drill-options" id="arena-opts"></div>
          <div class="explanation" id="arena-exp" style="display:none;"></div>
        </div>
      `;
      const optsEl = document.getElementById("arena-opts");
      opts.forEach((o, i) => {
        const b = document.createElement("button");
        b.className = "option-btn";
        b.textContent = o.t;
        b.onclick = () => {
          [...optsEl.children].forEach((ch, ci) => {
            ch.disabled = true;
            if (opts[ci].ok) ch.classList.add("correct");
            else if (ci === i && !o.ok) ch.classList.add("wrong");
          });
          let gained = false;
          if (o.ok) {
            score += 1;
            streak += 1;
            maxStreak = Math.max(maxStreak, streak);
            gained = setMastery(q.modId, "unnamed");
          } else {
            lives -= 1;
            streak = 0;
          }
          reward(o.ok, b, { base: 15 });
          persistProgress();
          document.getElementById("arena-tech").textContent = q.modTitle;
          const exp = document.getElementById("arena-exp");
          exp.style.display = "block";
          exp.innerHTML = `${esc(q.explanation)}${gained ? `<div class="gain">${ico("star")} Estrella 2: ${esc(q.modTitle)}</div>` : ""}<br><button class="btn-primary" id="arena-next" style="margin-top:8px;">Continuar</button>`;
          document.getElementById("arena-next").onclick = () => { qIdx += 1; renderQ(); };
        };
        optsEl.appendChild(b);
      });
    }

    renderQ();
  };
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

init();
