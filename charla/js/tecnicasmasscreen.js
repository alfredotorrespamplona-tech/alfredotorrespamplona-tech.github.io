// Pantallas de las técnicas nuevas (v52, contenido en tecnicasmas.js): Enséñelo (Feynman), Telaraña de palabras,
// Conversación consigo mismo, Pensar en inglés y los Microdescansos de 10 segundos.
// Regla de todas: primero responde usted (con la voz o escribiendo); la IA corrige y da ejemplos solo DESPUÉS.
import * as store from './store.js';
import { chatJson, hasAI } from './llm.js';
import * as P from './prompts.js';
import { h, mount, toast, progressBar, setText, buzz, spinner } from './ui.js';
import { speak, stopSpeaking, Listener, canListen } from './speech.js';
import { addVocab } from './words.js';
import { rankById } from './data.js';
import * as T from './temario.js';
import { MIL_WORDS } from './milwords.js';
import { topicScreen } from './temarioscreen.js';
import * as M from './tecnicasmas.js';

const fill = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter(k => k != null && k !== false));
const say = (t, rate = 0.9) => speak(t, { rate });
const listen = (text, rate = 0.9, label = '🔊') => h('button.tiny', { 'aria-label': 'Escuchar', onclick: () => say(text, rate) }, label);
const topbar = (title, onBack, icon = '←') => h('div.topbar', {}, h('button.icon', { 'aria-label': icon === '✕' ? 'Salir' : 'Volver', onclick: onBack }, icon), h('h2', {}, title));
const code = () => rankById(store.get().rank).code;
const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function record(id) {
  store.update(s => {
    s.tecnicas.done[id] = (s.tecnicas.done[id] || 0) + 1;
    s.activity = store.logInto(s.activity, 'tecnica');
  });
}

// Hablar o escribir la respuesta: lo que se oye se suma al cuadro (se puede corregir) y se envía con «Listo».
function composer({ placeholder = 'O escríbalo en inglés…', rows = 3, pauseMs = 6000, onSend, sendLabel = 'Listo', micLabel = '🎤 Hablar' }) {
  const listener = new Listener();
  const area = h('textarea.tec-notes', { rows, placeholder, autocapitalize: 'sentences', spellcheck: 'false' });
  const live = h('small.muted', {}, '');
  const mic = h('button.primary', { onclick: async () => {
    if (!canListen) { toast('Este navegador no reconoce voz: escríbalo.', 'bad'); area.focus(); return; }
    if (listener.active) { listener.stop(); return; }
    stopSpeaking();
    setText(mic, '⏹ Listo'); mic.classList.add('recording');
    live.textContent = 'Escuchando…';
    try {
      const r = await listener.start({ lang: store.get().settings.targetLang, firstWordMs: 20000, pauseMs,
        onInterim: t => { live.textContent = String(t).split(/\s+/).slice(-14).join(' '); } });
      if (r.text) area.value = (area.value.trim() ? area.value.trim() + ' ' : '') + r.text;
      live.textContent = r.text ? '' : 'No se escuchó nada. Intente otra vez.';
    } catch (e) { live.textContent = e.message; }
    finally { setText(mic, micLabel); mic.classList.remove('recording'); }
  } }, micLabel);
  const send = h('button', { onclick: () => {
    const v = area.value.trim();
    if (!v) { toast('Primero responda usted: hable o escriba, como le salga.'); return; }
    listener.abort();
    onSend(v);
  } }, sendLabel);
  return { el: h('div.say-controls', {}, h('div.row', {}, mic, send), live, area), stop: () => listener.abort() };
}

const fixesCard = fixes => (fixes || []).length ? h('div.card', {}, h('b', {}, 'Para decirlo mejor'), fixes.filter(f => f?.better).map(f => h('div.trap', {},
  h('div', {}, f.said ? [h('s.bad', {}, f.said), ' → '] : null, h('b.good', {}, f.better), ' ', listen(f.better)), f.why ? h('small.muted', {}, f.why) : null))) : null;
