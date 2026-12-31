/* Frase estoica del día y avisos programables.

   Las frases son traducciones propias de textos antiguos (dominio público), con libro y párrafo para
   buscarlas. Cada una trae una práctica para hoy: la frase se queda cuando la usas, no cuando la lees.
   En la web el aviso sale mientras la app está abierta (y en el sistema si diste permiso de
   notificaciones). En las APK lo programa Android (Avisos.java): suena y sale como una alarma aunque
   la app esté cerrada. Los ajustes viven en este aparato (crl.avisos.v1), nunca en el progreso. */

const ESTOICOS = [
  { t: "Lo que se interpone en el camino se vuelve el camino. El obstáculo a la acción hace avanzar la acción.", f: "Marco Aurelio, Meditaciones V,20", h: "Escribe el obstáculo más grande de hoy y una cosa que te obliga a aprender o a hacer. Haz esa cosa." },
  { t: "Unas cosas dependen de ti y otras no. De ti dependen tu juicio, tu deseo y lo que haces; lo demás, no. Ahí está toda tu libertad.", f: "Epicteto, Enquiridión 1", h: "Toma lo que más te preocupa hoy y pártelo en dos columnas: «depende de mí» y «no depende de mí». Actúa únicamente en la primera." },
  { t: "No es que tengamos poco tiempo: es que perdemos mucho.", f: "Séneca, Sobre la brevedad de la vida 1", h: "Mira cuánto tiempo pasaste ayer en el celular. Recupera hoy 30 minutos para algo que de verdad importe." },
  { t: "Tu mente toma el color de lo que piensas a menudo. Tíñela con ideas como esta: donde se puede vivir, se puede vivir bien.", f: "Marco Aurelio, Meditaciones V,16", h: "Elige la frase de hoy y repítela tres veces: al levantarte, a mediodía y antes de dormir." },
  { t: "No te perturban las cosas, sino lo que opinas de las cosas.", f: "Epicteto, Enquiridión 5", h: "Cuando algo te altere, di en voz baja: «no es esto lo que me altera, es lo que pienso de esto». Luego busca otra forma de verlo." },
  { t: "Sufrimos más en la imaginación que en la realidad.", f: "Séneca, Cartas a Lucilio 13", h: "Escribe lo que temes que pase y, al lado, lo que de verdad ha pasado hasta ahora. Compara." },
  { t: "Al amanecer, cuando te cueste levantarte, ten a mano esta idea: me levanto para hacer el trabajo de un ser humano. ¿Nací para quedarme bajo las cobijas?", f: "Marco Aurelio, Meditaciones V,1", h: "Mañana te levantas con la primera alarma, sin posponer, y te dices: «me levanto para hacer mi trabajo»." },
  { t: "Primero dite qué quieres ser. Luego haz lo que tengas que hacer.", f: "Epicteto, Disertaciones III,23", h: "Escribe «quiero ser…» y debajo una acción de hoy que lo demuestre. Hazla antes de la noche." },
  { t: "El mayor estorbo para vivir es la espera: depende del mañana y pierde el hoy.", f: "Séneca, Sobre la brevedad de la vida 9", h: "Lo que pensabas empezar «el lunes», empiézalo hoy, aunque sean 5 minutos." },
  { t: "Quita la opinión y quitas el «me hicieron daño». Quita el «me hicieron daño» y quitas el daño.", f: "Marco Aurelio, Meditaciones IV,7", h: "Cuando algo te moleste hoy, cuéntalo sin adjetivos, como lo contaría una cámara. Nota cuánto pesa después." },
  { t: "Todo hábito crece con los actos que le corresponden: caminar con caminar, correr con correr. Si quieres hacer algo, hazlo costumbre.", f: "Epicteto, Disertaciones II,18", h: "Escoge un hábito y hazlo hoy en su versión más pequeña: una flexión, una página, un minuto." },
  { t: "Ningún viento es favorable para quien no sabe a qué puerto va.", f: "Séneca, Cartas a Lucilio 71", h: "Escribe tu puerto: una meta concreta para este mes, con fecha." },
  { t: "Al empezar el día dite: hoy me cruzaré con gente entrometida, desagradecida, grosera y envidiosa. Nada de eso me puede dañar, porque nadie me puede obligar a obrar mal.", f: "Marco Aurelio, Meditaciones II,1", h: "Antes de salir, nombra dos roces que podrían pasarte hoy y decide desde ya cómo vas a responder con calma." },
  { t: "Si quieres progresar, acepta parecer tonto en las cosas de fuera.", f: "Epicteto, Enquiridión 13", h: "Haz hoy algo que te dé un poco de vergüenza y te haga crecer: una pregunta, un saludo, pedir ayuda." },
  { t: "Piensa de antemano en todo lo que puede pasar. Lo que esperas te golpea menos.", f: "Séneca, Cartas a Lucilio 91", h: "Antes de algo importante hoy, piensa qué podría salir mal y qué harías. Luego suéltalo y actúa." },
  { t: "Podrías irte de la vida ahora mismo. Que esa idea guíe lo que haces, lo que dices y lo que piensas.", f: "Marco Aurelio, Meditaciones II,11", h: "Antes de una decisión de hoy, pregúntate: «si este fuera mi último día, ¿haría esto?». Haz lo que responda tu mejor versión." },
  { t: "No pidas que las cosas pasen como quieres. Quiere que pasen como pasan, y te irá bien.", f: "Epicteto, Enquiridión 8", h: "Cuando algo no salga como querías, di: «esto es lo que hay; ¿qué hago con esto?». Y haz el siguiente paso." },
  { t: "Reclama tu tiempo para ti. Toma posesión de cada hora: mientras aplazamos, la vida pasa.", f: "Séneca, Cartas a Lucilio 1", h: "Esta noche planea por escrito la primera hora de mañana." },
  { t: "Haz cada cosa como si fuera la última de tu vida: sin prisa vacía, sin fingir y sin quejarte de lo que te tocó.", f: "Marco Aurelio, Meditaciones II,5", h: "Escoge una tarea pequeña y hazla completa y bien, sin el celular al lado." },
  { t: "No te ofende quien te insulta, sino tu opinión de que eso es una ofensa. Cuando alguien te irrite, es tu juicio el que te irrita.", f: "Epicteto, Enquiridión 20", h: "Si alguien te provoca hoy, espera antes de responder y pregúntate: «¿qué juicio mío se activó?»." },
  { t: "Dedica unos días a vivir con poco y pregúntate: ¿esto era lo que tanto temía?", f: "Séneca, Cartas a Lucilio 18", h: "Hoy prescinde de un gusto pequeño (un antojo, una compra). Nota que sigues bien: el miedo a perder pierde fuerza." },
  { t: "No vivas como si te quedaran diez mil años. Mientras vives, mientras puedes, hazte una buena persona.", f: "Marco Aurelio, Meditaciones IV,17", h: "Haz hoy una cosa buena que llevas días aplazando: una llamada, un perdón, un gracias." },
  { t: "Nada grande se hace de golpe, ni siquiera un racimo de uvas o un higo. Si quieres un higo, hace falta tiempo: que florezca, que dé fruto, que madure.", f: "Epicteto, Disertaciones I,15", h: "Mira tu meta y escribe qué paso de hoy es «flor», no «fruto». Haz ese paso." },
  { t: "No está en ninguna parte quien está en todas partes.", f: "Séneca, Cartas a Lucilio 2", h: "Una tarea a la vez: cierra las otras pestañas y silencia el celular 25 minutos." },
  { t: "Si quieres paz, haz menos cosas. Ante cada acción pregúntate: ¿esto es necesario?", f: "Marco Aurelio, Meditaciones IV,24", h: "Antes de abrir una app o de decir algo hoy, pregúntate: «¿es necesario?». Si no, no lo hagas." },
  { t: "Son las dificultades las que muestran a las personas. Cuando llegue una, piensa que te tocó un rival fuerte para entrenarte.", f: "Epicteto, Disertaciones I,24", h: "Nombra la dificultad de hoy como tu compañero de entrenamiento y anota qué fuerza tuya está entrenando." },
  { t: "Tienes que cambiar de alma, no de cielo. Adonde vayas, te llevas contigo.", f: "Séneca, Cartas a Lucilio 28", h: "Antes de pensar «si me fuera de aquí todo cambiaría», cambia hoy, aquí, una costumbre tuya." },
  { t: "Sé como el acantilado contra el que rompen las olas: se queda firme, y el agua se calma a su alrededor.", f: "Marco Aurelio, Meditaciones IV,49", h: "Cuando alguien suba el tono hoy, baja el tuyo, respira lento y quédate firme en lo que es justo." },
  { t: "Ponte desde ya un carácter y un modelo, y sé fiel a él tanto a solas como con la gente.", f: "Epicteto, Enquiridión 33", h: "Escribe en una línea la persona que quieres ser y actúa así hoy, también cuando nadie te ve." },
  { t: "La filosofía no está en las palabras, sino en los hechos.", f: "Séneca, Cartas a Lucilio 16", h: "De todo lo que leíste hoy, aplica una sola idea antes de dormir." },
  { t: "No digas «qué mala suerte que me pasó esto». Di: «qué suerte que, después de esto, sigo en pie, sin romperme por lo de hoy ni temer lo de mañana».", f: "Marco Aurelio, Meditaciones IV,49", h: "Escribe algo difícil que te pasó y debajo: «y aun así sigo en pie porque…». Completa la frase." },
  { t: "¿Hasta cuándo vas a esperar para exigirte lo mejor? Ya no es tiempo de aprendices: desde hoy vive como alguien que avanza.", f: "Epicteto, Enquiridión 51", h: "Elige lo que aplazas por «no estar preparado» y dale los primeros 5 minutos hoy." },
  { t: "El fuego prueba el oro; la adversidad, a las personas fuertes.", f: "Séneca, Sobre la providencia 5", h: "Ante lo duro de hoy dite: «esta es mi prueba de fuego» y haz lo que haría tu mejor versión." },
  { t: "La gente busca retiros en el campo, en la playa o en la montaña. Pero puedes retirarte dentro de ti cuando quieras: no hay lugar más tranquilo.", f: "Marco Aurelio, Meditaciones IV,3", h: "Tres veces hoy, cierra los ojos un minuto, respira lento y vuelve a lo que de verdad importa." },
  { t: "Quien avanza no culpa a nadie, no se queja de nadie y no presume de saber.", f: "Epicteto, Enquiridión 48", h: "Hoy no culpas a nadie en voz alta. Si se te escapa, di qué vas a hacer tú." },
  { t: "El mejor remedio contra la ira es esperar.", f: "Séneca, Sobre la ira II,29", h: "Si hoy algo te enciende, no respondas en ese momento. Responde una hora después, si todavía hace falta." },
  { t: "No gastes lo que te queda de vida pensando en lo que hacen otros, salvo que sirva al bien común.", f: "Marco Aurelio, Meditaciones III,4", h: "Cada vez que te descubras pensando en lo que alguien dijo o hizo, di «lo mío» y vuelve a tu tarea." },
  { t: "Aunque fueras a vivir tres mil años, nadie pierde otra vida que la que está viviendo. Lo único que se te puede quitar es el presente.", f: "Marco Aurelio, Meditaciones II,14", h: "Cuando la mente se vaya al pasado o al futuro, nombra tres cosas que ves ahora mismo y sigue." },
  { t: "No te angusties por el futuro. Llegarás a él, si te toca, con la misma razón que hoy usas para lo presente.", f: "Marco Aurelio, Meditaciones VII,8", h: "Escribe tu preocupación de mañana y al lado: «¿qué puedo hacer hoy, en 10 minutos?». Hazlo y suelta el resto." },
  { t: "No te abrumes imaginando la vida entera. Ante cada cosa, pregúntate: ¿qué hay aquí que no se pueda aguantar? Te dará vergüenza responder.", f: "Marco Aurelio, Meditaciones VIII,36", h: "Ante lo difícil de hoy, pregúntate: «¿este minuto se puede aguantar?». Responde y sigue." },
  { t: "Si te duele algo de fuera, no es la cosa la que te duele, sino tu juicio sobre ella. Y ese juicio lo puedes borrar ahora mismo.", f: "Marco Aurelio, Meditaciones VIII,47", h: "Escribe el juicio que te duele («es injusto», «no puedo»). Táchalo y escribe uno más útil." },
  { t: "Cava hacia adentro. Adentro está la fuente del bien, y brota siempre que sigas cavando.", f: "Marco Aurelio, Meditaciones VII,59", h: "Esta noche escribe tres cosas que hiciste bien hoy y qué cualidad tuya mostró cada una." },
  { t: "La perfección del carácter es vivir cada día como si fuera el último: sin agitarse, sin apagarse y sin fingir.", f: "Marco Aurelio, Meditaciones VII,69", h: "Hoy, en cada conversación, di lo que piensas con calma y sin máscara." },
  { t: "No discutas más sobre cómo debe ser una buena persona. Sé una.", f: "Marco Aurelio, Meditaciones X,16", h: "Haz hoy un acto bueno que nadie vea y no se lo cuentes a nadie." },
  { t: "La mejor manera de vengarte es no parecerte a quien te hizo daño.", f: "Marco Aurelio, Meditaciones VI,6", h: "Si alguien te trata mal hoy, responde como la persona que quieres ser, no como te trataron." },
  { t: "Cuando quieras alegrarte, piensa en las virtudes de la gente que te rodea: la energía de una persona, la modestia de otra, la generosidad de otra.", f: "Marco Aurelio, Meditaciones VI,48", h: "Dile hoy a alguien, con detalle, una virtud que le admiras." },
  { t: "Haz lo que es debido y que no te importe si tienes frío o calor, sueño o descanso, si te critican o te alaban.", f: "Marco Aurelio, Meditaciones VI,2", h: "Haz hoy tu tarea más importante aunque no tengas ganas. Las ganas llegan después de empezar." },
  { t: "Me sorprende: cada quien se quiere más que a nadie, pero le da más valor a la opinión de otros sobre su persona que a la propia.", f: "Marco Aurelio, Meditaciones XII,4", h: "Antes de una decisión, pregúntate: «¿qué pensaría yo de esto si nadie lo fuera a saber?»." },
  { t: "Piensa cuánto más dolor te causa la ira por algo que ese algo en sí.", f: "Marco Aurelio, Meditaciones XI,18", h: "Si hoy te enojas, antes de hablar cuenta 10 respiraciones y pregúntate qué te va a costar más." },
  { t: "Las personas existen unas para otras. Enséñales o tenles paciencia.", f: "Marco Aurelio, Meditaciones VIII,59", h: "Con quien te saque de quicio hoy, elige: o le enseñas con calma, o le tienes paciencia. Sin quejarte." },
  { t: "Cambiar de opinión y seguir a quien te corrige también es ser libre.", f: "Marco Aurelio, Meditaciones VIII,16", h: "Cuando alguien te corrija con razón, di «tienes razón, gracias» y ajusta." },
  { t: "Tu juicio de ahora, si es acertado; tu acción de ahora, si sirve a los demás; y tu ánimo de ahora, si acepta lo que llega: con eso basta.", f: "Marco Aurelio, Meditaciones IX,6", h: "Tres veces hoy pregúntate: «¿qué pienso, qué hago y cómo lo recibo, ahora mismo?»." },
  { t: "Una mente libre de pasiones es una fortaleza. No hay lugar más seguro donde refugiarse.", f: "Marco Aurelio, Meditaciones VIII,48", h: "Cuando sientas una emoción fuerte, nómbrala en voz baja («esto es rabia») antes de actuar." },
  { t: "¿Dices que no tienes talento? Muestra lo que sí depende de ti: sinceridad, seriedad, aguante, sencillez, no quejarte, no adular.", f: "Marco Aurelio, Meditaciones V,5", h: "Escoge una de esas cualidades y practícala a propósito todo el día." },
  { t: "Construye tu vida acción por acción. Si cada acción cumple su parte, basta; y nadie te puede impedir que la cumpla.", f: "Marco Aurelio, Meditaciones VIII,32", h: "Divide tu meta de hoy en tres acciones pequeñas y tacha cada una al hacerla." },
  { t: "¿Te distraen las cosas de fuera? Date un rato para aprender algo bueno y deja de dar vueltas.", f: "Marco Aurelio, Meditaciones II,7", h: "Dedica hoy 15 minutos, sin pantalla, a aprender algo útil para tu meta." },
  { t: "No seas descuidado en lo que haces, ni confuso en lo que dices, ni errático en lo que piensas.", f: "Marco Aurelio, Meditaciones VIII,51", h: "Antes de un mensaje o una reunión importante, di tu idea en una sola frase clara." },
];

