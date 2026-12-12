/* Tonalidades · taller: mapa de tonos, entrenador con 80 frases, conversaciones que cambian de tono y oído. */

/* Cuatro frases más por tono («situación|partitura»). La quinta es la del catálogo. */
const VZ_TONE_PLUS = {
  calida: ["Recibes a alguien en casa|¡Qué bueno que viniste! [v3 alto baja normal 400] / pasa, siéntate [v2 medio baja lento]", "Tu pareja llega cansada|Ven aquí [v2 medio baja lento 500] / cuéntame cómo te fue [v3 medio baja lento !]", "Un cliente te llama por primera vez|Hola, mucho gusto [v3 medio sube normal 300] / me alegra que llamaras [v3 medio baja normal !]", "Alguien duda de sí mismo|Lo estás haciendo bien [v3 medio baja lento ! 500] / de verdad [v2 bajo baja lento]"],
  ludica: ["Rompes el hielo en una fiesta|¿Tú también viniste por la comida? [v3 alto sube rapido !]", "Juegas con tus hijos|¡A que no llegas antes que yo! [v4 alto sube rapido !]", "Pides un favor en la oficina|Necesito un héroe [v3 alto plano normal 400] / ¿tienes cinco minutos? [v3 alto sube normal !]", "El plan salió mal y hay tensión|Bueno [v3 alto sube normal 300] / podría ser peor [v3 medio baja normal 300] / podría llover [v3 alto baja normal !]"],
  curiosa: ["Tu hijo llega del colegio|Cuéntame [v3 medio plano normal 300] / ¿qué fue lo mejor de hoy? [v3 medio sube normal !]", "Un cliente no se decide|Antes de seguir [v3 medio plano normal 300] / ¿qué es lo que más te preocupa? [v3 medio sube lento !]", "Te critican en una reunión|Interesante [v3 medio baja normal 500] / ¿qué te hizo pensar eso? [v2 medio sube normal !]", "Primera cita|¿Y eso? [v3 alto sube normal 300] / ¿cómo empezaste? [v3 medio sube normal !]"],
  confidencial: ["Das un consejo a un amigo|Entre tú y yo [v2 bajo plano lento 600] / yo esperaría un mes [v1 bajo baja lento !]", "La idea clave de tu charla|Y aquí está el secreto [v2 bajo plano lento 900] / escucha más de lo que hablas [v1 bajo baja lento !]", "Un momento a solas con tu pareja|¿Sabes una cosa? [v2 medio sube lento 600] / me encanta vivir contigo [v1 bajo baja lento !]", "Un cliente duda entre dos modelos|Si fuera para mi hermano [v2 bajo plano lento 500] / le diría que llevara el pequeño [v2 bajo baja lento !]"],
  asombro: ["Un amigo te cuenta algo increíble|¡No puede ser! [v4 alto baja rapido ! 400] / ¿y qué hiciste? [v3 alto sube normal]", "Tu hijo te enseña su dibujo|¿Esto lo hiciste tú? [v4 alto sube normal !]", "Un compañero termina un proyecto|¡Guau! [v4 alto baja rapido 400] / te quedó buenísimo [v4 medio baja normal !]", "Te dan una gran noticia|¿De verdad? [v4 alto sube rapido 300] / ¡cuánto me alegro! [v4 alto baja normal !]"],
  entusiasta: ["Propones un plan|Tengo el plan perfecto [v4 alto baja rapido ! 400] / este sábado nos vamos al río [v4 medio baja rapido]", "Enseñas un producto|Mira esto [v4 alto plano normal 500] / en diez minutos lo tienes listo [v4 alto baja rapido !]", "Celebras con tu equipo|¡Lo logramos! [v5 alto baja normal ! 500] / y fue gracias a ustedes [v4 medio baja normal]", "Te preguntan por qué quieres el trabajo|Cuando vi este puesto [v3 medio sube rapido 300] / supe que tenía que venir [v4 alto baja normal !]"],
  inspiradora: ["Alguien quiere rendirse|Te caíste [v2 bajo baja lento 500] / te levantaste [v3 medio sube normal 500] / y mañana [v4 alto plano normal 400] / lo vas a lograr [v5 alto baja normal !]", "Hablas con tu familia en un momento difícil|No tenemos mucho [v2 bajo baja lento 500] / pero nos tenemos [v3 medio plano normal 600] / y con eso empezamos [v4 alto baja normal !]", "Tu equipo duda|Nadie creía en esto [v2 bajo baja lento 600] / nosotros sí [v4 alto baja normal !]", "Te hablas a ti mismo al despertar|Un paso hoy [v2 bajo plano lento 400] / otro mañana [v3 medio plano normal 400] / y en un año no me reconozco [v4 alto baja normal !]"],
  suspense: ["Cuentas una anécdota|Abro la puerta [v3 medio plano normal 400] / y veo [v2 bajo plano lento 1200] / a mi jefe en pijama [v4 alto baja normal !]", "Vas a soltar un dato|¿Sabes cuánto gastamos en café? [v3 medio sube normal 1200] / mil dólares al mes [v3 bajo baja lento !]", "Das una sorpresa|No mires todavía [v2 medio plano lento 800] / ahora [v3 alto baja normal !]", "Empiezas una historia|Eran las tres de la mañana [v2 bajo plano lento 600] / y sonó el teléfono [v3 medio plano lento !]"],
  calma: ["Alguien está muy alterado|Te escucho [v2 bajo baja lento 700] / vamos paso a paso [v2 bajo baja lento !]", "Te presionan con un precio|Ese precio [v2 bajo plano lento 500] / no me funciona [v3 bajo baja lento !]", "Tu hijo tiene una rabieta|Estoy aquí [v2 bajo baja lento 800] / cuando quieras, hablamos [v2 bajo baja lento]", "Te piden decidir ya|Déjame pensarlo [v2 bajo baja lento 500] / mañana te respondo [v3 bajo baja lento !]"],
  compasiva: ["Acompañas una pérdida|No sé qué decirte [v2 bajo baja lento 900] / pero aquí me quedo contigo [v2 bajo baja lento !]", "Un cliente está molesto|Entiendo que estés molesto [v2 bajo baja lento 700] / yo también lo estaría [v2 bajo baja lento !]", "Tu pareja tuvo un mal día|Fue un día duro, ¿verdad? [v2 medio baja lento 900] / ven [v1 bajo baja lento]", "Tu hijo perdió el partido|Duele [v2 bajo baja lento 700] / y lo intentaste de verdad [v2 medio baja lento !]"],
  disculpa: ["Con tu pareja|Te hablé mal [v3 bajo baja lento ! 700] / no te lo merecías [v2 bajo baja lento]", "Con un cliente|El error fue nuestro [v3 bajo baja lento ! 600] / hoy mismo lo resolvemos [v3 medio baja normal]", "Con tu hijo|Te grité [v2 bajo baja lento 600] / y no estuvo bien [v2 bajo baja lento !]", "Con tu jefe|Se me pasó la fecha [v3 bajo baja normal 500] / lo tienes mañana a las nueve [v3 bajo baja normal !]"],
  hipnotica: ["Para dormir|Suelta los hombros [v2 bajo baja lento 1200] / y deja que el día se vaya [v1 bajo baja lento !]", "Para respirar|Entra el aire [v2 bajo plano lento 1200] / y sale despacio [v1 bajo baja lento !]", "Alguien te pidió ayuda para calmarse|Cada vez más despacio [v2 bajo plano lento 1000] / cada vez más en calma [v1 bajo baja lento !]", "Cuento para un niño|Y el bosque [v2 bajo plano lento 900] / se fue quedando en silencio [v1 bajo baja lento !]"],
  firme: ["Dices que no|No puedo esta vez [v3 bajo baja normal ! 500] / gracias por pensar en mí [v3 medio baja normal]", "Te interrumpen|Déjame terminar [v4 medio baja normal ! 500] / y ahora te escucho [v3 medio baja normal]", "Pides un aumento|Llevo dos años en el puesto [v3 medio plano normal 400] / quiero revisar mi sueldo [v4 bajo baja normal !]", "Te levantan la voz|Así no sigo la conversación [v4 bajo baja normal ! 600] / hablamos en una hora [v3 bajo baja normal]"],
  mando: ["Alguien va a tropezar|¡Cuidado! [v5 alto baja rapido ! 400] / quédate ahí [v5 medio baja normal !]", "Hay que salir del edificio|Todos afuera [v5 medio baja normal ! 500] / por esta puerta [v5 medio baja normal]", "Un accidente en la calle|Tú, de azul [v5 medio baja normal 400] / llama una ambulancia [v5 medio baja normal !]", "Un niño agarra algo peligroso|¡Suelta eso! [v5 medio baja rapido ! 500] / ahora [v5 bajo baja normal]"],
  seria: ["Un problema que se repite|Necesito que me escuches [v3 bajo baja lento 800] / esto no puede repetirse [v3 bajo baja lento !]", "Hablas de dinero en casa|Revisé las cuentas [v3 bajo baja lento 700] / este mes no nos alcanza [v3 bajo baja lento !]", "La seguridad de un amigo|Si vas a tomar [v3 bajo plano lento 500] / no manejes [v3 bajo baja lento !]", "Un compromiso|Te di mi palabra [v3 bajo baja lento 600] / y la voy a cumplir [v3 bajo baja lento !]"],
  analitica: ["Presentas tres puntos|Primero, el costo [v3 medio plano normal 400] / segundo, el tiempo [v3 medio plano normal 400] / y tercero, el riesgo [v3 medio baja normal !]", "Das un dato|De cada diez clientes [v3 medio plano normal 400] / siete vuelven [v4 medio baja lento !]", "Hablas de un logro en una entrevista|En un año bajé las quejas [v3 medio plano normal 300] / a la mitad [v4 medio baja lento !]", "Comparas dos productos|Los dos cuestan lo mismo [v3 medio baja normal 500] / pero este gasta menos luz [v4 medio baja normal !]"]
};
const VZ_TONE_SIT1 = { calida: "Saludas a alguien que te importa", ludica: "Propones una idea", curiosa: "Quieres entender una decisión", confidencial: "Vas a contar algo valioso", asombro: "Alguien te cuenta un logro", entusiasta: "Presentas algo en lo que crees", inspiradora: "Cierras una charla", suspense: "Preparas un giro", calma: "Dices que no sin pelear", compasiva: "Alguien lo está pasando mal", disculpa: "Te equivocaste", hipnotica: "Guías una relajación", firme: "Pides algo con fecha", mando: "Una emergencia", seria: "Das una noticia difícil", analitica: "Das un resultado" };

