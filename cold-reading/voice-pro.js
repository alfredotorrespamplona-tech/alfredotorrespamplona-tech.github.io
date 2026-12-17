/* Analizador de voz: pantalla de grabación, informe, ejercicios inmediatos, entrenador de tonos y progreso.
   La medición vive en voice-engine.js y los datos comunes del Laboratorio en voice.js. */

const VZ_GROUPS = {
  publico: { name: "Hablar en público", icon: "pillar_charisma", ids: ["presenta", "autoridad", "venta", "historia"] },
  persona: { name: "Hablar en persona", icon: "speech", ids: ["conversa", "calma", "telefono", "hipnotica"] }
};
const VZ_AREAS = {
  ritmo: { name: "Ritmo", icon: "stopwatch" }, pausas: { name: "Pausas", icon: "ng_power_pause" }, melodia: { name: "Melodía", icon: "sen_pitch" },
  finales: { name: "Finales", icon: "flag" }, energia: { name: "Energía", icon: "sound" }, fluidez: { name: "Fluidez", icon: "mute" }
};
const vzClock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const vzLevelPct = (db) => Math.round(100 * vzClamp((db + 65) / 60, 0, 1));
const vzCol = (p) => p >= 82 ? "var(--ok)" : p >= 50 ? "var(--accent)" : "var(--warn)";
const vzWords = (t) => t.replace(/‖/g, " ").trim().split(/\s+/).length;

