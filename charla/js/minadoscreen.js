// Pantalla «🎯 Minar frases» (v87, Refold). La lógica está en minado.js.
// 1) Pegue subtítulos o un texto de algo que le guste. 2) La app marca las palabras que no sabe y pone primero
// las frases i+1 (una sola palabra nueva). 3) Elige las frases y la IA le arma varios ejercicios de cada una,
// mezclados para que sea dinámico. 4) Al terminar, las frases pasan a su repaso.
import * as store from './store.js';
import { h, mount, toast, spinner, setText, buzz } from './ui.js';
import { speak, stopSpeaking } from './speech.js';
import { chatJson, hasAI } from './llm.js';
import * as P from './prompts.js';
import * as M from './minado.js';
import { addVocab } from './words.js';
import { practicePronunciation, similarity } from './pronounce.js';

const fill = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter(k => k != null && k !== false));
const topbar = (title, onBack, icon = '←') => h('div.topbar', {}, h('button.icon', { 'aria-label': icon === '✕' ? 'Salir' : 'Volver', onclick: onBack }, icon), h('h2', {}, title));
const sayEn = (t, rate = 0.9) => { stopSpeaking(); return speak(t, { rate, character: { voice: { gender: 'female' } } }); };
const data = () => store.get().minado || { known: [], items: [] };

let milRowsP = null;
const milRows = () => (milRowsP ||= import('./milwords.js').then(m => m.MIL_WORDS).catch(() => []));
let draftText = '', draftSource = '';   // lo pegado se queda mientras la app esté abierta

export async function minadoScreen({ home }) {
  stopSpeaking();
  const back = () => minadoScreen({ home });
  const items = data().items;
  const area = h('textarea.text-input.mine-text', { rows: 7, placeholder: 'Pegue aquí los subtítulos de una serie o video, la letra de un podcast o un artículo en inglés…', oninput: e => { draftText = e.target.value; } });
  area.value = draftText;
  const src = h('input.text-input', { placeholder: 'De dónde es (opcional): Friends, un video de YouTube…', maxlength: 60, oninput: e => { draftSource = e.target.value; } });
  src.value = draftSource;
  const results = h('div.mine-results');
  mount(h('div.screen.mine', {},
    topbar('🎯 Minar frases', home),
    h('div.card', {},
      h('p', {}, 'La técnica de Refold: de lo que usted ve o lee, saque las frases que tienen UNA sola palabra nueva (frases «i+1»). Como entiende todo lo demás, se le quedan rapidísimo.'),
      h('ol.listen-steps', {},
        h('li', {}, 'Pegue un texto de algo que le guste (subtítulos, un artículo…).'),
        h('li', {}, 'Revise las palabras marcadas como nuevas: tóquelas si ya las sabe.'),
        h('li', {}, 'Elija sus frases: la IA le arma varios ejercicios de cada una.'),
        h('li', {}, 'Al terminar, las frases pasan a su repaso.'))),
    area, src,
    h('button.primary.wide', { onclick: () => findSentences(area.value, src.value.trim(), results, back) }, '🎯 Buscar frases'),
    results,
    items.length ? h('div.card.mine-saved', {},
      h('h3', {}, `📒 Sus frases minadas (${items.length})`),
      h('button.wide', { onclick: () => practice(M.nextToPractice(items, 5), back) }, '🧩 Practicar otra vez (las que menos ha practicado)'),
      h('div.mine-list', {}, items.slice(0, 30).map(it => h('div.mine-item', {},
        h('div', {}, h('b', {}, it.en), h('small.muted', {}, [it.target ? `Nueva: ${it.target}` : '', it.source ? ` · ${it.source}` : '', ` · ${it.rounds || 0} ${it.rounds === 1 ? 'vez' : 'veces'}`].join(''))),
        h('div.row', {},
          h('button.tiny', { 'aria-label': 'Escuchar', onclick: () => sayEn(it.en) }, '🔊'),
          h('button.tiny', { onclick: () => practice([it], back) }, '🧩'),
          h('button.tiny', { 'aria-label': 'Borrar', onclick: () => { store.update(x => { x.minado.items = x.minado.items.filter(y => y.id !== it.id); }); back(); } }, '🗑')))))) : null));
  if (draftText.trim()) findSentences(draftText, draftSource, results, back, { quiet: true });
}

