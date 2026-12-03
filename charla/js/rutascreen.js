// Pantalla «Mi ruta» (v52): la app ordenada por niveles, paso a paso (la lógica está en ruta.js).
import * as store from './store.js';
import { RANKS, rankById } from './data.js';
import { h, mount, progressBar, toast } from './ui.js';
import { stopSpeaking } from './speech.js';
import * as R from './ruta.js';
import { syncRoute, nextStepInfo } from './ruta.js';
export { nextStepInfo };
import * as T from './temario.js';
import * as G from './grammar.js';
import { PACKS, packProgress, learnedIds } from './phrases.js';
import * as scoring from './scoring.js';
import { topicScreen, levelExam } from './temarioscreen.js';
import { openLesson } from './grammarscreen.js';
import { studyPack } from './essentials.js';
import { milScreen } from './milscreen.js';
import { openTechnique } from './tecnicasscreen.js';

const topicById = id => T.TOPICS.find(t => t.id === id);

// Abre un paso. go = { startChat(misión, volver), startSim(lugar, misión, volver) } (los pone app.js).
export function openStep(step, back, go) {
  stopSpeaking();
  const s = store.get();
  const chat = mission => go.startChat(mission, back);
  switch (step.kind) {
    case 'topic': { const t = topicById(step.ref); if (t) topicScreen(t, { back, startChat: chat }); return; }
    case 'lesson': { const l = G.lessonById(step.ref); if (l) openLesson(l, back); return; }
    case 'pack': { const p = PACKS.find(x => x.id === step.ref); if (p) studyPack(p, { home: back, after: back }); return; }
    case 'mil': milScreen({ home: back }); return;
    case 'tech':
      if (s.ruta.started[step.id] == null) store.update(x => { x.ruta.started[step.id] = R.techCount(x, step.ref); });
      openTechnique(step.ref, { home: back, startSim: go.startSim }, back);
      return;
    case 'chat': { const t = topicById(step.ref); if (t) chat(T.practiceMission(t)); return; }
    case 'exam': levelExam(step.ref, { back, startChat: chat }); return;
  }
}

// Detalle de un paso (cuánto lleva), para los de frases y Mil palabras.
function stepDetail(step, s, learned) {
  if (step.kind === 'pack') {
    const p = PACKS.find(x => x.id === step.ref);
    if (p) { const pr = packProgress(p, s.vocab, learned); return `${pr.learned}/${pr.total} frases`; }
  }
  if (step.kind === 'mil') {
    const [from, to] = step.ref.split('-').map(Number);
    let seen = 0;
    for (let id = from; id <= to; id++) if (s.mil?.cards?.[id]) seen++;
    return `${seen}/${to - from + 1} palabras`;
  }
  if (step.kind === 'topic') { const b = s.temario?.best?.[step.ref]; return b != null ? `${Math.round(b * 100)} %` : ''; }
  if (step.kind === 'lesson') { const b = s.grammar?.best?.[step.ref]; return b != null ? `${Math.round(b * 100)} %` : ''; }
  if (step.kind === 'exam') { const b = s.temario?.exam?.[step.ref]; return b != null ? `${Math.round(b * 100)} %` : ''; }
  return '';
}

