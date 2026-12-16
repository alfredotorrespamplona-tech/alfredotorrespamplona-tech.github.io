/* ---------- Modo jugador: trucos para malear la simulación ----------
   Marco de juego: dejar de vivir como NPC (en automático, con el guion de otros) y tomar el control de la partida.
   Cada código dobla una capa que de verdad se deja doblar: lo que ves, quién eres al actuar, el tiempo, el guion social, el azar,
   la materia y los sueños. Se ejecutan en el momento, paso a paso.
   c capa, code código, n nombre, get efecto, t duración, ev respaldo (N1 mucho, N2 bastante, N3 útil y poco estudiado),
   why por qué dobla, st comandos [orden, detalle, segundos], say frase de mando, up niveles 2 y 3, lim límite, src fuente. */

const TR_NAME = "Modo jugador", TR_ICON = "cal_game", TR_COLOR = "#4fd37a";

const TR_CATS = [
  { id: "pantalla", n: "Doblar la pantalla", d: "Cambia lo que ves, aunque nada se haya movido.", icon: "eye", color: "#3ddc97" },
  { id: "personaje", n: "Cambiar de personaje", d: "Quién está jugando cuando actúas.", icon: "rp_ae_powers", color: "#ff8fc2" },
  { id: "tiempo", n: "Doblar el tiempo", d: "Frenarlo, estirarlo, guardarlo.", icon: "nl_time_distortion", color: "#6ec8ff" },
  { id: "guion", n: "Romper el guion", d: "Reglas pintadas en la pared que parecen muros.", icon: "nl_pattern_interrupt", color: "#ffb03a" },
  { id: "azar", n: "Mover el azar", d: "No controlas el dado, pero sí cuántas veces lo lanzas.", icon: "dice", color: "#c9a5ff" },
  { id: "materia", n: "Doblar la materia", d: "De la cabeza a algo que se puede tocar.", icon: "im_construct_hold", color: "#ffd75e" },
  { id: "noche", n: "El simulador nocturno", d: "Ensayar y explorar dentro de tu propia cabeza.", icon: "im_lucid", color: "#8ea2ff" }
];

const TR_RULES = [
  ["Hay una capa dura y una capa blanda", "La gravedad, tu cuerpo y el paso de los años son duros: nadie los dobla pensando. Los precios, los permisos, los cargos, la fama, las costumbres y lo que sientes son blandos. Están hechos de atención y de acuerdos, y eso sí se dobla."],
  ["NPC es un modo, no una persona", "Todos entramos en automático varias veces al día, tú también. Quien tienes enfrente es otro jugador, con su propia partida. Nunca lo trates como un muñeco."],
  ["Ver el código no basta: hay que escribir", "El jugador se nota en lo que hace en los diez segundos siguientes."],
  ["Todo truco gasta algo", "Energía, un rato o un poco de vergüenza. Si no gasta nada, era fantasía."],
  ["Aquí hay una sola vida", "Nadie ha probado que esto sea una simulación. Lo jugamos como si lo fuera porque ayuda a probar cosas. Lo que haces es real y lo que le haces a otro, también."]
];

/* Rangos según cuántas veces has ejecutado un código. */
const TR_RANKS = [[0, "NPC", "Caminas por la ruta que te pusieron."], [1, "Despierto", "Ya viste que había un control."], [8, "Jugador", "Escoges varias veces al día."], [25, "Hacker", "Ves la regla antes de chocar con ella."], [60, "Arquitecto", "Ya no solo juegas: diseñas tu mapa."]];