const cleanLines = list => (Array.isArray(list) ? list : []).filter(v => v?.en).map(v => ({ en: String(v.en), es: String(v.es || ''), role: v.role }));
function linesCard(title, lines, { save = '', source = 'tecnicas' } = {}) {
  if (!lines.length) return null;
  return h('div.card', {}, h('b', {}, title),
    lines.map(v => h('p', {}, listen(v.en), ' ', v.en, v.es ? [h('br'), h('small.muted', {}, v.es)] : null)),
    save ? h('button.small', { onclick: e => {
      let n = 0;
      for (const v of lines) if (v.es && addVocab({ text: v.en, translation: v.es, type: 'Phrase', source })) n++;
      toast(n ? `${n} al repaso` : 'Ya estaban en su repaso', n ? 'good' : '');
      e.currentTarget.disabled = true;
    } }, save) : null);
}
const said = text => h('div.card.said-card', {}, h('small.muted', {}, '🗣 Usted dijo'), h('p', {}, `«${text}»`));
const noAI = () => h('p.muted', {}, 'Con su clave de IA (Ajustes), la IA revisa lo que dijo y le da una versión natural. Sin clave, use la revisión de abajo.');

// =====================================================================================
// Enséñelo (método Feynman)
// =====================================================================================
// startChat(misión): abre una charla para usar el tema (la pone app.js).
export function ensenarStart(back, startChat = null) {
  const c = code();
  const topics = T.levelTopics(c);
  const words = M.webWords(MIL_WORDS, c, store.get().vocab);
  const word = words.length ? words[Math.floor(Math.random() * words.length)] : null;
  return [
    h('div.section-head', {}, h('h2', {}, `Un tema de ${c}`)),
    h('div.packs', {}, topics.map(t => h('button.pack', { onclick: () => runEnsenar({ kind: 'topic', topic: t, back, startChat }) },
      h('span.pack-icon', {}, t.icon),
      h('span.pack-body', {}, h('span.pack-name', {}, t.title), h('small.muted', {}, (store.get().tecnicas.best[`ensenar:${t.id}`] ? '✓ ya lo explicó' : 'explíquelo con sus palabras')))))),
    word ? h('div', {}, h('div.section-head', {}, h('h2', {}, 'O una palabra')),
      h('button.pack', { onclick: () => runEnsenar({ kind: 'word', word, back, startChat }) },
        h('span.pack-icon', {}, '🔤'), h('span.pack-body', {}, h('span.pack-name', {}, word.en), h('small.muted', {}, word.es)))) : null,
  ];
}

