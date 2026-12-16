/* ---------- Taller, escenas y desafíos ----------
   Práctica de hacer, no de marcar: la persona escribe o dice su respuesta y después la compara.
   MX_TALLER: ejercicios con ocho situaciones [situación, una respuesta posible] y tres cosas para revisar.
   MX_ESC: conversaciones por turnos [lo que pasa, respuesta en automático, respuesta de jugador, por qué].
   MX_RETOS: desafíos de uno, tres y siete días. MX_LINK: qué ejercicio acompaña a cada lección. */

const MX_TALLER = [
  { id: "camara", n: "Solo la cámara", icon: "eye", d: "Separar lo que pasó de lo que te contaste.", q: "Escríbelo como lo grabaría una cámara, sin opiniones ni adivinanzas.", ck: ["No adiviné lo que otro piensa o siente", "No usé «siempre», «nunca» ni insultos", "Otra persona vería lo mismo"], L: [
    ["«Me ignoró en la fiesta.»", "Pasó a dos metros, hablaba con otra persona y no me saludó."],
    ["«Mi jefe me odia.»", "Hoy me devolvió el informe con cinco correcciones y no dijo buenos días."],
    ["«Soy un fracaso con el dinero.»", "Este mes gasté más de lo que entró y debo dos cuotas."],
    ["«Mi hija no me respeta.»", "Le pedí tres veces que apagara la pantalla y siguió viéndola."],
    ["«Nadie valora mi trabajo.»", "Entregué el viernes. Hasta hoy, nadie ha comentado nada."],
    ["«Hice el ridículo.»", "Se me olvidó una frase, estuve callado unos cuatro segundos y seguí."],
    ["«Se aprovecha de mí.»", "Me ha pedido dinero tres veces este año y ha devuelto una."],
    ["«Todo me sale mal.»", "Hoy perdí el bus y se me dañó el cargador."]
  ] },
  { id: "codigo", n: "Reescribe el código", icon: "rp_language", d: "Pasar de una frase que cierra a una que abre y además es cierta.", q: "Reescríbela para que sea cierta y deje un paso abierto.", ck: ["Es cierta, no un adorno", "Hay algo que puedo hacer", "Me la creo por lo menos siete de diez"], L: [
    ["«Soy malo para hablar con gente.»", "Me cuesta empezar. Cuando pregunto algo concreto, la charla sigue."],
    ["«Tengo que ir al gimnasio.»", "Escojo moverme veinte minutos porque después duermo mejor."],
    ["«Nunca termino nada.»", "He dejado tres cosas a medias. Esta la voy a partir en pedazos de una hora."],
    ["«Ya estoy viejo para eso.»", "Voy a tardar más que a los veinte, y tengo más paciencia que entonces."],
    ["«No tengo suerte en el amor.»", "Las dos últimas veces escogí rápido. Esta vez voy a conocer despacio."],
    ["«Es imposible ahorrar.»", "Este mes no alcancé. Voy a mirar en qué se fueron los últimos diez gastos."],
    ["«Yo soy así, de mal genio.»", "Aprendí a gritar cuando me asusto. Estoy aprendiendo a salir un minuto."],
    ["«No me da la cabeza para los números.»", "Todavía no entiendo los intereses. Hoy busco a alguien que me los explique con un ejemplo."]
  ] },
  { id: "aliada", n: "Cámbiale el tono a la voz", icon: "rp_ae_responses", d: "Contestarle a la voz que ataca como lo haría un buen entrenador.", q: "¿Qué te diría alguien que te quiere y además quiere que avances?", ck: ["Reconoce lo que sí pasó", "No insulta ni consuela con mentiras", "Termina en un paso"], L: [
    ["«Otra vez comiste de más. No tienes voluntad.»", "Comiste de más y llegabas con mucha hambre. Mañana, algo a media tarde."],
    ["«Todos van más adelante que tú.»", "Vas a tu paso, y ves solo la vitrina de los demás. ¿Cuál es tu siguiente paso?"],
    ["«Quedaste pésimo en esa reunión.»", "Se te enredó una idea y las otras dos salieron claras. Escribe la que faltó y mándala."],
    ["«No sirves para ser mamá.»", "Hoy gritaste y te dolió, porque te importa. Pídele perdón y empiecen la noche otra vez."],
    ["«Ni lo intentes, vas a fallar.»", "Puede que falle la primera. Prueba una versión pequeña donde fallar cueste poco."],
    ["«Eres un flojo.»", "Hoy el cuerpo pesa. Diez minutos y después decides si sigues o descansas."],
    ["«Si te conocieran de verdad, se irían.»", "Da miedo mostrarse. Cuéntale una cosa verdadera a la persona que más te ha cuidado."],
    ["«Perdiste años.»", "Esos años dolieron y te enseñaron algo. ¿Qué haces con esta tarde?"]
  ] },
  { id: "filmar", n: "Que se pueda filmar", icon: "target", d: "Volver un deseo borroso algo que se sabe si pasó.", q: "Conviértelo en una escena con número, fecha o lugar.", ck: ["Se podría grabar el momento en que ya pasó", "Depende de mí, no de lo que decida otro", "Tiene fecha o cantidad"], L: [
    ["«Quiero ser feliz.»", "De aquí a junio, tres cenas por semana con mi familia y sin pantallas."],
    ["«Quiero tener plata.»", "El 15 de diciembre tengo guardados dos meses de gastos."],
    ["«Quiero conocer a alguien.»", "Dos tardes al mes voy a un lugar con gente que disfruta lo mismo que yo y converso con una persona."],
    ["«Quiero ponerme en forma.»", "El primero de mayo subo los cinco pisos sin parar."],
    ["«Quiero viajar.»", "En octubre, cuatro días en la costa con tal presupuesto. El pasaje lo compro en julio."],
    ["«Quiero aprender inglés.»", "En seis meses tengo una charla de diez minutos con un turista en mi trabajo."],
    ["«Quiero llevarme mejor con mi hermano.»", "Lo llamo cada domingo este mes y le pregunto por algo suyo."],
    ["«Quiero mi propio negocio.»", "Antes del 30 de abril, diez personas me han pagado por mis postres."]
  ] },
  { id: "sientonces", n: "Si pasa esto, hago aquello", icon: "im_daily_plan", d: "Dejar lista la jugada antes del momento difícil.", q: "Escribe un plan: «Si…, entonces yo…».", ck: ["El «si» es una señal que se ve o se siente", "El «entonces» es un acto pequeño", "Lo puedo hacer aunque tenga pereza"], L: [
    ["Quieres leer, pero en la cama agarras el celular.", "Si entro al cuarto, entonces dejo el celular cargando en la cocina y tomo el libro."],
    ["Quieres ahorrar, pero gastas apenas te pagan.", "Si me llega el pago, entonces paso mi parte antes de cerrar la aplicación."],
    ["Quieres no gritar, pero explotas cuando te interrumpen.", "Si me interrumpen, entonces suelto el aire y digo: «termino esta idea y te escucho»."],
    ["Quieres caminar, pero al llegar te sientas.", "Si abro la puerta de la casa, entonces me cambio los zapatos sin sentarme."],
    ["Quieres hablar en las reuniones y te quedas callado.", "Si pasan diez minutos y no he hablado, entonces hago una pregunta corta."],
    ["Quieres dejar de fumar, y tus amigos fuman al salir.", "Si alguien saca un cigarrillo, entonces yo voy por un café."],
    ["Quieres estudiar, pero dices «en un ratico».", "Si son las siete, entonces abro el cuaderno y hago un solo ejercicio."],
    ["Quieres decir que no y siempre dices que sí.", "Si me piden un favor, entonces contesto: «déjame mirar y te digo en la tarde»."]
  ] },
  { id: "pared", n: "La pregunta que atraviesa", icon: "nl_modal_operators", d: "Buscar la puerta donde te muestran una pared.", q: "¿Qué preguntarías para saber si hay una puerta?", ck: ["Es amable y corta", "No se contesta solo con «no»", "Respeta que el otro pueda negarse"], L: [
    ["«Ese descuento ya se venció.»", "Entiendo. ¿Qué hacen cuando un cliente de varios años llega un día tarde?"],
    ["«Aquí solo contratamos con experiencia.»", "¿Qué tendría que ver en mí para darme una semana de prueba?"],
    ["«No hay mesa hasta las diez.»", "¿Y si comemos en la barra o nos comprometemos a salir antes de las nueve?"],
    ["«Eso no lo hacemos.»", "¿Quién lo hace bien? ¿O qué parte sí podrían hacer ustedes?"],
    ["«El precio es fijo.»", "Está bien. ¿Qué me podrías incluir por ese precio?"],
    ["«Tiene que volver mañana.»", "Vengo de lejos. ¿Qué puedo dejar adelantado hoy para no hacer dos viajes?"],
    ["«El cupo está lleno.»", "¿Cómo funciona cuando alguien cancela? ¿Puedo quedar de primero en la lista?"],
    ["«Siempre se ha hecho así.»", "¿Qué problema resolvía al principio? ¿Probamos otra forma una sola semana?"]
  ] },
  { id: "linea", n: "Sal del guion", icon: "nl_pattern_interrupt", d: "Cambiar la respuesta grabada por una viva.", q: "Escribe una línea que no estaba en el guion y que invite a hablar.", ck: ["No es la frase de siempre", "Muestra curiosidad o verdad", "No hiere ni se burla"], L: [
    ["«¿Cómo estás?» «Bien, ¿y tú?»", "Con sueño y contento: ayer terminé algo que llevaba meses. ¿Tú qué terminaste últimamente?"],
    ["Tu pareja: «Tú nunca me escuchas».", "Puede ser. Cuéntame otra vez; esta vez sin celular."],
    ["Tu mamá: «¿Y para cuándo los nietos?».", "¿Tú cómo supiste que querías tener hijos?"],
    ["Un compañero se queja del jefe por quinta vez.", "Si pudieras cambiar una sola cosa mañana, ¿cuál sería?"],
    ["Silencio en el ascensor con un vecino.", "Llevo dos años subiendo contigo y no sé tu nombre. Yo soy Ana."],
    ["Tu hijo contesta «bien» cuando le preguntas por el colegio.", "¿Quién te hizo reír hoy? ¿Y quién te hizo enojar?"],
    ["Alguien te felicita y tú ibas a decir «no fue nada».", "Gracias. Me costó bastante y me gusta que se note."],
    ["Discusión vieja con tu hermano por la misma herencia.", "Llevamos tres años diciendo lo mismo. ¿Qué necesitarías tú para quedar en paz?"]
  ] },
  { id: "genero", n: "Otra película", icon: "fr_context_reframing", d: "Mismo hecho, otro significado que te sirva.", q: "Cuéntalo en otro género: aventura, comedia o documental. Sin cambiar los hechos.", ck: ["Los hechos son los mismos", "Me dan más ganas de moverme", "No me estoy negando algo grave"], L: [
    ["Se fue la luz justo antes de entregar el trabajo.", "Aventura: con 12 % de batería y una vela, nuestra heroína busca una cafetería abierta."],
    ["Te dejaron plantado en un café.", "Documental: el humano, sin acompañante, descubre que el pastel de zanahoria está muy bueno."],
    ["Derramaste el jugo encima de tu jefe.", "Comedia: en la fiesta de diciembre esto va a ser mi mejor historia."],
    ["No pasaste el examen.", "Aventura: primer intento contra el monstruo. Ya sé por dónde ataca."],
    ["Te perdiste en una ciudad que no conoces.", "Documental: aquí, donde no llega ningún turista, venden el mejor pan."],
    ["Tu negocio no vendió nada el primer día.", "Aventura: capítulo uno. Nadie conoce todavía al protagonista."],
    ["Se te cayó la voz cantando.", "Comedia: el público no sabía si aplaudir o llamar al veterinario. Aplaudió."],
    ["Llevas dos horas en una sala de espera.", "Documental: veinte desconocidos comparten una silla rota y, poco a poco, sus historias."]
  ] },
  { id: "pedir", n: "Un pedido que se pueda contestar", icon: "pj_group_dynamics", d: "Pasar de «ayúdenme» a algo que alguien puede aceptar hoy.", q: "Escribe el pedido: qué, para cuándo y cómo puede decir que no.", ck: ["Se entiende en diez segundos", "Tiene fecha o tamaño", "Deja una salida fácil"], L: [
    ["Necesitas trabajo.", "Busco trabajo en ventas, medio tiempo. ¿Conoces a alguien que esté contratando? Si no, no pasa nada."],
    ["Quieres que tu casa reparta los oficios.", "¿Puedes encargarte de la basura lunes y jueves? Si no te sirven esos días, dime cuáles."],
    ["Quieres consejo de alguien que admiras.", "¿Me regalas quince minutos el jueves? Quiero preguntarte cómo conseguiste tus primeros clientes. Si estás a tope, lo entiendo."],
    ["Estás triste y necesitas compañía.", "Hoy tuve un día difícil. ¿Podemos hablar diez minutos esta noche? No necesito soluciones, solo que me oigas."],
    ["Necesitas que te paguen lo que te deben.", "Hola, Jorge. Quedaron pendientes ochenta mil del mes pasado. ¿Me los puedes pasar el viernes o prefieres en dos partes?"],
    ["Quieres un aumento.", "Desde enero manejo también los pedidos. ¿Podemos revisar mi sueldo esta semana? Llevo los números."],
    ["Quieres probar tu producto.", "Hice una salsa nueva. ¿La pruebas y me dices qué le cambiarías? Me toma un minuto llevártela."],
    ["Necesitas que bajen la música.", "Vecino, mañana madrugo. ¿Le puede bajar desde las once? Gracias de verdad."]
  ] },
  { id: "valor", n: "Di tu precio", icon: "rp_values", d: "Nombrar lo que vale tu trabajo sin encogerte.", q: "Contesta sin disculparte, sin atacar y sin bajar el precio de una vez.", ck: ["No empecé pidiendo perdón", "Pregunté o ajusté el trabajo, no mi valor", "Puedo cumplir lo que digo"], L: [
    ["«Está muy caro.»", "¿Comparado con qué? Cuéntame qué es lo más importante y vemos qué parte ajustar."],
    ["«Mi primo lo hace gratis.»", "Qué bueno tener ese primo. Si algún día necesitas fecha y garantía, aquí estoy."],
    ["«Hazlo esta vez y te recomiendo.»", "Me encanta que me recomienden. El trabajo cuesta esto; si llegan dos clientes tuyos, el siguiente te lo dejo con descuento."],
    ["«Es un momentico, no te cuesta nada.»", "Me toma una hora. Puedo el martes, y cuesta tanto."],
    ["«¿Cuánto cobras?», y te tiembla la voz.", "Por ese trabajo son doscientos mil. Incluye la visita y el arreglo. (Y silencio.)"],
    ["«¿Cuál es tu aspiración salarial?»", "Por lo que hace este cargo, entre tanto y tanto. ¿Qué rango tienen ustedes?"],
    ["«Te pago cuando pueda.»", "Entiendo. Trabajo con la mitad para empezar y la mitad al entregar."],
    ["«Con esa plata consigo a dos.»", "Puede ser. ¿Qué pasaría si queda mal? Yo respondo por el mío tres meses."]
  ] },
  { id: "prisa", n: "Quítale el reloj", icon: "cl_influence_defense", d: "Responder cuando te empujan con prisa, culpa o miedo.", q: "Contesta de forma que recuperes tu tiempo.", ck: ["No firmé ni pagué en caliente", "Fui amable y claro", "Puse yo el momento"], L: [
    ["«La oferta se acaba en diez minutos.»", "Si tiene que ser en diez minutos, es no. Mañana la miro con calma."],
    ["«Su cuenta será bloqueada, deme el código que le llegó.»", "No doy códigos por teléfono. Cuelgo y llamo yo al número de mi tarjeta."],
    ["«Si me quisieras, lo harías.»", "Te quiero y no voy a hacer eso. Son dos cosas distintas."],
    ["«Todos ya dijeron que sí, solo faltas tú.»", "Qué bueno por ellos. Yo lo miro esta noche y te confirmo."],
    ["«Decídete ya, no seas cobarde.»", "Decido mejor sin empujones. Te contesto el viernes."],
    ["«Invierte hoy y en un mes lo duplicas.»", "Nadie puede garantizar eso. No, gracias."],
    ["«Después de todo lo que hice por ti…»", "Te lo agradezco de verdad. Y en esto la respuesta es no."],
    ["«Firma aquí, es solo un formato.»", "Lo leo en casa y lo traigo mañana. ¿Me das una copia?"]
  ] },
  { id: "capas", n: "¿Piedra, acuerdo o historia?", icon: "im_layers", d: "Encontrar la parte del problema que sí se mueve.", q: "Escribe qué parte es un hecho duro, qué parte es acuerdo y qué parte es historia. Después, por dónde empujarías.", ck: ["Separé por lo menos dos capas", "No llamé «historia» a un hecho duro", "Terminé en un empujón concreto"], L: [
    ["«Sin carro no puedo trabajar.»", "Piedra: hay ocho kilómetros. Acuerdo: el horario. Historia: «en bus se ve mal». Empujo: pedir entrar media hora después."],
    ["«A mi edad nadie me contrata.»", "Piedra: tengo 52. Acuerdo: algunos prefieren jóvenes, otros buscan experiencia. Historia: «nadie». Empujo: buscar a los segundos."],
    ["«No puedo estudiar, tengo hijos.»", "Piedra: salen del colegio a las dos. Acuerdo: siempre los cuido yo. Historia: «sería mala madre». Empujo: pedir dos tardes."],
    ["«Mi familia no me deja.»", "Piedra: vivo en su casa. Acuerdo: sus reglas a cambio de techo. Historia: «les debo todo». Empujo: proponer una regla nueva."],
    ["«No tengo con qué empezar.»", "Piedra: tengo cien mil. Acuerdo: «un negocio necesita local». Historia: «si empiezo chiquito, se burlan». Empujo: vender diez por encargo."],
    ["«Soy tímido, no puedo vender.»", "Piedra: se me acelera el pulso. Acuerdo: vender es hablar fuerte. Historia: «soy así». Empujo: vender escribiendo mensajes."],
    ["«El médico dijo que no puedo correr.»", "Piedra: la rodilla, y eso se respeta. Historia: «entonces no hay ejercicio para mí». Empujo: preguntarle por nadar o pedalear."],
    ["«En esta empresa no se asciende.»", "Piedra: hay un solo cargo arriba. Acuerdo: lo dan por antigüedad. Historia: «estoy atrapado». Empujo: mirar afuera un día por semana."]
  ] }
];