/* ---------- Del número al consejo ---------- */
function vzFeedback(m, scenId) {
  const S = VZ_SCEN[scenId] || VZ_SCEN.conversa, items = [];
  const inBand = (v, lo, hi, softLo, softHi) => v < lo ? 100 * (1 - (lo - v) / softLo) : v > hi ? 100 * (1 - (v - hi) / softHi) : 100;
  const add = (o) => {
    if (!Number.isFinite(o.pct)) return;
    o.pct = Math.round(vzClamp(o.pct, 0, 100));
    o.st = o.pct >= 82 ? "ok" : o.pct >= 50 ? "warn" : "bad";
    items.push(o);
  };
  const big = m.runs.filter(r => r.dur >= 0.8), at = (rs) => rs.slice(0, 4).map(r => ({ t0: r.t0, t1: r.t1 }));
  const [wl, wh] = S.wpm, [rl, rh] = S.range, pl = S.ppm[0], ph = Math.round(S.ppm[1] * 1.35);

  add({
    key: "wpm", area: "ritmo", w: 1.2, name: "Velocidad", icon: "stopwatch", mod: "vz_speed", tool: "rhythm", drill: "wpm",
    pct: inBand(m.wpm, wl - 4, wh + 4, 55, 55), value: `${m.wpmExact ? "" : "≈ "}${vzFmt(m.wpm)} palabras/min`, target: `${wl}–${wh}`,
    moments: at(big.filter(r => Number.isFinite(r.wpm)).sort((a, b) => m.wpm > wh ? b.wpm - a.wpm : a.wpm - b.wpm).slice(0, 3)),
    what: m.wpm > wh + 4 ? `Vas rápido: ${vzFmt(m.wpm)} palabras por minuto, cuando este momento pide ${wl}–${wh}.` : m.wpm < wl - 4 ? `Vas lento: ${vzFmt(m.wpm)} palabras por minuto, cuando este momento pide ${wl}–${wh}.` : "Tu velocidad encaja con este momento.",
    why: m.wpm > wh ? "Con prisa, quien escucha no digiere una idea antes de la siguiente, y suenas a nervios." : "Con demasiada lentitud la atención se va a otra parte.",
    how: m.wpm > wh ? ["Para más: cierra la boca al terminar cada idea.", "Alarga las vocales de la palabra importante.", `Practica con el velocímetro a ${wh - 10}.`] : ["Junta las palabras de cada frase en un solo impulso.", "Acelera en los detalles y frena solo en lo importante."]
  });

  if (Number.isFinite(m.range)) {
    const flat = m.range < rl, wild = m.range > rh + 2;
    add({
      key: "range", area: "melodia", w: 1.2, name: "Melodía", icon: "sen_pitch", mod: flat ? "vz_pitch" : "vz_match_content", tool: "scores", drill: wild ? "ends" : "range",
      pct: inBand(m.range, rl, rh + 2, 5, 8), value: `${vzFmt(m.range, 1)} semitonos`, target: `${rl}–${rh}`,
      moments: at(big.filter(r => r.dur >= 1 && Number.isFinite(r.range)).sort((a, b) => flat ? a.range - b.range : b.range - a.range).slice(0, 3)),
      what: flat ? `Suenas plano: tu voz solo se mueve ${vzFmt(m.range, 1)} semitonos y aquí conviene moverse ${rl} o más.` : wild ? `Tu melodía sube y baja mucho (${vzFmt(m.range, 1)} semitonos) para un momento que pide contención.` : "Tu voz tiene vida y encaja con este momento.",
      why: flat ? "Una voz plana cansa y esconde qué es lo importante." : "Demasiado sube y baja resta peso a lo que dices.",
      how: flat ? ["Elige UNA palabra por frase y súbela como si te sorprendiera.", "Baja a tu nota más grave en la última palabra.", "Ensaya exagerando al doble y quédate a mitad de camino."] : ["Deja la subida solo para una palabra por frase.", "Termina cada frase en tu nota grave."]
    });
  }

  if (m.ends.n >= 3) {
    const up = Math.max(0, m.upR - S.up), miss = Math.max(0, S.fall - m.fallR), ups = m.runs.filter(r => r.end === "up"), flats = m.runs.filter(r => r.end === "flat");
    add({
      key: "ends", area: "finales", w: 1.1, name: "Finales de frase", icon: "question", mod: "vz_intonation", tool: "scores", drill: "ends",
      pct: 100 - up * 220 - miss * 110, value: `${vzPctTxt(m.fallR)} bajan · ${vzPctTxt(m.upR)} suben`, target: `${Math.round(S.fall * 100)} % o más bajan`,
      moments: at(up > 0 ? ups : [...ups, ...flats]),
      what: up > 0 ? `${m.ends.up} de tus ${m.ends.n} frases terminan subiendo.` : miss > 0.05 ? `Muchas frases se quedan en el aire: solo el ${vzPctTxt(m.fallR)} termina bajando.` : "Cierras bien las ideas.",
      why: up > 0 ? "Una afirmación que sube suena a pregunta: parece que pides permiso." : "Sin bajada final no se nota que has terminado ni que lo tienes claro.",
      how: ["Imagina un punto y aparte al final de cada frase.", "Baja el tono como un escalón en la última palabra, sin bajar el volumen.", "Calla un segundo después del punto."]
    });
  }
  if (m.T >= 12) {
    const few = m.ppm < pl, many = m.ppm > ph;
    add({
      key: "ppm", area: "pausas", w: 1.1, name: "Pausas", icon: "ng_power_pause", mod: "vz_pause", tool: "scores", drill: "ppm",
      pct: few ? 100 * m.ppm / pl : many ? 100 - 90 * (m.ppm / ph - 1) : 100, value: `${vzFmt(m.ppm, 1)} por minuto · ${m.longP} largas`, target: `${pl}–${ph} por minuto`,
      moments: few ? at([...m.blocks].sort((a, b) => (b.t1 - b.t0) - (a.t1 - a.t0)).slice(0, 2)) : [],
      what: few ? `Apenas paras: ${vzFmt(m.ppm, 1)} pausas por minuto.` : many ? `Paras demasiado (${vzFmt(m.ppm, 1)} veces por minuto) y el mensaje se trocea.` : "Usas bien el silencio.",
      why: few ? "El silencio da peso a lo que acabas de decir y hace que esperen lo siguiente." : "Con tantos cortes cuesta seguir el hilo.",
      how: few ? ["Pausa de un segundo ANTES de la idea clave.", "Dos segundos DESPUÉS, mirando a la persona.", "Aprovecha para coger aire por la nariz."] : ["Une dos ideas cortas en una sola respiración.", "Pausa al final de la idea, no en medio."]
    });
  }
  if (Number.isFinite(m.meanRun)) {
    const p = inBand(m.meanRun, 0, 5, 1, 5);
    add({
      key: "chunks", area: "pausas", w: 0.6, name: "Largo de las frases", icon: "package", mod: "vz_chunking", tool: "scores", drill: "ppm",
      pct: m.longRun > 11 ? Math.min(60, p) : p, value: `${vzFmt(m.meanRun, 1)} s de media · la más larga ${vzFmt(m.longRun, 1)} s`, target: "hasta 5 s seguidos",
      moments: at(m.blocks.filter(b => b.t1 - b.t0 > 7).sort((a, b) => (b.t1 - b.t0) - (a.t1 - a.t0))),
      what: m.meanRun > 5 || m.longRun > 11 ? `Encadenas mucho sin respirar: hasta ${vzFmt(m.longRun, 1)} segundos seguidos.` : "Hablas en bloques fáciles de seguir.",
      why: "Te quedas sin aire y quien escucha, sin sitio para pensar.", how: ["Una idea, una frase, una respiración.", "Cambia cada «y…» por un punto."]
    });
  }
  if (Number.isFinite(m.fadeR)) add({
    key: "fade", area: "finales", w: 0.8, name: "Última palabra", icon: "flag", mod: "vz_ending", tool: "scores", drill: "fade",
    pct: inBand(m.fadeR, 0, 0.28, 1, 0.5), value: `${vzPctTxt(m.fadeR)} de frases se apagan`, target: "menos del 30 %", moments: at(m.runs.filter(r => r.fade)),
    what: m.fadeR > 0.28 ? `En el ${vzPctTxt(m.fadeR)} de tus frases la última palabra casi no se oye.` : "Terminas con la voz entera.",
    why: "Lo importante suele ir al final, y es justo lo que se pierde.", how: ["Empieza la frase con los pulmones llenos.", "Lanza la última palabra hasta la pared del fondo.", "Baja el tono, nunca el volumen."]
  });
  if (Number.isFinite(m.dyn)) {
    const want = S.dyn || 3;
    add({
      key: "dyn", area: "energia", w: S.dyn ? 0.9 : 0.5, name: "Contraste de volumen", icon: "sparkles", mod: "vz_contrast", tool: "scores", drill: "dyn", moments: [],
      pct: 100 - Math.max(0, want - m.dyn) * 18, value: `${vzFmt(m.dyn, 1)} dB entre frases`, target: `${want} dB o más`,
      what: m.dyn < want ? "Dices casi todo al mismo volumen." : "Hay contraste entre tus frases.", why: "El cambio despierta la atención; lo constante la duerme.",
      how: ["Sube un punto en la frase clave.", "Baja a casi confidencia en la siguiente."]
    });
  }
  if (Number.isFinite(m.energyDrop)) add({
    key: "drop", area: "energia", w: 0.6, name: "Energía hasta el final", icon: "bolt", mod: "vz_volume", tool: "scores", drill: "fade", moments: [],
    pct: 100 - Math.max(0, m.energyDrop - 2) * 18, value: m.energyDrop > 2 ? `cae ${vzFmt(m.energyDrop, 1)} dB` : "se mantiene", target: "que no caiga",
    what: m.energyDrop > 2 ? `Empiezas con fuerza y acabas ${vzFmt(m.energyDrop, 1)} dB más bajo.` : "Mantienes la energía.", why: "El cierre es lo que más se recuerda.",
    how: ["Respira hondo antes de la conclusión.", "Di la última frase como si fuera la primera."]
  });
  if (S.cv && Number.isFinite(m.rateCV)) add({
    key: "cv", area: "ritmo", w: 0.6, name: "Cambios de velocidad", icon: "repeat", mod: "vz_storytelling", tool: "rhythm", moments: [],
    pct: 100 * m.rateCV / S.cv, value: `${vzPctTxt(m.rateCV)} de variación`, target: `${Math.round(S.cv * 100)} % o más`,
    what: m.rateCV < S.cv ? "Cuentas todo a la misma velocidad." : "Aceleras y frenas: la historia respira.", why: "La velocidad constante borra la emoción.", how: ["Acelera en la acción.", "Frena del todo antes del giro."]
  });
  if (Number.isFinite(m.fillersPm)) add({
    key: "fillers", area: "fluidez", w: 1, name: "Muletillas", icon: "mute", mod: "vz_fillers", tool: "field", drill: "fillers", moments: [],
    pct: inBand(m.fillersPm, 0, 2, 1, 8), value: `${m.fillers} (${vzFmt(m.fillersPm, 1)} por minuto)`, target: "2 o menos por minuto",
    what: m.fillersPm > 2 ? `Repites ${m.fillerList.slice(0, 3).map(([k, n]) => `«${k}» ${n} ${n === 1 ? "vez" : "veces"}`).join(", ")}.` : "Casi no usas muletillas.",
    why: "Distraen y restan seguridad.", how: ["Cuando te venga el «eh», cierra la boca.", "Cambia la muletilla por un segundo de silencio."]
  });
  else {
    const pm = m.holds.length / (m.T / 60);
    add({
      key: "holds", area: "fluidez", w: 0.6, name: "Titubeos («eeeh», «mmm»)", icon: "mute", mod: "vz_fillers", tool: "field", drill: "fillers", moments: at(m.holds),
      pct: 100 - Math.max(0, pm - 2) * 10, value: m.holds.length ? `${m.holds.length} ${m.holds.length === 1 ? "posible" : "posibles"}` : "no he oído ninguno", target: "2 o menos por minuto",
      what: pm > 2 ? `He oído ${m.holds.length} sonidos alargados que pueden ser «eeeh» o «mmm».` : "Hablas con fluidez.",
      why: "Rellenar el silencio suena a duda.", how: ["Cuando te venga el «eh», cierra la boca.", "Cambia la muletilla por un segundo de silencio."]
    });
  }

  // La nota mezcla la media con tus tres puntos más flojos: uno muy débil pesa aunque el resto vaya bien.
  const avg = (a) => { const w = a.reduce((s, x) => s + x.w, 0); return w ? a.reduce((s, x) => s + x.w * x.pct, 0) / w : 0; };
  const score = Math.round(0.65 * avg(items) + 0.35 * avg([...items].sort((a, b) => a.pct - b.pct).slice(0, 3)));
  const areas = {};
  for (const k of Object.keys(VZ_AREAS)) {
    const a = items.filter(x => x.area === k), w = a.reduce((s, x) => s + x.w, 0);
    if (w) areas[k] = Math.round(a.reduce((s, x) => s + x.w * x.pct, 0) / w);
  }
  const top = items.filter(x => x.st !== "ok").sort((a, b) => (100 - b.pct) * b.w - (100 - a.pct) * a.w).slice(0, 3);
  return { items, score, areas, top, scen: S };
}

function vzVerdict(fb) {
  const a = Object.entries(fb.areas).sort((x, y) => y[1] - x[1]), best = a[0], worst = a[a.length - 1];
  const lvl = fb.score >= 85 ? "Nivel orador" : fb.score >= 70 ? "Voz sólida" : fb.score >= 50 ? "En buen camino" : "Empezamos por lo básico";
  const n = (k) => VZ_AREAS[k].name.toLowerCase();
  return { lvl, txt: !a.length ? "" : worst[1] >= 82 ? "Todo encaja con lo que pide este momento." : `Tu punto fuerte: ${n(best[0])}. Lo que más te hará mejorar: ${n(worst[0])}.` };
}

