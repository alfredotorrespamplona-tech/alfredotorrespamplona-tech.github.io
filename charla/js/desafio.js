// v92: el desafío diario. Cada día, una misión de 5 ejercicios encadenados; la misión sigue el orden de los atajos
// (atajos.js), así que cada una empieza recordando la anterior. Si un día no la hace, no se pierde: mañana sigue
// por la misma. Sin pantallas (desafioscreen.js): se prueba con node.
import * as store from './store.js';
import { ATAJOS, preguntas } from './atajos.js';
import * as T from './temario.js';

export const PASOS = 5;
const N = ATAJOS.length;
const en = i => ATAJOS[((i % N) + N) % N];

// start: por cuál atajo empieza · n: misiones cumplidas · paso: por dónde va la de hoy · date: última cumplida ·
// cerrado: día en que tocó ✕ (no vuelve a salir sola ese día) · dias: días cumplidos.
export const vacio = () => ({ start: 0, n: 0, paso: 0, date: '', cerrado: '', dias: [] });
export function normalizar(d) {
  const v = vacio();
  if (!d || typeof d !== 'object') return v;
  const ent = x => Math.max(0, Math.floor(Number(x) || 0));
  return { start: ent(d.start) % N, n: ent(d.n), paso: Math.min(PASOS - 1, ent(d.paso)), date: String(d.date || ''), cerrado: String(d.cerrado || ''),
    dias: Array.isArray(d.dias) ? d.dias.filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)).slice(-400) : [] };
}
export const estado = (s = store.get()) => normalizar(s.desafio);
const guardar = fn => store.update(s => { const d = normalizar(s.desafio); fn(d); s.desafio = d; });

export const TECNICAS = {
  adivine: { icon: '🧭', nombre: 'Adivine primero', por: 'Arriesgarse antes de aprender deja la mente lista para guardar la respuesta.' },
  enganche: { icon: '🔗', nombre: 'Enganche con lo anterior', por: 'Recordar sin mirar es lo que de verdad lo graba.' },
  atajo: { icon: '⚡', nombre: 'El atajo de hoy', por: 'Un truco, no una regla.' },
  prueba: { icon: '🎯', nombre: 'Póngalo a prueba', por: 'Lo que falle vuelve a salir hasta que le quede.' },
  armar: { icon: '🧱', nombre: 'Arme la frase', por: 'El orden se aprende con las manos.' },
  dictado: { icon: '🎧', nombre: 'Dictado', por: 'Si lo puede escribir al oírlo, lo va a entender en la calle.' },
  memoria: { icon: '✍', nombre: 'De memoria', por: 'Del español al inglés sin ver: así se habla.' },
  decir: { icon: '🎤', nombre: 'Dígalo en voz alta', por: 'La boca también tiene que aprender.' },
  sombra: { icon: '🗣', nombre: 'Sombra', por: 'Oiga y repita pegado, con el mismo ritmo.' },
  cambio: { icon: '🔁', nombre: 'Cambie una pieza', por: 'Con una frase que ya sabe, haga diez.' },
};

// La misión número n (desde 0). Siempre la misma para el mismo número, y encadenada con la anterior.
export function mision(n, start = 0) {
  const hoy = en(start + n), antes = n > 0 ? en(start + n - 1) : null, viejo = n > 3 ? en(start + n - 4) : null;
  const tipos = [antes ? 'enganche' : 'adivine', 'atajo', 'prueba', ['armar', 'dictado', 'memoria'][n % 3], ['decir', 'sombra', 'cambio'][(n + Math.floor(n / 3)) % 3]];
  return { n, hoy, antes, viejo, sigue: en(start + n + 1), pasos: tipos.map(tipo => ({ tipo, ...TECNICAS[tipo] })) };
}

// Frases cortas de un atajo para armar, dictar o decir: [{ en, es, q }]. q = la pregunta de la que sale (o null).
const buena = t => { const w = t.split(/\s+/).length; return w >= 3 && w <= 10 && !/[—()[\]]/.test(t); };
export function frases(a) {
  const out = [], vistas = new Set();
  const poner = (en, es, q) => { const k = en.toLowerCase(); if (buena(en) && !vistas.has(k)) { vistas.add(k); out.push({ en, es, q }); } };
  a.ex.forEach(([en, es]) => poner(en, es, null));
  a.quiz.map(q => T.asQuestion(q)).forEach(q => poner(q.full, q.es, q));
  return out;
}

// Lo que se hace en cada paso.
export function material(m, i, rnd = Math.random) {
  const tipo = m.pasos[i].tipo;
  const una = (a, k = 1) => T.shuffle(preguntas(a, 99, rnd), rnd).slice(0, k);
  if (tipo === 'adivine') return una(m.hoy, 2);
  if (tipo === 'enganche') return [...una(m.antes, m.viejo ? 2 : 3), ...(m.viejo ? una(m.viejo) : [])];
  if (tipo === 'prueba') return preguntas(m.hoy, 4, rnd);
  if (tipo === 'atajo') return [];
  // Dos frases de hoy y, si hay anterior, una del anterior: se mezclan para que se conecten.
  const hoy = T.shuffle(frases(m.hoy), rnd), otras = m.antes ? T.shuffle(frases(m.antes), rnd) : [];
  if (tipo === 'cambio') return hoy.slice(0, 1);
  return [...hoy.slice(0, 2), ...otras.slice(0, 1)];
}

// «Cambie una pieza»: no se corrige, solo se mira que sea otra frase y que conserve parte de la de base.
export function cambio(base, dicha) {
  const w = t => String(t || '').toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
  const a = w(base), b = w(dicha);
  if (b.length < 2) return 'corta';
  if (a.join(' ') === b.join(' ')) return 'igual';
  return b.filter(x => a.includes(x)).length >= Math.min(2, Math.ceil(a.length / 3)) ? 'bien' : 'otra';
}

export const hechaHoy = (s = store.get(), now = new Date()) => estado(s).date === store.todayIso(now);
// ¿Debe salir sola al abrir la app? Una vez por apertura, hasta que la cumpla o toque ✕ (por hoy).
export function debeSalir(s = store.get(), now = new Date()) {
  const d = estado(s), hoy = store.todayIso(now);
  return !!s.onboarded && d.date !== hoy && d.cerrado !== hoy;
}
export function racha(d = estado(), now = new Date()) {
  const dias = new Set(d.dias);
  let k = 0;
  const x = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (!dias.has(store.todayIso(x))) x.setDate(x.getDate() - 1);
  while (dias.has(store.todayIso(x))) { k++; x.setDate(x.getDate() - 1); }
  return k;
}

export const avanzarPaso = i => guardar(d => { d.paso = Math.min(PASOS - 1, Math.max(d.paso, i)); });
export const cerrar = (now = new Date()) => guardar(d => { d.cerrado = store.todayIso(now); });
// Empezar por el nivel de la persona (o volver al principio): la próxima misión es el primer atajo de ese nivel.
export const empezarEn = i => guardar(d => { d.start = (((i - d.n) % N) + N) % N; d.paso = 0; });
export const primeroDe = rank => ATAJOS.findIndex(a => a.rank === rank);
export function cumplir(now = new Date()) {
  const hoy = store.todayIso(now);
  guardar(d => { d.n++; d.paso = 0; d.date = hoy; d.cerrado = ''; if (!d.dias.includes(hoy)) d.dias.push(hoy); });
  store.logActivity('tecnica');
}