const TRUCOS = [
  /* ---------- Pantalla ---------- */
  { c: "pantalla", code: "VERCODIGO", n: "Ver el código", get: "Por un minuto ves el mundo sin las etiquetas que le pone tu mente.", t: "2 min", ev: "N3",
    why: "Tu cerebro casi no mira: reconoce, pone el nombre y pasa a lo siguiente. Cuando le quitas los nombres, la escena vuelve a tener detalle y notas dónde terminaba lo real y empezaba tu historia.",
    st: [["Escoge un pedazo de tu alrededor", "Una mesa, una calle, una cara en la televisión.", 10], ["Míralo sin nombres", "Solo líneas, colores, sombras y brillos. Si aparece la palabra, déjala pasar.", 40], ["Ahora solo escucha", "Tonos, ritmos, cerca, lejos. Sin decir «carro» ni «voz».", 30], ["Devuélvele los nombres, uno a uno", "Fíjate en cuál llegó con opinión: «feo», «caro», «aburrido». Esa parte la pusiste tú.", 20]],
    say: "Esto es lo que hay. Lo demás lo estoy poniendo yo.", up: ["Hazlo con una persona que te cae mal: ¿qué ves y qué agregas?", "Hazlo en medio de una discusión, diez segundos, sin dejar de escuchar."],
    lim: "Es un juego de atención. Si sientes que el mundo se vuelve irreal y te asusta, para, toca algo frío y nombra cinco cosas que ves.", src: "Descripción sin juicio, de la práctica de atención plena; Husserl: describir antes de interpretar" },
  { c: "pantalla", code: "TERCERAPERSONA", n: "Cámara en tercera persona", get: "Sales de tu cabeza y ves tu jugada desde arriba.", t: "1 min", ev: "N2",
    why: "En primera persona todo se siente enorme. Cuando te ves desde fuera y te hablas por tu nombre, el problema queda a distancia y piensas mejor. Es el mismo problema, con otra cámara.",
    st: [["Sube la cámara", "Imagina que te ves desde el techo, como en un videojuego.", 15], ["Narra lo que pasa con tu nombre", "«Ana está en la cocina, con rabia, a punto de contestar».", 15], ["Pregunta por la jugada", "«¿Qué le conviene hacer a Ana ahora?».", 15], ["Baja la cámara y hazlo", "Solo el primer movimiento.", 10]],
    say: "¿Qué haría aquí quien está jugando con este personaje?", up: ["Narra en tercera persona un minuto antes de una reunión.", "Ponle la cámara a la otra persona: ¿cómo se ve la escena desde su lado?"],
    lim: "Es para decidir mejor, no para dejar de sentir. Después vuelve a tu cuerpo.", src: "Kross y otros (2014): hablarse por el nombre ayuda a regularse bajo presión" },
  { c: "pantalla", code: "CAMBIOGENERO", n: "Cambiar el género de la película", get: "La misma escena deja de ser un drama.", t: "2 min", ev: "N1",
    why: "Los hechos son el guion; el género lo pones tú. Cambiar el significado de algo cambia lo que siente el cuerpo, y es una de las cosas más estudiadas en psicología.",
    st: [["Di el hecho en una línea", "«Se dañó el carro camino al trabajo».", 15], ["¿En qué género lo estás viendo?", "Drama, terror, tragedia.", 10], ["Pásalo a otro", "Aventura: «¿cómo sale de esta el protagonista?». Comedia: «¿cómo lo vas a contar en diciembre?». Documental: «así se comporta un humano sin carro».", 40], ["Actúa según la versión que más te sirve", "Una sola acción.", 15]],
    say: "Mismo hecho. Otra película.", up: ["Cambia el género mientras está pasando, no después.", "Pregúntale a alguien más cómo titularía la escena."],
    lim: "No es para maquillar un abuso o un duelo. Hay escenas que piden ayuda o llanto, no comedia.", src: "Gross: cambiar el significado de una situación (reevaluación)" },
  { c: "pantalla", code: "ZOOMFUERA", n: "Alejar el mapa", get: "Lo que te aplastaba cabe en la palma de la mano.", t: "90 s", ev: "N2",
    why: "Cuando imaginas cómo verás algo dentro de muchos años, el malestar de hoy baja, porque notas que no va a durar para siempre. El tamaño del problema depende del acercamiento del mapa.",
    st: [["Pon el problema en el centro", "Dilo en cinco palabras.", 10], ["Aléjate en el espacio", "Tu cuarto, tu barrio, tu país, el planeta girando.", 25], ["Aléjate en el tiempo", "¿Cómo lo ves en una semana, en un año, en diez?", 25], ["Vuelve a acercarte", "¿Qué parte de verdad necesita algo hoy?", 20]],
    say: "¿Qué tamaño tiene esto visto desde lejos?", up: ["Aleja el mapa también cuando algo te salga muy bien.", "Úsalo para escoger: ¿cuál de las dos opciones seguirá importando en diez años?"],
    lim: "Si algo te hace daño hoy, no lo alejes: muévelo. La distancia es para ver, no para aguantar.", src: "Bruehlman-Senecal y Ayduk (2015): mirar desde el futuro lejano baja el malestar" },
  { c: "pantalla", code: "SENALAYDI", n: "Confirmar comando", get: "Apagas el piloto automático en un segundo.", t: "5 s", ev: "N2",
    why: "En los trenes de Japón señalan con el dedo y dicen en voz alta lo que ven. En una prueba de laboratorio, hacer las dos cosas bajó los errores a cerca de una sexta parte. Obliga a tus ojos, tu mano y tu voz a estar en el mismo lugar.",
    st: [["Señala con el dedo", "La estufa, la puerta, el monto que vas a pagar.", 3], ["Dilo en voz alta", "«Estufa apagada». «Puerta con llave». «Son ochenta mil».", 4], ["Mira que sea cierto", "Y sigue con tu vida sin volver a dudar.", 3]],
    say: "Lo veo, lo digo, lo hago.", up: ["Úsalo con una intención: señala la silla y di «me siento a escribir».", "Úsalo con lo que sientes: pon la mano en el pecho y di «esto es susto»."],
    lim: "Una vez basta. Si necesitas revisar muchas veces y te angustia, eso merece hablarlo con un profesional.", src: "指差喚呼: ensayo del instituto ferroviario japonés (1994), citado por su ministerio de trabajo" },

  /* ---------- Personaje ---------- */
  { c: "personaje", code: "SKIN", n: "Ponerte otra piel", get: "Haces con otro personaje lo que el tuyo no se atreve.", t: "3 min", ev: "N2",
    why: "En un experimento, los niños que jugaban a ser Batman aguantaron más tiempo en una tarea aburrida que los que la hacían como ellos mismos. El personaje te da distancia y reglas nuevas: ya no decides tú con tu historia, decide alguien que sabe hacerlo.",
    st: [["Escoge quién haría esto fácil", "Real o inventado. Una abuela brava, un capitán, tú dentro de diez años.", 20], ["Cópiale tres cosas del cuerpo", "Cómo se para, cómo mira, a qué velocidad habla.", 30], ["Ponte un objeto que lo active", "Un reloj, unas gafas, una chaqueta. Solo se usa para esto.", 15], ["Entra a la escena", "Diez minutos con esa piel. Después te la quitas.", 10]],
    say: "¿Qué haría aquí mi personaje?", up: ["Haz una llamada difícil con la piel puesta.", "Quítate el objeto y hazlo igual: lo que aprendió el personaje ya es tuyo."],
    lim: "Es para atreverte, no para engañar a nadie ni hacerte pasar por un profesional que no eres.", src: "White y otros (2017), «efecto Batman»" },
  { c: "personaje", code: "CARGARPARTIDA", n: "Cargar tu mejor partida", get: "Traes a tu cuerpo un estado que ya viviste.", t: "3 min", ev: "N3",
    why: "El recuerdo no está solo en la cabeza: si lo traes con imagen, sonido y postura, el cuerpo empieza a responder como aquella vez. Si lo unes a un gesto, después llegas más rápido.",
    st: [["Busca un momento en que estabas imparable", "Aunque haya durado un minuto.", 25], ["Entra por los ojos", "¿Qué tenías delante? Acerca la imagen, súbele la luz.", 25], ["Sube el sonido y el cuerpo", "¿Qué se oía? ¿Cómo respirabas? Ponte en esa postura.", 30], ["Guárdalo en un gesto", "En el punto más fuerte, aprieta el puño o junta dos dedos.", 15], ["Suelta y pruébalo", "Sacúdete. Haz el gesto. Repite tres veces.", 30]],
    say: "Esto ya lo sé hacer. Lo estoy cargando.", up: ["Agrega otro recuerdo al mismo gesto.", "Úsalo un minuto antes de algo que te importe."],
    lim: "Ayuda a llegar mejor, no reemplaza prepararte. Y no busques recuerdos que también traigan dolor.", src: "Anclas de recurso, de tus cerebros de hipnosis y PNL" },
  { c: "personaje", code: "ADRENALINA", n: "Convertir nervios en gasolina", get: "El mismo temblor, ahora a tu favor.", t: "1 min", ev: "N2",
    why: "Los nervios y la emoción se parecen mucho por dentro: corazón rápido, manos frías. Pasar de susto a calma es un salto enorme; pasar de susto a ganas es un paso. Quienes se dijeron «estoy emocionado» antes de cantar, hablar o calcular lo hicieron mejor que quienes intentaron calmarse.",
    st: [["Nota la subida", "Corazón, manos, barriga. No la frenes.", 10], ["Dilo en voz alta", "«Estoy emocionado». «Esto es gasolina».", 10], ["Muévete diez segundos", "Sacude las manos, salta, aprieta y suelta.", 10], ["Apúntala", "¿A qué frase, a qué movimiento, a qué persona?", 15]],
    say: "Mi cuerpo se está preparando para ayudarme.", up: ["Úsalo antes de una conversación, no solo de un escenario.", "Busca a propósito una vez por semana algo que te suba el pulso y te importe."],
    lim: "Si el pecho te duele, te falta el aire o es una crisis de pánico, no es gasolina: pide ayuda médica.", src: "Brooks (2014): decirse «estoy emocionado» antes de rendir" },
  { c: "personaje", code: "PLACEBO", n: "El hechizo que sabes que es falso", get: "Un ritual que ayuda aunque sepas que no tiene magia.", t: "4 min", ev: "N2",
    why: "Lo más raro de esta lista: en varios estudios, la gente mejoró en molestias como el cansancio o el colon irritable tomando pastillas vacías, sabiendo que eran vacías. El ritual y la expectativa hacen parte del trabajo. Tú puedes fabricar el tuyo.",
    st: [["Escoge una molestia pequeña", "Pereza al empezar, nervios, mal genio al llegar a casa.", 15], ["Inventa el hechizo", "Un vaso de agua, tres respiraciones y una palabra. Siempre igual.", 40], ["Explícatelo con la verdad", "«Esto no tiene nada. Mi cuerpo aprende con rituales».", 15], ["Hazlo despacio y entero", "La atención es el ingrediente.", 60]],
    say: "Sé que es un ritual. Y mi cuerpo también lo sabe.", up: ["Repítelo siete días, a la misma hora.", "Usa el mismo ritual para entrar en concentración."],
    lim: "Nunca reemplaza un tratamiento ni sirve para dejar de ir al médico. Los estudios son pocos y cortos.", src: "Von Wernsdorff y otros (2021): revisión de placebos abiertos" },
  { c: "personaje", code: "XPDOBLE", n: "Experiencia doble", get: "Aprendes lo mismo en mucho menos tiempo.", t: "15 min", ev: "N1",
    why: "Releer se siente fácil y enseña poco. Cerrar el libro y sacarlo de tu cabeza cuesta más y deja mucho más. La mayoría de la gente estudia en modo NPC sin saberlo.",
    st: [["Mira algo que quieras aprender", "Cinco minutos. Un video, una página, una jugada.", 300], ["Cierra todo", "Dilo o hazlo de memoria, como si se lo enseñaras a un niño.", 120], ["Marca lo que no salió", "Ahí está toda la experiencia.", 30], ["Vuelve solo a esa parte", "Y repite mañana, en tres días y en una semana.", 120]],
    say: "Si me cuesta recordarlo, se está grabando.", up: ["Enséñaselo a una persona de verdad.", "Mezcla dos temas en la misma sesión."],
    lim: "Con sueño no hay truco que valga: lo aprendido se guarda al dormir.", src: "Roediger y Karpicke (2006): recordar enseña más que releer" },

  /* ---------- Tiempo ---------- */
  { c: "tiempo", code: "CAMARALENTA", n: "Cámara lenta", get: "Aparece un hueco entre lo que te hacen y lo que haces.", t: "10 s", ev: "N2",
    why: "El NPC responde con la línea que tenía cargada. El jugador mete un segundo en el medio. En ese segundo caben tres respuestas que antes no veías.",
    st: [["Detecta el disparo", "El calor que sube, la frase en la punta de la lengua.", 2], ["Suelta el aire, lento", "Nadie nota que lo haces.", 5], ["Mira tres salidas", "Contestar, preguntar, callar.", 5], ["Escoge una", "Y dila más despacio de lo normal.", 3]],
    say: "Tengo más tiempo del que parece.", up: ["Úsalo cuando te feliciten: disfruta el segundo antes de restarle importancia.", "Úsalo antes de pagar algo."],
    lim: "Ante un peligro real no pienses: aléjate y pide ayuda.", src: "Gollwitzer y Sheeran (2006): planes «si pasa esto, hago aquello»; Poumpouras: control bajo presión" },
  { c: "tiempo", code: "DIALARGO", n: "Estirar el día", get: "Una semana que no se te va en blanco.", t: "1 día", ev: "N3",
    why: "Cuando todos los días son iguales, la memoria guarda uno solo y el año se encoge. Lo nuevo obliga a guardar más escenas. El reloj no cambia, pero al mirar atrás viviste más.",
    st: [["Cambia una ruta", "Otra calle, otro asiento, otra tienda.", 10], ["Haz algo por primera vez", "Un plato, una pregunta, una canción en otro idioma.", 10], ["Guarda tres escenas", "Detente y mira como si tomaras una foto.", 30], ["Cuéntalas en la noche", "A alguien o en una nota. Lo contado se queda.", 60]],
    say: "Hoy va a tener algo que recordar.", up: ["Una primera vez cada semana, anotada.", "Un día al mes sin pantallas, en un lugar que no conozcas."],
    lim: "La sensación de tiempo largo al recordar está poco estudiada en la vida diaria. Pruébalo y juzga tú.", src: "William James (1890) y estudios sobre novedad y memoria" },
  { c: "tiempo", code: "VIAJEFUTURO", n: "Llamar a tu yo del futuro", get: "Decides con quien va a vivir las consecuencias.", t: "4 min", ev: "N2",
    why: "Para el cerebro, tú dentro de diez años casi es un desconocido, y a un desconocido le dejas las deudas. Cuando lo ves con cara y con voz, empiezas a cuidarlo.",
    st: [["Ponle cuerpo", "Tu cara con diez años más. ¿Dónde vive? ¿Cómo camina?", 40], ["Pregúntale", "«¿Qué me agradeces? ¿Qué me reclamas?».", 40], ["Escucha sin corregir", "Escribe lo primero que llegue.", 60], ["Hazle un regalo hoy", "Uno pequeño: guardar algo, caminar, pedir esa cita.", 30]],
    say: "¿Esto se lo regalo o se lo cobro?", up: ["Escríbele una carta y ponle fecha para abrirla.", "Que te conteste: escribe la respuesta como si fueras él o ella."],
    lim: "Es imaginación, no una predicción.", src: "Hershfield (2011): sentirte cerca de tu yo futuro ayuda a decidir a largo plazo" },
  { c: "tiempo", code: "SALTARINTRO", n: "Saltar la pantalla de carga", get: "Ya estás haciendo lo que llevabas semanas aplazando.", t: "2 min", ev: "N3",
    why: "Lo pesado casi nunca es la tarea: es la pantalla de carga que tu mente pone antes. Se salta entrando directo a la mitad, con una parte ridículamente pequeña.",
    st: [["Nombra lo que aplazas", "En tres palabras.", 5], ["Encuentra el primer movimiento físico", "Abrir el archivo, ponerte un zapato, marcar el número.", 10], ["Cuenta tres, dos, uno", "Y muévete antes de que tu mente opine.", 3], ["Dos minutos con permiso de parar", "Si quieres seguir, sigues.", 120]],
    say: "Solo la primera tecla.", up: ["Deja hoy preparado el primer movimiento de mañana.", "Para a la mitad de una frase: mañana sabrás por dónde entrar."],
    lim: "Si ni lo pequeño arranca por semanas, puede ser agotamiento o depresión. No es falta de ganas: habla con alguien.", src: "Regla de los dos minutos; activación conductual, en versión pequeña" },
  { c: "tiempo", code: "PUNTOGUARDADO", n: "Guardar partida", get: "Si mañana sale mal, no vuelves a empezar de cero.", t: "3 min", ev: "N2",
    why: "La gente arranca metas con más fuerza en fechas que se sienten como una página nueva: un lunes, un cumpleaños, un mes. No tienes que esperar la fecha: la puedes crear tú.",
    st: [["Escribe dónde estás", "Una línea, sin adornos.", 30], ["Guarda lo que sí funcionó hoy", "Un solo movimiento que quieras repetir.", 30], ["Deja la próxima orden", "«Mañana, al sentarme, abro el archivo tal».", 30], ["Ponle nombre a la partida", "«Lunes cero». «Capítulo del taller».", 15]],
    say: "Desde aquí, no desde cero.", up: ["Guarda partida justo después de un error.", "Lee tus últimos cinco guardados: ¿qué jugada se repite?"],
    lim: "No la uses para empezar de nuevo cada semana sin cambiar nada.", src: "Dai, Milkman y Riis (2014): efecto del nuevo comienzo" },
  { c: "tiempo", code: "REBOBINA", n: "Ver el final antes", get: "Descubres por dónde se iba a caer tu plan.", t: "5 min", ev: "N2",
    why: "Si preguntas «¿qué puede salir mal?», la mente defiende el plan. Si dices «ya salió mal, ¿por qué?», empieza a contar razones como un testigo.",
    st: [["Viaja al fracaso", "Pasaron seis meses y no funcionó.", 15], ["Cuenta por qué", "Cinco razones, rápido, sin filtro.", 90], ["Marca la más probable", "No la más terrible: la más probable.", 15], ["Vuelve y pon un seguro", "Un cambio concreto, hoy.", 60]],
    say: "Ya lo vi caerse. Ahora lo amarro.", up: ["Hazlo con alguien que no esté de acuerdo contigo.", "Ve también el final bueno: ¿qué hiciste para llegar?"],
    lim: "Una ronda y a moverse. Si te quedas dando vueltas, ya no es un truco: es preocupación.", src: "Gary Klein: el «premortem»" },

  /* ---------- Guion ---------- */
  { c: "guion", code: "GLITCH", n: "Provocar un error en la Matrix", get: "Compruebas que una pared estaba pintada.", t: "5 min", ev: "N2",
    why: "En los años setenta, unos estudiantes pidieron el asiento en el metro de Nueva York sin dar razones. Más de la mitad de la gente se paró. Lo difícil no fue el «no» de los demás: fue el nudo en el estómago de quien preguntaba. Ese nudo es la Matrix, y vive en ti.",
    st: [["Escoge una regla invisible y sin daño", "Cantar caminando, saludar a todo el ascensor, pedir un plato fuera del menú.", 20], ["Siente el freno", "El cuerpo te dice «no se puede». Míralo con curiosidad.", 10], ["Hazlo con una sonrisa", "Corto y amable.", 60], ["Mira alrededor", "¿Se cayó el mundo? ¿Quién se dio cuenta de verdad?", 20]],
    say: "¿Esto es una ley o una costumbre?", up: ["Un error distinto cada día, durante una semana.", "Rompe una costumbre tuya frente a quien más te conoce."],
    lim: "Nada ilegal, nada que asuste, estorbe o humille a otro. El juego es contra tu freno, no contra la gente.", src: "Garfinkel: romper reglas invisibles para verlas; Milgram y Sabini: el asiento del metro" },
  { c: "guion", code: "NOCLIP", n: "Atravesar la pared", get: "Un «no se puede» se convierte en «depende».", t: "5 min", ev: "N2",
    why: "Hay tres clases de «no se puede»: porque la física no deja, porque una regla lo dice, o porque nadie ha preguntado. La tercera es la más común y se atraviesa con una pregunta. Además, solemos creer que nos van a decir que no mucho más de lo que pasa.",
    st: [["Di tu pared", "«No se puede entrar sin experiencia».", 10], ["¿De qué está hecha?", "¿Física, regla escrita o costumbre?", 15], ["Busca la puerta", "Si es una regla: ¿quién puede hacer una excepción y qué le serviría a esa persona?", 40], ["Pregunta", "«¿Qué tendría que pasar para que sí se pueda?».", 60]],
    say: "¿Quién dijo que no se puede?", up: ["Pide hoy algo con permiso de oír un no.", "Ofrece la solución junto con la pregunta."],
    lim: "Las reglas que cuidan a otros no son paredes: son barandas. Y un «no» claro se respeta a la primera.", src: "Flynn y Lake (2008): creemos que nos dirán que no más de lo que pasa" },
  { c: "guion", code: "DIALOGONUEVO", n: "Cambiar la línea de diálogo", get: "La otra persona sale de su automático y aparece de verdad.", t: "2 min", ev: "N3",
    why: "«¿Cómo estás?» «Bien, ¿y tú?» Son dos grabaciones hablando. Si cambias tu línea, el otro tiene que escribir una nueva. Ahí empieza la conversación.",
    st: [["Detecta el diálogo grabado", "Saludo, trámite, pelea de siempre.", 5], ["Cambia tu parte", "«¿Qué ha sido lo mejor de tu semana?». O, en una pelea: «espera, tienes razón en algo».", 15], ["Aguanta el silencio", "Está cargando una respuesta nueva. Cinco segundos.", 5], ["Sigue el hilo que aparezca", "Pregunta por la palabra que más brilló.", 30]],
    say: "Voy a decir algo que no estaba en el guion.", up: ["Cambia tu línea en la pelea que siempre se repite.", "Haz una pregunta que nunca le has hecho a tu papá, a tu mamá o a tu pareja."],
    lim: "Si la persona no quiere hablar, no insistas.", src: "Interrupción de patrón, de tu cerebro de persuasión" },
  { c: "guion", code: "PROFECIA", n: "Escribirle el papel a otro", get: "La gente empieza a responder a la versión que tú le ofreces.", t: "1 día", ev: "N2",
    why: "En un experimento, unos hombres hablaron por teléfono creyendo que la mujer al otro lado era muy atractiva. La trataron mejor y ella, sin saber nada, sonó más cálida. Lo que esperas se te nota, y el otro contesta a eso.",
    st: [["Escoge a alguien con quien hay tensión", "Nivel fácil primero.", 10], ["Escribe su mejor versión", "Una cualidad que de verdad le hayas visto.", 30], ["Trátale así hoy", "Con el tono que usarías si ya fuera esa persona.", 20], ["Dile el papel en voz alta", "«Confío en ti para esto porque eres cuidadoso».", 20]],
    say: "¿A qué versión le estoy hablando?", up: ["Mira qué papel te escribió tu familia. ¿Lo sigues actuando?", "Escríbete a ti un papel nuevo y pídele a alguien que te trate así una semana."],
    lim: "La cualidad debe ser cierta: si la inventas, es manipular. Y no sirve con quien te maltrata; ahí la jugada es salir.", src: "Snyder, Tanke y Berscheid (1977); Merton (1948): la profecía que se cumple sola" },
  { c: "guion", code: "PRIMERALIADO", n: "Romper el coro", get: "Basta uno para que los demás se atrevan.", t: "2 min", ev: "N1",
    why: "En las pruebas de Asch, mucha gente repetía una respuesta falsa porque todos la decían. Cuando una sola persona decía otra cosa, la presión se desplomaba. Tú puedes ser ese uno.",
    st: [["Detecta el coro", "Todos asienten y tú no estás de acuerdo.", 5], ["Busca un aliado antes", "Una mirada, un mensaje: «¿tú también lo ves raro?».", 30], ["Dilo como pregunta", "«¿Puedo mostrar otro lado? Me preocupa…».", 15], ["Cállate y mira quién respira", "Casi siempre había otro esperando.", 5]],
    say: "Puede que no esté solo en esto.", up: ["Sé el aliado de otro: di «yo también lo veo así».", "Pregunta en el grupo qué no se está diciendo."],
    lim: "Si el grupo te amenaza o te castiga por dudar, no discutas: protégete y busca gente de afuera.", src: "Asch (1951 y 1956): un solo disidente baja mucho la presión del grupo" },
  { c: "guion", code: "RECHAZARMISION", n: "Rechazar la misión secundaria", get: "Recuperas la energía que gastabas en peleas ajenas.", t: "10 s", ev: "N3",
    why: "El mapa está lleno de signos de exclamación: el insulto en la calle, el chisme, la discusión en internet. El NPC los persigue todos. El jugador mira la recompensa y casi siempre dice «paso».",
    st: [["Mira el signo de exclamación", "¿Quién quiere que pelees?", 3], ["Lee la recompensa", "Si gano, ¿qué gano?", 4], ["Compárala con tu misión principal", "¿Me acerca o me desvía?", 4], ["Di «paso»", "Por dentro o en voz alta, y sigue caminando.", 2]],
    say: "Esa no es mi misión.", up: ["Pasa de una discusión en redes que ya tenías escrita.", "Suelta un compromiso que aceptaste por pena, avisando con tiempo."],
    lim: "Defender a alguien en peligro o un derecho tuyo no es una misión secundaria.", src: "Epicteto, «Manual»; tu cerebro de persuasión: no entregar el control a quien provoca" },
  { c: "guion", code: "MAPAPRO", n: "Pedir el mapa a un jugador avanzado", get: "Te ahorras los errores que otro ya pagó.", t: "20 min", ev: "N3",
    why: "Tú ves niebla donde otra persona ve un camino, porque ya lo recorrió. Su mapa no se compra: casi siempre se regala a quien hace buenas preguntas.",
    st: [["Encuentra a alguien dos niveles arriba", "No la persona más famosa: alguien que hace poco estaba donde tú estás.", 30], ["Pide quince minutos", "Con una razón corta y sincera.", 60], ["Haz tres preguntas", "¿Qué harías distinto si empezaras hoy? ¿Qué creías que importaba y no? ¿Qué es lo siguiente para alguien como yo?", 60], ["Usa una cosa en siete días", "Y cuéntale qué pasó. Así se abren más mapas.", 20]],
    say: "¿Qué ves tú aquí que yo todavía no veo?", up: ["Habla con dos que piensen lo contrario.", "Dibuja el mapa y regálaselo a quien viene detrás."],
    lim: "El mapa de otro es una pista, no una orden. Desconfía de quien lo cobra caro y promete resultados.", src: "Modelado de personas que ya lo logran, de tus cerebros" },

  /* ---------- Azar ---------- */
  { c: "azar", code: "DADO", n: "Que la moneda te lea la mente", get: "Sales de una decisión donde llevas meses atascado.", t: "1 min", ev: "N2",
    why: "Miles de personas con una decisión trabada dejaron que una moneda escogiera. A quienes les salió «cambia», cambiaron más y, seis meses después, decían estar más felices. Solemos quedarnos quietos de más.",
    st: [["Escribe las dos opciones", "Cara es cambiar. Sello es seguir igual.", 15], ["Lanza la moneda", "De verdad. La puedes lanzar abajo, en esta pantalla.", 10], ["Nota qué sentiste en el primer segundo", "¿Alivio? ¿«Mejor dos de tres»? Ahí está tu respuesta.", 10], ["Da un paso hacia la que querías", "Uno que se pueda deshacer.", 20]],
    say: "Mientras la moneda está en el aire, ya sé qué quiero.", up: ["Déjale al azar algo pequeño cada día: la ruta, la música, el plato.", "Si llevas más de seis meses con la misma duda, ponle fecha."],
    lim: "Solo para decisiones entre dos opciones seguras. Nada de salud, deudas grandes ni seguridad de otros.", src: "Levitt (2021): una moneda y decisiones importantes", tool: "moneda" },
  { c: "azar", code: "SUERTEDOBLE", n: "Suerte por dos", get: "Más casualidades buenas por semana.", t: "1 semana", ev: "N2",
    why: "La suerte no se puede pedir, pero se le puede dar más superficie. Muchas oportunidades llegan por conocidos lejanos, no por tus íntimos: ellos viven en otros mapas. En un estudio enorme con una red de empleo, esos lazos medianos ayudaron más a cambiar de trabajo.",
    st: [["Habla con tres personas fuera de tu ruta", "Una al día.", 30], ["Di en una línea en qué andas", "«Estoy aprendiendo a reparar motos y busco una para practicar».", 20], ["Mira de lado", "Durante una tarea, pregunta qué más hay aquí que no estabas buscando.", 20], ["Di que sí a una invitación rara", "Segura y barata.", 10]],
    say: "¿Qué puede salir bien que yo no haya previsto?", up: ["Presenta a dos personas que se servirían una a otra.", "Vuelve a un lugar nuevo tres veces: la suerte reconoce caras."],
    lim: "Más superficie no es más riesgo. Nada de apuestas, atajos ni citas en lugares inseguros.", src: "Rajkumar y otros (2022): la fuerza de los lazos medianos; Wiseman: hábitos de la gente con suerte" },
  { c: "azar", code: "VIDASEXTRA", n: "Vidas extra", get: "Puedes fallar diez veces sin salir del juego.", t: "10 min", ev: "N3",
    why: "El NPC apuesta todo a un intento y se queda temblando. El jugador diseña jugadas donde perder cuesta poco y ganar vale mucho. Y entonces puede repetir.",
    st: [["Escribe lo que quieres intentar", "Un negocio, una conquista, un oficio.", 15], ["Ponle techo a la pérdida", "Cuánto tiempo, dinero y cara puedes perder sin que te duela.", 30], ["Pártelo en diez intentos baratos", "Diez mensajes, diez muestras, diez sábados.", 40], ["Cuenta intentos, no victorias", "La meta es llegar a diez.", 10]],
    say: "¿Cómo hago para que perder sea barato?", up: ["Cambia una sola cosa entre intento e intento.", "Cuando uno funcione, súbele la apuesta de a poco."],
    lim: "Nunca pongas en la mesa la comida, la casa, la salud ni dinero prestado.", src: "Apuestas con pérdida limitada, de la teoría de decisiones" },

  /* ---------- Materia ---------- */
  { c: "materia", code: "SPAWN", n: "Hacer aparecer un objeto", get: "En una hora existe algo que solo estaba en tu cabeza.", t: "1 hora", ev: "N3",
    why: "Todo lo que tocas hoy fue primero invisible: la silla, la camisa, esta app. El paso de un mundo al otro tiene un solo portal: alguien hizo una primera versión fea. Mientras siga perfecta en tu cabeza, pesa cero gramos.",
    st: [["Cierra los ojos y míralo", "Tamaño, color, para quién.", 40], ["Pon el reloj en una hora", "Cuando suene, se acaba.", 5], ["Constrúyelo con lo que hay", "Cartón, papel, celular, cocina. Solo la parte sin la que no existiría.", 60], ["Ponlo en la mano de alguien", "«Es feo a propósito. ¿Qué cambiarías?».", 20]],
    say: "Hace una hora esto no existía.", up: ["Haz la versión dos con una sola corrección.", "Cámbialo por algo: una ayuda, otro objeto, dinero."],
    lim: "Comida para vender, electricidad o salud tienen normas. Cúmplelas antes de que otro lo use.", src: "Prototipos rápidos, de la práctica del diseño" },
  { c: "materia", code: "COMANDODEVOZ", n: "Palabras que crean cosas", get: "Una frase tuya cambia el mundo de afuera.", t: "3 min", ev: "N3",
    why: "Hay palabras que describen y palabras que hacen. «Llueve» describe. «Te contrato», «queda el jueves a las tres», «acepto» crean algo que no existía. Cargos, citas, sociedades y matrimonios son palabras que varias personas sostienen. Esa parte de la realidad de verdad se programa hablando.",
    st: [["Escoge qué quieres que exista", "Una cita, un trato, un grupo, una regla en casa.", 20], ["Dilo con verbo, fecha y persona", "«Te propongo que el sábado a las nueve…».", 30], ["Díselo a quien lo puede sostener", "En voz alta o por escrito.", 60], ["Pide el sí", "«¿Queda así?». Con ese sí, ya existe.", 10]],
    say: "¿Queda así?", up: ["Crea un grupo con nombre, día y primera reunión.", "Cambia una regla de tu casa con un acuerdo, no con un grito."],
    lim: "Lo que creas con tu palabra se sostiene cumpliéndola. Si fallas dos veces, el comando deja de funcionar.", src: "Austin: hacer cosas con palabras; Searle: la realidad social está hecha de acuerdos" },
  { c: "materia", code: "DINERO", n: "Hacer aparecer dinero", get: "Entra dinero que esta mañana no estaba en tu partida.", t: "1 día", ev: "N3",
    why: "El billete es papel: vale porque todos aceptamos que vale. Por eso el dinero no cae del cielo ni se atrae: aparece en el segundo exacto en que alguien dice «sí, te pago por eso». El truco es provocar ese segundo.",
    st: [["Escucha una queja", "De esas que alguien repite: «nunca tengo tiempo para…».", 20], ["Conviértela en un antes y un después", "«Hoy tienes el patio así; el sábado queda así».", 40], ["Ponle número y fecha", "Uno solo, sin disculparte.", 20], ["Dilo y guarda silencio", "El dinero vive justo después de ese silencio.", 5], ["Si es no, pregunta qué faltó", "Y lanza el comando con otra persona.", 15]],
    say: "Te lo resuelvo el sábado por ___. ¿Te sirve?", up: ["Lánzalo con cinco personas en un solo día.", "Súbele el precio al que ya te dijo que sí, dándole más."],
    lim: "Solo ofrece lo que puedes cumplir. No es asesoría financiera, y nadie te puede garantizar cuánto vas a ganar.", src: "Searle: el dinero como acuerdo; tu cerebro de persuasión: preguntar antes de ofrecer" },
  { c: "materia", code: "EDITARMAPA", n: "Editar el mapa", get: "Tu casa empieza a empujarte hacia donde quieres.", t: "10 min", ev: "N1",
    why: "Crees que decides tú, pero decide lo que está más cerca. Mover un objeto treinta centímetros cambia más que un mes de fuerza de voluntad. Los que diseñan tiendas y aplicaciones lo saben. Ahora diseña tú.",
    st: [["Escoge una conducta que quieras", "Leer, entrenar, tomar agua.", 10], ["Pon su objeto en tu camino", "Que tengas que tocarlo para pasar.", 60], ["Escoge una que no quieras", "Y ponle tres pasos de más.", 60], ["Deja una pista de tu meta a la vista", "La foto, las llaves vacías, el plano.", 30]],
    say: "Que lo fácil sea lo que quiero.", up: ["Edita la pantalla de tu celular: solo herramientas en la primera.", "Edita la gente: pasa una tarde a la semana con quien ya vive así."],
    lim: "En una casa compartida, los cambios se conversan.", src: "Wood y Neal: hábitos y contexto; arquitectura de decisiones" },
  { c: "materia", code: "CANDADO", n: "Cerrar la salida", get: "Tu yo de mañana cumple aunque no tenga ganas.", t: "10 min", ev: "N1",
    why: "Ulises sabía que iba a querer lanzarse al mar, así que pidió que lo amarraran al mástil antes de oír a las sirenas. El jugador no confía en sus ganas de mañana: cierra la puerta hoy.",
    st: [["Adivina cómo te vas a traicionar", "«El viernes me lo gasto».", 15], ["Pon el candado hoy", "Transferencia automática, cita pagada, celular en otra casa.", 120], ["Dale la llave a alguien", "Que te pregunte el día exacto.", 30], ["Ponle un costo pequeño a fallar", "Pagar el almuerzo, por ejemplo.", 15]],
    say: "Hoy decido por los dos.", up: ["Haz un candado con otra persona que quiera lo mismo.", "Revisa en un mes: ¿lo sigues queriendo cerrado?"],
    lim: "Que el candado se pueda abrir en una emergencia. Nunca con castigos que dañen el cuerpo.", src: "Homero, «Odisea», canto XII; estudios sobre dispositivos de compromiso (Bryan, Karlan y Nelson, 2010)" },

  /* ---------- Noche ---------- */
  { c: "noche", code: "SIMULADOR", n: "Entrar al simulador", get: "Llegas a la escena como si ya la hubieras jugado.", t: "5 min", ev: "N1",
    why: "Cuando imaginas un movimiento con detalle, se encienden muchas de las zonas que usas al hacerlo. Deportistas, músicos y cirujanos lo usan. La clave es imaginar la jugada, no la medalla.",
    st: [["Entra por tus propios ojos", "El lugar, la luz, quién está.", 30], ["Juega la escena a velocidad real", "Cada paso, con lo que dices y lo que tocas.", 90], ["Mete un problema a propósito", "Se daña algo, te dicen que no. Mírate resolverlo.", 60], ["Repite la parte difícil tres veces", "Y termina bien.", 60]],
    say: "Esto ya lo jugué.", up: ["Ensáyalo de pie, con los gestos reales.", "Hazlo cinco noches seguidas antes del gran día."],
    lim: "Suma a la práctica real; no la reemplaza.", src: "Driskell, Copper y Moran (1994): la práctica mental mejora el desempeño" },
  { c: "noche", code: "ENCARGO", n: "Dejarle un encargo a la noche", get: "A veces despiertas con la pieza que faltaba.", t: "5 min", ev: "N3",
    why: "Mientras duermes, el cerebro ordena y junta cosas que de día no se tocan. Si te acuestas con una pregunta clara, aumentas la probabilidad de soñar con ella o de verla distinta en la mañana.",
    st: [["Escribe una sola pregunta", "Corta y concreta, en papel.", 30], ["Mírala y suéltala", "«Trabájala tú. Yo voy a dormir».", 20], ["Repítela al apagar la luz", "Tres veces, sin buscar la respuesta.", 20], ["Al despertar, no te muevas", "¿Qué quedó? Una imagen, una frase. Escríbela antes del celular.", 60]],
    say: "Mañana me cuentas.", up: ["Tres noches seguidas con la misma pregunta.", "Dibuja el sueño en lugar de explicarlo."],
    lim: "Un sueño da ideas, no órdenes ni profecías. Decide despierto.", src: "Barrett (1993): incubar problemas en los sueños" },
  { c: "noche", code: "VOLAR", n: "Despertar dentro del sueño", get: "La única simulación donde sí puedes volar.", t: "Varias noches", ev: "N2",
    why: "Los sueños lúcidos existen y se han comprobado en laboratorio: la persona sabe que sueña y puede cambiar cosas. La técnica con mejores resultados usa la memoria: dejarte la intención de darte cuenta. No sale siempre, y eso es normal.",
    st: [["Anota tus sueños al despertar", "Una semana. Sin recordarlos no hay truco.", 30], ["Busca tu señal", "Algo raro que se repite: una casa vieja, gente que ya no está.", 20], ["Si te despiertas de madrugada, usa la frase", "«La próxima vez que sueñe, voy a recordar que estoy soñando».", 30], ["Mírate dándote cuenta dentro del último sueño", "Repite la frase y la imagen hasta dormirte.", 60], ["Si lo logras, quédate en calma", "Mira tus manos. Emocionarte de más te despierta.", 10]],
    say: "La próxima vez que sueñe, voy a recordar que estoy soñando.", up: ["Dentro del sueño, ensaya algo que te cuesta.", "Pregúntale a un personaje qué quiere decirte. Eres tú quien contesta."],
    lim: "Dormir bien va primero: no pongas alarmas cada noche. No lo hagas si tienes psicosis, episodios de irrealidad o pesadillas fuertes.", src: "Aspy (2020): estudio internacional de inducción de sueños lúcidos, con 355 personas" }
];