/* Conversaciones reales: cuatro momentos, cuatro tonos. Cada paso: [tono, qué pasa, partitura, por qué este tono aquí] */
const VZ_CONV = [
  { id: "aumento", icon: "crown", name: "Pedir un aumento", goal: "Que te escuchen y se lleven un número claro", beats: [
    ["calida", "Entras a la oficina de tu jefe.", "Gracias por el tiempo [v3 medio baja normal 400] / me gusta trabajar aquí [v3 medio baja normal !]", "Empiezas en el mismo equipo. Si abres pidiendo, abres una pelea."],
    ["analitica", "Te pregunta de qué se trata.", "Este año traje doce clientes [v3 medio plano normal 400] / y bajé las quejas a la mitad [v4 medio baja lento !]", "Aquí mandan los hechos: un dato, una pausa, otro dato."],
    ["firme", "Es el momento de pedir.", "Quiero que mi sueldo [v3 medio plano normal 300] / suba un quince por ciento [v4 bajo baja normal !]", "El número se dice con el final abajo. Si sube, suena a pregunta."],
    ["calma", "Te dice que no hay presupuesto.", "Entiendo [v2 bajo baja lento 700] / ¿qué tendría que pasar para que sea posible? [v3 bajo baja lento !]", "La calma te mantiene dentro de la conversación y le pasa a tu jefe el trabajo de buscar la salida."]] },
  { id: "cliente", icon: "cl_calm_pressure", name: "Calmar a un cliente furioso", goal: "Pasar del grito a la solución", beats: [
    ["calma", "Te grita por teléfono.", "Te escucho [v2 bajo baja lento 700] / cuéntame qué pasó [v2 bajo baja lento !]", "La voz se contagia: cuando bajas tú, al otro le cuesta seguir gritando."],
    ["compasiva", "Lleva tres días sin servicio.", "Tres días así [v2 bajo baja lento 700] / es desesperante [v2 bajo baja lento !]", "Nombrar lo que siente le quita fuerza al enfado."],
    ["curiosa", "Ya respira mejor.", "Para resolverlo bien [v3 medio plano normal 300] / ¿qué es lo más urgente para ti? [v3 medio sube normal !]", "Una pregunta lo pone a pensar en soluciones."],
    ["firme", "Hay que cerrar.", "Hoy a las cinco [v3 medio plano normal 400] / lo tienes funcionando [v4 bajo baja normal !]", "Una promesa solo tranquiliza si suena segura."]] },
  { id: "familia", icon: "home", name: "Decir que no a un familiar", goal: "Poner el límite y cuidar el cariño", beats: [
    ["calida", "Tu hermano te pide dinero otra vez.", "Te quiero mucho [v3 medio baja lento 500] / y sé que es difícil [v2 medio baja lento]", "Primero el cariño, para que el no se oiga sin rechazo."],
    ["firme", "Espera tu respuesta.", "Esta vez no voy a prestarte [v3 bajo baja normal !]", "Corto y abajo. Las explicaciones largas invitan a discutir."],
    ["calma", "Insiste: «eres el único que puede».", "Te entiendo [v2 bajo baja lento 700] / y la respuesta es la misma [v3 bajo baja lento !]", "Repetir con calma, sin subir la voz, cierra la puerta sin portazo."],
    ["ludica", "Se queda un silencio incómodo.", "Eso sí [v3 alto sube normal 300] / el almuerzo del domingo va por mi cuenta [v3 alto baja normal !]", "Cambiar a ligero muestra que el límite es con el dinero y que el cariño sigue."]] },
  { id: "venta", icon: "gift", name: "Vender sin presionar", goal: "Que la persona compre porque le sirve", beats: [
    ["calida", "Entra alguien a mirar.", "Hola, qué gusto [v3 medio sube normal 300] / mira con calma [v3 medio baja lento]", "Calidez sin perseguir: baja la guardia."],
    ["curiosa", "Toma un producto en la mano.", "¿Es para ti [v3 medio sube normal 300] / o para un regalo? [v3 medio sube normal !]", "Preguntar antes de ofrecer. Con la respuesta sabes qué enseñarle."],
    ["entusiasta", "Es para su mamá, que camina mucho.", "¡Entonces mira este! [v4 alto baja rapido ! 400] / pesa menos que un celular [v4 alto baja normal !]", "Aquí sí va la energía: le enseñas justo lo que le sirve."],
    ["confidencial", "Duda entre el caro y el barato.", "Si fuera para mi mamá [v2 bajo plano lento 500] / llevaría el sencillo [v2 bajo baja lento !]", "Bajar la voz suena a consejo. Dilo solo si es verdad."]] },
  { id: "pareja", icon: "heart", name: "Arreglar una pelea de pareja", goal: "Volver a estar en el mismo lado", beats: [
    ["calma", "Llevan una hora sin hablarse.", "No quiero pelear [v2 bajo baja lento 700] / quiero entenderte [v2 bajo baja lento !]", "Bajar el volumen desarma la siguiente ronda."],
    ["disculpa", "Te mira, todavía con dolor.", "Te hablé mal delante de todos [v2 bajo baja lento ! 700] / lo siento [v2 bajo baja lento]", "Di qué hiciste, sin «pero». El «pero» borra la disculpa."],
    ["curiosa", "Empieza a soltarse.", "¿Qué fue lo que más te dolió? [v2 medio sube lento !]", "Preguntar y callar. Es su turno."],
    ["calida", "Te lo cuenta.", "Gracias por decírmelo [v3 medio baja lento 500] / lo voy a cuidar [v2 medio baja lento !]", "Cierras con cariño y con un compromiso pequeño."]] },
  { id: "idea", icon: "bulb", name: "Presentar una idea", goal: "Que la entiendan, la sientan y digan que sí", beats: [
    ["suspense", "Todos miran el teléfono.", "El mes pasado perdimos algo [v2 bajo plano lento 900] / y nadie se dio cuenta [v3 bajo baja lento !]", "Un hueco de información: ahora necesitan saber qué fue."],
    ["analitica", "Levantan la mirada.", "Cuarenta clientes [v4 medio baja lento 600] / uno de cada diez [v4 medio baja lento !]", "Revelas con un dato y una pausa para que pese."],
    ["inspiradora", "Preguntan qué se puede hacer.", "Podemos quejarnos [v2 bajo baja lento 500] / o podemos traerlos de vuelta [v5 alto baja normal !]", "De abajo arriba: contraste entre el problema y lo posible."],
    ["firme", "Les gusta.", "Necesito dos personas [v3 medio plano normal 300] / y empezamos el lunes [v4 bajo baja normal !]", "Sin una petición concreta, la emoción se evapora."]] },
  { id: "hijo", icon: "dice", name: "Que tu hijo te cuente", goal: "Que hable por gusto, sin interrogatorio", beats: [
    ["ludica", "Llega y tira la mochila.", "¡Llegó la estrella de rock! [v4 alto baja rapido !]", "Juego antes que preguntas: nadie se abre en un interrogatorio."],
    ["curiosa", "Sonríe un poco.", "¿Qué fue lo más raro que pasó hoy? [v3 medio sube normal !]", "«¿Cómo te fue?» siempre recibe «bien». Lo raro tiene historia."],
    ["asombro", "Te cuenta que su amigo se cayó.", "¡No! [v4 alto baja rapido 400] / ¿y qué hizo? [v4 alto sube normal !]", "Tu sorpresa le dice: sigue, me importa."],
    ["calida", "Se queda callado: hay algo más.", "Aquí estoy [v2 medio baja lento 600] / cuando quieras [v2 medio baja lento]", "Puerta abierta, sin empujar."]] },
  { id: "cita", icon: "sparkles", name: "Una primera cita", goal: "Pasarlo bien y conocer de verdad", beats: [
    ["ludica", "Se sientan, los dos con nervios.", "Confieso [v3 medio plano normal 400] / que llegué veinte minutos antes [v3 alto baja normal !]", "Reírte de ti relaja a los dos."],
    ["curiosa", "Te cuenta que pinta.", "¿Y qué sientes cuando pintas? [v3 medio sube lento !]", "Preguntas por la emoción. El currículum puede esperar."],
    ["asombro", "Vendió su primer cuadro.", "¿En serio? [v4 alto sube rapido 300] / ¡qué maravilla! [v4 alto baja normal !]", "Celebrar lo del otro une más que contar lo tuyo."],
    ["confidencial", "Queda un silencio agradable.", "Me alegra [v2 bajo plano lento 400] / haber venido [v2 bajo baja lento !]", "Menos volumen acerca. Y sin exigir respuesta."]] },
  { id: "entrevista", icon: "clipboard", name: "Entrevista de trabajo", goal: "Que te recuerden como alguien seguro y agradable", beats: [
    ["calida", "Te dan la mano.", "Mucho gusto [v3 medio sube normal 300] / gracias por recibirme [v3 medio baja normal !]", "Los primeros segundos: sonrisa en la voz."],
    ["analitica", "«Cuéntame un logro».", "Éramos tres personas [v3 medio plano normal 400] / y entregamos en la mitad del tiempo [v4 medio baja lento !]", "Un logro con número y final abajo. Sin adornos."],
    ["entusiasta", "«¿Por qué aquí?»", "Porque ustedes hacen [v3 medio sube rapido 300] / lo que yo quiero aprender [v4 alto baja normal !]", "Aquí quieren oír ganas. Que se noten."],
    ["curiosa", "«¿Tienes preguntas?»", "¿Cómo se ve [v3 medio plano normal 300] / un primer mes excelente? [v3 medio sube normal !]", "Preguntar por el éxito te pone ya dentro del puesto."]] },
  { id: "grito", icon: "flame", name: "Cuando alguien te grita", goal: "Salir en calma y con respeto", beats: [
    ["calma", "Te grita en la cara.", "Te oigo [v2 bajo baja lento 700] / baja un poco la voz [v2 bajo baja lento !]", "Más lento y más grave que el otro. Da un paso atrás."],
    ["firme", "Sigue gritando.", "Así no hablo [v4 bajo baja normal !]", "Tres palabras. Ni insulto ni explicación."],
    ["seria", "Te insulta.", "Si sigues [v3 bajo plano lento 500] / me voy [v3 bajo baja lento !]", "Anuncias lo que harás tú, y lo cumples. Si hay peligro, te vas sin avisar."],
    ["calma", "Baja el tono.", "Gracias [v2 bajo baja lento 500] / ahora sí te escucho [v3 bajo baja lento !]", "Premias el cambio: así aprende que hablando bajo consigue más."]] }
];