// go = { home, startChat, startSim, review, errors }
export function rutaScreen(go, code = R.currentLevel(store.get())) {
  stopSpeaking();
  syncRoute(code);
  const s = store.get();
  const p = R.routeProgress(code, s);
  const r = p.route.rank;
  const mine = R.currentLevel(s);
  const self = () => rutaScreen(go, code);
  const learned = learnedIds(s.vocab);
  const open = st => openStep(st, self, go);
  const markDone = st => { store.update(x => { x.ruta.done = { ...x.ruta.done, [st.id]: store.todayIso() }; }); toast('Marcado como hecho', 'good'); self(); };

  const row = st => {
    const done = p.done.has(st.id), isNext = p.next?.id === st.id;
    return h('button.dash-plan-row.ruta-step', { class: [done ? 'done' : '', isNext ? 'next' : ''].join(' '), onclick: () => open(st) },
      h('span.dash-check', {}, done ? '✓' : ''),
      h('span.dash-plan-text', {}, h('b', {}, `${st.icon} ${st.title}`), h('small', {}, [st.sub, stepDetail(st, s, learned)].filter(Boolean).join(' · '))),
      h('span.dash-go', {}, isNext ? 'Siguiente ›' : done ? '' : '›'));
  };
  const nxt = R.nextLevel(code);
  const passed = p.done.has(p.route.exam.id);

  mount(h('div.screen.ruta', {},
    h('div.topbar', {}, h('button.icon', { 'aria-label': 'Volver', onclick: go.home }, '←'), h('h2', {}, '🧭 Mi ruta')),
    h('div.level-chips', { role: 'tablist', 'aria-label': 'Nivel' }, RANKS.map(x => {
      const pr = R.routeProgress(x.code, s);
      return h('button.chip', { class: x.code === code ? 'sel' : '', role: 'tab', 'aria-selected': String(x.code === code), onclick: () => rutaScreen(go, x.code) },
        h('span', {}, x.code), h('small', {}, pr.count ? `${Math.round(pr.pct * 100)} %` : ''));
    })),
    h('div.card.level-head', {},
      h('div.level-title', {}, h('b', {}, `${r.code} · ${r.name}`), code === mine ? h('small.chip.sel', {}, 'su nivel') : null),
      h('small', {}, `Paso ${Math.min(p.count + 1, p.total)} de ${p.total} · ${p.unitsDone} de ${p.route.units.length} unidades`),
      progressBar(p.pct, p.count === p.total ? 'var(--good)' : ''),
      h('p.muted', {}, 'Al terminar este nivel podrá:'),
      h('ul.can-do', {}, (r.canDo || []).map(x => h('li', {}, x))),
      code !== mine ? h('button.small', { onclick: () => { scoring.setLevel(r.id); toast(`Ahora su ruta y sus charlas son de nivel ${r.code}`, 'good'); self(); } }, `Estudiar y charlar en ${r.code}`) : null),
    p.next ? h('div.card.ruta-next', {},
      h('small.muted', {}, `Siguiente paso · unidad ${p.next.unit > p.route.units.length ? 'final' : p.next.unit}`),
      h('b', {}, `${p.next.icon} ${p.next.title}`),
      h('p.muted', {}, p.next.sub),
      h('button.primary.wide', { onclick: () => open(p.next) }, '▶ Empezar'),
      h('button.link', { onclick: () => markDone(p.next) }, 'Ya lo sé: marcarlo como hecho'))
      : h('div.card.ruta-next.center', {}, h('b', {}, `🎉 ¡Terminó la ruta de ${r.code}!`),
        nxt ? h('button.primary.wide', { onclick: () => { scoring.setLevel(RANKS.find(x => x.code === nxt).id); rutaScreen(go, nxt); } }, `Pasar a ${nxt}`) : h('p', {}, 'Llegó a lo más alto. Siga con charlas, técnicas y su repaso.')),
    passed && nxt && code === mine && p.next ? h('div.card', {}, h('p.good', {}, `✅ Aprobó el examen de ${r.code}.`),
      h('button.primary.small', { onclick: () => { scoring.setLevel(RANKS.find(x => x.code === nxt).id); rutaScreen(go, nxt); } }, `Pasar a ${nxt}`)) : null,
    h('details.card.ruta-how', {},
      h('summary', {}, h('b', {}, '⏱ Cómo estudiar cada día (15 · 30 · 15)')),
      h('p', {}, 'Una hora rinde más partida en tres (rutina de Alex Rawlings, de su cerebro de inglés). Si tiene menos tiempo, haga lo mismo en pequeño: 5 · 10 · 5.'),
      h('ol.tec-how', {},
        h('li', {}, h('b', {}, '15 min · repaso: '), 'lo que le toca hoy en su repaso y sus errores.'),
        h('li', {}, h('b', {}, '30 min · lo nuevo: '), 'el siguiente paso de su ruta (uno o dos).'),
        h('li', {}, h('b', {}, '15 min · repaso de lo nuevo: '), 'dígalo otra vez sin mirar, o charle usándolo.')),
      h('div.row', {},
        go.review ? h('button.small', { onclick: go.review }, '🧠 Repaso de hoy') : null,
        go.errors ? h('button.small', { onclick: go.errors }, '📒 Mis errores') : null)),
    p.route.units.map(u => {
      const d = u.steps.filter(st => p.done.has(st.id)).length;
      const hasNext = u.steps.some(st => st.id === p.next?.id);
      return h('details.card.ruta-unit', { class: d === u.steps.length ? 'done' : '', open: hasNext ? true : null },
        h('summary', {}, h('b', {}, `Unidad ${u.n}`), ' ', h('span.muted', {}, u.title), ' ', h('small', { class: d === u.steps.length ? 'good' : 'muted' }, `${d}/${u.steps.length}`)),
        u.steps.map(row));
    }),
    h('div.card.ruta-unit', {}, h('b', {}, 'Final del nivel'), row(p.route.exam)),
    h('p.muted', {}, 'Todo está abierto: puede saltar a cualquier paso. La ruta solo le marca el orden que más rápido funciona.')));
}
