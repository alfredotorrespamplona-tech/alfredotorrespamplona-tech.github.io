// Pantallas del temario: la ficha de cada tema (en español primero, la forma, ejemplos y errores típicos),
// la práctica de opción múltiple, el examen del nivel y el paso a una charla enfocada en el tema.
// El contenido y la lógica están en temario.js.
import * as store from './store.js';
import { chatJson, hasAI as aiReady } from './llm.js';
import * as P from './prompts.js';
import { h, mount, toast, progressBar, setText, buzz, sheet, spinner, stars } from './ui.js';
import { speak, stopSpeaking, Listener, canListen } from './speech.js';
import { wordStates, tokens } from './pronounce.js';
import { addVocab, phrasesCard } from './words.js';
import * as T from './temario.js';
import * as G from './grammar.js';
import { openLesson } from './grammarscreen.js';

const fill = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter(k => k != null && k !== false));
const say = (t, rate = 0.9) => speak(t, { rate });
const hasAI = () => aiReady();
const pct = x => `${Math.round(x * 100)} %`;
const listen = (text, label = 'Escuchar') => h('button.tiny', { 'aria-label': label, onclick: () => say(text) }, '🔊');
// La frase con el hueco marcado.
const withGap = (en, inside = '') => {
  const [a, b] = en.split('___');
  return [a, h('span.gap', {}, inside || '      '), b];
};

// La frase objetivo con cada palabra en verde (se oyó), ámbar (algo parecido) o rojo (no se oyó).
export function colored(target, heard) {
  const { states } = wordStates(target, heard);
  let k = 0;
  return target.split(/\s+/).map(w => [h('span.pron-word', { class: tokens(w).length ? (states[k++] || 'miss') : 'ok' }, w), ' ']);
}

// «📒 Llevarlas al repaso»: las frases que falló van a su repaso.
function reviewButton(list) {
  return h('button.small', { onclick: () => {
    let n = 0;
    for (const q of list) if (addVocab({ text: q.full, translation: q.es, type: 'Phrase', source: 'temario' })) n++;
    if (!n) toast('Ya estaban en su repaso');
  } }, '📒 Llevarlas al repaso');
}

export function saveBest(kind, key, value) {
  store.update(s => {
    s.temario = s.temario || { best: {}, exam: {} };
    s.temario[kind] = s.temario[kind] || {};
    s.temario[kind][key] = Math.max(s.temario[kind][key] || 0, Math.round(value * 100) / 100);
  });
}

// ---------------- Ficha de un tema ----------------
// startChat(mission): abre la charla (lo pone app.js, que conoce lugares y personajes).
export function topicScreen(topic, { back, startChat }) {
  stopSpeaking();
  const s = store.get();
  const best = s.temario?.best?.[topic.id];
  const spoken = s.temario?.say?.[topic.id];
  const list = T.levelTopics(topic.level);
  const again = () => topicScreen(topic, { back, startChat });
  const lesson = topic.lesson ? G.lessonById(topic.lesson) : null;
  const prev = list[topic.order - 1], next = list[topic.order + 1];
  const more = h('button.wide', { onclick: () => moreWithAI(topic, again, more) }, '✨ 6 preguntas nuevas con IA');
  // v107: la lección como en Busuu: emparejar, elegir, oír, verdadero/falso, ordenar, escribir y (con IA) un diálogo.
  const practice = () => T.lessonSet(topic, { dialog: hasAI() });

  mount(h('div.screen.temario', {},
    h('div.topbar', {}, h('button.icon', { 'aria-label': 'Volver', onclick: back }, '←'), h('h2', {}, `${topic.icon} ${topic.title}`)),
    h('p.muted', {}, `Nivel ${topic.level} · tema ${topic.order + 1} de ${list.length}`,
      best != null ? h('span', { class: best >= T.PASS ? 'good' : '' }, ` · su mejor nota: ${best >= T.PASS ? '✓ ' : ''}${pct(best)}`) : null,
      spoken != null ? h('span', { class: spoken >= T.PASS ? 'good' : '' }, ` · dicha: ${spoken >= T.PASS ? '✓ ' : ''}${pct(spoken)}`) : null),
    h('div.card', {}, h('b', {}, 'Qué es y para qué sirve'), h('p', {}, topic.es)),
    h('div.card', {}, h('b', {}, 'Cómo se dice en inglés'), h('p', {}, topic.en)),
    h('div.card', {}, h('b', {}, 'La forma'),
      h('div.form-table', {}, topic.form.map(([label, en, es]) => h('div.form-row', {},
        h('small.muted.form-label', {}, label),
        h('div', {}, h('button.link', { onclick: () => say(en) }, en), h('br'), h('small.muted', {}, es)))))),
    h('div.card', {}, h('b', {}, 'Ejemplos'),
      h('ul.examples', {}, topic.ex.map(([en, es]) => h('li', {}, listen(en), ' ', en, h('br'), h('small.muted', {}, es))))),
    h('div.card.traps', {}, h('b', {}, '⚠ Errores típicos de quien habla español'),
      topic.traps.map(([wrong, right, why]) => h('div.trap', {},
        h('div', {}, h('s.bad', {}, wrong), ' → ', h('b.good', {}, right), ' ', listen(right)),
        h('small.muted', {}, why)))),
    h('button.primary.wide', { onclick: () => runQuiz({ title: topic.title, items: practice(), topic, back: again, startChat, otra: practice }) },
      `✍ Practicar (${topic.quiz.length + 1} ejercicios${hasAI() ? ' y un diálogo' : ''})`),
    h('button.wide', { onclick: () => runSay({ topic, back: again, startChat }) }, `🎤 Dígalo usted (${T.SAY_SIZE} frases)`),
    h('button.wide', { onclick: () => startChat(T.practiceMission(topic)) }, '🗣 Charlar usando esto'),
    lesson ? h('button.wide', { onclick: () => openLesson(lesson, again) }, `🧩 Rompecabezas: ${lesson.title}`) : null,
    hasAI() ? more : h('p.muted', {}, 'Con su clave de IA puede pedir más preguntas de este tema.'),
    h('div.row.topic-nav', {},
      prev ? h('button.small', { onclick: () => topicScreen(prev, { back, startChat }) }, `← ${prev.title.split(' → ')[0]}`) : h('span'),
      next ? h('button.small', { onclick: () => topicScreen(next, { back, startChat }) }, `${next.title.split(' → ')[0]} →`) : h('span'))));
}