/* ---------- Datos ---------- */
function vzTonePhrases(t) {
  return [`${VZ_TONE_SIT1[t.id] || "Frase modelo"}|${t.spec}`, ...(VZ_TONE_PLUS[t.id] || [])].map((x, i) => {
    const k = x.indexOf("|");
    return { i, when: x.slice(0, k), segs: vzParseSpec(x.slice(k + 1)) };
  });
}
const vzSay = (segs) => segs.map((s, i) => s.t + (i < segs.length - 1 && s.p >= 350 && !/[.,?!…]$/.test(s.t) ? "," : "")).join(" ");
const vzToneR = (t) => t.prof ? vzClamp((t.prof.st[0] + t.prof.st[1]) / 2 + 1, 5, 13) : 7;
const vzToneShort = (t) => t.name.split(/ y | de | \(/)[0];
function vzTonePhr() {
  const T = vzToneData();
  if (!T.phr || typeof T.phr !== "object") T.phr = {};
  if (!T.conv || typeof T.conv !== "object") T.conv = {};
  return T;
}
/* Estrellas: 1, 3 o 5 frases con 70 o más. */
function vzToneStars(id) {
  const n = Object.values(vzTonePhr().phr[id] || {}).filter(v => v >= 70).length;
  return n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0;
}
const vzStarsHtml = (k) => `<span class="vt-stars" role="img" aria-label="${k} de 3 estrellas">${[1, 2, 3].map(i => `<i class="${i <= k ? "on" : ""}"></i>`).join("")}</span>`;
const vzGoodTones = () => VZ_TONES.filter(t => t.prof && t.fam !== "aleja");
/* El tono que toca hoy: el que menos dominas, variando según el día. */
function vzToneToday() {
  const L = vzGoodTones().filter(t => t.id !== "mando"), low = Math.min(...L.map(t => vzToneStars(t.id))), pool = L.filter(t => vzToneStars(t.id) === low);
  return pool[Math.floor(Date.now() / 864e5) % pool.length];
}
function vzQuiet() { vzHush(); vzHumStop(); vzMicStop(true); }
function vzOpenTone(id, step = null, phr = 0) {
  sfx("click"); vzQuiet();
  Object.assign(state, { vzToneSel: id, vzToneStep: step, vzPhr: phr, vzToneView: "detail" });
  vzPaintTones(); vzTonesTop();
}
function vzTonesTop() { const p = document.getElementById("vz-panel-tones"); if (p) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 66), behavior: "smooth" }); }

