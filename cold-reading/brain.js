/* ---------- Los cerebros del profesor ----------
   El profesor responde con lo que hay en los repositorios de GitHub del usuario (cerebro de persuasión,
   cerebro de hipnosis y segundo cerebro). Son PRIVADOS: su texto no está en esta página. El paquete
   cerebros.json.gz (lo arma cerebros.py) llega a este aparato por uno de estos caminos:
   1. El servidor local del PC: api/cerebros.
   2. GitHub, con un token de solo lectura que el usuario pega una vez (se queda en este aparato).
   3. El archivo, cargado a mano.
   Se guarda en IndexedDB de este aparato. A la IA solo se envían los pocos trozos que sirven para cada pregunta. */

const BR_STORE = "crl.brain.v1";
const BR_OWNER = "alfredotorrespamplona-tech";
const BR_REPO = "cold-reading-training-lab";
const BR_FILE = "cerebro/cerebros.json.gz";
const BR_PAGE = `https://github.com/${BR_OWNER}/${BR_REPO}/raw/master/${BR_FILE}`;
const BR = { pack: null, loading: null, err: "" };

/* Qué cerebro pesa más según el módulo. */
const BR_FAVOR = {
  hipnosis: ["pnl", "hypnotic", "imagery", "reprog"],
  segundo: ["sales", "negotiation", "influence", "frames", "charisma"],
  persuasion: ["sherlock", "jane", "forensic", "l_method", "verbal", "defense", "senses", "persuasion"]
};
const BR_NOISE = new Set("explica explicame explicar ensena enseñame hablame dime dame cuentame ejemplo ejemplos clase leccion tema profesor quisiera puedes podrias ayuda ayudame entiendo entendi significa sirve hacer hago hace puedo debo tengo tiene todo toda hoy favor gracias hola duda pregunta".split(" "));

function brCfg() {
  try { return Object.assign({ token: "", etag: "", checked: 0 }, JSON.parse(localStorage.getItem(BR_STORE) || "{}")); } catch { return { token: "", etag: "", checked: 0 }; }
}
function brSet(patch) {
  try { localStorage.setItem(BR_STORE, JSON.stringify(Object.assign(brCfg(), patch))); } catch { /* sin espacio */ }
}

/* ---------- Guardado en el aparato ---------- */

function brDb(mode, fn) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("crl-brain", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("files");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction("files", mode);
      const r = fn(tx.objectStore("files"));
      tx.oncomplete = () => { db.close(); resolve(r.result); };
      tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

async function brParse(buf) {
  let bytes = new Uint8Array(buf);
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
    if (!window.DecompressionStream) throw new Error("Este navegador es muy antiguo para abrir los cerebros. Actualiza Chrome.");
    bytes = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }
  let pack;
  try { pack = JSON.parse(new TextDecoder().decode(bytes)); } catch { pack = null; }
  if (!pack || !Array.isArray(pack.chunks) || !Array.isArray(pack.pages) || !Array.isArray(pack.brains)) throw new Error("Ese archivo no es el de los cerebros (cerebros.json.gz).");
  const flat = (s) => ` ${srchNorm(s).replace(/[^a-z0-9ñ]+/g, " ")} `;
  pack.titles = pack.pages.map(p => flat(p[1]));
  pack.norm = [];
  for (let i = 0; i < pack.chunks.length; i++) {
    pack.norm.push(flat(`${pack.chunks[i][1]} ${pack.chunks[i][2]}`));
    if (i % 1500 === 1499) await new Promise(r => setTimeout(r)); // no congela la pantalla
  }
  pack.avg = pack.norm.reduce((a, s) => a + s.length, 0) / (pack.norm.length || 1);
  return pack;
}

async function brUse(buf, save) {
  const pack = await brParse(buf);
  if (save) await brDb("readwrite", s => s.put(buf, "pack")).catch(() => { BR.err = "No hay espacio para guardarlos: habrá que cargarlos otra vez al abrir la app."; });
  BR.pack = pack;
  return pack;
}

function brIsLocal() { return /^(localhost|127\.0\.0\.1)$/.test(location.hostname); }

