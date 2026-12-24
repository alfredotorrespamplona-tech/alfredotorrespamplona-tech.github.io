// Pantalla «Mi ruta» (v52): la app ordenada por niveles, paso a paso (la lógica está en ruta.js).
import * as store from './store.js';
import { RANKS, rankById } from './data.js';
import { h, mount, progressBar, toast, sheet, closeSheet, stars } from './ui.js';
import { stopSpeaking } from './speech.js';
import * as R from './ruta.js';
import { syncRoute, nextStepInfo } from './ruta.js';
export { nextStepInfo };
import * as T from './temario.js';
import * as G from './grammar.js';
import { PACKS, packProgress, learnedIds } from './phrases.js';
import * as scoring from './scoring.js';
import { topicScreen, levelExam, runQuiz, saveBest } from './temarioscreen.js';
import { openLesson } from './grammarscreen.js';
import { studyPack } from './essentials.js';
import { milScreen } from './milscreen.js';
import { openTechnique } from './tecnicasscreen.js';
import { DAILY_GOALS } from './lessons.js';
import { practiceDays } from './stats.js';
import * as rec from './recordatorios.js';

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
    case 'check': {
      const set = () => T.withKinds(T.mixSet(step.topics.map(topicById), R.CHECK_SIZE));   // v107: de cinco formas, como en Busuu
      runQuiz({ title: step.title, items: set(), back, startChat: chat, otra: set, onScore: pct => saveBest('unit', step.ref, pct), best: s.temario?.unit?.[step.ref],
        cierre: ['🌟 ¡Unidad cerrada! Siga con la siguiente.', `Para cerrar la unidad hace falta el ${T.PASS * 100} %. Repase los temas de abajo y vuelva a intentarlo.`] });
      return;
    }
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
  const b = R.stepBest(step, s);
  return b != null ? `${Math.round(b * 100)} %` : '';
}

// v102: el plan de estudio en una línea (como Busuu): a qué ritmo va y cuándo termina el nivel.
const DATE = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long' });
export function planLine(est, code) {
  if (!est) return null;
  return h('p.ruta-plan', {}, '📅 ', est.perWeek
    ? `A su ritmo (unos ${est.perWeek} pasos por semana) termina ${code} hacia el ${DATE.format(est.date)}.`
    : `Con un paso al día termina ${code} en ${est.days} días, hacia el ${DATE.format(est.date)}.`);
}

// v103 · Plan de estudio, como el de Busuu: nivel meta, días de la semana y minutos al día (su meta diaria).
const DATE_Y = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric' });
const WEEK = [[1, 'Lun'], [2, 'Mar'], [3, 'Mié'], [4, 'Jue'], [5, 'Vie'], [6, 'Sáb'], [0, 'Dom']];

// Lo que se ve en la portada y en la ruta. Sin plan: el ritmo de siempre (planLine) y «Armar mi plan».
export function planBlock(s, p, code, after) {
  const est = R.planEstimate(s);
  const edit = h('button.link', { onclick: () => openPlan(after) }, !est ? '📅 Armar mi plan de estudio' : est.date ? 'Ajustar mi plan' : 'Armar un plan nuevo');
  if (!est) return h('div.ruta-planbox', {}, planLine(R.finishEstimate(p, s), code), edit);
  if (!est.date) return h('div.ruta-planbox', {}, h('p.ruta-plan', {}, `🎉 ¡Cumplió su plan! Ya terminó ${est.target}.`), edit);
  // Días con estudio: charlas, repaso y Mil palabras (la racha), lo anotado en la actividad y los pasos de la ruta hechos.
  const studied = new Set([...practiceDays(s).practiced, ...Object.keys(s.activity || {}), ...Object.values(s.ruta?.done || {})]);
  const secs = R.studySecs(s);
  const wk = R.planWeek(s.plan, studied, new Date(), secs);
  const n = s.plan.days.length, perDay = s.dailyGoal || 10;
  const at = s.plan.hour ? `, a las ${s.plan.hour}${rec.config().plan ? ' 🔔' : ''}` : '';
  // Meta de la semana (la «Weekly goal» de Busuu): sus minutos por día × sus días.
  const weekGoal = perDay * n, today = Math.floor((secs[store.todayIso()] || 0) / 60);
  return h('div.ruta-planbox', {},
    h('p.ruta-plan', {}, `📅 Su plan: termina ${est.target} hacia el ${DATE_Y.format(est.date)} (${perDay} min, ${n} ${n === 1 ? 'día' : 'días'} por semana${at}).`),
    wk ? h('div.plan-week', {},
      h('small.muted', {}, `Semana ${wk.n} del plan · ${wk.done} de ${wk.goal} días de estudio${wk.done >= wk.goal ? ' ✅' : ''}`),
      h('small', {}, `⏱ ${wk.mins} de ${weekGoal} min esta semana${wk.mins >= weekGoal ? ' ✅' : ''} · hoy ${today} de ${perDay} min`),
      progressBar(wk.mins / weekGoal)) : null,
    edit);
}

