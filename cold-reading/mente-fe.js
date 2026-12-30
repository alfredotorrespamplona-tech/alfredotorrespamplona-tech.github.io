/* ---------- Con Dios: de lo invisible a lo visible ----------
   Sección opcional de «Tu mente a tu favor», desde la fe cristiana. Va aparte de lo que tiene estudios y lo dice en pantalla.
   Referencias bíblicas resumidas con palabras propias. No promete resultados ni habla en nombre de Dios.
   Páginas: fe (portada), fe:pedir (siete pasos guiados) y, en mente-fe-versiculos.js, fe:versos y fe:v-<id>. Se guarda en progress.mente.fe = { i, a, ped: [{ d, que, para, acto, r, t }] }. */

const FE_NAME = "Con Dios", FE_ICON = "rp_sanctuary", FE_COLOR = "#e9c46a";

const FE_IDEAS = [
  ["Lo que ves no es todo", "Lo visible es temporal y lo que no se ve es eterno. Y lo que hoy se puede tocar salió de algo que no se veía.", "2 Corintios 4:18 · Hebreos 11:3"],
  ["No tienes que viajar a ningún lado", "No hace falta un ritual, un trance ni un intermediario que cobre. Cierras la puerta, hablas con tu Padre y Él te oye en lo secreto.", "Mateo 6:6"],
  ["Se conversa, no se controla", "Orar no es meter un código para que Dios obedezca. Es poner tu deseo en sus manos y dejar que también te cambie a ti.", "Lucas 22:42"],
  ["Tú vales más que lo que pides", "Estás hecho a su imagen. La vida de una persona no depende de la cantidad de cosas que tiene.", "Génesis 1:27 · Lucas 12:15"],
  ["Él da la capacidad; tú pones las manos", "La fuerza para producir riqueza se recibe, y se usa trabajando. Nehemías oró, pidió permiso, hizo cuentas y levantó el muro con su gente.", "Deuteronomio 8:18 · Nehemías 2 y 4"]
];

const FE_HEART = [
  ["¿Puedo pedirlo sin mentir ni quitarle nada a nadie?", "Si para tenerlo hay que engañar, no lo pidas: cámbialo. Dios no contradice lo que ya dijo.", "Éxodo 20:15-17"],
  ["¿Lo quiero para vivir y servir, y no para que me envidien?", "No es malo querer algo bonito. Mira si lo quieres a él o quieres que te miren a ti.", "Santiago 4:3"],
  ["Si no llega, ¿seguiría confiando?", "Si la respuesta es no, quizá ese deseo se sentó en una silla que no es suya. Habla de eso primero.", "Mateo 6:24"],
  ["¿Quiero de verdad hacer mi parte?", "Escribe un acto pequeño para esta semana. La fe que no se mueve está dormida.", "Santiago 2:17"],
  ["¿Estoy en paz con la gente?", "Si tienes algo pendiente con alguien, arregla lo que dependa de ti. Y si esa persona te hizo daño, estar en paz no te obliga a volver.", "Mateo 5:23-24 · Romanos 12:18"],
  ["¿A quién más le serviría que yo lo tuviera?", "Ponle nombre a una persona. Lo que se recibe con la mano abierta también alcanza para dar.", "2 Corintios 9:8"]
];