function runEnsenar({ kind, topic = null, word = null, back, startChat = null }) {
  stopSpeaking();
  const screen = h('div.screen.drill.tecnica', {});
  mount(screen);
  const subject = kind === 'topic' ? topic.title : word.en;
  const aiSubject = kind === 'topic' ? `${topic.title.split(' → ')[1] || topic.title} (${topic.ai})` : `${word.en} (${word.es})`;
  const guide = kind === 'topic' ? M.TEACH_GUIDE : M.TEACH_WORDS_GUIDE;
  let box = null;
  const leave = () => { box?.stop(); stopSpeaking(); back(); };

  fill(screen,
    topbar('🧑‍🏫 Enséñelo', leave, '✕'),
    h('div.card.tec-topic', {}, h('small.muted', {}, 'Explíqueselo a un niño de 10 años'), h('b', {}, subject),
      kind === 'word' ? h('div', {}, listen(word.en), ' ', h('small.muted', {}, word.es)) : null),
    h('div.card', {}, h('b', {}, 'Su explicación tiene que decir:'), h('ol.tec-how', {}, guide.map(g => h('li', {}, g)))),
    h('p.muted', {}, 'Hable en inglés sencillo, como le salga. Si se traba, siga: ese punto es lo que le falta repasar.'),
    (box = composer({ rows: 6, pauseMs: 8000, placeholder: 'O escriba su explicación en inglés…', sendLabel: 'Listo, revisar', onSend: text => review(text) })).el);

  async function review(text) {
    record('ensenar');
    store.update(s => { s.tecnicas.best[`ensenar:${kind === 'topic' ? topic.id : word.en}`] = 1; });
    buzz('star');
    const ai = h('div');
    fill(screen,
      topbar('🧑‍🏫 Enséñelo', back),
      h('div.card.tec-topic', {}, h('small.muted', {}, 'Usted explicó'), h('b', {}, subject)),
      said(text),
      hasAI() ? ai : [noAI(), selfCheck()],
      kind === 'topic' ? h('button.wide', { onclick: () => topicScreen(topic, { back: () => runEnsenar({ kind, topic, word, back, startChat }), startChat: startChat || (() => toast('Abra la charla desde el mapa o desde su ruta.')) }) }, '📖 Repasar el tema') : null,
      h('button.wide', { onclick: () => runEnsenar({ kind, topic, word, back, startChat }) }, 'Explicarlo otra vez'),
      h('button.wide', { onclick: back }, 'Volver'));
    if (!hasAI()) return;
    fill(ai, spinner('Leyendo su explicación…'));
    try {
      const r = await chatJson('feynman', P.feynmanMessages({ subject: aiSubject, kind, text, rankId: store.get().rank }), { temperature: 0.4, maxTokens: 1000 });
      const check = r.check?.q ? r.check : null;
      fill(ai,
        r.clear ? h('p.good', {}, '👍 ', r.clear) : null,
        r.gap ? h('div.card', {}, h('b', {}, '🕳 Donde se trabó (su hueco)'), h('p', {}, r.gap)) : null,
        fixesCard(r.fixes),
        linesCard('Su explicación, dicha de forma natural', cleanLines(r.version), { save: '📒 Llevarla al repaso', source: 'ensenar' }),
        check ? checkCard(check) : null);
    } catch (e) { fill(ai, h('p.bad', {}, e.message), selfCheck()); }
  }

  // Sin IA: usted mismo revisa si cubrió cada punto; después ve los ejemplos del tema.
  function selfCheck() {
    const examples = kind === 'topic' ? topic.ex.slice(0, 3) : word.example ? [[word.example, word.exampleEs]] : [];
    return [h('div.card', {}, h('b', {}, '¿Dijo cada cosa?'),
      guide.map(g => h('label.check-row', {}, h('input', { type: 'checkbox' }), ' ', g)),
      h('small.muted', {}, 'Lo que no marcó es su hueco: repáselo y vuelva a explicarlo mañana.')),
    examples.length ? linesCard('Ejemplos para comparar (ahora que ya respondió)', examples.map(([en, es]) => ({ en, es }))) : null];
  }

  // La pregunta para comprobar el hueco: usted responde primero y después ve la respuesta.
  function checkCard(check) {
    const out = h('div');
    const card = h('div.card', {}, h('b', {}, '❓ Compruébelo: responda usted primero'),
      h('p', {}, listen(check.q), ' ', check.q, check.es ? [h('br'), h('small.muted', {}, check.es)] : null), out);
    const b = composer({ rows: 2, pauseMs: 4000, sendLabel: 'Ver si acerté', onSend: ans => {
      fill(out, said(ans), h('div.correction.better', {}, h('small', {}, 'Respuesta'), h('div', {}, check.answer, ' ', listen(check.answer)), check.answer_es ? h('small.muted', {}, check.answer_es) : null));
    } });
    out.appendChild(b.el);
    return card;
  }
}

// =====================================================================================
// Telaraña de palabras
// =====================================================================================
export function telaranaStart(back) {
  const words = M.webWords(MIL_WORDS, code(), store.get().vocab);
  const pick = shuffle(words).slice(0, 6);
  const own = h('input', { placeholder: 'O escriba una palabra en inglés…', autocomplete: 'off', spellcheck: 'false' });
  return [
    h('div.section-head', {}, h('h2', {}, `Palabras de su nivel (${code()})`)),
    h('div.packs', {}, pick.map(w => h('button.pack', { onclick: () => runTelarana(w, back) },
      h('span.pack-icon', {}, '🕸'), h('span.pack-body', {}, h('span.pack-name', {}, w.en), h('small.muted', {}, w.es))))),
    h('div.row', {}, own, h('button.small', { onclick: () => {
      const en = own.value.trim();
      if (!en) return;
      const found = words.find(w => w.en.toLowerCase() === en.toLowerCase());
      runTelarana(found || { en, es: '', example: '', exampleEs: '' }, back);
    } }, 'Usar esta')),
  ];
}