async function moreWithAI(topic, back, btn) {
  btn.disabled = true; setText(btn, '✨ Creando…');
  try {
    const r = await chatJson('temario', P.temarioMessages({ topic, count: 6, rankId: topic.rank, done: topic.quiz.map(q => q[1].replace('___', q[2])) }), { temperature: 0.7, maxTokens: 1200 });
    const items = (r?.items || []).map(x => ({ ...x, wrong: (x.wrong || []).slice(0, 2), topic: topic.id, full: String(x.en || '').replace('___', x.answer) })).filter(T.validQuestion);
    if (!items.length) throw new Error('La IA no devolvió preguntas válidas. Intente otra vez.');
    runQuiz({ title: `${topic.title} · IA`, items: T.withKinds(items), back, startChat: null });
  } catch (e) { toast(e.message, 'bad'); btn.disabled = false; setText(btn, '✨ 6 preguntas nuevas con IA'); }
}

// «No lo entiendo»: la IA lo explica pieza por pieza, en español primero (método de Pablo Bolen, como en la charla).
// chosen: la opción que eligió; said: lo que dijo o escribió en «Dígalo usted».
async function explainMore(q, { chosen = '', said = '' } = {}) {
  const box = h('div', {}, h('h3', {}, '🧩 Pieza por pieza'), spinner('Armando la explicación…'));
  sheet(box);
  try {
    const r = await chatJson('explain', P.explainMessages({ original: said || q.en.replace('___', chosen), corrected: q.full,
      explanation: T.explain(q, chosen), meant: q.es }), { temperature: 0.3, maxTokens: 500, cache: true });
    box.lastChild.remove();
    box.append(
      h('p', {}, 'Lo que quería decir: ', h('b', {}, r.es || q.es)),
      h('ol.pieces', {}, (r.pieces || []).map(p => h('li', {},
        h('span.piece-es', {}, p.es), ' → ', h('b.piece-en', {}, p.en), p.note ? h('small.muted', {}, p.note) : null))),
      h('div.correction.better', {}, h('small', {}, 'Armado en inglés'), h('div', {}, r.en || q.full),
        h('div.row', {}, h('button.tiny', { onclick: () => say(r.en || q.full) }, '🔊 Escuchar'))),
      r.tip ? h('p.muted', {}, '💡 ', r.tip) : null);
  } catch (e) { box.lastChild.remove(); box.append(h('p', {}, e.message)); }
}

// ---------------- Examen del nivel ----------------
export function levelExam(code, { back, startChat }) {
  const p = T.levelProgress(code, store.get().temario);
  const list = T.levelTopics(code);
  mount(h('div.screen.temario', {},
    h('div.topbar', {}, h('button.icon', { 'aria-label': 'Volver', onclick: back }, '←'), h('h2', {}, `📝 Examen de ${code}`)),
    h('div.card', {},
      h('p', {}, `${T.EXAM_SIZE} preguntas de los ${list.length} temas de gramática de ${code}, mezcladas y de varias formas: elegir, oír, ordenar, escribir y decir. Cada vez salen otras.`),
      h('p', {}, `Con el ${T.PASS * 100} % o más, el nivel queda aprobado. Al final verá qué temas repasar.`),
      p.exam != null ? h('p', { class: p.exam >= T.PASS ? 'good' : 'muted' }, `Su mejor nota: ${p.exam >= T.PASS ? '✓ ' : ''}${pct(p.exam)}`) : null),
    h('button.primary.wide', { onclick: () => runQuiz({ title: `Examen de ${code}`, items: T.withKinds(T.examSet(code)), level: code, back, startChat }) }, 'Empezar el examen'),
    h('button.wide', { onclick: back }, 'Volver')));
}