/* ---------- Marco ---------- */
function vzPaintTones() {
  const host = document.getElementById("vz-panel-tones");
  if (!host) return;
  let view = state.vzToneView || "map";
  if (view === "catalog") view = "map";
  const sub = [["map", "map", "Mapa"], ["detail", "target", "Entrenar"], ["conv", "cards", "Conversar"], ["games", "dice", "Juegos"], ["mirror", "se_sight", "Espejo"], ["guide", "scroll", "Guía"]];
  host.innerHTML = `
    <nav class="vt-nav" aria-label="Tonalidades">${sub.map(([id, ic, label]) => `<button class="${id === view ? "on" : ""}" data-vzsub="${id}" ${id === view ? 'aria-current="page"' : ""}>${ico(ic)}<span>${esc(label)}</span></button>`).join("")}</nav>
    <div id="vz-tones-body"></div>`;
  host.querySelectorAll("[data-vzsub]").forEach(b => { b.onclick = () => { sfx("click"); vzQuiet(); state.vzToneView = b.dataset.vzsub; state.vzConv = null; vzPaintTones(); }; });
  const body = host.querySelector("#vz-tones-body");
  ({ map: vzTonesMap, detail: vzTonesDetail, conv: vzTonesConv, mirror: vzTonesMirror, games: vzTonesGames, guide: vzTonesGuide })[view]?.(body);
}

/* ---------- Mapa ---------- */
function vzTonesMap(body) {
  const L = vzGoodTones(), T = vzTonePhr(), av = vzData().avatar || "a", tot = L.reduce((s, t) => s + vzToneStars(t.id), 0), td = vzToneToday();
  body.innerHTML = `
    <section class="vt-today">
      <div class="vt-face">${vzFaceSvg(td.id, { size: 104, label: td.name })}</div>
      <div><span class="vt-eyebrow">Tu tono de hoy</span><h2>${esc(td.name)}</h2><p>${esc(td.emo.split(/(?<=[.?!])\s/)[0])}</p>
      <button class="btn-primary" data-vztone="${td.id}">${ico("se_hearing")} Entrenarlo ahora</button></div>
    </section>
    <section class="vs-panel vt-mapbox">
      <div class="vt-head"><h3>${ico("map")} Mapa de tus tonos</h3><span class="vt-count">${vzStarsHtml(1)} ${tot} de ${L.length * 3}</span></div>
      <p class="muted small">A la derecha, más rápido. Arriba, más agudo. Toca una cara para entrenar ese tono.</p>
      <div class="vt-map"><i class="x"></i><i class="y"></i><em class="t">agudo</em><em class="b">grave</em><em class="l">lento</em><em class="r">rápido</em></div>
      <p class="vt-you"></p>
    </section>
    ${VZ_TONE_FAMS.map(f => `<section class="card vt-fam"><h3>${ico(f.icon)} ${esc(f.name)}</h3><div class="vz-tone-grid">${VZ_TONES.filter(t => t.fam === f.id).map(vzToneCardHtml).join("")}</div></section>`).join("")}
    <p class="muted small vt-av">Avatar: ${Object.entries(VZ_AVATARS).map(([k, a]) => `<button class="chip ${k === av ? "selected" : ""}" data-vzav="${k}">${esc(a.name)}</button>`).join(" ")}</p>`;
  body.querySelectorAll("[data-vztone]").forEach(b => { b.onclick = () => vzOpenTone(b.dataset.vztone); });
  body.querySelectorAll("[data-vzav]").forEach(b => { b.onclick = () => { vzData().avatar = b.dataset.vzav; saveSoon(); vzPaintTones(); }; });
  const map = body.querySelector(".vt-map"), W = map.clientWidth, H = map.clientHeight, sz = W < 480 ? 46 : 60, edge = sz * 0.8;
  const pos = (wpm, rel) => ({ x: edge + vzClamp((wpm - 82) / 98, 0, 1) * (W - edge * 2), y: H - edge * 1.1 - vzClamp((rel + 2.4) / 5.7, 0, 1) * (H - edge * 2.1) });
  const P = L.map(t => ({ t, ...pos(vzMean(t.prof.wpm), t.prof.rel ? vzMean(t.prof.rel) : 0) })), nx = sz * 1.55, ny = sz * 1.55;
  // Separa las caras que caerían una encima de otra.
  for (let k = 0; k < 400; k++) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const a = P[i], b = P[j], dx = (b.x - a.x) / nx || 0.01 * (j - i), dy = (b.y - a.y) / ny || 0.01, d = Math.hypot(dx, dy);
    if (d >= 1) continue;
    const m = (1 - d) * 0.25 / d;
    a.x -= dx * m * nx; b.x += dx * m * nx; a.y -= dy * m * ny; b.y += dy * m * ny;
    for (const q of [a, b]) { q.x = vzClamp(q.x, edge, W - edge); q.y = vzClamp(q.y, edge * 0.8, H - edge * 1.1); }
  }
  P.forEach(({ t, x, y }) => {
    const b = document.createElement("button");
    b.className = `vt-pin s${vzToneStars(t.id)}`; b.style.cssText = `left:${x}px;top:${y}px;width:${sz}px;height:${sz}px`; b.title = t.name;
    b.innerHTML = `${vzFaceSvg(t.id, { size: sz, label: "" })}<span>${esc(vzToneShort(t))}</span>`;
    b.onclick = () => vzOpenTone(t.id);
    map.appendChild(b);
  });
  // Dónde está tu voz hoy
  const ses = vzData().sessions.filter(s => s.v === 2 && s.wpm && s.hz), base = vzBaseSt(), you = body.querySelector(".vt-you"), last = ses[ses.length - 1] || T.takes.filter(x => x.wpm && x.hz).pop();
  if (!last) { you.innerHTML = `${ico("bulb")} Graba tu voz una vez y verás aquí un punto verde: ahí suenas hoy.`; return; }
  const p = pos(last.wpm, base == null ? 0 : vzSt(last.hz) - base), d = document.createElement("div");
  d.className = "vt-dot"; d.style.cssText = `left:${p.x}px;top:${p.y}px`; d.innerHTML = "<b>tú</b>"; map.appendChild(d);
  const far = P.filter(q => q.t.id !== "mando").sort((a, b) => Math.hypot(b.x - p.x, b.y - p.y) - Math.hypot(a.x - p.x, a.y - p.y))[0].t;
  you.innerHTML = `${ico("target")} <span>El punto verde es tu última grabación. El tono más lejano a ti, y el que más te estira, es <button class="link-btn">${esc(far.name)}</button>.</span>`;
  you.querySelector("button").onclick = () => vzOpenTone(far.id);
}

