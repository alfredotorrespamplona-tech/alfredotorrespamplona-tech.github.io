// v91: la app viva. Todo lo que se mueve o responde al dedo y no es de ninguna pantalla en particular:
//   · escena(): la ciudad por capas (sol, nubes, cerros, casas, carros, avión) que se mueve al inclinar el teléfono
//   · aire: copos, burbujas, hojas o estrellas que flotan detrás de la pantalla según el color de la sección
//   · onda al tocar cualquier botón, fichas que se inclinan bajo el dedo y que se abren hasta volverse su pantalla
// Se apaga con «menos movimiento» del teléfono o en Ajustes → Apariencia (html[data-quieto]).
import { chispas } from './fiesta.js';
import { mirar } from './loro.js';

export const quieto = () => document.documentElement.hasAttribute('data-quieto') || !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export function ponerMovimiento(si) { document.documentElement.toggleAttribute('data-quieto', !si); }

const crea = (cls, padre) => { const e = document.createElement('i'); e.className = cls; padre?.append(e); return e; };

// La ciudad de la portada y del mapa. Es solo adorno: no se lee ni se enfoca.
export function escena() {
  const d = document.createElement('div');
  d.className = 'escena';
  d.setAttribute('aria-hidden', 'true');
  for (const c of ['astro', 'nubes', 'fugaz', 'lejos', 'vuela', 'cerca', 'bus', 'carro', 'suelo']) crea('e-' + c, d);
  return d;
}

// ------------------------------------------------------------------ Aire de cada mundo
const PIEZAS = 11;
function aire() {
  if (document.querySelector('.aire')) return;
  const d = document.createElement('div');
  d.className = 'aire';
  d.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < PIEZAS; i++) {
    const p = crea('', d);
    // Repartidas sin azar: siempre quedan bien separadas.
    p.style.cssText = `--x:${((i * 61) % 97) + 1}vw;--t:${11 + ((i * 7) % 9)}s;--d:-${((i * 37) % 19)}s;--s:${0.6 + ((i * 5) % 7) / 8};--v:${i % 2 ? 1 : -1}`;
  }
  document.body.prepend(d);
}

// ------------------------------------------------------------------ Tocar
let onda = null;
function tocar(e) {
  mirar(e.clientX, e.clientY);
  const b = e.target.closest?.('button, summary, .chip, label.check');
  if (!b || b.disabled || quieto()) return;
  // Onda del color de la sección donde tocó.
  onda?.remove();
  onda = crea('onda', document.body);
  onda.style.left = e.clientX + 'px';
  onda.style.top = e.clientY + 'px';
  const esta = onda;
  setTimeout(() => esta.remove(), 520);
  // La ficha se inclina hacia donde se presiona.
  const f = e.target.closest?.('.dash-tile, .place, .dash-cta');
  if (f) {
    const r = f.getBoundingClientRect();
    f.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -14).toFixed(1) + 'deg');
    f.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 16).toFixed(1) + 'deg');
  }
}

// La ficha tocada crece hasta llenar la pantalla: se «entra» a ese mundo.
let puerta = null;
function anotarPuerta(e) {
  const f = e.target.closest?.('.dash-tile');
  if (!f) return;
  const tema = [...f.classList].find(c => c.startsWith('tema-'));
  puerta = { r: f.getBoundingClientRect(), tema, at: Date.now() };
}
export function abrirPuerta(el) {
  const p = puerta;
  puerta = null;
  if (!p || Date.now() - p.at > 1500 || quieto() || el?.classList?.contains('dashboard')) return false;
  const d = document.createElement('div');
  d.className = 'puerta tema ' + (p.tema || '');
  d.setAttribute('aria-hidden', 'true');
  document.body.append(d);
  const { r } = p, W = innerWidth, H = innerHeight;
  const desde = `inset(${Math.max(0, r.top)}px ${Math.max(0, W - r.right)}px ${Math.max(0, H - r.bottom)}px ${Math.max(0, r.left)}px round 30px)`;
  d.animate([
    { clipPath: desde, opacity: 1, easing: 'cubic-bezier(.4,0,.2,1)' },
    { clipPath: 'inset(0 0 0 0 round 0px)', opacity: 1, offset: 0.55 },
    { clipPath: 'inset(0 0 0 0 round 0px)', opacity: 0 },
  ], { duration: 620, fill: 'both' });
  setTimeout(() => d.remove(), 640);
  return true;
}

// Tocar el cielo de la portada: de día suelta un globo; de noche, fuegos artificiales.
function tocarCielo(e) {
  const hero = e.target.closest?.('.dash-hero, .home-header');
  if (!hero || e.target.closest('button') || quieto()) return;
  if (document.body.dataset.hora === 'noche') { chispas(e.clientX, e.clientY, 30); setTimeout(() => chispas(e.clientX + 46, e.clientY - 34, 20), 180); return; }
  const g = crea('suelto', document.body);
  g.style.left = e.clientX - 18 + 'px';
  g.style.top = e.clientY - 26 + 'px';
  g.animate([{ transform: 'translateY(0) scale(.3) rotate(-6deg)', opacity: 1 }, { transform: 'translate(16px, -90px) scale(1) rotate(7deg)', opacity: 1, offset: 0.3 }, { transform: 'translate(-12px, -230px) rotate(-6deg)', opacity: 1, offset: 0.7 }, { transform: 'translate(18px, -380px) rotate(5deg)', opacity: 0 }], { duration: 3600, easing: 'ease-out', fill: 'both' });
  setTimeout(() => g.remove(), 3650);
}