// ---------------- Preguntas (práctica de un tema o examen) ----------------
// otra(): preguntas nuevas al repetir. cierre: [si aprueba, si no], para lo que no es un tema (atajos y reto).
// onScore(nota): guarda la nota en otro lado (v102: el repaso de cada unidad de la ruta); muestra los temas flojos.
// best: su mejor nota de antes (v104, para «¿Puede superarla?»); si no viene, la del tema o del examen.
// v107: cada pregunta puede traer kind (ver T.withKinds): emparejar, elegir, oír, verdadero/falso, ordenar, escribir
// o un diálogo corto de la IA. v108: tocar la palabra que está mal, dictado y repetir en voz alta; ya en todas partes.
const KIND_LABEL = { match: '🔗 Una cada frase con su traducción', choice: '✍ Elija lo que falta', listen: '🎧 Escuche y elija lo que oyó',
  tf: '🔎 ¿Está bien dicha?', spot: '🔍 Toque la palabra que está mal', order: '🧱 Ordene las palabras', type: '⌨ Escriba lo que falta',
  dictation: '✏️ Escuche y escriba la frase', speak: '🗣 Escuche y repítala en voz alta', dialog: '💬 Escuche el diálogo y responda' };
// El recuadro de la respuesta queda fijo abajo, en verde o rojo, con el botón para seguir (como en Busuu).
const panel = (result, ok) => {
  result.className = `quiz-fb ${ok ? 'ok' : 'no'}`;
  requestAnimationFrame(() => result.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }));
};

async function loadDialog(topic) {
  if (!topic || !hasAI()) return null;
  try { return T.asDialog(await chatJson('dialogo', P.dialogoMessages({ topic, rankId: topic.rank }), { temperature: 0.8, maxTokens: 900 })); }
  catch { return null; }
}