/* ---------- Entrenar un tono ---------- */
/* El «ecualizador» del tono: cinco palancas de un vistazo. */
function vzEqHtml(t) {
  const P = t.prof, v = t.spec ? vzMean(vzParseSpec(t.spec).map(s => s.v)) : 3, mid = (a) => (a[0] + a[1]) / 2, pc = (x, a, b) => Math.round(100 * vzClamp((x - a) / (b - a), 0.08, 0.97));
  const c = [["Velocidad", pc(mid(P.wpm), 75, 185), ["lenta", "media", "rápida"]], ["Altura", pc(P.rel ? mid(P.rel) : 0, -3, 4), ["grave", "media", "aguda"]], ["Melodía", pc(mid(P.st), 2, 14), ["recta", "suave", "viva"]], ["Fuerza", pc(v, 1, 5), ["bajita", "media", "fuerte"]], ["Pausas", pc(mid(P.ppm), 4, 19), ["pocas", "algunas", "muchas"]]].map(([n, p, w]) => [n, p, w[p < 36 ? 0 : p < 66 ? 1 : 2]]);
  return `<div class="vt-eq" role="img" aria-label="${c.map(([n, , w]) => `${n}: ${w}`).join(", ")}">${c.map(([n, p, w], i) => `<div><span class="bar"><i style="height:${p}%;animation-delay:${i * 70}ms"></i></span><b>${w}</b><small>${n}</small></div>`).join("")}</div>`;
}
const VZ_GEST = { cejas: "Cejas", ojos: "Ojos", boca: "Boca", cabeza: "Cabeza y cuerpo" };
function vzToneMoreHtml(t) {
  const lab = { tono: "Tono", melodia: "Melodía", volumen: "Volumen", velocidad: "Velocidad", finales: "Finales", pausas: "Pausas" };
  return `<details class="card vt-more"><summary>${ico("books")} Todo sobre este tono</summary>
    <div class="grid-2"><div><h4>${ico("sound")} Cómo suena</h4><ul class="vz-dl">${Object.entries(t.sound).map(([k, v]) => `<li><b>${lab[k]}:</b> ${esc(v)}</li>`).join("")}</ul></div>
    <div><h4>${ico("se_sight")} La cara</h4><ul class="vz-dl">${Object.entries(t.gest).map(([k, v]) => `<li><b>${VZ_GEST[k]}:</b> ${esc(v)}</li>`).join("")}</ul></div></div>
    ${t.use.length ? `<div class="grid-2"><div><h4>${ico("check")} Cuándo usarlo</h4><ul>${t.use.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div><div><h4>${ico("warning")} Cuándo no</h4><ul>${t.avoid.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></div>` : ""}
    <p class="muted small">${ico("ai_lab")} ${esc(t.ev)}</p>
    ${t.mod ? `<button class="btn-secondary btn-sm" data-vzmod="${t.mod}">${ico("scroll")} Ver la técnica</button>` : ""}</details>`;
}
function vzTonesDetail(body) {
  const t = vzTone(state.vzToneSel) || vzToneToday(), bad = t.fam === "aleja";
  state.vzToneSel = t.id;
  const list = [...vzGoodTones(), ...VZ_TONES.filter(x => x.fam === "aleja")];
  const pick = `<div class="vt-pick" aria-label="Elige un tono">${list.map(x => `<button class="${x.id === t.id ? "on" : ""} ${x.fam === "aleja" ? "bad" : ""}" data-vzpick="${x.id}" aria-pressed="${x.id === t.id}">${vzFaceSvg(x.id, { size: 52, label: "" })}<span>${esc(vzToneShort(x))}</span></button>`).join("")}</div>`;
  const bind = () => {
    body.querySelectorAll("[data-vzpick]").forEach(b => { b.onclick = () => vzOpenTone(b.dataset.vzpick); });
    body.querySelectorAll("[data-vzmod]").forEach(b => { b.onclick = () => go("module", { activeModuleId: b.dataset.vzmod, expandedPillar: "voice" }); });
    const on = body.querySelector(".vt-pick .on"); if (on) on.parentElement.scrollLeft = on.offsetLeft - on.parentElement.clientWidth / 2 + on.clientWidth / 2;
  };
  if (bad) {
    const alt = vzTone(t.alt), side = (x, cls, top, last) => `<section class="vt-side ${cls}"><span class="vt-eyebrow">${top}</span>${vzFaceSvg(x.id, { size: 120, label: x.name })}<h2>${esc(x.name)}</h2><p>${esc(x.emo)}</p><ul class="vz-dl"><li><b>Se oye:</b> ${esc(x.sound.tono)}; finales ${esc(x.sound.finales)}</li><li><b>Se ve:</b> ${esc(x.gest.ojos)}; ${esc(x.gest.boca)}</li><li>${last}</li></ul>`;
    body.innerHTML = `${pick}<div class="vt-swap">
      ${side(t, "bad", "Aleja", `<b>Sale de:</b> ${esc(t.inner)}`)}</section>
      <span class="vt-arrow" aria-hidden="true">→</span>
      ${side(alt, "good", "Cámbialo por", `<b>Truco:</b> ${esc(alt.cue || alt.inner)}`)}<button class="btn-primary" data-vzpick="${alt.id}">${ico("se_hearing")} Entrenar este</button></section></div>
      <p class="muted small">${ico("ai_lab")} ${esc(t.ev)}</p>`;
    bind(); return;
  }
  const steps = [["feel", "Siéntelo"], ["say", "Dilo"], ["free", "Hazlo tuyo"], ["use", "Úsalo hoy"]], step = state.vzToneStep || "feel";
  body.innerHTML = `${pick}
    <section class="vt-hero">
      <div class="vt-face">${vzFaceSvg(t.id, { size: 140, label: t.name })}</div>
      <div class="vt-tx"><span class="vt-eyebrow">${esc(VZ_TONE_FAMS.find(f => f.id === t.fam)?.name || "")}</span><h2>${esc(t.name)} ${vzStarsHtml(vzToneStars(t.id))}</h2><p>${esc(t.emo)}</p></div>
      ${vzEqHtml(t)}
    </section>
    <nav class="vt-steps" aria-label="Pasos">${steps.map(([id, n], i) => `<button class="${id === step ? "on" : ""}" data-st="${id}"><i>${i + 1}</i>${n}</button>`).join("")}</nav>
    <section class="card" id="vt-step"></section>
    ${vzToneMoreHtml(t)}`;
  bind();
  const goStep = (id) => { sfx("click"); vzQuiet(); state.vzToneStep = id; vzTonesDetail(body); body.querySelector(".vt-steps")?.scrollIntoView({ block: "start", behavior: "smooth" }); };
  body.querySelectorAll("[data-st]").forEach(b => { b.onclick = () => goStep(b.dataset.st); });
  ({ feel: vzStepFeel, say: vzStepSay, free: vzStepFree, use: vzStepUse })[step](body.querySelector("#vt-step"), t, goStep);
}

function vzStepFeel(h, t, next) {
  h.innerHTML = `<h3>${ico("heart")} Primero siéntelo</h3>
    <ol class="vt-feel"><li><b>Piensa</b><p>${esc(t.inner)}</p></li><li><b>Provócalo</b><p>${esc(t.cue || "")}</p></li><li><b>Pon la cara</b><p>Cejas ${esc(t.gest.cejas)}. Ojos ${esc(t.gest.ojos)}. Boca ${esc(t.gest.boca)}.</p></li></ol>
    <p class="muted small">La cara cambia el sonido de la voz. Copia la del avatar y déjala puesta mientras hablas.</p>
    <div class="row-actions"><button class="btn-primary" id="vt-n">${ico("se_hearing")} Listo, a decirlo</button><button class="btn-secondary" id="vt-m">${ico("se_sight")} Verme en el espejo</button></div>`;
  h.querySelector("#vt-n").onclick = () => next("say");
  h.querySelector("#vt-m").onclick = () => { state.vzMirrorTone = t.id; state.vzToneView = "mirror"; vzPaintTones(); };
}
function vzStepSay(h, t, next) {
  const L = vzTonePhrases(t), i = vzClamp(state.vzPhr || 0, 0, L.length - 1), p = L[i], T = vzTonePhr(), best = T.phr[t.id] || (T.phr[t.id] = {}), M = vzMelody(p.segs, vzToneR(t)), vmax = Math.max(...p.segs.map(s => s.v));
  const hints = [vmax <= 2 ? "voz bajita" : vmax >= 4 ? "voz fuerte" : "volumen normal", p.segs.some(s => s.s === "lento") ? "despacio" : p.segs.some(s => s.s === "rapido") ? "ágil" : "ritmo normal", ...(M.pauses ? [M.pauses > 1 ? `${M.pauses} silencios` : "un silencio"] : []), M.end === "up" ? "termina subiendo" : M.end === "flat" ? "termina plano" : "termina bajando"];
  h.innerHTML = `
    <div class="vt-phr">${L.map((x, k) => `<button class="${k === i ? "on" : ""} ${best[k] >= 70 ? "ok" : ""}" data-k="${k}" aria-label="Frase ${k + 1}${best[k] != null ? `, tu mejor nota ${best[k]}` : ""}">${best[k] ?? k + 1}</button>`).join("")}<span>${vzStarsHtml(vzToneStars(t.id))}</span></div>
    <p class="vt-when">${ico("compass")} ${esc(p.when)}</p>
    <p class="vzp-say">«${esc(vzSay(p.segs))}»</p>
    <p class="vt-chips">${hints.map(x => `<span>${x}</span>`).join("")}</p>
    <div id="vt-train"></div>
    <div class="row-actions">${window.speechSynthesis ? `<button class="btn-secondary btn-sm" id="vt-voice">${ico("sound")} Oírla con palabras</button>` : ""}${i < L.length - 1 ? `<button class="btn-secondary btn-sm" id="vt-nx">Siguiente frase</button>` : ""}<button class="btn-secondary btn-sm" id="vt-own">Con mis palabras</button></div>`;
  const sel = (k) => { sfx("click"); vzQuiet(); state.vzPhr = k; vzStepSay(h, t, next); };
  h.querySelectorAll("[data-k]").forEach(b => { b.onclick = () => sel(Number(b.dataset.k)); });
  h.querySelector("#vt-nx")?.addEventListener("click", () => sel(i + 1));
  h.querySelector("#vt-own").onclick = () => next("free");
  h.querySelector("#vt-voice")?.addEventListener("click", () => { if (VZ.live) return; vzHumStop(); vzSaySegs(p.segs); });
  vzTrainer(h.querySelector("#vt-train"), {
    M, onScore: (s, btn) => {
      const old = best[i] || 0, st0 = vzToneStars(t.id);
      best[i] = Math.max(old, s); T.practiced[t.id] = (T.practiced[t.id] || 0) + 1;
      track("voice");
      if (s >= 70) reward(true, btn, { base: old >= 70 ? 5 : 15 });
      persistProgress();
      const st = vzToneStars(t.id), chip = h.querySelector(`[data-k="${i}"]`);
      chip.textContent = best[i]; chip.classList.toggle("ok", best[i] >= 70);
      if (st > st0) { document.querySelectorAll(".vt-hero .vt-stars, .vt-phr .vt-stars").forEach(x => { x.outerHTML = vzStarsHtml(st); }); toast("¡Nueva estrella!", `${t.name}: ${st} de 3`, "quest", "medal"); }
    }
  });
}
/* Leer una partitura con la voz del dispositivo. */
function vzSaySegs(segs) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel(); clearTimeout(VZ.karaoke);
  let k = 0;
  const next = () => {
    const s = segs[k++]; if (!s) return;
    const u = vozUtter(s.t, { rate: { lento: 0.8, normal: 0.97, rapido: 1.18 }[s.s] || 1, pitch: { bajo: 0.75, medio: 1, alto: 1.3 }[s.tone] || 1 });
    u.volume = Math.max(0.35, s.v / 5); u.onend = u.onerror = () => { VZ.karaoke = setTimeout(next, s.p || 0); };
    speechSynthesis.speak(u);
  };
  next();
}

function vzStepFree(h, t) {
  h.innerHTML = `<h3>${ico("target")} Ahora con tu vida</h3>
    <p>Piensa en una persona real a la que le hablarías así. Cierra los ojos, mírala y dile lo que le dirías. Entre 10 y 30 segundos.</p>
    <p class="vt-chips">${t.use.slice(0, 3).map(x => `<span>${esc(x)}</span>`).join("")}</p>
    <div class="vs-panel" id="vt-live" hidden><div class="vz-readout"><span id="vt-time">0:00</span></div><canvas class="vs-live" role="img" aria-label="Tu voz en vivo"></canvas>${vzTilesHtml()}</div>
    <div class="row-actions"><button class="btn-primary" id="vt-rec">${ico("se_hearing")} Hablar</button></div><div id="vt-out" role="status"></div>`;
  const btn = h.querySelector("#vt-rec"), out = h.querySelector("#vt-out"), live = h.querySelector("#vt-live"), tm = h.querySelector("#vt-time");
  btn.onclick = () => {
    if (VZ.live) { vzMicStop(); return; }
    out.innerHTML = ""; btn.disabled = true;
    let scope = null; const auto = vzAutoStop(2.8);
    const idle = () => { scope?.stop(); live.hidden = true; btn.disabled = false; btn.innerHTML = `${ico("repeat")} Otra vez`; btn.classList.remove("vz-recording"); };
    vzMicStart({
      maxSec: 60, onFrame: (f) => { tm.textContent = vzClock(f.t); auto(f); },
      onStop: () => { idle(); const m = vzSummarize(VZ.frames, "", { min: 1 }); if (m.error) { out.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(m.error)}</p>`; return; } vzToneReport(t, m, out); }
    }).then(() => { btn.disabled = false; btn.innerHTML = `${ico("check")} Parar y ver`; btn.classList.add("vz-recording"); live.hidden = false; scope = vzScope(live.querySelector("canvas"), { base: vzBaseSt(), onStats: (s) => vzTilesSet(live, s, { wpm: t.prof.wpm, range: t.prof.st }) }); })
      .catch(e => { idle(); out.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(vzMicError(e))}</p>`; });
  };
}
function vzToneBulletsHtml(t, m, base) {
  const P = t.prof, R = [["Velocidad", m.wpm, `${Math.round(m.wpm)} palabras/min`, 60, 220, ...P.wpm], ["Melodía", m.range, `${vzFmt(m.range, 1)} semitonos`, 0, 18, ...P.st], ["Pausas", m.ppm, `${vzFmt(m.ppm, 1)} por minuto`, 0, 30, ...P.ppm]];
  if (m.ends?.n >= 2) R.push(P.upMin != null ? ["Finales que suben", 100 * m.upR, vzPctTxt(m.upR), 0, 100, 100 * P.upMin, 100] : ["Finales que bajan", 100 * m.fallR, vzPctTxt(m.fallR), 0, 100, 100 * P.fall, 100]);
  if (base != null && P.rel && Number.isFinite(m.hz)) { const r = vzSt(m.hz) - base; R.push(["Altura", r, `${r > 0 ? "+" : ""}${vzFmt(r, 1)} semitonos`, -7, 7, ...P.rel]); }
  return `<ul class="vs-bullets">${R.filter(r => Number.isFinite(r[1])).map(([n, v, txt, a, b, lo, hi]) => { const p = (x) => 100 * vzClamp((x - a) / (b - a), 0, 1), ok = v >= lo && v <= hi; return `<li class="${ok ? "ok" : "off"}"><div><span>${n}</span><b>${txt}</b></div><div class="vs-bullet"><i class="z" style="left:${p(lo)}%;right:${100 - p(hi)}%"></i><i class="m" style="left:${p(v)}%"></i></div></li>`; }).join("")}</ul>`;
}
function vzToneReport(t, m, out) {
  const base = vzBaseSt(), res = vzToneDist(m, t, base), tips = vzToneTips(m, t, res), T = vzToneData();
  const others = VZ_TONES.filter(x => x.prof && x.id !== t.id).map(x => ({ x, s: vzToneDist(m, x, base).sim })).sort((a, b) => b.s - a.s).slice(0, 2);
  T.takes.push({ d: today(), tone: t.id, sim: res.sim, wpm: Math.round(m.wpm), range: +(m.range || 0).toFixed(1), hz: Math.round(m.hz) || null });
  T.takes = T.takes.slice(-40);
  T.practiced[t.id] = (T.practiced[t.id] || 0) + 1;
  track("voice");
  if (res.sim >= 60) reward(true, out, { base: 15 });
  persistProgress();
  const col = res.sim >= 75 ? "var(--ok)" : res.sim >= 50 ? "var(--accent)" : "var(--warn)", hist = T.takes.filter(x => x.tone === t.id).slice(-8);
  out.innerHTML = `
    <div class="vz-score-big"><div class="ring" style="--p:${res.sim};--ring-c:${col}"><span>${res.sim}</span></div>
      <div><b>${res.sim >= 75 ? "¡Ese es el tono!" : res.sim >= 50 ? "Vas por buen camino" : "Todavía suena a otro tono"}</b><p>${esc(tips[0] || "Ahora pruébalo en una conversación real.")}</p></div></div>
    <div class="vs-two"><section class="vs-panel"><h5>${ico("target")} Lo que pide este tono</h5>${vzToneBulletsHtml(t, m, base)}<p class="muted small">La franja verde es la zona de este tono. El punto eres tú.</p></section>
      <section class="vs-panel"><h5>${ico("ng_tonality_change")} También suena a</h5><div class="vt-like">${others.map(o => `<div>${vzFaceSvg(o.x.id, { size: 54, label: o.x.name })}<span><b>${esc(o.x.name)}</b><i style="width:${Math.max(4, o.s)}%"></i></span><b>${o.s}</b></div>`).join("")}</div>
      ${hist.length > 1 ? `<h5>${ico("chart")} Tus intentos</h5><div class="vt-hist">${hist.map(x => `<i style="height:${Math.max(6, x.sim)}%"><b>${x.sim}</b></i>`).join("")}</div>` : ""}</section></div>
    ${tips.length > 1 ? `<h4>${ico("bulb")} Para la próxima</h4><ul>${tips.slice(1, 3).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${VZ.audioUrl ? `<audio controls src="${VZ.audioUrl}"></audio>` : ""}`;
}
function vzStepUse(h, t) {
  const n = vzToneData().practiced[t.id] || 0;
  h.innerHTML = `<h3>${ico("flag")} Úsalo hoy</h3><p>Elige un momento de hoy en el que de verdad te sirva:</p>
    <ul class="vt-use">${t.use.map((x, i) => `<li><label><input type="radio" name="vtu" ${i ? "" : "checked"}> ${esc(x)}</label></li>`).join("")}</ul>
    ${t.avoid.length ? `<p class="vt-avoid">${ico("warning")} <span><b>Aquí no:</b> ${esc(t.avoid[0])}</span></p>` : ""}
    <p>Fíjate en la cara del otro: ¿se acercó, se relajó, habló más? Esa es tu nota de verdad.</p>
    <div class="row-actions"><button class="btn-primary" id="vt-done">${ico("check")} Lo usé con alguien</button></div>${n ? `<p class="muted small">Lo has practicado ${n} ${n === 1 ? "vez" : "veces"}.</p>` : ""}`;
  h.querySelector("#vt-done").onclick = (e) => { e.currentTarget.disabled = true; vzTonePracticed(t.id, e.currentTarget); };
}

/* ---------- Conversaciones ---------- */
function vzTonesConv(body) {
  const T = vzTonePhr(), c = VZ_CONV.find(x => x.id === state.vzConv);
  if (!c) {
    body.innerHTML = `<div class="vt-intro"><h3>${ico("cards")} Una conversación, cuatro tonos</h3><p class="muted">En la vida real el tono cambia según lo que pasa. Elige una situación y llévala de principio a fin.</p></div>
      <div class="vt-convs">${VZ_CONV.map(x => { const b = T.conv[x.id]; return `<button class="vt-conv" data-c="${x.id}"><span class="vt-ctop">${ico(x.icon)}${b ? `<b style="--c:${vzCol(b)}">${b}</b>` : ""}</span><strong>${esc(x.name)}</strong><small>${esc(x.goal)}</small><span class="vt-strip">${x.beats.map(q => vzFaceSvg(q[0], { size: 38, label: vzTone(q[0]).name })).join('<i aria-hidden="true"></i>')}</span></button>`; }).join("")}</div>`;
    body.querySelectorAll("[data-c]").forEach(b => { b.onclick = () => { sfx("click"); Object.assign(state, { vzConv: b.dataset.c, vzBeat: 0, vzBeats: [], vzConvPaid: false }); vzTonesConv(body); vzTonesTop(); }; });
    return;
  }
  const i = state.vzBeat || 0, S = state.vzBeats || (state.vzBeats = []), back = () => { vzQuiet(); state.vzConv = null; vzTonesConv(body); };
  const strip = `<ol class="vt-path">${c.beats.map((q, k) => `<li class="${k === i ? "on" : ""} ${S[k] != null ? "done" : ""}">${vzFaceSvg(q[0], { size: 54, label: "" })}<small>${S[k] != null ? S[k] : esc(vzToneShort(vzTone(q[0])))}</small></li>`).join("")}</ol>`;
  if (i >= c.beats.length) {
    const avg = Math.round(vzMean(S)), old = T.conv[c.id] || 0, lo = S.indexOf(Math.min(...S)), t = vzTone(c.beats[lo][0]);
    if (!state.vzConvPaid) { state.vzConvPaid = true; T.conv[c.id] = Math.max(old, avg); track("voice"); if (avg >= 50) reward(true, null, { base: old >= 50 ? 10 : 40 }); persistProgress(); }
    body.innerHTML = `<section class="card vt-end"><h2>${esc(c.name)}</h2>${strip}<div class="vz-score-big"><div class="ring" style="--p:${avg};--ring-c:${vzCol(avg)}"><span>${avg}</span></div><div><b>${avg >= 80 ? "Cambias de tono con soltura" : avg >= 60 ? "La conversación fluye" : "Primer ensayo hecho"}</b><p>Tu punto a pulir: <button class="link-btn" id="vt-fix">${esc(t.name)}</button> (${S[lo]}).</p></div></div>
      <p class="vt-why">${ico("flag")} <span>Cuando te toque de verdad, acuérdate solo del orden: <b>${c.beats.map(q => esc(vzToneShort(vzTone(q[0])).toLowerCase())).join(" → ")}</b>.</span></p>
      <div class="row-actions"><button class="btn-primary" id="vt-again">${ico("repeat")} Repetir</button><button class="btn-secondary" id="vt-back">Otra situación</button></div></section>`;
    body.querySelector("#vt-again").onclick = () => { Object.assign(state, { vzBeat: 0, vzBeats: [], vzConvPaid: false }); vzTonesConv(body); };
    body.querySelector("#vt-back").onclick = back;
    body.querySelector("#vt-fix").onclick = () => vzOpenTone(t.id, "say");
    return;
  }
  const [tid, what, spec, why] = c.beats[i], t = vzTone(tid), segs = vzParseSpec(spec);
  body.innerHTML = `<section class="card"><div class="vt-head"><h3>${ico(c.icon)} ${esc(c.name)}</h3><button class="link-btn" id="vt-x">Salir</button></div>${strip}
    <p class="vt-what">${esc(what)}</p>
    <div class="vt-beat">${vzFaceSvg(tid, { size: 84, label: "" })}<div><span class="vt-eyebrow">${esc(t.name)}</span><p class="vzp-say">«${esc(vzSay(segs))}»</p></div></div>
    <div id="vt-train"></div>
    <p class="vt-why" hidden>${ico("bulb")} <span><b>Por qué este tono aquí:</b> ${esc(why)}</span></p>
    <div class="row-actions"><button class="btn-primary" id="vt-next" hidden>${i < c.beats.length - 1 ? "Seguir la conversación" : "Ver cómo quedó"}</button><button class="btn-secondary btn-sm" id="vt-skip">Saltar</button></div></section>`;
  const adv = () => { vzQuiet(); if (S[i] == null) S[i] = 0; state.vzBeat = i + 1; vzTonesConv(body); vzTonesTop(); };
  body.querySelector("#vt-x").onclick = back;
  body.querySelector("#vt-next").onclick = adv; body.querySelector("#vt-skip").onclick = adv;
  vzTrainer(body.querySelector("#vt-train"), { M: vzMelody(segs, vzToneR(t)), onScore: (s) => { S[i] = Math.max(S[i] || 0, s); body.querySelector(".vt-why").hidden = false; body.querySelector("#vt-next").hidden = false; body.querySelector("#vt-skip").hidden = true; } });
}

/* ---------- Juego de oído ---------- */
function vzGameEar(host) {
  const L = vzGoodTones(), t = vzShuffle(L)[0], p = vzShuffle(vzTonePhrases(t))[0], M = vzMelody(p.segs, vzToneR(t)), far = L.filter(x => x.fam !== t.fam), opts = vzShuffle([t, ...vzShuffle(far).slice(0, 3)]), streak = state.vzStreak || 0;
  host.innerHTML = `<p class="muted small">Escucha solo la melodía, sin palabras. ¿Qué tono es? Racha: <b>${streak}</b></p>
    <div class="row-actions"><button class="btn-primary" id="vt-play">${ico("sound")} Escuchar</button></div>
    <div class="vz-game-opts vz-game-opts-faces">${opts.map(o => `<button class="btn-secondary" data-ans="${o.id}">${vzFaceSvg(o.id, { size: 54, label: "" })}<span>${esc(o.name)}</span></button>`).join("")}</div><div id="vz-game-fb"></div>`;
  host.querySelector("#vt-play").onclick = () => vzHum(M);
  host.querySelectorAll("[data-ans]").forEach(b => {
    b.onclick = () => {
      vzHumStop();
      const ok = b.dataset.ans === t.id, fb = host.querySelector("#vz-game-fb");
      host.querySelectorAll("[data-ans]").forEach(x => { x.disabled = true; if (x.dataset.ans === t.id) x.classList.add("vz-right"); });
      if (!ok) b.classList.add("vz-wrong");
      state.vzStreak = ok ? streak + 1 : 0; vzGameRecord("ear", ok ? streak + 1 : streak); sfx(ok ? "success" : "error"); if (ok) reward(true, b, { base: 5 });
      fb.innerHTML = `<p class="${ok ? "vz-ok" : "vz-bad"}">${ico(ok ? "check" : "warning")} ${ok ? "¡Buen oído!" : `Era «${esc(t.name)}».`} Velocidad ${esc(t.sound.velocidad)}. Finales: ${esc(t.sound.finales)}.</p><div class="vs-panel"><canvas class="vs-phrase"></canvas></div><div class="row-actions"><button class="btn-primary btn-sm" id="vz-next">${ico("repeat")} Otra</button><button class="btn-secondary btn-sm" id="vt-go">Decirla yo</button></div>`;
      vzPhraseChart(fb.querySelector("canvas"), M);
      fb.querySelector("#vz-next").onclick = () => vzGameEar(host);
      fb.querySelector("#vt-go").onclick = () => vzOpenTone(t.id, "say", p.i);
    };
  });
}
