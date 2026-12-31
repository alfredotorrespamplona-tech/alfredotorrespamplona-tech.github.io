/* La voz con la que habla la app. Primero busca una de hombre.

   En Android el navegador solo ofrece «español de España» y «español de EE. UU.», sin decir cuál es de
   hombre. Por eso, dentro de la APK, la app le pide las voces a Android (Voz.java) y este archivo las pone
   en el sitio de speechSynthesis: el resto del código no cambia. La APK ligera se conecta por postMessage,
   y la APK sin conexión por su plugin. Sin APK se usan las del navegador. */

const VOZ = { native: false, avisos: false, permiso: true, list: [], send: null, q: new Map(), n: 0, changed: [] };

/* Voces de Google en español. Su nombre no dice si son de hombre o de mujer: está medido por su tono. */
const VOZ_GOOGLE = { eea: "f", eec: "f", eed: "m", eee: "f", eef: "m", ana: "f", esc: "f", esd: "m", esf: "m", sfb: "f" };

function vozGender(v) {
  if (!v) return "";
  const name = `${v.name} ${v.voiceURI}`;
  const g = /\bes-\w\w-x-(\w+)/i.exec(v.voiceURI || "");
  if (g && VOZ_GOOGLE[g[1]]) return VOZ_GOOGLE[g[1]];
  if (/female|mujer|SMTf/i.test(name)) return "f";
  if (/\bmale|hombre|SMTm|[aá]lvaro|jorge|gonzalo|pablo|ra[uú]l|diego|enrique|andr[eé]s|carlos|juan/i.test(name)) return "m";
  if (/helena|laura|sabina|paulina|m[oó]nica|elvira|dalia|marisol|luciana|salom[eé]/i.test(name)) return "f";
  return "";
}

