// v91: sonidos cortos de la app, hechos aquí mismo con notas (no son grabaciones de nadie). Suaves y opcionales
// (Ajustes → Apariencia). Nunca suenan en una charla ni mientras se graba, para no meterse en el micrófono, y el
// canal de audio se cierra solo a los pocos segundos, para no estorbar a los audífonos.
let encendido = true;
export function ponerSonidos(si) { encendido = !!si; }

// Las notas de cada cosa: [frecuencia, segundo en que empieza, duración, volumen]. Los aciertos seguidos van subiendo.
const ESCALA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
export function notas(tipo, combo = 1) {
  if (tipo === 'good') {
    const f = ESCALA[Math.min(Math.max(combo, 1), ESCALA.length) - 1];
    return [[f, 0, 0.16, 0.09], [f * 1.5, 0.08, 0.26, 0.09]];
  }
  if (tipo === 'bad') return [[233.08, 0, 0.16, 0.06], [196, 0.1, 0.22, 0.06]];
  if (tipo === 'star') return [523.25, 659.25, 783.99, 1046.5, 1318.5].map((f, i) => [f, i * 0.09, 0.42, 0.08]);
  if (tipo === 'abrir') return [[392, 0, 0.1, 0.05], [587.33, 0.05, 0.16, 0.05]];
  if (tipo === 'golpe') return [[98, 0, 0.16, 0.1], [62, 0.015, 0.3, 0.1], [196, 0, 0.05, 0.05]];   // la lanza de Kiko contra el piso
  if (tipo === 'loro') return [[1174, 0, 0.07, 0.05], [1568, 0.06, 0.09, 0.05], [1318, 0.14, 0.12, 0.05]];
  return [];
}

let ctx = null, cierre = 0;
export function sonar(tipo, combo) {
  const doc = globalThis.document;
  if (!encendido || !doc?.body || doc.hidden || doc.querySelector('.convo, .recording')) return false;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  const lista = notas(tipo, combo);
  if (!AC || !lista.length) return false;
  try {
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime + 0.01;
    for (const [f, en, dura, vol] of lista) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tipo === 'bad' ? 'sine' : 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + en);
      g.gain.exponentialRampToValueAtTime(vol, t0 + en + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + en + dura);
      o.connect(g).connect(ctx.destination);
      o.start(t0 + en);
      o.stop(t0 + en + dura + 0.02);
    }
    clearTimeout(cierre);
    cierre = setTimeout(() => { const c = ctx; ctx = null; c?.close?.().catch(() => {}); }, 3000);
    return true;
  } catch { return false; }
}