/* ---------- Pantalla de grabación ---------- */
function vzScenId() { return VZ_SCEN[state.vzScen] ? state.vzScen : "presenta"; }

function vzPaintAnalyzer() {
  const host = document.getElementById("vz-panel-analyzer");
  if (!host) return;
  const scen = vzScenId(), S = VZ_SCEN[scen], mic = micCfg();
  const grp = Object.keys(VZ_GROUPS).find(k => VZ_GROUPS[k].ids.includes(scen));
  const modes = [["auto", "Automática (recomendada)"], ["natural", "Natural, sin retoques"], ["boost", "Refuerzo: voz floja o con ruido"]];
  host.innerHTML = `
    <div class="card">
      <h3>${ico("se_hearing")} Analiza tu voz</h3>
      <div class="vzp-seg">${Object.entries(VZ_GROUPS).map(([k, g]) => `<button class="${k === grp ? "on" : ""}" data-vzgrp="${k}" aria-pressed="${k === grp}">${ico(g.icon)} ${esc(g.name)}</button>`).join("")}</div>
      <div class="ai-quick vz-scen-pick">${VZ_GROUPS[grp].ids.map(id => `<button class="chip ${id === scen ? "selected" : ""}" data-vzscen="${id}">${ico(VZ_SCEN[id].icon)} ${esc(VZ_SCEN[id].name)}</button>`).join("")}</div>
      <p class="small"><b>La voz que pide:</b> ${esc(S.voice)}</p>
      <details class="vz-text" ${state.vzReadText ? "open" : ""}><summary>${ico("scroll")} ¿No sabes qué decir? Lee este texto</summary><p>${esc(S.text)}</p>
        <label class="small vz-check"><input type="checkbox" id="vz-read" ${state.vzReadText ? "checked" : ""}> Voy a leerlo entero (así mido tu velocidad exacta)</label></details>
      <div class="vzp-rec">
        <button class="btn-primary vzp-go" id="vz-rec">${ico("se_hearing")} Grabar</button>
        <span class="muted small">Habla entre 30 segundos y 2 minutos, a un palmo del micrófono. El audio no se guarda ni sale de aquí.</span>
      </div>
      <div class="vz-live" id="vz-live" hidden>
        <div class="vzp-state" id="vzp-state" data-st="wait" role="status"></div>
        <div class="vs-panel">
          <div class="vz-readout"><span id="vz-time">0:00</span><span class="vzp-meter"><i id="vzp-lv"></i><b></b></span><span id="vz-hint" class="vzp-hint"></span></div>
          <canvas class="vs-live" id="vz-canvas" role="img" aria-label="Tu voz en vivo: tono arriba y volumen abajo"></canvas>
          ${vzTilesHtml()}
        </div>
      </div>
      <div class="vzp-busy" id="vzp-busy" hidden><span>${ico("stopwatch")} Analizando tu voz…</span><div class="vzp-bar"><i></i></div></div>
      <details class="vzp-mic" id="vzp-mic"><summary>${ico("sound")} Micrófono y archivos</summary>
        <div class="vzp-mic-grid">
          <label class="small">Micrófono <select id="vzp-dev"><option value="">El del sistema</option></select></label>
          <label class="small">Sensibilidad <select id="vzp-mode">${modes.map(([v, n]) => `<option value="${v}" ${mic.mode === v ? "selected" : ""}>${n}</option>`).join("")}</select></label>
          <button class="btn-secondary btn-sm" id="vzp-test">${ico("se_hearing")} Probar 5 segundos</button>
          <label class="btn-secondary btn-sm vz-file">${ico("folder")} Analizar un audio<input type="file" accept="audio/*,video/mp4,video/webm" hidden id="vz-file"></label>
        </div>
        <div id="vzp-test-out"></div>
      </details>
      <div id="vz-report"></div>
    </div>
    <div class="card" id="vzp-tone"></div>
    <div class="card" id="vz-history"></div>
    <div class="card">
      <h3>${ico("ai_lab")} Coach de voz con IA</h3>
      <p class="muted small">Pregúntale lo que quieras sobre tu voz. Ve tus números y los momentos de tu última toma, no tu audio. Lo que escribes y tus números viajan a Groq con tu clave.</p>
      <div id="ai-settings-host">${aiSettingsHtml()}</div>
      <div id="vz-chat"></div>
    </div>`;
  const pick = (id) => { sfx("click"); vzMicStop(true); state.vzScen = id; vzPaintAnalyzer(); };
  host.querySelectorAll("[data-vzscen]").forEach(b => { b.onclick = () => pick(b.dataset.vzscen); });
  host.querySelectorAll("[data-vzgrp]").forEach(b => { b.onclick = () => { if (b.dataset.vzgrp !== grp) pick(VZ_GROUPS[b.dataset.vzgrp].ids[0]); }; });
  host.querySelector("#vz-read").onchange = (e) => { state.vzReadText = e.target.checked; };
  aiBindSettings(host.querySelector("#ai-settings-host"), () => vzPaintAnalyzer());
  const btn = host.querySelector("#vz-rec");
  btn.onclick = () => { if (VZ.live) vzMicStop(); else vzStartTake(host, btn); };
  host.querySelector("#vz-file").onchange = (e) => vzLoadFile(host, e.target.files?.[0]);
  vzMicPanel(host);
  vzPaintHistory();
  vzPaintToneTrainer();
  vzMountCoach();
  if (state.vzLast) vzRenderReport(host, state.vzLast.m, scen);
}

