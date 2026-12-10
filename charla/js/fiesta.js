// v90: celebrar. Chispas de colores donde usted tocó al acertar y lluvia de confeti al lograr algo grande.
// Dura poco, no tapa ni bloquea nada, y no sale si el teléfono pide menos movimiento.
const COLORES = ['#7c4dff', '#ff3d8b', '#00c2e0', '#ffb800', '#22c97a', '#2f7bff', '#ff6b4a'];

const quieto = () => !globalThis.document?.body || document.hidden || document.documentElement.hasAttribute('data-quieto') || !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const azar = (a, b) => a + Math.random() * (b - a);

// Dónde tocó por última vez: de ahí salen las chispas.
let toque = null;
globalThis.document?.addEventListener?.('pointerdown', e => { toque = { x: e.clientX, y: e.clientY, at: Date.now() }; }, { capture: true, passive: true });

function capa(ms) {
  const d = document.createElement('div');
  d.className = 'fiesta';
  d.setAttribute('aria-hidden', 'true');
  document.body.appendChild(d);
  setTimeout(() => d.remove(), ms);
  return d;
}

function pieza(d, i) {
  const p = document.createElement('i');
  p.className = ['', 'redonda', 'cinta', 'estrella'][i % 4];
  p.style.background = COLORES[i % COLORES.length];
  d.appendChild(p);
  return p;
}

export function chispas(x, y, n = 18) {
  if (quieto()) return;
  const reciente = toque && Date.now() - toque.at < 2500 ? toque : null;
  x ??= reciente?.x ?? innerWidth / 2;
  y ??= reciente?.y ?? innerHeight * 0.45;
  const d = capa(1000);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + azar(-0.2, 0.2), r = azar(46, 104);
    const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
    pieza(d, i).animate([
      { transform: `translate(${x}px, ${y}px) scale(.2)`, opacity: 1 },
      { transform: `translate(${x + dx}px, ${y + dy}px) scale(1) rotate(${azar(-180, 180)}deg)`, opacity: 1, offset: 0.55, easing: 'ease-in' },
      { transform: `translate(${x + dx * 1.12}px, ${y + dy * 1.12 + 46}px) scale(.3) rotate(${azar(-360, 360)}deg)`, opacity: 0 },
    ], { duration: azar(620, 900), easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'both' });
  }
}

// Dos cañones, uno a cada lado, que lanzan hacia el centro y luego caen.
export function confeti(n = 72) {
  if (quieto()) return;
  const d = capa(3200), W = innerWidth, H = innerHeight;
  for (let i = 0; i < n; i++) {
    const izq = i % 2 === 0, x0 = izq ? -10 : W + 10, y0 = H * 0.72;
    const x1 = izq ? azar(W * 0.05, W * 0.7) : azar(W * 0.3, W * 0.95), y1 = azar(H * 0.04, H * 0.42);
    const g = azar(-540, 540);
    pieza(d, i).animate([
      { transform: `translate(${x0}px, ${y0}px) rotate(0)`, opacity: 1, easing: 'cubic-bezier(.12,.75,.35,1)' },
      { transform: `translate(${x1}px, ${y1}px) rotate(${g}deg)`, opacity: 1, offset: 0.34, easing: 'cubic-bezier(.45,.05,.75,.6)' },
      { transform: `translate(${x1 + azar(-70, 70)}px, ${H + 30}px) rotate(${g * 2.4}deg) rotateY(540deg)`, opacity: 1 },
    ], { duration: azar(2100, 3000), delay: azar(0, 160), fill: 'both' });
  }
}

// v91: aciertos seguidos. Un error (o tres minutos sin responder) lo devuelve a cero.
let seguidos = 0, ultimo = 0;
export function sumarCombo(tipo, now = Date.now()) {
  if (now - ultimo > 180000) seguidos = 0;
  if (tipo === 'good') { seguidos++; ultimo = now; } else if (tipo === 'bad') { seguidos = 0; ultimo = now; }
  return seguidos;
}

// Lo que se ve según lo que pasó (las mismas señales de la vibración, ver buzz en ui.js).
export function festejar(tipo) {
  if (tipo === 'star') confeti();
  else if (tipo === 'good') chispas();
}