function runTelarana(word, back) {
  stopSpeaking();
  const screen = h('div.screen.drill.tecnica', {});
  mount(screen);
  const STEPS = [
    { key: 'links', title: '1 · Sus conexiones', how: 'Diga 3 o 4 palabras o expresiones que conecte con esta palabra (lo que se le venga a la cabeza). Si una no le sale en inglés, dígala en español.', rows: 2, ph: 'Por ejemplo, palabras separadas por comas…' },
    { key: 'memory', title: '2 · Su recuerdo', how: 'Una frase en inglés sobre dónde la vio, cuándo la aprendió o dónde la usaría usted.', rows: 2, ph: 'Una frase suya…' },
    { key: 'story', title: '3 · Su mini historia', how: 'Cuente una mini historia de 2 o 3 frases con la palabra y al menos dos de sus conexiones.', rows: 4, ph: 'Su historia en inglés…' },
  ];
  const got = {};
  let box = null;
  const leave = () => { box?.stop(); stopSpeaking(); back(); };
  const head = () => h('div.card.tec-topic', {}, h('small.muted', {}, 'Palabra'), h('b', {}, word.en), ' ', listen(word.en), word.es ? h('small.muted', {}, word.es) : null);

  function step(i) {
    const st = STEPS[i];
    fill(screen,
      topbar('🕸 Telaraña de palabras', leave, '✕'),
      progressBar(i / STEPS.length),
      head(),
      STEPS.slice(0, i).map(p => h('p.muted', {}, h('b', {}, `${p.title}: `), got[p.key])),
      h('div.card', {}, h('b', {}, st.title), h('p', {}, st.how)),
      (box = composer({ rows: st.rows, placeholder: st.ph, pauseMs: 5000, sendLabel: i + 1 < STEPS.length ? 'Siguiente' : 'Listo, revisar', onSend: v => { got[st.key] = v; i + 1 < STEPS.length ? step(i + 1) : review(); } })).el);
  }

  async function review() {
    record('telarana');
    buzz('star');
    const links = M.splitLinks(got.links);
    const c = M.webCheck({ word: word.en, links, story: got.story });
    const ai = h('div');
    fill(screen,
      topbar('🕸 Telaraña de palabras', back),
      head(),
      h('div.card', {}, h('b', {}, 'Su telaraña'),
        h('p', {}, h('b', {}, 'Conexiones: '), links.join(' · ')),
        h('p', {}, h('b', {}, 'Recuerdo: '), got.memory),
        h('p', {}, h('b', {}, 'Historia: '), got.story),
        h('p', { class: c.ok ? 'good' : 'warn' }, c.ok ? '✅ Usó la palabra y sus conexiones en la historia.'
          : `${c.usedWord ? '✓ Usó la palabra.' : '⚠ La palabra no salió en la historia.'} ${c.usedLinks >= 2 ? '✓ Usó sus conexiones.' : '⚠ Use al menos dos de sus conexiones.'}`)),
      word.example ? linesCard('Así se usa (ahora que ya la armó usted)', [{ en: word.example, es: word.exampleEs }]) : null,
      h('button.small', { onclick: e => {
        const ok = addVocab({ text: word.en, translation: word.es || links.join(', '), type: 'Word', source: 'telarana', context: got.memory });
        toast(ok ? '📒 Guardada con su recuerdo: la verá en el repaso' : 'Ya estaba en su repaso', ok ? 'good' : '');
        e.currentTarget.disabled = true;
      } }, '📒 Guardarla con su recuerdo'),
      hasAI() ? ai : noAI(),
      h('button.wide', { onclick: back }, 'Otra palabra'));
    if (!hasAI()) return;
    fill(ai, spinner('Revisando su telaraña…'));
    try {
      const r = await chatJson('web', P.webMessages({ word: word.en, meaning: word.es, links: got.links, memory: got.memory, story: got.story, rankId: store.get().rank }), { temperature: 0.4, maxTokens: 900 });
      fill(ai,
        r.good ? h('p.good', {}, '👍 ', r.good) : null,
        fixesCard(r.fixes),
        linesCard(`Expresiones útiles con «${word.en}»`, cleanLines(r.web), { save: '📒 Llevarlas al repaso', source: 'telarana' }),
        linesCard('Su historia, dicha de forma natural', cleanLines(r.story)));
    } catch (e) { fill(ai, h('p.bad', {}, e.message)); }
  }

  step(0);
}

