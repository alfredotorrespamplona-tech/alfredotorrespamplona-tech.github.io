// v92: la ventana del desafío diario. Sale al abrir la app (✕ para cerrarla): Kiko guerrero golpea el piso con la
// lanza, da la orden y los 5 ejercicios se hacen aquí mismo, sin ir a otra pantalla y sin gastar IA.
// La secuencia está en desafio.js.
import * as store from './store.js';
import { h, icon, toast, buzz, setText } from './ui.js';
import { speak, stopSpeaking, Listener, canListen } from './speech.js';
import { wordStates, verdict } from './pronounce.js';
import { localCheck } from './drills.js';
import { tiles, sameSentence } from './grammar.js';
import { rankById } from './data.js';
import * as T from './temario.js';
import * as D from './desafio.js';
import { saveBest, colored } from './temarioscreen.js';
import { fichaAtajo } from './atajosscreen.js';
import { DIBUJO_LANZA, VOZ } from './loro.js';
import { sonar } from './sonidos.js';
import { quieto } from './vivo.js';
import { planDelDia, sonidoById } from './pronunciacion.js';

const fill = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter(k => k != null && k !== false));
const say = (t, rate = 0.9) => speak(t, { rate });
const oir = t => h('button.tiny', { 'aria-label': 'Escuchar', onclick: () => say(t) }, '🔊');

// Las órdenes de Kiko: [inglés, traducción].
export const ORDENES = {
  inicio: ['Five exercises today. Move!', '¡Cinco ejercicios hoy! ¡Andando!'], seguir: ['Back to the battle!', '¡De vuelta a la batalla!'],
  adivine: ['Take a guess. No fear!', 'Adivine. ¡Sin miedo!'], enganche: ['Show me what you remember!', '¡Muéstreme qué recuerda!'],
  atajo: ['Listen up. This is your weapon.', 'Atención: esta es su arma.'], prueba: ['Hit the target!', '¡Dele al blanco!'],
  armar: ['Build it. Now!', '¡Ármela ya!'], dictado: ['Ears open!', '¡Oídos abiertos!'], memoria: ['No looking. You can do it!', 'Sin mirar. ¡Usted puede!'],
  decir: ['Say it loud and clear!', '¡Dígalo fuerte y claro!'], sombra: ['Repeat after me!', '¡Repita conmigo!'], cambio: ['Change one piece. Attack!', 'Cambie una pieza. ¡Al ataque!'],
  fin: ['Mission complete. Well done!', 'Misión cumplida. ¡Muy bien hecho!'],
};

let abierta = null;

// Al abrir la app (o al volver a ella): espera a que la portada esté quieta y sale una vez.
let espera = 0;
export function ofrecer(opts = {}, intentos = 40) {
  clearTimeout(espera);
  espera = setTimeout(() => {
    if (abierta || !D.debeSalir() || document.hidden || !document.querySelector('#app > .dashboard, #app > .home')) return;
    if (document.querySelector('.sheet-backdrop, .tut-layer')) { if (intentos > 0) ofrecer(opts, intentos - 1); return; }
    abrirDesafio(opts);
  }, 1100);
}

