/* ---------- Transmutar el miedo: más ejemplos y desafíos ----------
   MD_EJ: dos historias por miedo [dónde, qué pasó]. MD_DES: tres desafíos por miedo [fácil, medio, difícil], siempre pequeños y que se puedan parar.
   MD_LINK: qué ejercicio del taller (tal:) o conversación (esc:) lo practica. También completa MT_EJ con un segundo ejemplo de cada técnica.
   Los desafíos son exposición por grados: nada ilegal, peligroso ni que moleste. Con pánico, trauma o violencia, primero un profesional. */

const MD_EJ = {
  rechazo: [["En el café", "Iba hace meses y nunca saludaba a la chica de los libros. Un martes preguntó: «¿está bueno ese?». Hablaron cinco minutos. No fue su novia. Fue la primera persona que conoció en la ciudad."], ["El favor", "Necesitaba quién le recibiera un paquete. Tres vecinos. El primero no pudo, la segunda no contestó, el tercero dijo «claro». El «no» duró dos segundos."]],
  fracaso: [["La pastelería", "Llevaba un año «perfeccionando» el menú. Vendió seis postres feos a sus compañeros. Cuatro repitieron. El quinto le dijo qué sobraba. Aprendió más ese viernes que en todo el año."], ["El examen de manejo", "Lo perdió dos veces. La tercera vez anotó en qué falló: parquear y la prisa. Practicó solo eso. Pasó. Nadie le pregunta cuántas veces fueron."]],
  agradar: [["El grupo de la familia", "Siempre organizaba ella. Este año escribió: «yo llevo la ensalada; ¿quién se anima con el resto?». Hubo un silencio largo. Después apareció el resto."], ["El corte de pelo", "Le preguntaron si le gustaba. Iba a decir «sí, perfecto». Dijo: «¿me lo dejas más corto de este lado?». Nadie se ofendió. Salió contento."]],
  sexual: [["La segunda vez", "Estaba tan pendiente de «funcionar» que no sentía nada. Se lo dijo a ella. Pusieron música, se quedaron en los besos. Sin examen, el cuerpo apareció a su ritmo."], ["Veinte años juntos", "Creían que se les había acabado. Pactaron un martes sin meta: aceite y espalda. Se durmieron a la mitad, riéndose. El otro martes no se durmieron."]],
  anticipar: [["El avión del hijo", "No contestaba. Ella ya lo había enterrado tres veces. Se puso una hora: «si a las diez no hay noticia, llamo a la aerolínea». A las nueve y veinte: «ma, sin batería»."], ["El correo del jefe", "«Hablemos mañana». Toda la noche imaginó el despido. Era para pedirle que capacitara al nuevo. Guardó ese correo para la próxima noche mala."]],
  metas: [["Los treinta", "Hizo la cuenta de lo que «ya debería tener». Su hermana le preguntó: «¿según quién?». No supo contestar. Esa noche escribió tres cosas que sí quería. Ninguna era la casa."], ["La maratón", "Se lesionó a un mes. El plan grande se cayó. Se quedó con el piso: caminar treinta minutos. En marzo volvió a correr. Los que se rindieron en enero, no."]],
  juicio: [["El baile", "Se quedó sentado en tres fiestas por miedo a verse ridículo. En la cuarta bailó mal. Una señora le dijo: «por fin alguien que se divierte»."], ["La camisa amarilla", "Se la puso temblando. En todo el día una sola persona la comentó: «qué buen color». A los demás les preocupaba su propia camisa."]],
  publico: [["El brindis", "Le pidieron unas palabras en el matrimonio. Olvidó el papel. Contó una sola anécdota de cuando compartían cuarto. Cuarenta segundos. Lloró hasta el mesero."], ["La reunión por video", "Se comprometió a una pregunta por semana. En la primera le tembló la voz. En la quinta, alguien dijo: «buena pregunta». Ahí siguió."]],
  abandono: [["El mensaje corto", "Ella contestó «ok». Él alcanzó a escribir cuatro párrafos. Los guardó en notas y salió a caminar. Estaba en una cita médica. Los párrafos siguen en notas."], ["El sábado a solas", "Fue al cine por su cuenta por primera vez. Los primeros diez minutos creyó que todos lo miraban. Después empezó la película."]],
  confiar: [["La nueva socia", "La habían robado antes. En vez de «confío» o «desconfío», hizo una escalera: primero un pedido, luego un mes, luego la cuenta, con dos firmas. Hoy van en el tercer año."], ["La cita", "Ella preguntó por su divorcio. Él contestó: «me cuesta hablar de eso, te cuento un pedacito». El pedacito bastó. Ella contó el suyo."]],
  suficiente: [["El primer día de jefe", "Pensó: «se van a dar cuenta». En la reunión dijo: «todavía no conozco este proceso, enséñenme». El equipo respiró. El jefe anterior nunca preguntaba."], ["El elogio", "«Qué buen trabajo». Siempre decía «no fue nada». Esta vez dijo «gracias» y apretó los labios. Le quedó sonando todo el día. Bonito."]],
  exito: [["El ascenso", "Lo llamaron a decirle que sí, y empezó a llegar tarde. Su hermana le preguntó: «¿a quién sientes que dejas atrás?». A su papá, que nunca ascendió. Lo llamó. El papá lloró de orgullo."], ["El libro casi listo", "Le faltaba un capítulo hace dos años. Pensó qué pasaría si le iba bien: entrevistas, críticas. Puso una regla: «contesto mensajes los viernes». Escribió el capítulo."]],
  cambio: [["El barrio nuevo", "Extrañaba todo. El primer mes hizo una cosa igual que siempre, el café de las siete, y una nueva por semana. Al tercero, el panadero ya sabía su nombre."], ["El programa de la oficina", "Cambió el sistema y quiso renunciar. Le pidió a la practicante media hora diaria. En dos semanas les explicaba él a los demás."]],
  decidir: [["Dos trabajos", "Hizo cuatro listas de pros y contras. Una amiga lanzó una moneda. Mientras estaba en el aire, supo cuál quería. Ni miró cómo cayó."], ["La pintura de la sala", "Tres meses con muestras pegadas. Puso una regla: «viernes, seis de la tarde». Escogió el verde. A veces lo mira y piensa que el azul también servía. Y ya."]],
  conflicto: [["Los platos", "Llevaba un mes lavándolos con rabia. Dijo el martes: «me estoy molestando con los platos, ¿los repartimos?». Su compañero: «ah, dale». Un mes de rabia, ocho palabras."], ["La cuñada", "Comentaba su peso en cada almuerzo. «Cuando hablas de mi cuerpo, dejo de disfrutar. Hablemos de otra cosa.» Hubo un silencio feo de diez segundos. No volvió a pasar."]],
  dinero: [["El cajón de los recibos", "Los metía sin abrir. Puso un café, un cronómetro y los abrió todos. Debía la mitad de lo que imaginaba. Esa noche durmió seis horas seguidas."], ["La cena", "Todos querían el restaurante caro. Dijo: «este mes no me alcanza, ¿hacemos algo en mi casa?». Dos amigos contestaron: «gracias, a mí tampoco»."]],
  muerte: [["El lunar", "Llevaba semanas mirándolo en internet. Sacó la cita en cinco minutos. Esperó ocho días. Era un lunar. Lo que más le había dolido eran las semanas."], ["El abuelo", "Le preguntó si le daba miedo morirse. El abuelo se quedó pensando. «Me da más miedo que se enfríe el café». Se rieron. Después hablaron en serio, por fin."]],
  ansiedad: [["El domingo por la tarde", "Sin motivo claro, el pecho apretado. Antes revisaba el correo del trabajo para «adelantar», y la noche era peor. Esta vez: cinco minutos de suspiros, una caminata y una sola tarea anotada para el lunes. La tensión no se fue del todo. Ya no mandó en la noche."], ["Los cuatro tintos", "Cuatro tintos antes de las once y, toda la tarde, la sensación de que algo iba mal. Bajó a dos, el último antes del mediodía. A la semana, la «ansiedad sin razón» de las tardes era la mitad."]],
  miedo: [["El ascensor", "Subió un piso con su hermano. Le palpitó el corazón y no se bajó: contó las luces. A la semana, dos pisos. El corazón todavía corre a veces. Él ya no."], ["El supermercado", "Siempre dejaba el carrito lleno y salía corriendo. Un jueves se quedó al lado de las verduras, sintiendo la ola, cuatro minutos. Bajó. Compró tomates."]]
};