// =====================================================================================
// Conversación consigo mismo
// =====================================================================================
export function consigoStart(back) {
  const best = store.get().tecnicas.best;
  return [h('div.packs', {}, M.selfForLevel(code()).map(x => h('button.pack', { onclick: () => runConsigo(x, back) },
    h('span.pack-icon', {}, x.icon),
    h('span.pack-body', {}, h('span.pack-name', {}, x.title), h('small.muted', {}, `${x.roles[0]} y ${x.roles[1]} · ${x.level}`)),
    h('small.muted', {}, best[`consigo:${x.id}`] ? '✓' : ''))))];
}

function runConsigo(sit, back) {
  stopSpeaking();
  const screen = h('div.screen.drill.tecnica', {});
  mount(screen);
  const turns = sit.turns.map(t => ({ ...t, said: '' }));
  let box = null;
  const leave = () => { box?.stop(); stopSpeaking(); back(); };

  function turn(i) {
    const t = turns[i];
    fill(screen,
      topbar(`🚿 ${sit.title}`, leave, '✕'),
      progressBar(i / turns.length),
      h('p.muted.drill-step', {}, `Turno ${i + 1} de ${turns.length}`),
      turns.slice(0, i).length ? h('div.card.self-log', {}, turns.slice(0, i).map(x => h('p', {}, h('b', {}, `${sit.roles[x.role]}: `), x.said))) : null,
      h('div.card.tec-topic', { class: t.role ? 'role-b' : 'role-a' }, h('small.muted', {}, 'Ahora usted es'), h('b', {}, sit.roles[t.role]),
        h('p', {}, t.do)),
      h('small.muted', {}, '🙋 Las frases las arma usted. Al final le muestro cómo podría sonar.'),
      (box = composer({ rows: 2, pauseMs: 4000, placeholder: `Lo que dice ${sit.roles[t.role].toLowerCase()}, en inglés…`, sendLabel: i + 1 < turns.length ? 'Siguiente turno' : 'Terminar',
        onSend: v => { t.said = v; i + 1 < turns.length ? turn(i + 1) : finish(); } })).el);
  }

  async function finish() {
    record('consigo');
    store.update(s => { s.tecnicas.best[`consigo:${sit.id}`] = 1; });
    buzz('star');
    const ai = h('div');
    fill(screen,
      topbar(`🚿 ${sit.title}`, back),
      h('div.card.self-log', {}, h('b', {}, 'Su conversación'), turns.map(x => h('p', {}, h('b', {}, `${sit.roles[x.role]}: `), x.said))),
      hasAI() ? ai : [noAI(), h('div.card', {}, h('b', {}, '¿Qué papel le costó más?'),
        h('div.row', {}, sit.roles.map(r => h('button.small', { onclick: () => toast(`Ahí está su hueco: practique otra vez el papel de ${r.toLowerCase()}.`) }, r))))],
      h('button.wide', { onclick: () => runConsigo(sit, back) }, 'Otra vez'),
      h('button.wide', { onclick: back }, 'Otra situación'));
    if (!hasAI()) return;
    fill(ai, spinner('Revisando su conversación…'));
    try {
      const r = await chatJson('selftalk', P.selfTalkMessages({ situation: sit.title, roles: sit.roles, turns, rankId: store.get().rank }), { temperature: 0.4, maxTokens: 1200 });
      const dialogue = cleanLines(r.dialogue);
      const harder = r.harder === 0 || r.harder === 1 ? sit.roles[r.harder] : '';
      fill(ai,
        r.good ? h('p.good', {}, '👍 ', r.good) : null,
        harder ? h('div.card', {}, h('b', {}, `🕳 Le costó más: ${harder}`), r.harder_why ? h('p', {}, r.harder_why) : null) : null,
        fixesCard(r.fixes),
        dialogue.length ? h('div.card', {}, h('b', {}, 'Así podría sonar'),
          dialogue.map(v => h('p', {}, h('b', {}, `${sit.roles[v.role] || ''}: `), listen(v.en), ' ', v.en, v.es ? [h('br'), h('small.muted', {}, v.es)] : null)),
          h('button.small', { onclick: async () => { for (const v of dialogue) await speak(v.en, { rate: 0.9 }); } }, '🔊 Oír toda la conversación')) : null);
    } catch (e) { fill(ai, h('p.bad', {}, e.message)); }
  }

  turn(0);
}

