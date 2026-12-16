/* ---------- Con Dios: ejemplos, desafíos y práctica ----------
   Completa mente-fe.js. Se carga después de mente-practica.js porque añade un ejercicio y un desafío (con fe: true, para que solo salgan en esta sección).
   Las historias bíblicas van resumidas con palabras propias y con su referencia. Los ejemplos de hoy son inventados. Nada promete un resultado. */

const FE_STORIES = [
  ["La viuda y el aceite", "Debía tanto que iban a llevarse a sus hijos. Eliseo no le dio dinero. Le preguntó: «¿qué tienes en tu casa?». Un poco de aceite. Le pidió que consiguiera vasijas prestadas con todos los vecinos, que las llenara, que vendiera y que pagara.", "Antes de pedir lo que falta, mira lo que ya hay. ¿Qué tienes en tu casa? ¿A quién puedes pedirle una vasija?", "2 Reyes 4:1-7"],
  ["Ana, sin palabras bonitas", "Lloraba y movía los labios sin voz. El sacerdote creyó que había tomado. Ella contestó: «estoy desahogando mi alma». Se fue a comer, y su cara ya no era la misma. La respuesta todavía no había llegado.", "Se puede salir en paz antes de tener la respuesta. No hace falta hablar bien: hace falta hablar de verdad.", "1 Samuel 1:10-18"],
  ["José y los graneros", "Sabía que venían siete años buenos y siete malos. No se quedó esperando: propuso guardar una quinta parte de cada cosecha. Cuando llegó el hambre, hubo comida.", "La fe no le quita el puesto al ahorro. En tus meses buenos, ¿qué guardas?", "Génesis 41:29-36"]
];

/* Un ejemplo de hoy para cada uno de los siete pasos, en el mismo orden de FE_STEPS. */
const FE_EJ = [
  "Son las cinco y media. Clara se sienta en el borde de la cama antes de que todos despierten. Deja el celular en la cocina. «Aquí estoy.» Dos minutos. Nada más.",
  "Tomás llegó furioso con el mundo. Se obligó a nombrar tres cosas. «El café. Que mi hijo me esperó despierto. Que el bus pasó.» Seguía con problemas. Ya no estaba vacío.",
  "Decía «Señor, ayúdame» desde hacía años. Esta vez dijo: «necesito doscientos mil para la matrícula antes del quince». Al decirlo claro, se acordó de la beca del municipio.",
  "Quería un carro más grande. Se preguntó para qué. La verdad: para que lo viera su cuñado. Se rio a solas. Pidió uno que prendiera por las mañanas.",
  "Entregó la hoja de vida y después la revisaba en la cabeza cada hora. Abrió las manos sobre la mesa: «esto ya no lo sostengo yo». Esa noche durmió.",
  "Puso la oración en una hoja y debajo hizo la cuenta: cuesta diez, tengo dos, aparto uno al mes. Ocho meses. Dejó de ser un sueño y fue un calendario.",
  "Oró por trabajo en la mañana. En la tarde arregló la bicicleta del vecino, llevó dos hojas de vida y llamó a un primo. Su mano en el arado."
];

const FE_DES = [
  ["Fácil", "Pasa dos minutos en silencio antes de mirar el celular.", "Agradece por tres cosas con detalle, sin pedir ninguna.", "Ora por el bien de alguien que te cae mal. Corto y en serio."],
  ["Medio", "Escribe una petición clara en tu cuaderno y, debajo, tu parte con fecha.", "Devuelve, paga o aclara algo que tenías pendiente con alguien.", "Ayuda a una persona sin que sepa que fuiste tú (Mateo 6:3-4)."],
  ["Difícil", "Siete noches seguidas con los siete pasos, aunque sea en cinco minutos.", "Lee completa una de las tres historias de arriba y cuéntasela a alguien con tus palabras.", "Escoge algo que agarras muy fuerte y di «si la respuesta es no, sigo confiando». Cuéntale a alguien de confianza qué se movió por dentro."]
];