const MD_DES = {
  rechazo: ["Saluda por su nombre a tres personas que ves siempre.", "Invita a alguien a un café con día y hora. Que diga que sí o que no es cosa suya.", "Junta tres «no» en una semana pidiendo cosas pequeñas y razonables. El premio es por pedir."],
  fracaso: ["Haz algo mal a propósito y sin consecuencias: un dibujo feo, un arroz nuevo.", "Muestra un trabajo sin terminar y pregunta: «¿qué le cambiarías?».", "Ponle fecha pública a una entrega y cúmplela como esté."],
  agradar: ["Di «déjame pensarlo» a la próxima petición, aunque la respuesta sea sí.", "Di un no sin excusa larga: «no puedo, gracias por pensar en mí».", "Dile a alguien cercano algo que te molesta hace tiempo, en una frase y con calma."],
  sexual: ["Suelta el aire tres veces antes de un momento íntimo y nota cinco cosas que sientes en la piel.", "Dile a tu pareja una frase verdadera: «me pongo nervioso» o «quiero ir sin prisa».", "Propón un encuentro de media hora sin meta. Si los dos quieren, y parando cuando cualquiera quiera."],
  anticipar: ["Escribe tu «¿y si…?» de hoy y míralo mañana a la misma hora.", "Pasa una tarde sin comprobar algo que siempre compruebas. Que no sea nada de seguridad real.", "Durante siete días, anota lo que temías y lo que pasó. El séptimo, cuenta cuántas acertaste."],
  metas: ["Escribe tres cosas que ya lograste y que tu yo de hace cinco años quería.", "Siete días sin ver la cuenta que más te compara.", "Cambia una meta de resultado por una de acción, y cúmplela dos semanas."],
  juicio: ["Ponte algo que te gusta y no usabas por el qué dirán.", "Da una opinión distinta con respeto en una charla tranquila.", "Haz solo algo que te dé pena y no moleste: bailar, comer en un restaurante, cantar en un karaoke."],
  publico: ["Graba un minuto explicando algo que sabes. Míralo una sola vez.", "Haz una pregunta en una reunión o en una clase.", "Da una charla corta, un brindis o una lectura ante cinco personas o más."],
  abandono: ["Espera veinte minutos antes de mandar un mensaje con angustia.", "Haz algo que te guste por tu cuenta: cine, almuerzo, un paseo.", "Dile a alguien lo que necesitas sin reclamar: «me ayuda que me avises si vas a tardar»."],
  confiar: ["Cuenta algo verdadero y pequeño a alguien que se lo merece.", "Pide ayuda con algo que siempre haces tú.", "Sube un escalón con una persona que lleva tiempo cumpliendo: dale una responsabilidad o cuéntale algo más."],
  suficiente: ["Contesta «gracias» a un elogio y no expliques nada.", "Di «no sé, lo averiguo» delante de otros.", "Ofrécete para algo en lo que eres bueno al setenta por ciento. No esperes al cien."],
  exito: ["Cuéntale una buena noticia a alguien que se alegre de verdad.", "Termina hoy algo que dejaste casi listo.", "Cobra, muestra o publica algo tuyo que está bien y tenías guardado."],
  cambio: ["Haz una cosa de otro modo: otra ruta, otra silla, otro almuerzo.", "Prueba en pequeño el cambio que temes: una clase, una visita, un día.", "Da el primer paso que se note: pide la cita, avisa, inscríbete. Uno que se pueda deshacer."],
  decidir: ["Decide en un minuto tres cosas pequeñas.", "Ponle fecha y hora a una decisión mediana, y decide con lo que tengas.", "Toma una decisión que llevas meses aplazando y no la reabras durante dos semanas."],
  conflicto: ["Di una molestia pequeña el mismo día, en una frase.", "Pide una conversación con hora: «¿hablamos el sábado a las diez?».", "Ten la conversación que has evitado. Una sola cosa, sin sacar el pasado. Si te sientes en peligro, no la tengas: busca ayuda."],
  dinero: ["Abre tu cuenta y mira el número sin apagar la pantalla.", "Di en voz alta: «este mes no me alcanza para eso».", "Arma tu hoja con lo que entra, lo que sale y lo que debes, y habla con quien tengas que hablar."],
  muerte: ["Pide el chequeo que estás aplazando.", "Dile a alguien cuánto lo quieres, sin motivo.", "Habla con los tuyos de lo que querrías si un día te enfermas. Media hora, con algo rico en la mesa."],
  ansiedad: ["Mide tu ansiedad del cero al diez a las nueve, a las tres y a las nueve de la noche, durante tres días. Solo mide.", "Cinco minutos de suspiro cíclico al día durante una semana, en calma, no solo en los malos momentos.", "Escoge algo que evitas por nervios y haz el primer escalón esta semana, sin muletas."],
  miedo: ["Haz el suspiro dos veces al día, en calma, durante una semana.", "Cuéntale a alguien qué te pasa cuando te asustas y cómo puede acompañarte.", "Vuelve por un minuto a un lugar seguro que evitas, con alguien. Solo si un médico ya descartó otra cosa, y mejor con un psicólogo."]
};