/* Voces en español, la mejor primero: de hombre, del acento del aparato y guardada en él. */
function vozList() {
  if (!window.speechSynthesis) return [];
  const spain = /^es-ES/i.test(navigator.language || "");
  const score = (v) => ({ m: 20, f: 0 }[vozGender(v)] ?? 6)
    + (/natural|neural|online/i.test(v.name) ? 6 : 0) + (/google/i.test(v.name) ? 3 : 0)
    + (/^es[-_]ES/i.test(v.lang) === spain ? 4 : 0) + (VOZ.native && v.localService ? 3 : 0);
  return speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)).map(v => [score(v), v]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
function vozPick() {
  const list = vozList();
  return list.find(v => v.voiceURI === pfCfg().voice) || list[0] || null;
}

/* En el navegador de Android no se sabe de quién es la voz: se puede poner más grave. */
function vozUnsure(v = vozPick()) { return !VOZ.native && /android/i.test(navigator.userAgent) && !vozGender(v); }

function vozUtter(text, { rate = 1, pitch = 1 } = {}) {
  const v = vozPick(), u = new SpeechSynthesisUtterance(text);
  u.lang = v?.lang?.replace("_", "-") || "es-ES";
  if (v) u.voice = v;
  u.rate = rate;
  u.pitch = pitch * (vozUnsure(v) && pfCfg().deep ? 0.7 : 1);
  return u;
}

function vozOnChange(fn) {
  VOZ.changed.push(fn);
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = fn;
}

/* ---------- Voces de Android, dentro de la APK ---------- */

function vozNames(raw) {
  const best = new Map(); // una por voz: la guardada en el celular antes que la que necesita internet
  for (const r of raw) {
    const g = /^(es-\w\w-x-\w+)-/i.exec(r.id), key = g ? g[1] : r.id;
    if (/-language$/i.test(r.id) && raw.length > 3) continue; // repetida: es «la de siempre»
    const rank = (r.missing ? 0 : 2) + (r.net ? 0 : 1);
    if (!best.has(key) || rank > best.get(key).rank) best.set(key, { ...r, rank });
  }
  const count = {};
  return [...best.values()].sort((a, b) => (a.id < b.id ? -1 : 1)).map(r => {
    const v = { name: r.id, voiceURI: r.id, lang: r.lang, localService: !r.net, default: false };
    const who = { m: "Hombre", f: "Mujer" }[vozGender(v)] || "Voz", where = /-ES/i.test(r.lang) ? "España" : "Latinoamérica";
    const k = `${who} ${where}`;
    count[k] = (count[k] || 0) + 1;
    v.label = `${who} ${count[k]}, ${where}${r.net ? " (con internet)" : ""}`;
    return v;
  });
}

class VozFrase {
  constructor(text = "") { Object.assign(this, { text, lang: "es-ES", voice: null, rate: 1, pitch: 1, volume: 1, onstart: null, onend: null, onerror: null }); }
}

const VOZ_SYNTH = {
  onvoiceschanged: null, paused: false, pending: false,
  get speaking() { return VOZ.q.size > 0; },
  getVoices: () => VOZ.list,
  pause() {}, resume() {}, addEventListener() {}, removeEventListener() {},
  speak(u) {
    const id = String(++VOZ.n);
    VOZ.q.set(id, u);
    vozSay(id, u, u.voice);
  },
  cancel() {
    if (!VOZ.q.size) return;
    const cut = [...VOZ.q.values()];
    VOZ.q.clear();
    VOZ.send({ cmd: "stop" });
    cut.forEach(u => setTimeout(() => u.onerror?.({ error: "interrupted" })));
  },
};

function vozSay(id, u, v) {
  VOZ.send({ cmd: "say", id, text: u.text, voice: v?.voiceURI || "", rate: u.rate, pitch: u.pitch, volume: u.volume });
}

/* Avisos que llegan de la app. */
function vozGot(data) {
  let m;
  try { m = typeof data === "string" ? JSON.parse(data) : data; } catch { return; }
  if (m?.crl !== "voz") return;
  if (m.ev === "avisos") { VOZ.avisos = true; VOZ.permiso = m.permiso !== false; return; } // esta APK programa los avisos (estoicos.js)
  if (m.ev === "voices") {
    if (!m.list?.length) return;
    VOZ.list = vozNames(m.list);
    if (!VOZ.native) {
      window.speechSynthesis?.cancel();
      Object.defineProperty(window, "speechSynthesis", { value: VOZ_SYNTH, configurable: true });
      Object.defineProperty(window, "SpeechSynthesisUtterance", { value: VozFrase, configurable: true, writable: true });
      VOZ.native = true;
    }
    VOZ.changed.forEach(fn => fn());
    return;
  }
  const u = VOZ.q.get(m.id);
  if (!u) return;
  if (m.ev === "start") { u.onstart?.({}); return; }
  if (m.ev === "error" && u.voice && !u.voice.localService && !u.again) { // sin internet: otra guardada en el celular
    const spare = vozList().find(v => v.localService);
    u.again = true;
    if (spare) { vozSay(m.id, u, spare); return; }
  }
  VOZ.q.delete(m.id);
  if (m.ev === "end") u.onend?.({}); else u.onerror?.({ error: m.ev === "stop" ? "interrupted" : "synthesis-failed" });
}

function vozInit() {
  const plugin = window.Capacitor?.Plugins?.Voz;
  if (plugin) {
    VOZ.send = (o) => plugin.orden({ json: JSON.stringify(o) });
    plugin.addListener("aviso", ({ json }) => vozGot(json));
    VOZ.send({ cmd: "voices" });
    return;
  }
  // APK ligera: Chrome manda un primer mensaje vacío con un puerto, y por él se habla con la app.
  // Ese remitente solo lo puede usar una app autorizada en el assetlinks.json de la página.
  window.addEventListener("message", (e) => {
    const port = e.ports[0];
    if (!port || e.source || e.origin !== `android-app://${location.host}`) return;
    VOZ.send = (o) => port.postMessage(JSON.stringify(o));
    port.onmessage = (ev) => vozGot(ev.data);
    VOZ.send({ cmd: "voices" });
  });
}
vozInit();