MX_TALLER.push({ id: "orar", fe: true, n: "Pide con tus palabras", icon: "rp_sanctuary", d: "Convierte una preocupación en una petición clara, con tu parte incluida.", q: "¿Cómo se lo dirías a Dios?",
  ck: ["Se entiende qué pides", "No regateas ni amenazas", "Dices cuál es tu parte"], L: [
    ["Debes dos meses de arriendo y no has hablado con el dueño.", "Señor, debo dos meses y me da vergüenza. Dame valor para llamar hoy al dueño y cabeza para hacer un plan. Yo pongo la llamada."],
    ["Tu hijo adolescente casi no te habla.", "Padre, cuida a mi hijo y enséñame a escucharlo sin sermón. Hoy voy a sentarme a su lado sin preguntarle nada de las notas."],
    ["Mañana te dan los resultados de un examen médico.", "Señor, tengo miedo. Acompáñame mañana, sea lo que sea, y guía al médico. Yo voy a ir, con mi hermana, y a preguntar todo."],
    ["Quieres un negocio propio y ya se te fueron dos ideas.", "Dios, quiero trabajar en algo mío que le sirva a la gente. Si este es bueno, ábrelo; si no, muéstrame otro. Esta semana pregunto a cinco clientes."],
    ["Un compañero se quedó con el puesto que tú querías.", "Padre, me dolió y me dio envidia. Límpiame eso. Ayúdame a felicitarlo de verdad. Mañana le pregunto a mi jefe qué me falta a mí."],
    ["Llevas meses pidiendo pareja y te sientes sin nadie.", "Señor, me pesa no tener con quién compartir. Te pido un amor bueno y paz mientras llega. Este mes acepto las invitaciones que siempre rechazo."],
    ["Tu mamá está muy enferma.", "Padre, la quiero tanto. Si es posible, dale más tiempo; si no, que no le duela y que no esté sola. Yo estoy con ella los martes y los jueves."],
    ["Te fue muy bien este mes y no sabes ni qué decir.", "Gracias, Señor. Esto no lo hice por mi cuenta. Guárdame de creerme más que otros. Hoy aparto una parte para ahorrar y otra para doña Rosa."]
  ] });

MX_RETOS.push({ id: "dios7", fe: true, lv: 3, n: "Siete días de puerta cerrada", icon: "rp_sanctuary", d: "Un rato corto con Dios cada día, y una cosa hecha con las manos.", st: [
  "Cierra la puerta. Dos minutos de silencio. Solo «aquí estoy» (Mateo 6:6).",
  "Escribe siete cosas por las que das gracias, con detalle.",
  "Escribe una petición clara. Debajo: para qué la quieres.",
  "Haz algo bueno por alguien y no lo cuentes.",
  "Arregla algo que dependa de ti: una deuda, una palabra, una disculpa. Si esa persona te hizo daño, no tienes que buscarla.",
  "Abre las manos y di qué sueltas hoy.",
  "Haz la primera pieza de tu parte. Por la noche, da gracias por la semana, haya llegado algo o no."
], win: "¿Qué cambió en ti en estos siete días?", lim: "No es un trato con Dios ni una prueba de fe. Si un día no se puede, sigues al siguiente." });

function fePracHtml() {
  const de = feData().de || {};
  return `<section><h3 class="mi-h">Tres historias para mirar de cerca</h3><div class="mx-books fe-ideas">${FE_STORIES.map(([a, b, c, r], i) => `<article><h4>${esc(a)}</h4><p>${esc(b)}</p><p><b>Para ti:</b> ${esc(c)}</p>${feRef(r)}${ptDeepBtn(`fs:${i}`)}</article>`).join("")}</div></section>
    <section><h3 class="mi-h">Practícalo ahora</h3><div class="mi-two">${tlRow("tal:orar")}${tlRow("rt:dios7")}</div></section>
    <section><h3 class="mi-h">Desafíos con Dios</h3><p class="mi-p">Escoge uno. No se hacen para ganarse nada: son formas de caminar.</p>${FE_DES.map(([lv, ...L], a) => `<h4 class="mi-h4">${lv}</h4><div class="tl-des">${L.map((t, b) => { const k = `${a}${b}`; return `<button type="button" class="mi-tick${de[k] ? " on" : ""}" data-fedes="${k}" aria-pressed="${!!de[k]}"><i aria-hidden="true"></i><span>${esc(t)}</span></button>`; }).join("")}</div>`).join("")}</section>`;
}
function fePracBind(ws) {
  ws.querySelectorAll("[data-fedes]").forEach(b => { b.onclick = () => {
    const D = feData(), de = D.de || (D.de = {}), k = b.dataset.fedes, on = !de[k];
    if (on) de[k] = today(); else delete de[k];
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
    sfx(on ? "success" : "click");
    persistProgress();
  }; });
}