export function openPlan(after) {
  const s = store.get();
  const mine = R.currentLevel(s);
  const levels = R.LEVELS.slice(R.LEVELS.indexOf(mine));
  // Un plan cumplido (o sin plan) propone el nivel siguiente.
  const keep = levels.includes(s.plan?.target) && R.planEstimate(s)?.date;
  const d = { target: keep ? s.plan.target : (R.nextLevel(mine) || mine), days: new Set(s.plan?.days?.length ? s.plan.days : [1, 2, 3, 4, 5]), goal: s.dailyGoal || 10,
    hour: s.plan?.hour || (s.plan?.days?.length ? '' : '19:00') };
  const sum = h('p.ruta-plan', {});
  const paint = () => {
    const est = d.days.size ? R.planEstimate({ ...store.get(), plan: { target: d.target, days: [...d.days] }, dailyGoal: d.goal }) : null;
    const canDo = RANKS.find(r => r.code === d.target)?.canDo || [];
    sum.replaceChildren(!d.days.size ? 'Elija al menos un día.' : est?.date ? `📅 Terminaría ${d.target} hacia el ${DATE_Y.format(est.date)}.` : `🎉 Ya terminó ${d.target}.`,
      ...(canDo.length ? [h('small.muted', {}, ` Al terminar ${d.target} podrá: ${canDo.join(' · ')}.`)] : []));
  };
  const pick = (name, items, label, isSel, toggle) => {
    const mark = () => [...box.children].forEach((c, k) => { c.classList.toggle('sel', isSel(items[k])); c.setAttribute('aria-pressed', String(isSel(items[k]))); });
    const box = h('div.choices.small', { role: 'group', 'aria-label': name }, items.map(it => h('button.choice', { onclick: () => { toggle(it); mark(); paint(); } }, label(it))));
    mark();
    return box;
  };
  // v104 · La hora de estudio y su aviso. El aviso es de este teléfono (lo da el APK 1.7); la hora viaja con el plan.
  const hourIn = h('input.plan-hora', { type: 'time', value: d.hour, 'aria-label': 'Hora de estudio', onchange: e => { d.hour = e.target.value; } });
  const wasOn = rec.config().plan;
  const avisoBox = h('input', { type: 'checkbox', checked: wasOn });
  const apkPlan = rec.apkConPlan();
  const save = (probar = false) => {
    if (!d.days.size) { toast('Elija al menos un día de estudio', 'bad'); return; }
    if (probar) avisoBox.checked = true;
    if (avisoBox.checked && !d.hour) { toast('Elija la hora para el aviso', 'bad'); return; }
    // Otro nivel meta es otro plan: la semana vuelve a 1 (como «Create new goal» de Busuu). Cambiar días o minutos no.
    store.update(x => { x.plan = { target: d.target, days: [...d.days].sort(), start: x.plan?.target === d.target && x.plan?.start || store.todayIso(), hour: d.hour }; x.dailyGoal = d.goal; });
    rec.guardar({ ...rec.config(), plan: avisoBox.checked });
    closeSheet(); after?.();
    if (avisoBox.checked && !apkPlan) { toast('Plan guardado. El aviso lo da la app de Android de Charla 1.7: vea Ajustes → 🔔 Recordatorios.', '', 6000); return; }
    toast('Plan guardado', 'good');
    // Al APK solo si hay algo que prender o apagar: abre charla://recordatorios, programa y vuelve solo.
    if (apkPlan && (avisoBox.checked || wasOn)) location.href = rec.enlacePlan(store.get().plan, { on: avisoBox.checked, minutos: d.goal, probar });
  };
  const del = () => {
    store.update(x => { x.plan = { target: '', days: [], start: '', hour: '' }; });
    rec.guardar({ ...rec.config(), plan: false });
    closeSheet(); toast('Plan borrado'); after?.();
    if (wasOn && apkPlan) location.href = rec.enlacePlan(null);
  };
  sheet(h('div.plan-sheet', {},
    h('h3', {}, '📅 Mi plan de estudio'),
    h('p.muted', {}, 'Pasos chicos y una fecha para llegar. Lo puede cambiar cuando quiera.'),
    h('label', {}, '¿Qué nivel quiere terminar?'),
    pick('Nivel que quiere terminar', levels, c => c, c => d.target === c, c => { d.target = c; }),
    h('label', {}, '¿Qué días va a estudiar?'),
    pick('Días de estudio', WEEK, w => w[1], w => d.days.has(w[0]), w => { if (!d.days.delete(w[0])) d.days.add(w[0]); }),
    h('label', {}, '¿Cuántos minutos por día?'),
    pick('Minutos por día', DAILY_GOALS, g => g.label, g => d.goal === g.min, g => { d.goal = g.min; }),
    h('label', {}, '¿A qué hora va a estudiar?'),
    hourIn,
    h('small.muted', {}, 'Estudiar siempre a la misma hora vuelve el inglés un hábito: deja de depender de las ganas.'),
    h('label.check', {}, avisoBox, ' 🔔 Avisarme a esa hora los días del plan'),
    h('small.muted', {}, apkPlan
      ? 'El aviso suena solo esos días, con el sonido de sus recordatorios, y al tocarlo abre su ruta en el paso que sigue.'
      : rec.apkConAvisos()
        ? 'Para este aviso hace falta la app de Android 1.7: descargue otra vez Charla.apk (Ajustes → 🔔 Recordatorios) e instálela encima.'
        : 'El aviso lo da la app de Android de Charla (una página web no puede sonar con la app cerrada). Vea Ajustes → 🔔 Recordatorios.'),
    sum,
    h('button.primary.wide', { onclick: () => save() }, 'Guardar plan'),
    apkPlan ? h('button.small', { onclick: () => save(true) }, '🔔 Guardar y probar el aviso') : null,
    s.plan?.days?.length ? h('button.link', { onclick: del }, 'Borrar plan') : null));
  paint();
}

