// v91: Kiko, el loro de Charla (desde v92, guerrero de armadura dorada). Un dibujo propio (SVG hecho a mano aquí mismo) que vive en la portada: mira hacia
// donde usted toca, parpadea, aletea y, al tocarlo, dice una frase corta en inglés con su traducción.
// En los ejercicios se asoma un momento a celebrar las rachas de aciertos. En las charlas no sale, para no distraer.
import * as store from './store.js';
import { h } from './ui.js';
import { speak } from './speech.js';

export const NOMBRE = 'Kiko';
export const VOZ = { voice: { gender: 'male' } };   // voz de hombre, si el teléfono la tiene

// v92: Kiko guerrero. Armadura dorada, casco con penacho, capa, hombreras y brazos de gimnasio; la ceja del casco baja
// hacia el pico y le da la mirada de determinación. Con lanza:true (el desafío diario) sostiene una lanza.
const ESPEJO = x => `<g transform="matrix(-1 0 0 1 160 0)">${x}</g>`;
const AMBOS = x => x + ESPEJO(x);
const ORO = 'url(#kiko-oro)', BRONCE = '#a85f00';
const linea = (d, color = BRONCE, w = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Brazo en jarra: plumas del ala, bíceps, antebrazo con muñequera y puño en la cintura.
const BRAZO = `<g transform="translate(40 84) scale(1.18) translate(-46 -84)"><g class="l-ala">
  <path class="b" d="M28 94C2 104-5 136 7 162c5-5 6-9 11-13 8-9 15-24 16-42Z" fill="url(#kiko-azul)"/><path d="M24 104C6 112 3 134 9 152c7-7 14-22 17-36Z" fill="url(#kiko-verde)"/>
  <path class="b" d="M44 82C24 78 8 92 10 112c2 15 18 20 27 10 8-9 13-24 7-40Z" fill="url(#kiko-rojo)"/>${linea('M18 108q1-14 14-18', '#ff8fa0', 5)}${linea('M36 92q4 10-4 22', '#b5172f', 3)}
  <path class="b" d="M12 116c1 17 16 28 34 24l1-13c-9 2-14-3-15-12Z" fill="#e52a48"/>
  <path d="M15 129 29 117l10 10-9 14Z" fill="${ORO}" stroke="${BRONCE}" stroke-width="2" stroke-linejoin="round"/>
  <path class="b" d="M39 126c6-5 16-2 17 5s-5 13-12 12-11-12-5-17Z" fill="url(#kiko-azul)"/>${linea('M47 127v7M52 129v6', '#1a4fb8', 2.5)}
</g></g>`;
// El otro brazo, con la lanza (dibujado del lado izquierdo y puesto en espejo).
const BRAZO_LANZA = `<g transform="translate(-10 4)"><g class="l-lanza">
  <path class="b" d="M28 94C8 100-4 122-2 146c6-3 9-8 14-11 9-7 18-17 22-30Z" fill="url(#kiko-azul)"/><path d="M26 102C12 108 5 122 4 138c9-6 17-16 22-26Z" fill="url(#kiko-verde)"/>
  ${linea('M14-18V186', '#fff', 13)}${linea('M14-18V186', '#7d4517', 7)}${linea('M12.500-16V184', '#b97a3c', 2)}
  <path class="b" d="M14-54 28-22 14-8 0-22Z" fill="${ORO}"/>${linea('M14-46V-12', BRONCE, 2.5)}<path d="M4-8h20l3 17q-6-4-9 3-4-6-8 0-3-7-9-3Z" fill="url(#kiko-rojo)"/><path d="M4-10h20v5H4Z" fill="${ORO}" stroke="${BRONCE}" stroke-width="1.500"/><path d="M8 184h12v7l-6 4-6-4Z" fill="${ORO}" stroke="${BRONCE}" stroke-width="1.500"/>
  <path class="b" d="M48 80C26 70 4 82 2 102c-2 14 10 22 22 18 16-6 28-18 26-38Z" fill="url(#kiko-rojo)"/>${linea('M14 104q2-13 17-15', '#ff8fa0', 5)}
  <path d="M9 92 26 88l3 22-16 7Z" fill="${ORO}" stroke="${BRONCE}" stroke-width="2" stroke-linejoin="round"/>
  <path class="b" d="M4 104c4-5 18-6 21 1s2 16-4 18-17 0-18-6 0-11 1-13Z" fill="url(#kiko-azul)"/>${linea('M8 109h13M7 115h14', '#1a4fb8', 2.5)}
</g></g>`;
// v106: volumen con degradados (cada pieza tiene su luz arriba a la izquierda y su sombra abajo), ojos de iris dorado y,
// solo cuando está enojado (styles.css), la vena de anime y el vapor que le sale por los lados del casco.
const DEGRADADOS = [
  ['linear', 'oro', 'x1="0" y1="0" x2=".35" y2="1"', [[0, '#fffbe0'], [.22, '#ffe066'], [.52, '#f2a900'], [.8, '#c46f00'], [1, '#8a4500']]],
  ['radial', 'rojo', 'cx=".35" cy=".28" r=".85"', [[0, '#ff8a98'], [.45, '#ff2d4b'], [1, '#a50d2a']]],
  ['linear', 'azul', 'x1="0" y1="0" x2=".3" y2="1"', [[0, '#6fb2ff'], [.5, '#2463f0'], [1, '#132c8c']]],
  ['linear', 'verde', 'x1="0" y1="0" x2=".3" y2="1"', [[0, '#5ef0a8'], [.55, '#14a862'], [1, '#0a5a37']]],
  ['linear', 'capa', 'x1="0" y1="0" x2="0" y2="1"', [[0, '#3a0f8f'], [.35, '#6a2be0'], [1, '#2a0a6e']]],
  ['linear', 'pico', 'x1="0" y1="0" x2="0" y2="1"', [[0, '#ffd76a'], [.55, '#ff9d14'], [1, '#b85400']]],
  ['radial', 'iris', 'cx=".4" cy=".35" r=".7"', [[0, '#fff6a8'], [.5, '#ffbf1f'], [1, '#d4570a']]],
].map(([tipo, id, attrs, paradas]) => `<${tipo}Gradient id="kiko-${id}" ${attrs}>${paradas.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</${tipo}Gradient>`).join('');
const VENA = 'M103 18q4 5 8 0M103 36q4-5 8 0M98 23q5 4 0 8M116 23q-5 4 0 8';
const dibujar = lanza => `<svg class="loro-svg" viewBox="${lanza ? '-26 -52 214 260' : '-20 -16 200 224'}" aria-hidden="true">
  <defs>${DEGRADADOS}</defs>
  <ellipse class="l-sombra" cx="80" cy="198" rx="54" ry="7" fill="#14084a" opacity=".3"/>
  <path class="b l-capa" d="M40 84C14 122 8 160 13 190q17-10 32-1 17-10 35 0 17-10 35 0 15-9 32 1c5-30-1-68-27-106Z" fill="url(#kiko-capa)"/>${AMBOS(linea('M38 112Q24 150 29 180', '#4b16b3', 4))}
  <g class="l-cola"><path class="b" d="M62 146 58 188q6 5 12 0l4-40Z" fill="url(#kiko-azul)"/><path class="b" d="M98 146l4 42q-6 5-12 0l-4-40Z" fill="url(#kiko-verde)"/><path class="b" d="M74 146v44q6 4 12 0v-44Z" fill="#ffc928"/></g>
  ${AMBOS(`<path class="b" d="M46 138h30l-1 52H52Z" fill="#e52a48"/><path d="M49 163q13-7 26 0l-1 27H52Z" fill="${ORO}" stroke="${BRONCE}" stroke-width="2"/>${linea('M62 162v26', BRONCE, 2.5)+linea('M54 169q4-5 5-1', '#fffbe0', 3)}<path d="M48 189h28v5a4.700 4.700 0 0 1-9.400 0 4.700 4.700 0 0 1-9.300 0 4.700 4.700 0 0 1-9.300 0Z" fill="#ff9a1f"/>`)}
  <g class="l-cuerpo">
    <path class="b" d="M27 92Q42 72 80 72t53 20q-4 30-25 50-28 10-56 0Q31 122 27 92Z" fill="${ORO}"/>
    ${[46, 59.6, 73.2, 86.8, 100.4].map(x => `<path d="M${x} 139h13.500v16q-6.700 6-13.500 0Z" fill="#9c1d3f" stroke="#ffcf33" stroke-width="2"/><circle cx="${x + 6.75}" cy="152" r="2" fill="#ffe27a"/>`).join('')}
    ${AMBOS(linea('M36 100q12 24 42 11') + linea('M59 123q10 4 19 0M61 131q9 4 17 0M52 120q2 9 5 13') + linea('M42 95q10-12 30-12', '#fffbe0', 4.5))}${linea('M80 92v42')}
    <path d="M45 133q35 10 70 0l-2 10q-33 9-66 0Z" fill="#6d2f0b"/><circle cx="80" cy="141" r="7" fill="${ORO}" stroke="${BRONCE}" stroke-width="2"/>
    <path d="M80 84l5 8-5 9-5-9Z" fill="url(#kiko-rojo)" stroke="#fff3b0" stroke-width="2"/>
  </g>
  ${BRAZO}${ESPEJO(lanza ? BRAZO_LANZA : BRAZO)}
  ${AMBOS(`<path class="b" d="M6 96C4 72 22 60 42 62c14 1 20 10 18 22-16-6-28 0-34 14-7 3-15 2-20-2Z" fill="${ORO}"/>${linea('M13 94C14 78 28 70 50 75')}${linea('M14 80q8-11 22-12', '#fffbe0', 3.5)}<circle cx="20" cy="88" r="2.400" fill="${BRONCE}"/><circle cx="33" cy="79" r="2.400" fill="${BRONCE}"/>`)}
  <g transform="translate(80 84) scale(.86) translate(-80 -84)"><g class="l-cabeza">
    <path class="b" d="M66 12C48 8 42-8 50-24 58-12 70-10 76 8Z" fill="#ffc928"/><path class="b" d="M94 12c18-4 24-20 16-36-8 12-20 14-26 32Z" fill="url(#kiko-verde)"/><path class="b" d="M66 10c-4-16 4-28 14-36 10 8 18 20 14 36Z" fill="#00a9c9"/>
    <path class="b" d="M80 10c28 0 38 20 37 42-1 16-8 27-20 33H63C51 79 44 68 43 52c-1-22 9-42 37-42Z" fill="url(#kiko-rojo)"/>
    ${AMBOS('<path d="M47 54c0-10 8-15 17-13s15 9 14 18-7 14-16 14-15-8-15-19Z" fill="#fff"/>')}
    <g class="l-ojos">${[66, 94].map(x => `<circle cx="${x}" cy="59" r="7.500" fill="url(#kiko-iris)" stroke="#3b1500" stroke-width="1.400"/><circle cx="${x + .5}" cy="59.500" r="3.400" fill="#120726"/><circle cx="${x + 2.500}" cy="56.500" r="2" fill="#fff"/>`).join('')}</g>
    <g class="l-parpado">${AMBOS('<path d="M46 40h33v33H56q-10-6-10-18Z" fill="#e52a48"/>')}</g>
    ${linea('M102 66l8 9M110 67l-6 5', '#c9314b', 2.5)}
    ${AMBOS('<path d="M46 44 79 62V44L50 34Z" fill="#e52a48"/><path d="M49 47.500 76 59" stroke="#2a0a14" stroke-width="6.500" stroke-linecap="round"/>')}
    <path class="b" d="M41 52C36 22 54 4 80 4s44 18 39 48l-9-6q-12-7-22 5l-8 11-8-11q-10-12-22-5Z" fill="${ORO}"/>
    ${AMBOS(`<path d="M41 50l10-4c-2 14 1 27 10 38q-9 0-13-7-7-10-7-27Z" fill="${ORO}" stroke="${BRONCE}" stroke-width="2" stroke-linejoin="round"/>` + linea('M50 34q4-18 20-22', '#fffbe0', 4) + linea('M47 47q14-8 24 4'))}${linea('M80 8v46', BRONCE, 5)}${linea('M80 8v44', '#ffe27a', 2)}
    <path class="l-pico" d="M68 78q12 24 24 0Z" fill="#7a2413"/>
    <path d="M64 68q16-18 32 0 1 10-7 16-4 9-9 11-5-2-9-11-8-6-7-16Z" fill="url(#kiko-pico)" stroke="#c96a00" stroke-width="2"/>${linea('M70 66q9-8 18-1', '#ffe08a', 3.5)}${linea('M67 79q6 3 8 1M93 79q-6 3-8 1', '#c96a00', 2.5)}
    <g class="l-vena">${linea(VENA, '#2a0610', 5.500)}${linea(VENA, '#ff3355', 3)}</g>
    <g class="l-humo">${AMBOS([0, 1, 2].map(i => `<path class="h h${i}" d="M14 50a8 8 0 0 1 2-14 10 10 0 0 1 18-2 8 8 0 0 1 8 14Z" fill="#fff" stroke="#b4abd4" stroke-width="2"/>`).join(''))}</g>
  </g></g>
</svg>`;
export const DIBUJO = dibujar(false);
export const DIBUJO_LANZA = dibujar(true);

// ------------------------------------------------------------------ Lo que dice (inglés, traducción)
const POR_HORA = {
  noche: [['Still awake? Me too!', '¿Sigue despierto a esta hora? ¡Yo también!'], ['Good night. Sleep tight!', 'Buenas noches. ¡Que descanse!']],
  manana: [['Good morning! How did you sleep?', '¡Buenos días! ¿Cómo durmió?'], ['Rise and shine!', '¡Arriba, que ya salió el sol!']],
  tarde: [['Good afternoon! How is your day going?', '¡Buenas tardes! ¿Cómo va su día?'], ['Time for a little English!', '¡Es hora de un poquito de inglés!']],
  nochecita: [['Good evening! How was your day?', '¡Buenas noches! ¿Cómo le fue hoy?'], ['One short chat before dinner?', '¿Una charla corta antes de cenar?']],
};
const SIEMPRE = [
  ['What are you up to?', '¿En qué anda?'], ['Long time no see!', '¡Cuánto tiempo sin verlo por aquí!'],
  ['You are getting better every day.', 'Cada día le sale mejor.'], ['Let me think about it.', 'Déjeme pensarlo.'],
  ['It is a piece of cake!', '¡Es pan comido!'], ['Break a leg!', '¡Mucha suerte!'],
  ['I am all ears.', 'Soy todo oídos.'], ['Better late than never.', 'Más vale tarde que nunca.'],
  ['Practice makes perfect.', 'La práctica hace al maestro.'], ['That sounds great!', '¡Eso suena muy bien!'],
  ['No pain, no gain!', '¡El que quiere, se esfuerza!'], ['Take your time.', 'Tómese su tiempo.'],
  ['I am on my way!', '¡Voy en camino!'], ['Guess what!', '¡Adivine qué!'],
  ['Stay strong!', '¡Manténgase fuerte!'], ['Never give up!', '¡Nunca se rinda!'], ['Ready for battle?', '¿Listo para la batalla?'], ['Discipline beats talent.', 'La disciplina le gana al talento.'], ['Do you want a cracker? I do!', '¿Quiere una galleta? ¡Yo sí!'], ['Say it out loud with me!', '¡Dígalo en voz alta conmigo!'],
  ['Tell me about your weekend.', 'Cuénteme de su fin de semana.'], ['You can do it!', '¡Usted puede!'],
  ['So far, so good.', 'Hasta ahora, todo bien.'], ['Let us call it a day... just kidding!', 'Dejémoslo por hoy... ¡es broma!'],
];
export function frases(s = store.get(), now = new Date()) {
  const hr = now.getHours();
  const out = [...POR_HORA[hr < 5 ? 'noche' : hr < 12 ? 'manana' : hr < 19 ? 'tarde' : 'nochecita']];
  const goal = s.dailyGoal || 10;
  const min = s.daily?.date === store.todayIso(now) ? Math.floor((s.daily.seconds || 0) / 60) : 0;
  const faltan = goal - min;
  if (faltan <= 0) out.unshift(['You hit your goal today!', '¡Ya cumplió la meta de hoy!']);
  else if (min > 0) out.unshift([faltan === 1 ? 'Just one more minute!' : `Only ${faltan} minutes to go!`, faltan === 1 ? '¡Solo un minuto más!' : `¡Solo faltan ${faltan} minutos!`]);
  const racha = s.streak?.count || 0;
  if (racha >= 2) out.splice(1, 0, [`${racha} days in a row! Keep it up!`, `¡${racha} días seguidos! Siga así.`]);
  // Las de siempre empiezan en un punto distinto cada día, para que no sean las mismas.
  const k = (now.getDate() * 7) % SIEMPRE.length;
  return [...out, ...SIEMPRE.slice(k), ...SIEMPRE.slice(0, k)];
}

// Al acertar seguido (2, 3, 5 y luego cada 5) y, de vez en cuando, ánimo al fallar.
const BIEN = [['Nice one!', '¡Bien hecho!'], ['You got it!', '¡Eso es!'], ['Awesome!', '¡Genial!'], ['Way to go!', '¡Así se hace!']];
const CASI = [['So close!', '¡Casi!'], ['Keep going!', '¡Siga, que va bien!'], ['No worries!', '¡No pasa nada!']];
export function comentario(tipo, combo = 0, azar = Math.random) {
  const una = list => list[Math.floor(azar() * list.length) % list.length];
  if (tipo === 'star') return ['Amazing job!', '¡Qué trabajo tan bueno!'];
  if (tipo === 'bad') return azar() < 0.34 ? una(CASI) : null;
  if (tipo !== 'good' || combo < 2) return null;
  if (combo === 2) return una(BIEN);
  if (combo === 3) return ['Three in a row!', '¡Tres seguidas!'];
  return combo % 5 === 0 ? [`${combo} in a row! You're on fire!`, `¡${combo} seguidas! ¡Va volando!`] : null;
}

// v106: el ánimo. Feliz si ya practicó hoy; enojado si no ha practicado y ya cae la tarde (desde las 6 p. m.) o si lleva
// dos días o más sin venir. Quien nunca ha practicado lo encuentra tranquilo.
const diasFuera = (s, now) => s.streak?.lastDate ? Math.round((Date.parse(store.todayIso(now)) - Date.parse(s.streak.lastDate)) / 864e5) : null;
export function animo(s = store.get(), now = new Date()) {
  const dias = diasFuera(s, now);
  if (dias === 0 || (s.daily?.date === store.todayIso(now) && s.daily.seconds > 0)) return 'feliz';
  return dias >= 2 || (dias === 1 && now.getHours() >= 18) ? 'enojado' : 'normal';
}
const ENOJO = [['Hey! No English today?', '¡Oiga! ¿Hoy no hubo inglés?'], ['I am still waiting!', '¡Aquí sigo esperando!']];
const EN_PELIGRO = ['Your streak is in danger!', '¡Su racha está en peligro!'];
const AUSENTE = ['Where have you been?!', '¡¿Dónde se había metido?!'];
const PICADO = ['Stop poking me!', '¡Deje de picarme!'];

// ------------------------------------------------------------------ En pantalla
const globo = ([en, es]) => h('span.loro-globo', {}, h('b', { lang: 'en' }, en), h('small', {}, es));
const gesto = (el, cls, ms) => { el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };

// Una copia de quieto() de vivo.js (vivo.js importa este archivo; importarlo de vuelta sería circular).
const quieto = () => document.documentElement.hasAttribute('data-quieto') || !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// v106: cuando está feliz sale a dar una vuelta por la ciudad de la portada. El de verdad despega hacia arriba y una copia
// pequeña vuela por la escena entre los edificios de atrás y los de adelante (pasa por detrás de los techos), llega al borde
// izquierdo, vuelve por lo alto y aterriza en su sitio. Devuelve false si no puede volar (sin ciudad, ya volando o quieto).
function volar(el, alTerminar) {
  const escena = el.parentElement?.querySelector(':scope > .escena'), cerca = escena?.querySelector('.e-cerca');
  if (!cerca || el.classList.contains('vuela') || quieto() || !el.animate) return false;
  el.classList.add('vuela');
  el.querySelector('.loro-globo')?.remove();
  const caja = escena.getBoundingClientRect(), yo = el.getBoundingClientRect();
  const W = caja.width, techo = caja.bottom - cerca.getBoundingClientRect().top;   // alto de los techos de adelante
  const casaX = yo.left - caja.left + yo.width / 2, alto = caja.bottom - yo.top + 30;
  // [centro x, centro y desde abajo, giro, tamaño, opacidad]; la copia mide lo mismo que el botón (132 × 148).
  const puntos = [[casaX, alto, 0, .45, 0], [casaX - 30, alto - 20, -10, .5, 1], [W * .62, techo + 6, -16, .5, 1], [W * .3, techo + 26, -8, .48, 1],
    [40, techo + 30, 8, .44, 1], [W * .5, techo + 44, 14, .5, 1], [casaX, alto, 0, .45, 0]];
  const copia = h('i.e-kiko');
  copia.innerHTML = DIBUJO;
  escena.insertBefore(copia, cerca);
  const despega = el.animate([{ transform: 'none' }, { transform: 'translateY(6px) scale(1.08, .86)', offset: .3 }, { transform: 'translateY(-170px) scale(.45)', opacity: 0 }], { duration: 650, easing: 'ease-in', fill: 'forwards' });
  const vuelo = copia.animate(puntos.map(([x, y, giro, t, o]) => ({ transform: `translate(${(x - 66).toFixed(0)}px, ${(74 - y).toFixed(0)}px) rotate(${giro}deg) scale(${t})`, opacity: o })),
    { duration: 4600, delay: 450, easing: 'ease-in-out', fill: 'both' });
  vuelo.onfinish = () => {
    copia.remove();
    despega.onfinish = () => { despega.cancel(); el.classList.remove('vuela'); alTerminar?.(); };
    despega.reverse();
  };
  return true;
}

let turno = 0, saludo = false;
// El loro de la portada. Se llama al pintarla; la primera vez del día saluda solo (sin voz).
export function loro(now = new Date()) {
  const s = store.get();
  const dormido = now.getHours() >= 23 || now.getHours() < 5;
  const humor = dormido ? 'normal' : animo(s, now);
  const lista = frases(s, now);
  if (humor === 'enojado') lista.unshift(...(diasFuera(s, now) >= 2 ? [AUSENTE, ENOJO[1]] : [ENOJO[0], EN_PELIGRO, ENOJO[1]]));
  let cierre = 0, calma = 0;
  const toques = [];
  const el = h('button.loro', { 'aria-label': `${NOMBRE}, el loro: toque para oír una frase en inglés` });
  el.innerHTML = DIBUJO;
  if (dormido) el.classList.add('duerme');
  if (humor === 'enojado') el.classList.add('enojado');
  const decir = (frase, ms) => {
    el.querySelector('.loro-globo')?.remove();
    el.append(globo(frase));
    clearTimeout(cierre);
    cierre = setTimeout(() => el.querySelector('.loro-globo')?.remove(), ms);
  };
  const hablar = frase => {
    decir(frase, 6500);
    el.classList.add('habla');
    const fin = () => el.classList.remove('habla');
    const tope = setTimeout(fin, 6000);
    speak(frase[0], { rate: 0.95, character: VOZ }).catch(() => {}).finally(() => { clearTimeout(tope); setTimeout(fin, 250); });
  };
  el.addEventListener('click', () => {
    if (el.classList.contains('vuela')) return;
    el.classList.remove('duerme');
    // Cinco toques en tres segundos lo enojan un rato, aunque esté feliz.
    const t = Date.now();
    toques.push(t);
    while (t - toques[0] > 3000) toques.shift();
    if (toques.length >= 5) {
      toques.length = 0;
      el.classList.add('enojado');
      clearTimeout(calma);
      if (humor !== 'enojado') calma = setTimeout(() => el.classList.remove('enojado'), 6500);
      hablar(PICADO);
      gesto(el, 'rabieta', 900);
      return;
    }
    const frase = lista[turno++ % lista.length];
    const bravo = el.classList.contains('enojado');
    // Feliz y con un toque tranquilo (no a la carrera): cada tercera vez sale a volar y habla al aterrizar.
    if (!bravo && humor === 'feliz' && toques.length === 1 && turno % 3 === 0 && volar(el, () => { if (el.isConnected) { hablar(frase); gesto(el, 'feliz', 900); } })) return;
    hablar(frase);
    gesto(el, bravo ? 'rabieta' : turno % 3 === 0 ? 'gira' : 'feliz', 900);
  });
  if (!saludo && !dormido) {
    saludo = true;
    turno = 1;
    const saluda = () => { if (el.isConnected) { decir(lista[0], 5500); gesto(el, humor === 'enojado' ? 'rabieta' : 'feliz', 900); } };
    setTimeout(() => { if (el.isConnected && !(humor === 'feliz' && volar(el, saluda))) saluda(); }, 1300);
  }
  return el;
}

let asomado = null;
// Se asoma por abajo un momento, con su comentario. No se puede tocar ni tapa los botones por mucho rato.
export function asomar(tipo, combo) {
  const doc = globalThis.document;
  if (!doc?.body || doc.querySelector('.convo, .mic.recording, .desafio')) return false;
  const frase = comentario(tipo, combo);
  if (!frase) return false;
  asomado?.remove();
  const el = h('div.loro-asoma', { 'aria-hidden': 'true', class: tipo === 'bad' ? 'triste' : 'feliz habla' });
  el.innerHTML = DIBUJO;
  el.append(globo(frase));
  doc.body.append(el);
  asomado = el;
  setTimeout(() => el.classList.add('fuera'), tipo === 'star' ? 2600 : 1700);
  setTimeout(() => el.remove(), tipo === 'star' ? 3100 : 2200);
  return true;
}

// Los ojos siguen el dedo (o el ratón).
let mirando = false;
export function mirar(x, y) {
  if (mirando) return;
  mirando = true;
  requestAnimationFrame(() => {
    mirando = false;
    const ojos = document.querySelector('.loro .l-ojos');
    if (!ojos) return;
    const r = ojos.getBoundingClientRect();
    const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120);
    ojos.style.transform = `translate(${((dx / d) * 5 * k).toFixed(1)}px, ${((dy / d) * 5 * k).toFixed(1)}px)`;
  });
}