/* ---------- Conversaciones por turnos ---------- */

const MX_ESC = [
  { id: "aumento", n: "Pedir un aumento", icon: "pillar_negotiation", d: "Llevas un año haciendo el trabajo de dos. Entras a la oficina de tu jefa.", L: [
    ["Tu jefa no levanta la vista: «Dime rápido, que estoy ocupada».", "Ay, perdón, mejor vuelvo otro día.", "Son diez minutos y es importante. ¿Ahora o a las cuatro?", "Le diste dos opciones y ninguna es desaparecer."],
    ["«Está bien, ahora. ¿Qué pasa?»", "Es que todo está muy caro y no me alcanza.", "Desde enero manejo también los pedidos. Bajaron los retrasos de doce a tres. Quiero revisar mi sueldo.", "Tu necesidad es real, pero lo que mueve la decisión es lo que aportas."],
    ["«Uy, no hay presupuesto este año.»", "Ah, bueno. Gracias de todas formas.", "Entiendo. ¿Qué tendría que pasar para que sí lo haya, y en qué fecha lo miramos?", "Una pared se volvió una condición con fecha."],
    ["«Tal vez en junio. Pero no te prometo nada.»", "Listo.", "Perfecto. Te mando hoy un correo con lo que acordamos: revisar en junio con estos tres resultados. ¿Queda así?", "Lo dicho se olvida. Lo escrito se sostiene."]
  ] },
  { id: "sueno", n: "Tu familia y tu sueño", icon: "pj_group_dynamics", d: "Almuerzo de domingo. Cuentas que vas a empezar tu propio negocio.", L: [
    ["Tu tío se ríe: «¿Negocio tú? Si no terminaste ni el curso de inglés».", "Tú qué vas a saber, si vives de prestado.", "Ese lo dejé, es cierto. Este lo empecé el martes.", "Aceptaste el hecho y no compraste la pelea."],
    ["Tu mamá, preocupada: «¿Y vas a dejar lo seguro?».", "Mamá, déjame vivir mi vida.", "Te da miedo por mí, y te lo agradezco. No dejo nada todavía: voy a probar los sábados.", "Debajo de la crítica había cuidado. Le contestaste a eso."],
    ["Tu hermano: «Eso ya lo hace todo el mundo».", "Entonces mejor no hago nada.", "Puede ser. ¿Qué te gustaría a ti que hicieran mejor?", "La burla se volvió información."],
    ["Se quedan callados. Es tu turno.", "Bueno, olvídenlo. ¿Quién quiere postre?", "Necesito que el sábado cuatro personas prueben esto y me digan la verdad. ¿Quién se anota?", "No pediste permiso: ofreciste un papel."]
  ] },
  { id: "noche", n: "La voz de las once de la noche", icon: "im_lucid", d: "Mañana es un día importante. Apagas la luz y la voz empieza.", L: [
    ["La voz: «Mañana vas a hacer el ridículo».", "Es verdad, siempre me pasa.", "Hola, Señor Mañana. ¿Qué te preocupa exactamente?", "No le creíste ni la peleaste. Le preguntaste."],
    ["«Que se te olvide todo y se rían.»", "¿Y si invento que tengo fiebre?", "Buen punto. Dejo una hoja con tres palabras en el bolsillo.", "La crítica traía un dato útil. Lo usaste."],
    ["«Hay gente mucho mejor que tú.»", "Sí, no sé ni para qué voy.", "La hay. Mañana no es una carrera: voy a contar lo que sé a quien le sirva.", "Cambiaste el juego: de compararte a servir."],
    ["«¿Y si no duermes? Te va a ir peor.»", "Tengo que dormirme ya, ya, ya.", "Con descansar me alcanza. Suelto el aire y cuento las salidas.", "Dejaste de empujar al sueño. Así llega más fácil."]
  ] },
  { id: "milagro", n: "El negocio milagro", icon: "cl_manipulation_tactics", d: "Un viejo amigo te escribe después de cinco años. Quiere verte «por una oportunidad».", L: [
    ["«Hermano, te voy a cambiar la vida. ¿Tienes cinco minutos?»", "¡Claro! ¿De qué se trata?", "Qué bueno saber de ti. Mándame por escrito de qué se trata y te digo.", "Pediste el papel antes de regalar la emoción."],
    ["«Por escrito no se entiende. Pones un millón y en tres meses son tres.»", "¿En serio? ¿Y cómo hago?", "¿De dónde sale esa ganancia? ¿Quién la paga?", "Es la pregunta que un negocio real contesta y uno falso esquiva."],
    ["«De la gente que va entrando. Pero decide hoy, que se cierra.»", "Uy, ¿y si me lo pierdo?", "Si solo funciona porque entra gente nueva y se cierra hoy, para mí es no.", "Dos señales claras de estafa: dinero de los que llegan y prisa."],
    ["«Por eso la gente como tú nunca sale adelante.»", "¿Cómo así? Yo sí soy capaz. A ver, ¿cuánto pongo?", "Puede ser. Te quiero y por eso te digo: cuida tu plata. Hablemos un día de otra cosa.", "Quiso mover tu ego. No encontró el cable."]
  ] },
  { id: "pareja", n: "La pelea de siempre", icon: "ng_pendulum_effect", d: "Llegas a las ocho. La cocina está desordenada y tu pareja está en el sofá.", L: [
    ["Sientes el calor en el pecho. Todavía nadie ha dicho nada.", "«¡Claro, la sirvienta que llegue a limpiar!»", "Suelto el aire en la puerta. Estoy con hambre y rabia. Primero como algo.", "La mitad de esta pelea era hambre."],
    ["Tu pareja: «¿Qué te pasa? Vienes con una cara…».", "Nada.", "Vengo con cansancio, y ver la cocina así me dio rabia. Dame diez minutos y hablamos.", "«Nada» es la línea más repetida de la historia. Dijiste la verdad, sin atacar."],
    ["«Yo también trabajé todo el día. Tú siempre reclamas.»", "¿Siempre? ¿Y tú, que nunca haces nada?", "Esta semana sí he reclamado bastante. ¿Cómo fue tu día?", "Salieron del «siempre» y el «nunca». Ahora hay dos personas."],
    ["«Horrible. Me gritaron en el trabajo.»", "Bueno, pero la cocina no se limpia sola.", "Qué duro. Comamos algo y después la hacemos en diez minutos entre los dos. ¿Y mañana nos repartimos los días?", "Primero la persona, después el plato. Y quedó un acuerdo."]
  ] },
  { id: "venta", n: "Tu primera venta", icon: "pe_needs_map", d: "Ofreces arreglos de ropa. Una vecina se queja de un pantalón que le queda largo.", L: [
    ["«Siempre me pasa: compro y me queda largo.»", "Ajá, qué cosa, ¿no?", "¿Y qué haces con ellos? ¿Se quedan guardados?", "Donde el NPC oye una queja, tú oíste una necesidad."],
    ["«Pues sí, tengo como cuatro en el armario.»", "Si quiere, algún día yo le podría colaborar, no sé…", "Yo arreglo ropa. Te dejo los cuatro listos el sábado.", "Dijiste qué haces y para cuándo. Nada de «no sé»."],
    ["«¿Y cuánto me cobras?»", "Lo que usted quiera darme, vecina.", "Doce mil cada uno. (Y silencio.)", "El silencio incomoda. Ahí trabaja el precio."],
    ["«Mmm, ¿no es mucho?»", "Bueno, déjemelos a cinco mil.", "Son cuatro pantalones que vuelves a usar. Si prefieres, empiezo con uno y me dices qué tal.", "Ajustaste el tamaño, no tu valor."]
  ] },
  { id: "grupo", n: "El coro", icon: "cl_obedience", d: "En el grupo de amigos se burlan de alguien que no está.", L: [
    ["Todos se ríen. Alguien te mira esperando tu chiste.", "(Te ríes, aunque no te da risa.)", "(No te ríes. Tomas agua.)", "No aplaudir ya es romper el coro."],
    ["«¿Qué, te volviste aburrido?»", "No, no, es que no estaba escuchando. ¡Qué risa!", "Es que me cae bien, y no está para defenderse.", "Una frase corta, sin sermón."],
    ["Silencio incómodo. Una persona baja la mirada.", "Era en chiste, sigan, sigan.", "¿Tú también lo ves así, cierto?", "Buscaste a tu primer aliado. Casi siempre hay uno."],
    ["«Bueno, ya, cambiemos de tema.»", "Perdón por dañar el rato.", "Dale. ¿Quién me cuenta cómo le fue con la mudanza?", "No pediste perdón por ser decente, y ayudaste a que el grupo siguiera."]
  ] },
  { id: "no", n: "Después de un «no»", icon: "rp_exposure", d: "Te presentaste a algo que querías mucho. Llega el correo: «en esta ocasión no».", L: [
    ["Lees la primera línea y se te cae el estómago.", "Cierro todo. Sabía que no era para mí.", "Duele. Me doy un rato. Hoy no saco conclusiones sobre mi vida.", "Separaste el golpe de la historia."],
    ["La voz: «Te lo dije».", "Tienes razón, para qué me meto.", "Me dijiste que podía pasar, y pasó. También pasó que me atreví.", "Contaste los dos hechos, no solo el que duele."],
    ["Al día siguiente. Puedes contestar el correo o no.", "No contesto, qué pena.", "Gracias por la respuesta. ¿Qué me habría ayudado a quedar? Con una línea me sirve.", "Un «no» con una razón vale más que diez «ya veremos»."],
    ["Responden: «Te faltó mostrar ejemplos. Hay otra convocatoria en marzo».", "Bueno, en marzo miro si me animo.", "Guardo partida: me faltaron ejemplos. Hoy escojo tres y pongo marzo en el calendario.", "Volviste al juego con un mapa mejor."]
  ] }
];

