/* ---------- Los cerebros del profesor ----------
   El profesor responde con lo que hay en las carpetas del usuario (cerebro de persuasión, cerebro de hipnosis,
   segundo cerebro o cualquier otra). Son PRIVADAS: su texto no está en esta página ni sale de este aparato,
   salvo los pocos trozos que la IA necesita para responder cada pregunta.
   1. En el celular: se elige la carpeta completa y la app la lee entera, con sus subcarpetas (o un ZIP, o archivos).
   2. En el PC: además, el servidor local da el paquete que arma cerebros.py (api/cerebros).
   Cada cerebro se guarda en IndexedDB en dos partes: un índice de palabras (se carga en memoria) y el texto
   en bloques comprimidos (solo se abren los que hacen falta). Así caben carpetas de cientos de MB. */

const BR = { pack: null, loading: null, job: null, err: "", db: null };
const BR_CHUNK = 1100;        // letras por trozo
const BR_BLOCK = 64;          // trozos por bloque guardado
const BR_MAX_FILES = 30000;
const BR_MAX_TEXT = 220e6;
const BR_WORD = 14;           // letras de cada palabra que se guardan en el índice

const BR_READS = /\.(md|markdown|txt|html?|docx|srt|vtt)$/i;
const BR_PACK_FILE = /(^|\/)cerebros[^/]*\.json(\.gz)?$/i;
const BR_SKIP_DIR = /^(\.|node_modules$|__MACOSX$)/i;
const BR_PRIVATE_DIR = /^(perfil|personal|local|aplicaciones|comentarios|lanzamientos|planes|plan-.*)$/i;      // lo personal no se abre
const BR_PRIVATE_FILE = /bit[aá]cora|progreso|caso-aplicado|^plan-/i;
const BR_SKIP_PAGE = /(^|\/)(index|log|readme|claude|qwen|fuentes-disponibles|plantilla|prompt-maestro[^/]*|000_moc[^/]*)\.(md|txt)$/i;
const BR_SKIP_SECTION = /^([^\p{L}\d]*)(fuentes?|referencias|cerebros hermanos|enlaces|ver tambi[eé]n|relacionad\p{L}*|p[aá]ginas relacionadas|conexiones|historial|pendientes?)(?![\p{L}\d])/iu;
const BR_META = /^[^\p{L}\d]*(origen|registro|fuentes?|antes|después|tipo|estado|última actualización|relacionad[oa]s?)[^\p{L}\d]*:/iu;

const BR_NAMES = { persuasion: "Cerebro de persuasión", hipnosis: "Cerebro de hipnosis", segundo: "Segundo cerebro", tercero: "Tercer cerebro" };
/* Qué cerebro pesa más según el módulo. */
const BR_FAVOR = {
  hipnosis: ["pnl", "hypnotic", "imagery", "reprog", "life"],
  segundo: ["sales", "negotiation", "voss", "influence", "frames", "charisma"],
  persuasion: ["sherlock", "jane", "forensic", "l_method", "verbal", "defense", "senses", "persuasion"],
  tercero: ["sexual"],
  "c-tercer-cerebro-notebooklm": ["sexual"]
};
const BR_NOISE = new Set("explica explicame explicar ensena enseñame hablame dime dame cuentame ejemplo ejemplos clase leccion tema profesor quisiera puedes podrias ayuda ayudame entiendo entendi significa sirve hacer hago hace puedo debo tengo tiene todo toda hoy favor gracias hola duda pregunta".split(" "));
/* Palabras que están en todas partes: no ayudan a encontrar nada y ocupan mucho. */
const BR_COMMON = new Set("que los las una unos unas del por con para como mas pero sus este esta esto ese esa eso son fue ser muy hay sin sobre entre cuando porque tambien donde quien cual desde hasta todo todos toda todas the and you that this with for are was have your from they what".split(" "));

/* ---------- Guardado en el aparato ---------- */

function brOpen() {
  if (!BR.db) BR.db = new Promise((resolve, reject) => {
    const req = indexedDB.open("crl-brain", 2);
    req.onupgradeneeded = () => ["files", "brains", "text"].forEach(n => { if (!req.result.objectStoreNames.contains(n)) req.result.createObjectStore(n); });
    req.onerror = () => { BR.db = null; reject(req.error); };
    req.onsuccess = () => {
      req.result.onversionchange = () => { req.result.close(); BR.db = null; };
      req.result.onclose = () => { BR.db = null; };
      resolve(req.result);
    };
  });
  return BR.db;
}

async function brDb(store, mode, fn) {
  const db = await brOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const r = fn(tx.objectStore(store));
    tx.oncomplete = () => resolve(r?.result);
    tx.onerror = tx.onabort = () => reject(tx.error || new Error("No pude guardar en este aparato."));
  });
}

async function brPipe(bytes, stream) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
}

/* Deja respirar a la pantalla mientras se lee una carpeta grande. Con un mensaje y no con setTimeout,
   que los navegadores frenan a uno por segundo si cambias de app. */
let brLast = 0;
async function brBreathe() {
  if (performance.now() - brLast < 40) return;
  await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
  brLast = performance.now();
  if (BR.job?.stop) throw new Error("Lo dejé a medias, como pediste.");
}

/* ---------- Leer: de una página a trozos ---------- */

const brFlat = (s) => ` ${srchNorm(s).replace(/[^a-z0-9]+/g, " ").trim()} `;