/* Carga los cerebros una vez. Devuelve el paquete, o null si todavía no están conectados. */
function brLoad() {
  if (BR.pack) return Promise.resolve(BR.pack);
  if (!BR.loading) BR.loading = (async () => {
    try {
      if (brIsLocal()) {
        const res = await fetch("api/cerebros").catch(() => null);
        if (res?.ok) return await brUse(await res.arrayBuffer(), false);
      }
      const saved = await brDb("readonly", s => s.get("pack")).catch(() => null);
      if (saved) {
        await brUse(saved, false);
        if (brCfg().token && Date.now() - brCfg().checked > 864e5) brGithub().catch(() => {}); // una vez al día mira si hay versión nueva
        return BR.pack;
      }
      if (brCfg().token) return await brGithub();
    } catch (e) { BR.err = e.message; }
    return null;
  })().finally(() => { BR.loading = null; });
  return BR.loading;
}

/* Descarga el paquete del repositorio privado con el token del usuario. */
async function brGithub(token = brCfg().token) {
  token = token.trim();
  const same = token === brCfg().token && BR.pack;
  const headers = { Accept: "application/vnd.github.raw+json", Authorization: `Bearer ${token}` };
  if (same && brCfg().etag) headers["If-None-Match"] = brCfg().etag;
  let res;
  try { res = await fetch(`https://api.github.com/repos/${BR_OWNER}/${BR_REPO}/contents/${BR_FILE}`, { headers, cache: "no-store" }); }
  catch { throw new Error("No pude conectar con GitHub. Revisa tu internet."); }
  if (res.status === 304) { brSet({ checked: Date.now() }); return BR.pack; }
  if (res.status === 401) throw new Error("GitHub no acepta ese token. Cópialo otra vez o crea uno nuevo.");
  if (res.status === 403 || res.status === 404) throw new Error(`Ese token no puede leer el repositorio «${BR_REPO}». Dale permiso de lectura (Contents: Read-only).`);
  if (!res.ok) throw new Error(`GitHub respondió con un error (${res.status}). Inténtalo más tarde.`);
  const pack = await brUse(await res.arrayBuffer(), true);
  brSet({ token, etag: res.headers.get("ETag") || "", checked: Date.now() });
  return pack;
}

async function brForget() {
  BR.pack = null; BR.err = "";
  try { localStorage.removeItem(BR_STORE); } catch { /* nada */ }
  await brDb("readwrite", s => s.delete("pack")).catch(() => {});
}

/* ---------- Búsqueda ----------
   parts = [[texto, peso], …]. Puntúa por palabras (raíces) que aparecen, dando más valor a las raras y a las del título.
   cited = fuentes de la técnica: las páginas que cita suben. */
function brSearch(parts, pillarId = "", k = 6, cited = []) {
  const p = BR.pack;
  if (!p) return [];
  const names = new Set((cited.join(" ").match(/[a-z0-9][a-z0-9_-]{5,}/g) || []));
  const isCited = p.pages.map(x => names.has(x[2].split("/").pop().slice(0, -3)));
  const weights = new Map();
  parts.forEach(([text, w]) => srchTerms(text || "").forEach(t => {
    if (t.raw.length < 3 || BR_NOISE.has(t.raw)) return;
    weights.set(t.stem, Math.max(weights.get(t.stem) || 0, w));
  }));
  const terms = [...weights].slice(0, 24).map(([stem, w]) => ({ key: ` ${stem}`, w, hits: [] }));
  if (!terms.length) return [];
  const n = p.norm.length;
  for (const t of terms) {
    for (let i = 0; i < n; i++) {
      let tf = 0, at = -1;
      while (tf < 5 && (at = p.norm[i].indexOf(t.key, at + 1)) !== -1) tf += 1;
      const inTitle = p.titles[p.chunks[i][0]].includes(t.key);
      if (tf || inTitle) t.hits.push([i, tf, inTitle]);
    }
    t.idf = Math.log(1 + (n - t.hits.length + 0.5) / (t.hits.length + 0.5));
  }
  // Un trozo vale si cubre buena parte de lo principal de la pregunta (peso 1); el resto solo ordena.
  const main = terms.filter(t => t.w >= 1 && t.hits.length);
  const mass = main.reduce((a, t) => a + t.idf, 0);
  if (!mass) return [];
  const enough = main.length > 4 ? 0.3 : 0.45;
  const score = new Map();
  for (const t of terms) for (const [i, tf, inTitle] of t.hits) {
    const s = score.get(i) || { s: 0, cover: 0 };
    const len = 0.5 + 0.5 * (p.norm[i].length / p.avg);
    s.s += t.w * t.idf * ((tf * 2.2) / (tf + 1.2 * len) + (inTitle ? 0.9 : 0));
    if (t.w >= 1) s.cover += t.idf;
    score.set(i, s);
  }
  const rank = [...score].map(([i, s]) => {
    const pid = p.chunks[i][0], brain = p.pages[pid][0];
    const favor = !pillarId ? 1 : BR_FAVOR[brain]?.includes(pillarId) ? 1.3 : 1;
    return { i, cover: s.cover / mass, s: s.s * (0.4 + 0.6 * (s.cover / mass)) * favor * (isCited[pid] ? 1.6 : 1) };
  }).filter(x => x.cover >= enough).sort((a, b) => b.s - a.s);
  const out = [], perPage = {};
  for (const r of rank) {
    const [pid, head, text] = p.chunks[r.i];
    perPage[pid] = (perPage[pid] || 0) + 1;
    if (perPage[pid] > 2) continue;
    const [brain, title] = p.pages[pid];
    out.push({ brain: p.brains.find(b => b.id === brain)?.name || brain, title, head, text });
    if (out.length >= k) break;
  }
  return out;
}

