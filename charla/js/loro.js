// v91: Kiko, el loro de Charla. Un dibujo propio (SVG hecho a mano aquí mismo) que vive en la portada: mira hacia
// donde usted toca, parpadea, aletea y, al tocarlo, dice una frase corta en inglés con su traducción.
// En los ejercicios se asoma un momento a celebrar las rachas de aciertos. En las charlas no sale, para no distraer.
import * as store from './store.js';
import { h } from './ui.js';
import { speak } from './speech.js';

export const NOMBRE = 'Kiko';

const ALA = '<g class="l-ala"><path class="b" d="M32 60C8 68 2 98 17 114c4-7 8-5 12-12 5-4 10-16 8-34Z" fill="#2f7bff"/><path d="M31 63c-15 8-19 23-13 36 9-4 17-15 17-29Z" fill="#ffc928"/><path d="M32 63c-9 6-11 14-8 23 7-2 12-10 11-19Z" fill="#1fb870"/></g>';
const PIE = x => `<path d="M${x} 119h15v5a2.500 2.500 0 0 1-5 0 2.500 2.500 0 0 1-5 0 2.500 2.500 0 0 1-5 0Z" fill="#ff9a1f"/>`;
export const DIBUJO = `<svg class="loro-svg" viewBox="0 0 120 142" aria-hidden="true">
  <ellipse cx="60" cy="132" rx="34" ry="7" fill="#14084a" opacity=".28"/>
  <g class="l-cola"><path class="b" d="M50 110 42 136q6 6 13 0l7-22Z" fill="#2f7bff"/><path class="b" d="M58 112v27q7 4 11-3v-24Z" fill="#ffc928"/><path class="b" d="M66 110l11 23q7 0 5-9l-9-16Z" fill="#1fb870"/></g>
  ${ALA}<g transform="matrix(-1 0 0 1 120 0)">${ALA}</g>
  <g class="l-cuerpo">
    <path class="b" d="M58 22C49 8 39 10 36 4c-3 12 5 22 18 26Z" fill="#ffc928"/><path class="b" d="M56 22C56 10 63 5 70 3c3 9 1 17-5 24Z" fill="#00a9c9"/>
    <path class="b" d="M60 14c30 0 40 30 38 62-2 30-18 46-38 46S24 106 22 76c-2-32 8-62 38-62Z" fill="#ff3a55"/>
    <ellipse cx="60" cy="98" rx="23" ry="20" fill="#ff7f5c"/>
    <path d="M44 92q5 5 10.500 0 5.500 5 11 0 5.500 5 10.500 0M49 102q5.500 5 11 0 5.500 5 11 0" fill="none" stroke="#ffc09f" stroke-width="2.500" stroke-linecap="round"/>
    <circle cx="28" cy="72" r="6" fill="#ff8fa3"/><circle cx="92" cy="72" r="6" fill="#ff8fa3"/>
    <ellipse cx="43" cy="50" rx="17" ry="19" fill="#fff"/><ellipse cx="77" cy="50" rx="17" ry="19" fill="#fff"/>
    <g class="l-ojos"><circle cx="46" cy="52" r="8" fill="#21173a"/><circle cx="74" cy="52" r="8" fill="#21173a"/><circle cx="49" cy="48.500" r="2.800" fill="#fff"/><circle cx="77" cy="48.500" r="2.800" fill="#fff"/></g>
    <g class="l-parpado"><ellipse cx="43" cy="50" rx="17.500" ry="19.500" fill="#e52a48"/><ellipse cx="77" cy="50" rx="17.500" ry="19.500" fill="#e52a48"/></g>
    <path class="l-pico" d="M50 68q10 24 20 0Z" fill="#7a2413"/>
    <path d="M46 60Q60 44 74 60 73 73 60 84 47 73 46 60Z" fill="#ffb81f"/><path d="M51 59q8-7 14-4" fill="none" stroke="#ffe08a" stroke-width="3" stroke-linecap="round"/>
  </g>
  ${PIE(41)}${PIE(64)}
</svg>`;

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
  ['Do you want a cracker? I do!', '¿Quiere una galleta? ¡Yo sí!'], ['Say it out loud with me!', '¡Dígalo en voz alta conmigo!'],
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

// ------------------------------------------------------------------ En pantalla
const globo = ([en, es]) => h('span.loro-globo', {}, h('b', { lang: 'en' }, en), h('small', {}, es));
const gesto = (el, cls, ms) => { el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };

let turno = 0, saludo = false;
// El loro de la portada. Se llama al pintarla; la primera vez del día saluda solo (sin voz).
export function loro(now = new Date()) {
  const lista = frases(store.get(), now);
  let cierre = 0;
  const el = h('button.loro', { 'aria-label': `${NOMBRE}, el loro: toque para oír una frase en inglés` });
  el.innerHTML = DIBUJO;
  const dormido = now.getHours() >= 23 || now.getHours() < 5;
  if (dormido) el.classList.add('duerme');
  const decir = (frase, ms) => {
    el.querySelector('.loro-globo')?.remove();
    el.append(globo(frase));
    clearTimeout(cierre);
    cierre = setTimeout(() => el.querySelector('.loro-globo')?.remove(), ms);
  };
  el.addEventListener('click', () => {
    el.classList.remove('duerme');
    const frase = lista[turno++ % lista.length];
    decir(frase, 6500);
    gesto(el, turno % 3 === 0 ? 'gira' : 'feliz', 900);
    el.classList.add('habla');
    const fin = () => el.classList.remove('habla');
    const tope = setTimeout(fin, 6000);
    speak(frase[0], { rate: 0.95, character: { voice: { gender: 'female' } } }).catch(() => {}).finally(() => { clearTimeout(tope); setTimeout(fin, 250); });
  });
  if (!saludo && !dormido) {
    saludo = true;
    turno = 1;
    setTimeout(() => { if (el.isConnected) { decir(lista[0], 5500); gesto(el, 'feliz', 900); } }, 1500);
  }
  return el;
}

let asomado = null;
// Se asoma por abajo un momento, con su comentario. No se puede tocar ni tapa los botones por mucho rato.
export function asomar(tipo, combo) {
  const doc = globalThis.document;
  if (!doc?.body || doc.querySelector('.convo, .mic.recording')) return false;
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