async function findSentences(text, source, box, back, { quiet = false } = {}) {
  const sentences = M.splitSentences(text);
  if (!sentences.length) { if (!quiet) toast('No encontré frases en inglés de 3 a 28 palabras. Pegue un texto más largo.'); fill(box); return; }
  fill(box, spinner('Buscando sus frases…'));
  const s = store.get();
  const known = M.knownSet({ milRows: await milRows(), milCards: (s.mil || {}).cards || {}, vocab: s.vocab || [], extra: data().known, rank: s.rank });
  const rows = M.analyze(sentences, known);
  const picked = new Set(M.defaultPick(rows));
  const draw = () => {
    const n = picked.size;
    fill(box,
      h('p.muted', {}, `${rows.length} frases · ${rows.filter(r => r.i1).length} con una sola palabra nueva (⭐ i+1). Las palabras nuevas están en color: tóquelas si ya las sabe.`),
      rows.map(r => {
        const on = picked.has(r.en);
        return h('div.mine-row', { class: [on ? 'on' : '', r.i1 ? 'i1' : ''].join(' ') },
          h('label.mine-check', {}, h('input', { type: 'checkbox', checked: on ? true : null, onchange: e => {
            if (e.target.checked) { if (picked.size >= M.MAX_PICK) { e.target.checked = false; toast(`Máximo ${M.MAX_PICK} frases por vez: así se aprenden mejor.`); return; } picked.add(r.en); }
            else picked.delete(r.en);
            draw();
          } })),
          h('div.mine-sent', {},
            h('p', {}, r.words.flatMap(x => [x.known
              ? h('span', {}, x.w)
              : h('button.mine-word', { title: 'Ya la sé', onclick: () => markKnown(x.key) }, x.w), ' '])),
            h('small.muted', {}, r.i1 ? '⭐ i+1: una palabra nueva' : r.unknown.length ? `${r.unknown.length} palabras nuevas` : 'Sin palabras nuevas')),
          h('button.tiny', { 'aria-label': 'Escuchar', onclick: () => sayEn(r.en) }, '🔊'));
      }),
      h('button.primary.wide.mine-go', { disabled: n ? null : true, onclick: () => mine(rows.filter(r => picked.has(r.en)), source, back) },
        n ? `🧩 Minar ${n} ${n === 1 ? 'frase' : 'frases'} y practicar` : 'Elija al menos una frase'),
      hasAI() ? null : h('small.muted', {}, 'Sin clave de IA los ejercicios son menos (sin traducción ni frases nuevas). Ponga su clave de Groq en Ajustes.'));
  };
  // Marcar una palabra como sabida: se guarda y se vuelven a contar las frases.
  function markKnown(word) {
    store.update(x => { if (!x.minado.known.includes(word)) x.minado.known.push(word); });
    known.add(word);
    const again = M.analyze(sentences, known);
    rows.splice(0, rows.length, ...again);
    toast(`«${word}» marcada como sabida`);
    draw();
  }
  draw();
}

