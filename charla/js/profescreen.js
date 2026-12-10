// v93: el botón 🎓 del profesor (una pestaña en el borde derecho de todas las pantallas) y su ventana: usted pregunta
// por escrito o hablando, y le responde sobre el tema de la pantalla en la que está. La lógica está en profe.js.
import * as store from './store.js';
import { h, sheet, icon, toast, spinner, richText, setText } from './ui.js';
import { chatJson, hasAI, partialField } from './llm.js';
import { speak, stopSpeaking, Listener, canListen } from './speech.js';
import { tutorMessages } from './prompts.js';
import { whisperOn } from './whisper.js';
import { teacherPref, segments } from './profesor.js';
import { addVocab, findVocab } from './words.js';
import { practicePronunciation } from './pronounce.js';
import { seccionActual } from './sidenav.js';
import * as F from './profe.js';

const doc = () => globalThis.document;
const ALTO_KEY = 'charla.profe.alto', VISTO_KEY = 'charla.profe.visto';
const local = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };

// ---------------- El botón ----------------
let boton = null;

export function ponerProfe(el = doc()?.getElementById('app')?.firstElementChild) {
  if (!doc()?.body) return;
  const s = store.get();
  const si = s.onboarded && s.settings.profe !== false && !el?.classList?.contains('onboarding');
  if (!si) { boton?.remove(); boton = null; return; }
  if (boton?.isConnected) return;
  boton = h('button.profe-btn', { 'aria-label': 'Preguntarle al profesor sobre este tema', title: 'Pregúntele al profesor' }, icon('cap'), h('small', {}, 'Profe'));
  colocar(F.acotar(local(ALTO_KEY) ?? F.ALTO.normal));
  mover(boton);
  doc().body.append(boton);
  if (!local(VISTO_KEY)) {
    const globo = h('span.profe-globo', {}, '¿Dudas? Pregúnteme');
    boton.append(globo);
    setTimeout(() => globo.remove(), 14000);
  }
}
const colocar = y => boton.style.setProperty('--alto', y + '%');
// Se corre hacia arriba o hacia abajo con el dedo, por si tapa algo; un toque normal lo abre.
function mover(b) {
  let desde = null, corrido = false;
  b.addEventListener('pointerdown', e => { desde = e.clientY; corrido = false; try { b.setPointerCapture(e.pointerId); } catch {} });
  b.addEventListener('pointermove', e => {
    if (desde === null) return;
    if (!corrido && Math.abs(e.clientY - desde) < 8) return;
    corrido = true;
    const y = F.acotar(e.clientY / innerHeight * 100);
    colocar(y);
    local(ALTO_KEY, String(Math.round(y)));
  });
  for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { desde = null; });
  b.addEventListener('click', e => { if (corrido) { corrido = false; e.preventDefault(); return; } abrirProfe(); });
}

// ---------------- Dónde está y qué está viendo ----------------
function donde() {
  const pop = doc().querySelector('.desafio.abierto .desafio-panel');
  const el = pop || doc().getElementById('app')?.firstElementChild;
  const h2 = el?.querySelector?.(pop ? '.desafio-cuerpo h2' : '.topbar h2');
  return { el, modulo: F.moduloDe({ clases: [...(el?.classList || [])], title: h2?.textContent || '', seccion: seccionActual(), desafio: !!pop }) };
}
// El texto que tiene a la vista (y un poco más abajo), para que entienda «esto» o «este ejercicio». Ajustes no se manda.
function loQueVe(el) {
  if (!el || el.classList?.contains('settings')) return '';
  const partes = [];
  let antes = null;
  const paso = doc().createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = paso.nextNode(); n; n = paso.nextNode()) {
    const t = n.nodeValue.replace(/\s+/g, ' ').trim();
    const p = n.parentElement;
    if (!t || !p || p.closest('script, style, select, textarea, rt, .help-btn')) continue;
    const r = p.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < -200 || r.top > innerHeight + 500) continue;
    const bloque = p.closest('p, li, h1, h2, h3, h4, tr, label, button, .bubble, .card, small, div');
    if (bloque !== antes || !partes.length) partes.push(t); else partes[partes.length - 1] += ' ' + t;
    antes = bloque;
  }
  return partes.join('\n');
}

// ---------------- La ventana ----------------
let abierta = null;              // { key, pintar() } de la ventana que está en pantalla
const enCamino = new Map();      // key → { q, texto }: lo que el profesor está respondiendo (aunque se cierre la ventana)