export function runQuiz({ title, items, topic = null, level = null, back, startChat, otra = null, cierre = null, onScore = null, best = null }) {
  stopSpeaking();
  const s0 = store.get();
  const prev = best ?? (topic ? s0.temario?.best?.[topic.id] : level ? s0.temario?.exam?.[level] : null) ?? null;
  const screen = h('div.screen.drill.temario-quiz', {});
  const answers = [];
  const t0 = Date.now();
  let i = 0;
  // Repetir en voz alta: sin reconocimiento de voz, o si dice que ahora no puede hablar, pasa a dictado.
  const listener = new Listener();
  let noMic = !canListen;
  mount(screen);
  const leave = () => { listener.abort(); stopSpeaking(); back(); };
  // El diálogo se pide a la IA al empezar, para que esté listo al llegar a él.
  const dlgItem = items.find(x => x.kind === 'dialog');
  const dialog = dlgItem ? loadDialog(T.topicById(dlgItem.topic)) : null;

  function show() {
    if (i >= items.length) return finish();
    const q = items[i];
    const kind = q.kind === 'speak' && noMic ? 'dictation' : q.kind || 'choice';
    const result = h('div');
    let answered = false;
    const next = () => { listener.abort(); stopSpeaking(); i++; show(); };
    const nextBtn = () => h('button.primary.wide', { onclick: next }, i + 1 < items.length ? 'Seguir' : 'Ver resultado');
    const frame = (...body) => fill(screen,
      h('div.topbar', {}, h('button.icon', { 'aria-label': 'Salir', onclick: leave }, '✕'), h('h2', {}, title)),
      progressBar(i / items.length),
      h('p.muted.drill-step', {}, `${i + 1} de ${items.length}`),
      i === 0 && prev != null ? h('p.beat-ask', {}, T.beatAsk(prev)) : null,
      q.kind ? h('p.ex-kind', {}, KIND_LABEL[kind]) : null,
      body, result);
    // Lo mismo al responder cualquier pregunta: si está bien, la frase entera con su audio, el porqué y «No lo entiendo».
    // said: lo que armó o escribió (para la explicación); bad: el aviso cuando no está bien.
    function feedback(ok, { chosen = '', said = '', bad = `❌ Es «${q.answer}»`, extra = null } = {}) {
      answers.push({ topic: q.topic, ok, q });
      buzz(ok ? 'good' : 'bad');
      const t = level && T.topicById(q.topic);
      const why = T.explain(q, chosen);
      panel(result, ok);
      fill(result,
        h('p', { class: ok ? 'good' : 'bad' }, ok ? '✅ ¡Bien!' : bad),
        extra,
        h('p', {}, listen(q.full), ' ', q.full),
        ['listen', 'dictation', 'speak'].includes(kind) ? h('small.muted', {}, q.es) : null,
        why ? h('p.why', {}, h('b', {}, '💡 Por qué: '), why) : null,
        !ok && hasAI() ? h('button.tiny', { onclick: () => explainMore(q, { chosen, said }) }, '❓ No lo entiendo') : null,
        t && !ok ? h('small.muted', {}, `Tema: ${t.title}`) : null,
        nextBtn());
      say(q.full);
    }

    if (kind === 'match') return showMatch(q, frame, result, nextBtn);
    if (kind === 'dialog') return showDialog(q, frame, result, next, nextBtn);

    if (kind === 'listen') {
      // Oye la frase (sin verla) y elige cuál de las tres oyó: solo cambia la parte del tema.
      const opts = T.shuffle([q.answer, ...q.wrong]).map(o => {
        const btn = h('button.option', { onclick: () => {
          if (answered) return;
          answered = true;
          const ok = o === q.answer;
          btn.classList.add(ok ? 'right' : 'wrong');
          if (!ok) opts.find(b => b.dataset.o === q.answer)?.classList.add('right');
          feedback(ok, { chosen: o, bad: '❌ Oyó otra: era la marcada en verde' });
        }, 'data-o': o }, q.en.replace('___', o));
        return btn;
      });
      frame(h('div.row.listen-row', {},
        h('button.wide', { onclick: () => say(q.full) }, '🔊 Escuchar'),
        h('button.wide', { onclick: () => speak(q.full, { rate: 0.6 }) }, '🐢 Más lento')),
        h('div.listen-options', {}, opts));
      say(q.full);
      return;
    }

    if (kind === 'spot') {
      // La frase trae una opción equivocada en el hueco: toque la palabra que está mal.
      const { words, bad } = T.spotWords(q);
      const btns = words.map((w, k) => h('button.spot-word', { onclick: () => {
        if (answered) return;
        answered = true;
        const ok = bad.includes(k);
        btns.forEach((b, j) => { b.disabled = true; if (bad.includes(j)) b.classList.add(ok ? 'right' : 'slip'); });
        if (!ok) btns[k].classList.add('wrong');
        feedback(ok, { chosen: q.slip, said: q.shown, bad: `❌ La que estaba mal: «${bad.map(j => words[j]).join(' ')}». Así se dice:` });
      } }, w));
      frame(h('p.sentence.es', {}, q.es), h('div.spot', {}, btns));
      return;
    }

    if (kind === 'dictation') {
      // Oye la frase entera, sin verla, y la escribe. Contracciones y números valen de las dos formas.
      const input = h('input.text-input.type-answer', { type: 'text', autocapitalize: 'sentences', autocomplete: 'off', autocorrect: 'off',
        spellcheck: 'false', enterkeyhint: 'done', placeholder: 'Escriba la frase que oyó', 'aria-label': 'La frase en inglés',
        onkeydown: e => { if (e.key === 'Enter') check(false); } });
      const check = giveUp => {
        if (answered) return;
        if (!giveUp && !input.value.trim()) { input.focus(); return; }
        answered = true;
        const typed = giveUp ? '' : input.value.trim();
        const c = typed ? T.dictCheck(q, typed) : { ok: false, typo: false };
        input.disabled = true;
        input.classList.add(c.ok ? 'right' : 'wrong');
        buttons.remove();
        feedback(c.ok, { said: typed, bad: typed ? '❌ No es igual; así se dice:' : '❌ Así se dice:',
          extra: c.typo ? h('p.muted', {}, '✏️ Casi perfecto: revise cómo se escribe cada palabra.')
            : typed && !c.ok ? h('p.muted.words', {}, 'Usted escribió: ', colored(typed, q.full)) : null });
      };
      const buttons = h('div.row', {}, h('button.primary', { onclick: () => check(false) }, 'Comprobar'),
        h('button.small', { onclick: () => check(true) }, 'No lo sé'));
      frame(h('div.row.listen-row', {},
        h('button.wide', { onclick: () => say(q.full) }, '🔊 Escuchar'),
        h('button.wide', { onclick: () => speak(q.full, { rate: 0.6 }) }, '🐢 Más lento')),
        input, buttons);
      say(q.full);
      return;
    }

    if (kind === 'speak') {
      // Oye la frase y la repite. Se revisa sin IA, como «Dígalo usted»; si el teléfono le entiende mal, puede darla por buena.
      const sentence = h('p.sentence.words', {}, q.full);
      const heard = h('p.muted.words', {}, '');
      const after = h('div.row', {});
      const done = (ok, said) => { answered = true; mic.remove(); fill(after); feedback(ok, { said,
        bad: '❌ Se oyó distinto. Escúchela y repítala en voz alta.' }); };
      const mic = h('button.primary.wide', { onclick: () => talk() }, '🎤 Repetirla');
      async function talk() {
        if (answered) return;
        if (listener.active) { listener.stop(); return; }
        stopSpeaking();
        setText(mic, '⏹ Listo'); mic.classList.add('recording');
        heard.textContent = 'Escuchando…';
        try {
          const { text } = await listener.start({ lang: store.get().settings.targetLang, onInterim: t => { heard.textContent = t || 'Escuchando…'; } });
          if (answered || items[i] !== q || !screen.isConnected) return;
          if (!text) { heard.textContent = 'No se escuchó nada. Intente otra vez.'; return; }
          if (T.sayCheck(q, text).ok) { fill(heard, 'Usted dijo: «', text, '»'); return done(true, text); }
          fill(heard, 'Usted dijo: ', colored(text, q.full));
          fill(sentence, colored(q.full, text));
          fill(after, h('button.small', { onclick: () => done(true, text) }, '✅ Lo dije bien'),
            h('button.small', { onclick: () => done(false, text) }, 'Seguir'));
        } catch (e) { heard.textContent = e.message; }
        finally { if (mic.isConnected) { setText(mic, '🎤 Otra vez'); mic.classList.remove('recording'); } }
      }
      frame(h('div.row.listen-row', {},
        h('button.wide', { onclick: () => say(q.full) }, '🔊 Escuchar'),
        h('button.wide', { onclick: () => speak(q.full, { rate: 0.6 }) }, '🐢 Más lento')),
        sentence, mic, heard, after,
        h('button.link', { onclick: () => { noMic = true; listener.abort(); show(); } }, 'No puedo hablar ahora'));
      say(q.full);
      return;
    }

    if (kind === 'tf') {
      // ¿Está bien dicha? La mitad de las veces trae una opción equivocada en el hueco.
      const pick = (saysRight, btn) => {
        if (answered) return;
        answered = true;
        const ok = saysRight === q.right;
        btn.classList.add(ok ? 'right' : 'wrong');
        fill(sentence, q.right ? h('b.good', {}, q.shown) : h('s.bad', {}, q.shown));
        feedback(ok, { said: q.shown, bad: q.right ? '❌ Estaba bien dicha' : '❌ Tenía un error; así se dice:' });
      };
      const sentence = h('p.sentence', {}, q.shown);
      const yes = h('button.option', { onclick: () => pick(true, yes) }, '✓ Está bien');
      const no = h('button.option', { onclick: () => pick(false, no) }, '✗ Tiene un error');
      frame(h('p.sentence.es', {}, q.es), sentence, h('div.options', {}, yes, no));
      return;
    }

    if (kind === 'order') {
      // Toca las palabras en orden; tocando una de arriba vuelve abajo. El punto final ya está puesto.
      const chips = T.orderChips(q).map((w, k) => ({ w, k }));
      const end = T.orderEnd(q);
      const chosen = [];
      const area = h('div.tile-answer', {});
      const tray = h('div.tile-tray', {});
      const check = h('button.primary.wide', { onclick: () => {
        answered = true;
        const ok = T.orderOk(q, chosen.map(t => t.w));
        area.classList.add(ok ? 'right' : 'wrong');
        check.remove();
        draw();
        feedback(ok, { said: chosen.map(t => t.w).join(' ') + end, bad: '❌ El orden es otro; así va:' });
      } }, 'Comprobar');
      const draw = () => {
        fill(area, chosen.length ? [chosen.map((t, j) => h('button.tile', { onclick: () => { if (answered) return; chosen.splice(j, 1); draw(); } }, t.w)),
          chosen.length === chips.length && end ? h('span.tile-end', {}, end) : null] : h('small.muted', {}, 'Toque las palabras en orden…'));
        fill(tray, chips.filter(t => !chosen.includes(t)).map(t => h('button.tile', { onclick: () => { if (answered) return; chosen.push(t); draw(); } }, t.w)));
        check.disabled = chosen.length !== chips.length;
      };
      draw();
      frame(h('p.sentence.es', {}, q.es), area, tray, check);
      return;
    }

    const sentence = h('p.sentence', {}, withGap(q.en));
    if (kind === 'type') {
      // Escribe la parte que falta (o la frase entera). Una letra de más o de menos en una palabra larga vale, con aviso.
      const input = h('input.text-input.type-answer', { type: 'text', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off',
        spellcheck: 'false', enterkeyhint: 'done', placeholder: 'Escriba aquí lo que falta', 'aria-label': 'Lo que falta en inglés',
        onkeydown: e => { if (e.key === 'Enter') check(false); } });
      const check = giveUp => {
        if (answered) return;
        if (!giveUp && !input.value.trim()) { input.focus(); return; }
        answered = true;
        const c = giveUp ? { ok: false, typo: false } : T.typeCheck(q, input.value);
        input.disabled = true;
        input.classList.add(c.ok ? 'right' : 'wrong');
        buttons.remove();
        fill(sentence, withGap(q.en, q.answer));
        feedback(c.ok, { chosen: input.value.trim(), said: q.en.replace('___', input.value.trim() || '…'),
          extra: c.typo ? h('p.muted', {}, `✏️ Casi perfecto: se escribe «${q.answer}».`) : null });
      };
      const buttons = h('div.row', {}, h('button.primary', { onclick: () => check(false) }, 'Comprobar'),
        h('button.small', { onclick: () => check(true) }, 'No lo sé'));
      frame(h('p.sentence.es', {}, q.es), sentence, input, buttons);
      input.focus();
      return;
    }

    // Elegir lo que falta (lo de siempre).
    const opts = T.shuffle([q.answer, ...q.wrong]).map(o => {
      const btn = h('button.option', { onclick: () => pick(o, btn) }, o);
      return btn;
    });
    function pick(o, btn) {
      if (answered) return;
      answered = true;
      const ok = o === q.answer;
      btn.classList.add(ok ? 'right' : 'wrong');
      if (!ok) opts.find(b => b.textContent === q.answer)?.classList.add('right');
      fill(sentence, withGap(q.en, q.answer));
      feedback(ok, { chosen: o });
    }
    frame(h('p.sentence.es', {}, q.es), sentence, h('div.options', {}, opts));
  }

  // Emparejar: toque una frase en español y su traducción en inglés (o al revés). Cuenta bien si no se equivocó.
  function showMatch(q, frame, result, nextBtn) {
    const sel = { es: null, en: null };
    const wrongPairs = new Set();
    let done = 0, slips = 0;
    const tryPair = () => {
      if (!sel.es || !sel.en) return;
      const [a, b] = [sel.es, sel.en];
      sel.es = sel.en = null;
      a.btn.classList.remove('sel'); b.btn.classList.remove('sel');
      if (a.p === b.p) {
        a.btn.classList.add('right'); b.btn.classList.add('right');
        a.btn.disabled = b.btn.disabled = true;
        buzz('good');
        if (++done === q.pairs.length) end();
        return;
      }
      wrongPairs.add(a.p); wrongPairs.add(b.p);
      slips++;
      buzz('bad');
      for (const x of [a, b]) { x.btn.classList.add('wrong'); setTimeout(() => x.btn.classList.remove('wrong'), 700); }
    };
    const choose = (side, p, btn) => {
      if (btn.disabled) return;
      if (side === 'en') say(p.en);
      sel[side]?.btn.classList.remove('sel');
      sel[side] = sel[side]?.btn === btn ? null : { p, btn };
      sel[side]?.btn.classList.add('sel');
      tryPair();
    };
    const col = side => T.shuffle(q.pairs).map(p => { const btn = h('button.option.match-opt', { onclick: () => choose(side, p, btn) }, p[side]); return btn; });
    function end() {
      const ok = !wrongPairs.size;
      const pairs = q.pairs.map(p => ({ full: p.en, es: p.es, topic: q.topic }));
      answers.push({ topic: q.topic, ok, q, phrases: pairs, missed: pairs.filter((_, k) => wrongPairs.has(q.pairs[k])) });
      panel(result, ok);
      fill(result, h('p', { class: ok ? 'good' : 'muted' }, ok ? '✅ ¡Todas a la primera!' : `Unidas. Se equivocó ${slips === 1 ? 'una vez' : `${slips} veces`}; esas frases van a «Las que falló».`), nextBtn());
    }
    frame(h('div.match', {}, h('div.match-col', {}, col('es')), h('div.match-col', {}, col('en'))));
  }

  // Diálogo corto de la IA con el tema y 2 a 4 preguntas sobre lo que dicen. Si la IA falla, se salta.
  function showDialog(q, frame, result, next, nextBtn) {
    frame(spinner('Preparando un diálogo corto…'));
    dialog.then(d => {
      if (items[i] !== q) return;          // ya salió de esta pantalla
      if (!d) { toast('No se pudo preparar el diálogo; sigue sin él.'); return next(); }
      const rows = d.lines.map(l => h('div.dlg-line', {}, h('b.dlg-who', {}, l.who), ' ', listen(l.en), ' ', l.en, h('small.muted.dlg-es', {}, l.es)));
      const box = h('div.card.dialog', {}, rows);
      let playing = false;
      const playAll = async () => {
        if (playing) { playing = false; stopSpeaking(); return; }
        playing = true;
        for (const [k, l] of d.lines.entries()) {
          if (!playing || items[i] !== q) break;
          rows.forEach((r, j) => r.classList.toggle('now', j === k));
          await speak(l.en, { rate: 0.9 }).catch(() => {});
        }
        playing = false;
        rows.forEach(r => r.classList.remove('now'));
      };
      const ask = h('div');
      const askQ = k => {
        const x = d.questions[k];
        let done = false;
        const line = d.lines[x.line];
        const opts = T.shuffle([x.answer, ...x.wrong]).map(o => {
          const btn = h('button.option', { onclick: () => {
            if (done) return;
            done = true;
            const ok = o === x.answer;
            btn.classList.add(ok ? 'right' : 'wrong');
            if (!ok) opts.find(b => b.dataset.o === x.answer)?.classList.add('right');
            if (line) rows[x.line].classList.add('hint');
            answers.push({ topic: q.topic, ok, q: { topic: q.topic, full: line?.en || `${x.q} ${x.answer}`, es: line?.es || x.es } });
            buzz(ok ? 'good' : 'bad');
            panel(result, ok);
            fill(result,
              h('p', { class: ok ? 'good' : 'bad' }, ok ? '✅ ¡Bien!' : `❌ Era «${x.answer}»`),
              line ? h('p', {}, listen(line.en), ' ', h('b', {}, line.who), ': ', line.en) : null,
              k + 1 < d.questions.length
                ? h('button.primary.wide', { onclick: () => { fill(result); result.className = ''; askQ(k + 1); } }, 'Siguiente pregunta')
                : nextBtn());
          }, 'data-o': o }, o);
          return btn;
        });
        fill(ask, h('p.sentence', {}, `${k + 1}. ${x.q}`), h('small.muted', {}, x.es), h('div.options', {}, opts));
      };
      const start = h('button.primary.wide', { onclick: () => { start.remove(); askQ(0); } }, 'Responder las preguntas');
      frame(h('div.row', {},
        h('button.wide', { onclick: playAll }, '▶ Escuchar todo'),
        h('button.wide', { onclick: () => box.classList.toggle('show-es') }, '👁 Ver en español')),
        box, ask, start);
    });
  }

  function finish() {
    const r = T.examResult(answers);
    if (topic) saveBest('best', topic.id, r.pct);
    if (level) saveBest('exam', level, r.pct);
    onScore?.(r.pct);
    store.logStudy('temario', (Date.now() - t0) / 1000);
    buzz(r.pct >= T.PASS ? 'good' : 'tap');
    // Emparejar trae varias frases: phrases (todas) y missed (las que unió mal).
    const missed = answers.filter(a => !a.ok).flatMap(a => a.missed || [a.q]);
    // Al repetir, otras formas: el examen trae otras preguntas; lo de la IA, las mismas en otro orden y de otra forma.
    const again = level ? T.withKinds(T.examSet(level)) : otra ? otra() : T.withKinds(items.filter(x => x.en));
    const weak = level || onScore ? r.weak.map(T.topicById).filter(Boolean) : [];
    const verdict = cierre ? (r.pct >= T.PASS ? cierre[0] : cierre[1]) : r.pct >= T.PASS
      ? (level ? `🌟 ¡Nivel ${level} aprobado en gramática!` : '🌟 ¡Tema aprobado!')
      : `Para aprobar hace falta el ${T.PASS * 100} %. ${level ? 'Repase los temas de abajo y vuelva a intentarlo.' : 'Lea otra vez la ficha y repita.'}`;
    fill(screen,
      h('div.topbar', {}, h('button.icon', { 'aria-label': 'Volver', onclick: back }, '←'), h('h2', {}, title)),
      h('div.card.center', {},
        stars(T.starsFor(r.pct), 'big'),
        h('div.big-score', {}, pct(r.pct)),
        h('p', {}, `${r.got} de ${r.total} bien.`),
        h('p', { class: r.pct >= T.PASS ? 'good' : 'muted' }, verdict),
        prev != null ? h('p.beat', {}, T.beatLine(prev, r.pct)) : null),
      weak.length ? h('div.card', {}, h('b', {}, 'Temas para repasar'),
        weak.map(t => {
          const x = r.byTopic[t.id];
          return h('button.pack', { onclick: () => topicScreen(t, { back, startChat }) },
            h('span.pack-icon', {}, t.icon),
            h('span.pack-body', {}, h('span.pack-name', {}, t.title)),
            h('small.bad', {}, `${x.got}/${x.total}`));
        })) : null,
      missed.length ? h('div.card', {}, h('b', {}, 'Las que falló'),
        missed.map(q => h('p', {}, listen(q.full), ' ', q.full, h('br'), h('small.muted', {}, q.es),
          T.explain(q) ? h('small.why', {}, '💡 ', T.explain(q)) : null)),
        reviewButton(missed)) : null,
      phrasesCard(answers.flatMap(a => a.phrases || [a.q]).map(q => ({ en: q.full, es: q.es })), 'temario'),
      topic ? h('button.primary.wide', { onclick: () => runSay({ topic, back, startChat }) }, '🎤 Ahora dígalas usted') : null,
      topic && startChat ? h('button.wide', { onclick: () => startChat(T.practiceMission(topic)) }, '🗣 Ahora úselo hablando') : null,
      h('button.wide', { onclick: () => runQuiz({ title, items: again, topic, level, back, startChat, otra, cierre, onScore,
        best: Math.max(prev ?? 0, r.pct) }) }, level ? 'Otro examen' : 'Repetir'),
      h('button.wide', { onclick: back }, 'Volver'));
  }

  show();
}