function brClean(line) {
  if (/[[<]/.test(line)) line = line
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, "$1").replace(/<[^>]{1,200}>/g, "");
  if (/[*_`]/.test(line)) line = line.replace(/\*+|__|`/g, "");
  if (/^[\s|:-]+$/.test(line)) return "";
  if (/^\s*\|/.test(line)) line = line.trim().replace(/^\|+|\|+$/g, "").split("|").map(c => c.trim()).filter(Boolean).join(" · ");
  return line.replace(/^\s*[>#]+\s*/, "").trimEnd();
}

/* Título y trozos [sección, texto]. Mismo corte que cerebros.py. */
function brSplit(text) {
  text = text.replace(/^---\n[\s\S]*?\n---\n/, "");
  let title = "", head = "", skip = 0, cur = [];
  const out = [];
  const flush = () => {
    let acc = "";
    for (let line of cur) {
      if (!line.trim()) continue;
      while (line.length > BR_CHUNK) {
        const cut0 = Math.max(line.lastIndexOf(". ", BR_CHUNK), line.lastIndexOf("; ", BR_CHUNK));
        const cut = cut0 > 300 ? cut0 + 1 : BR_CHUNK;
        if (acc) { out.push([head, acc]); acc = ""; }
        out.push([head, line.slice(0, cut).trim()]);
        line = line.slice(cut).trim();
      }
      if (acc && acc.length + line.length > BR_CHUNK) { out.push([head, acc]); acc = ""; }
      acc = acc ? `${acc}\n${line.trim()}` : line.trim();
    }
    if (acc.length > 40) out.push([head, acc]);
    cur = [];
  };
  for (const line of text.split("\n")) {
    const m = /^(#{1,5})\s+(.*)/.exec(line);
    if (m) {
      const lvl = m[1].length, name = brClean(m[2]).trim();
      if (lvl === 1 && !title) { title = name; continue; }
      if (skip && lvl > skip) continue;
      flush();
      skip = BR_SKIP_SECTION.test(name) ? lvl : 0;
      head = name.slice(0, 90);
      continue;
    }
    if (skip || BR_META.test(line.slice(0, 80).replace(/\*/g, ""))) continue;
    cur.push(brClean(line));
  }
  flush();
  const merged = []; // une los trozos muy cortos y seguidos
  for (const [h, t] of out) {
    const last = merged[merged.length - 1];
    if (last && last[1].length < 350 && last[1].length + t.length < BR_CHUNK) last[1] += `\n${h && h !== last[0] ? `${h}: ` : ""}${t}`;
    else merged.push([h, t]);
  }
  return { title, chunks: merged };
}

function brEntities(s) {
  return s.replace(/&(#\d+|#x[\da-f]+|\w+);/gi, (all, e) => {
    if (e[0] === "#") { const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1)); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ""; }
    return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", ntilde: "ñ" }[e.toLowerCase()] ?? all;
  });
}

/* El texto de un archivo, sea del tipo que sea. */
async function brText(item) {
  const blob = await item.read();
  const ext = item.path.split(".").pop().toLowerCase();
  if (blob.size > (ext === "docx" ? 60e6 : 12e6)) return "";
  if (ext === "docx") {
    const doc = (await brZip(blob)).find(x => x.path === "word/document.xml");
    if (!doc) return "";
    const xml = await (await doc.read()).text();
    return brEntities(xml.replace(/<\/w:p>/g, "\n").replace(/<w:(tab|br)\b[^>]*>/g, " ").replace(/<[^>]+>/g, ""));
  }
  const buf = new Uint8Array(await blob.arrayBuffer());
  let text = new TextDecoder(buf[0] === 0xff && buf[1] === 0xfe ? "utf-16le" : "utf-8").decode(buf);
  if ((text.slice(0, 4000).match(/�/g) || []).length > 8) text = new TextDecoder("windows-1252").decode(buf);
  text = text.replace(/\r\n?/g, "\n");
  if (ext === "srt" || ext === "vtt") text = text.split("\n").filter(l => l.trim() && !/-->|^\s*\d+\s*$|^(WEBVTT|Kind:|Language:)/.test(l)).join(" ");
  if (ext === "htm" || ext === "html") text = brEntities(text.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<\/(p|div|li|h\d|tr)>|<br[^>]*>/gi, "\n").replace(/<[^>]+>/g, " "));
  return text;
}

/* ---------- Leer: carpetas, ZIP y archivos ----------
   Todo acaba en una lista de { path, read() }, con la ruta desde la carpeta elegida. */

/* ¿Se puede abrir? Lo personal y lo interno ni se mira. */
function brAllowed(path) {
  const seg = path.split("/"), file = seg.pop();
  return !seg.some(s => BR_SKIP_DIR.test(s) || BR_PRIVATE_DIR.test(s)) && !file.startsWith(".") && !BR_PRIVATE_FILE.test(file);
}

async function brWalk(root) {
  const items = [];
  let level = [{ dir: root, path: root.name || "Carpeta" }];
  while (level.length) {
    const next = [];
    await brPool(level, 6, async ({ dir, path }) => {
      for await (const [name, h] of dir.entries()) {
        const p = `${path}/${name}`.normalize("NFC");
        if (h.kind === "directory") { if (!BR_SKIP_DIR.test(name) && !BR_PRIVATE_DIR.test(name)) next.push({ dir: h, path: p }); }
        else items.push({ path: p, read: () => h.getFile() });
        if (items.length > BR_MAX_FILES) throw new Error("Esa carpeta tiene demasiados archivos. Elige solo la de tus cerebros.");
      }
      brTick(`Mirando la carpeta… ${items.length.toLocaleString("es")} archivos`);
      await brBreathe();
    });
    level = next;
  }
  return items;
}

/* En la app sin conexión (Capacitor) el navegador interno no abre carpetas: lo hace la propia app (BrainFolderPlugin). */
function brNative(method, data = {}) { return window.Capacitor.nativePromise("BrainFolder", method, data); }
function brHasNative() { return !!window.Capacitor?.isNativePlatform?.() && !!window.Capacitor.nativePromise; }

async function brWalkNative(uri, name) {
  brTick("Mirando la carpeta…");
  const { files } = await brNative("list", { uri, skip: `${BR_SKIP_DIR.source}|${BR_PRIVATE_DIR.source}` });
  return files.map(f => ({
    path: `${name}/${f.path}`.normalize("NFC"),
    read: async () => {
      const { data } = await brNative("read", { uri, id: f.id });
      return new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))]);
    }
  }));
}