/* Códigos que la gente prueba y no existen. Responden con honestidad y con uno que sí sirve. */
const TR_FAKE = [
  { codes: ["DINEROINFINITO", "INFINITO", "MILLONES", "MILLONARIO", "PLATAGRATIS", "DINEROFACIL", "RICO"], n: "Ese código no existe en este mapa", t: "Quien te lo venda se queda con tu dinero. Este sí existe: el segundo exacto en que el dinero aparece.", go: "DINERO" },
  { codes: ["LOTERIA", "CASINO", "APUESTA", "RULETA", "CHANCE"], n: "Código trampa", t: "Está programado para que gane la casa. Si quieres mover el azar a tu favor, usa este.", go: "SUERTEDOBLE" },
  { codes: ["ATRAER", "DECRETO", "SECRETO", "MANIFESTAR", "UNIVERSO", "MATERIALIZAR"], n: "Le falta una parte al código", t: "Desear es la mitad de la orden. Este pasa algo de tu cabeza a la mesa en una hora.", go: "SPAWN" },
  { codes: ["GODMODE", "INMORTAL", "INVENCIBLE", "VIDAINFINITA"], n: "Aquí nadie es invencible", t: "Pero puedes armar jugadas donde fallar sale barato.", go: "VIDASEXTRA" },
  { codes: ["NEO", "MATRIX", "PASTILLAROJA", "DESPERTAR", "MORFEO", "TRINITY"], n: "Conexión establecida", t: "Nadie te saca de la Matrix: aprendes a verla. Empieza por aquí.", go: "VERCODIGO" },
  { codes: ["TELETRANSPORTE", "SUPERMAN", "GRAVEDAD", "LEVITAR"], n: "La capa dura no se dobla", t: "Despierto, no. Dormido, sí.", go: "VOLAR" },
  { codes: ["LEERMENTES", "TELEPATIA", "CONTROLMENTAL"], n: "La mente del otro no se hackea", t: "Se le pregunta. Y hay preguntas que abren puertas.", go: "DIALOGONUEVO" },
  { codes: ["PARARTIEMPO", "PARARELTIEMPO", "VOLVERATRAS"], n: "El reloj no se para", t: "Pero tú sí puedes frenar dentro de un segundo.", go: "CAMARALENTA" }
];

