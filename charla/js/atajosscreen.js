// v92: pestaña «⚡ Atajos» de Gramática. El contenido y la lógica están en atajos.js; las preguntas y «Dígalo usted»
// son las mismas del temario (temarioscreen.js).
import * as store from './store.js';
import { h, mount, progressBar } from './ui.js';
import { speak, stopSpeaking } from './speech.js';
import * as A from './atajos.js';
import * as T from './temario.js';
import { runQuiz, runSay, topicScreen } from './temarioscreen.js';

const say = (t, rate = 0.9) => speak(t, { rate });
const oir = t => h('button.tiny', { 'aria-label': 'Escuchar', onclick: () => say(t) }, '🔊');
const pct = x => `${Math.round(x * 100)} %`;
const fill = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter(k => k != null && k !== false));
const ui = { nivel: '' };

// La lista. ctx = { volver: vuelve a esta pestaña, startChat }
export function atajosTab(ctx) {
  const s = store.get();
  const total = A.avance(s), toca = A.siguiente(s);
  if (!ui.nivel) ui.nivel = toca?.level || 'A1';
  const lista = h('div.packs', {});
  const fila = a => {
    const nota = s.temario?.best?.[a.id];
    return h('button.pack', { onclick: () => abrirAtajo(a, ctx) },
      h('span.pack-icon', {}, a.icon),
      h('span.pack-body', {}, h('span.pack-name', {}, a.title), h('small.muted', {}, a.g)),
      h('small', { class: nota >= T.PASS ? 'good' : 'muted' }, nota == null ? '' : `${nota >= T.PASS ? '✓ ' : ''}${pct(nota)}`));
  };
  const chips = h('div.chips.atajo-niveles', {});
  const pintar = q => {
    const hallados = q ? A.buscarAtajos(q) : A.delNivel(ui.nivel);
    chips.classList.toggle('hidden', !!q);
    fill(lista, hallados.length ? hallados.map(fila) : h('p.muted', {}, 'Nada con esa palabra. Pruebe en el Mapa.'));
  };
  fill(chips, A.NIVELES.map(code => {
    const p = A.avance(s, code);
    return h('button.chip', { class: code === ui.nivel ? 'sel' : '', onclick: e => { ui.nivel = code; [...chips.children].forEach(c => c.classList.toggle('sel', c === e.currentTarget)); pintar(''); } }, `${code} · ${p.got}/${p.total}`);
  }));
  const buscar = h('input.text-input', { type: 'search', placeholder: 'Buscar un atajo (siempre, some, hace…)', 'aria-label': 'Buscar un atajo', oninput: e => pintar(e.target.value) });
  pintar('');
  return [
    h('p.muted', {}, `${total.total} atajos para entender la gramática sin ser profesor: un truco por tema, de lo más sencillo (A1) a lo más avanzado (C2).`),
    h('div.card', {}, h('b', {}, `⚡ Domina ${total.got} de ${total.total}`), progressBar(total.got / total.total)),
    toca ? h('button.card.next-lesson', { onclick: () => abrirAtajo(toca, ctx) }, h('small.muted', {}, 'Le toca'), h('b', {}, `${toca.icon} ${toca.title}`), h('small.muted', {}, `Nivel ${toca.level}`)) : h('p.good', {}, '🌟 Domina todos los atajos. Manténgalos vivos con el reto.'),
    h('div.atajo-botones', {},
      h('button.wide', { onclick: () => runQuiz({ title: '⚡ Reto relámpago', items: T.withKinds(A.reto(store.get())), back: ctx.volver, otra: () => T.withKinds(A.reto(store.get())), cierre: ['🌟 ¡Reto superado!', 'Mezclar temas cuesta más y por eso graba más. Haga otro mañana.'] }) }, '⚡ Reto relámpago: 10 mezcladas'),
      h('button.wide', { onclick: () => mapaScreen(ctx) }, '🗺 El Mapa: del español al inglés')),
    h('details.card.method', {}, h('summary', {}, h('b', {}, '💡 7 trucos para aprender cualquier regla')),
      A.TRUCOS.map(([ic, t, d]) => h('p', {}, h('b', {}, `${ic} ${t}. `), d))),
    buscar, chips, lista,
  ];
}

