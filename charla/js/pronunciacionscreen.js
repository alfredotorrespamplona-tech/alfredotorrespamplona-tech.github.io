// v97: las pantallas del módulo 🗣 Pronunciación (la lógica y el material están en pronunciacion.js).
// Se lee en voz alta y el reconocedor (Whisper si hay clave de Groq, si no el del teléfono) dice lo que entendió:
// cada palabra se pinta en verde, ámbar o rojo y, en las que fallaron, se nombra el sonido culpable.
// Con Whisper el audio se queda (solo en memoria, mientras está la pantalla) para oírse y comparar con la nativa.
// Sin límite de tiempo nuevo ni cuenta regresiva: se termina con «⏹ Listo» o con la pausa de siempre.
import * as store from './store.js';
import { h, mount, toast, setText, buzz } from './ui.js';
import { speak, stopSpeaking, Listener, canListen, WAIT_FIRST_WORD_MS, sendPauseMs } from './speech.js';
import { WhisperListener, whisperOn, canRecord } from './whisper.js';
import { tokens } from './pronounce.js';
import { paresScreen } from './practicascreen.js';
import { pairGroupById } from './practica.js';
import * as P from './pronunciacion.js';
import * as F from './fonemas.js';

const fill = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter(k => k != null && k !== false));
const topbar = (title, onBack) => h('div.topbar', {}, h('button.icon', { 'aria-label': 'Volver', onclick: onBack }, '←'), h('h2', {}, title));
const pron = () => P.normalizar(store.get().pron);
const pares = () => store.get().practica?.pairs || {};
const hoy = () => store.todayIso();
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const fecha = iso => new Date(iso + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'short' });
const puedeOir = () => canListen || whisperOn();
// v101: el análisis de sonidos está activado en este aparato (necesita la grabación, o sea Whisper).
const conFonemas = () => !!store.get().settings.fonemas && F.fonemasEstado().state !== 'unsupported';

// Guarda en s.pron (y cuenta como práctica de sonidos de hoy).
function guardar(fn) {
  store.update(s => { s.pron = fn(P.normalizar(s.pron)); s.activity = store.logInto(s.activity, 'sounds'); });
}

// ---------------- grabar, oír y soltar ----------------
// Un solo micrófono a la vez: si otro lector de la misma pantalla empieza a escuchar, el anterior se corta sin
// calificar lo que alcanzó a oír. Al salir de la pantalla, soltar() corta todo.
let oyente = null;                  // el que está escuchando ahora
const urls = new Map();             // grabación → su URL (una por grabación, se sueltan al salir)
let sonando = null, acabar = null;  // el audio que suena y cómo darlo por terminado
function cortar() {
  if (!oyente) return;
  oyente.cortado = true;
  try { oyente.abort(); } catch {}
  oyente = null;
}
function callar() {
  try { sonando?.pause(); } catch {}
  sonando = null;
  const fin = acabar; acabar = null; fin?.(false);
}
function soltar() {
  cortar(); callar();
  urls.forEach(u => URL.revokeObjectURL(u)); urls.clear();
  stopSpeaking();
}
// La voz nativa (corta cualquier grabación que esté sonando).
const decir = (texto, rate) => { callar(); return speak(texto, { rate }); };
// Toca una grabación. Resuelve true si sonó entera y false si otra cosa la cortó (así «Yo y luego nativa» no se pisa).
function tocar(blob) {
  callar(); stopSpeaking();
  return new Promise(res => {
    if (!urls.has(blob)) urls.set(blob, URL.createObjectURL(blob));
    const a = new Audio(urls.get(blob));
    let listo = false;
    const fin = ok => { if (listo) return; listo = true; if (sonando === a) { sonando = null; acabar = null; } res(ok); };
    sonando = a; acabar = fin;
    a.onended = () => fin(true);
    a.onerror = () => fin(false);
    a.play().catch(() => fin(false));
  });
}
// Escucha una vez: con Whisper guarda también el audio. soloGrabar = sin reconocedor (solo el audio).
// Devuelve { l: el oyente, r: la promesa con lo que oyó }; si otro lo corta, l.cortado queda en true.
function escuchar({ onInterim, soloGrabar = false } = {}) {
  cortar(); callar(); stopSpeaking();
  const lang = store.get().settings.targetLang || 'en-US';
  const conAudio = soloGrabar || whisperOn();
  const l = conAudio ? new WhisperListener() : new Listener();
  oyente = l;
  const r = l.start(conAudio
    ? { lang, keepAudio: true, transcribeAudio: !soloGrabar, firstWordMs: WAIT_FIRST_WORD_MS, pauseMs: sendPauseMs(), onInterim }
    : { lang, onInterim });
  r.then(() => { if (oyente === l) oyente = null; }, () => { if (oyente === l) oyente = null; });
  return { l, r };
}
const SIN_MIC = 'Este navegador no reconoce voz. Active Whisper (clave de Groq en Ajustes) o use Chrome.';
const avisoSinMic = () => h('p.muted.pron-aviso', {}, `🎤 ${SIN_MIC}`);