/* Palabras sueltas, y los códigos de la versión anterior, con el truco que mejor responde. */
const TR_ALIAS = {
  COCHE: "EDITARMAPA", CARRO: "EDITARMAPA", MOTO: "EDITARMAPA", CASA: "COMANDODEVOZ", VIAJE: "COMANDODEVOZ", OBJETO: "SPAWN", IDEA: "SPAWN", COCHEYA: "SPAWN",
  PLATA: "DINERO", EFECTIVO: "DINERO", BILLETES: "DINERO", CLIENTES: "DINERO", VENTAS: "DINERO", VENDEYA: "DINERO", COBRAYA: "DINERO", NEGOCIO: "VIDASEXTRA", SUELDO: "NOCLIP", AUMENTO: "NOCLIP", AHORRO: "CANDADO", DEUDA: "CANDADO", DEUDAS: "CANDADO",
  TRABAJO: "SUERTEDOBLE", EMPLEO: "SUERTEDOBLE", AMIGOS: "SUERTEDOBLE", SUERTE: "SUERTEDOBLE", MASSUERTE: "SUERTEDOBLE", AYUDA: "MAPAPRO", PIDEYA: "NOCLIP", MENTOR: "MAPAPRO", RESPETO: "PRIMERALIADO", AMOR: "PROFECIA", PAREJA: "DIALOGONUEVO", PELEA: "CAMARALENTA",
  TIEMPO: "DIALARGO", PEREZA: "SALTARINTRO", FOCO: "SALTARINTRO", ENERGIA: "ADRENALINA", MIEDO: "ADRENALINA", NERVIOS: "ADRENALINA", CALMA: "CAMARALENTA", RABIA: "CAMARALENTA", HABITO: "EDITARMAPA", DISCIPLINA: "CANDADO", CONFIANZA: "SKIN", PERSONAJE: "SKIN", ESTUDIAR: "XPDOBLE", APRENDER: "XPDOBLE", DECISION: "DADO", MONEDA: "DADO", SUENO: "VOLAR", DORMIR: "ENCARGO", FUTURO: "VIAJEFUTURO", NPC: "GLITCH", ERROR: "PUNTOGUARDADO"
};