async function brPool(list, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) await fn(list[i++]); }));
}

function brFromFiles(files) {
  return [...files].map(f => ({ path: (f.webkitRelativePath || f.name).normalize("NFC"), read: async () => f }));
}

/* Lo que hay dentro de un ZIP, sin cargarlo entero en memoria. */
async function brZip(blob) {
  const bad = () => new Error("Ese ZIP está dañado o no lo puedo abrir.");
  const tail = new DataView(await blob.slice(Math.max(0, blob.size - 65557)).arrayBuffer());
  let e = tail.byteLength - 22;
  while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e -= 1;
  if (e < 0) throw bad();
  const count = tail.getUint16(e + 10, true), size = tail.getUint32(e + 12, true), at = tail.getUint32(e + 16, true);
  if (count === 0xffff || at === 0xffffffff || at + size > blob.size) throw bad();
  const dir = new DataView(await blob.slice(at, at + size).arrayBuffer());
  const out = [];
  for (let i = 0, p = 0; i < count; i++) {
    if (p + 46 > dir.byteLength || dir.getUint32(p, true) !== 0x02014b50) throw bad();
    const flags = dir.getUint16(p + 8, true), method = dir.getUint16(p + 10, true), packed = dir.getUint32(p + 20, true);
    const nameLen = dir.getUint16(p + 28, true), start = dir.getUint32(p + 42, true);
    const raw = new Uint8Array(dir.buffer, p + 46, nameLen);
    let path;
    try { path = new TextDecoder("utf-8", { fatal: !(flags & 0x800) }).decode(raw); } catch { path = new TextDecoder("windows-1252").decode(raw); }
    p += 46 + nameLen + dir.getUint16(p + 30, true) + dir.getUint16(p + 32, true);
    if (path.endsWith("/") || flags & 1 || (method !== 0 && method !== 8)) continue;
    out.push({
      path: path.replace(/\\/g, "/").normalize("NFC"),
      read: async () => {
        const h = new DataView(await blob.slice(start, start + 30).arrayBuffer());
        const from = start + 30 + h.getUint16(26, true) + h.getUint16(28, true);
        const data = blob.slice(from, from + packed);
        return method ? new Response(data.stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob() : data;
      }
    });
  }
  return out;
}

/* Abre los ZIP que haya entre los archivos. */
async function brUnzip(items) {
  const out = [];
  for (const it of items) {
    if (!/\.zip$/i.test(it.path)) { out.push(it); continue; }
    brTick("Abriendo el ZIP…");
    let inside;
    try { inside = await brZip(await it.read()); } catch (e) { if (items.length === 1) throw e; continue; }
    const base = it.path.slice(0, -4), tops = new Set(inside.map(x => x.path.split("/")[0]));
    const under = tops.size === 1 && inside[0].path.includes("/") ? base.split("/").slice(0, -1).join("/") : base;
    inside.forEach(x => out.push({ ...x, path: under ? `${under}/${x.path}` : x.path }));
  }
  return out;
}

/* Reparte los archivos entre cerebros, por la forma de sus carpetas. */
function brSort(items) {
  const kids = new Map();
  for (const it of items) {
    const seg = it.path.split("/");
    for (let i = 1; i < seg.length; i++) {
      const d = seg.slice(0, i - 1).join("/");
      if (!kids.has(d)) kids.set(d, new Set());
      kids.get(d).add(seg[i - 1]);
    }
  }
  const has = (d, re) => [...(kids.get(d) || [])].find(k => re.test(k));
  const sub = (d, k) => (d ? `${d}/${k}` : k);
  const roots = new Map();
  for (const d of kids.keys()) {
    const sops = has(d, /^sops$/i), wiki = has(d, /^wiki$/i), name = d.split("/").pop();
    if (sops && has(sub(d, sops), /^wiki$/i)) roots.set(d, "persuasion");
    else if (wiki && (/hipnosis/i.test(name) || [...(kids.get(sub(d, wiki)) || [])].filter(k => /^(pnl|induccion|guiones)$/i.test(k)).length > 1)) roots.set(d, "hipnosis");
  }
  // El tercer cerebro (sexualidad): una carpeta con wiki/ que se llama «tercer…» o cuya wiki habla de sexo.
  const SEX = /orgasm|eyacul|erecci|kegel|tantr|lingam|yoni|libido|sexual|clitori/i;
  for (const d of kids.keys()) {
    const wiki = has(d, /^wiki$/i);
    if (roots.has(d) || !wiki) continue;
    const pre = `${sub(d, wiki)}/`;
    if (/tercer/i.test(d.split("/").pop()) || items.filter(it => it.path.startsWith(pre) && SEX.test(it.path.slice(pre.length))).length > 4) roots.set(d, "tercero");
  }
  for (const d of kids.keys()) {
    if (!roots.has(d) && [...kids.get(d)].filter(k => !roots.has(sub(d, k)) && has(sub(d, k), /^wiki$/i)).length > 2) roots.set(d, "segundo");
  }
  const brains = new Map();
  for (const it of items) {
    const seg = it.path.split("/");
    let id = "", rel = it.path, name = "";
    for (let i = seg.length - 1; i >= 0 && !id; i--) {
      const d = seg.slice(0, i).join("/");
      if (roots.has(d)) { id = roots.get(d); rel = seg.slice(i).join("/"); name = BR_NAMES[id]; }
    }
    if (!id) {
      const top = seg.length > 1 ? seg[0].replace(/-(master|main)$/i, "") : "";
      name = top ? `Carpeta «${top}»` : "Tus archivos";
      id = `c-${top ? brFlat(top).trim().replace(/ /g, "-") : "archivos"}`;
      rel = seg.slice(top ? 1 : 0).join("/");
    }
    if (!brains.has(id)) brains.set(id, { id, name, items: [] });
    brains.get(id).items.push({ ...it, rel });
  }
  return [...brains.values()];
}

/* 1 = apuntes ya elaborados; 2 = material original (transcripciones, libros): se consulta, pero pesa menos. */
function brTier(id, rel, text) {
  if (id === "persuasion") return /^casos\/historicos\//i.test(rel) || (/^SOPs\/wiki\//i.test(rel) && /^## Objetivo/m.test(text)) ? 1 : 2;
  if (id === "hipnosis") return /^wiki\//i.test(rel) ? 1 : 2;
  if (id === "segundo") return /\/wiki\//i.test(rel) && !/\/wiki\/(fuentes|bancos|mercados|humanizacion)\//i.test(rel) && text.length < 120000 ? 1 : 2;
  return /(^|\/)(raw|originales|transcripci[^/]*)\//i.test(rel) ? 2 : 1;
}

/* ---------- El índice de un cerebro ---------- */

/* save = false: se queda en memoria (el paquete del PC). */
function brIndexer(id, name, save = true) {
  const gen = `${Date.now()}`, words = new Map(), pages = [], len = [], page = [], mem = save ? null : [];
  let buf = [], blocks = 0, total = 0;
  const flush = async () => {
    if (!buf.length) return;
    const bytes = await brPipe(new TextEncoder().encode(JSON.stringify(buf)), new CompressionStream("gzip"));
    const key = `${id}|${gen}|${blocks}`;
    if (buf.length >= BR_BLOCK) { blocks += 1; buf = []; } // si no está lleno, se seguirá llenando y se volverá a guardar
    await brDb("text", "readwrite", s => s.put(bytes, key));
  };
  return {
    get chars() { return total; },
    async add(path, tier, title, chunks) {
      const pid = pages.length;
      pages.push([title.slice(0, 140), path, tier]);
      for (const [head, text] of chunks) {
        const cid = page.length, count = new Map();
        const flat = brFlat(`${head} ${text}`);
        for (let w of flat.split(" ")) {
          if (w.length < 3 || BR_COMMON.has(w) || /^\d{5,}$/.test(w)) continue;
          w = w.slice(0, BR_WORD);
          count.set(w, (count.get(w) || 0) + 1);
        }
        for (const [w, n] of count) {
          const list = words.get(w);
          if (list) list.push(cid * 16 + Math.min(n, 15)); else words.set(w, [cid * 16 + Math.min(n, 15)]);
        }
        page.push(pid);
        len.push(Math.min(flat.length, 65535));
        total += text.length;
        if (mem) mem.push([head, text]);
        else if (buf.push([head, text]) >= BR_BLOCK) await flush();
        if (cid % 40 === 39) await brBreathe();
      }
    },
    /* Guarda lo leído hasta ahora. Se puede seguir añadiendo después y guardar otra vez. */
    async finish() {
      await flush();
      const n = page.length;
      const keys = [...words.keys()].filter(w => n < 1500 || words.get(w).length < n * 0.35).sort();
      const offs = new Uint32Array(keys.length + 1);
      keys.forEach((w, i) => { offs[i + 1] = offs[i] + words.get(w).length; });
      const post = new Uint32Array(offs[keys.length]);
      keys.forEach((w, i) => post.set(words.get(w), offs[i]));
      const brain = {
        id, name, gen, n, offs, post, pages,
        words: keys.join(" "), page: Uint32Array.from(page), len: Uint16Array.from(len),
        count: pages.filter(p => p[2] === 1).length, extra: pages.filter(p => p[2] === 2).length
      };
      if (save) {
        await brDb("brains", "readwrite", s => s.put(brain, id));
        await brSweep(id, gen);
      }
      return brReady(Object.assign({}, brain, { mem }));
    }
  };
}

/* Prepara en memoria un cerebro guardado. */
function brReady(b) {
  b.list = b.words ? b.words.split(" ") : [];
  b.words = "";
  b.titles = b.pages.map(p => brFlat(p[0]));
  b.names = b.pages.map(p => p[1].split("/").pop().replace(/\.\w+$/, ""));
  b.starts = new Uint32Array(b.pages.length + 1).fill(b.n);
  for (let i = b.n - 1; i >= 0; i--) b.starts[b.page[i]] = i;
  for (let i = b.pages.length - 1; i >= 0; i--) if (b.starts[i] === b.n) b.starts[i] = b.starts[i + 1];
  return b;
}

/* Borra el texto viejo de un cerebro. keep = la versión que se queda (ninguna si se quita). */
async function brSweep(id, keep = "") {
  const keys = (await brDb("text", "readonly", s => s.getAllKeys())).filter(k => k.startsWith(`${id}|`) && !(keep && k.startsWith(`${id}|${keep}|`)));
  if (keys.length) await brDb("text", "readwrite", s => { keys.forEach(k => s.delete(k)); });
}

async function brChunk(b, cid) {
  if (b.mem) return b.mem[cid];
  const block = await brDb("text", "readonly", s => s.get(`${b.id}|${b.gen}|${Math.floor(cid / BR_BLOCK)}`));
  if (!block) return null;
  return JSON.parse(new TextDecoder().decode(await brPipe(block, new DecompressionStream("gzip"))))[cid % BR_BLOCK];
}

function brSetPack(brains) { BR.pack = brains.length ? { brains } : null; }

/* ---------- Cargar y guardar cerebros ---------- */

function brIsLocal() { return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !window.Capacitor; }

/* Carga los cerebros una vez. Devuelve null si todavía no hay ninguno. */
function brLoad() {
  if (BR.pack) return Promise.resolve(BR.pack);
  if (!BR.loading) BR.loading = (async () => {
    try {
      const brains = ((await brDb("brains", "readonly", s => s.getAll()).catch(() => [])) || []).map(brReady);
      if (brIsLocal()) {
        const res = await fetch("api/cerebros").catch(() => null);
        if (res?.ok) brains.push(...await brFromPack(await res.arrayBuffer(), false, new Set(brains.map(b => b.id))));
      }
      if (!BR.pack) brSetPack(brains);
    } catch (e) { BR.err = e.message; }
    return BR.pack;
  })().finally(() => { BR.loading = null; });
  return BR.loading;
}

/* El paquete que arma cerebros.py. */
async function brFromPack(buf, save, skip = new Set()) {
  let bytes = new Uint8Array(buf), pack = null;
  try {
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = await brPipe(bytes, new DecompressionStream("gzip"));
    pack = JSON.parse(new TextDecoder().decode(bytes));
  } catch { /* no es un paquete */ }
  if (!Array.isArray(pack?.chunks) || !Array.isArray(pack.pages) || !Array.isArray(pack.brains)) throw new Error("Ese archivo no es el de los cerebros (cerebros.json.gz).");
  const byPage = pack.pages.map(() => []);
  pack.chunks.forEach(([pid, head, text]) => byPage[pid].push([head, text]));
  const out = [];
  for (const info of pack.brains) {
    if (skip.has(info.id)) continue;
    const ix = brIndexer(info.id, info.name, save);
    for (let i = 0; i < pack.pages.length; i++) if (pack.pages[i][0] === info.id) await ix.add(pack.pages[i][2], 1, pack.pages[i][1], byPage[i]);
    out.push(await ix.finish());
  }
  return out;
}

function brTick(text) {
  if (!BR.job) return;
  BR.job.text = text;
  document.querySelectorAll("[data-br-tick]").forEach(el => { el.textContent = text; });
}

/* Lee una lista de archivos y guarda los cerebros que encuentre. */
async function brImport(items) {
  const num = (n) => n.toLocaleString("es");
  items = (await brUnzip(items)).filter(it => brAllowed(it.path));
  const packs = items.filter(it => BR_PACK_FILE.test(it.path));
  const notes = items.filter(it => BR_READS.test(it.path) && !BR_SKIP_PAGE.test(it.path));
  const done = [];
  const adopt = (b) => { done.push(b); brSetPack([...(BR.pack?.brains || []).filter(x => x.id !== b.id), b]); };
  for (const it of packs) (await brFromPack(await (await it.read()).arrayBuffer(), true)).forEach(adopt);
  let k = 0, chars = 0, failed = 0, full = false;
  // Los cerebros más pequeños van primero: el profesor puede usarlos mientras lee los demás.
  for (const g of brSort(notes).sort((a, b) => a.items.length - b.items.length)) {
    const ix = brIndexer(g.id, g.name), seen = new Set();
    // Primero los apuntes: si la carpeta es enorme, lo que se queda fuera es material original.
    const late = (it) => /(^|\/)(raw|originales)\//i.test(it.rel) ? 1 : 0;
    const list = g.items.sort((a, b) => late(a) - late(b) || a.rel.localeCompare(b.rel));
    const own = list.filter(it => !late(it)).length;
    for (let i = 0, next; i < list.length && !full; i = next) {
      next = Math.min(i + 8, i < own ? own : list.length);
      const group = list.slice(i, next);
      const texts = await Promise.all(group.map(it => brText(it).catch(() => { failed += 1; return ""; })));
      for (let j = 0; j < group.length; j++) {
        k += 1;
        if (!texts[j]) continue;
        const rel = group[j].rel, tier = brTier(g.id, rel, texts[j]);
        const key = srchNorm(texts[j].slice(0, 4000)).replace(/[^a-z0-9]+/g, "").slice(0, 1200);
        if (!key || seen.has(key)) continue; // el mismo texto repetido en otro archivo
        seen.add(key);
        const { title, chunks } = brSplit(texts[j]);
        const stem = rel.split("/").pop().replace(/\.\w+$/, "").replace(/[-_]+/g, " ");
        if (chunks.length) await ix.add(rel, tier, title || stem.charAt(0).toUpperCase() + stem.slice(1), chunks);
      }
      brTick(`Leyendo tus cerebros… ${num(k)} de ${num(notes.length)}. No cierres la app.`);
      await brBreathe();
      full = chars + ix.chars > BR_MAX_TEXT;
      if (next === own && own < list.length && ix.chars) adopt(await ix.finish()); // los apuntes ya sirven; sigue con lo demás
    }
    chars += ix.chars;
    if (!ix.chars) continue;
    brTick(`Ordenando lo leído: ${g.name}…`);
    adopt(await ix.finish());
  }
  if (!done.length) {
    const pdf = items.filter(it => /\.pdf$/i.test(it.path)).length;
    throw new Error(!items.length ? "Esa carpeta está vacía o Android no me deja verla. Prueba con otra o con un ZIP."
      : failed ? "Encontré notas, pero no pude abrirlas. Elige la carpeta otra vez y toca «Permitir»."
      : `Miré ${num(items.length)} archivos y ninguno es una nota que pueda leer (.md, .txt, .docx)${pdf ? `. Hay ${pdf} PDF, y esos no los leo` : ""}.`);
  }
  BR.err = [failed ? `No pude abrir ${num(failed)} archivos.` : "", full ? "Es tanto texto que dejé fuera parte del material original." : ""].filter(Boolean).join(" ");
  return [...new Set(done.map(b => b.id))];
}

/* Las carpetas elegidas se recuerdan para poder volver a leerlas sin buscarlas. */
async function brDirs() { return (await brDb("files", "readonly", s => s.get("dirs")).catch(() => null)) || []; }
/* Quita las lecturas a medias, y los cerebros que ya vienen de otra carpeta. */
function brKeepDirs(dirs, taken = []) { return dirs.map(d => ({ ...d, ids: d.ids.filter(id => !taken.includes(id)) })).filter(d => d.ids.length); }
async function brSaveDirs(dirs) { await brDb("files", "readwrite", s => s.put(dirs, "dirs")).catch(() => {}); }

/* Ejecuta una lectura con la pantalla encendida. source: función que devuelve la lista de archivos.
   dir = { name, handle } o { name, uri }: la carpeta, para poder volver a leerla. */
async function brRun(source, dir = null) {
  if (BR.job) return;
  BR.job = { text: "Abriendo…", stop: false };
  BR.err = "";
  pfRefreshBrain();
  let lock = null, ok = false;
  try {
    if (!window.DecompressionStream || !window.CompressionStream) throw new Error("Tu Chrome es muy antiguo para esto. Actualízalo en Play Store.");
    lock = await navigator.wakeLock?.request("screen").catch(() => null);
    navigator.storage?.persist?.().catch(() => {});
    await brLoad();
    if (dir) await brSaveDirs([...await brDirs(), { ...dir, ids: [], half: true }]); // por si se cierra la app a medias
    const ids = await brImport(await source());
    if (dir) await brSaveDirs([...brKeepDirs(await brDirs(), ids), { ...dir, ids }]);
    ok = true;
  } catch (e) {
    BR.err = e.name === "QuotaExceededError" ? "No queda espacio en este aparato para guardar los cerebros. Libera un poco y vuelve a elegir la carpeta."
      : e.name === "NotAllowedError" ? "Necesito permiso para leer esa carpeta. Elígela otra vez y toca «Permitir»." : e.message || "Algo falló al leer la carpeta.";
  }
  lock?.release().catch(() => {});
  if (!ok && dir) await brSaveDirs(brKeepDirs(await brDirs()));
  BR.job = null;
  // Si se quedó a medias, quita los trozos sueltos.
  const live = new Set((BR.pack?.brains || []).map(b => `${b.id}|${b.gen}`));
  if (!ok) await brDb("text", "readonly", s => s.getAllKeys()).then(keys => {
    const loose = keys.filter(k => !live.has(k.split("|").slice(0, 2).join("|")));
    return loose.length && brDb("text", "readwrite", s => { loose.forEach(k => s.delete(k)); });
  }).catch(() => {});
  if (ok) toast("Profesor", `Ya leí tus cerebros: ${BR.pack.brains.map(b => b.name).join(", ")}. Pregúntame lo que quieras.`, "", "brain");
  pfRefreshBrain();
}

/* Abre el selector de carpetas del aparato. */
async function brPickDir() {
  if (brHasNative()) {
    let dir;
    try { dir = await brNative("pick"); } catch { return; } // cerró el selector sin elegir
    await brRun(() => brWalkNative(dir.uri, dir.name), dir);
    return;
  }
  if (window.showDirectoryPicker) {
    let dir;
    try { dir = await showDirectoryPicker({ id: "cerebros", mode: "read" }); }
    catch (e) {
      if (e.name === "AbortError") return; // cerró el selector sin elegir
      BR.err = "Tu celular no me dejó abrir carpetas. Usa «Elegir un ZIP o archivos».";
      pfRefreshBrain();
      return;
    }
    await brRun(() => brWalk(dir), { name: dir.name, handle: dir });
    return;
  }
  const input = document.createElement("input");
  input.type = "file";
  input.multiple = true;
  input.webkitdirectory = true;
  input.onchange = () => { if (input.files.length) brRun(async () => brFromFiles(input.files)); };
  input.click();
}

/* Vuelve a leer las carpetas ya elegidas. */
async function brAgain() {
  const dirs = (await brDirs()).filter((d, i, all) => all.findIndex(x => x.name === d.name) === i);
  try {
    for (const d of dirs) if (d.handle && await d.handle.queryPermission({ mode: "read" }) !== "granted" && await d.handle.requestPermission({ mode: "read" }) !== "granted") throw new Error("permiso");
  } catch { BR.err = "Android ya no me deja ver esa carpeta. Elígela otra vez."; pfRefreshBrain(); return; }
  for (const { name, handle, uri } of dirs) {
    await brRun(() => (uri ? brWalkNative(uri, name) : brWalk(handle)), uri ? { name, uri } : { name, handle });
    if (BR.err) break;
  }
}

async function brRemove(id) {
  brSetPack((BR.pack?.brains || []).filter(b => b.id !== id));
  BR.err = "";
  await brDb("brains", "readwrite", s => s.delete(id)).catch(() => {});
  await brSweep(id).catch(() => {});
  await brSaveDirs(brKeepDirs(await brDirs(), [id]));
}

/* ---------- Búsqueda ----------
   parts = [[texto, peso], …]. Puntúa por palabras (raíces) que aparecen, dando más valor a las raras y a las del título.
   cited = fuentes de la técnica: las páginas que cita suben. */

/* Posición de la primera palabra >= key en la lista ordenada. */
function brFind(list, key) {
  let lo = 0, hi = list.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (list[mid] < key) lo = mid + 1; else hi = mid; }
  return lo;
}