/* Pasos: id, nombre, título, explicación, campo [clave, etiqueta, ejemplo], referencia */
const FE_STEPS = [
  { n: "Aquiétate", t: "Cierra la puerta", p: "Busca un lugar a solas. Deja el celular en silencio después de leer esto. Suelta el aire despacio y di: «Aquí estoy».", r: "Mateo 6:6 · Salmo 46:10", rs: "suspiro" },
  { n: "Agradece", t: "Empieza por lo que ya tienes", p: "Antes de pedir, nombra tres cosas. Con detalle. Agradecer te recuerda que no llegas con las manos vacías.", f: ["gracias", "Gracias por…", "La risa de mi hija, que hoy amanecí bien, el trabajo de esta semana"], r: "1 Tesalonicenses 5:18" },
  { n: "Pide claro", t: "¿Qué quieres que haga por ti?", p: "Jesús le hizo esa pregunta a un ciego, aunque parecía obvio. Dilo con tus palabras, sin adornos.", f: ["que", "Señor, te pido…", "Un carro para trabajar y llevar a mis hijos"], r: "Marcos 10:51 · Filipenses 4:6" },
  { n: "Mira el corazón", t: "¿Para qué lo quieres?", p: "No para sentir culpa: para ver claro. Un deseo bueno también puede tener un motivo torcido, y se puede enderezar.", f: ["para", "Lo quiero para…", "Llegar a más clientes y no depender de que me lleven"], r: "Santiago 4:3" },
  { n: "Suéltalo", t: "Abre la mano", p: "Di en voz alta: «No se haga mi voluntad, sino la tuya». La respuesta puede ser sí, no o todavía no. Soltar no es rendirse: es dejar de cargarlo a solas.", f: ["suelto", "Hoy suelto…", "La angustia por la fecha"], r: "Lucas 22:42 · 1 Pedro 5:7" },
  { n: "Escribe y haz cuentas", t: "Que se pueda leer", p: "Escribe la visión con claridad y siéntate a calcular el costo, como quien va a construir una torre. Planear no es falta de fe.", f: ["cuenta", "Cuesta, tengo y me falta…", "Cuesta veinte, tengo tres, aparto medio al mes"], r: "Habacuc 2:2 · Lucas 14:28 · Proverbios 21:5", tool: "plano" },
  { n: "Mueve las manos", t: "Haz tu parte", p: "Escoge un acto honesto y pequeño para esta semana. Ora como quien confía y trabaja como quien cuida lo que le dieron.", f: ["acto", "Esta semana voy a…", "Pedir tres precios y vender la bicicleta"], r: "Santiago 2:17 · Colosenses 3:23" }
];

const FE_SIGNS = ["No necesitas mentir para que salga.", "Nadie queda herido por el camino.", "Te alegras cuando a otro le va bien.", "Puedes dormir aunque todavía no haya llegado.", "Cuando llega, te acuerdas de compartir."];
const FE_CARE = [
  ["Nadie puede venderte un milagro", "Si te piden dinero, joyas o secretos a cambio de una bendición, aléjate. Lo que Dios da no tiene tarifa (Hechos 8:20). Dar es libre y con alegría, nunca por miedo (2 Corintios 9:7)."],
  ["Si no llega, no es un castigo", "Pablo pidió tres veces que le quitaran un dolor y recibió otra respuesta (2 Corintios 12:8-9). No te midas la fe por lo que consigues, ni se la midas a nadie."],
  ["La Biblia prohíbe otros atajos", "Adivinar el futuro, la hechicería y consultar a los muertos (Deuteronomio 18:10-12). Si algo te pide eso, no es este camino."],
  ["La fe acompaña al médico y al banco", "Orar no reemplaza un tratamiento ni paga una deuda sola. Pedir ayuda también puede ser la respuesta."]
];

const FE_PRAYER = ["Señor, gracias por lo que ya tengo.", "Tú conoces lo que quiero y para qué lo quiero.", "Si es bueno para mí y para los míos, abre el camino y dame fuerza para hacer mi parte.", "Si no lo es, cámbiame el deseo y dame paz.", "Que el dinero me sirva y nunca me mande.", "Que lo que reciba alcance también para otros.", "No se haga mi voluntad, sino la tuya. Amén."];
const FE_ANS = ["Llegó", "Llegó de otra manera", "Todavía no", "La respuesta fue no"];

const FE_RULE = "La persona está en la sección de fe cristiana «Con Dios». Respeta su fe y habla con sencillez. Apóyate en pasajes bíblicos conocidos y no inventes citas; si no recuerdas bien una referencia, dilo. No hables en nombre de Dios, no prometas que algo va a llegar, no digas que si no llega es por falta de fe, no propongas adivinación, rituales ni contacto con muertos y no la presiones a dar dinero. Distingue lo que es fe de lo que tiene estudios. Une siempre la oración con un acto honesto y un plan. Para dudas profundas, sugiere hablar con su pastor, sacerdote o comunidad de confianza; si hay enfermedad, violencia, deudas graves o ideas de hacerse daño, dile que busque también ayuda profesional o emergencias (123 en Colombia, 112 en España).";

function feData() {
  const d = mxData();
  if (!d.fe || typeof d.fe !== "object") d.fe = {};
  if (!d.fe.a || typeof d.fe.a !== "object") d.fe.a = {};
  if (!Array.isArray(d.fe.ped)) d.fe.ped = [];
  return d.fe;
}

function feRef(r) { return `<small class="fe-ref">${esc(r)}</small>`; }