/* ---------- Desafíos: uno por día; st = lo que se hace cada día ---------- */

const MX_RETOS = [
  { id: "ceroqueja", lv: 1, n: "Cero quejas hasta la cena", icon: "mute", d: "Oír cuántas veces describes la celda.", st: ["Cada queja que se te escape, conviértela en el acto en un pedido o en una acción. Cuenta cuántas fueron."], win: "¿Cuál se repitió más?" },
  { id: "diezsi", lv: 1, n: "Diez síes pequeños", icon: "dice", d: "Entrenar la apertura en un solo día.", st: ["Di que sí a diez cosas pequeñas, seguras y baratas: probar un sabor, entrar a una tienda, contestar una pregunta."], win: "¿Cuál te llevó a un lugar inesperado?" },
  { id: "manocontraria", lv: 1, n: "La mano contraria", icon: "rp_autopilot", d: "Sentir el piloto automático con el cuerpo.", st: ["Haz cinco cosas con la mano que no usas: cepillarte, abrir, servir, escribir tu nombre, comer."], win: "¿En cuál te desesperaste?" },
  { id: "tresnombres", lv: 1, n: "Tres nombres nuevos", icon: "globe", d: "Los demás también son jugadores.", st: ["Aprende el nombre de tres personas que ves siempre y nunca has saludado por su nombre. Úsalo al despedirte."], win: "¿Qué cambió en su cara?" },
  { id: "unahora", lv: 1, n: "De la nada en una hora", icon: "im_construct_hold", d: "Pasar algo de la cabeza a la mesa.", st: ["Pon el reloj en sesenta minutos y haz algo que no existía: un dibujo, un estante, una receta, una carta. Muéstralo."], win: "¿Qué hiciste y a quién se lo mostraste?" },
  { id: "calladouna", lv: 1, n: "Escuchar sin arreglar", icon: "se_hearing", d: "Quitarle el micrófono al ego.", st: ["En una conversación, no des consejos ni cuentes tu caso. Solo pregunta y repite con tus palabras lo que oíste."], win: "¿Qué te contaron que no te habían contado?" },
  { id: "ruta", lv: 1, n: "Ruta nueva", icon: "map", d: "Abrir tres cuadras del mapa.", st: ["Ve a un sitio de siempre por un camino que no conoces. Entra a un lugar donde nunca has entrado."], win: "¿Qué había ahí que no sabías?" },
  { id: "sinpantalla", lv: 1, n: "La primera hora es tuya", icon: "stopwatch", d: "Quitarle la mañana al algoritmo.", st: ["Mañana no mires el celular en la primera hora, salvo una urgencia. Deja lista desde hoy otra cosa para hacer."], win: "¿Qué hiciste con esa hora?" },

  { id: "tresnos", lv: 2, n: "Colecciona tres noes", icon: "rp_exposure", d: "Descubrir que un «no» no mata y que muchos dicen que sí.", st: ["Pide algo pequeño donde probablemente te digan que no: un descuento, una mesa distinta, una prueba.", "Pide algo que de verdad te serviría, aunque te dé pena.", "Pídele algo a alguien que crees fuera de tu alcance. Corto, amable y con salida fácil."], win: "De los tres, ¿cuántos fueron sí?" },
  { id: "detective", lv: 2, n: "Detective de acuerdos", icon: "im_layers", d: "Ver el código social a plena luz.", st: ["Anota cinco reglas que nadie escribió y todos cumplen: dónde mirar en el ascensor, quién paga, quién habla primero.", "Escoge una que no cuida a nadie y rómpela con una sonrisa.", "Escoge una que sí cuida a la gente y cúmplela mejor que nadie."], win: "¿Cuál pared era de pintura?" },
  { id: "vozentrenador", lv: 2, n: "Tres días con entrenador", icon: "rp_ae_responses", d: "Cambiar el tono de la voz sin callarla.", st: ["Atrapa cinco frases duras y escríbelas tal cual.", "Contesta las cinco como lo haría quien te quiere y te exige.", "Graba en audio la mejor y óyela antes de algo difícil."], win: "¿Cuál frase se quedó contigo?" },
  { id: "preciofirme", lv: 2, n: "Tu número, sin temblar", icon: "rp_values", d: "Decir lo que vale tu trabajo hasta que salga natural.", st: ["Calcula tu número con datos: tiempo, materiales, qué cobra la gente parecida. Dilo diez veces en voz alta.", "Díselo a alguien de confianza que te ponga peros. Contesta sin bajar el precio de una vez.", "Díselo a una persona que de verdad podría pagarlo. Y haz silencio."], win: "¿Qué pasó en el silencio?" },
  { id: "personajes3", lv: 2, n: "Tres pieles", icon: "rp_ae_powers", d: "Aprender que tu forma de ser es más ancha de lo que crees.", st: ["Pasa quince minutos con la calma de la persona más tranquila que conoces.", "Haz un trámite con la firmeza de la persona más decidida que conoces.", "Juega o conversa con la curiosidad de un niño de seis años."], win: "¿Cuál de las tres quieres quedarte?" },
  { id: "predicciones", lv: 2, n: "Apuesta contra tu mente", icon: "l_think_ahead", d: "Ponerle números al pesimismo.", st: ["Escribe cinco predicciones que te frenan, con porcentaje.", "Prueba dos. Anota qué pasó, sin adornos.", "Prueba otra y calcula: ¿cuántas veces acertó tu mente?"], win: "¿Cuánto acertó?" },
  { id: "suerte3", lv: 2, n: "Fabrica una casualidad", icon: "sparkles", d: "Darle más superficie a la suerte.", st: ["Cuéntales a tres personas, en una línea, en qué andas y qué buscas.", "Ve a un lugar donde no conoces a nadie y haz dos preguntas.", "Presenta a dos personas que se servirían una a otra."], win: "¿Qué apareció que no estabas buscando?" },
  { id: "deseo3", lv: 2, n: "Del deseo a la primera pieza", icon: "target", d: "Recorrer la cadena completa en tres días.", st: ["Escribe un deseo que se pueda filmar y haz el choque: lo mejor y lo que te frena.", "Averigua un dato real: precio, requisito o persona. Nada de suposiciones.", "Haz una pieza que se pueda tocar y muéstrasela a alguien."], win: "¿Qué existe hoy que no existía hace tres días?" },

  { id: "sietevotos", lv: 3, n: "Siete votos por la misma persona", icon: "trophy", d: "Construir una identidad con pruebas, no con frases.", st: ["Escribe «soy alguien que…» y haz el primer acto de dos minutos.", "Repite el acto a la misma hora, después de la misma señal.", "Repítelo en un día difícil, aunque sea a la mitad.", "Cuéntale a alguien qué estás haciendo.", "Súbele un punto: un poco mejor, no más largo.", "Quita un estorbo del camino para que sea más fácil.", "Lee tus siete pruebas y escribe la frase otra vez. ¿Te la crees más?"], win: "¿Cuánto te la crees hoy, de cero a diez?" },
  { id: "agentes7", lv: 3, n: "Siete días contra los agentes", icon: "cl_manipulation_tactics", d: "Recuperar la atención, uno por uno.", st: ["La prisa: si algo dice «urgente» y no lo es, espera una hora antes de contestar.", "La comparación: ni una mirada a vidas ajenas en redes.", "El susto: una sola revisión de noticias, de diez minutos.", "La comodidad: haz primero lo incómodo de cinco minutos, tres veces.", "El ruido: una hora de silencio despierto.", "Tu agente principal: repite el día que más te costó.", "Escribe la regla que se queda contigo."], win: "¿Cuál agente mandaba más?" },
  { id: "manifiesta7", lv: 3, n: "Manifestar con las manos", icon: "sparkles", d: "Una semana entera con un solo deseo.", st: ["Escribe la orden en menos de quince palabras, con fecha.", "Vive dos minutos, con los cinco sentidos, el paso de mañana.", "Haz el choque y escribe tu «si… entonces…».", "Pide una mano concreta.", "Haz la versión fea y muéstrala.", "Abre el marcador y anota tu primer número.", "Mira la semana: ¿sigues, giras o sueltas? Escribe la orden de la próxima."], win: "¿Qué se movió en el mundo, no solo en tu cabeza?" },
  { id: "guion7", lv: 3, n: "Reescribe tu guion", icon: "rp_hero_story", d: "Encontrar una regla heredada y decidir si se queda.", st: ["Escribe cinco frases que se repetían en tu casa sobre dinero, amor, trabajo o tu forma de ser.", "Escoge la que más te mueve. ¿Quién la decía y qué le había pasado?", "Busca tres pruebas a favor y tres en contra.", "Pregúntale a alguien mayor qué piensa hoy de esa frase.", "Escribe tu versión.", "Actúa un día como si la tuya fuera la regla.", "Decide: se queda, se cambia o se devuelve con gratitud."], win: "¿Cuál es tu nueva línea?" },
  { id: "jugador7", lv: 3, n: "Una semana sin piloto", icon: "cal_game", d: "Una elección consciente más cada día.", st: ["Una decisión a propósito. Dila en voz alta.", "Dos decisiones, una de ellas con otra persona.", "Tres, y una que te dé un poquito de pena.", "Cuatro. Rompe una costumbre que nadie te pidió.", "Cinco. Dile a alguien algo cierto que callabas, con cariño.", "Seis. Haz algo por primera vez.", "Siete. Y escribe tu misión principal para los próximos noventa días."], win: "¿Cuál es tu misión?" },
  { id: "circulo7", lv: 3, n: "Invierte un círculo con alguien", icon: "rp_belief_cycle", d: "Ver cuánto cambia el otro cuando cambias tú.", st: ["Escoge a alguien con quien hay tensión, pero que no te hace daño. Escribe qué esperas de esa persona.", "Busca una cualidad cierta suya. Solo obsérvala.", "Dísela, sin pedir nada a cambio.", "Cambia una línea del diálogo de siempre.", "Pídele ayuda o consejo en algo que sepa hacer.", "Reconoce una parte tuya en el problema.", "Compara lo que esperabas el primer día con lo que pasó."], win: "¿Qué cambió y qué no?", lim: "No lo uses con quien te maltrata. Ahí la jugada es alejarte y pedir ayuda." }
];