function vzMicPanel(host) {
  const dev = host.querySelector("#vzp-dev"), mode = host.querySelector("#vzp-mode"), out = host.querySelector("#vzp-test-out"), btn = host.querySelector("#vzp-test");
  const fill = async () => {
    const list = await micList(), cur = micCfg().deviceId;
    dev.innerHTML = `<option value="">El del sistema</option>${list.map((d, i) => `<option value="${esc(d.deviceId)}" ${d.deviceId === cur ? "selected" : ""}>${esc(d.label || `Micrófono ${i + 1}`)}</option>`).join("")}`;
  };
  host.querySelector("#vzp-mic").ontoggle = fill;
  dev.onchange = () => micSave({ deviceId: dev.value, weak: false });
  mode.onchange = () => micSave({ mode: mode.value, weak: false });
  btn.onclick = () => {
    if (VZ.live) { vzMicStop(); return; }
    out.innerHTML = `<p class="small">Di con tu voz normal: «Uno, dos, tres, probando mi voz».</p><span class="vzp-meter wide"><i></i><b></b></span>`;
    const lv = out.querySelector("i"), msg = out.querySelector("p");
    vzMicStart({
      maxSec: 5,
      onFrame: (f) => { lv.style.width = `${vzLevelPct(f.db)}%`; },
      onHealth: (h) => { if (h.st !== "wait") msg.textContent = h.msg; },
      onStop: () => {
        fill();
        btn.innerHTML = `${ico("se_hearing")} Probar otra vez`;
        const m = vzSummarize(VZ.frames, "", { min: 0.6 }), ok = !m.error && m.q.st === "ok";
        out.innerHTML = (m.error ? `<p class="ai-err">${ico("warning")} ${esc(m.error)}</p>`
          : `<p class="${ok ? "vz-ok" : "vz-bad"}">${ico(ok ? "check" : "warning")} ${ok ? "Tu micrófono se oye perfecto." : esc(m.q.msgs[0] || "Se oye regular.")}</p>`) + `<audio controls src="${VZ.audioUrl}"></audio>`;
      }
    }).then(() => { btn.innerHTML = `${ico("check")} Parar`; }).catch(e => { out.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(vzMicError(e))}</p>`; });
  };
}

function vzBusy(host, p) {
  const el = host.querySelector("#vzp-busy");
  if (!el) return;
  el.hidden = p < 0;
  el.querySelector("i").style.width = `${Math.round(100 * Math.max(0, p))}%`;
}

async function vzLoadFile(host, file) {
  if (!file) return;
  vzMicStop(true);
  const rep = host.querySelector("#vz-report");
  rep.innerHTML = "";
  vzBusy(host, 0);
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext, ctx = new Ctx();
    const ab = await ctx.decodeAudioData(await file.arrayBuffer());
    ctx.close();
    const n = Math.min(ab.length, ab.sampleRate * 300), x = new Float32Array(n);
    for (let c = 0; c < ab.numberOfChannels; c++) { const d = ab.getChannelData(c); for (let i = 0; i < n; i++) x[i] += d[i] / ab.numberOfChannels; }
    const frames = await vzAnalyzeAsync(x, ab.sampleRate, p => vzBusy(host, p));
    if (VZ.audioUrl && VZ.audioUrl !== state.vzLast?.audio) URL.revokeObjectURL(VZ.audioUrl);
    Object.assign(VZ, { frames, blob: file, audioUrl: URL.createObjectURL(file), transcript: "" });
    vzBusy(host, -1);
    vzShowReport(host);
  } catch (err) {
    vzBusy(host, -1);
    rep.innerHTML = `<p class="ai-err">${ico("warning")} No pude leer ese audio (${esc(err.message || "formato no compatible")}).</p>`;
  }
}

/* Últimos segundos grabados, para el consejo en vivo. */
function vzTailPcm(sec) {
  const need = VZ.sr * sec, parts = [];
  let n = 0;
  for (let k = VZ.pcm.length - 1; k >= 0 && n < need; k--) { parts.unshift(VZ.pcm[k]); n += VZ.pcm[k].length; }
  const x = new Float32Array(n); let o = 0;
  for (const p of parts) { x.set(p, o); o += p.length; }
  return x;
}

function vzStartTake(host, btn) {
  const $ = (q) => host.querySelector(q);
  const live = $("#vz-live"), canvas = $("#vz-canvas"), rep = $("#vz-report"), st = $("#vzp-state"), hint = $("#vz-hint");
  const S = VZ_SCEN[vzScenId()];
  const opts = state.vzReadText ? { words: vzWords(S.text), syl: vzSyllables(S.text) } : {};
  rep.innerHTML = "";
  hint.textContent = "";
  btn.disabled = true;
  let lastUi = 0, lastHint = 0, quiet = 0, from = 0, slow = false, scope = null;
  const idle = (again = true) => { btn.disabled = false; btn.innerHTML = `${ico("se_hearing")} ${again ? "Grabar otra vez" : "Grabar"}`; btn.classList.remove("vz-recording"); live.hidden = true; scope?.stop(); };
  vzMicStart({
    onHealth: (h) => { st.dataset.st = h.st; st.textContent = h.msg; },
    onFrame: (f) => {
      quiet = f.hz ? 0 : quiet + 0.03;
      if (quiet > 0.4) from = f.t;
      const now = performance.now();
      if (now - lastUi < 80) return;
      lastUi = now;
      $("#vz-time").textContent = vzClock(f.t);
      $("#vzp-lv").style.width = `${vzLevelPct(f.db)}%`;
      if (f.t < 8 || f.t - lastHint < 4) return;
      lastHint = f.t;
      if (f.t - from > 9) { hint.textContent = "Respira: haz una pausa"; return; }
      if (slow) { hint.textContent = ""; return; }
      const t0 = performance.now(), m = vzSummarize(vzAnalyzeBuffer(vzTailPcm(8), VZ.sr), "", { min: 2 });
      slow = performance.now() - t0 > 350; // en un equipo lento no se repite
      hint.textContent = m.error ? "" : m.wpm > S.wpm[1] + 18 ? "Vas rápido: frena un poco" : m.wpm < S.wpm[0] - 22 ? "Un poco más de ritmo" : m.range < S.range[0] - 1.2 ? "Dale melodía: sube una palabra" : "Vas muy bien";
    },
    onBusy: (p) => { live.hidden = true; scope?.stop(); btn.disabled = true; vzBusy(host, p); },
    onStop: () => { vzBusy(host, -1); idle(); vzShowReport(host, opts); }
  }).then(() => {
    btn.disabled = false;
    btn.innerHTML = `${ico("check")} Parar y analizar`;
    btn.classList.add("vz-recording");
    st.dataset.st = "wait"; st.textContent = "Te escucho. Empieza cuando quieras…";
    live.hidden = false;
    scope = vzScope(canvas, { base: vzBaseSt(), onStats: (s) => vzTilesSet(live, s, S) });
  }).catch(e => { idle(false); rep.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(vzMicError(e))}</p>`; });
}

/* ---------- Informe ---------- */
function vzSessionRow(m, scen, fb) {
  const n = (v, k) => Number.isFinite(v) ? +v.toFixed(k) : null;
  return { v: 2, d: today(), scen, score: fb.score, areas: fb.areas, wpm: Math.round(m.wpm), range: n(m.range, 1) ?? 0, upR: n(m.upR, 2) ?? 0, fallR: n(m.fallR, 2) ?? 0, ppm: n(m.ppm, 1), fadeR: n(m.fadeR, 2) ?? 0, dyn: n(m.dyn, 1), fillersPm: n(m.fillersPm, 1), T: Math.round(m.T), hz: Number.isFinite(m.hz) ? Math.round(m.hz) : null };
}

function vzShowReport(host, opts = {}) {
  const scen = vzScenId(), m = vzSummarize(VZ.frames, "", opts), rep = host.querySelector("#vz-report");
  if (m.error) {
    rep.innerHTML = `<div class="vzp-fail"><p class="ai-err">${ico("warning")} ${esc(m.error)}</p>${VZ.audioUrl ? `<p class="small muted">Esto es lo que me ha llegado:</p><audio controls src="${VZ.audioUrl}"></audio>` : ""}<button class="btn-secondary btn-sm" id="vzp-openmic">${ico("sound")} Revisar el micrófono</button></div>`;
    rep.querySelector("#vzp-openmic").onclick = () => { const d = host.querySelector("#vzp-mic"); d.open = true; d.scrollIntoView({ behavior: "smooth", block: "center" }); };
    return;
  }
  const fb = vzFeedback(m, scen), prev = state.vzLast?.audio;
  if (prev && prev !== VZ.audioUrl) URL.revokeObjectURL(prev);
  state.vzLast = { m, scen, fb, opts, transcript: "", words: [], frames: VZ.frames, audio: VZ.audioUrl, blob: VZ.blob };
  const d = vzData();
  d.sessions.push(vzSessionRow(m, scen, fb));
  d.sessions = d.sessions.slice(-60);
  track("voice");
  reward(true, host.querySelector("#vz-rec"), { base: 30 });
  persistProgress();
  vzRenderReport(host, m, scen);
  vzPaintHistory();
  vzMountCoach();
  rep.scrollIntoView({ behavior: "smooth", block: "start" });
}