const MD_LINK = {
  rechazo: ["esc:no", "tal:pedir"], fracaso: ["tal:aliada", "tal:excepcion"], agradar: ["tal:sinrabia", "tal:linea"], anticipar: ["tal:camara", "esc:noche"], metas: ["tal:filmar", "tal:brujula"],
  juicio: ["esc:grupo", "tal:linea"], publico: ["tal:sientonces", "esc:capitana"], abandono: ["tal:camara", "tal:pedir"], confiar: ["tal:sinrabia", "esc:volver"], suficiente: ["esc:noche", "tal:valor"],
  exito: ["tal:excepcion", "esc:sueno"], cambio: ["tal:brujula", "tal:genero"], decidir: ["tal:brujula", "tal:prisa"], conflicto: ["esc:pareja", "tal:sinrabia"], dinero: ["tal:pedir", "tal:capas"],
  muerte: ["esc:silla", "tal:acompanar"], miedo: ["tal:camara", "tal:sientonces"], ansiedad: ["tal:camara", "tal:prisa", "esc:noche"]
};

Object.assign(MT_EJ, {
  dividida: "Mañana tienes que decirle a tu socio que el proyecto va atrasado. A las once de la noche sigues ensayando la pelea. Flotas cinco minutos; en la pantalla, a un lado la cara de tu socio y al otro «llevar las cifras y una fecha nueva». Te duermes con un plan, no con un pleito.",
  despacio: "Querías tener el emprendimiento facturando en seis meses y cada mes flojo era una crisis. Le pones doce meses a la misma meta. Sigues vendiendo igual, pero dejas de revisar las ventas cada hora.",
  suspiro: "El niño no para de llorar y ya casi gritas. Te volteas hacia la ventana, dos respiraciones largas. Vuelves con la misma paciencia de las ocho de la mañana.",
  volante: "En el carro, con un camión atrás pitando. Tu volante es ir a tu velocidad y mirar adelante. Que pite.",
  ola: "Quieres comprar esa chaqueta ya. Pones tres minutos. La ola sube, se queda, baja. La chaqueta sigue en la tienda. La plata, en tu bolsillo.",
  energia: "Antes de salir a la cancha, le dice al corazón: «ya sé, estamos listos». No se calma. Corre mejor.",
  termometro: "Va en ocho de diez. Hoy no es día de renunciar ni de hablar del divorcio. Es día de sopa y cama.",
  nombrar: "Decía «estoy estresada». Buscó mejor: «tengo vergüenza de pedir más plazo». Pidió el plazo.",
  despegar: "«Noto que mi mente dice que todos me miran». La mente sigue hablando. Tú pides el café.",
  casos: "El examen médico. Peor: hay que tratarlo, y hay con qué. Mejor: no es nada. Probable: repetir la prueba en seis meses.",
  juicio: "Acusado: «si me equivoco, me echan». Pruebas a favor: ninguna. En contra: doce errores en tres años, y ahí sigue.",
  cita: "La cita con el miedo es a las seis y cuarto. A las once de la mañana llega una preocupación. «Apúntese, que hay turno.»",
  control: "No es mío: si llueve en el paseo. Mío: llevar una carpa y avisar dónde nos encontramos.",
  voz: "Le puso al crítico la voz de un comentarista de fútbol: «¡y vuelve a olvidar las llaves, señores!». Se rio en el pasillo.",
  tercera: "«¿Qué le pasa a Camila? Tiene hambre y lleva cinco horas sin parar.» Camila se levantó y comió. Era eso.",
  pelicula: "La caída en el escenario, en blanco y negro, con música de circo y al revés: se levanta, la gente se sienta, él entra. Ya no le aprieta el estómago.",
  ahoraque: "Perdió el vuelo. Diez minutos de rabia con toda el alma. Después: «esto pasó. ¿Y ahora qué?». Mostrador, hotel, llamada.",
  guardian: "El miedo a que le roben le gritaba «no salgas». Le dio otro trabajo: «avísame por qué calle voy y guarda el teléfono». Ahora sale.",
  origen: "Le daba terror deber. Era de su mamá, que se escondía del cobrador. Ella paga a tiempo hace diez años. Devolvió ese miedo con una carta.",
  flecha: "«Que se den cuenta de que me puse rojo» → «que piensen que soy débil» → «que no me respeten» → «que me quede solo». El rojo era lo de menos.",
  valor: "Le da pánico el mar. Su hijo quiere aprender a nadar. Se metió hasta la cintura, agarrado de la baranda. Con miedo, y con el niño feliz.",
  sombra: "Nunca había dicho que le daba envidia su hermano. Se lo dijo a él. «Yo te envidio a ti», contestó. Hablaron hasta tarde.",
  amigo: "Se comió la dieta entera un domingo. A un amigo le diría: «fue un domingo». Se lo dijo y desayunó normal.",
  identidad: "«Soy alguien que llama». Prueba: ayer llamó a la mamá. Voto de hoy: llamar al cliente, en vez de escribirle.",
  traje: "Los zapatos de la entrevista son los mismos del día que se graduó. Se los amarra despacio. Entra el que se graduó.",
  ancla: "Aprieta el pulgar y el índice, y vuelve la mañana en que sacó adelante el parto de su sobrina en un taxi. Comparado con eso, la junta es fácil.",
  descubrir: "Fue a la entrevista con una pregunta propia: «¿quiero trabajar aquí?». A los veinte minutos sabía que no. Salió sin el puesto y sonriendo.",
  columnas: "Pasó: no la invitaron al paseo. Me dije: no me quieren. Otras: creyeron que trabajaba, se llenó el carro, fue de afán. Preguntó. Se había llenado el carro.",
  decirno: "«Gracias por pensar en mí para organizar la fiesta. Este año voy de invitada». Puntos suspensivos en el grupo. Y alguien más levantó la mano.",
  ayuno: "Hizo un pastel y no le tomó foto. Se lo comieron con la mano, en la cocina. Nadie más lo supo. Estaba buenísimo.",
  filtros: "«Escribes como niño chiquito». Dato: frases cortas. Ruido: la burla. Acción: ninguna. A sus lectores les gustan las frases cortas.",
  cristal: "La compañera entra dando portazos. «Ese portazo es de ella.» Sigue con su informe y a las once le lleva un café.",
  soltar: "Su hija se fue a estudiar lejos. En vez de llamar tres veces al día, quedaron en los domingos. Ahora la hija llama también los miércoles.",
  escalera: "Uno: mirar fotos de perros. Tres: cruzar por la acera donde hay uno amarrado. Cinco: sentarse a tres metros. Ocho: acariciar al del vecino. Le tomó dos meses.",
  dosis: "Sirvió la cena en platos que no combinan. Esperó el comentario. «¿Hay más salsa?», dijeron.",
  autopsia: "La relación terminó. Mío: no decir lo que me molestaba hasta explotar. Suyo: las mentiras. Lección: hablo en la semana, no en el año.",
  sientonces: "«Si abro la nevera sin hambre, entonces tomo agua y salgo al balcón». La decisión ya estaba tomada desde el lunes.",
  tresniveles: "Piso: caminar diez minutos. Meta: cinco kilómetros en junio. Cielo: la carrera de montaña. Un lunes con fiebre cumplió el piso: caminó hasta la farmacia.",
  proceso: "No controla que lo escojan para el papel. Controla ir a dos audiciones al mes. En marzo fue a tres. Marzo fue un buen mes, aunque nadie llamó.",
  esconde: "«Me escondo en ayudar a todos». Costo: nadie sabe que necesita ayuda. Hoy: pedir una cosa.",
  incierto: "Mandó la solicitud y no preguntó «¿ya?». Día uno, horrible. Día cuatro, se le olvidó. Día nueve, llamaron.",
  servir: "Le temblaban las manos para poner la inyección. Miró los ojos de la señora, que tenía más miedo. Las manos se acomodaron solas.",
  finito: "¿Y si este fuera el último verano con los niños pequeños? Cerró el computador a las cuatro. El informe salió igual.",
  espectador: "Se oyó pensar «¿le estará gustando?». Volvió a la mano: cuello, calor, pulso. Cuando se dio cuenta, ya no estaba pensando.",
  sinmeta: "Media hora, con ropa cómoda y una sola regla: hoy no hay final. Se les fue hora y cuarto.",
  decirlo: "«Me da pena mi barriga». «A mí me encanta, y a mí me da pena la mía». Apagaron una luz, no todas.",
  mitos: "Regla vieja: «tiene que pasar en los dos al mismo tiempo». Regla nueva: «por turnos también se disfruta, y a veces más».",
  soltarcuerpo: "Antes de dormir aprieta los pies, las piernas, la barriga. Suelta. Esa noche descubrió que dormía con los puños cerrados.",
  cuerpolisto: "Antes de llamar al banco camina como el sábado que ganó el torneo. Contesta con esa voz.",
  ordenes: "Te para un policía de tránsito. Por dentro: «quieto, respira, mira». Ves que solo pide los papeles. «Actúa»: los sacas despacio y contestas con calma.",
  tierra: "A las tres de la mañana no puedes dejar de pensar en el examen. Tocas la sábana, oyes la nevera, ves la luz del poste. Te vuelves a dormir antes de llegar a los olores.",
  anticipa: "Cada vez que vas de visita donde tus suegros se te cierra el pecho en la puerta. Esta vez, dos cuadras antes, pones tu canción y respiras largo en el carro. Llegas en cuatro, no en ocho.",
  evalua: "Tu pareja no contesta en tres horas. El miedo dice «tiene rabia conmigo». Otras opciones: está en una reunión, se quedó sin batería, está manejando. Esperas. Era la batería.",
  estudia: "Te da miedo hacer la declaración de renta. Ves un video oficial, haces la lista de papeles y la llenas al lado de alguien que ya la hizo. Al año siguiente la haces sin ayuda.",
  caja: "Antes de la cita médica, la cabeza no para con las cuentas del mes. Las guardas en la caja: un costal pesado. Cierras. Escuchas al médico completo y abres la caja en el bus de vuelta.",
  fundamental: "Siempre dices que sí a todo en el trabajo, nunca pides ayuda y te cuesta delegar. Debajo aparece el mismo miedo: que vean que no eres suficiente. Con nombre, ya lo puedes revisar.",
  pilar: "En el centro comercial alguien grita y la gente empieza a correr. Te pegas a una columna y miras tres segundos: es una pelea lejos de ti. Caminas a la salida sin empujar a nadie.",
  acompana: "Tu hermana le tiene miedo a manejar en carretera. Le cuentas que tú les tenías pánico a los camiones. Le propones ir un domingo temprano, con poco tráfico, y que maneje con tu compañía.",
  riesgo: "Te ofrecen un trabajo en otra ciudad. No ir: seguir cerca de tu familia, con el sueldo de siempre. Ir: más sueldo y nadie conocido. Pides un mes de prueba antes de mudarlo todo.",
  ensayo: "Te asusta pensionarte y vivir con menos. Pruebas tres meses con lo que sería tu pensión y ahorras la diferencia. Descubres qué gastos sí extrañas y cuáles no.",
  crisis: "Tu socio te escribe con rabia a las once de la noche. Quieres contestarle con todo. Miedo en nueve. Lo dejas para mañana, lo hablas con alguien de confianza y al otro día contestas en tres líneas.",
  quedarse: "En el gimnasio donde trabajas te pagan tarde por tercer mes y ya cerraron otra sede. Dejas de decir «ya va a mejorar»: actualizas tu hoja de vida y aplicas a dos trabajos esta semana."
});