// ---------------- «Dígalo usted»: ve la frase en español y la dice entera en inglés ----------------
// Pasar de reconocer (elegir la opción) a producir. Se revisa sin IA: acepta contracciones y números dichos,
// o una palabra de diferencia si la parte clave está. Con pista cuenta la mitad.
export function runSay({ topic, back, startChat, items = T.saySet(topic) }) {
  stopSpeaking();
  const screen = h('div.screen.drill.temario-quiz.temario-say', {});
  const listener = new Listener();
  const results = [];   // { q, ok, hint }
  let i = 0;
  mount(screen);
  const leave = () => { listener.abort(); stopSpeaking(); back(); };
  const title = topic.title.split(' → ')[0];
  const prev = store.get().temario?.say?.[topic.id] ?? null;

  function show() {
    if (i >= items.length) return finish();
    const q = items[i];
    let hintUsed = false, done = false;
    const heard = h('p.muted', {}, '');
    const result = h('div');
    const hint = h('p.sentence.say-hint.hidden', {}, '💡 ', T.sayHint(q));
    const input = h('input', { placeholder: 'O escríbala en inglés…', enterkeyhint: 'send', autocapitalize: 'sentences', autocomplete: 'off' });
    const mic = h('button.primary', { onclick: () => listen() }, '🎤 Decirla');
    const hintBtn = h('button.link', { onclick: () => { hintUsed = true; hint.classList.remove('hidden'); hintBtn.remove(); } }, 'Ver pista');
    const controls = h('div.say-controls', {},
      h('div.row', {}, mic, h('button', { onclick: () => input.value.trim() && check(input.value.trim()) }, 'Enviar')),
      input, heard,
      h('div.row', {}, hintBtn, h('button.link', { onclick: () => check('') }, 'No sé, muéstremela')));

    function check(said) {
      if (done || !screen.isConnected) return;
      done = true;
      listener.abort();
      const r = T.sayCheck(q, said);
      const entry = { q, ok: r.ok, hint: hintUsed };
      results.push(entry);
      controls.remove();
      buzz(r.ok ? 'good' : 'bad');
      const msg = !said ? 'Así se dice:'
        : r.ok ? (hintUsed ? '✅ ¡Bien! (con pista)' : '✅ ¡Perfecto!')
        : r.close ? '⚠ Casi: le sobra o le falta una palabra (la marcada en color).'
        : r.key ? `⚠ Dijo bien «${q.answer}», pero el resto de la frase cambió.`
        : `❌ Faltó «${q.answer}».`;
      const why = T.explain(q);
      const selfOk = h('button', { onclick: () => { entry.ok = true; selfOk.remove(); toast('Anotada como bien dicha'); } }, '✅ Lo dije bien');
      fill(result,
        h('p', { class: !said ? 'muted' : r.ok ? 'good' : r.close || r.key ? 'warn' : 'bad' }, msg),
        // Lo que dijo, con las palabras que sobran en color; abajo, la frase con las que faltaron.
        said ? h('p.muted.words', {}, 'Usted dijo: ', r.ok ? `«${said}»` : colored(said, q.full)) : null,
        h('div.correction.better', {}, h('small', {}, 'Así se dice'),
          h('div.words', {}, said && !r.ok ? colored(q.full, said) : q.full),
          h('div.row', {}, h('button.tiny', { onclick: () => say(q.full) }, '🔊 Escuchar'), h('button.tiny', { onclick: () => say(q.full, 0.65) }, '🐢 Despacio'))),
        why ? h('p.why', {}, h('b', {}, '💡 Por qué: '), why) : null,
        !r.ok && said && hasAI() ? h('button.tiny', { onclick: () => explainMore(q, { said }) }, '❓ No lo entiendo') : null,
        // El teléfono a veces entiende mal: puede decir que sí lo dijo bien.
        !r.ok && said ? h('p.muted', {}, '¿El teléfono le entendió mal? ', selfOk) : null,
        h('div.row', {},
          h('button', { onclick: () => { results.splice(results.indexOf(entry), 1); show(); } }, '🔁 Otra vez'),
          h('button.primary', { onclick: () => { i++; show(); } }, i + 1 < items.length ? 'Seguir' : 'Ver resultado')));
      say(q.full);
    }

    async function listen() {
      if (!canListen) { toast('Este navegador no reconoce voz: escríbala.', 'bad'); input.focus(); return; }
      if (listener.active) { listener.stop(); return; }
      stopSpeaking();
      setText(mic, '⏹ Listo'); mic.classList.add('recording');
      heard.textContent = 'Escuchando…';
      try {
        const { text } = await listener.start({ lang: store.get().settings.targetLang, onInterim: t => { heard.textContent = t || 'Escuchando…'; } });
        heard.textContent = '';
        if (text) check(text); else heard.textContent = 'No se escuchó nada. Intente otra vez.';
      } catch (e) { heard.textContent = e.message; }
      finally { setText(mic, '🎤 Decirla'); mic.classList.remove('recording'); }
    }
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && input.value.trim()) check(input.value.trim()); });

    fill(screen,
      h('div.topbar', {}, h('button.icon', { 'aria-label': 'Salir', onclick: leave }, '✕'), h('h2', {}, `🎤 ${title}`)),
      progressBar(i / items.length),
      h('p.muted.drill-step', {}, `${i + 1} de ${items.length} · dígala completa en inglés`),
      i === 0 && prev != null ? h('p.beat-ask', {}, T.beatAsk(prev)) : null,
      h('p.sentence.es', {}, q.es),
      hint, controls, result);
  }

  function finish() {
    const got = results.reduce((n, r) => n + (r.ok ? (r.hint ? 0.5 : 1) : 0), 0);
    const score = items.length ? got / items.length : 0;
    saveBest('say', topic.id, score);
    buzz(score >= T.PASS ? 'good' : 'tap');
    const okCount = results.filter(r => r.ok).length;
    const hints = results.filter(r => r.ok && r.hint).length;
    const missed = results.filter(r => !r.ok).map(r => r.q);
    fill(screen,
      h('div.topbar', {}, h('button.icon', { 'aria-label': 'Volver', onclick: back }, '←'), h('h2', {}, `🎤 ${title}`)),
      h('div.card.center', {},
        stars(T.starsFor(score), 'big'),
        h('div.big-score', {}, pct(score)),
        h('p', {}, `Dijo bien ${okCount} de ${items.length}.${hints ? ` Con pista: ${hints} (cuentan la mitad).` : ''}`),
        prev != null ? h('p.beat', {}, T.beatLine(prev, score)) : null,
        h('p', { class: score >= T.PASS ? 'good' : 'muted' }, score >= T.PASS
          ? '🌟 ¡Ya lo dice usted solo! Ahora úselo en una charla.'
          : 'Escuche las frases de abajo, repítalas en voz alta y haga otra ronda: cada vez salen otras.')),
      missed.length ? h('div.card', {}, h('b', {}, 'Para repetir'),
        missed.map(q => h('p', {}, listen(q.full), ' ', q.full, h('br'), h('small.muted', {}, q.es),
          T.explain(q) ? h('small.why', {}, '💡 ', T.explain(q)) : null)),
        reviewButton(missed)) : null,
      phrasesCard(items.map(q => ({ en: q.full, es: q.es })), 'temario'),
      startChat ? h('button.primary.wide', { onclick: () => startChat(T.practiceMission(topic)) }, '🗣 Ahora úselo en una charla') : null,
      h('button.wide', { onclick: () => runSay({ topic, back, startChat }) }, 'Otra ronda'),
      h('button.wide', { onclick: back }, 'Volver'));
  }

  show();
}