function vzRenderReport(host, m, scen) {
  const L = state.vzLast, rec = L.scenRec || (L.scenRec = L.scen), fb = vzFeedback(m, scen), V = vzVerdict(fb);
  Object.assign(L, { scen, fb });
  const rep = host.querySelector("#vz-report");
  const prev = vzData().sessions.filter(s => s.v === 2).slice(0, -1).filter(s => s.scen === scen).pop(), diff = prev && rec === scen ? fb.score - prev.score : null;
  const playBtn = (p) => `<button class="chip" data-vzt0="${p.t0}" data-vzt1="${p.t1}">▶ ${vzClock(p.t0)}</button>`;
  const rows = m.runs.filter(r => r.dur >= 0.5), says = vzWordsByRun(L, m);
  const phrase = (r) => {
    const bad = [];
    if (r.end === "up" && !/\?$/.test(says?.get(r) || "")) bad.push("termina subiendo");
    if (r.fade) bad.push("se apaga");
    if (r.wpm > fb.scen.wpm[1] + 60 && r.dur > 1.2) bad.push("muy rápida");
    if (r.dur > 1.5 && r.range < 2.2) bad.push("plana");
    if (r.dur > 8) bad.push("muy larga");
    const info = [`${vzFmt(r.dur, 1)} s`, Number.isFinite(r.range) ? `melodía ${vzFmt(r.range, 1)}` : "", { fall: "final ↓", up: "final ↑", flat: "final →" }[r.end] || ""].filter(Boolean).join(" · ");
    return `<li>${playBtn(r)}<span>${says?.get(r) ? `«${esc(says.get(r))}» ` : ""}<small class="muted">${info}</small>${bad.length ? ` <b class="vzp-bad">${bad.join(", ")}</b>` : ""}</span></li>`;
  };
  const metric = (icon, name, val, note, cls = "") => `<div class="vz-metric ${cls}"><span class="vz-m-name">${ico(icon)} ${esc(name)}</span><b>${esc(val)}</b><span class="muted small">${esc(note)}</span></div>`;
  const fix = (x, i) => `
    <article class="vzp-fix vz-${x.st}">
      <h5><b>${i + 1}</b> ${ico(x.icon)} ${esc(x.name)} <small>${esc(x.value)} · objetivo: ${esc(x.target)}</small></h5>
      <p>${esc(x.what)} <span class="muted">${esc(x.why)}</span></p>
      <ul>${x.how.map(h => `<li>${esc(h)}</li>`).join("")}</ul>
      <div class="row-actions">
        ${x.drill ? `<button class="btn-primary btn-sm" data-vzdrill="${x.drill}">${ico("se_hearing")} Practícalo ahora</button>` : `<button class="btn-primary btn-sm" data-vztool="${x.tool}">Practicar</button>`}
        <button class="btn-secondary btn-sm" data-vzmod="${x.mod}">Ver la técnica</button>
        ${L.audio && x.moments.length ? `<span class="vzp-mom"><span class="muted small">Óyelo:</span>${x.moments.slice(0, 3).map(playBtn).join("")}</span>` : ""}
      </div>
      <div class="vzp-drill"></div>
    </article>`;
  rep.innerHTML = `
    <div class="vz-report">
      ${m.q.msgs.length ? `<p class="vzp-q" data-st="${m.q.st}">${m.q.st !== "ok" ? `${ico("warning")} ` : ""}${m.q.st === "bad" ? "La grabación no se oye bien y las medidas pueden fallar. " : ""}${esc(m.q.msgs.join(" "))}</p>` : ""}
      <div class="vz-score-big"><div class="ring" style="--p:${fb.score};--ring-c:${vzCol(fb.score)}"><span>${fb.score}</span></div>
        <div><b>${V.lvl}</b> <span class="muted small">· ${esc(fb.scen.name)}</span>${diff ? ` <span class="vzp-diff ${diff > 0 ? "up" : "down"}">${diff > 0 ? "+" : ""}${diff} que la vez anterior</span>` : ""}<p>${esc(V.txt)}</p></div></div>
      <div class="vzp-areas">${Object.entries(fb.areas).map(([k, p]) => `<div><span>${ico(VZ_AREAS[k].icon)} ${VZ_AREAS[k].name}</span><div class="vzp-bar"><i style="width:${Math.max(3, p)}%;background:${vzCol(p)}"></i></div><b>${p}</b></div>`).join("")}</div>
      ${fb.top.length ? `<h4>${ico("target")} Qué corregir primero</h4>${fb.top.map(fix).join("")}` : `<p class="vz-ok">${ico("medal")} Todo dentro de lo que pide este momento. Prueba otro más exigente o graba una situación real.</p>`}
      <h4>${ico("chart")} Tu voz, segundo a segundo</h4>
      <div id="vs-take"></div>
      <p class="muted small">Toca la gráfica para oír ese momento. Arrástrala para moverte y usa + y − para acercar.</p>
      ${L.audio ? `<audio controls src="${L.audio}" id="vzp-audio"></audio>` : ""}
      <div class="vs-two"><section class="vs-panel"><h5>${ico("target")} ¿Das en el blanco?</h5>${vzBulletsHtml(m, fb.scen)}</section>
        <section class="vs-panel"><h5>${ico("sen_pitch")} Dónde vive tu voz</h5>${vzRangeHtml(L.frames || [], m)}</section></div>
      <div class="row-actions"><button class="btn-primary btn-sm" id="vz-ask-coach">${ico("ai_lab")} Que la IA me haga un plan</button>${L.blob && !L.transcript ? `<button class="btn-secondary btn-sm" id="vzp-tr">${ico("scroll")} Transcribir con IA</button>` : ""}</div>
      ${L.blob && !L.transcript ? `<p class="muted small" id="vzp-tr-note">La transcripción cuenta tus muletillas y mide tu velocidad exacta. Solo si la pulsas, tu grabación viaja a Groq con tu clave.</p>` : ""}
      ${L.transcript ? vzTranscriptHtml(L, m) : ""}
      <details class="vzp-more"><summary>${ico("speech")} Frase por frase (${rows.length})</summary><ol class="vzp-phr">${rows.slice(0, 80).map(phrase).join("")}</ol></details>
      <details class="vzp-more"><summary>${ico("clipboard")} Todas las medidas</summary>
        <div class="vz-grid">${fb.items.map(x => metric(x.icon, x.name, x.value, `Objetivo: ${x.target}`, `vz-${x.st}`)).join("")}
          ${Number.isFinite(m.hz) ? metric("sen_pitch", "Tu tono", `${Math.round(m.hz)} Hz`, `Te mueves de ${Math.round(m.lowHz)} a ${Math.round(m.highHz)} Hz. No hay un tono mejor: el tuyo, relajado.`) : ""}
          ${metric("sparkles", "Palabras que destacas", `${vzFmt(m.emphPm)} por minuto`, "Las que sobresalen en tono o en volumen.")}
          ${metric("ng_power_pause", "Silencio", `${vzPctTxt(m.silR)} del tiempo`, `Pausa media: ${vzFmt(m.meanP, 1)} s.`)}
        </div>
        <p class="muted small">El tono se mide con precisión. La velocidad ${m.wpmExact ? "de esta toma es exacta, porque conozco tus palabras" : "es una estimación, con un 5–10 % de margen"}. Los objetivos son orientativos, no reglas fijas, y nada de esto es un examen médico de la voz.</p></details>
      ${typeof vzToneGuessHtml === "function" ? `<details class="vzp-more"><summary>${ico("ng_tonality_change")} ¿A qué tono se parece?</summary>${vzToneGuessHtml(m)}</details>` : ""}
    </div>`;
  const audio = rep.querySelector("#vzp-audio");
  let stopAt = Infinity;
  const play = (t0, t1 = Infinity) => { if (!audio) return; audio.currentTime = Math.max(0, t0 - 0.1); stopAt = t1 + 0.15; audio.play().catch(() => {}); };
  if (audio) {
    let running = false;
    const follow = () => {
      if (!rep.isConnected) { running = false; return; }
      chart?.head(audio.currentTime);
      if (audio.currentTime > stopAt) { stopAt = Infinity; audio.pause(); }
      running = !audio.paused;
      if (running) batFrame(follow);
    };
    audio.onplay = () => { if (!running) follow(); };
    audio.onseeked = () => { if (!running) chart?.head(audio.currentTime); };
    audio.onseeking = () => { if (!audio.paused && audio.currentTime > stopAt) stopAt = Infinity; };
  }
  const chart = L.frames?.length ? vzTakeChart(rep.querySelector("#vs-take"), { frames: L.frames, m, words: L.words || [], onSeek: (t) => play(t) }) : null;
  rep.querySelectorAll("[data-vzt0]").forEach(b => { b.onclick = () => play(+b.dataset.vzt0, +b.dataset.vzt1); });
  rep.querySelectorAll("[data-vzmod]").forEach(b => { b.onclick = () => go("module", { activeModuleId: b.dataset.vzmod, expandedPillar: "voice" }); });
  rep.querySelectorAll("[data-vzdrill]").forEach(b => { b.onclick = () => { sfx("click"); audio?.pause(); vzDrill(b.dataset.vzdrill, b.closest(".vzp-fix").querySelector(".vzp-drill"), fb.scen); }; });
  rep.querySelectorAll(".vz-guess [data-vztone]").forEach(b => { b.onclick = () => { state.vzToneSel = b.dataset.vztone; state.vzToneView = "detail"; vzShowTab("tones"); window.scrollTo({ top: 0, behavior: "smooth" }); }; });
  rep.querySelectorAll("[data-vztool]").forEach(b => { b.onclick = () => vzShowTab(b.dataset.vztool); });
  rep.querySelector("#vz-ask-coach").onclick = () => {
    document.getElementById("vz-chat")?.scrollIntoView({ behavior: "smooth", block: "center" });
    state.vzChat?.send("Analiza mi última toma: dime qué hago bien, qué corrijo primero y cómo, citando los segundos exactos, y dame un plan de 5 minutos al día.", "", "Hazme un plan con mi última toma");
  };
  const tr = rep.querySelector("#vzp-tr");
  if (tr) tr.onclick = () => vzTranscribe(host, tr);
}