function fePage(ws) {
  const D = feData(), began = D.i > 0 || Object.values(D.a).some(Boolean);
  ws.innerHTML = `<div class="mi mx fe" style="${pc(FE_COLOR)}">${miBack("", MX_NAME)}
    <header class="fe-hero"><div><h2>De lo invisible a lo visible</h2><p>Cómo pedir, confiar y construir lo que quieres sin pasar por encima de Dios ni de nadie.</p>
      <div class="row-actions"><button type="button" class="btn-primary" data-mi="fe:pedir">${began ? "Seguir mi petición" : "Llevarle algo a Dios"}</button><button type="button" class="btn-secondary" id="fe-pray">${ico("sound")}<span>Oír la oración</span></button></div></div><div class="mx-hico">${ico(FE_ICON)}</div></header>
    <p class="fe-note">Esta parte es de fe cristiana y es opcional. Las demás partes tienen estudios o práctica detrás; esto se vive desde la fe y no se puede demostrar igual. Si no es tu camino, el resto del módulo funciona igual.</p>

    ${libOf("fe_biblia") ? libHtml(libOf("fe_biblia")) : ""}
    <section><h3 class="mi-h">Lo que enseña la Biblia</h3><div class="mx-books fe-ideas">${FE_IDEAS.map(([a, b, r], i) => `<article><h4>${esc(a)}</h4><p>${esc(b)}</p>${feRef(r)}${ptDeepBtn(`fi:${i}`)}</article>`).join("")}</div></section>

    ${fvHomeHtml()}

    <section><h3 class="mi-h">Los siete pasos</h3><ol class="fe-steps">${FE_STEPS.map((s, i) => `<li><b>${esc(s.n)}</b><span>${esc(s.p)}</span><p class="fe-ej">${esc(FE_EJ[i])}</p></li>`).join("")}</ol></section>
    ${fePracHtml()}

    <section class="card"><h3>Examen del corazón, antes de pedir</h3><p>Toca cada pregunta y contéstala por dentro. Nadie la va a calificar.</p>
      <div class="fe-heart">${FE_HEART.map(([q, a, r], i) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p>${feRef(r)}${ptDeepBtn(`fh:${i}`)}</details>`).join("")}</div></section>

    <section class="mx-carta fe-prayer">${FE_PRAYER.map(x => `<p>${esc(x)}</p>`).join("")}</section>

    <section><h3 class="mi-h">Mi cuaderno de oración</h3><div id="fe-ped"></div></section>

    <section class="mi-cols"><div><h3>Señales de que vas por buen camino</h3><ul class="mi-list mi-ok">${FE_SIGNS.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div><h3>Para seguir construyendo</h3><div class="fe-links">${miRow("tool:plano", "map", "El plano", "La cuenta y las piezas.")}${miRow("p:manifestar", "sparkles", "Manifestar en serio", "Lo que ayuda a pasar de la idea al hecho.")}${miRow("l:i1", "rp_values", "Tú no tienes precio", "La lección sobre tu valor y el dinero.")}</div></div></section>

    <section><h3 class="mi-h">Cuidado con esto</h3><dl class="mx-ap">${FE_CARE.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></section>
    <p class="mi-dim">Los pasajes están resumidos con palabras propias. Léelos completos en tu Biblia. Para preguntas profundas, habla con alguien de tu comunidad en quien confíes.</p></div>`;
  const pray = ws.querySelector("#fe-pray");
  if (!window.speechSynthesis) pray.remove(); else pray.onclick = () => miRead(FE_PRAYER, pray);
  feBook(ws.querySelector("#fe-ped"));
  fePracBind(ws);
}

function feBook(box) {
  const D = feData();
  box.innerHTML = D.ped.length ? `<div class="fe-book">${D.ped.map((p, i) => `<article><small>${esc(miDate(p.d))}</small><b>${esc(p.que)}</b>${p.acto ? `<p>Mi parte: ${esc(miUncap(p.acto))}</p>` : ""}
      <div class="mi-chips">${FE_ANS.map(x => `<button type="button" data-r="${i}" aria-pressed="${p.r === x}" class="${p.r === x ? "on" : ""}">${x}</button>`).join("")}</div>
      ${p.r ? miArea(`t${i}`, p.t, "Aprendí a esperar, y apareció una forma que no había visto", "¿Qué viste en este tiempo? (si quieres)") : ""}
      <button type="button" class="mi-link" data-rm="${i}">Borrar</button></article>`).join("")}</div>` : `<p>Aquí se guardan tus peticiones y lo que fue pasando. Solo en tu dispositivo.</p>`;
  box.querySelectorAll("[data-r]").forEach(b => { b.onclick = () => { const p = D.ped[b.dataset.r]; p.r = p.r === b.textContent ? "" : b.textContent; sfx("ok"); persistProgress(); feBook(box); }; });
  box.querySelectorAll("[data-txt]").forEach(x => { x.oninput = () => { D.ped[Number(x.dataset.txt.slice(1))].t = x.value.slice(0, 300); saveSoon(); }; });
  box.querySelectorAll("[data-rm]").forEach(b => { b.onclick = () => { sfx("click"); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "¿Seguro? Toca otra vez"; return; } D.ped.splice(Number(b.dataset.rm), 1); persistProgress(); feBook(box); }; });
}

function feAsk(ws) {
  const D = feData(), n = FE_STEPS.length, i = Math.min(Math.max(0, D.i || 0), n - 1), s = FE_STEPS[i], last = i === n - 1;
  ws.innerHTML = `<div class="mi mx fe mi-proc" style="${pc(FE_COLOR)}">
    <div class="mi-qtop"><button type="button" class="btn-secondary btn-sm" data-mi="fe">Guardar y salir</button><ol class="mi-dotline" aria-label="Paso ${i + 1} de ${n}">${FE_STEPS.map((_, k) => `<li class="${k < i ? "done" : k === i ? "on" : ""}"></li>`).join("")}</ol></div>
    <section class="mi-stage"><small>Paso ${i + 1} de ${n}: ${esc(miUncap(s.n))}</small><h2 tabindex="-1">${esc(s.t)}</h2><p class="mi-lead">${esc(s.p)}</p><details class="fe-ejd"><summary>Ver un ejemplo</summary><p>${esc(FE_EJ[i])}</p></details>
      ${s.rs ? `<button type="button" class="btn-secondary" data-mirs="${s.rs}">Aquietarme con el círculo</button>` : ""}
      ${s.f ? miArea(s.f[0], D.a[s.f[0]], s.f[2], s.f[1]) : ""}
      ${s.tool ? `<button type="button" class="btn-secondary" data-mi="tool:${s.tool}">Hacer la cuenta en el plano</button>` : ""}${feRef(s.r)}</section>
    <div class="mi-nav">${i ? `<button type="button" class="btn-secondary" id="fe-prev">Atrás</button>` : "<span></span>"}<button type="button" class="btn-primary" id="fe-next">${last ? "Dejarlo en sus manos" : "Seguir"}</button></div></div>`;
  const move = (k) => { sfx("click"); D.i = k; saveSoon(); renderFearView(ws); window.scrollTo({ top: 0 }); ws.querySelector(".mi-stage h2")?.focus({ preventScroll: true }); };
  const x = ws.querySelector("[data-txt]");
  if (x) x.oninput = () => { D.a[x.dataset.txt] = x.value; saveSoon(); };
  if (i) ws.querySelector("#fe-prev").onclick = () => move(i - 1);
  ws.querySelector("#fe-next").onclick = () => {
    if (!last) { move(i + 1); return; }
    const v = (k) => String(D.a[k] || "").trim().slice(0, 300);
    if (v("que")) D.ped.unshift({ d: today(), que: v("que"), para: v("para"), acto: v("acto"), r: "", t: "" });
    D.ped = D.ped.slice(0, 60);
    D.a = {}; D.i = 0;
    persistProgress();
    sfx("success");
    toast("Ya lo entregaste", "Ahora, tu parte: un paso pequeño esta semana.", "", FE_ICON);
    go("mind", { miPage: "fe" });
  };
}

function feTopic(base) {
  return { ...base, key: "x:fe", title: FE_NAME, icon: FE_ICON, color: FE_COLOR, rule: `${FE_RULE}\nCONTENIDO DE ESTA SECCIÓN (también vale como fuente, aunque los extractos de los cerebros no hablen de la Biblia):\n- ${[...FE_IDEAS.map(([a, b, r]) => `${miDot(a)} ${b} (${r})`), ...FE_STORIES.map(([a, b, c, r]) => `${miDot(a)} ${b} ${c} (${r})`), ...FE_STEPS.map((s, i) => `Paso ${i + 1}, ${miUncap(s.n)}: ${s.p} (${s.r})`), `Versículos con técnica, por si alguno le sirve: ${FE_VERSES.map(v => `${v[2]} («${v[5]}»)`).join("; ")}.`, ...FE_CARE.map(([a, b]) => `${miDot(a)} ${b}`)].join("\n- ")}`, say: ["Esta parte es de fe cristiana: cómo llevarle a Dios lo que quieres y hacer tu parte.", ...FE_IDEAS.map(([a, b]) => `${miDot(a)} ${b}`), "Los pasos son siete: aquietarte, agradecer, pedir claro, mirar el corazón, soltarlo, hacer cuentas y mover las manos.", "¿Qué te gustaría llevarle hoy?"] };
}