// ---------------- 1. el lector: lee, puntúa y se oye ----------------
// Una frase con sus palabras pintadas. onNota(resultado) se llama cada vez que la lee.
export function lector(frase, { es = '', onNota = null, soloGrabar = false, guardarNota = true } = {}) {
  const palabras = frase.split(/\s+/).filter(Boolean);
  const spans = palabras.map(w => h('button.pron-word', { onclick: () => decir(w.replace(/[^A-Za-z'’-]/g, ''), 0.7) }, w));
  const linea = h('p.pron-line.pron-big', {}, spans.flatMap((s, i) => (i ? [' ', s] : [s])));
  const oido = h('p.muted.pron-oido', {}, '');
  const nota = h('div', {});
  const yo = h('div.row.pron-yo', {});
  const solo = h('div.pron-solo', {});       // para practicar una palabra suelta
  const variasPalabras = tokens(frase).length > 1;
  let audio = null, mio = null, intentos = 0, mejor = 0;
  const pintar = r => {
    let k = 0;
    palabras.forEach((w, i) => {
      const n = tokens(w).length;
      const est = r.palabras.slice(k, k + n).map(x => x.estado);
      k += n;
      spans[i].classList.remove('ok', 'close', 'miss');
      if (n) spans[i].classList.add(est.includes('miss') ? 'miss' : est.includes('close') ? 'close' : 'ok');
    });
  };
  const mostrarNota = r => {
    const et = P.etiqueta(r.nota);
    const malas = r.palabras.filter(x => x.estado !== 'ok');
    const vistos = new Set();
    fill(nota,
      h('div.pron-nota', { class: et.cls }, h('b', {}, `${r.nota} %`), h('span', {}, et.texto)),
      intentos > 1 ? h('small.muted', {}, `Intento ${intentos} · su mejor nota con esta frase: ${mejor} %`) : null,
      malas.length ? h('ul.pron-fallos', {}, malas.map(x => {
        const s = x.sonido && P.sonidoById(x.sonido);
        const nuevo = s && !vistos.has(s.id); if (s) vistos.add(s.id);
        return h('li', {},
          h('button.tiny', { onclick: () => decir(x.w, 0.7) }, `🔊 ${x.w}`),
          x.omitida || !x.oyo ? h('span.muted', {}, ' no se oyó (¿la saltó?)') : x.oyo !== x.w ? h('span.muted', {}, ` sonó «${x.oyo}»`) : null,
          x.fono ? h('span.muted', {}, x.fono.oido === 'SIL' ? ` no se oyó la /${F.ipa(x.fono.f)}/` : ` se oyó /${F.ipa(x.fono.oido)}/ en vez de /${F.ipa(x.fono.f)}/`) : null,
          x.fonos ? h('span.pron-fonos', { 'aria-label': 'sus sonidos' }, '/', x.fonos.map(p => h('span', { class: p.ok ? 'ok' : 'miss' }, F.ipa(p.f))), '/') : null,
          s ? h('span.pron-sonido', {}, s.label) : null,
          variasPalabras ? h('button.tiny', { onclick: () => fill(solo, h('small.muted', {}, `Practique «${x.w}» sola:`), lector(x.w, { guardarNota })) }, '🎯 Practicarla') : null,
          nuevo ? h('small.muted.pron-consejo', {}, s.consejo) : null);
      })) : h('p.good', {}, '✓ Se entendieron todas las palabras.'),
      solo);
  };
  const botonesYo = () => fill(yo, audio ? [
    h('button.small', { onclick: () => tocar(audio) }, '▶ Yo'),
    h('button.small', { onclick: () => decir(frase, 0.9) }, '🔊 Nativa'),
    h('button.small', { onclick: async () => { if (await tocar(audio)) speak(frase, { rate: 0.9 }); } }, '🔁 Yo y luego nativa'),
  ] : null);
  const mic = h('button.primary.wide', { onclick: async () => {
    if (mio?.active) { mio.stop(); return; }
    setText(mic, '⏹ Listo'); mic.classList.add('recording');
    setText(oido, soloGrabar ? 'Grabando… lea la frase y toque «Listo».' : 'Escuchando…');
    try {
      const { l, r: espera } = escuchar({ soloGrabar, onInterim: t => { if (!mio?.cortado) setText(oido, t || 'Escuchando…'); } });
      mio = l;
      const r = await espera;
      if (!mic.isConnected) return;
      if (l.cortado) { setText(oido, ''); return; }   // otro micrófono de la pantalla tomó el turno
      if (r.audio) { audio = r.audio; botonesYo(); }
      if (soloGrabar) { setText(oido, r.audio ? 'Listo: oiga su versión y después la nativa.' : 'No se grabó nada.'); return; }
      if (!r.text) { setText(oido, r.error || 'No se oyó nada. Intente otra vez, un poco más fuerte.'); return; }
      setText(oido, `Se entendió: «${r.text}»`);
      let res = P.calificar(frase, r.text);
      intentos++;
      if (r.audio && conFonemas()) {   // primero la nota por texto; el análisis de sonidos tarda unos segundos
        pintar(res); mostrarNota(res);
        setText(mic, '🔍 Analizando sonidos…'); mic.disabled = true;
        try { res = P.combinar(res, await F.analizarGrabacion(r.audio, tokens(frase))); }
        catch (e) { setText(oido, `Se entendió: «${r.text}» (los sonidos no se pudieron analizar: ${e.message})`); }
        if (!mic.isConnected) return;
      }
      mejor = Math.max(mejor, res.nota);
      pintar(res); mostrarNota(res);
      buzz(res.nota >= 75 ? 'good' : 'bad');
      if (guardarNota) guardar(p => P.registrar(p, res));
      onNota?.(res);
    } catch (e) { if (mic.isConnected) setText(oido, e.message); }
    finally { if (mic.isConnected) { mic.disabled = false; setText(mic, soloGrabar ? '🎤 Grabarme' : '🎤 Leer en voz alta'); mic.classList.remove('recording'); } }
  } }, soloGrabar ? '🎤 Grabarme' : '🎤 Leer en voz alta');
  const sinMic = !soloGrabar && !puedeOir();
  if (!soloGrabar && conFonemas() && whisperOn()) F.cargarFonemas();   // se va cargando mientras lee la frase
  return h('div.card.pron-lector', {},
    linea, es ? h('small.muted', {}, es) : null,
    h('div.row', {},
      h('button.tiny', { onclick: () => decir(frase, 0.9) }, '🔊 Oír'),
      h('button.tiny', { onclick: () => decir(frase, 0.6) }, '🐢 Despacio')),
    sinMic ? h('p.muted', {}, SIN_MIC) : mic,
    oido, nota, yo);
}

// ---------------- rondas de frases (prueba, plan, situaciones, charla) ----------------
// items: [{ en, es, ellos? }]. alTerminar(resultados) se llama al final; resultados[i] es null si la saltó.
function rondaFrases({ titulo, items, back, alTerminar, guardarNota = true }) {
  soltar();
  const resultados = items.map(() => null);
  let i = 0;
  const cuerpo = h('div', {});
  const avance = h('small.muted', {}, '');
  const salir = () => { soltar(); back(); };
  const mostrar = () => {
    soltar();
    if (i >= items.length) { alTerminar(resultados); return; }
    const it = items[i];
    setText(avance, `${i + 1} de ${items.length}`);
    const sig = h('button.primary', { onclick: () => { i++; mostrar(); } }, i + 1 < items.length ? 'Siguiente' : 'Ver la nota');
    sig.hidden = true;
    const l = lector(it.en, { es: it.es, guardarNota, onNota: r => { resultados[i] = r; sig.hidden = false; } });
    fill(cuerpo,
      it.ellos ? h('div.card.pron-ellos', {}, h('small.muted', {}, 'Le dicen:'), h('p', {}, h('b', {}, it.ellos)),
        h('button.tiny', { onclick: () => decir(it.ellos, 0.95) }, '🔊 Otra vez')) : null,
      it.ellos ? h('small.muted', {}, 'Usted responde:') : null,
      l, sig,
      h('button.link', { onclick: () => { i++; mostrar(); } }, 'Saltar'));
    if (it.ellos) decir(it.ellos, 0.95);
  };
  mount(h('div.screen.practica.pron', {}, topbar(titulo, salir), avance, cuerpo));
  mostrar();
}

// La pantalla final de una ronda: nota, sonidos flojos con su consejo y qué hacer ahora.
// repetir = otra ronda solo con las frases que fallaron (null si no hubo).
function finalRonda({ titulo, res, back, otraVez, extra = null, repetir = null }) {
  soltar();
  const et = P.etiqueta(res.pct);
  const nada = res.leidas === 0;
  mount(h('div.screen.practica.pron', {},
    topbar(titulo, back),
    nada ? h('div.card', {}, h('b', {}, 'No leyó ninguna frase'),
      h('p.muted', {}, 'Las saltó todas, así que esta vez no hay nota ni se guardó nada. Cuando quiera, vuelva a intentarlo: no hay reloj.'))
      : h('div.card.ok-card', {}, h('div.pron-nota.grande', { class: et.cls }, h('b', {}, `${res.pct} %`), h('span', {}, et.texto)),
        res.leidas < res.total ? h('small.muted', {}, `Leyó ${res.leidas} de ${res.total} frases; la nota es de esas.`) : null),
    res.flojos.length ? h('div.card', {}, h('b', {}, '🎯 Los sonidos que más le fallaron'),
      res.flojos.map(id => { const s = P.sonidoById(id); return h('div.pron-flojo', {}, h('b', {}, s.label), h('small.muted', {}, s.consejo)); })) : null,
    extra,
    h('div.row', {},
      repetir ? h('button', { onclick: repetir }, '🎯 Repetir las que fallaron') : null,
      otraVez ? h('button', { onclick: otraVez }, '🔁 Otra vez') : null,
      h('button.primary', { onclick: back }, 'Listo'))));
}
// Una ronda solo con las frases que quedaron por debajo de «se le entiende»; se encadena hasta que salgan todas.
function repasoDe(titulo, items, rs, back) {
  const malas = P.frasesConFallos(items, rs);
  if (!malas.length) return null;
  return () => rondaFrases({ titulo, items: malas, back,
    alTerminar: r2 => finalRonda({ titulo, res: P.resultadoPrueba(r2), back, repetir: repasoDe(titulo, malas, r2, back) }) });
}

// Barras por semana (de la más vieja a la de esta semana).
function barras(lista, vacio = 'Todavía no hay datos: lea unas frases y aquí verá su avance semana a semana.') {
  if (!lista.some(x => x.pct != null)) return h('small.muted', {}, vacio);
  return h('div.pron-barras', {}, lista.map(x => h('div.pron-barra', { title: `Semana del ${fecha(x.semana)}` },
    h('span.pron-barra-val', {}, x.pct == null ? '' : `${x.pct}`),
    h('span.pron-barra-col', { style: `height:${x.pct == null ? 2 : Math.max(4, x.pct)}%`, class: x.pct == null ? 'nada' : x.pct >= 75 ? 'good' : x.pct >= 50 ? 'warn' : 'bad' }),
    h('small.muted', {}, fecha(x.semana).replace(/\.$/, '')))));
}

// =====================================================================================
// El centro del módulo
// =====================================================================================
export function pronunciacionScreen({ home, parte = '' }) {
  soltar();
  const self = () => pronunciacionScreen({ home });
  const ir = { leer: leerScreen, prueba: pruebaScreen, acento: acentoScreen, entonacion: entonacionScreen,
    escucharse: escucharseScreen, plan: planScreen, diccionario: diccionarioScreen, situaciones: situacionesScreen, sonidos: sonidosScreen };
  if (parte === 'pares') { paresScreen({ home: self }); return; }
  if (ir[parte]) { ir[parte](self); return; }
  const p = pron();
  const ult = p.pruebas[p.pruebas.length - 1];
  const debiles = P.flojos(p, pares()).slice(0, 3);
  const plan = P.planDelDia(p, pares(), hoy());
  const hechos = P.hechosHoy(p, hoy());
  const listo = plan.pasos.every(x => hechos.includes(x.id));
  const tasas = P.resumen(p, pares());
  const conTasa = (sub, pct) => (pct == null ? sub : `${sub} · lleva ${pct} % bien`);
  const fila = (icon, nombre, sub, onclick) => h('button.pack', { onclick },
    h('span.pack-icon', {}, icon), h('span.pack-body', {}, h('span.pack-name', {}, nombre), h('small.muted', {}, sub)), h('small.muted', {}, '›'));
  mount(h('div.screen.practica.pron', {},
    topbar('🗣 Pronunciación', () => { soltar(); F.soltarFonemas(); home(); }),
    h('div.card.pron-resumen', {},
      ult ? h('div.pron-nota', { class: P.etiqueta(ult.pct).cls }, h('b', {}, `${ult.pct} %`), h('span', {}, `Su última prueba: ${P.etiqueta(ult.pct).texto}`))
        : h('p', {}, 'Lea en voz alta y Charla le dice qué palabras se entendieron (verde), cuáles a medias (ámbar) y cuáles no (rojo), y qué sonido falló.'),
      debiles.length ? h('p.muted', {}, `Le cuestan: ${debiles.map(id => P.sonidoById(id).label).join(' · ')}`) : null,
      h('b.pron-sub', {}, '📈 Cómo se le entiende, semana a semana'),
      barras(P.evolucion(p, 8))),
    h('button.pack.pron-plan', { onclick: () => planScreen(self) },
      h('span.pack-icon', {}, listo ? '✅' : '🎯'),
      h('span.pack-body', {}, h('span.pack-name', {}, `Plan de hoy: ${P.sonidoById(plan.sonido).label}`),
        h('small.muted', {}, listo ? 'Hecho por hoy. Puede repetirlo si quiere.' : `${hechos.filter(x => plan.pasos.some(s => s.id === x)).length} de ${plan.pasos.length} pasos · ${plan.porFallos ? 'es el sonido que más le falla' : 'uno distinto cada día hasta conocer sus fallos'}`)),
      h('small.muted', {}, '›')),
    fonemasTarjeta(),
    h('div.packs', {},
      fila('🎤', 'Leer y puntuar', 'Cada palabra en color y el sonido que falló', () => leerScreen(self)),
      fila('👂', 'Pares mínimos', 'ship / sheep, very / berry: oír, elegir y decir', () => paresScreen({ home: self })),
      fila('📊', 'Prueba de pronunciación', '10 frases: su porcentaje y su avance por semana', () => pruebaScreen(self)),
      fila('🎯', 'Acento de la palabra', conTasa('PHOtograph o phoTOgraphy: toque la sílaba fuerte', tasas.acento), () => acentoScreen(self)),
      fila('↗', 'Entonación', conTasa('¿La frase sube o baja al final?', tasas.entona), () => entonacionScreen(self)),
      fila('🔁', 'Escucharse', 'Grábese y oiga su voz y enseguida la nativa', () => escucharseScreen(self)),
      fila('📖', 'Diccionario de pronunciación', 'Escriba o diga cualquier palabra y le da su nota', () => diccionarioScreen(self)),
      fila('💼', 'Situaciones reales', 'Entrevista, viaje, médico… con nota al final', () => situacionesScreen(self)),
      fila('🔤', 'Sus sonidos', 'Cómo va en cada sonido difícil y cómo se hace', () => sonidosScreen(self)))));
}

// v101: activar o apagar el análisis de sonidos (opcional: la primera vez descarga ~140 MB).
function fonemasTarjeta() {
  const nombre = h('span.pack-name', {}, ''), sub = h('small.muted', {}, '');
  const pintarla = () => {
    const on = !!store.get().settings.fonemas, e = F.fonemasEstado();
    setText(nombre, on && e.state !== 'error' ? 'Análisis de sonidos: activo' : 'Análisis de sonidos (como ELSA)');
    setText(sub, e.state === 'unsupported' ? 'Este navegador no puede correrlo.'
      : e.state === 'loading' ? `Preparando el modelo… ${e.pct} % (no cierre la app)`
      : e.state === 'error' ? `No se pudo: ${e.error}. Toque para intentarlo otra vez.`
      : !on ? 'Escucha cada sonido, no solo la palabra: le dice cuál falló (/s/ en vez de /θ/). Descarga única de unos 140 MB, mejor con wifi.'
      : !whisperOn() ? 'Necesita Whisper (clave de Groq en Ajustes) para grabar su voz.'
      : 'Cada vez que lee en voz alta aquí, le dice qué sonido falló. Toque para apagarlo.');
  };
  const tarjeta = h('button.pack.pron-fonemas', { onclick: () => {
    const e = F.fonemasEstado();
    if (e.state === 'unsupported' || e.state === 'loading') return;
    const on = !!store.get().settings.fonemas && e.state !== 'error';
    store.update(s => { s.settings.fonemas = !on; });
    if (on) F.soltarFonemas(); else F.cargarFonemas();
    pintarla();
  } }, h('span.pack-icon', {}, '🔍'), h('span.pack-body', {}, nombre, sub), h('small.muted', {}, '›'));
  const quitar = F.onFonemas(() => (tarjeta.isConnected ? pintarla() : quitar()));
  pintarla();
  return tarjeta;
}

// ---------------- 1. Leer y puntuar ----------------
const TODAS = () => [...P.PRUEBA, ...Object.values(P.FRASES_SONIDO).flat().map(en => ({ en, es: '' }))];
// La siguiente frase: no repite las últimas 15 y, la mitad de las veces, trae una de los sonidos que más le cuestan.
let vistas = [];
function otraFrase() {
  const nuevas = l => l.filter(f => !vistas.includes(f.en));
  let lista = nuevas(TODAS());
  const debiles = P.flojos(pron(), pares()).slice(0, 2);
  if (debiles.length && Math.random() < 0.5) {
    const suyas = nuevas(debiles.flatMap(id => (P.FRASES_SONIDO[id] || []).map(en => ({ en, es: '', sonido: id }))));
    if (suyas.length) lista = suyas;
  }
  if (!lista.length) { vistas = []; lista = TODAS(); }
  const f = shuffle(lista)[0];
  vistas = [...vistas, f.en].slice(-15);
  return f;
}
function leerScreen(back, frase = null) {
  soltar();
  const self = f => leerScreen(back, f);
  const f = frase || otraFrase();
  const propia = h('input.pron-input', { type: 'text', placeholder: 'O escriba su propia frase en inglés', autocapitalize: 'sentences', autocomplete: 'off', spellcheck: 'false' });
  mount(h('div.screen.practica.pron', {},
    topbar('🎤 Leer y puntuar', () => { soltar(); back(); }),
    h('small.muted', {}, 'Lea la frase con calma. Toque cualquier palabra para oírla sola.'),
    f.sonido ? h('small.muted', {}, `Esta frase trabaja ${P.sonidoById(f.sonido).label}, que le está costando.`) : null,
    lector(f.en, { es: f.es }),
    h('div.row', {}, h('button', { onclick: () => self(null) }, 'Otra frase')),
    h('div.card', {}, propia, h('button.small', { onclick: () => {
      const t = propia.value.trim();
      if (tokens(t).length < 1) { toast('Escriba una frase en inglés'); return; }
      self({ en: t, es: '' });
    } }, 'Usar esta frase'))));
}

// ---------------- 3. La prueba ----------------
function pruebaScreen(back) {
  soltar();
  const p = pron();
  mount(h('div.screen.practica.pron', {},
    topbar('📊 Prueba de pronunciación', back),
    h('div.card', {},
      h('p', {}, `Son ${P.PRUEBA.length} frases que juntan todos los sonidos que más cuestan. Al final le da un porcentaje de cuánto se le entiende y los sonidos que debe trabajar.`),
      h('p.muted', {}, 'Hágala una vez por semana: así ve su avance. Lea a su ritmo; no hay reloj.')),
    h('div.card', {}, h('b', {}, '📈 Su mejor prueba de cada semana'), barras(P.pruebasPorSemana(p, 8), 'Todavía no ha hecho la prueba.')),
    p.pruebas.length ? h('small.muted', {}, `Pruebas hechas: ${p.pruebas.length}`) : null,
    puedeOir() ? null : avisoSinMic(),
    h('button.primary.wide', { disabled: puedeOir() ? null : true, onclick: () => rondaFrases({
      titulo: '📊 Prueba', items: P.PRUEBA, back: () => pruebaScreen(back),
      alTerminar: rs => {
        const res = P.resultadoPrueba(rs);
        const hecha = rs.some(Boolean);
        if (hecha) guardar(x => P.guardarPrueba(x, res));
        const cmp = hecha ? P.comparaPrueba(pron()) : null;
        finalRonda({ titulo: '📊 Su resultado', res, back: () => pruebaScreen(back), otraVez: () => pruebaScreen(back),
          repetir: repasoDe('🎯 Repaso de la prueba', P.PRUEBA, rs, () => pruebaScreen(back)),
          extra: h('div.card', {},
            cmp?.delta != null ? h('p', {}, cmp.delta > 0 ? `📈 Subió ${cmp.delta} puntos desde su prueba anterior (${cmp.antes} %).`
              : cmp.delta < 0 ? `Bajó ${-cmp.delta} puntos desde su prueba anterior (${cmp.antes} %). Es normal que varíe de un día a otro: mire la tendencia de las semanas.`
                : `Igual que su prueba anterior (${cmp.antes} %).`) : null,
            h('b', {}, '📈 Semana a semana'), barras(P.pruebasPorSemana(pron(), 8)),
            h('button.small', { onclick: () => planScreen(back) }, '🎯 Ir al plan de hoy')) });
      } }) }, 'Empezar la prueba')));
}

// ---------------- 4a. Acento de la palabra ----------------
function acentoScreen(back, lista = null, alTerminar = null) {
  soltar();
  const ronda = (lista || shuffle(P.ACENTO).slice(0, 8)).map(x => (typeof x === 'string' ? P.ACENTO.find(a => a[0] === x) : x)).filter(Boolean).map(P.partir);
  let i = 0, bien = 0;
  const cuerpo = h('div', {});
  const avance = h('small.muted', {}, '');
  const mostrar = () => {
    soltar();
    if (i >= ronda.length) {
      if (alTerminar) { alTerminar(bien, ronda.length); return; }
      mount(h('div.screen.practica.pron', {}, topbar('🎯 Acento', back),
        h('div.card.ok-card', {}, h('h3', {}, `${bien} de ${ronda.length} bien`),
          h('p.muted', {}, bien === ronda.length ? '¡Perfecto! Ya pone la fuerza donde va.' : 'El acento cambia mucho cómo le entienden: repita las que fallaron.')),
        h('div.row', {}, h('button', { onclick: () => acentoScreen(back) }, '🔁 Otras 8'), h('button.primary', { onclick: back }, 'Listo'))));
      return;
    }
    const x = ronda[i];
    setText(avance, `${i + 1} de ${ronda.length}`);
    const resp = h('div', {});
    let hecho = false;
    const sil = x.silabas.map((s, k) => h('button.pron-silaba', { onclick: () => {
      if (hecho) return;
      hecho = true;
      const ok = k === x.fuerte;
      if (ok) bien++;
      buzz(ok ? 'good' : 'bad');
      guardar(p => P.registrarAcento(p, ok));
      sil.forEach((b, j) => b.classList.add(j === x.fuerte ? 'fuerte' : 'floja'));
      if (!ok) sil[k].classList.add('mal');
      decir(x.palabra, 0.75);
      fill(resp,
        h('p', {}, ok ? '✓ Bien.' : 'No: la fuerza va en otra sílaba.', ' Se dice ', h('b', {}, x.escrito)),
        h('div.row', {}, h('button.tiny', { onclick: () => decir(x.palabra, 0.75) }, '🔊 Otra vez')),
        lector(x.palabra, { es: x.es }),
        h('button.primary', { onclick: () => { i++; mostrar(); } }, i + 1 < ronda.length ? 'Siguiente' : 'Ver el resultado'));
    } }, s));
    fill(cuerpo,
      h('div.card', {}, h('p.muted', {}, `${x.es}. ¿Qué sílaba suena más fuerte?`), h('div.pron-silabas', {}, sil),
        h('small.muted', {}, 'Si no está seguro, toque 🔊 y escuche dónde «pega» la voz.'),
        h('div.row', {}, h('button.tiny', { onclick: () => decir(x.palabra, 0.7) }, '🔊 Oírla'))),
      resp);
  };
  mount(h('div.screen.practica.pron', {}, topbar('🎯 Acento de la palabra', () => { soltar(); back(); }),
    h('small.muted', {}, 'En inglés una sílaba de cada palabra va con más fuerza; si la pone en otra, no le entienden aunque lo demás esté bien.'),
    avance, cuerpo));
  mostrar();
}

// ---------------- 4b. Entonación ----------------
function entonacionScreen(back) {
  soltar();
  const ronda = shuffle(P.ENTONACION).slice(0, 6);
  let i = 0, bien = 0;
  const cuerpo = h('div', {});
  const avance = h('small.muted', {}, '');
  const mostrar = () => {
    soltar();
    if (i >= ronda.length) {
      mount(h('div.screen.practica.pron', {}, topbar('↗ Entonación', back),
        h('div.card.ok-card', {}, h('h3', {}, `${bien} de ${ronda.length} bien`),
          h('p.muted', {}, 'La regla corta: si se contesta con sí o no, sube ↗. Si pregunta con what, where, why… o afirma, baja ↘.')),
        h('div.row', {}, h('button', { onclick: () => entonacionScreen(back) }, '🔁 Otra ronda'), h('button.primary', { onclick: back }, 'Listo'))));
      return;
    }
    const x = ronda[i];
    setText(avance, `${i + 1} de ${ronda.length}`);
    const resp = h('div', {});
    let hecho = false;
    const elegir = sube => {
      if (hecho) return;
      hecho = true;
      const ok = sube === x.sube;
      if (ok) bien++;
      buzz(ok ? 'good' : 'bad');
      guardar(p => P.registrarEntonacion(p, ok));
      fill(resp,
        h('p', {}, ok ? '✓ Bien. ' : 'No. ', P.porQueEntona(x)),
        h('small.muted', {}, 'Ahora dígala usted con esa melodía:'),
        lector(x.en),
        h('button.primary', { onclick: () => { i++; mostrar(); } }, i + 1 < ronda.length ? 'Siguiente' : 'Ver el resultado'));
    };
    fill(cuerpo,
      h('div.card', {}, h('p.pron-big', {}, h('b', {}, x.en)),
        h('div.row', {}, h('button.tiny', { onclick: () => decir(x.en, 0.85) }, '🔊 Oírla')),
        h('p.muted', {}, 'Al final, ¿la voz sube o baja?'),
        h('div.row', {}, h('button', { onclick: () => elegir(true) }, '↗ Sube'), h('button', { onclick: () => elegir(false) }, '↘ Baja'))),
      resp);
  };
  mount(h('div.screen.practica.pron', {}, topbar('↗ Entonación', () => { soltar(); back(); }), avance, cuerpo));
  mostrar();
}

// ---------------- 5. Escucharse ----------------
function escucharseScreen(back) {
  soltar();
  const f = otraFrase();
  const conTexto = whisperOn();
  mount(h('div.screen.practica.pron', {},
    topbar('🔁 Escucharse', () => { soltar(); back(); }),
    h('div.card', {}, h('p', {}, 'Grábese leyendo la frase. Después oiga su versión y enseguida la nativa, una detrás de otra: así el oído nota la diferencia.'),
      conTexto ? null : h('small.muted', {}, 'Con Whisper (clave de Groq en Ajustes) además le dice qué palabras se entendieron.')),
    (conTexto || canRecord) ? lector(f.en, { es: f.es, soloGrabar: !conTexto })
      : h('p.muted', {}, 'Este navegador no puede grabar audio.'),
    h('div.row', {}, h('button', { onclick: () => escucharseScreen(back) }, 'Otra frase'))));
}

// ---------------- 6. Plan del día ----------------
function planScreen(back) {
  soltar();
  const self = () => planScreen(back);
  const p = pron();
  const plan = P.planDelDia(p, pares(), hoy());
  const hechos = P.hechosHoy(p, hoy());
  const s = P.sonidoById(plan.sonido);
  const marcar = id => guardar(x => P.marcarPaso(x, id, hoy()));
  const abrir = paso => {
    if (paso.id === 'pares') { marcar('pares'); paresScreen({ home: self, group: paso.grupo }); return; }
    if (paso.id === 'frases') {
      rondaFrases({ titulo: `🎤 ${s.label}`, items: paso.frases.map(en => ({ en, es: '' })), back: self,
        alTerminar: rs => {
          if (rs.some(Boolean)) marcar('frases');
          finalRonda({ titulo: `🎤 ${s.label}`, res: P.resultadoPrueba(rs), back: self,
            repetir: repasoDe(`🎤 ${s.label}`, paso.frases.map(en => ({ en, es: '' })), rs, self) });
        } });
      return;
    }
    acentoScreen(self, paso.palabras, () => { marcar('acento'); toast('Paso hecho'); self(); });
  };
  const todos = plan.pasos.every(x => hechos.includes(x.id));
  mount(h('div.screen.practica.pron', {},
    topbar('🎯 Plan de hoy', back),
    h('div.card', {}, h('b', {}, s.label),
      h('p.muted', {}, plan.porFallos ? 'Es el sonido que más le está fallando.' : 'Hoy toca este sonido. Cuando Charla conozca sus fallos, el plan irá a lo que más le cuesta.'),
      h('p', {}, s.consejo)),
    h('div.packs', {}, plan.pasos.map(paso => h('button.pack', { onclick: () => abrir(paso) },
      h('span.pack-icon', {}, hechos.includes(paso.id) ? '✅' : paso.icon),
      h('span.pack-body', {}, h('span.pack-name', {}, paso.titulo),
        h('small.muted', {}, paso.id === 'pares' ? (pairGroupById(paso.grupo)?.example || '') : paso.id === 'frases' ? paso.frases[0] : paso.palabras.join(' · '))),
      h('small.muted', {}, '›')))),
    todos ? h('div.card.ok-card', {}, h('b', {}, '✅ Plan de hoy hecho'), h('p.muted', {}, 'Mañana le toca otro. Si quiere más, haga la prueba o lea frases sueltas.')) : null));
}

// ---------------- 7. Diccionario ----------------
let MIL = null;
async function significado(w) {
  try { MIL = MIL || (await import('./milwords.js')).MIL_WORDS; } catch { return ''; }
  const x = MIL.find(r => r[1].toLowerCase() === w);
  return x ? String(x[2]).replace(/\.;/g, ';').replace(/\.$/, '') : '';
}
function diccionarioScreen(back, palabra = '') {
  soltar();
  const self = w => diccionarioScreen(back, w);
  const input = h('input.pron-input', { type: 'text', value: palabra, placeholder: 'Escriba una palabra en inglés', autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false',
    onkeydown: e => { if (e.key === 'Enter') buscar(); } });
  const buscar = () => { const w = tokens(input.value)[0]; if (!w) { toast('Escriba una palabra en inglés'); return; } self(w); };
  let mio = null;
  const dictar = h('button', { disabled: puedeOir() ? null : true, onclick: async () => {
    if (mio?.active) { mio.stop(); return; }
    setText(dictar, '⏹ Listo');
    try {
      const { l, r: espera } = escuchar({}); mio = l;
      const r = await espera;
      if (l.cortado || !dictar.isConnected) return;
      const w = tokens(r.text || '')[0]; if (w) self(w); else toast('No se oyó la palabra');
    } catch (e) { if (dictar.isConnected) toast(e.message); } finally { if (dictar.isConnected) setText(dictar, '🎤 Decirla'); }
  } }, '🎤 Decirla');
  const ficha = h('div', {});
  if (palabra) {
    const sons = P.sonidosDe(palabra).map(P.sonidoById);
    const ac = P.acentoDe(palabra);
    const sig = h('small.muted', {}, '');
    significado(palabra).then(t => setText(sig, t));
    const frase = Object.values(P.FRASES_SONIDO).flat().find(f => tokens(f).includes(palabra));
    fill(ficha,
      h('div.card', {},
        h('h2', {}, palabra), sig,
        h('div.row', {}, h('button.tiny', { onclick: () => decir(palabra, 0.85) }, '🔊 Oír'), h('button.tiny', { onclick: () => decir(palabra, 0.55) }, '🐢 Despacio')),
        ac ? h('p', {}, '🎯 Acento: ', h('b', {}, ac.escrito)) : null,
        sons.length ? h('div', {}, h('b', {}, 'Los sonidos a cuidar'), sons.map(s => h('div.pron-flojo', {}, h('b', {}, s.label), h('small.muted', {}, s.consejo))))
          : h('p.muted', {}, 'No tiene ninguno de los sonidos que más cuestan: dígala tranquilo.')),
      lector(palabra),
      frase ? h('div', {}, h('small.muted', {}, 'Y en una frase:'), lector(frase)) : null);
  }
  mount(h('div.screen.practica.pron', {},
    topbar('📖 Diccionario', () => { soltar(); back(); }),
    h('div.card', {}, input, h('div.row', {}, h('button.primary', { onclick: buscar }, 'Buscar'), dictar)),
    ficha));
}

// ---------------- 8. Situaciones reales ----------------
function situacionesScreen(back) {
  soltar();
  const self = () => situacionesScreen(back);
  mount(h('div.screen.practica.pron', {},
    topbar('💼 Situaciones reales', back),
    h('small.muted', {}, 'La otra persona dice su parte en voz alta y usted lee la suya. Al final, su nota de pronunciación.'),
    puedeOir() ? null : avisoSinMic(),
    h('div.packs', {}, P.SITUACIONES.map(s => h('button.pack', { disabled: puedeOir() ? null : true, onclick: () => rondaFrases({
      titulo: `${s.icon} ${s.titulo}`, items: s.lineas, back: self,
      alTerminar: rs => {
        const res = P.notaDeCharla(rs);
        if (rs.some(Boolean)) guardar(x => P.guardarCharla(x, res.pct));
        finalRonda({ titulo: `${s.icon} ${s.titulo}`, res, back: self, otraVez: () => self(), repetir: repasoDe(`${s.icon} ${s.titulo}`, s.lineas, rs, self) });
      } }) },
      h('span.pack-icon', {}, s.icon), h('span.pack-body', {}, h('span.pack-name', {}, s.titulo), h('small.muted', {}, `${s.lineas.length} frases`)), h('small.muted', {}, '›'))))));
}

// ---------------- Sus sonidos ----------------
function sonidosScreen(back) {
  soltar();
  const self = () => sonidosScreen(back);
  const p = pron(), pp = pares();
  const debiles = P.flojos(p, pp, 1);
  const t = P.resumen(p, pp);
  const respuestas = n => `(${n} ${n === 1 ? 'respuesta' : 'respuestas'})`;
  // Primero los flojos; después, del que menos acierta al que más; al final, los que aún no ha practicado.
  const acierto = s => { const [b, n] = p.sonidos[s.id] || [0, 0]; return n ? b / n : 2; };
  const orden = s => debiles.indexOf(s.id) + 1 || 99;
  mount(h('div.screen.practica.pron', {},
    topbar('🔤 Sus sonidos', back),
    t.acento != null || t.entona != null ? h('div.card', {},
      t.acento != null ? h('div', {}, '🎯 Acento de la palabra: ', h('b', {}, `${t.acento} % bien`), h('small.muted', {}, ` ${respuestas(p.acento[1])}`)) : null,
      t.entona != null ? h('div', {}, '↗ Entonación: ', h('b', {}, `${t.entona} % bien`), h('small.muted', {}, ` ${respuestas(p.entona[1])}`)) : null) : null,
    h('small.muted', {}, 'Los que más le cuestan van primero. Toque uno para practicarlo.'),
    h('div.packs', {}, [...P.SONIDOS].sort((a, b) => orden(a) - orden(b) || acierto(a) - acierto(b)).map(s => {
      const [b, n] = p.sonidos[s.id] || [0, 0];
      return h('button.pack', { onclick: () => rondaFrases({ titulo: `🎤 ${s.label}`, items: P.FRASES_SONIDO[s.id].map(en => ({ en, es: '' })), back: self,
        alTerminar: rs => finalRonda({ titulo: `🎤 ${s.label}`, res: P.resultadoPrueba(rs), back: self,
          repetir: repasoDe(`🎤 ${s.label}`, P.FRASES_SONIDO[s.id].map(en => ({ en, es: '' })), rs, self),
          extra: s.grupo ? h('button.small', { onclick: () => paresScreen({ home: self, group: s.grupo }) }, '👂 Pares mínimos de este sonido') : null }) }) },
        h('span.pack-icon', {}, '🔤'),
        h('span.pack-body', {}, h('span.pack-name', {}, s.label), h('small.muted', {}, s.consejo)),
        h('small.muted', {}, n ? `${Math.round((b / n) * 100)} %` : '›'));
    }))));
}

// ---------------- La nota de pronunciación al final de una charla ----------------
// Tarjeta para el resumen: lee 3 de sus propias frases de la charla y le da la nota.
export function notaDeCharlaCard(session, volver) {
  const frases = P.frasesDeCharla(session?.turns || []);
  if (!frases.length || !puedeOir()) return null;
  return h('div.card.pron-charla', {},
    h('b', {}, '🗣 Nota de pronunciación de esta charla'),
    h('p.muted', {}, `Lea en voz alta ${frases.length === 1 ? 'una frase suya' : `${frases.length} frases suyas`} de la charla (ya corregidas) y vea cuánto se le entiende.`),
    h('button.small', { onclick: () => rondaFrases({
      titulo: '🗣 Su charla', items: frases.map(en => ({ en, es: '' })), back: volver,
      alTerminar: rs => {
        const res = P.notaDeCharla(rs);
        if (rs.some(Boolean)) guardar(x => P.guardarCharla(x, res.pct));
        finalRonda({ titulo: '🗣 Su charla', res, back: volver, repetir: repasoDe('🗣 Su charla', frases.map(en => ({ en, es: '' })), rs, volver) });
      } }) }, '🎤 Leer mis frases'));
}