async function mine(rows, source, back) {
  if (!rows.length) return;
  const box = h('div.card');
  mount(h('div.screen.mine', {}, topbar('🎯 Preparando sus ejercicios', back, '✕'), box));
  const s = store.get();
  const out = [];
  const ai = hasAI();
  for (const [i, r] of rows.entries()) {
    if (!box.isConnected) return;
    fill(box, spinner(`Preparando la frase ${i + 1} de ${rows.length}…`), h('p.muted', {}, r.en));
    let item = null;
    if (ai) {
      try { item = M.validMined(await chatJson('mine', P.mineMessages({ sentence: r.en, unknown: r.unknown, rankId: s.rank, source }), { temperature: 0.5, maxTokens: 900 }), r.en); }
      catch (e) { toast(e.message, 'bad'); }
    }
    if (!item) item = M.localMined(r.en, r.unknown[0] || '', rows.flatMap(x => x.words.map(w => w.key)));
    out.push({ ...item, id: `m${Date.now().toString(36)}${i}`, source, addedAt: Date.now(), rounds: 0, lastAt: 0 });
  }
  if (!box.isConnected) return;
  store.update(x => {
    const have = new Set(x.minado.items.map(y => y.en.toLowerCase()));
    x.minado.items = [...out.filter(y => !have.has(y.en.toLowerCase())), ...x.minado.items].slice(0, M.MAX_ITEMS);
  });
  practice(out, back);
}

// ---------- La práctica: ejercicios mezclados ----------
function practice(items, back) {
  if (!items.length) return;
  const queue = M.buildSession(items, { ai: items.some(it => !it.local) });
  let total = queue.length;   // crece si alguno se repite
  let done = 0, good = 0, streak = 0, best = 0;
  const bar = h('div.mine-bar', {}, h('span'));
  const score = h('small.muted');
  const stage = h('div.mine-stage');
  mount(h('div.screen.mine', {}, topbar('🧩 Practicar sus frases', () => { stopSpeaking(); back(); }, '✕'), bar, score, stage));
  const paint = () => {
    bar.firstChild.style.width = `${Math.round((done / Math.max(1, total)) * 100)}%`;
    setText(score, `${done} de ${total}${streak >= 2 ? ` · 🔥 ${streak} seguidas` : ''}`);
  };
  // Cada ejercicio llama a result(ok): bien suma; mal lo devuelve al final de la fila (como «Otra vez» en Anki).
  const result = (ex, ok, { counts = true } = {}) => {
    if (counts) {
      if (ok) { good++; streak++; best = Math.max(best, streak); buzz('good'); }
      else { streak = 0; buzz('bad'); if (!ex.retry) { queue.push({ ...ex, retry: true }); total++; } }
    }
    done++;
    paint();
  };
  const next = () => {
    stopSpeaking();
    const ex = queue.shift();
    if (!ex) return finish();
    paint();
    fill(stage, render(ex, (ok, opts) => { result(ex, ok, opts); }, next));
  };
  function finish() {
    const ids = new Set(items.map(it => it.id));
    let added = 0;
    for (const it of items) if (it.es && addVocabQuiet({ text: it.en, translation: it.es, type: 'Phrase', source: 'minado', context: it.source || 'Minar frases' })) added++;
    store.update(x => { for (const y of x.minado.items) if (ids.has(y.id)) { y.rounds = (y.rounds || 0) + 1; y.lastAt = Date.now(); } });
    fill(stage, h('div.card.mine-end', {},
      h('h3', {}, '🏆 ¡Listo!'),
      h('p', {}, `${items.length} ${items.length === 1 ? 'frase practicada' : 'frases practicadas'} · mejor racha: ${best} 🔥`),
      added ? h('p.muted', {}, `📒 ${added} ${added === 1 ? 'pasó' : 'pasaron'} a su repaso: volverán en unos días para que no se le olviden.`) : null,
      h('button.primary.wide', { onclick: () => practice(items, back) }, '🔁 Otra ronda con las mismas'),
      h('button.wide', { onclick: () => back() }, 'Volver a Minar frases')));
    bar.firstChild.style.width = '100%';
  }
  next();
}
// addVocab avisa con un toast por cada frase; aquí se avisa una sola vez al final.
function addVocabQuiet(item) {
  const t = globalThis.document?.querySelectorAll?.('.toast').length || 0;
  const ok = addVocab(item);
  if (ok) [...(globalThis.document?.querySelectorAll?.('.toast') || [])].slice(t).forEach(x => x.remove());
  return ok;
}