// =====================================================================================
// Pensar en inglés
// =====================================================================================
export function pensarStart(back) {
  const t = store.get().tecnicas;
  const streak = M.pensarStreak(t.pensar, store.todayIso());
  return [
    h('div.card.center', {}, h('div.big-score', {}, `${Math.min(streak, M.PENSAR_GOAL_DAYS)}/${M.PENSAR_GOAL_DAYS}`),
      h('p', {}, streak >= M.PENSAR_GOAL_DAYS ? '🌟 ¡21 días seguidos! Siga: ya está pensando en inglés.' : streak ? `${streak} ${streak === 1 ? 'día seguido' : 'días seguidos'}. No corte la cadena.` : 'Empiece hoy su cadena de 21 días.')),
    h('div.packs', {}, M.PENSAR_MODES.map(m => h('button.pack', { onclick: () => runPensar(m, back) },
      h('span.pack-icon', {}, m.icon),
      h('span.pack-body', {}, h('span.pack-name', {}, m.name), h('small.muted', {}, m.how)),
      h('small.muted', {}, M.bestOf(t.pensarRes, m.id) ? `marca: ${M.bestOf(t.pensarRes, m.id)}` : '')))),
  ];
}

function runPensar(mode, back) {
  stopSpeaking();
  const screen = h('div.screen.drill.tecnica', {});
  mount(screen);
  const listener = new Listener();
  let timer = null;
  const stop = () => { clearInterval(timer); listener.abort(); };
  const leave = () => { stop(); back(); };
  const best = M.bestOf(store.get().tecnicas.pensarRes, mode.id);
  const clock = h('div.tec-clock', {}, `0:${M.PENSAR_SECONDS}`);
  const live = h('p.muted.tec-live', {}, '');
  const typed = canListen ? null : h('textarea.tec-notes', { rows: 4, placeholder: 'Sin micrófono: escriba rápido, sin corregir…', disabled: true });
  const startBtn = h('button.primary.wide', { onclick: () => go() }, canListen ? `🎤 Empezar (${M.PENSAR_SECONDS} s)` : `⏱ Empezar (${M.PENSAR_SECONDS} s)`);
  fill(screen,
    topbar(`${mode.icon} ${mode.name}`, leave, '✕'),
    h('div.card', {}, h('p', {}, mode.how), best ? h('small.muted', {}, `Su marca: ${best} palabras. ¡Supérela!`) : null),
    h('details.tec-frame', {}, h('summary', {}, 'Si no sabe cómo empezar'), h('p', {}, mode.starter)),
    clock, startBtn, live, typed);

  async function go() {
    startBtn.remove();
    buzz('tap');
    const t0 = performance.now();
    let finished = false;
    const end = () => { if (finished) return; finished = true; clearInterval(timer); if (canListen) listener.stop(); else done(typed.value); };
    clock.after(h('button.wide', { onclick: end }, '⏹ Terminar'));
    if (typed) { typed.disabled = false; typed.focus(); }
    timer = setInterval(() => {
      const left = Math.max(0, M.PENSAR_SECONDS - (performance.now() - t0) / 1000);
      setText(clock, `0:${String(Math.ceil(left)).padStart(2, '0')}`);
      clock.classList.toggle('low', left <= 10);
      if (left <= 0) end();
    }, 200);
    if (!canListen) return;
    try {
      const r = await listener.start({ lang: store.get().settings.targetLang, firstWordMs: (M.PENSAR_SECONDS + 10) * 1000, pauseMs: (M.PENSAR_SECONDS + 10) * 1000,
        onInterim: t => { live.textContent = String(t).split(/\s+/).slice(-14).join(' '); } });
      finished = true;
      clearInterval(timer);
      if (screen.isConnected) done(r.text);
    } catch (e) { clearInterval(timer); toast(e.message, 'bad'); }
  }

  async function done(text) {
    const words = M.countWords(text);
    const record_ = words > best;
    store.update(s => {
      const t = s.tecnicas;
      t.pensar = M.addPensarDay(t.pensar, store.todayIso());
      t.pensarRes = [...t.pensarRes, { mode: mode.id, words, at: Date.now() }].slice(-60);
      t.done.pensar = (t.done.pensar || 0) + 1;
      s.activity = store.logInto(s.activity, 'tecnica');
    });
    buzz('star');
    const streak = M.pensarStreak(store.get().tecnicas.pensar, store.todayIso());
    const ai = h('div');
    fill(screen,
      topbar(`${mode.icon} ${mode.name}`, back),
      h('div.card.center', {}, h('div.big-score', {}, String(words)), h('p', {}, 'palabras en 30 segundos'),
        h('p', { class: record_ ? 'good' : 'muted' }, record_ && best ? `🌟 ¡Nueva marca! Antes: ${best}.` : record_ ? 'Esa es su primera marca.' : `Su marca es ${best}. Mañana intente superarla.`),
        h('p.muted', {}, `Día ${Math.min(streak, M.PENSAR_GOAL_DAYS)} de ${M.PENSAR_GOAL_DAYS}.`)),
      text ? said(text) : null,
      text && hasAI() ? h('button.primary.wide', { onclick: e => aiReview(e.currentTarget) }, '🧑‍🏫 Que la IA revise lo que dije') : null,
      ai,
      h('button.wide', { onclick: () => runPensar(mode, back) }, 'Otra vez'),
      h('button.wide', { onclick: back }, 'Volver'));

    async function aiReview(btn) {
      btn.disabled = true;
      fill(ai, spinner('Revisando…'));
      try {
        const r = await chatJson('think', P.thinkMessages({ mode: `${mode.name}: ${mode.how}`, text, rankId: store.get().rank }), { temperature: 0.4, maxTokens: 700 });
        btn.remove();
        fill(ai,
          r.good ? h('p.good', {}, '👍 ', r.good) : null,
          fixesCard(r.fixes),
          linesCard('Palabras que le pueden servir', cleanLines(r.words), { save: '📒 Llevarlas al repaso', source: 'pensar' }),
          r.tip ? h('p.muted', {}, '💡 ', r.tip) : null);
      } catch (e) { btn.disabled = false; fill(ai, h('p.bad', {}, e.message)); }
    }
  }
}

