// Pantalla de «Dígalo sencillo» (v71, contenido en sencillo.js): frases cortas y decirlo con otras palabras.
// Regla de la app: primero responde usted (con la voz o escribiendo); el ejemplo y la revisión salen DESPUÉS.
import * as store from './store.js';
import { chatJson, hasAI } from './llm.js';
import * as P from './prompts.js';
import { h, mount, toast, progressBar, buzz, spinner } from './ui.js';
import { stopSpeaking } from './speech.js';
import * as S from './sencillo.js';
import { fill, listen, topbar, record, composer, fixesCard, cleanLines, linesCard, said, noAI } from './tecnicasmasscreen.js';

const bestKey = mode => `sencillo:${mode}`;

export function sencilloStart(back) {
  const best = store.get().tecnicas.best;
  return [h('div.packs', {}, S.MODES.map(m => h('button.pack', { onclick: () => runSencillo(m.id, back) },
    h('span.pack-icon', {}, m.icon),
    h('span.pack-body', {}, h('span.pack-name', {}, m.name), h('small.muted', {}, `${m.sub} · ${S.ROUND_SIZE} por ronda`)),
    h('small.muted', {}, best[bestKey(m.id)] ? `✓ ${best[bestKey(m.id)]}/${S.ROUND_SIZE}` : ''))))];
}

// Las piezas para armar la respuesta (no la respuesta).
function kitCard(mode, open) {
  const body = mode === 'rodeo'
    ? [h('ul.tec-how', {}, S.SAY_RULES.map(r => h('li', {}, r))),
      h('div.chips', {}, S.SAY_KIT.map(([en, es]) => h('span.chip', { title: es }, en))),
      h('small.muted', {}, S.SAY_KIT.map(([en, es]) => `${en} = ${es}`).slice(0, 3).join(' · '))]
    : [h('ul.tec-how', {}, S.CUT_RULES.map(r => h('li', {}, r))),
      h('div.chips', {}, S.CUT_LINKS.map(([en, es]) => h('span.chip', { title: es }, `${en} · ${es}`)))];
  return h('details.card.kit', { open: open ? true : null }, h('summary', {}, h('b', {}, '🧩 Sus piezas para armar la frase')), body);
}

function checkLines(mode, c) {
  const ok = t => h('p.good', {}, '✓ ', t);
  const no = t => h('p.bad', {}, '✗ ', t);
  const info = t => h('p.muted', {}, '· ', t);
  if (mode === 'rodeo') return [
    c.saidWord ? no('Dijo la palabra en inglés: el reto es describirla sin decirla.') : ok('No dijo la palabra.'),
    c.usedFrame ? ok('La describió.') : no('Empiece con «It\'s a thing you use to…», «It\'s the person who…» o «It\'s a place where…».'),
    c.count >= 5 ? null : no('Muy corta: diga para qué sirve, cómo es o a qué se parece.')];
  return [
    c.chunks >= 2 ? ok(`La partió en ${c.chunks} frases.`) : no('Salió una sola frase larga: córtela con and, but o so.'),
    c.longest <= S.MAX_CHUNK ? ok(`Ninguna pasa de ${S.MAX_CHUNK} palabras.`) : no(`Un pedazo tiene ${c.longest} palabras: pártalo en dos.`),
    c.links.length ? ok(`Unió las ideas con: ${c.links.join(', ')}.`) : info('No usó palabras para unir (and, but, so…): con ellas se oye más natural.'),
    c.total >= 6 ? null : no('Muy corta: diga toda la idea, aunque sea en frases simples.')];
}