/* Lo mismo para los once caminos de «Tu mente a tu favor». */
Object.assign(MD_EJ, {
  critico: [["Frente al espejo", "«Qué cara tan vieja». Lo oyó y se quedó quieta. Le contestó: «buenos días, Don Regaños; esta cara ha criado a tres». Se echó crema y salió."], ["El arquero", "Le metieron un gol tonto. La voz empezó. Él la cambió por una orden: «siguiente balón». La usa también en la oficina."]],
  ego: [["El mapa", "Llevaban media hora perdidos y él no quería preguntar. Su hija dijo: «papá, ¿quieres tener razón o quieres llegar?». Bajó la ventana y preguntó."], ["El asistente de veinte años", "Le corrigió una fórmula delante de todos. Sintió el calor en la cara. Respiró. «Tienes razón, enséñame». El muchacho hoy dirige su equipo."]],
  sabotaje: [["El curso de inglés", "Iba en la lección nueve y lo dejó. Siempre en la nueve. Descubrió que en la diez había que hablar con alguien. No era pereza. Era pena. Habló con su prima."], ["El lunes eterno", "«El lunes empiezo». Un miércoles, a las cuatro de la tarde, empezó. Sin hoja nueva, sin zapatos nuevos. Diez minutos."]],
  guardia: [["La puerta que se cierra", "Cada portazo lo hacía saltar. Puso los pies en el piso y miró cinco cosas azules. El cuerpo aprendió, portazo a portazo, que ya no vive en esa casa."], ["El domingo", "No sabía descansar: si se sentaba, algo le zumbaba por dentro. Empezó con cinco minutos en el balcón. Ahora va en media hora y un café frío."]],
  supervivencia: [["La nevera llena", "Compraba como si viniera una guerra. Botaba la mitad. Un día escribió en la puerta: «hay comida, y mañana también». Compró para tres días. No pasó nada."], ["El descuento", "Bajó su precio antes de que se lo pidieran. Tenía la cuenta en cero y lo olían. Juntó un mes de gastos. En la siguiente cita se quedó callado después del número."]],
  valia: [["El reencuentro", "Todos llegaron en carro. Él, en bus. Casi no entra. Adentro, tres personas le dieron las gracias por algo que hizo en el colegio. Nadie preguntó por el bus."], ["La mala racha", "Perdió el negocio y sintió que se había perdido él. Su hija le pidió que le enseñara a amarrarse los zapatos. Esa tarde entendió que seguía siendo el mismo."]],
  excelencia: [["La mesera", "Nadie le pidió aprenderse los nombres. Se los aprende. Una clienta le ofreció trabajo en un hotel. Ella ya trabajaba ahí, por dentro, hacía dos años."], ["El borrador doce", "No lo entregaba porque no estaba perfecto. Se preguntó qué era excelente para ese informe: claro, corto y a tiempo. Lo mandó. Se lo aprobaron en una hora."]],
  matrix: [["Las llaves", "Manejó veinte minutos y no recuerda el camino. Llegó a la casa vieja. La mente lo llevó a donde vivía antes. Se rio, y en el siguiente semáforo miró el cielo."], ["El teléfono en la mano", "Lo desbloqueó para ver la hora. Catorce minutos después no sabía la hora. Le puso una banda elástica: cada vez que la siente, se pregunta «¿a qué venía?»."]],
  deseo: [["El tablero de fotos", "Lo miró un año y no pasó nada. Le añadió debajo de cada foto una fecha y una llamada por hacer. En tres meses quitó dos fotos: ya las tenía."], ["El apartamento", "Pedía «un lugar mejor». Escribió: dos cuartos, con luz, cerca del metro, a tal precio. A la semana su compañera leyó la lista y dijo: «mi tía arrienda uno así»."]],
  cargas: [["La finca", "Pelearon por una finca que nadie usa. Seis años sin sentarse juntos. Ella llevó un pastel: «no vengo a hablar de la finca». Volvieron a ser hermanas antes de volver a ser socias."], ["El audio", "Guardaba el último mensaje de voz de su mamá y no podía oírlo. Escogió un domingo y a su hermano. Decía: «compra leche». Lloraron, se rieron y compraron leche."]],
  rumbo: [["El ingeniero y el pan", "Le preguntaban por qué dejó la obra. No la dejó. Hace pan los sábados para un hogar de ancianos. «Lo otro me paga; esto me sostiene.»"], ["El año sin respuesta", "Buscó su propósito en cuatro libros. En el quinto mes cuidó a su vecina operada. «Cuando tú vienes me duele menos», le dijo ella. Estudia enfermería."]]
});
Object.assign(MD_DES, {
  critico: ["Escribe tal cual una frase que te dijiste hoy. Solo eso.", "Di en voz alta el insulto con voz de dibujo animado y después la versión de entrenador.", "Un día entero contestándole con una pregunta que empiece por «cómo»."],
  ego: ["Di «no lo sabía, gracias».", "Pide consejo a alguien más joven o con menos cargo.", "En una discusión, di en qué tiene razón el otro antes de decir lo tuyo."],
  sabotaje: ["Haz ahora dos minutos de lo que estás aplazando.", "Encuentra en qué punto abandonas siempre y escribe qué viene justo después.", "Cumple catorce días una promesa ridículamente pequeña. Si fallas uno, no falles dos."],
  guardia: ["Pies en el piso y cinco cosas que ves. Tres veces hoy.", "Descansa diez minutos sin pantalla y sin sentir que debes algo.", "Durante una semana, antes de contestar algo tenso, suelta el aire largo. Cuenta cuántas veces te acordaste."],
  supervivencia: ["Escribe tres cosas que hoy sí alcanzan.", "Separa un ahorro pequeño el mismo día que te entre dinero.", "Aplaza veinticuatro horas una decisión que ibas a tomar con susto, y tómala después de dormir."],
  valia: ["Saluda igual al dueño y a quien limpia. Mirando a los ojos.", "Cuenta un logro tuyo que no tenga que ver con plata.", "Ve a un lugar que te achica, quédate media hora y haz una pregunta. No compres nada."],
  excelencia: ["Haz una tarea aburrida con todo el cuidado, una sola vez.", "Entrega algo a tiempo aunque no esté perfecto.", "Escoge tus tres mínimos y cúmplelos diez días, también en los malos."],
  matrix: ["Cambia de mano, de silla o de ruta y fíjate cuándo protesta la mente.", "Pon tres alarmas hoy: «¿quién está manejando?».", "Pasa una tarde sin teléfono y sin avisar que es un experimento. Anota a dónde se iba la mano."],
  deseo: ["Reescribe un deseo para que se pueda filmar.", "Cuéntale a una persona lo que quieres, con número y fecha.", "Haz la primera pieza en menos de cuarenta y ocho horas. Que cueste poco y que se note."],
  cargas: ["Escribe las tres líneas: qué pasó, qué me dolió, qué me faltó.", "Cuéntaselo a una persona de confianza en cinco minutos, sin pedirle consejo.", "Cierra una cuenta mediana: carta, límite y fecha. Si es algo grave, hazlo acompañado de un profesional."],
  rumbo: ["Escribe cinco palabras que no negocias.", "Pregúntales a tres personas: «¿cuándo me has visto más vivo?».", "Prueba una semana una idea de rumbo: dos horas, una persona, algo útil. Decide después."]
});
Object.assign(MD_LINK, {
  critico: ["tal:aliada", "esc:noche"], ego: ["esc:pareja", "tal:disculpa"], sabotaje: ["tal:sientonces", "rt:sietevotos"], guardia: ["tal:prisa", "gym"], supervivencia: ["tal:pedir", "esc:milagro"], valia: ["tal:valor", "esc:aumento"],
  excelencia: ["tal:sientonces", "rt:amable3"], matrix: ["tal:capas", "rt:jugador7"], deseo: ["tal:filmar", "rt:manifiesta7"], cargas: ["tal:disculpa", "esc:volver", "tal:sinrabia", "rt:soltar7"], rumbo: ["tal:brujula", "tool:valores", "tool:buzon", "rt:valores7"]
});