const ES_KEY = "crl.avisos.v1";
let esLast = Date.now(), esSent = "", esPend = null, esSnooze = 0;

function esCfg() {
  let c = {};
  try { c = JSON.parse(localStorage.getItem(ES_KEY) || "{}") || {}; } catch { /* dañado: de cero */ }
  return { on: !!c.on, horas: Array.isArray(c.horas) ? c.horas.filter(h => /^\d\d:\d\d$/.test(h)) : ["07:00"] };
}

function esSave(c) {
  c.horas = [...new Set(c.horas)].sort();
  localStorage.setItem(ES_KEY, JSON.stringify(c));
  esSync();
}

/* Número del día en la hora local. Avisos.java usa la misma cuenta para elegir la frase. */
const esDayN = (ms) => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 86400000);
const esOfDay = (ms = Date.now()) => ESTOICOS[esDayN(ms) % ESTOICOS.length];
const esAt = (hora, ms) => { const [h, m] = hora.split(":").map(Number), d = new Date(ms); d.setHours(h, m, 0, 0); return d.getTime(); };
const esKey = (c) => JSON.stringify([c.on, c.horas]);

/* En la APK, Android guarda las horas y las frases y avisa aunque la app esté cerrada. */
function esSync(prueba = 0) {
  if (!VOZ.send) return;
  const c = esCfg();
  VOZ.send({ cmd: "avisos", on: c.on, horas: c.horas, frases: ESTOICOS, prueba });
  esSent = esKey(c);
}