export function abrirAtajo(a, ctx) {
  stopSpeaking();
  const s = store.get(), tema = A.comoTema(a), aqui = () => abrirAtajo(a, ctx);
  const best = s.temario?.best?.[a.id], dicho = s.temario?.say?.[a.id];
  const antes = A.ATAJOS[a.n - 1], sigue = A.ATAJOS[a.n + 1];
  const temas = a.topics.map(T.topicById).filter(Boolean);
  // v108: como una lección: primero unir frases, después las preguntas de varias formas.
  const probar = () => [T.matchItem(tema), ...T.withKinds(A.preguntas(a))];
  mount(h('div.screen.grammar.temario.atajo', {},
    h('div.topbar', {}, h('button.icon', { 'aria-label': 'Volver', onclick: () => { stopSpeaking(); ui.nivel = a.level; ctx.volver(); } }, '←'), h('h2', {}, `${a.icon} Atajo ${a.n + 1}`)),
    h('p.muted', {}, `Nivel ${a.level} · ${a.n + 1} de ${A.ATAJOS.length}`,
      best != null ? h('span', { class: best >= T.PASS ? 'good' : '' }, ` · su mejor nota: ${best >= T.PASS ? '✓ ' : ''}${pct(best)}`) : null,
      dicho != null ? h('span', { class: dicho >= T.PASS ? 'good' : '' }, ` · dicha: ${pct(dicho)}`) : null),
    ...fichaAtajo(a),
    h('button.primary.wide', { onclick: () => runQuiz({ title: a.title, items: probar(), topic: tema, back: aqui, startChat: ctx.startChat, otra: probar, cierre: ['🌟 ¡Atajo dominado!', 'Lea otra vez el truco y repita.'] }) }, '✍ Probarlo'),
    h('button.wide', { onclick: () => runSay({ topic: tema, back: aqui, startChat: ctx.startChat }) }, '🎤 Dígalo usted'),
    ctx.startChat ? h('button.wide', { onclick: () => ctx.startChat(T.practiceMission(tema)) }, '🗣 Charlar usando esto') : null,
    temas.map(t => h('button.wide', { onclick: () => topicScreen(t, { back: aqui, startChat: ctx.startChat }) }, `📖 El tema completo: ${t.title.split(' → ')[0]}`)),
    h('div.row.topic-nav', {},
      antes ? h('button.small', { onclick: () => abrirAtajo(antes, ctx) }, '← Anterior') : h('span'),
      sigue ? h('button.small', { onclick: () => abrirAtajo(sigue, ctx) }, 'Siguiente →') : h('span'))));
}

// La ficha del truco: el gancho, cómo se usa, ejemplos y el error típico. La usa también el desafío diario.
export function fichaAtajo(a) {
  return [
    h('div.card.gancho', {}, h('b.gancho-titulo', {}, a.title), h('p.gancho-frase', {}, a.g)),
    h('div.card', {}, h('b', {}, 'Cómo se usa'), h('ul.pasos', {}, a.how.map(x => h('li', {}, x)))),
    h('div.card', {}, h('b', {}, 'Ejemplos'), h('ul.examples', {}, a.ex.map(([en, es]) => h('li', {}, oir(en), ' ', h('b', {}, en), h('br'), h('small.muted', {}, es))))),
    h('div.card.traps', {}, h('b', {}, '⚠ Ojo'), h('div.trap', {}, h('div', {}, h('s.bad', {}, a.ojo[0]), ' → ', h('b.good', {}, a.ojo[1]), ' ', oir(a.ojo[1])), h('small.muted', {}, a.ojo[2]))),
  ];
}

function mapaScreen(ctx) {
  stopSpeaking();
  const lista = h('div.mapa', {});
  const pintar = q => {
    const filas = A.buscarMapa(q);
    fill(lista, filas.length ? filas.map(([es, en, ej]) => h('button.mapa-fila', { onclick: () => say(ej) },
      h('span', {}, es), h('span.mapa-en', {}, h('b', {}, en), h('small', {}, '🔊 ', ej)))) : h('p.muted', {}, 'No está en el mapa. Pruebe con otra palabra: «había», «tengo que», «ojalá»…'));
  };
  pintar('');
  mount(h('div.screen.grammar', {},
    h('div.topbar', {}, h('button.icon', { 'aria-label': 'Volver', onclick: () => { stopSpeaking(); ctx.volver(); } }, '←'), h('h2', {}, '🗺 El Mapa')),
    h('p.muted', {}, 'Busque lo que quiere decir en español y vea qué pieza va en inglés. Toque una fila para oír el ejemplo.'),
    h('input.text-input', { type: 'search', placeholder: 'había, tengo que, ojalá, hace…', 'aria-label': 'Buscar en el mapa', oninput: e => pintar(e.target.value) }),
    lista));
}
