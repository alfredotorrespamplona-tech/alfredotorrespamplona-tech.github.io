/* Que el celular no se caliente: nada se queda encendido sin usarse.
   - El motor de sonido (AudioContext) gasta aunque no suene: se duerme solo unos segundos después del último sonido.
   - Los dibujos animados van a unos 30 cuadros por segundo, no a los 60 o 120 de la pantalla.
   - Al salir de la app se apagan la cámara, el micrófono, el metrónomo y la pista de tono. */

/* Despierta el sonido. Siempre llama a resume(): mientras se duerme, el navegador todavía dice «running». */
function batWake(ctx) {
  clearTimeout(ctx.batT);
  if (ctx.state !== "closed") ctx.resume().catch(() => {});
}
/* Lo duerme cuando terminen de sonar los próximos «secs» segundos. busy() = hay algo sonando sin final. */
function batRest(ctx, secs = 0, busy = null) {
  const now = performance.now();
  ctx.batEnd = Math.max(ctx.batEnd || 0, now + secs * 1000 + 3000);
  clearTimeout(ctx.batT);
  ctx.batT = setTimeout(() => { if (ctx.state === "running" && !busy?.()) ctx.suspend().catch(() => {}); }, ctx.batEnd - now);
}

/* Como requestAnimationFrame, pero a unos 30 cuadros por segundo. */
function batFrame(fn) { setTimeout(() => requestAnimationFrame(fn), 20); }

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return;
  if (typeof VZT !== "undefined" && VZT.cam) {
    vzCamStop();
    const msg = document.getElementById("vz-cam-msg");
    if (msg) msg.textContent = "Apagué la cámara al salir. Enciéndela otra vez.";
  }
  if (typeof VZ !== "undefined") {
    if (VZ.live) vzMicStop(); // guarda lo que alcanzaste a grabar
    vzHumStop();
  }
  if (typeof VZM !== "undefined" && VZM.on) vzMetroStop();
});