function esSpeak(x) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  setTimeout(() => speechSynthesis.speak(vozUtter(`${x.t} ${x.f}.`, { rate: 0.9 })), 80); // Chrome pierde la frase si se habla justo después de cancelar
}

/* ---------- Tarjeta del inicio ---------- */

function esHomeHtml() {
  const x = esOfDay(), c = esCfg();
  return `
    <section class="es-card" aria-label="Frase estoica de hoy">
      <div class="es-kicker">${ico("scroll")} Frase estoica de hoy</div>
      <blockquote class="es-quote">«${esc(x.t)}»</blockquote>
      <div class="es-src">${esc(x.f)}</div>
      <p class="es-do"><b>Hoy:</b> ${esc(x.h)}</p>
      <div class="es-btns">
        <button type="button" class="btn-secondary" data-es="cfg">${ico("stopwatch")} ${c.on && c.horas.length ? `Avisos: ${esc(c.horas.join(" · "))}` : "Programar avisos"}</button>
        <button type="button" class="btn-secondary" data-es="say">${ico("sound")} Escúchala</button>
      </div>
    </section>`;
}

function esHomeBind(ws) {
  ws.querySelector('[data-es="cfg"]')?.addEventListener("click", () => { sfx("click"); esOpenCfg(); });
  ws.querySelector('[data-es="say"]')?.addEventListener("click", () => { sfx("click"); esSpeak(esOfDay()); });
}