export function abrirProfe() {
  const { el, modulo } = donde();
  const pantalla = loQueVe(el);
  el?._alPreguntar?.();          // en una charla: suelta el micrófono
  stopSpeaking();
  local(VISTO_KEY, '1');
  boton?.querySelector('.profe-globo')?.remove();

  const key = modulo.hilo;
  let viva = true, oido = null, turnoVoz = 0, vistas = -1;
  const lista = h('div.profe-hilo', { 'aria-live': 'polite' });
  const caja = h('textarea.text-input', { rows: '1', placeholder: 'Escriba su pregunta…', enterkeyhint: 'send', 'aria-label': 'Su pregunta' });
  caja.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(caja.value); } });
  caja.addEventListener('input', () => { caja.style.height = 'auto'; caja.style.height = Math.min(120, caja.scrollHeight + 2) + 'px'; });
  const micro = canListen || whisperOn() ? h('button.icon.profe-mic', { 'aria-label': 'Preguntar hablando', title: 'Preguntar hablando', onclick: () => dictar() }, icon('mic')) : null;
  const listo = h('button.icon.primary.profe-enviar', { 'aria-label': 'Enviar la pregunta', onclick: () => enviar(caja.value) }, icon('arrow-up'));
  const borrar = h('button.link.profe-borrar', { onclick: () => { F.borrarHilo(key); pintar(); } }, '🗑 Empezar de nuevo');
  const aviso = h('small.profe-oye.muted');

  const panel = sheet(h('div.profe', {},
    h('div.profe-cabeza', {}, h('span.profe-cara', {}, icon('cap')),
      h('div', {}, h('b', {}, 'Su profesor'), h('small.muted', {}, modulo.detalle || modulo.title)), borrar),
    lista, aviso,
    hasAI() ? h('div.profe-pide', {}, caja, micro, listo)
      : h('p.profe-sin', {}, 'Para que el profesor le responda, ponga su clave de IA en ⚙️ Ajustes (Groq es gratis).')),
  { onClose: () => { viva = false; oido?.abort(); stopSpeaking(); soltar(); if (abierta === esta) abierta = null; } });
  panel.classList.add('profe-hoja');
  panel.setAttribute('aria-label', 'Pregúntele al profesor');
  const esta = { key, pintar, leer };
  abierta = esta;
  const soltar = conTeclado(panel);
  pintar();

  // ---- Voz ----
  function callar() { turnoVoz++; stopSpeaking(); }
  async function leer(texto) {
    callar();
    const yo = turnoVoz;
    const lang = teacherPref(store.get().settings.teacherLang) === 'en' ? 'en' : 'es';
    for (const t of segments(texto, lang)) {
      if (!viva || yo !== turnoVoz) return;
      try { await speak(t.text, t.lang === 'en' ? { rate: 0.9 } : { lang: 'es' }); } catch { return; }
    }
  }
  async function dictar() {
    if (oido?.active) { oido.stop(); return; }
    callar();
    oido = new Listener();
    micro.classList.add('recording');
    setText(aviso, 'Lo escucho… toque otra vez el micrófono cuando termine.');
    let dicho = '';
    try {
      const r = await oido.start({ lang: 'es-MX', pauseMs: 2500, firstWordMs: 15000, onInterim: t => { if (t) aviso.textContent = t; } });
      dicho = (r?.text || '').trim();
    } catch (e) { if (viva) toast(e.message, 'bad'); }
    micro.classList.remove('recording');
    aviso.textContent = '';
    if (viva && dicho) enviar(dicho, true);
  }

  // ---- Pregunta y respuesta ----
  function enviar(texto, hablada = false) {
    const q = String(texto || '').replace(/\s+/g, ' ').trim();
    if (!q) { caja.focus(); return; }
    if (enCamino.has(key) && !enCamino.get(key).error) return;
    callar();
    caja.value = ''; caja.style.height = 'auto';
    caja.blur();
    preguntar(modulo, pantalla, q, hablada);
  }
  function burbuja(r, ultimo) {
    const ej = r.examples.map(e => {
      const guardado = !!findVocab(e.en);
      const estrella = h('button.tiny', { 'aria-label': 'Guardar para repasar', title: 'Guardar para repasar', disabled: guardado ? true : null, onclick: () => {
        addVocab({ text: e.en, translation: e.es, type: 'Phrase' });
        estrella.disabled = true; setText(estrella, '⭐');
      } }, guardado ? '⭐' : '☆');
      return h('li', {}, h('b', { lang: 'en' }, e.en), e.es ? h('small.muted', {}, e.es) : null,
        h('div.row', {},
          h('button.tiny', { 'aria-label': 'Escuchar', onclick: () => { callar(); speak(e.en, { rate: 0.9 }).catch(() => {}); } }, '🔊'),
          h('button.tiny', { 'aria-label': 'Practicar la pronunciación', title: 'Practicar la pronunciación', onclick: () => practicePronunciation(e.en) }, '🎤'),
          estrella));
    });
    return [
      h('div.profe-el', {},
        r.answer.split(/\n+/).filter(Boolean).map(p => h('p', { html: richText(p) })),
        ej.length ? h('ul.profe-ej', {}, ej) : null,
        r.tryIt ? h('p.profe-reto', {}, h('b', {}, '✍ Ahora usted: '), h('span', { html: richText(r.tryIt) })) : null,
        h('button.tiny', { onclick: () => leer(r.answer) }, '🔊 Oír la respuesta')),
      ultimo && hasAI() && r.followups.length ? chips(r.followups) : null,
    ];
  }
  function chips(list) { return h('div.profe-chips', {}, list.map(q => h('button.chip', { onclick: () => enviar(q) }, q))); }
  function pintar() {
    if (!viva) return;
    const turnos = F.hilo(key), va = enCamino.get(key);
    borrar.hidden = !turnos.length || !!va;
    const kids = [];
    if (!turnos.length) {
      kids.push(h('div.profe-el', {}, h('p', {}, `Pregúnteme lo que quiera de ${modulo.detalle ? `«${modulo.detalle}»` : `«${modulo.title}»`}, o de inglés en general. Puede escribir o hablar en español.`)));
      if (hasAI() && !va) kids.push(chips(F.preguntasDe(modulo)));
    }
    turnos.forEach((t, i) => kids.push(h('div.profe-usted', {}, t.q), ...burbuja(F.respuesta({ ...t.r, try: t.r.tryIt }), i === turnos.length - 1 && !va)));
    if (va) {
      kids.push(h('div.profe-usted', {}, va.q));
      if (va.error) kids.push(h('div.profe-el', {}, h('p.bad', {}, va.error), h('button.tiny', { onclick: () => { enCamino.delete(key); preguntar(modulo, pantalla, va.q); } }, '🔄 Intentar otra vez')));
      else { const p = h('p', { html: richText(va.texto) }); kids.push(va.texto ? h('div.profe-el', {}, p) : h('div.profe-el', {}, spinner('El profesor está pensando…'))); }
    }
    const donde = lista.scrollTop;
    lista.replaceChildren(...kids.flat(Infinity).filter(Boolean));
    // Una pregunta nueva queda arriba, para leer la respuesta desde el principio; mientras llega, no se mueve.
    const suyas = lista.querySelectorAll('.profe-usted');
    const ultima = suyas[suyas.length - 1];
    lista.scrollTop = suyas.length === vistas ? donde : ultima ? ultima.offsetTop - lista.offsetTop - 6 : 0;
    vistas = suyas.length;
  }
  esta.pintar = pintar;
}