const BR_INDEX = /panorama|\b[ií]ndice|auditor[ií]a|^index\b/i; // páginas que solo dicen dónde está cada cosa
async function brSearch(parts, pillarId = "", k = 6, cited = [], only = null) { // only = ids de los cerebros donde buscar
  const brains = (BR.pack?.brains || []).filter(b => !only || only.includes(b.id));
  const names = new Set((cited.join(" ").match(/[a-z0-9][a-z0-9_-]{5,}/g) || []));
  const weights = new Map();
  parts.forEach(([text, w]) => srchTerms(text || "").forEach(t => {
    if (t.raw.length < 3 || BR_NOISE.has(t.raw)) return;
    weights.set(t.stem, Math.max(weights.get(t.stem) || 0, w));
  }));
  const terms = [...weights].slice(0, 24).map(([stem, w]) => ({ key: stem.slice(0, BR_WORD), w, hits: [], df: 0 }));
  const n = brains.reduce((a, b) => a + b.n, 0);
  if (!terms.length || !n) return [];
  const avg = brains.reduce((a, b) => a + b.len.reduce((x, y) => x + y, 0), 0) / n;
  const tf = brains.map(b => new Uint16Array(b.n));
  for (const t of terms) brains.forEach((b, bi) => {
    const cids = [], tfs = tf[bi];
    for (let w = brFind(b.list, t.key); w < b.list.length && b.list[w].startsWith(t.key); w++) {
      for (let i = b.offs[w]; i < b.offs[w + 1]; i++) {
        const cid = b.post[i] >>> 4;
        if (!tfs[cid]) cids.push(cid);
        tfs[cid] = Math.min(5, tfs[cid] + (b.post[i] & 15));
      }
    }
    const inTitle = new Set();
    b.titles.forEach((title, pid) => {
      if (!title.includes(` ${t.key}`)) return;
      inTitle.add(pid);
      for (let cid = b.starts[pid]; cid < b.starts[pid + 1]; cid++) if (!tfs[cid]) cids.push(cid);
    });
    t.hits.push(cids.map(cid => [cid, tfs[cid], inTitle.has(b.page[cid])]));
    t.df += cids.length;
    cids.forEach(cid => { tfs[cid] = 0; });
  });
  terms.forEach(t => { t.idf = Math.log(1 + (n - t.df + 0.5) / (t.df + 0.5)); });
  // Un trozo vale si cubre buena parte de lo principal de la pregunta (peso 1); el resto solo ordena.
  const main = terms.filter(t => t.w >= 1 && t.df);
  const mass = main.reduce((a, t) => a + t.idf, 0);
  if (!mass) return [];
  const enough = main.length > 4 ? 0.3 : 0.45;
  const rank = [];
  brains.forEach((b, bi) => {
    const score = new Float32Array(b.n), cover = new Float32Array(b.n);
    for (const t of terms) for (const [cid, f, title] of t.hits[bi]) {
      const len = 0.5 + 0.5 * (b.len[cid] / avg);
      score[cid] += t.w * t.idf * ((f * 2.2) / (f + 1.2 * len) + (title ? 0.9 : 0));
      if (t.w >= 1) cover[cid] += t.idf;
    }
    const favor = pillarId && BR_FAVOR[b.id]?.includes(pillarId) ? 1.3 : 1;
    for (let cid = 0; cid < b.n; cid++) {
      const c = cover[cid] / mass;
      if (c < enough) continue;
      const pid = b.page[cid];
      rank.push({ b, cid, pid, s: score[cid] * (0.4 + 0.6 * c) * favor * (names.has(b.names[pid]) ? 1.6 : 1) * (b.pages[pid][2] === 2 ? 0.6 : 1) * (BR_INDEX.test(b.pages[pid][0]) ? 0.45 : 1) });
    }
  });
  rank.sort((x, y) => y.s - x.s);
  const out = [], perPage = new Map();
  for (const r of rank) {
    const key = `${r.b.id}|${r.pid}`, times = perPage.get(key) || 0;
    if (times > 1) continue;
    perPage.set(key, times + 1);
    const chunk = await brChunk(r.b, r.cid).catch(() => null);
    if (!chunk) continue;
    out.push({ id: r.b.id, pid: r.pid, cid: r.cid, brain: r.b.name, title: r.b.pages[r.pid][0], head: chunk[0], text: chunk[1] });
    if (out.length >= k) break;
  }
  return out;
}