// v103 · Temas flojos (los «Weak topics» de Busuu): cada uno abre su tema para practicarlo otra vez.
export function weakBlock(s, openTopic) {
  const weak = R.weakTopics(s);
  if (!weak.length) return null;
  return h('div.ruta-weak', {}, h('small.muted', {}, '💪 Temas flojos: practíquelos otra vez'),
    h('div.choices.small', {}, weak.map(t => h('button.choice', { onclick: () => openTopic(t.id) },
      `${t.icon} ${t.title.split(' → ')[0]} · ${Math.round(s.temario.best[t.id] * 100)} %`))));
}

// v104 · Sus temas por fuerza (como «Your topics» de Busuu): flojos y medios se abren para practicarlos.
const MAX_CHIPS = 6;
export function strengthBlock(s, openTopic) {
  const g = R.topicStrength(s);
  const n = g.weak.length + g.medium.length + g.strong.length;
  if (!n) return null;
  const chips = list => h('div.choices.small', {}, list.slice(0, MAX_CHIPS).map(t => h('button.choice', { onclick: () => openTopic(t.id) },
    `${t.icon} ${t.title.split(' → ')[0]} · ${Math.round(s.temario.best[t.id] * 100)} %`)),
    list.length > MAX_CHIPS ? h('small.muted', {}, `y ${list.length - MAX_CHIPS} más`) : null);
  const seg = (k, color) => g[k].length ? h('i', { style: { flex: String(g[k].length), background: color } }) : null;
  return h('div.ruta-strength', {},
    h('b', {}, `📊 Sus temas de gramática (${n})`),
    h('div.strength-bar', { 'aria-hidden': 'true' }, seg('weak', 'var(--bad)'), seg('medium', 'var(--gold)'), seg('strong', 'var(--good)')),
    g.weak.length ? [h('small.bad', {}, `💪 Flojos (${g.weak.length}): menos de ${Math.round(T.PASS * 100)} %, practíquelos otra vez`), chips(g.weak)] : null,
    g.medium.length ? [h('small.muted', {}, `🙂 Medios (${g.medium.length}): un repaso más los deja fuertes`), chips(g.medium)] : null,
    g.strong.length ? h('small.good', {}, `🏆 Fuertes: ${g.strong.length} ${g.strong.length === 1 ? 'tema' : 'temas'} con ${Math.round(R.STRONG * 100)} % o más`) : null);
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
  const learned = learnedIds(s.vocab, s.frases);
  const open = st => openStep(st, self, go);
  const markDone = st => { store.update(x => { x.ruta.done = { ...x.ruta.done, [st.id]: store.todayIso() }; }); toast('Marcado como hecho', 'good'); self(); };

  const row = st => {
    const done = p.done.has(st.id), isNext = p.next?.id === st.id, best = R.stepBest(st, s);
    return h('button.dash-plan-row.ruta-step', { class: [done ? 'done' : '', isNext ? 'next' : ''].join(' '), onclick: () => open(st) },
      h('span.dash-check', {}, done ? '✓' : ''),
      h('span.dash-plan-text', {}, h('b', {}, `${st.icon} ${st.title}`),
        h('small', {}, h('span.focus-chip', {}, R.focusOf(st)), ' ', [st.sub, done ? '' : `≈ ${R.STEP_MIN[st.kind]} min`, stepDetail(st, s, learned)].filter(Boolean).join(' · ')),
        best != null ? stars(T.starsFor(best), 'small') : null),
      h('span.dash-go', {}, isNext ? 'Siguiente ›' : done ? '' : '›'));
  };
  const nxt = R.nextLevel(code);
  const passed = p.done.has(p.route.exam.id);

  const nextBest = p.next ? R.stepBest(p.next, s) : null, strength = strengthBlock(s, id => open({ kind: 'topic', ref: id }));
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
      code === mine ? planBlock(s, p, r.code, self) : null,
      h('p.muted', {}, 'Al terminar este nivel podrá:'),
      h('ul.can-do', {}, (r.canDo || []).map(x => h('li', {}, x))),
      code !== mine ? h('button.small', { onclick: () => { scoring.setLevel(r.id); toast(`Ahora su ruta y sus charlas son de nivel ${r.code}`, 'good'); self(); } }, `Estudiar y charlar en ${r.code}`) : null),
    p.next ? h('div.card.ruta-next', {},
      h('small.muted', {}, `Siguiente paso · unidad ${p.next.unit > p.route.units.length ? 'final' : p.next.unit}`),
      h('b', {}, `${p.next.icon} ${p.next.title}`),
      h('p.muted', {}, h('span.focus-chip', {}, R.focusOf(p.next)), ' ', `${p.next.sub} · ≈ ${R.STEP_MIN[p.next.kind]} min`),
      nextBest != null ? h('p.beat-ask', {}, T.beatAsk(nextBest)) : null,
      h('button.primary.wide', { onclick: () => open(p.next) }, '▶ Empezar'),
      h('button.link', { onclick: () => markDone(p.next) }, 'Ya lo sé: marcarlo como hecho'))
      : h('div.card.ruta-next.center', {}, h('b', {}, `🎉 ¡Terminó la ruta de ${r.code}!`),
        nxt ? h('button.primary.wide', { onclick: () => { scoring.setLevel(RANKS.find(x => x.code === nxt).id); rutaScreen(go, nxt); } }, `Pasar a ${nxt}`) : h('p', {}, 'Llegó a lo más alto. Siga con charlas, técnicas y su repaso.')),
    strength ? h('div.card', {}, strength) : null,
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