/* ---------- Ajustes: conectar los cerebros ---------- */

function brSettingsHtml() {
  const p = BR.pack;
  const num = (n) => n.toLocaleString("es");
  if (p) return `
    <div class="br-box ok">
      <b>${ico("brain")} Tus cerebros están conectados</b>
      <ul>${p.brains.map(b => `<li>${esc(b.name)}: ${num(b.pages)} páginas</li>`).join("")}</ul>
      ${BR.err ? `<p class="ai-err">${esc(BR.err)}</p>` : ""}
      ${brIsLocal() ? "" : `<div class="row-actions">
        ${brCfg().token ? `<button class="btn-secondary btn-sm" type="button" id="br-update">Buscar versión nueva</button>` : `<label class="btn-secondary btn-sm file-btn">Cargar archivo nuevo<input type="file" id="br-file" accept=".gz,.json,application/gzip,application/json" hidden></label>`}
        <button class="link-btn" type="button" id="br-forget">Desconectar</button></div>`}
      <p class="muted small" id="br-msg" role="status"></p>
    </div>`;
  if (brIsLocal()) return `<div class="br-box"><b>${ico("brain")} Conecta tus cerebros</b><p class="muted small">En el PC, ejecuta <code>python cerebros.py</code> y vuelve a abrir la app.</p></div>`;
  return `
    <div class="br-box">
      <b>${ico("brain")} Conecta tus cerebros</b>
      <p class="muted small">Son tus repositorios privados de GitHub, así que no están en esta página. Se guardan solo en este aparato. Elige una forma:</p>
      <p><b>1. Con un archivo.</b> <a href="${BR_PAGE}" target="_blank" rel="noopener">Descárgalo de tu GitHub</a> (con tu sesión iniciada) y cárgalo aquí:</p>
      <label class="btn-primary btn-sm file-btn">Cargar el archivo<input type="file" id="br-file" accept=".gz,.json,application/gzip,application/json" hidden></label>
      <details><summary><b>2. Con un token de GitHub</b> (se actualiza solo)</summary>
        <ol class="small">
          <li>Abre <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">crear token en GitHub</a>.</li>
          <li>En «Repository access» elige «Only select repositories» y marca <b>${BR_REPO}</b>.</li>
          <li>En «Permissions» añade «Contents» con «Read-only». Crea el token y cópialo.</li>
        </ol>
        <div class="br-token"><input id="br-token" type="password" autocomplete="off" placeholder="Pega tu token" aria-label="Token de GitHub"><button class="btn-secondary btn-sm" type="button" id="br-connect">Conectar</button></div>
      </details>
      <p class="muted small" id="br-msg" role="status">${esc(BR.err)}</p>
    </div>`;
}

function brBindSettings(root, onChange) {
  const msg = (t, bad) => { const el = root.querySelector("#br-msg"); if (el) { el.textContent = t; el.classList.toggle("ai-err", !!bad); } };
  const run = async (fn, wait) => {
    msg(wait);
    try { BR.err = ""; await fn(); onChange(); } catch (e) { msg(e.message, true); }
  };
  const file = root.querySelector("#br-file");
  if (file) file.onchange = () => { const f = file.files?.[0]; if (f) run(async () => brUse(await f.arrayBuffer(), true), "Cargando tus cerebros…"); file.value = ""; };
  const on = (id, fn) => { const b = root.querySelector(id); if (b) b.onclick = fn; };
  on("#br-connect", () => { const t = root.querySelector("#br-token").value; if (t.trim()) run(() => brGithub(t), "Descargando tus cerebros (unos 5 MB)…"); else msg("Pega primero el token.", true); });
  on("#br-update", () => run(() => brGithub(), "Buscando…"));
  on("#br-forget", () => run(brForget, "Borrando de este aparato…"));
}