/* ---------- Ajustes de los avisos ---------- */

function esOpenCfg() {
  const root = document.getElementById("modal-root"), c = esCfg();
  const apk = VOZ.avisos;
  root.innerHTML = `
    <div class="modal-backdrop" id="es-back">
      <div class="d10-modal es-cfg" role="dialog" aria-modal="true" aria-labelledby="es-cfg-t" tabindex="-1">
        <button class="about-close d10-x" type="button" aria-label="Cerrar" title="Cerrar">✕</button>
        <h3 id="es-cfg-t">${ico("stopwatch")} Avisos de la frase estoica</h3>
        <p class="muted">Cada día una frase de Marco Aurelio, Epicteto o Séneca, con una práctica para hoy. Sale como una alarma a las horas que elijas: la misma frase en cada aviso, para que se te quede.</p>
        <label class="es-switch"><input type="checkbox" id="es-on" ${c.on ? "checked" : ""}> Avisarme todos los días</label>
        <div id="es-hours"></div>
        <button type="button" class="btn-secondary btn-sm" id="es-add">+ Añadir hora</button>
        <div class="es-btns">
          <button type="button" class="btn-primary" id="es-save">Guardar</button>
          <button type="button" class="btn-secondary" id="es-test">${apk ? "Probar en 10 segundos" : "Probar ahora"}</button>
        </div>
        <p class="es-note">${apk
          ? `En esta APK, Android hace sonar el aviso aunque la app esté cerrada o el celular bloqueado.${VOZ.permiso ? "" : " <b>Falta un permiso:</b> al guardar, acepta las notificaciones; si no sale la pregunta, actívalas en Ajustes del celular › Apps › Cold Reading Lab › Notificaciones."}`
          : VOZ.send
            ? "Esta APK es anterior a los avisos: instala la nueva desde la página de descargas para que suene con la app cerrada. Mientras tanto, el aviso sale con la app abierta."
            : "En el navegador, el aviso sale mientras la app esté abierta (también en otra pestaña, si das permiso de notificaciones). Para que suene con la app cerrada, como una alarma, usa la APK."}</p>
        <details class="es-why"><summary>Cómo se te queda una frase</summary>
          <p>Lo que repites y practicas a diario se vuelve tu forma de pensar: Marco Aurelio decía que la mente toma el color de lo que piensa a menudo (Meditaciones V,16). Léela en voz alta, haz la práctica de hoy y repítela en cada aviso.</p>
          <p>La terapia cognitiva nació en parte de esta idea: Albert Ellis citaba a Epicteto («no nos perturban las cosas, sino lo que opinamos de ellas») como base de su método. Las prácticas de imaginar lo peor de antemano, recordar que la vida se acaba y vivir unos días con poco vienen de Séneca y Marco Aurelio (Cerebro persuasión · SOP 99 y SOP 100).</p>
          <p class="muted small">Las frases son traducciones propias de los textos originales; la cita dice libro y párrafo.</p>
        </details>
      </div>
    </div>`;
  const back = document.getElementById("es-back"), box = back.firstElementChild, hours = document.getElementById("es-hours");
  let list = c.horas.length ? [...c.horas] : ["07:00"];
  const paint = () => {
    hours.innerHTML = list.map((h, i) => `<div class="es-hour"><input type="time" value="${esc(h)}" data-i="${i}" aria-label="Hora del aviso ${i + 1}"><button type="button" class="btn-secondary btn-sm" data-del="${i}" aria-label="Quitar la hora ${esc(h)}" ${list.length < 2 ? "disabled" : ""}>Quitar</button></div>`).join("");
    hours.querySelectorAll("input").forEach(el => { el.onchange = () => { if (el.value) list[el.dataset.i] = el.value; }; });
    hours.querySelectorAll("[data-del]").forEach(el => { el.onclick = () => { list.splice(Number(el.dataset.del), 1); paint(); }; });
    document.getElementById("es-add").disabled = list.length >= 6;
  };
  paint();
  const close = () => { if (document.getElementById("es-back") === back) root.innerHTML = ""; };
  document.getElementById("es-add").onclick = () => { list.push(list.includes("21:00") ? "12:00" : "21:00"); paint(); };
  document.getElementById("es-save").onclick = () => {
    const on = document.getElementById("es-on").checked;
    esSave({ on, horas: list });
    if (on && window.Notification?.permission === "default") Notification.requestPermission().catch(() => {});
    sfx("quest");
    close();
    toast(on ? "Avisos programados" : "Avisos apagados", on ? `Todos los días a las ${esCfg().horas.join(", ")}` : "Ya no saldrá la frase sola", "", "stopwatch");
    if (state.activeView === "home") go("home");
  };
  document.getElementById("es-test").onclick = () => {
    sfx("click");
    close();
    if (VOZ.avisos) { esSync(Date.now() + 10000); toast("Aviso de prueba", "Sonará en 10 segundos. Puedes bloquear el celular para verlo.", "", "stopwatch"); }
    else esPopup(esOfDay());
  };
  back.querySelector(".d10-x").onclick = () => { sfx("click"); close(); };
  back.onclick = (e) => { if (e.target === back) close(); };
  back.onkeydown = (e) => { if (e.key === "Escape") close(); };
  box.focus({ preventScroll: true });
}