/* Test: ¿en qué momentos juegas como NPC? */
const TR_TEST = {
  id: "npcjugador", zone: "voz", n: "¿NPC o jugador?", sub: "Encuentra en qué parte de la partida te mueves en automático.", icon: "cal_game", mins: 3,
  dims: [
    { id: "ruta", n: "La ruta repetida", to: "Escoger el camino", d: "Haces lo mismo, a la misma hora, y los meses se parecen.", how: "Mete una primera vez por semana. El código DIALARGO está hecho para esto.", tecs: ["semilla", "sacudir"] },
    { id: "dialogo", n: "Las líneas grabadas", to: "Decir algo tuyo", d: "Contestas lo que se espera y callas lo que piensas.", how: "Cambia tu línea una vez al día. Prueba DIALOGONUEVO y PRIMERALIADO.", tecs: ["origen", "decirno"] },
    { id: "permiso", n: "Esperar permiso", to: "Probar la puerta", d: "Das por cerradas puertas que nadie cerró.", how: "Pregunta si es ley o costumbre. Prueba NOCLIP y GLITCH.", tecs: ["muros", "descubrir"] },
    { id: "reaccion", n: "Reaccionar a todo", to: "Escoger la misión", d: "Quien te provoca, te maneja.", how: "Un segundo antes de responder. Prueba CAMARALENTA y RECHAZARMISION.", tecs: ["pausa", "semaforo"] },
    { id: "espera", n: "Esperar que pase", to: "Hacer que pase", d: "Deseas, imaginas, comentas… y lo dejas para cuando llegue el momento.", how: "El momento se fabrica. Prueba SALTARINTRO y SPAWN.", tecs: ["choque", "plano"] }
  ],
  items: [["ruta", "Si grabaran mi semana, se parecería mucho a la anterior."], ["dialogo", "Digo que sí por dentro pensando que no."], ["permiso", "Doy por hecho que me van a decir que no y no pregunto."], ["reaccion", "Un comentario me puede dañar el día entero."], ["espera", "Hablo de lo que voy a hacer más de lo que lo hago."], ["ruta", "Hace tiempo que no hago nada por primera vez."], ["dialogo", "Opino lo mismo que el grupo aunque tenga dudas."], ["permiso", "Espero a que alguien me diga que ya puedo empezar."], ["reaccion", "Entro en discusiones que no me importaban."], ["espera", "Siento que mi vida de verdad empieza cuando pase algo."]]
};