/* Ejemplos, práctica y desafíos dentro de la página de cada miedo o camino. Lo cumplido se guarda en progress.miedo.des. */
function mdPracHtml(f) {
  if (!MD_EJ[f.id]) return "";
  const D = miData().des?.[f.id] || {};
  return `<section><h3 class="mi-h">Así se ve en la vida</h3><div class="tl-ej">${MD_EJ[f.id].map(([a, b]) => `<article><h4>${esc(a)}</h4><p>${esc(b)}</p></article>`).join("")}</div></section>
      ${MD_LINK[f.id] ? `<section><h3 class="mi-h">Practícalo ahora</h3><div class="mi-two">${MD_LINK[f.id].map(mxGoRow).join("")}</div></section>` : ""}
      <section><h3 class="mi-h">Tres desafíos</h3><p class="mi-p">De menos a más. Sube solo cuando el anterior ya no te cueste tanto, y para cuando quieras.</p><div class="tl-des">${MD_DES[f.id].map((t, k) => `<button type="button" class="mi-tick${D[k] ? " on" : ""}" data-mddes="${k}" aria-pressed="${!!D[k]}"><i aria-hidden="true"></i><span><b>${TL_LV[k]}</b>${esc(t)}</span></button>`).join("")}</div></section>`;
}
function mdPracBind(ws, f) {
  ws.querySelectorAll("[data-mddes]").forEach(b => { b.onclick = () => {
    const d = miData(), A = d.des && typeof d.des === "object" ? d.des : (d.des = {}), r = A[f.id] || (A[f.id] = {}), k = b.dataset.mddes, on = !r[k];
    if (on) r[k] = today(); else delete r[k];
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
    sfx(on ? "success" : "click");
    persistProgress();
  }; });
}