/* ---------- El aviso, como una alarma ---------- */

function esPopup(x) {
  const root = document.getElementById("modal-root");
  if (root.children.length) { esPend = x; return; } // hay otra ventana abierta: sale al cerrarla
  esPend = null;
  const now = new Date(), hh = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  root.innerHTML = `
    <div class="modal-backdrop es-back" id="es-alarm">
      <div class="es-alarm" role="alertdialog" aria-modal="true" aria-labelledby="es-a-t" tabindex="-1">
        <div class="es-a-time">${hh}</div>
        <div class="es-kicker">${ico("scroll")} Tu frase de hoy</div>
        <blockquote class="es-quote big" id="es-a-t">«${esc(x.t)}»</blockquote>
        <div class="es-src">${esc(x.f)}</div>
        <p class="es-do"><b>Hoy:</b> ${esc(x.h)}</p>
        <div class="es-btns">
          <button type="button" class="btn-primary" data-esa="ok">Lo haré hoy</button>
          <button type="button" class="btn-secondary" data-esa="snooze">En 10 minutos</button>
          <button type="button" class="btn-secondary" data-esa="say">${ico("sound")} Escúchala</button>
        </div>
      </div>
    </div>`;
  const back = document.getElementById("es-alarm"), box = back.firstElementChild;
  const close = () => { window.speechSynthesis?.cancel(); if (document.getElementById("es-alarm") === back) root.innerHTML = ""; };
  back.querySelector('[data-esa="ok"]').onclick = () => { sfx("achv"); close(); };
  back.querySelector('[data-esa="snooze"]').onclick = () => { sfx("click"); esSnooze = Date.now() + 600000; close(); toast("Te la recuerdo en 10 minutos", "Deja la app abierta para que salga.", "", "stopwatch"); };
  back.querySelector('[data-esa="say"]').onclick = () => esSpeak(x);
  back.onkeydown = (e) => { if (e.key === "Escape") close(); };
  box.focus({ preventScroll: true });
  sfx("quest");
  setTimeout(() => sfx("achv"), 450);
  navigator.vibrate?.([400, 200, 400, 200, 400]);
}

function esFire() {
  const x = esOfDay();
  esPopup(x);
  if (document.hidden && window.Notification?.permission === "granted") {
    navigator.serviceWorker?.ready.then(r => r.showNotification("Tu frase estoica de hoy", {
      body: `${x.t}\n— ${x.f}`, icon: "icons/icon-192.png", tag: "estoico", renotify: true, requireInteraction: true,
    })).catch(() => {});
  }
}

/* Cada 20 s mira si pasó una hora de aviso desde la última vez. En la APK avisa Android. */
function esTick() {
  const now = Date.now(), from = esLast;
  esLast = now;
  if (VOZ.send && esSent !== esKey(esCfg())) esSync();
  if (esSnooze && now >= esSnooze) { esSnooze = 0; esFire(); return; }
  if (esPend && !document.getElementById("modal-root").children.length) { esPopup(esPend); return; }
  const c = esCfg();
  if (VOZ.avisos || !c.on) return;
  const hit = c.horas.some(h => [now, now - 86400000].some(day => { const t = esAt(h, day); return t > from && t <= now; }));
  if (hit) esFire();
}
setInterval(esTick, 20000);
setTimeout(esTick, 3000); // en la APK, la página se conecta con Android al cargar: ahí se le pasan los avisos