/* ---------- Transcripción con IA (opcional, solo al pulsar) ---------- */
async function vzTranscribe(host, btn) {
  const L = state.vzLast, note = host.querySelector("#vzp-tr-note");
  if (!aiHasKey() || aiIsDemo()) {
    note.innerHTML = `Para transcribir necesito tu clave gratis de Groq. <button class="link-btn">Ponerla</button>`;
    note.querySelector("button").onclick = () => document.getElementById("ai-settings-host")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (L.blob.size > 24e6) { note.textContent = "Este audio pesa demasiado para transcribirlo (máximo 24 MB)."; return; }
  btn.disabled = true; btn.innerHTML = `${ico("stopwatch")} Transcribiendo…`;
  try {
    const fd = new FormData();
    fd.append("file", L.blob, "voz" + ((L.blob.name || ".wav").match(/\.\w+$/)?.[0] || ".wav"));
    fd.append("model", "whisper-large-v3-turbo");
    fd.append("language", "es");
    fd.append("response_format", "verbose_json");
    fd.append("timestamp_granularities[]", "word");
    fd.append("prompt", "Eh, mmm, este, o sea, bueno, pues, ¿no? Transcribo también las dudas y las muletillas.");
    const res = await aiFetch(`${GROQ_BASE}/audio/transcriptions`, { method: "POST", headers: { Authorization: `Bearer ${aiCfg().groqKey.trim()}` }, body: fd });
    if (!res.ok) throw new AiError(res.status === 401 ? "Groq no acepta tu clave. Revísala en el Coach, más abajo." : res.status === 429 ? "Groq está saturado. Prueba en un minuto." : "Groq no pudo transcribir el audio.");
    const j = await res.json(), text = (j.text || "").trim();
    if (!text) throw new AiError("Groq no entendió palabras en esta grabación.");
    if (state.vzLast !== L) return;
    L.transcript = text;
    L.words = Array.isArray(j.words) ? j.words : [];
    L.m = vzSummarize(L.frames, text, L.opts);
    const s = vzData().sessions;
    s[s.length - 1] = vzSessionRow(L.m, L.scenRec || L.scen, vzFeedback(L.m, L.scenRec || L.scen));
    persistProgress();
    vzRenderReport(host, L.m, L.scen);
    vzPaintHistory();
    vzMountCoach();
  } catch (e) {
    btn.disabled = false; btn.innerHTML = `${ico("scroll")} Transcribir con IA`;
    note.innerHTML = `<span class="ai-err">${ico("warning")} ${esc(e.message)}</span>`;
  }
}
/* Qué palabras cayeron en cada frase. */
function vzWordsByRun(L, m) {
  if (!L.words?.length) return null;
  const map = new Map();
  for (const w of L.words) {
    const c = (w.start + w.end) / 2; let best = null, bd = 0.6;
    for (const r of m.runs) { const d = c < r.t0 ? r.t0 - c : c > r.t1 ? c - r.t1 : 0; if (d < bd) { bd = d; best = r; } }
    if (best) map.set(best, `${map.get(best) || ""} ${String(w.word || "").trim()}`.trim());
  }
  return map;
}
function vzTranscriptHtml(L, m) {
  const STOP = new Set("para pero porque como cuando donde esto esta este estos estas todo todos toda todas tiene tienen hace hacer entonces también desde hasta sobre entre bien solo ella ellos nosotros vamos puede pueden había estaba eran".split(" "));
  const cnt = {};
  (L.transcript.toLowerCase().match(/\p{L}{4,}/gu) || []).forEach(w => { if (!STOP.has(w)) cnt[w] = (cnt[w] || 0) + 1; });
  const rep = Object.entries(cnt).filter(([, n]) => n >= 4).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const html = esc(L.transcript).replace(new RegExp(VZ_FILLER_RX.source, "giu"), "<mark>$1</mark>");
  const list = (a) => a.map(([k, n]) => `«${esc(k)}» ×${n}`).join(", ");
  return `<div class="vzp-trans"><h4>${ico("scroll")} Lo que dijiste</h4><p>${html}</p><p class="small muted">${m.words} palabras · ${vzFmt(m.wpm)} por minuto · ${m.fillers ? `muletillas: ${list(m.fillerList)}` : "sin muletillas"}${rep.length ? ` · repites mucho: ${list(rep)}` : ""}</p></div>`;
}

/* ---------- Practícalo ahora: una frase, una medida, resultado al momento ---------- */
const VZ_DRILLS = {
  wpm: {
    say: "La voz que llega no corre. Dice una idea. La deja respirar. Y solo entonces dice la siguiente, con la misma calma.",
    how: (S) => `Léelo a ${S.wpm[0]}–${S.wpm[1]} palabras por minuto: para en cada punto.`,
    check: (m, S) => ({ ok: m.wpm >= S.wpm[0] - 8 && m.wpm <= S.wpm[1] + 8, msg: `${vzFmt(m.wpm)} palabras por minuto. ${m.wpm > S.wpm[1] + 8 ? "Frena: alarga el silencio de los puntos." : m.wpm < S.wpm[0] - 8 ? "Un poco más de ritmo dentro de cada frase." : "¡Justo!"}` })
  },
  range: {
    say: "¡No te lo vas a creer! Pensé que lo había perdido todo. Y al abrir la puerta… ¡ahí estaba!",
    how: () => "Exagera: sube mucho en «creer» y en «ahí», y baja del todo en «todo».",
    check: (m, S) => { const w = Math.max(5, S.range[0]), ok = m.range >= w; return { ok, msg: `Moviste la voz ${vzFmt(m.range, 1)} semitonos (buscamos ${w}). ${ok ? "¡Eso tiene vida!" : "Dale más: imagina que se lo cuentas a un niño."}` }; }
  },
  ends: {
    say: "Empezamos el lunes. El precio es de mil euros. La decisión está tomada.",
    how: () => "Baja un escalón en «lunes», «euros» y «tomada». Calla un segundo tras cada punto.",
    check: (m) => {
      const r = m.runs.filter(x => x.end), up = r.filter(x => x.end === "up").length, f = r.filter(x => x.end === "fall").length, ok = r.length >= 2 && !up && f >= r.length * 0.6;
      return { ok, msg: r.length < 2 ? "Haz una pausa clara entre las frases." : `${f} de ${r.length} frases bajaron${up ? ` y ${up} ${up === 1 ? "subió" : "subieron"}` : ""}. ${ok ? "¡Suena seguro!" : "Imagina que dejas la última palabra sobre la mesa."}` };
    }
  },
  ppm: {
    say: "Hoy te voy a contar una cosa. ‖ Una sola. ‖ Que cambió mi forma de hablar. ‖ El silencio.",
    how: () => "En cada ‖ cuenta «uno» por dentro antes de seguir.",
    check: (m) => { const n = m.pauseList.filter(p => p.d >= 0.5).length; return { ok: n >= 3, msg: `${n} de 3 pausas de medio segundo o más. ${n >= 3 ? "¡Ahí está el poder!" : "Aguanta el silencio: se te hace largo solo a ti."}` }; }
  },
  fade: {
    say: "Lo importante no es empezar. Es terminar. Y eso… depende solo de ti.",
    how: () => "Lanza «empezar», «terminar» y «ti» hasta el fondo de la habitación.",
    check: (m) => { const bad = m.runs.some(r => r.fade); return { ok: !bad, msg: bad ? "Alguna última palabra se apagó. Coge más aire antes de empezar." : "¡Todas las frases acabaron enteras!" }; }
  },
  dyn: {
    say: "Esto te lo digo en confianza. ¡Y esto quiero que lo oiga todo el mundo! Pero recuerda: queda entre nosotros.",
    how: () => "Bajito, FUERTE, bajito.",
    check: (m, S) => { const l = m.runs.filter(r => r.dur >= 0.5).map(r => r.loud), d = l.length >= 2 ? Math.max(...l) - Math.min(...l) : 0, w = Math.max(6, S.dyn || 0); return { ok: d >= w, msg: `${vzFmt(d, 1)} dB de diferencia (buscamos ${w}). ${d >= w ? "¡Eso se nota!" : "Más bajito lo primero y más fuerte lo segundo."}` }; }
  },
  fillers: {
    say: "Cuéntame qué has hecho hoy desde que te levantaste (unos 15 segundos).", free: true,
    how: () => "Si te viene un «eh», cierra la boca. El silencio vale.",
    check: (m) => ({ ok: m.T >= 8 && !m.holds.length, msg: m.T < 8 ? "Habla un poco más, hasta 10 segundos." : m.holds.length ? `He oído ${m.holds.length} ${m.holds.length === 1 ? "sonido alargado" : "sonidos alargados"}.` : "¡Ni un titubeo!" })
  }
};
/* Para sola la grabación cuando dejas de hablar `sec` segundos. */
function vzAutoStop(sec) {
  let said = 0, last = 0;
  return (f) => { if (f.hz) { said += 1; last = f.t; } if (said > 14 && f.t - last > sec) vzMicStop(); };
}
function vzDrill(key, box, S) {
  const D = VZ_DRILLS[key];
  if (!D || !box) return;
  let streak = 0, paid = false;
  box.innerHTML = `<div class="vzp-drillbox"><p class="vzp-say">${D.free ? esc(D.say) : `«${esc(D.say)}»`}</p><p class="small">${ico("bulb")} ${esc(D.how(S))}</p>
    <div class="row-actions"><button class="btn-primary btn-sm">${ico("se_hearing")} Grabar</button><span class="vzp-dots" title="Tres seguidas"><i></i><i></i><i></i></span><span class="vzp-meter"><i></i><b></b></span></div><div class="vzp-res" role="status"></div></div>`;
  const btn = box.querySelector("button"), res = box.querySelector(".vzp-res"), lv = box.querySelector(".vzp-meter i");
  const idle = () => { btn.disabled = false; btn.innerHTML = `${ico("repeat")} Otra vez`; btn.classList.remove("vz-recording"); lv.style.width = 0; };
  btn.onclick = () => {
    if (VZ.live) { vzMicStop(); return; }
    res.innerHTML = ""; btn.disabled = true;
    const auto = vzAutoStop(D.free ? 3 : 2.2);
    vzMicStart({
      maxSec: 30,
      onFrame: (f) => { lv.style.width = `${vzLevelPct(f.db)}%`; auto(f); },
      onStop: () => {
        idle();
        const m = vzSummarize(VZ.frames, "", { min: 1, ...(D.free ? {} : { words: vzWords(D.say), syl: vzSyllables(D.say) }) });
        const r = m.error ? { ok: false, msg: m.error } : D.check(m, S);
        streak = r.ok ? Math.min(3, streak + 1) : 0;
        box.querySelectorAll(".vzp-dots i").forEach((x, i) => x.classList.toggle("on", i < streak));
        res.innerHTML = `<p class="${r.ok ? "vz-ok" : "vz-bad"}">${ico(r.ok ? "check" : "warning")} ${esc(r.msg)}</p><audio controls src="${VZ.audioUrl}"></audio>${streak === 3 ? `<p class="vz-ok">${ico("medal")} Tres seguidas. Ya lo tienes: graba una toma completa y compara.</p>` : ""}`;
        sfx(r.ok ? "ok" : "bad");
        if (streak === 3 && !paid) { paid = true; track("voice"); reward(true, btn, { base: 20 }); persistProgress(); }
      }
    }).then(() => { btn.disabled = false; btn.innerHTML = `${ico("check")} Parar`; btn.classList.add("vz-recording"); })
      .catch(e => { idle(); res.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(vzMicError(e))}</p>`; });
  };
}

/* ---------- Entrenador de tonos: copia la melodía dibujada ---------- */
const VZ_CONT = [
  { id: "afirma", name: "Afirmar con seguridad", say: "Lo hacemos mañana.", when: "Precios, decisiones, propuestas.", sec: 1.6, pts: [[0, 0], [0.35, 1.5], [0.65, 0.5], [1, -4.5]], end: "fall" },
  { id: "pregunta", name: "Preguntar con interés", say: "¿Lo hacemos mañana?", when: "Abrir una conversación, mostrar curiosidad.", sec: 1.6, pts: [[0, 0], [0.35, 1], [0.65, -1.5], [1, 5]], end: "up" },
  { id: "enfasis", name: "Destacar una palabra", say: "Esto es MUY importante.", when: "Que una idea se quede grabada.", sec: 1.9, pts: [[0, -1], [0.3, 0], [0.45, 5.5], [0.65, 1], [1, -3]], end: "fall" },
  { id: "calma", name: "Calmar (locutor nocturno)", say: "Tranquilidad. Todo va a salir bien.", when: "Alguien alterado, límites, malas noticias.", sec: 2.8, pts: [[0, 1], [0.35, -1.5], [0.45, 0.5], [0.75, -1], [1, -3.5]], end: "fall" },
  { id: "entus", name: "Entusiasmar", say: "¡Qué buena noticia!", when: "Celebrar, vender, motivar.", sec: 1.5, pts: [[0, 1], [0.3, 6], [0.6, 3], [1, -3]], end: "fall" },
  { id: "lista", name: "Enumerar tres cosas", say: "Rápido, sencillo y barato.", when: "Dar razones: las dos primeras suben y la última cierra.", sec: 2.5, pts: [[0, 0], [0.22, 3], [0.32, 0], [0.58, 3.5], [0.68, 0.5], [1, -4.5]], end: "fall" },
  { id: "misterio", name: "Crear suspense", say: "Y entonces… se abrió la puerta.", when: "Justo antes del giro de una historia.", sec: 2.9, pts: [[0, -1], [0.3, 2.5], [0.42, 2.5], [0.55, -1], [0.8, 0.5], [1, -3.5]], end: "fall" },
  { id: "ladder", name: "Escalera que inspira", say: "Podemos hacerlo mejor, más rápido y juntos.", when: "Cierres de charla, motivar a un equipo.", sec: 3, pts: [[0, -2], [0.3, 0.5], [0.4, 0], [0.65, 3], [0.72, 2.5], [0.86, 5.5], [1, -4]], end: "fall" }
];
function vzPaintToneTrainer() {
  const host = document.getElementById("vzp-tone");
  if (!host) return;
  const c = VZ_CONT.find(x => x.id === state.vzCont) || VZ_CONT[0], d = vzData();
  if (!d.contours || typeof d.contours !== "object") d.contours = {};
  host.innerHTML = `
    <h3>${ico("sen_pitch")} Entrenador de melodías</h3>
    <p class="muted small">Copia la línea azul con tu voz. Da igual si tu voz es grave o aguda: cuenta el dibujo.</p>
    <div class="ai-quick">${VZ_CONT.map(x => `<button class="chip ${x.id === c.id ? "selected" : ""}" data-vzcont="${x.id}">${esc(x.name)}${d.contours[x.id] ? ` <b class="vzp-best">${d.contours[x.id]}</b>` : ""}</button>`).join("")}</div>
    <p class="vzp-say">«${esc(c.say)}»</p><p class="muted small">${ico("compass")} ${esc(c.when)}</p>
    <div id="vzp-train"></div>
    <div class="row-actions"><button class="btn-secondary btn-sm" id="vzp-more-tones">${ico("ng_tonality_change")} Entrenar los 16 tonos con 80 frases</button></div>`;
  host.querySelectorAll("[data-vzcont]").forEach(b => { b.onclick = () => { sfx("click"); vzHumStop(); vzMicStop(true); state.vzCont = b.dataset.vzcont; vzPaintToneTrainer(); }; });
  host.querySelector("#vzp-more-tones").onclick = () => { state.vzToneView = "map"; vzShowTab("tones"); window.scrollTo({ top: 0, behavior: "smooth" }); };
  vzTrainer(host.querySelector("#vzp-train"), {
    M: vzMelodyOf(c),
    onScore: (score, btn) => {
      const best = d.contours[c.id] || 0;
      d.contours[c.id] = Math.max(best, score);
      track("voice");
      if (score >= 75) reward(true, btn, { base: best >= 75 ? 5 : 15 });
      persistProgress();
      if (d.contours[c.id] > best) { const chip = host.querySelector(`[data-vzcont="${c.id}"]`); chip.innerHTML = `${esc(c.name)} <b class="vzp-best">${d.contours[c.id]}</b>`; }
    }
  });
}

/* ---------- Progreso ---------- */
function vzPaintHistory() {
  const host = document.getElementById("vz-history");
  if (!host) return;
  const all = vzData().sessions, s = all.filter(x => x.v === 2);
  if (!s.length) {
    host.innerHTML = `<h3>${ico("chart")} Tu progreso</h3><p class="muted small">${all.length ? "Ahora mido con más precisión, así que tus tomas anteriores no son comparables. Graba una nueva para empezar tu curva." : "Aquí verás cómo mejora tu voz con cada toma."}</p>`;
    return;
  }
  const last = s.slice(-15);
  const spark = (get, color, fmt) => {
    const vals = last.map(get).filter(Number.isFinite);
    if (vals.length < 2) return `<b>${fmt(vals[0] ?? NaN)}</b>`;
    const lo = Math.min(...vals), hi = Math.max(...vals), w = 120, h = 30;
    const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * w},${h - 3 - ((v - lo) / Math.max(1e-6, hi - lo)) * (h - 6)}`).join(" ");
    return `<svg viewBox="0 0 ${w} ${h}" class="vz-spark"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2"/></svg><b>${fmt(vals[vals.length - 1])}</b>`;
  };
  const row = (t, get, c, f) => `<div><span class="muted small">${t}</span>${spark(get, c, f)}</div>`;
  host.innerHTML = `<h3>${ico("chart")} Tu progreso · ${s.length} ${s.length === 1 ? "toma" : "tomas"}</h3>
    <div class="vz-hist">${row("Puntuación", x => x.score, "#3ef08a", v => vzFmt(v))}${row("Palabras por minuto", x => x.wpm, "#ffd23f", v => vzFmt(v))}${row("Melodía (semitonos)", x => x.range, VZ_COLOR, v => vzFmt(v, 1))}${row("Finales que bajan", x => x.fallR, "#38c6ff", v => vzPctTxt(v))}</div>
    <p class="muted small">Mejor marca: ${Math.max(...s.map(x => x.score))} · última: ${esc(VZ_SCEN[s[s.length - 1].scen]?.name || "")}, ${esc(s[s.length - 1].d)}</p>`;
}

/* ---------- Lo que ve el coach de IA ---------- */
function vzContext() {
  const d = vzData(), L = state.vzLast, lines = [];
  if (L) {
    const m = L.m, S = VZ_SCEN[L.scen];
    lines.push(`Última toma (escenario «${S.name}», ${Math.round(m.T)} s). Puntuación ${L.fb.score}/100. Áreas: ${Object.entries(L.fb.areas).map(([k, v]) => `${VZ_AREAS[k].name} ${v}`).join(", ")}.`);
    if (m.q.st !== "ok") lines.push(`Aviso: calidad de grabación ${m.q.st === "bad" ? "mala" : "regular"}. ${m.q.msgs.join(" ")}`);
    L.fb.items.forEach(x => lines.push(`- ${x.name}: ${x.value} (objetivo: ${x.target}) → ${{ ok: "bien", warn: "mejorable", bad: "a corregir" }[x.st]}${x.st !== "ok" && x.moments.length ? `; se nota en ${x.moments.slice(0, 3).map(p => vzClock(p.t0)).join(", ")}` : ""}`));
    if (Number.isFinite(m.hz)) lines.push(`- Tono medio ${Math.round(m.hz)} Hz (de ${Math.round(m.lowHz)} a ${Math.round(m.highHz)} Hz); palabras destacadas ${vzFmt(m.emphPm)} por minuto; silencio ${vzPctTxt(m.silR)}.`);
    lines.push(`Prioridades: ${L.fb.top.map(x => x.name).join(", ") || "ninguna"}.`);
    if (L.transcript) lines.push(`Transcripción (fragmento): «${L.transcript.slice(0, 900)}»`);
  } else lines.push("Todavía no hay ninguna toma analizada.");
  const prev = d.sessions.filter(x => x.v === 2).slice(-6, -1);
  if (prev.length) lines.push(`Tomas anteriores: ${prev.map(x => `${x.d} ${VZ_SCEN[x.scen]?.name || x.scen}: ${x.score}/100, ${x.wpm} palabras/min, ${x.range} semitonos`).join(" | ")}`);
  if (d.contours && Object.keys(d.contours).length) lines.push(`Entrenador de tonos (mejor nota): ${Object.entries(d.contours).map(([k, v]) => `${VZ_CONT.find(c => c.id === k)?.name || k} ${v}`).join(", ")}.`);
  if (d.plan.habit) { const h = VZ_HABITS.find(x => x.id === d.plan.habit); lines.push(`Reto de 28 días activo: «${h?.name}» (${Object.values(d.plan.done).filter(Boolean).length}/28 días).`); }
  lines.push(`Técnicas del pilar: ${(vzPillar()?.modules || []).map(m => m.title).join("; ")}.`);
  return lines.filter(Boolean).join("\n");
}