// Pide la respuesta. Sigue aunque se cierre la ventana: al volver a abrirla ya está.
async function preguntar(modulo, pantalla, q, hablada = false) {
  const key = modulo.hilo;
  const s = store.get();
  const va = { q, texto: '' };
  enCamino.set(key, va);
  const avisar = () => { if (abierta?.key === key) abierta.pintar(); };
  avisar();
  let pintado = 0;
  try {
    const msgs = tutorMessages({ question: q, turnos: F.hilo(key), modulo, pantalla, rankId: s.rank, lang: teacherPref(s.settings.teacherLang), learnerName: s.name,
      learner: { interests: s.interests, ageGroup: s.ageGroup, motivation: s.motivation, gender: s.gender }, guia: F.guiaApp() });
    const r = F.respuesta(await chatJson('tutor', msgs, { temperature: 0.3, maxTokens: 900, onText: t => {
      va.texto = partialField(t, 'answer')?.text || '';
      if (Date.now() - pintado > 120) { pintado = Date.now(); avisar(); }
    } }));
    if (!r.answer) throw new Error('El profesor no alcanzó a responder. Intente otra vez.');
    enCamino.delete(key);
    F.anotar(key, q, r);
    avisar();
    if (abierta?.key !== key) toast('🎓 El profesor ya le respondió');
    else if (hablada) abierta.leer(r.answer);   // si preguntó hablando, le responde hablando
  } catch (e) {
    va.error = e.message;
    avisar();
  }
}

// Con el teclado abierto, la ventana se acomoda encima de él (y no queda tapado lo que escribe).
function conTeclado(panel) {
  const vv = globalThis.visualViewport;
  const fondo = panel.parentElement;
  if (!vv || !fondo) return () => {};
  const acomodar = () => {
    const tapa = Math.max(0, innerHeight - vv.height - vv.offsetTop);
    fondo.style.paddingBottom = tapa > 60 ? tapa + 'px' : '';
    panel.style.height = tapa > 60 ? Math.round(vv.height - 16) + 'px' : '';
  };
  vv.addEventListener('resize', acomodar);
  vv.addEventListener('scroll', acomodar);
  acomodar();
  return () => { vv.removeEventListener('resize', acomodar); vv.removeEventListener('scroll', acomodar); };
}