export function abrirDesafio({ alCerrar, alSonido } = {}) {
  if (abierta) return;
  stopSpeaking();
  let m = null, terminada = false, orden = ORDENES.inicio;
  const listener = new Listener();
  const relojes = new Set();
  const luego = (fn, ms) => { const t = setTimeout(() => { relojes.delete(t); fn(); }, ms); relojes.add(t); };

  const kiko = h('button.kiko-guardia', { 'aria-label': 'Kiko, el guerrero: toque para oír su orden', onclick: () => hablar() });
  kiko.innerHTML = DIBUJO_LANZA + '<i class="golpe-onda"></i>';
  const globo = h('div.desafio-globo', {});
  const puntos = h('div.desafio-puntos', { 'aria-hidden': 'true' });
  const equis = h('button.icon.desafio-x', { 'aria-label': 'Cerrar el desafío', onclick: () => cerrar() }, icon('close'));
  const cielo = h('div.desafio-cielo', {}, kiko, globo, equis);
  const cuerpo = h('div.desafio-cuerpo', {});
  const panel = h('div.desafio-panel', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Desafío diario', tabindex: '-1' }, cielo, puntos, cuerpo);
  const caja = h('div.desafio', {}, panel);
  abierta = caja;
  const fuera = [...document.body.children].filter(e => e.id === 'app' || e.matches('.side-nav, nav, aside'));
  fuera.forEach(e => { e.inert = true; });
  const tecla = e => { if (e.key === 'Escape') cerrar(); };
  document.addEventListener('keydown', tecla);
  document.body.append(caja);
  document.body.classList.add('con-desafio');
  requestAnimationFrame(() => { caja.classList.add('abierto'); panel.focus({ preventScroll: true }); });

  function cerrar() {
    if (abierta !== caja) return;
    abierta = null;
    relojes.forEach(clearTimeout);
    listener.abort();
    stopSpeaking();
    if (!terminada) D.cerrar();
    document.removeEventListener('keydown', tecla);
    document.body.classList.remove('con-desafio');
    fuera.forEach(e => { e.inert = false; });
    caja.classList.remove('abierto');
    setTimeout(() => caja.remove(), 220);
    alCerrar?.();
  }

  // Golpea el piso con la lanza, como una orden.
  function golpear(veces = 1) {
    if (quieto()) return;
    cielo.classList.remove('golpea');
    void cielo.offsetWidth;
    cielo.style.setProperty('--veces', veces);
    cielo.classList.add('golpea');
    for (let k = 0; k < veces; k++) luego(() => {
      sonar('golpe');
      if (navigator.userActivation?.hasBeenActive && store.get().settings.haptics !== false) { try { navigator.vibrate?.(35); } catch {} }
    }, 360 + k * 620);
    luego(() => cielo.classList.remove('golpea'), veces * 620 + 60);
  }
  function ordenar(clave, golpes = 1) {
    orden = ORDENES[clave];
    fill(globo, h('b', { lang: 'en' }, orden[0]), h('small', {}, orden[1]));
    globo.style.animation = 'none';
    void globo.offsetWidth;
    globo.style.animation = '';
    if (golpes) golpear(golpes);
  }
  function hablar() {
    golpear(1);
    kiko.classList.add('habla');
    speak(orden[0], { rate: 0.95, character: VOZ }).catch(() => {}).finally(() => kiko.classList.remove('habla'));
  }
  const pintarPuntos = i => fill(puntos, Array.from({ length: D.PASOS }, (_, k) => h('i', { class: k < i ? 'hecho' : k === i ? 'va' : '' })));

  // ------------------------------------------------------------------ Bienvenida
  function inicio() {
    const s = store.get(), d = D.estado(s);
    m = D.mision(d.n, d.start);
    cielo.classList.remove('chico');
    pintarPuntos(d.paso);
    const racha = D.racha(d), mi = rankById(s.rank);
    fill(cuerpo,
      h('p.desafio-sobre', {}, `Desafío diario · misión ${d.n + 1} · nivel ${m.hoy.level}`),
      h('h2', {}, `${m.hoy.icon} ${m.hoy.title}`),
      h('p.muted', {}, m.antes ? `Sigue de la anterior: ${m.antes.title}.` : 'Cinco ejercicios cortos al día, en orden: los de mañana siguen de los de hoy.', racha > 1 ? h('b', {}, ` 🔥 ${racha} días seguidos.`) : null),
      h('ol.desafio-lista', {}, m.pasos.map((p, i) => h('li', { class: i < d.paso ? 'hecho' : i === d.paso ? 'va' : '' }, h('span.desafio-num', {}, i < d.paso ? '✓' : String(i + 1)), h('span', {}, `${p.icon} ${p.nombre}`)))),
      h('button.primary.wide.desafio-ya', { onclick: () => paso(d.paso) }, d.paso ? `⚡ Seguir en el ejercicio ${d.paso + 1}` : '⚡ ¡A la orden! Empezar'),
      d.paso === 0 && m.hoy.rank < s.rank ? h('button.link.wide', { onclick: () => { D.empezarEn(D.primeroDe(s.rank)); inicio(); toast(`La secuencia sigue desde el nivel ${mi.code}`, 'good'); } }, `¿Muy fácil? Seguir desde mi nivel (${mi.code})`) : null,
      botonSonido());
    ordenar(d.paso ? 'seguir' : 'inicio', 3);
  }

  // ------------------------------------------------------------------ Un ejercicio
  function paso(i) {
    const p = m.pasos[i], items = D.material(m, i);
    cielo.classList.add('chico');
    pintarPuntos(i);
    ordenar(p.tipo, 1);
    const zona = h('div.desafio-zona', {});
    fill(cuerpo, h('p.desafio-sobre', {}, `Ejercicio ${i + 1} de ${D.PASOS}`), h('h2', {}, `${p.icon} ${p.nombre}`), h('p.muted', {}, p.por), zona);
    cuerpo.scrollTop = 0;
    const listo = () => {
      stopSpeaking();
      listener.abort();
      if (i + 1 >= D.PASOS) return fin();
      D.avanzarPaso(i + 1);
      paso(i + 1);
    };
    if (!items.length && p.tipo !== 'atajo') return listo();
    ({
      adivine: () => preguntar(zona, items, { listo, repite: false }), enganche: () => preguntar(zona, items, { listo }),
      atajo: () => ensenar(zona, listo), prueba: () => preguntar(zona, items, { listo, nota: m.hoy.id }),
      armar: () => armar(zona, items, listo), dictado: () => escribir(zona, items, listo, true), memoria: () => escribir(zona, items, listo, false),
      decir: () => decir(zona, items, listo), sombra: () => sombra(zona, items, listo), cambio: () => cambiar(zona, items[0], listo),
    })[p.tipo]();
  }
  const seguir = (ultimo, fn) => {
    const b = h('button.primary.wide', { onclick: fn }, ultimo ? 'Siguiente ejercicio' : 'Seguir');
    luego(() => b.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }), 60);
    return b;
  };
  const cuenta = (k, n) => n > 1 ? h('p.muted.drill-step', {}, `${k + 1} de ${n}`) : null;

  // Opción múltiple. La que falla vuelve a salir al final (una vez).
  function preguntar(zona, items, { listo, repite = true, nota = null }) {
    const cola = items.map(q => ({ q, otra: false }));
    let k = 0, bien = 0;
    const mostrar = () => {
      if (k >= cola.length) { if (nota) saveBest('best', nota, bien / items.length); return listo(); }
      const { q, otra } = cola[k];
      const [a, b] = q.en.split('___');
      const hueco = h('span.gap', {}, '      ');
      const pie = h('div');
      let ya = false;
      const elegir = (o, btn) => {
        if (ya) return;
        ya = true;
        const ok = o === q.answer;
        if (ok && !otra) bien++;
        if (!ok && repite && !otra) cola.push({ q, otra: true });
        btn.classList.add(ok ? 'right' : 'wrong');
        if (!ok) opts.find(x => x.textContent === q.answer)?.classList.add('right');
        hueco.textContent = q.answer;
        buzz(ok ? 'good' : 'bad');
        say(q.full);
        fill(pie, h('p', { class: ok ? 'good' : 'bad' }, ok ? '✅ ¡Bien!' : `❌ Es «${q.answer}»`),
          q.why ? h('p.why', {}, h('b', {}, '💡 Por qué: '), q.why) : null,
          seguir(k + 1 >= cola.length, () => { k++; mostrar(); }));
      };
      const opts = T.shuffle([q.answer, ...q.wrong]).map(o => { const btn = h('button.option', { onclick: () => elegir(o, btn) }, o); return btn; });
      fill(zona, cuenta(k, cola.length), otra ? h('small.muted', {}, '🔁 Otra vez, para que le quede') : null, h('p.sentence.es', {}, q.es), h('p.sentence', {}, a, hueco, b), h('div.options', {}, opts), pie);
    };
    mostrar();
  }

  // El truco de hoy y, para ver si quedó, cazar el error.
  function ensenar(zona, listo) {
    const a = m.hoy;
    const mal = a.ojo[0].replace(/\s*\([^)]*\)\s*/g, ' ').trim(), bien = a.ojo[1];
    const cazar = () => {
      const pie = h('div');
      let ya = false;
      fill(zona, h('p.sentence.es', {}, '¿Cuál está bien dicha?'), h('div.options', {}, T.shuffle([mal, bien]).map(o => {
        const btn = h('button.option', { onclick: () => {
          if (ya) return;
          ya = true;
          const ok = o === bien;
          btn.classList.add(ok ? 'right' : 'wrong');
          buzz(ok ? 'good' : 'bad');
          say(bien);
          fill(pie, h('p', { class: ok ? 'good' : 'bad' }, ok ? '✅ ¡Le pilló el truco!' : `❌ Es «${bien}»`), h('p.why', {}, '💡 ', a.ojo[2]), seguir(true, listo));
        } }, o);
        return btn;
      })), pie);
      cuerpo.scrollTop = 0;
    };
    fill(zona, ...fichaAtajo(a).slice(0, 3), h('button.primary.wide', { onclick: cazar }, 'Ya lo entendí'));
  }

  function armar(zona, items, listo) {
    let k = 0;
    const mostrar = () => {
      if (k >= items.length) return listo();
      const x = items[k], piezas = tiles(x.en).map((w, j) => ({ w, j })), puestas = [];
      const area = h('div.tile-answer', {}), bandeja = h('div.tile-tray', {}), pie = h('div');
      let ya = false;
      const pintar = () => {
        fill(area, puestas.length ? puestas.map((t, j) => h('button.tile', { onclick: () => { if (ya) return; puestas.splice(j, 1); pintar(); } }, t.w)) : h('small.muted', {}, 'Toque las palabras en orden…'));
        fill(bandeja, piezas.filter(t => !puestas.includes(t)).map(t => h('button.tile', { onclick: () => { if (ya) return; puestas.push(t); pintar(); if (puestas.length === piezas.length) revisar(); } }, t.w)));
      };
      const revisar = () => {
        ya = true;
        const ok = sameSentence(puestas.map(t => t.w).join(' '), x.en);
        area.classList.add(ok ? 'right' : 'wrong');
        buzz(ok ? 'good' : 'bad');
        say(x.en);
        fill(pie, ok ? h('p.good', {}, '✅ ¡Armada!') : [h('p.bad', {}, '❌ El orden no es ese'), h('div.correction.better', {}, h('small', {}, 'Así queda'), h('div', {}, x.en))],
          ok ? null : h('button.wide', { onclick: mostrar }, '🔁 Armarla otra vez'),
          seguir(k + 1 >= items.length, () => { k++; mostrar(); }));
      };
      fill(zona, cuenta(k, items.length), h('p.sentence.es', {}, x.es), area, bandeja, pie);
      pintar();
    };
    mostrar();
  }

  // Dictado (oír y escribir) o «De memoria» (ver el español y escribir).
  function escribir(zona, items, listo, dictado) {
    let k = 0;
    const mostrar = () => {
      if (k >= items.length) return listo();
      const x = items[k], pie = h('div');
      const input = h('input.text-input', { placeholder: dictado ? 'Escriba lo que oye…' : 'Escríbala en inglés…', autocapitalize: 'sentences', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'send' });
      const controles = h('div.say-controls', {}, input, h('div.row', {}, h('button.primary', { onclick: () => input.value.trim() ? revisar(input.value.trim()) : input.focus() }, 'Revisar'), h('button.link', { onclick: () => revisar('') }, 'No sé, muéstremela')));
      let ya = false;
      const revisar = dicho => {
        if (ya) return;
        ya = true;
        const r = localCheck(x.en, dicho || '');
        const ok = r.result === 'exact';
        controles.remove();
        buzz(ok ? 'good' : 'bad');
        say(x.en);
        fill(pie, h('p', { class: ok ? 'good' : r.result === 'close' ? 'warn' : dicho ? 'bad' : 'muted' }, ok ? '✅ ¡Perfecto!' : !dicho ? 'Así se escribe:' : r.result === 'close' ? '⚠ Casi: mire la palabra en color.' : '❌ Todavía no'),
          h('div.correction.better', {}, h('div.words', {}, dicho && !ok ? colored(x.en, dicho) : x.en), h('small', {}, x.es), h('div.row', {}, oir(x.en), h('button.tiny', { onclick: () => say(x.en, 0.65) }, '🐢 Despacio'))),
          ok ? null : h('button.wide', { onclick: mostrar }, '🔁 Otra vez'),
          seguir(k + 1 >= items.length, () => { k++; mostrar(); }));
      };
      input.addEventListener('keydown', e => { if (e.key === 'Enter' && input.value.trim()) revisar(input.value.trim()); });
      fill(zona, cuenta(k, items.length),
        dictado ? h('div.row.center', {}, h('button', { onclick: () => say(x.en) }, '🔊 Escuchar'), h('button', { onclick: () => say(x.en, 0.65) }, '🐢 Despacio')) : h('p.sentence.es', {}, x.es),
        controles, pie);
      if (dictado) luego(() => { if (abierta === caja && controles.isConnected) say(x.en); }, 500);
    };
    mostrar();
  }

  // Micrófono con su botón. alTexto(texto) al terminar.
  function microfono(alTexto) {
    const oye = h('p.muted', {}, '');
    const mic = h('button.primary', { onclick: async () => {
      if (!canListen) { toast('Este navegador no reconoce voz: use el teclado.', 'bad'); return; }
      if (listener.active) { listener.stop(); return; }
      stopSpeaking();
      setText(mic, '⏹ Listo');
      mic.classList.add('recording');
      oye.textContent = 'Escuchando…';
      let texto = '';
      try {
        ({ text: texto } = await listener.start({ lang: store.get().settings.targetLang, onInterim: t => { oye.textContent = t || 'Escuchando…'; } }));
        oye.textContent = texto ? '' : 'No se escuchó nada. Intente otra vez.';
      } catch (e) { oye.textContent = e.message; }
      finally { setText(mic, '🎤 Hablar'); mic.classList.remove('recording'); }
      if (texto && mic.isConnected) alTexto(texto);
    } }, '🎤 Hablar');
    return { mic, oye };
  }

  function decir(zona, items, listo) {
    let k = 0, bien = 0;
    const mostrar = () => {
      if (k >= items.length) { saveBest('say', m.hoy.id, bien / items.length); return listo(); }
      const x = items[k], q = x.q || { full: x.en, answer: x.en, es: x.es }, pie = h('div');
      let ya = false;
      const { mic, oye } = microfono(t => revisar(t));
      const input = h('input.text-input', { placeholder: 'O escríbala en inglés…', autocomplete: 'off', enterkeyhint: 'send' });
      input.addEventListener('keydown', e => { if (e.key === 'Enter' && input.value.trim()) revisar(input.value.trim()); });
      const controles = h('div.say-controls', {}, h('div.row', {}, mic, h('button.link', { onclick: () => revisar('') }, 'No sé, muéstremela')), input, oye);
      const revisar = dicho => {
        if (ya) return;
        ya = true;
        listener.abort();
        const r = T.sayCheck(q, dicho);
        if (r.ok) bien++;
        controles.remove();
        buzz(r.ok ? 'good' : 'bad');
        say(q.full);
        // El teléfono a veces entiende mal: puede decir que sí la dijo bien.
        const valgo = h('button.link', { onclick: () => { bien++; valgo.remove(); toast('Anotada como bien dicha'); } }, 'Sí la dije bien');
        fill(pie, h('p', { class: r.ok ? 'good' : r.close || r.key ? 'warn' : dicho ? 'bad' : 'muted' }, r.ok ? '✅ ¡Así se dice!' : !dicho ? 'Así se dice:' : r.close ? '⚠ Casi: una palabra de diferencia.' : '❌ Todavía no'),
          dicho && !r.ok ? h('p.muted.words', {}, 'Usted dijo: ', colored(dicho, q.full), valgo) : null,
          h('div.correction.better', {}, h('div.words', {}, dicho && !r.ok ? colored(q.full, dicho) : q.full), h('div.row', {}, oir(q.full), h('button.tiny', { onclick: () => say(q.full, 0.65) }, '🐢 Despacio'))),
          r.ok ? null : h('button.wide', { onclick: mostrar }, '🔁 Otra vez'),
          seguir(k + 1 >= items.length, () => { k++; mostrar(); }));
      };
      fill(zona, cuenta(k, items.length), h('p.sentence.es', {}, x.es), controles, pie);
    };
    mostrar();
  }

  function sombra(zona, items, listo) {
    let k = 0;
    const mostrar = () => {
      if (k >= items.length) return listo();
      const x = items[k], pie = h('div');
      const pasar = () => { listener.abort(); k++; mostrar(); };
      const { mic, oye } = microfono(t => {
        const { states, score } = wordStates(x.en, t), v = verdict(score);
        buzz(v.cls === 'bad' ? 'bad' : 'good');
        let j = 0;
        fill(pie, h('p.sentence.words', {}, x.en.split(/\s+/).map(w => [h('span.pron-word', { class: /[a-z0-9]/i.test(w) ? states[j++] || 'miss' : 'ok' }, w), ' '])),
          h('p', { class: v.cls }, v.label), seguir(k + 1 >= items.length, pasar));
        yaLa.remove();
      });
      const yaLa = h('button.link', { onclick: pasar }, 'Ya la repetí, seguir');
      fill(zona, cuenta(k, items.length), h('p.sentence', {}, x.en), h('p.muted', {}, x.es),
        h('div.row', {}, h('button', { onclick: () => say(x.en) }, '🔊 Oír'), h('button', { onclick: () => say(x.en, 0.65) }, '🐢 Despacio'), mic), oye, pie, yaLa);
      luego(() => { if (abierta === caja && mic.isConnected) say(x.en); }, 500);
    };
    mostrar();
  }

  // Repetir y cambiar: dos frases propias a partir de una. No se corrige (eso es del Taller), solo se mira que cambie.
  function cambiar(zona, x, listo) {
    let k = 0;
    const mostrar = () => {
      if (k >= 2) return listo();
      const pie = h('div');
      const pasar = () => { listener.abort(); k++; mostrar(); };
      const revisar = t => {
        const r = D.cambio(x.en, t), ok = r === 'bien';
        buzz(ok ? 'good' : 'tap');
        fill(pie, h('p', { class: ok ? 'good' : 'warn' }, ok ? `✅ ¡Frase nueva! «${t}»` : r === 'igual' ? '⚠ Es la misma: cambie una pieza.' : r === 'corta' ? '⚠ Diga la frase completa.' : '⚠ Cambió casi todo: deje el molde y cambie solo una pieza.'),
          ok ? seguir(k === 1, pasar) : null);
      };
      const { mic, oye } = microfono(revisar);
      const input = h('input.text-input', { placeholder: 'O escríbala…', autocomplete: 'off', enterkeyhint: 'send' });
      input.addEventListener('keydown', e => { if (e.key === 'Enter' && input.value.trim()) revisar(input.value.trim()); });
      fill(zona, cuenta(k, 2), h('div.correction.better', {}, h('small', {}, 'El molde'), h('div', {}, h('b', {}, x.en), ' ', oir(x.en)), h('small', {}, x.es)),
        h('p', {}, k ? 'Ahora cambie otra pieza: cuándo, dónde o quién.' : 'Dígala cambiando UNA pieza: otra persona, otra cosa u otro lugar.'),
        h('div.say-controls', {}, h('div.row', {}, mic, h('button.link', { onclick: pasar }, 'Saltar')), input, oye), pie,
        h('small.muted', {}, 'Aquí no se corrige: lo que cuenta es crear. Si quiere revisión, llévela después al Taller.'));
    };
    mostrar();
  }

  // v97: el plan de pronunciación del día (el sonido que más le falla), unido al desafío.
  function botonSonido() {
    if (!alSonido) return null;
    const s = store.get();
    const plan = planDelDia(s.pron, s.practica?.pairs || {}, store.todayIso());
    return h('button.wide', { onclick: () => { cerrar(); alSonido(); } }, `🗣 Su sonido del día: ${sonidoById(plan.sonido).label}`);
  }

  // ------------------------------------------------------------------ Misión cumplida
  function fin() {
    terminada = true;
    D.cumplir();
    const d = D.estado(), racha = D.racha(d);
    cielo.classList.remove('chico');
    pintarPuntos(D.PASOS);
    fill(cuerpo,
      h('p.desafio-sobre', {}, `Misión ${d.n} cumplida`),
      h('h2', {}, '🏆 ¡Desafío de hoy cumplido!'),
      h('p', {}, `Hoy ganó: ${m.hoy.icon} `, h('b', {}, m.hoy.title), racha > 1 ? ` · 🔥 ${racha} días seguidos` : ''),
      h('div.card.desafio-manana', {}, h('small.muted', {}, 'Mañana sigue'), h('b', {}, `${m.sigue.icon} ${m.sigue.title}`), h('small.muted', {}, 'Empieza recordando lo de hoy.')),
      h('button.primary.wide', { onclick: cerrar }, 'Listo'),
      h('button.wide', { onclick: () => inicio() }, '➕ Hacer otra misión ahora'),
      botonSonido());
    cuerpo.scrollTop = 0;
    ordenar('fin', 2);
    kiko.classList.add('feliz');
    luego(() => kiko.classList.remove('feliz'), 1000);
    buzz('star');
  }

  inicio();
}
