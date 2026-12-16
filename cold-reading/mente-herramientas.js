/* ---------- Herramientas de «Soltar y volver a construir» ----------
   tool:valores (ordenar por duelos), tool:alter (ficha y encendido del alter ego) y tool:buzon (cartas con fecha para el yo futuro).
   Guarda en progress.mente: vals {pick, own, ans, ord, d}, alter {campos, log: [{d, t}]} y buzon [{d, a, t, r, v}]. Datos en mente-raiz.js. */

/* Orden por inserción binaria: con cada respuesta, la palabra nueva busca su lugar. Devuelve el duelo siguiente o la lista ordenada. */
function mxRank5(pick, ans) {
  const out = [];
  let q = 0;
  for (const w of pick) {
    let lo = 0, hi = out.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (q >= ans.length) return { a: w, b: out[mid], n: q };
      if (ans[q]) hi = mid; else lo = mid + 1;
      q += 1;
    }
    out.splice(lo, 0, w);
  }
  return { ord: out, n: q };
}
/* Cuántos duelos puede haber como mucho, para mostrar el avance. */
function mxDuels(n) { let t = 0; for (let k = 1; k < n; k += 1) t += Math.ceil(Math.log2(k + 1)); return t; }

function mxVals(box) {
  const D = mxData(), V = D.vals && typeof D.vals === "object" ? D.vals : (D.vals = {});
  for (const k of ["pick", "own", "ans", "ord"]) if (!Array.isArray(V[k])) V[k] = [];
  const MAX = 8, MIN = 5;
  const show = () => {
    box.innerHTML = `<section class="card mx-vals"><h3>Tus cinco, en orden</h3><ol>${V.ord.slice(0, 5).map(w => `<li>${esc(w)}</li>`).join("")}</ol>
      ${V.ord.length > 5 ? `<p class="mi-dim">También te importan: ${esc(V.ord.slice(5).map(miUncap).join(", "))}. Hoy no mandan.</p>` : ""}
      <p>Ahora mira tu semana. ¿Dónde está «${esc(miUncap(V.ord[0]))}»? Si no aparece, ponle día y hora.</p>
      <div class="row-actions"><button type="button" class="btn-secondary" data-again>Ordenarlos otra vez</button></div><p class="mi-dim">Hecho el ${esc(miDate(V.d))}. Vuelve a hacerlo cuando cambie algo grande en tu vida.</p></section>`;
    box.querySelector("[data-again]").onclick = () => { sfx("click"); V.ord = []; V.ans = []; saveSoon(); pick(); };
  };
  const pick = () => {
    const all = [...MX_VALS, ...V.own];
    box.innerHTML = `<section class="card mx-vals"><h3>Escoge entre ${MIN} y ${MAX}</h3><p>Los que de verdad te mueven. No los que quedan bien.</p>
      <div class="mi-chips">${all.map(w => `<button type="button" data-w="${esc(w)}" aria-pressed="${V.pick.includes(w)}" class="${V.pick.includes(w) ? "on" : ""}">${esc(w)}</button>`).join("")}</div>
      <form class="mx-own"><label class="mi-lab">¿Falta uno tuyo?<input type="text" maxlength="24" placeholder="Curiosidad"></label><button type="submit" class="btn-secondary">Añadir</button></form>
      <div class="row-actions"><button type="button" class="btn-primary" data-go>Empezar los duelos</button></div><p class="mi-dim" aria-live="polite" id="mx-vn"></p></section>`;
    const go1 = box.querySelector("[data-go]"), say = () => { const n = V.pick.length; go1.disabled = n < MIN; box.querySelector("#mx-vn").textContent = n < MIN ? `Llevas ${n}. ${MIN - n === 1 ? "Falta 1" : `Faltan ${MIN - n}`}.` : `Llevas ${n}. ${n < MAX ? "Puedes empezar o añadir más." : "Es el máximo."}`; };
    box.querySelectorAll("[data-w]").forEach(b => { b.onclick = () => {
      const w = b.dataset.w, i = V.pick.indexOf(w);
      if (i < 0 && V.pick.length >= MAX) { toast("Ya tienes ocho", "Quita uno para poner otro.", "", "rp_values"); return; }
      if (i < 0) V.pick.push(w); else V.pick.splice(i, 1);
      V.ans = [];
      b.classList.toggle("on", i < 0);
      b.setAttribute("aria-pressed", i < 0);
      sfx("click"); saveSoon(); say();
    }; });
    box.querySelector(".mx-own").onsubmit = (e) => {
      e.preventDefault();
      const t = e.target.querySelector("input").value.trim().replace(/\s+/g, " "), w = t && t[0].toUpperCase() + t.slice(1);
      if (!w) return;
      if (!all.some(x => x.toLowerCase() === w.toLowerCase())) { V.own = [...V.own, w].slice(-6); if (V.pick.length < MAX) V.pick.push(w); V.ans = []; }
      V.pick = V.pick.filter(x => MX_VALS.includes(x) || V.own.includes(x));
      sfx("ok"); saveSoon(); pick();
    };
    go1.onclick = () => { sfx("click"); duel(); };
    say();
  };
  const duel = () => {
    const s = mxRank5(V.pick, V.ans);
    if (s.ord) { V.ord = s.ord; V.d = today(); persistProgress(); sfx("success"); show(); box.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
    const top = mxDuels(V.pick.length);
    box.innerHTML = `<section class="card mx-vals"><h3 tabindex="-1">Si solo pudieras tener uno, ¿cuál?</h3><div class="mi-prog"><i style="width:${Math.round(s.n / top * 100)}%"></i></div>
      <div class="mx-duel"><button type="button" data-v="1">${esc(s.a)}</button><button type="button" data-v="0">${esc(s.b)}</button></div>
      <div class="row-actions">${s.n ? `<button type="button" class="btn-secondary btn-sm" data-undo>Atrás</button>` : ""}<button type="button" class="mi-link" data-re>Cambiar mis palabras</button></div></section>`;
    box.querySelectorAll("[data-v]").forEach(b => { b.onclick = () => { V.ans.push(Number(b.dataset.v)); sfx("click"); saveSoon(); duel(); }; });
    const u = box.querySelector("[data-undo]");
    if (u) u.onclick = () => { V.ans.pop(); sfx("click"); saveSoon(); duel(); };
    box.querySelector("[data-re]").onclick = () => { V.ans = []; sfx("click"); saveSoon(); pick(); };
    box.querySelector("h3").focus({ preventScroll: true });
  };
  if (V.ord.length >= MIN) show(); else if (V.ans.length) duel(); else pick();
}

/* Ficha del alter ego. Primero se arma, después se enciende paso a paso y se anota qué hizo distinto. */
function mxAlter(box) {
  const D = mxData(), A = D.alter && typeof D.alter === "object" ? D.alter : (D.alter = {}), v = (k) => String(A[k] || "").trim();
  if (!Array.isArray(A.log)) A.log = [];
  const show = () => {
    box.innerHTML = `<article class="mx-carta mx-ficha"><p><small>Para esto entra</small><b>${esc(v("nombre"))}</b></p>${MX_ALTER.filter(([k]) => k !== "nombre" && v(k)).map(([k, lab]) => `<p><small>${esc(lab)}</small>${esc(v(k))}</p>`).join("")}</article>
      <div class="row-actions"><button type="button" class="btn-primary" data-on>Encenderlo ahora</button><button type="button" class="btn-secondary" data-ed>Cambiar la ficha</button></div>
      <section class="card"><h3>Prueba de campo</h3>${miArea("campo", "", "Se quedó callado después de dar el precio, y aceptaron", "¿Dónde entró y qué hizo distinto?")}<button type="button" class="btn-secondary" data-add>Guardarlo</button>
        ${A.log.length ? `<ul class="mi-list mi-ok">${A.log.slice(-5).reverse().map(x => `<li>${esc(x.t)} <small class="mi-dim">${esc(miDate(x.d))}</small></li>`).join("")}</ul>` : ""}</section>`;
    box.querySelector("[data-on]").onclick = () => { sfx("click"); light(0); };
    box.querySelector("[data-ed]").onclick = () => { sfx("click"); form(); };
    box.querySelector("[data-add]").onclick = () => { const x = box.querySelector("[data-txt=campo]"), t = x.value.trim(); if (!t) { x.focus(); return; } A.log = [...A.log, { d: today(), t: t.slice(0, 300) }].slice(-20); persistProgress(); sfx("success"); show(); };
  };
  const light = (i) => {
    const S = [["El objeto", v("objeto") ? `Póntelo o tócalo: ${miUncap(v("objeto"))}.` : "Escoge algo que tengas a la mano y tócalo."], ["El cuerpo", v("cuerpo") ? `Párate así: ${miUncap(miDot(v("cuerpo")))}` : "Pies firmes, hombros sueltos, mirada al frente."], ["El aire", "Suelta el aire despacio, una sola vez."], ["La frase", v("frase") ? `Dila en voz alta: «${v("frase").replace(/[«».]+$|^[«"]/g, "")}».` : `Di en voz alta: «esto lo hace ${v("nombre")}».`], ["Adentro", `${miDot(v("nombre"))} Ya puedes entrar. Al terminar, quítate el objeto.`]], last = i === S.length - 1;
    box.innerHTML = `<section class="tl-stage"><small>${i + 1} de ${S.length}</small><h3 tabindex="-1">${esc(S[i][0])}</h3><p>${esc(S[i][1])}</p><div class="row-actions"><button type="button" class="btn-primary" data-n>${last ? "Listo" : "Ya"}</button>${last ? "" : `<button type="button" class="btn-secondary" data-x>Salir</button>`}</div></section>`;
    box.querySelector("[data-n]").onclick = () => { sfx(last ? "success" : "ok"); if (last) show(); else light(i + 1); };
    const x = box.querySelector("[data-x]");
    if (x) x.onclick = () => { sfx("click"); show(); };
    box.querySelector("h3").focus({ preventScroll: true });
    box.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  const form = () => {
    box.innerHTML = `<div class="card mx-form">${MX_ALTER.map(([k, lab, ph]) => miArea(k, A[k], ph, lab)).join("")}<button type="button" class="btn-primary" data-save>Guardar mi personaje</button></div>`;
    box.querySelectorAll("[data-txt]").forEach(x => { x.oninput = () => { A[x.dataset.txt] = x.value; saveSoon(); }; });
    box.querySelector("[data-save]").onclick = () => {
      MX_ALTER.forEach(([k]) => { A[k] = v(k); });
      const miss = ["cancha", "nombre"].find(k => !A[k]);
      if (miss) { toast(miss === "cancha" ? "Falta la cancha" : "Falta el nombre", "Con eso ya se puede encender.", "", "rp_ae_powers"); box.querySelector(`[data-txt=${miss}]`).focus(); return; }
      A.d = today(); persistProgress(); sfx("success"); show(); box.scrollIntoView({ block: "start", behavior: "smooth" });
    };
  };
  if (A.d && v("nombre")) show(); else form();
}

/* Buzón: cartas para el yo futuro, con la respuesta que la persona imagina y una fecha para abrirlas. */
function mxAddDays(n, years) { const d = new Date(`${today()}T12:00`); if (years) d.setFullYear(d.getFullYear() + years); else d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function mxLongDate(d) { return new Date(`${d}T12:00`).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" }); }
function mxDue() { return (Array.isArray(state.progress.mente?.buzon) ? state.progress.mente.buzon : []).filter(x => !x.v && x.a <= today()); }

function mxBuzon(box) {
  const D = mxData();
  if (!Array.isArray(D.buzon)) D.buzon = [];
  const W = [["30", "En un mes", mxAddDays(30)], ["1", "En un año", mxAddDays(0, 1)], ["3", "En tres años", mxAddDays(0, 3)]], dr = { a: W[1][2], t: "", r: "" };
  const list = () => {
    box.innerHTML = `${D.buzon.map((x, i) => { const open = x.v || x.a <= today(); return `<article class="card mx-sobre"><h3>${open && !x.v ? "Ya puedes abrirla" : x.v ? "Carta abierta" : "Carta cerrada"}</h3><p class="mi-dim">Escrita el ${esc(mxLongDate(x.d))}. ${x.v ? "" : `${open ? "Se abría" : "Se abre"} el ${esc(mxLongDate(x.a))}.`}</p>
        ${x.v ? `<blockquote>${esc(x.t)}</blockquote>${x.r ? `<p><b>Lo que te contestaste ese día</b></p><blockquote>${esc(x.r)}</blockquote>` : ""}` : ""}
        <div class="row-actions">${x.v ? "" : `<button type="button" class="${open ? "btn-primary" : "btn-secondary"} btn-sm" data-op="${i}">${open ? "Abrirla" : "Abrirla antes"}</button>`}<button type="button" class="mi-link" data-rm="${i}">Borrar</button></div></article>`; }).join("")}
      <button type="button" class="${D.buzon.length ? "btn-secondary" : "btn-primary"}" data-new>${D.buzon.length ? "Escribir otra" : "Escribirle a mi yo futuro"}</button><p class="mi-dim">Se guardan en tu dispositivo. La app te las muestra aquí cuando llega la fecha.</p>`;
    const sure = (b, f) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "¿Seguro? Toca otra vez"; return; } f(); };
    box.querySelector("[data-new]").onclick = () => { sfx("click"); write(); };
    box.querySelectorAll("[data-op]").forEach(b => { b.onclick = () => { const x = D.buzon[b.dataset.op], f = () => { x.v = today(); persistProgress(); sfx("success"); list(); }; if (x.a <= today()) f(); else { sfx("click"); sure(b, f); } }; });
    box.querySelectorAll("[data-rm]").forEach(b => { b.onclick = () => { sfx("click"); sure(b, () => { D.buzon.splice(Number(b.dataset.rm), 1); persistProgress(); list(); }); }; });
  };
  const field = (k, lab, ph) => `<label class="mi-lab">${lab}<textarea data-k="${k}" rows="6" maxlength="2000" placeholder="${ph}">${esc(dr[k])}</textarea></label>`;
  const keep = () => { const x = box.querySelector("[data-k]"); dr[x.dataset.k] = x.value.trim(); return dr[x.dataset.k]; };
  const write = () => {
    box.innerHTML = `<section class="card mx-form"><h3 tabindex="-1">De ti, hoy</h3><p class="mi-lab">¿Cuándo la abres?</p><div class="mi-chips">${W.map(([k, n, d]) => `<button type="button" data-a="${d}" aria-pressed="${dr.a === d}" class="${dr.a === d ? "on" : ""}">${n}</button>`).join("")}</div>
      ${field("t", "Cuéntale cómo estás, qué te preocupa y qué le estás preparando.", "Hola. Hoy tengo cuarenta y uno y estoy en la mesa de la cocina…")}
      <div class="row-actions"><button type="button" class="btn-primary" data-n>Ahora que conteste</button><button type="button" class="btn-secondary" data-x>Cancelar</button></div></section>`;
    box.querySelectorAll("[data-a]").forEach(b => { b.onclick = () => { dr.a = b.dataset.a; box.querySelectorAll("[data-a]").forEach(o => { const on = o === b; o.classList.toggle("on", on); o.setAttribute("aria-pressed", on); }); sfx("click"); }; });
    box.querySelector("[data-x]").onclick = () => { sfx("click"); list(); };
    box.querySelector("[data-n]").onclick = () => { if (!keep()) { box.querySelector("[data-k]").focus(); return; } sfx("ok"); answer(); };
    box.querySelector("h3").focus({ preventScroll: true });
  };
  const answer = () => {
    box.innerHTML = `<section class="card mx-form"><h3 tabindex="-1">Desde allá, para ti</h3><p>Levántate y siéntate en otro lugar, de verdad. Ahora es el ${esc(mxLongDate(dr.a))}. Ya pasaste por esto. Contéstate con cariño.</p>
      ${field("r", "¿Qué agradeces? ¿Qué aconsejas? ¿Qué no valía la pena?", "Gracias por la cita que pediste ese lunes…")}
      <div class="row-actions"><button type="button" class="btn-primary" data-s>Cerrar el sobre</button><button type="button" class="btn-secondary" data-b>Volver a mi carta</button></div></section>`;
    box.querySelector("[data-b]").onclick = () => { keep(); sfx("click"); write(); };
    box.querySelector("[data-s]").onclick = () => {
      keep();
      D.buzon = [{ d: today(), a: dr.a, t: dr.t, r: dr.r }, ...D.buzon].slice(0, 20);
      dr.t = ""; dr.r = "";
      persistProgress();
      sfx("success");
      toast("Sobre cerrado", `Se abre el ${mxLongDate(D.buzon[0].a)}.`, "", "im_future_self");
      list();
      box.scrollIntoView({ block: "start", behavior: "smooth" });
    };
    box.querySelector("h3").focus({ preventScroll: true });
  };
  list();
}