// =====================================================================================
// Microdescansos de 10 segundos (en el dictado, la sombra, «Adivine el final» y «De memoria»)
// =====================================================================================
export function gapToggle() {
  const on = store.get().tecnicas.gaps !== false;
  const box = h('input', { type: 'checkbox', checked: on ? true : null });
  box.onchange = () => { store.update(s => { s.tecnicas.gaps = box.checked; }); toast(box.checked ? 'Microdescansos encendidos' : 'Microdescansos apagados'); };
  return [h('label.card.check-row', {}, box, ' ', h('b', {}, 'Usar microdescansos'), h('br'), h('small.muted', {}, 'En el dictado, la sombra, «Adivine el final», «De memoria» y «Las 5 de hoy». Salen al azar, más o menos una vez cada 3 o 4 frases.'))];
}

let sinceGap = 0;
// Antes de mostrar la frase i: a veces, una pausa de 10 segundos sin hacer nada; después sigue con cont().
export function gapThen(screen, i, total, cont) {
  if (i <= 1) sinceGap = 1;
  if (!M.wantsGap({ on: store.get().tecnicas.gaps !== false, i, total, since: sinceGap })) { sinceGap++; cont(); return; }
  sinceGap = 0;
  stopSpeaking();
  let left = M.GAP_SECONDS;
  const clock = h('div.tec-clock', {}, String(left));
  let t = null;
  const go = () => { clearInterval(t); if (screen.isConnected) cont(); };
  t = setInterval(() => { left--; setText(clock, String(Math.max(0, left))); if (left <= 0) go(); }, 1000);
  fill(screen,
    h('div.card.center.gap-pause', {},
      h('b', {}, '⏸ Microdescanso'),
      h('p', {}, `Suelte el teléfono y no haga nada durante ${M.GAP_SECONDS} segundos. Su cerebro repite solo lo que acaba de practicar.`),
      clock,
      h('button.link', { onclick: go }, 'Seguir ya')));
}

// Piezas que también usa «Dígalo sencillo» (v71, sencilloscreen.js).
export { fill, listen, topbar, record, composer, fixesCard, cleanLines, linesCard, said, noAI };