// Un ejercicio. answer(ok) registra el resultado; go() pasa al siguiente.
function render(ex, record, go) {
  const it = ex.item;
  let answered = false;   // cada ejercicio cuenta una sola vez
  const answer = (ok, opts) => { if (answered) return; answered = true; record(ok, opts); };
  const nextBtn = h('button.primary.wide.hidden', { onclick: go }, 'Siguiente →');
  const showNext = () => nextBtn.classList.remove('hidden');
  const head = (title, sub) => h('div.mine-head', {}, h('b', {}, title), sub ? h('small.muted', {}, sub) : null);
  const listen = (t = it.en) => h('button.small', { onclick: () => sayEn(t) }, '🔊 Escuchar');
  const verdict = h('p.mine-verdict');
  const judge = (ok, right) => { verdict.className = 'mine-verdict ' + (ok ? 'good' : 'bad'); setText(verdict, ok ? '✅ ¡Bien!' : `❌ Era: ${right}`); };

  switch (ex.kind) {
    case 'meet': {
      sayEn(it.en);
      answer(true, { counts: false });
      return h('div.card', {}, head('👂 Conozca la frase', it.source || ''),
        h('p.mine-big', {}, highlight(it.en, it.target)),
        it.es ? h('p.muted', {}, it.es) : null,
        it.target ? h('p', {}, h('b', {}, it.target), it.meaning ? ` = ${it.meaning}` : '') : null,
        it.note ? h('small.muted', {}, '💡 ' + it.note) : null,
        it.examples?.length ? h('div.mine-ex', {}, it.examples.map(x => h('p', {}, h('button.tiny', { 'aria-label': 'Escuchar', onclick: () => sayEn(x.en) }, '🔊'), ' ', x.en, h('small.muted', {}, ' · ' + x.es)))) : null,
        h('div.row', {}, listen(), h('button.small', { onclick: () => sayEn(it.en, 0.7) }, '🐢 Despacio')),
        h('button.primary.wide', { onclick: go }, 'Empezar →'));
    }
    case 'cloze': {
      const c = ex.c;
      const btns = c.options.map((o, i) => h('button.mine-opt', { onclick: () => {
        btns.forEach(b => { b.disabled = true; });
        const ok = i === c.answer;
        btns[c.answer].classList.add('right');
        if (!ok) btns[i].classList.add('wrong');
        judge(ok, c.options[c.answer]);
        answer(ok);
        sayEn(c.en.replace('___', c.options[c.answer]));
        showNext();
      } }, o));
      return h('div.card', {}, head('🧩 Complete', c === it.cloze?.[0] ? 'Su frase' : 'La misma palabra en otra frase'),
        h('p.mine-big', {}, c.en), c.es ? h('small.muted', {}, c.es) : null,
        h('div.mine-opts', {}, btns), verdict, nextBtn);
    }
    case 'order': {
      const o = M.orderPieces(it.en);
      if (!o) { answer(true, { counts: false }); return h('div.card', {}, h('p', {}, it.en), h('button.primary.wide', { onclick: go }, 'Siguiente →')); }
      const built = [];
      const line = h('p.mine-built');
      const pieces = o.pieces.map(w => {
        const b = h('button.mine-piece', { onclick: () => { if (b.disabled) return; built.push(w); b.disabled = true; setText(line, built.join(' ')); if (built.length === o.answer.length) check(); } }, w);
        return b;
      });
      const reset = h('button.small', { onclick: () => { built.length = 0; pieces.forEach(p => { p.disabled = false; }); setText(line, ''); } }, '↩ Empezar de nuevo');
      function check() {
        const ok = M.sameWords(built.join(' '), o.answer.join(' '));
        judge(ok, o.answer.join(' '));
        reset.disabled = true;
        answer(ok);
        sayEn(it.en);
        showNext();
      }
      return h('div.card', {}, head('🔁 Ordene la frase', it.es || 'Toque las palabras en orden'),
        line, h('div.mine-pieces', {}, pieces), reset, verdict, nextBtn);
    }
    case 'dictation': {
      const inp = h('input.text-input', { placeholder: 'Escriba lo que oye…', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
      const send = () => {
        if (!inp.value.trim()) return;
        const sim = similarity(inp.value, it.en);
        const ok = sim >= 0.8;
        judge(ok, it.en);
        inp.disabled = true; sendBtn.disabled = true;
        answer(ok);
        showNext();
      };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
      const sendBtn = h('button.small.primary', { onclick: send }, 'Revisar');
      setTimeout(() => sayEn(it.en), 200);
      return h('div.card', {}, head('📝 Dictado', 'Escúchela y escríbala'),
        h('div.row', {}, listen(), h('button.small', { onclick: () => sayEn(it.en, 0.7) }, '🐢 Despacio')),
        inp, sendBtn, verdict, nextBtn);
    }
    case 'swap': {
      const inp = h('input.text-input', { placeholder: 'Dígalo en inglés (escriba)…', autocomplete: 'off', autocapitalize: 'off' });
      const send = () => {
        if (!inp.value.trim()) return;
        const ok = similarity(inp.value, it.swap.en) >= 0.6 || M.usesTarget(inp.value, it.target);
        verdict.className = 'mine-verdict ' + (ok ? 'good' : 'bad');
        setText(verdict, (ok ? '✅ ¡Bien! ' : '❌ ') + 'Así se dice: ' + it.swap.en);
        inp.disabled = true; sendBtn.disabled = true;
        answer(ok);
        sayEn(it.swap.en);
        showNext();
      };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
      const sendBtn = h('button.small.primary', { onclick: send }, 'Revisar');
      return h('div.card', {}, head('💬 Dígalo en inglés', `Use «${it.target}»`), h('p.mine-big', {}, it.swap.es), inp, sendBtn, verdict, nextBtn);
    }
    case 'say': {
      return h('div.card', {}, head('🎤 Dígala en voz alta', 'Escúchela y repítala con su voz'),
        h('p.mine-big', {}, highlight(it.en, it.target)),
        h('div.row', {}, listen(), h('button.small.primary', { onclick: () => practicePronunciation(it.en, { onResult: () => { answer(true, { counts: false }); showNext(); } }) }, '🎤 Practicar')),
        h('button.small', { onclick: () => { answer(true, { counts: false }); go(); } }, 'Saltar'),
        nextBtn);
    }
    case 'question': {
      const q = it.question;
      const inp = h('input.text-input', { placeholder: `Responda usando «${it.target}»…`, autocomplete: 'off', autocapitalize: 'sentences' });
      const send = () => {
        if (!inp.value.trim()) return;
        const ok = M.usesTarget(inp.value, it.target);
        verdict.className = 'mine-verdict ' + (ok ? 'good' : 'bad');
        setText(verdict, ok ? `✅ ¡Usó «${it.target}»! Ejemplo: ${q.model}` : `❌ Le faltó usar «${it.target}». Ejemplo: ${q.model}`);
        inp.disabled = true; sendBtn.disabled = true;
        answer(ok);
        showNext();
      };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
      const sendBtn = h('button.small.primary', { onclick: send }, 'Revisar');
      setTimeout(() => sayEn(q.q), 200);
      return h('div.card', {}, head('🙋 Respóndale', 'Una pregunta sobre usted'),
        h('p.mine-big', {}, q.q), q.es ? h('small.muted', {}, q.es) : null, listen(q.q), inp, sendBtn, verdict, nextBtn);
    }
    default: answer(true, { counts: false }); return h('div.card', {}, h('button.primary.wide', { onclick: go }, 'Siguiente →'));
  }
}

// La frase con la palabra nueva resaltada.
function highlight(sentence, target) {
  const t = String(target || '').trim();
  const i = t ? sentence.toLowerCase().indexOf(t.toLowerCase()) : -1;
  if (i < 0) return sentence;
  return [sentence.slice(0, i), h('mark.mine-target', {}, sentence.slice(i, i + t.length)), sentence.slice(i + t.length)];
}