// Inclinar el teléfono (o mover el ratón) desplaza las capas de la ciudad: lo cercano, más; lo lejano, menos.
// v110: solo pide un cuadro nuevo si hay ciudad en pantalla y la inclinación cambió de verdad (en pasos de 0,05):
// antes cada lectura del sensor (60 por segundo) hacía dibujar la pantalla, hubiera ciudad o no, y calentaba el teléfono.
let gx = 0, gy = 0, pedido = false;
export const paso = v => Math.round(Math.max(-1, Math.min(1, v)) * 20) / 20 || 0;
function inclinar(x, y) {
  gx = paso(x);
  gy = paso(y);
  if (pedido || document.hidden || quieto() || scrollY > 460) return;
  const c = document.querySelector('.escena');
  if (!c || (c.style.getPropertyValue('--gx') === String(gx) && c.style.getPropertyValue('--gy') === String(gy))) return;
  pedido = true;
  requestAnimationFrame(() => {
    pedido = false;
    c.style.setProperty('--gx', String(gx));
    c.style.setProperty('--gy', String(gy));
  });
}
const alInclinar = e => { if (e.gamma != null) inclinar(e.gamma / 28, ((e.beta ?? 45) - 45) / 34); };

// ------------------------------------------------------------------ Reposo (v110)
// Una animación que nunca termina obliga al teléfono a dibujar 60 veces por segundo sin parar, y eso lo calienta.
// Tras unos segundos sin tocar, se pausan las de adorno que no terminan (Kiko, la ciudad, el aire, la barra) y se
// apaga el sensor de inclinación; el primer toque, una pantalla nueva o volver a la app las siguen donde iban.
// No se pausan las que avisan algo (cargando, grabando, pendiente) ni las que siguen al dedo al bajar (view()).
export const REPOSO_MS = 6000;
const AVISO = '.spin, .recording, .pulse, .pending';
export const esAdorno = (a, linea) => a.effect?.getTiming?.().iterations === Infinity && a.timeline === linea && !a.effect.target?.closest?.(AVISO);
let dormidas = [], reposando = false, reloj = 0;
function reposar() {
  if (document.hidden) return;   // en segundo plano Chrome ya no dibuja; al volver, despierta
  reposando = true;
  dormidas = (document.getAnimations?.() || []).filter(a => esAdorno(a, document.timeline));
  for (const a of dormidas) a.pause();
  removeEventListener('deviceorientation', alInclinar);
}
export function despertar() {
  if (!globalThis.document?.body) return;
  clearTimeout(reloj);
  if (reposando) {
    reposando = false;
    for (const a of dormidas) if (a.effect?.target?.isConnected) a.play();
    dormidas = [];
    addEventListener('deviceorientation', alInclinar);
  }
  reloj = setTimeout(reposar, REPOSO_MS);
}

// Números que suben contando (los puntos de una charla, la nota…).
export function contar(el, hasta, ms = 900) {
  if (!el || quieto() || !(hasta > 0)) return;
  const t0 = performance.now();
  const paso = t => {
    const k = Math.min(1, (t - t0) / ms);
    el.nodeValue = String(Math.round(hasta * (1 - (1 - k) ** 3)));
    if (k < 1 && el.isConnected) requestAnimationFrame(paso); else el.nodeValue = String(hasta);
  };
  requestAnimationFrame(paso);
}

// Cuida la fluidez: mide unos segundos y, si el teléfono se queda corto, quita los adornos que más gastan.
// Los saltos muy largos (app en segundo plano, pestaña tapada) no cuentan.
export function vaLento(saltos) {
  const buenos = saltos.filter(ms => ms < 250).sort((a, b) => a - b);
  return buenos.length >= 40 && buenos[Math.floor(buenos.length / 2)] > 34;
}
export function medirFluidez() {
  if (quieto() || document.hidden) return;
  const saltos = [];
  let antes = performance.now();
  const paso = t => {
    saltos.push(t - antes);
    antes = t;
    if (saltos.length < 110) return requestAnimationFrame(paso);
    if (vaLento(saltos)) document.documentElement.setAttribute('data-ligero', '');
  };
  requestAnimationFrame(paso);
}

export function vivir() {
  if (!globalThis.document?.body) return;
  aire();
  const op = { capture: true, passive: true };
  document.addEventListener('pointerdown', tocar, op);
  document.addEventListener('click', anotarPuerta, op);
  document.addEventListener('click', tocarCielo, op);
  if (globalThis.matchMedia?.('(hover: hover)').matches) {
    document.addEventListener('pointermove', e => { mirar(e.clientX, e.clientY); inclinar((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * 2); }, op);
  }
  setTimeout(medirFluidez, 4000);
  globalThis.addEventListener('deviceorientation', alInclinar);
  document.addEventListener('pointerdown', despertar, op);
  document.addEventListener('keydown', despertar, op);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) despertar(); });
  despertar();
}