const MX_LINK = { v1: "aliada", v2: "codigo", v3: "linea", v4: "sientonces", v5: "pedir", v6: "aliada", i1: "valor", i2: "filmar", i3: "sientonces", i4: "aliada", i5: "codigo", i6: "prisa", m1: "camara", m2: "camara", m3: "sientonces", m4: "codigo", m5: "codigo", m6: "camara", m7: "capas", m8: "pedir", m9: "capas", m10: "prisa", m11: "camara", m12: "camara", m13: "genero", m14: "linea", m15: "linea", m16: "pedir", n1: "filmar", n2: "filmar", n3: "sientonces", n4: "sientonces", n5: "filmar", n6: "valor", n7: "filmar", n8: "pedir", n9: "codigo" };
/* Conversación que acompaña a algunas lecciones y códigos. */
const MX_LINK_ESC = { v1: "noche", v2: "noche", v3: "pareja", i1: "aumento", i6: "grupo", m4: "pareja", m5: "sueno", m10: "milagro", m12: "pareja", n1: "milagro", n6: "no", n8: "venta", n9: "no", m8: "venta", NOCLIP: "aumento", DINERO: "venta", PRIMERALIADO: "grupo", CAMARALENTA: "pareja", DIALOGONUEVO: "sueno", PUNTOGUARDADO: "no", TERCERAPERSONA: "noche" };
const TR_LINK = { VERCODIGO: "camara", TERCERAPERSONA: "aliada", CAMBIOGENERO: "genero", ZOOMFUERA: "genero", ADRENALINA: "codigo", CAMARALENTA: "linea", NOCLIP: "pared", GLITCH: "pared", DIALOGONUEVO: "linea", PROFECIA: "linea", PRIMERALIADO: "linea", RECHAZARMISION: "prisa", MAPAPRO: "pedir", SUERTEDOBLE: "pedir", COMANDODEVOZ: "pedir", DINERO: "valor", CANDADO: "sientonces", EDITARMAPA: "sientonces", REBOBINA: "sientonces", SPAWN: "filmar" };