function runSencillo(mode, back) {
  stopSpeaking();
  const m = S.modeById(mode);
  const items = S.pickRound(mode === 'rodeo' ? S.WORDS : S.IDEAS).map(x => ({ ...x, said: '', ok: false }));
  const screen = h('div.screen.drill.tecnica', {});
  mount(screen);
  let box = null;
  const leave = () => { box?.stop(); stopSpeaking(); back(); };

  function ask(i) {
    const it = items[i];
    fill(screen,
      topbar(`${m.icon} ${m.name}`, leave, '✕'),
      progressBar(i / items.length),
      h('p.muted.drill-step', {}, `${i + 1} de ${items.length}`),
      mode === 'rodeo'
        ? h('div.card.tec-topic', {}, h('small.muted', {}, 'Está hablando y no le sale esta palabra en inglés:'), h('b', {}, it.es),
          h('p.muted', {}, 'Descríbala en inglés para que la otra persona adivine cuál es.'))
        : h('div.card.tec-topic', {}, h('small.muted', {}, 'Esto es lo que usted quiere decir:'), h('b', {}, it.es),
          h('p.muted', {}, 'Dígalo en inglés con frases cortas. No lo traduzca palabra por palabra.')),
      kitCard(mode, i === 0),
      h('small.muted', {}, '🙋 Primero usted. Después le muestro una forma sencilla de decirlo.'),
      (box = composer({ rows: 3, pauseMs: 5000, placeholder: 'O escríbalo en inglés…', sendLabel: 'Listo', onSend: v => answered(i, v) })).el);
  }

  function answered(i, text) {
    const it = items[i];
    it.said = text;
    const c = mode === 'rodeo' ? S.sayCheck(text, it) : S.cutCheck(text);
    it.ok = c.ok;
    if (c.ok) buzz('good');
    const last = i + 1 >= items.length;
    fill(screen,
      topbar(`${m.icon} ${m.name}`, leave, '✕'),
      progressBar((i + 1) / items.length),
      h('div.card.tec-topic', {}, h('small.muted', {}, mode === 'rodeo' ? 'La palabra' : 'La idea'), h('b', {}, it.es)),
      said(text),
      h('div.card', {}, checkLines(mode, c)),
      mode === 'rodeo' ? h('div.card', {}, h('small.muted', {}, 'En inglés se dice'), h('div', {}, h('b', {}, it.word), ' ', listen(it.word))) : null,
      linesCard('Una forma sencilla de decirlo (ahora que ya respondió)', it.model),
      h('button.wide', { onclick: () => ask(i) }, '🔁 Decirlo otra vez, más sencillo'),
      h('button.primary.wide', { onclick: () => (last ? finish() : ask(i + 1)) }, last ? 'Ver mi ronda' : 'Siguiente'));
  }

  async function finish() {
    const good = items.filter(x => x.ok).length;
    record('sencillo');
    store.update(s => { s.tecnicas.best[bestKey(mode)] = Math.max(s.tecnicas.best[bestKey(mode)] || 0, good); });
    buzz('star');
    const ai = h('div');
    const models = items.flatMap(x => x.model);
    fill(screen,
      topbar(`${m.icon} ${m.name}`, back),
      h('div.card.center', {}, h('b', {}, `${good} de ${items.length} bien armadas`),
        h('p.muted', {}, good === items.length ? '¡Así se habla sin trabarse!' : 'Las que no salieron, repítalas mañana: cada vez se arma más rápido.')),
      h('div.card.self-log', {}, h('b', {}, 'Lo que usted dijo'),
        items.map(x => h('p', {}, h('small.muted', {}, `${x.ok ? '✓' : '✗'} ${x.es}`), h('br'), x.said))),
      hasAI() ? ai : noAI(),
      linesCard('Las formas sencillas de esta ronda', models, { save: '📒 Llevarlas al repaso', source: 'sencillo' }),
      h('button.wide', { onclick: () => runSencillo(mode, back) }, 'Otra ronda'),
      h('button.wide', { onclick: back }, 'Volver'));
    if (!hasAI()) return;
    fill(ai, spinner('Revisando su ronda…'));
    try {
      const r = await chatJson('simple', P.simpleMessages({ mode, items, rankId: store.get().rank }), { temperature: 0.4, maxTokens: 1200 });
      fill(ai,
        r.good ? h('p.good', {}, '👍 ', r.good) : null,
        r.tip ? h('div.card', {}, h('b', {}, '🎯 Para la próxima'), h('p', {}, r.tip)) : null,
        fixesCard(r.fixes),
        linesCard('Lo suyo, dicho sencillo y natural', cleanLines(r.versions), { save: '📒 Llevarlas al repaso', source: 'sencillo' }));
    } catch (e) { fill(ai, h('p.bad', {}, e.message)); toast(e.message, 'bad'); }
  }

  ask(0);
}