/* ---------- Ajustes: elegir la carpeta ---------- */

function brSettingsHtml() {
  const num = (n) => n.toLocaleString("es");
  const err = BR.err ? `<p class="ai-err">${esc(BR.err)}</p>` : "";
  if (BR.job) return `
    <div class="br-box">
      <b>${ico("brain")} Leyendo tus cerebros</b>
      <p data-br-tick role="status">${esc(BR.job.text)}</p>
      <div class="row-actions"><button class="link-btn" type="button" id="br-stop">Cancelar</button></div>
    </div>`;
  const pick = (more) => `
      <div class="row-actions br-pick">
        <button class="${more ? "btn-secondary btn-sm" : "btn-primary"}" type="button" id="br-dir">${more ? "Añadir otra carpeta" : `${ico("folder")} Elegir la carpeta`}</button>
        <button class="btn-secondary btn-sm" type="button" id="br-again" hidden>Volver a leer</button>
        <label class="btn-secondary btn-sm file-btn">Elegir un ZIP o archivos<input type="file" id="br-file" multiple hidden></label>
      </div>`;
  const brains = BR.pack?.brains || [];
  if (brains.length) return `
    <div class="br-box ok">
      <b>${ico("brain")} Tu profesor responde con tus cerebros</b>
      <ul class="br-list">${brains.map(b => `<li><span><b>${esc(b.name)}</b><br>${num(b.count)} ${b.count === 1 ? "página" : "páginas"}${b.extra ? ` y ${num(b.extra)} ${b.extra === 1 ? "texto original" : "textos originales"}` : ""}</span>${b.mem ? "" : `<button class="link-btn" type="button" data-br-x="${esc(b.id)}">Quitar</button>`}</li>`).join("")}</ul>
      ${err}${pick(true)}
      <p class="muted small" id="br-tip" hidden></p>
    </div>`;
  return `
    <div class="br-box">
      <b>${ico("brain")} Conecta tus cerebros</b>
      <p>Elige en tu celular la carpeta donde los tienes. La leo entera, con todas sus subcarpetas, y desde ahí respondo tus dudas.</p>
      ${err}${pick(false)}
      <p class="muted small" id="br-tip" hidden></p>
      <details><summary>¿No te deja elegirla?</summary>
        <ol class="small">
          <li>Entra en la carpeta y toca abajo «Usar esta carpeta». Después toca «Permitir» todas las veces que te lo pregunte.</li>
          <li>Android no deja elegir «Descargas» ni la memoria entera. Si los tienes sueltos ahí, mételos en una carpeta nueva dentro de «Documentos» y elige esa.</li>
          <li>Si los bajaste de GitHub como ZIP, no hace falta descomprimirlos: usa «Elegir un ZIP o archivos».</li>
        </ol>
      </details>
      <p class="muted small">Se guardan solo en este aparato. No abro lo personal (perfil, bitácoras, progreso).</p>
    </div>`;
}

function brBindSettings(root, onChange) {
  const on = (sel, fn) => { const b = root.querySelector(sel); if (b) b.onclick = fn; };
  on("#br-dir", () => brPickDir());
  on("#br-again", () => brAgain());
  on("#br-stop", () => { if (BR.job) { BR.job.stop = true; brTick("Parando…"); } });
  const file = root.querySelector("#br-file");
  if (file) file.onchange = () => { const list = brFromFiles(file.files); file.value = ""; if (list.length) brRun(async () => list); };
  root.querySelectorAll("[data-br-x]").forEach(b => { b.onclick = async () => { b.disabled = true; await brRemove(b.dataset.brX); onChange(); }; });
  const again = root.querySelector("#br-again"), tip = root.querySelector("#br-tip");
  if (again) brDirs().then(dirs => {
    again.hidden = tip.hidden = !dirs.length;
    tip.textContent = dirs.some(d => d.half) ? "La última lectura se quedó a medias: toca «Volver a leer» y deja la app abierta hasta que acabe." : "Si cambias tus apuntes, toca «Volver a leer».";
  });
}
