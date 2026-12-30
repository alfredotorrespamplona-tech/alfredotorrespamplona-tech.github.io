/* ---------- Manifestar: el método SPEC (SPER) y lo que frena ----------
   SPEC es de Helene (Helen) Hadsell: Select, Project, Expect, Collect. Aquí va resumido con palabras propias, con sus ajustes y sus límites.
   Añade a la parte «manifestar»: cuatro lecciones (n10 a n13), cuatro técnicas, tres talleres, dos conversaciones, cinco desafíos y un grupo de gimnasio.
   Páginas propias: spec y frenos. Herramienta: tool:spec. Se carga después de mente-raiz-practica.js.
   Guarda en progress.mente: spec { dr, i, L: [{ d, que, para, fecha, quien, escena, paso, gesto, duda, senal, recibo, dia: { fecha: { s, p, e, r } }, log: [{ d, t }], fin, ff }] } y frenos { id: fecha }. */

const MX_SPEC = [
  { l: "S", en: "Select", n: "Selecciona", r: "Escoge una sola cosa, exacta.",
    ella: "Pedía escoger el premio concreto, no «ganar algo». Decía que servía también para metas que no se tocan, como aprender o estar en paz.",
    st: ["Escribe todo lo que quieres durante dos minutos.", "Escoge una sola. La que te daría alegría un martes cualquiera.", "Dila con detalle: qué, cuánto, para cuándo.", "Pregunta quién lo decide. Si lo decide otra persona, cambia el pedido por lo que haces tú."],
    ej: "Mireya cose por encargo. No pidió «que me vaya bien». Escribió: «una máquina de coser industrial, usada y en buen estado, antes del 30 de junio».",
    aj: "Las metas claras y exigentes dan mejores resultados que «lo que se pueda». Esto es de lo más comprobado que hay.", no: "Pedir tres cosas grandes a la vez, o algo que en el fondo quiere tu mamá." },
  { l: "P", en: "Project", n: "Proyecta", r: "Mírala ya hecha, y mira también tu próximo paso.",
    ella: "Enseñaba a ver el final, no el «ojalá». Si quieres lluvia, imagina que ya te estás mojando, no que se acercan nubes. Y a no gastar energía en cómo va a llegar.",
    st: ["Cierra los ojos. Entra en un día normal en el que ya la tienes.", "Suma un sonido, un olor y algo que tocas.", "Quédate treinta segundos. Disfruta.", "Ahora mírate haciendo el paso de mañana, con su parte incómoda.", "Abre los ojos y deja algo listo para ese paso."],
    ej: "Mireya oye el motor parejo y huele el aceite. Está terminando seis uniformes. Después se ve mañana, a las diez, entrando a preguntar a la tienda de don Elí, con un poco de pena.",
    aj: "El último trozo es un ajuste nuestro. Imaginar solo el final relaja el cuerpo, como si ya estuviera hecho. Los estudiantes que imaginaron el camino estudiaron más y sacaron mejores notas que los que imaginaron la nota.", no: "Quedarte una hora soñando y no mover un dedo." },
  { l: "E", en: "Expect", n: "Espera", r: "Con calma, y con las manos ocupadas.",
    ella: "Aquí tenía dos ejercicios. Uno: sentarse y respirar en cuatro tiempos iguales, entre cuatro y siete segundos cada uno, unos cinco minutos, y traer la imagen cuando el cuerpo se aflojaba. Otro: un gesto físico diario, como caminar quince minutos o no prender el televisor, para demostrarse que iba en serio. Avisaba que casi siempre hay demora.",
    st: ["Respira en cuadro: entra en cuatro, quieto en cuatro, sale en cuatro, quieto en cuatro.", "Trae tu imagen unos segundos. Suéltala.", "Haz tu gesto del día: uno pequeño que tenga que ver con lo que quieres.", "Si aparece la duda, contéstale corto: «puede ser; igual hago lo de hoy»."],
    ej: "Cada noche Mireya aparta una cosa para vender: la ropa que ya no usa. Cuando piensa «eso nunca va a pasar», cuelga otra prenda en el gancho de la venta.",
    aj: "Hay estudios que separan dos cosas: creer que algo es posible porque ya has hecho algo parecido ayuda a esforzarse; fantasear que llegará sin más, no. Esperar bien es lo primero.", no: "Revisar el celular cada diez minutos para ver si ya llegó." },
  { l: "R", en: "Collect", n: "Recibe", r: "Reconócelo cuando llegue, agradece y compártelo.",
    ella: "Lo llamaba la parte divertida. Pedía recoger con alegría y querer a la gente sin poner condiciones. En inglés es «collect», por eso la sigla termina en C. En español muchos dicen recibir o recoger, y por eso la oyes como SPER.",
    st: ["Escribe hoy cómo vas a saber que llegó.", "Decide qué vas a hacer ese día, y con quién.", "Cada noche anota una cosa pequeña que sí llegó.", "Cuando llegue, recíbelo completo: di «gracias» y no «no era para tanto».", "Si llega distinto, mira si cubre lo mismo. Si no llega, aprende y vuelve a la S."],
    ej: "No fue la tienda de don Elí. Fue la cuñada de él, que cerraba su taller. Mireya la pagó en tres cuotas. Le cosió gratis un vestido y esa noche brindaron con gaseosa.",
    aj: "Anotar el avance ayuda a cumplir metas. Y contarle una buena noticia a alguien que se alegra contigo hace que la disfrutes más.", no: "Que llegue un pedazo y despreciarlo porque no es igual a la foto." }
];

const MX_HADSELL = {
  si: ["Nació en 1924 y vivió en Texas. Se volvió famosa por ganar concursos y escribió un libro sobre eso en 1971.",
    "Durante unos diez años casi no ganó. Después hizo un curso por correo para escribir mejor sus respuestas.",
    "Participaba con frases, rimas y chistes. Su libro trae un capítulo con los pasos que seguía para enviar cada concurso.",
    "Entre cerca de un millón y medio de participaciones, ganó una casa en un concurso de la Feria Mundial de Nueva York de 1964 y 1965. Salió en los periódicos."],
  no: ["Que ganó «todos» los concursos, o cinco mil. Lo dicen la portada de su libro y la publicidad. Nadie lo ha comprobado con una lista.",
    "Que su mente atraía los premios. Ella lo creía y habló también de telepatía y de energía. No hay pruebas de eso.",
    "Que sirva para curar. Ella también lo usaba así. Aquí no: imaginar no reemplaza a un médico."]
};

/* Lo que frena: id, grupo, qué evitar, cómo se ve, por qué frena, qué hacer en cambio, a dónde ir. */
const MX_FR_G = [["cabeza", "En tu cabeza", "brain"], ["animo", "En tu ánimo", "heart"], ["manos", "En tus manos", "bolt"], ["afuera", "A tu alrededor", "globe"]];
const MX_FRENOS = [
  ["borroso", "cabeza", "Pedir borroso", "«Quiero abundancia.» «Que me vaya bien.»", "Nadie puede avanzar hacia algo que no sabe cómo se ve. Tampoco sabrás si llegó.", "Dilo como para un mandado: qué, cuánto y para cuándo.", "tal:filmar"],
  ["todo", "cabeza", "Quererlo todo a la vez", "Casa, pareja, cuerpo, negocio e inglés, desde el lunes.", "Las metas pelean por el mismo tiempo y la misma energía. Ninguna gana.", "Escoge una para estos noventa días. Las demás hacen fila.", "tool:valores"],
  ["sonar", "cabeza", "Soñar y quedarte ahí", "Una hora viendo casas en el celular. Cero llamadas.", "La fantasía bonita relaja el cuerpo, como si ya hubiera pasado.", "Por cada minuto de sueño, un movimiento de dos minutos.", "t:choque"],
  ["ajeno", "cabeza", "Perseguir el deseo de otro", "Lo quieres para que tu familia, tu ex o tus seguidores lo vean.", "Cuando la razón es de afuera, se acaba la gasolina al primer tropiezo.", "Pregúntate: si nadie se enterara, ¿lo seguiría queriendo?", "tool:valores"],
  ["cambiar", "cabeza", "Cambiar de deseo cada semana", "El lunes una panadería, el viernes un canal de videos.", "Nunca llegas a la parte en la que empieza a dar resultado.", "Ponle un plazo corto. Hasta esa fecha no cambias. Ese día decides.", "t:prueba7"],
  ["nopuedo", "cabeza", "Darle el volante al «yo no puedo»", "«Eso es para otra gente.» Y ni preguntas.", "Si das el no por hecho, no haces la llamada que podía ser un sí.", "Cambia «no puedo» por «todavía no sé cómo». Busca a alguien que ya lo hizo.", "tal:excepcion"],
  ["apretar", "animo", "Apretar", "Revisas cada diez minutos. Si no llega esta semana, es que todo se dañó.", "La urgencia estrecha la mirada y te hace aceptar malos tratos.", "Pon una hora al día para revisar. El resto del tiempo, vive.", "t:importancia"],
  ["llegue", "animo", "Tenerle miedo a que sí llegue", "Casi cierras el negocio y dejas de contestar.", "Lo que quieres también trae cambios: más trabajo, más ojos, alguien que se aleja.", "Escribe qué cambiaría si llega y cómo lo cuidarías.", "m:sabotaje"],
  ["comparar", "animo", "Compararte todo el día", "Ves el viaje de tu prima y tu avance te parece basura.", "Comparas tu ensayo con la función de otro.", "Pregúntale qué hizo, o silencia esa cuenta un mes. Mídete con tu mes pasado.", "tool:marcador"],
  ["rencor", "animo", "Gastarte la energía en un rencor", "Antes de dormir ensayas lo que le dirías a esa persona.", "La cabeza ocupada en una pelea vieja no ve la puerta nueva.", "Dale un lugar y una hora. Suelta lo que puedas, sin obligarte a volver.", "p:soltar"],
  ["culpa", "animo", "Culparte por no desear bien", "«No llegó porque dudé el martes.»", "Es falso y te quita las ganas de intentar otra vez.", "Cambia «vibré mal» por «¿qué pruebo distinto?».", "l:n9"],
  ["esperar", "manos", "Esperar una señal para moverte", "Números repetidos, el momento perfecto, la luna, el lunes.", "Las señales no llenan formularios. Mientras esperas, pasa el plazo.", "Haz hoy la pieza de dos minutos. Esa es la señal.", "tal:sientonces"],
  ["sinhora", "manos", "Dejarlo sin día ni hora", "«Esta semana llamo.» Van cinco semanas.", "Lo que no tiene hora compite con todo, y pierde.", "Escribe: «el jueves a las nueve, en la cocina, llamo a…».", "t:sientonces"],
  ["sinmedir", "manos", "No medir", "Sientes que no avanzas, o que vas volando. No sabes.", "Sin un número, decides según el ánimo del día.", "Un número por semana, siempre el mismo.", "tool:marcador"],
  ["nopedir", "manos", "No pedirlo", "Tu jefa no sabe que quieres el puesto. Tú crees que se nota.", "La gente no lee la mente. Casi todo llega por las manos de alguien.", "Pídele una cosa concreta a una persona, esta semana.", "tal:pedir"],
  ["primerno", "manos", "Rendirte al primer no", "Una entrevista mala, y guardas la hoja de vida seis meses.", "Un no es un dato sobre una puerta, no sobre ti.", "Pregunta qué faltó. Decide desde antes cuántos intentos vas a hacer.", "esc:no"],
  ["cansancio", "manos", "Querer construir sin descansar", "Duermes cinco horas y te exiges como si fueran ocho.", "Con sueño decides peor y todo parece más grave.", "Duerme primero. Pon el paso importante en tu mejor hora del día.", "l:n5"],
  ["aplauso", "afuera", "Contarlo solo para que te aplaudan", "Ya recibiste veinte felicitaciones. Todavía no has empezado.", "A veces el aplauso se siente como si ya lo hubieras hecho, y baja el esfuerzo.", "Cuéntaselo a una persona que te pregunte el viernes: «¿lo hiciste?».", "l:n8"],
  ["casa", "afuera", "Tener la casa en contra", "Quieres leer, y el celular duerme en tu almohada.", "Cada día gastas fuerza en resistir lo que podrías quitar.", "Esconde lo que te jala. Deja a la vista lo que quieres hacer.", "tool:radar"],
  ["trampa", "afuera", "Querer mandar en otra persona, o pasar por encima", "«Que deje a su pareja.» «Que quiten a Marta para que me den el puesto.»", "No decides por otros. Y lo que empieza con trampa se cuida con miedo.", "Vuelve a escribirlo sin mandar en nadie: ¿qué haces tú?", "l:n2"],
  ["magia", "afuera", "Pagar por magia", "Rituales caros, cursos que prometen dinero, préstamos «porque ya viene».", "Se va la plata que era para la primera pieza. En un estudio, quienes más creían en atraer el éxito reportaban más quiebras y estafas.", "Pregunta: «¿qué voy a hacer distinto cada día?». Si no hay respuesta, no pagues.", "esc:milagro"]
];
/* Miedos que circulan y no frenan nada. */
const MX_NOFRENA = [
  ["Tener un pensamiento malo", "Todos los tienen. Un pensamiento no cancela nada. Pelear con él lo hace volver más."],
  ["Estar triste o con rabia", "No espantas lo bueno por sentir. Puedes llorar y mandar la hoja de vida el mismo día."],
  ["Dudar", "Se puede avanzar con dudas. Lo que frena es dejar de moverte por ellas."],
  ["No ver imágenes", "Hay gente que no ve nada al cerrar los ojos. Usa palabras, sonidos o un dibujo."],
  ["Saltarte un día", "Un día no rompe nada. Sigue al siguiente, sin castigo."],
  ["Que alguien te tenga envidia", "La envidia de otro no mueve tus cosas. Si te trata mal, pon un límite. Eso sí cuenta."]
];

MX.push(
  { id: "n10", part: "manifestar", lv: 2, n: "SPEC: escoge, proyecta, espera, recibe", icon: "crown", mins: 12,
    idea: "Helene Hadsell fue una ama de casa de Texas que se volvió famosa por ganar concursos. Resumió su forma de pensar en cuatro letras: escoge lo que quieres, míralo hecho, espéralo con calma y recíbelo. En español se conoce también como SPER.",
    ex: "Lo que casi nadie cuenta: pasó unos diez años sin ganar casi nada, tomó un curso para escribir mejor y después mandó frases trabajadas, con chiste. Cuando ganó una casa, había cerca de un millón y medio de participaciones. La de ella estaba en el correo.",
    know: ["Escoger una meta clara y exigente ayuda. Está muy comprobado.", "Que ganara todos los concursos es lo que decía su publicidad. No está comprobado.", "Sus cuatro letras funcionan mejor con una quinta cosa: el paso de mañana. Por eso va dentro de la P."],
    do: { t: "Haz tu primer SPEC", st: [["Escoge algo pequeño para la primera vez", "Que pueda pasar en un mes."], ["Llena las cuatro letras", "Una pantalla por letra."], ["Haz hoy el paso que escribiste", "Aunque sean dos minutos."], ["Vuelve mañana", "La ficha te guarda las cuatro tareas del día."]], f: [], tool: "spec" },
    sc: { q: "Hiciste tu SPEC para conseguir una bicicleta. A la semana no ha pasado nada.", o: [["La imaginas con más fuerza, dos horas al día.", 0, "Más sueño no es más avance. Eso baja las ganas de moverte."], ["Lo dejas: «esto no sirve».", 1, "Quizá no sirva así. Pero todavía no sabes qué pieza faltó."], ["Miras qué hiciste en la semana y cambias una cosa: preguntas en dos talleres.", 2, "La imagen se queda. Lo que cambia es el movimiento."]] },
    ap: [["Con un trabajo", "S: cargo, zona y sueldo. P: tu primer lunes. E: dos hojas de vida al día. R: la llamada, y a quién invitas."], ["Con un examen", "S: la nota. P: el salón y tú leyendo con calma. E: cuarenta minutos diarios. R: celebrar y anotar qué te sirvió."], ["Con la paz en la casa", "S: una cena sin gritos el viernes. P: la mesa. E: hablar bajito toda la semana. R: agradecérselo a todos."]],
    mi: "Escribe las cuatro letras en un papel y pégalo donde te vistes. Haz hoy la E: cinco minutos de respiración y un gesto.", ev: "N3", src: ["Helene Hadsell, «The Name It and Claim It Game» (1971 y ediciones posteriores); el resumen es nuestro", "Locke y Latham (2002): metas claras", "Pham y Taylor (1999): imaginar el camino o solo la nota"] },
  { id: "n11", part: "manifestar", lv: 2, n: "Esperar sin quedarte quieto", icon: "stopwatch", mins: 8,
    idea: "La E es la letra más difícil. Esperar mal es mirar la puerta. Esperar bien es saber que es posible, estar en calma y seguir haciendo tu parte. Es como la semilla: no la desentierras cada día para ver si creció, y tampoco dejas de regarla.",
    ex: "Dos hermanos mandan la misma hoja de vida. Uno abre el correo cuarenta veces y no duerme. El otro lo mira a las seis de la tarde, y en el día manda otras dos. Si los llaman a los dos, ¿cuál llega descansado?",
    know: ["Creer que algo es posible, por cosas que ya has logrado, se asocia con más esfuerzo. Fantasear que llegará, con menos.", "Respirar despacio baja el susto del cuerpo. No cambia el resultado de afuera: te cambia a ti para recibirlo.", "La demora no es una señal de nada. A veces solo es martes y la gente está ocupada."],
    do: { t: "Organiza tu espera", st: [["¿Qué estás esperando?", "Una respuesta, un pago, una persona."], ["Pon una sola hora para revisar", "Y cúmplela."], ["Escoge tu gesto del día", "Pequeño y conectado con lo que quieres."], ["Escribe tu «si pasa, entonces»", "Para cuando llegue la ansiedad."], ["Respira en cuadro", "Cuatro, cuatro, cuatro y cuatro."]], rs: "sx_box", f: [["espero", "Estoy esperando…", "La respuesta del arriendo"], ["hora", "Reviso solo a las…", "Seis de la tarde"], ["gesto", "Mi gesto de cada día", "Empacar una caja"], ["si", "Si me entra el afán, entonces…", "Camino una cuadra y vuelvo a lo que estaba haciendo"]] },
    sc: { q: "Te dijeron «te llamamos esta semana». Es jueves y nada.", o: [["Llamas tres veces hoy y escribes «¿?».", 0, "El afán se nota, y te resta."], ["No haces nada: «si es para mí, llega».", 1, "Te cuida de insistir demasiado. Pero la puerta queda en manos del olvido ajeno."], ["El viernes mandas un mensaje corto y sigues con otras dos opciones.", 2, "Calma, dignidad y movimiento. Esa es la E."]] },
    ap: [["Con un mensaje de alguien que te gusta", "Lo mandas una vez. Después, tu día."], ["Con un resultado médico", "Pregunta qué día lo entregan y quién va contigo. La espera se acompaña."], ["Con un negocio que arranca", "Mira las ventas una vez al día y usa lo demás para ofrecer."]],
    mi: "Escoge algo que revisas sin parar. Mañana míralo solo a una hora.", ev: "N2", src: ["Oettingen y Mayer (2002): expectativas y fantasías no son lo mismo", "Zaccaro y otros (2018): respirar despacio", "Helene Hadsell: la respiración y el gesto diario"] },
  { id: "n12", part: "manifestar", lv: 2, n: "Saber recibir", icon: "gift", mins: 7,
    idea: "Hay gente que pide durante años y, cuando llega, lo devuelve. «No era para tanto.» «No se hubieran molestado.» Recibir es una habilidad. Se practica con cosas pequeñas: un cumplido, un café, una mano con las bolsas.",
    ex: "Le dijeron «qué buen trabajo». Contestó: «ay, eso lo hace cualquiera». La jefa le creyó. El proyecto grande se lo dio a otra persona, una que había contestado: «gracias, le puse mucho».",
    know: ["Contarle una buena noticia a alguien que se alegra contigo hace que la disfrutes más.", "Llevar la cuenta de lo que avanzas ayuda a cumplir. Si no lo anotas, la cabeza solo recuerda lo que falta.", "Recibir no es deber. Puedes decir gracias sin prometer nada. Y puedes decir no a un regalo que viene con condiciones."],
    do: { t: "Abre la mano", st: [["Recuerda el último elogio que esquivaste", "¿Qué contestaste?"], ["Escribe la respuesta nueva", "Que empiece con «gracias» y no tenga «pero»."], ["Di cómo vas a saber que llegó lo que quieres", "Una señal que se pueda ver."], ["Decide cómo lo vas a celebrar", "Y con quién."]], f: [["antes", "Contesté…", "Ay, esto es viejísimo"], ["ahora", "Ahora contesto…", "Gracias. Me encanta este vestido"], ["senal", "Voy a saber que llegó cuando…", "Tenga las llaves en la mano"], ["fiesta", "Ese día voy a…", "Cenar en el piso con mi hermana"]] },
    sc: { q: "Tu tía te ofrece pagarte el curso que querías.", o: [["«No, tía, cómo se le ocurre. Yo miro después.»", 1, "Suena educado. Cerraste la puerta que llevabas meses pidiendo."], ["Lo aceptas y no lo vuelves a mencionar.", 0, "Llegó el regalo y nadie recibió las gracias."], ["«Gracias, tía. Me hace muy feliz. ¿Espera algo a cambio? Quiero hacerlo bien.»", 2, "Recibes completo, y dejas claro el trato."]] },
    ap: [["Con un cumplido", "«Gracias.» Punto. Cuenta hasta tres antes de decir algo más."], ["Con ayuda", "Di qué te sirve de verdad: «sí, ¿me recoges a la niña el martes?»."], ["Con dinero", "Recíbelo, apártale su lugar y anótalo. Lo que no tiene lugar se va."]],
    mi: "El próximo elogio que recibas, contéstalo solo con «gracias».", ev: "N2", src: ["Gable y otros (2004): compartir lo bueno", "Harkin y otros (2016): mirar el avance", "Helene Hadsell: la C de «collect», la parte divertida"] },
  { id: "n13", part: "manifestar", lv: 2, n: "Lo que frena que se vuelva real", icon: "lock", mins: 8,
    idea: "Casi nunca falta deseo. Sobra freno. Pedir borroso, quedarse soñando, esperar una señal, no pedirlo, cambiar de idea cada semana. La buena noticia: un freno se puede soltar hoy. Y los pensamientos malos no son un freno.",
    ex: "Llevaba dos años «manifestando» su propio salón de belleza. Hizo la lista. Su freno no era la energía: nunca le había dicho a nadie que buscaba un local. El jueves lo contó en la fila del banco. La señora de adelante tenía uno vacío.",
    know: ["Fantasear sin mirar el obstáculo quita energía.", "Intentar no pensar en algo hace que vuelva más. No hace falta tener la mente limpia.", "Que te feliciten por una meta que no has empezado puede bajar tu esfuerzo. Que alguien te pregunte cómo vas, lo sube."],
    do: { t: "Encuentra tu freno", st: [["Abre la lista de frenos", "Está en esta misma parte, con todos."], ["Marca los tres que más te pasan hoy", "Sin juzgarte. Todos tenemos varios."], ["Escoge uno", "El que te dio un poquito de vergüenza."], ["Escribe qué vas a hacer en su lugar", "Con día y hora."]], f: [["quiero", "Lo que quiero", "Mi propio salón"], ["freno", "Mi freno más grande", "No se lo he dicho a nadie"], ["cambio", "En cambio, voy a…", "Contárselo a tres personas antes del viernes"]] },
    sc: { q: "Estás esperando una beca. Por la mañana piensas: «seguro no me la dan».", o: [["Te asustas: «ya lo dañé con ese pensamiento».", 0, "Un pensamiento no entra en la oficina de becas."], ["Repites cien veces «la beca es mía».", 1, "No hace daño, pero se va la mañana y tu carta sigue sin corregir."], ["«Puede que no. Igual mando hoy la carta corregida.»", 2, "Dejaste pasar el pensamiento e hiciste lo que sí cuenta."]] },
    ap: [["Con la plata", "Busca «pagar por magia» y «no medir»."], ["Con el amor", "Busca «querer mandar en otra persona» y «no pedirlo»."], ["Con un proyecto", "Busca «cambiar cada semana» y «dejarlo sin hora»."]],
    mi: "Escoge un freno de la lista y haz hoy lo que dice en «Haz esto».", ev: "N2", src: ["Kappes y Oettingen (2011): la fantasía quita energía", "Gollwitzer y otros (2009): contar la intención y recibir aplauso", "Wegner (1994): intentar no pensar", "Dixon, Hornsey y Hartley (2023): creer en la manifestación"] }
);
MX.sort((a, b) => MX_PARTS.findIndex(p => p.id === a.part) - MX_PARTS.findIndex(p => p.id === b.part));

MT.push(
  { id: "spec", g: "manifestar", p: "cabeza", n: "SPEC en cinco minutos", icon: "crown", ev: "N3", mins: 5, mod: ["im_process_vs_outcome", "rp_values"],
    w: "Pasar por las cuatro letras de Helene Hadsell en una sola sentada.",
    why: "Ordena lo que sueles hacer mezclado: escoger, imaginar, esperar y recibir. Su autora contaba que así ganaba concursos. Eso es testimonio de ella. Lo que sí tiene estudios es tener una meta clara, ensayar el camino y mirar el avance.",
    when: "Por la mañana, antes de abrir el celular, o cuando un deseo te da vueltas.",
    st: [["S: dilo en una frase", "Qué, cuánto y para cuándo."], ["P: un minuto adentro", "Treinta segundos con lo que quieres ya hecho. Treinta con el paso de hoy."], ["E: tres vueltas de respiración en cuadro", "Cuatro segundos por lado. Si te mareas, respira normal."], ["E: tu gesto del día", "Dilo en voz alta: «hoy voy a…»."], ["R: una cosa que ya llegó", "Nómbrala y di gracias."]],
    say: "Sé qué quiero, sé qué hago hoy, y estoy en paz con el resto.",
    ex: "«Dos alumnos de guitarra antes de marzo.» Se ve afinando para el primero. Respira. Hoy pega un aviso en la panadería. Y da gracias por la guitarra, que fue regalo de su abuelo.",
    no: "No sirve para loterías, para que alguien te ame ni para curar una enfermedad. Con embarazo, problemas del corazón o mareos, no aguantes el aire.",
    src: ["Helene Hadsell: Select, Project, Expect, Collect", "Pham y Taylor (1999); Locke y Latham (2002)"] },
  { id: "cuadrospec", g: "manifestar", p: "cuerpo", n: "Espera en cuatro tiempos", icon: "im_prepare", ev: "N2", mins: 5, mod: ["im_prepare"],
    w: "Bajar el afán mientras llega una respuesta.",
    why: "Hadsell respiraba en cuatro partes iguales antes de imaginar. Respirar despacio ayuda a calmar el cuerpo. Con calma revisas menos, contestas mejor y duermes.",
    when: "Cuando estás a punto de revisar por décima vez.",
    st: [["Siéntate con los pies en el piso", "Suelta los hombros."], ["Entra en cuatro, quieto en cuatro", "Por la nariz, sin apretar la garganta."], ["Sale en cuatro, quieto en cuatro", "Eso es un lado del cuadro completo."], ["Repite cuatro veces", "Cuando el cuerpo afloje, trae tu imagen unos segundos."], ["Suelta la imagen y levántate", "Haz algo con las manos."]],
    say: "Hice lo de hoy. Lo demás puede esperar a las seis.",
    ex: "Tenía el dedo sobre el correo. Dejó el celular boca abajo e hizo cuatro cuadros. Después lavó los platos. La respuesta llegó el lunes, y ese fin de semana existió.",
    no: "Con embarazo, problemas del corazón, de los pulmones o mareos, no aguantes el aire: solo alarga la salida.",
    src: ["Helene Hadsell: respiración antes de imaginar", "Zaccaro y otros (2018)"] },
  { id: "gestodia", g: "manifestar", p: "actos", n: "El gesto que dice «voy en serio»", icon: "ladder", ev: "N3", mins: 3, mod: ["lv_if_then"],
    w: "Demostrarte cada día que no es solo un deseo.",
    why: "Hadsell pedía una pequeña disciplina física mientras uno espera. Nosotros le añadimos una condición: que el gesto acerque la meta. Cada vez que lo haces, tienes una prueba más de que eres alguien que cumple.",
    when: "Todos los días, mientras lo que quieres viene en camino.",
    st: [["Escoge un gesto de menos de diez minutos", "Que empuje la meta, aunque sea un milímetro."], ["Pégalo a algo que ya haces", "«Después del café, escribo a un cliente»."], ["Hazlo aunque no tengas ganas", "Sobre todo ese día."], ["Márcalo", "Una raya en el calendario."], ["Si fallas, vuelve al siguiente", "Sin doblar la tarea para castigarte."]],
    say: "Esto es pequeño, y es mío.",
    ex: "Quería vivir en otra ciudad. Su gesto: cada noche, una prenda que no usa a la caja de venta. En dos meses pagó el pasaje con la ropa.",
    no: "No dejes de comer, de dormir ni de tomar una medicina como sacrificio. Eso no acerca nada.",
    src: ["Helene Hadsell: el gesto diario", "Gollwitzer y Sheeran (2006): planes «si pasa, entonces»"] },
  { id: "buscafreno", g: "manifestar", p: "cabeza", n: "¿Cuál es el freno?", icon: "search", ev: "N2", mins: 4, mod: ["im_what_if"],
    w: "Saber por qué algo no avanza, sin culparte.",
    why: "Cuando no pasa nada solemos desear más fuerte. Es como acelerar con el freno de mano puesto. Cuatro preguntas cortas muestran dónde está trabado.",
    when: "Cuando llevas más de dos semanas en el mismo punto.",
    st: [["¿Está claro?", "Dilo en diez palabras. Si no puedes, ahí está."], ["¿Estoy en calma?", "Si revisas sin parar o te da miedo que llegue, ahí está."], ["¿Me moví esta semana?", "Cuenta actos, no pensamientos."], ["¿Mi casa y mi gente ayudan?", "¿Quién lo sabe? ¿Qué me distrae?"], ["Suelta un solo freno hoy", "El primero que salió."]],
    say: "No me falta desearlo más. Me falta soltar esto.",
    ex: "Claro, sí. En calma, sí. ¿Se movió? Cero llamadas en veinte días. Ese era. Llamó a las cuatro.",
    no: "A veces no hay freno: hay mala suerte, una crisis o una puerta cerrada. Eso no es culpa tuya.",
    src: ["Lista propia, armada con los estudios de la lección «Lo que frena que se vuelva real»"] }
);
Object.assign(MT_EJ, {
  spec: "Antes de una entrevista. S: «quiero que me llamen a la segunda vuelta». P: se ve saludando sin prisa y, hoy, planchando la camisa. E: tres cuadros y repasar dos respuestas. R: «gracias por esta cita; hace un mes no tenía ninguna».",
  cuadrospec: "En la sala de espera. El banco iba a decidir el préstamo. Puso los pies en el piso e hizo cuatro vueltas. Cuando dijeron su nombre, le salió la voz de siempre.",
  gestodia: "Para un idioma. Quiere trabajar en un hotel. Cada día, mientras hierve el agua, le cuenta en inglés a la estufa qué va a cocinar. Lleva cincuenta y dos días.",
  buscafreno: "Con una venta de postres. Claro, sí: diez pedidos por semana. Calma, sí. Movimiento, también. ¿Quién lo sabe? Solo su mamá. Esa tarde subió la primera foto."
});

Object.assign(MX_EJ, {
  n10: [
    ["La matrícula", "S: «cubrir la matrícula antes del 15 de enero». P: se ve con el recibo pagado y, mañana, en la fila de la oficina de becas. E: cada noche, una página de los papeles. R: no salió la beca completa. Salió la mitad, y la otra mitad fue en cuotas. La recibió igual."],
    ["El grupo de música", "Cuatro amigos hicieron un solo SPEC: «tocar en la plaza en agosto». El gesto diario era ensayar veinte minutos. En julio les dijeron que no. En agosto tocaron en un matrimonio, y les pagaron."],
    ["El que se saltó la S", "Imaginaba, respiraba y agradecía. Le preguntaron qué quería. «Pues… estar mejor.» Volvió a la primera letra. Tardó una tarde entera. Era pintar otra vez."]
  ],
  n11: [
    ["La cuenta de cobro", "Antes miraba el banco veinte veces. Ahora lo mira a las cinco. Si el viernes no está, manda un mensaje con la fecha. El resto de la semana trabaja."],
    ["La prueba de embarazo del mes", "Cada mes era una montaña rusa. Escogieron un solo día para hacer la prueba, y un plan bonito para esa noche, diera lo que diera. Siguen en tratamiento. Volvieron a reírse."],
    ["El jardín", "Sembró tomates con su nieto. Él quería desenterrar la semilla para ver. «Le echamos agua y la dejamos trabajar», le dijo ella. Eso es la E."]
  ],
  n12: [
    ["El ascensor", "«Qué bien te ves.» Sintió el «ay, no» en la garganta. Dijo «gracias». Siete pisos en silencio, sonriendo."],
    ["La mudanza", "Siempre decía «no te preocupes, yo puedo». Esta vez dijo: «sí, ¿puedes traer cinta y quedarte una hora?». Terminaron a las ocho, comiendo empanadas en el piso."],
    ["El regalo con anzuelo", "Un conocido le ofreció un celular nuevo. «¿Y qué esperas de mí?», preguntó. Hubo risa nerviosa. «Entonces no, gracias.» Recibir también es escoger."]
  ],
  n13: [
    ["El libro eterno", "Llevaba seis años «escribiendo» una novela. Marcó tres frenos: sin hora, sin medir y cambiar de idea. Escogió la hora: seis de la mañana, trescientas palabras. En octubre tenía un borrador malo y completo."],
    ["La pareja ideal", "Tenía una lista de cuarenta cualidades. Su freno: no salía de la casa. Aceptó una invitación al mes. La lista quedó en cuatro."],
    ["El ritual de los tres pagos", "Pagó dos. Antes del tercero se hizo la pregunta: «¿qué hago distinto cada día?». Nada. Con esa plata compró el horno usado que llevaba un año «pidiendo»."]
  ]
});
Object.assign(MX_DES, {
  n10: ["Escribe en una frase lo que quieres: qué, cuánto y para cuándo.", "Haz las cuatro letras tres mañanas seguidas, en cinco minutos.", "Haz un SPEC de treinta días con algo que te importe y un gesto diario. Al final, cuéntale a alguien qué llegó y qué no."],
  n11: ["Hoy revisa una sola vez eso que miras todo el tiempo.", "Tres días con una hora fija para revisar y un gesto diario.", "Escoge algo que llevas esperando más de un mes. Pregunta con calma en qué va y abre, a la vez, otra opción."],
  n12: ["Contesta el próximo elogio solo con «gracias».", "Acepta una ayuda que normalmente rechazas. Di qué necesitas exactamente.", "Durante una semana, anota cada noche algo que te dieron: una puerta, un consejo, un café. El último día, agradécele a una de esas personas."],
  n13: ["Marca en la lista los tres frenos que más te pasan.", "Suelta uno hoy. Solo uno, con hora.", "Pídele a alguien de confianza que te diga cuál freno te ve. Escucha sin defenderte y cámbialo una semana."]
});

MX_TALLER.push(
  { id: "spec4", n: "De un deseo a las cuatro letras", icon: "crown", d: "Te dan un deseo suelto y tú lo pasas por S, P, E y R.", q: "¿Cómo quedan las cuatro letras?",
    ck: ["La S se puede comprobar: qué, cuánto y cuándo", "La E trae un gesto de cada día", "La R dice cómo sabrás que llegó"], L: [
      ["«Quiero viajar.»", "S: cuatro días en la playa en julio, con mi hijo. P: él corriendo a la orilla, y mañana yo preguntando precios. E: cada domingo aparto un poco. R: la foto de los dos con los pies mojados."],
      ["«Quiero un mejor trabajo.»", "S: auxiliar contable, a menos de una hora de mi casa, antes de mayo. P: mi primer lunes, y esta tarde corrigiendo mi hoja de vida. E: dos solicitudes al día. R: la firma. Invito a mi papá a almorzar."],
      ["«Quiero bajar el estrés.»", "S: dormir siete horas, cinco noches por semana, este mes. P: la habitación oscura, y hoy el celular cargando en la sala. E: cuadro de respiración a las diez. R: llegar al viernes sin dolor de cabeza."],
      ["«Quiero tener más amigos.»", "S: dos personas con las que pueda tomarme un café, para diciembre. P: la mesa y la risa, y el sábado yo saludando primero en la clase de baile. E: un mensaje al día. R: que una de las dos me invite a mí."],
      ["«Quiero un carro.»", "S: un carro usado que prenda bien, antes de octubre. P: llevo a mi mamá al control, y mañana pregunto a dos mecánicos. E: vendo una cosa por semana. R: las llaves en la mano. La primera vuelta es con ella."],
      ["«Quiero vender lo que hago.»", "S: diez velas vendidas antes de fin de mes. P: la bolsa vacía al volver de la feria, y hoy tomo tres fotos. E: ofrezco a una persona cada día. R: la venta diez. Regalo la once a quien me compró primero."],
      ["«Quiero llevarme bien con mi hermano.»", "S: hablar una vez por semana, sin pelear. Eso depende de mí a medias. P: los dos riéndonos en el teléfono, y hoy le mando una foto vieja. E: no toco el tema de la herencia por chat. R: que una conversación termine bien."],
      ["«Quiero aprender algo nuevo.»", "S: tocar tres canciones en el piano para el cumpleaños de mi abuela. P: ella cantando, y hoy consigo un teclado prestado. E: quince minutos después de comer. R: su cara ese día, salga como salga."]
    ] },
  { id: "mientras", n: "¿Qué haces mientras llega?", icon: "stopwatch", d: "Esperar bien: calma, una hora para revisar y una pieza en movimiento.", q: "¿Qué haces hoy?",
    ck: ["Baja el afán del cuerpo", "Hay un acto que depende de ti", "No persigues ni te escondes"], L: [
      ["Hiciste una entrevista el lunes. Es miércoles y miras el teléfono cada cinco minutos.", "Lo dejo en la cocina y lo miro a las seis. Hago cuatro cuadros de respiración y mando otra hoja de vida. El viernes escribo una línea para preguntar."],
      ["Le escribiste a alguien que te gusta y no contesta hace dos días.", "Ya lo dije una vez, y fue bonito. No mando otro. Esta tarde juego fútbol y el sábado acepto el plan de mis amigos."],
      ["Publicaste tu apartamento en venta. Un mes, dos visitas.", "Pregunto a las dos visitas qué no les gustó. Cambio las fotos hoy con luz de mañana. Miro los mensajes una vez al día."],
      ["El banco está estudiando tu crédito. Te dijeron «ocho días».", "Anoto la fecha y no llamo antes. Mientras tanto hago la cuenta de qué pasa si dicen que no. Eso me deja dormir."],
      ["Esperas los resultados de un examen de admisión.", "Salen el veinte. Hasta ese día, una caminata diaria y averiguar la segunda opción. Le pido a mi hermana que los abramos juntos."],
      ["Tu negocio lleva tres semanas abierto y hoy no entró nadie.", "Respiro antes de decidir nada. Salgo con diez muestras a la cuadra de al lado y apunto quién preguntó."],
      ["Tu amiga está brava y te pidió tiempo.", "Le escribo una sola vez: «tómate el que necesites, aquí estoy». No insisto. Pienso qué parte me toca y cómo la voy a decir."],
      ["Empezaste a hacer ejercicio hace quince días y el espejo está igual.", "El espejo todavía no sabe. Anoto cuántas veces subí las escaleras sin parar. Hoy toca, y voy."]
    ] },
  { id: "destrabar", n: "Encuentra el freno y suéltalo", icon: "lock", d: "Lee la escena, nombra qué la está frenando y di qué harías distinto.", q: "¿Cuál es el freno y qué harías?",
    ck: ["Nombra un freno concreto", "No le echa la culpa a «la energía»", "El cambio tiene día, hora o persona"], L: [
      ["Hace dos años quiere poner una cafetería. Tiene un tablero lleno de fotos y ninguna cuenta hecha.", "Freno: soñar y quedarse ahí. El sábado a las diez va a una cafetería del barrio y pregunta cuánto costó montarla."],
      ["Dice que quiere pareja. Cuando alguien le gusta, espera a que «se dé solo».", "Freno: no pedirlo. Esta semana le dice a la persona de la clase: «¿te tomas un café conmigo el jueves?»."],
      ["Quiere ahorrar. Cada mes siente que no avanza, pero no sabe cuánto tiene.", "Freno: no medir. Hoy anota el número. Y cada viernes a las ocho lo vuelve a mirar."],
      ["Va a pagar un curso de «abundancia cuántica» con la tarjeta, porque la oferta vence hoy.", "Freno: pagar por magia, con prisa encima. No paga hoy. Con esa plata compra los materiales de su primer pedido."],
      ["Empezó inglés, guitarra, gimnasio y un pódcast el mismo lunes. El jueves no hizo nada.", "Freno: quererlo todo. Se queda con uno por noventa días, a las siete de la mañana. Los otros van a una lista."],
      ["Un pensamiento le dice «te va a ir mal», y cancela la presentación para no atraer algo malo.", "Freno: creer que pensar atrae. La presentación sigue en pie. Ensaya dos veces hoy con su hermano."],
      ["Contó a todos que va a correr una carrera. Recibió treinta corazones. No ha salido a trotar.", "Freno: el aplauso adelantado. Le pide a su vecina que lo espere en la puerta mañana a las seis."],
      ["Quiere el puesto de coordinación y reza para que echen a la persona que lo tiene.", "Freno: mandar en la vida de otro. Cambia el pedido: «quiero coordinar un equipo». El lunes le pregunta a su jefa qué le falta."]
    ] }
);
MX_ESC.push(
  { id: "llego", n: "Cuando por fin llega", icon: "gift", d: "Te llaman para darte lo que pediste. Y una parte de ti quiere salir corriendo.", L: [
    ["«Hola, te llamamos para contarte que el puesto es tuyo.»", "¿Yo? ¿Seguro? ¿No había nadie mejor?", "Qué alegría. Muchas gracias por contar conmigo.", "Recibe primero. Las preguntas vienen después."],
    ["«La verdad, tu propuesta fue la mejor.»", "Ay, no, la hice a la carrera.", "Gracias. Le dediqué varias noches, me alegra que se note.", "No te achicas ni te inflas. Dices la verdad."],
    ["«Empiezas el lunes. ¿Te sirve el sueldo del que hablamos?»", "Sí, sí, lo que sea.", "Me interesa mucho. ¿Me lo envías por escrito, con horario y sueldo, y te confirmo mañana?", "Recibir no es decir sí a todo. Se puede estar feliz y leer con calma."],
    ["Cuelgas. Adentro, una voz: «Se van a dar cuenta de que no sabes».", "Tiene razón. Mejor llamo y digo que no.", "Puede que me falte aprender. Por eso empiezo el lunes y no ayer. Hoy celebro.", "El susto es normal cuando algo crece. Lo llevas contigo; no maneja."]
  ] },
  { id: "animador", n: "«Eso ya es mío»", icon: "sparkles", d: "Un amigo quiere renunciar mañana porque «ya lo manifestó». Ayúdalo sin apagarle el sueño.", L: [
    ["«¡Mañana renuncio! Ya visualicé mi negocio. El dinero viene en camino.»", "¿Estás loco? Vas a quebrar.", "Se te ve la emoción. Cuéntame, ¿cómo es ese negocio un martes cualquiera?", "Entras por el sueño. Si empiezas peleando, cierra los oídos."],
    ["«Vendo camisetas, tengo local, todos me compran. Lo siento en el cuerpo.»", "Sentir no paga el arriendo.", "Me gusta. ¿Ya vendiste alguna? ¿Cuántas al mes necesitas para vivir?", "Preguntas por la pieza que falta, sin burlarte de la imagen."],
    ["«No seas negativo, que me bajas la vibración.»", "Pues haz lo que quieras.", "Quiero que te salga. Por eso pregunto. Si algo se complica en el segundo mes, ¿qué harías?", "Mirar el obstáculo no es mala energía. Es parte de lo que mejor funciona."],
    ["«Mmm… no lo había pensado. Vender, vender, no he vendido.»", "¿Ves? Te lo dije.", "Vendamos veinte este mes, con tu trabajo puesto. Yo te compro la primera. ¿De qué color hay?", "Le cuidas el sueño y le pones un primer paso. Eso hace un amigo."]
  ] }
);
MX_RETOS.push(
  { id: "spec1", lv: 1, n: "Las cuatro letras en un día", icon: "crown", d: "Un SPEC completo con algo pequeño, de la mañana a la noche.", st: ["Escoge algo que pueda pasar hoy: un café con alguien, terminar un pendiente, una hora de silencio. Dilo exacto al despertar. Míralo hecho un minuto. Haz tu movimiento antes del mediodía. En la noche, recibe lo que haya llegado y anótalo."], win: "¿Cuál letra te costó más: escoger, proyectar, esperar o recibir?" },
  { id: "gracias1", lv: 1, n: "Un día diciendo solo «gracias»", icon: "gift", d: "Recibe sin esquivar.", st: ["Cada vez que alguien te dé algo, un cumplido, un asiento o una ayuda, di «gracias» y nada más. Sin «no era necesario», sin «ay, no». Cuenta cuántas fueron."], win: "¿Cuántas cosas te dieron hoy que normalmente no ves?", lim: "Puedes decir que no a lo que no quieres. Recibir no te obliga a nada." },
  { id: "espera3", lv: 2, n: "Tres días sin mirar la puerta", icon: "stopwatch", d: "Para algo que revisas a cada rato.", st: ["Escoge qué dejas de perseguir y a qué hora lo miras. Cuenta cuántas veces te dieron ganas.", "Cada vez que te den ganas, haz un cuadro de respiración y mueve algo: una llamada, una caja, un plato.", "Abre otra opción. Una segunda puerta le quita peso a la primera."], win: "¿Qué hiciste con el tiempo que antes gastabas en revisar?", lim: "No aplica a algo urgente de salud, de seguridad o de alguien que depende de ti. Eso sí se mira." },
  { id: "frenos3", lv: 2, n: "Tres días sin freno de mano", icon: "lock", d: "Un freno por día, con un cambio pequeño.", st: ["Abre la lista de frenos y marca los tuyos. Suelta hoy el más fácil.", "Ve por el que más te pasa. Haz lo que dice en «Haz esto», con hora.", "Cuéntale a alguien que no te aplauda sino que te pregunte. Quedan en hablar en una semana."], win: "¿Cuál freno era más viejo de lo que creías?" },
  { id: "spec7", lv: 3, n: "Siete días de SPEC", icon: "crown", d: "Un deseo, cuatro letras y una semana entera.", st: [
    "S. Escribe diez deseos, escoge uno y dilo en menos de quince palabras, con fecha.",
    "S otra vez. Pregunta tres veces «¿para qué?». Corrige la frase si hace falta.",
    "P. Un minuto con lo que quieres ya hecho y un minuto con el paso de hoy. Haz ese paso.",
    "P con freno. Imagina qué se puede complicar y escribe tu «si pasa, entonces».",
    "E. Cinco minutos de respiración en cuadro y tu gesto del día. Revisa una sola vez.",
    "E en la calle. Pídele una cosa concreta a una persona.",
    "R. Anota todo lo que llegó, aunque sea una respuesta o una idea. Da las gracias a alguien. Decide: ¿sigues, giras o sueltas?"
  ], win: "¿Qué se movió esta semana que hace siete días estaba quieto?", lim: "Es una semana para poner algo en marcha. No promete que llegue en siete días." }
);
Object.assign(MX_LINK, { n10: "spec4", n11: "mientras", n12: "pedir", n13: "destrabar" });
Object.assign(MX_LINK_ESC, { n10: "animador", n11: "no", n12: "llego", n13: "animador" });

MX_GYM.push({ id: "spec", n: "SPEC", icon: "crown", L: [
  ["S: diez y uno", 3, "Escribe diez cosas que quieres. Tacha nueve. Lee en voz alta la que quedó."],
  ["S: el mandado", 2, "Explica lo que quieres como si mandaras a alguien a comprarlo. ¿Traería lo correcto?"],
  ["P: ya te estás mojando", 2, "Imagina algo que quieres, ya hecho. Nada de «casi». Añade un sonido y algo que tocas."],
  ["P: la película de mañana", 2, "Mira tu próximo paso de principio a fin, con la parte incómoda. Termina cuando lo haces, no cuando sale bien."],
  ["E: cuatro cuadros", 2, "Entra en cuatro, quieto en cuatro, sale en cuatro, quieto en cuatro. Cuatro veces. Si te mareas, respira normal."],
  ["E: contéstale a la duda", 1, "Di la duda en voz alta. Contéstale: «puede ser; igual hago lo de hoy». Y hazlo."],
  ["R: gracias y punto", 1, "Di «gracias» frente al espejo, sin «pero» y sin bajar la mirada. Tres veces, cada vez más despacio."],
  ["R: inventario de llegadas", 4, "Escribe cinco cosas que hoy tienes y que hace cinco años querías."]
] });
MX_WORLD.find(g => /cuidado/.test(g.g)).L.push(["Inglés", "Select, Project, Expect, Collect", "selékt, proyékt, expékt, kolékt", "SPEC, el método de Helene Hadsell, famosa por ganar concursos. En español también lo llaman SPER.", "Escoger una cosa exacta, estar en calma y saber recibir.", "Que ganara todo es testimonio y publicidad. Y ella sí enviaba sus participaciones.", "l:n10"]);
MX_BOOKS.push({ g: "Hoy", n: "«The Name It and Claim It Game»", who: "Helene Hadsell, Texas, 1971", idea: "Escoge lo que quieres, míralo hecho, espéralo con calma y ve a recogerlo.", use: "Copia las cuatro letras y también su oficio: escribió, corrigió y mandó sus respuestas durante años.", go: "l:n10" });

/* ---------- Páginas ---------- */

function mxSpecPage(ws) {
  const li = (L, c) => `<ul class="mi-list ${c}">${L.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  ws.innerHTML = `<div class="mi mx">${miBack("p:manifestar", "Manifestar en serio")}
    <header class="pl-head"><h2>El método SPEC, paso a paso</h2><p>Cuatro letras de Helene Hadsell para pasar de un deseo a tenerlo en la mano. En español también se conoce como SPER: seleccionar, proyectar, esperar y recibir.</p></header>
    ${libOf("xs_spec") ? libHtml(libOf("xs_spec")) : ""}
    <nav class="sp-word" aria-label="Las cuatro letras">${MX_SPEC.map((s, i) => `<button type="button" data-sp="${i}"><b>${s.l}</b><span>${esc(s.n)}</span></button>`).join("")}</nav>
    <div class="row-actions"><button type="button" class="btn-primary" data-mi="tool:spec">Hacer mi SPEC</button>${miReadBtn("Oír los cuatro pasos")}</div>
    ${MX_SPEC.map((s, i) => `<section class="card sp-step" id="sp-${i}" tabindex="-1"><header><b aria-hidden="true">${s.l}</b><div><h3>${esc(s.n)}</h3><p>${esc(s.r)}</p></div></header>
      <ol>${s.st.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
      <p class="fe-ej">${esc(s.ej)}</p>
      <dl class="mx-ap"><div><dt>Qué enseñaba ella</dt><dd>${esc(s.ella)}</dd></div><div><dt>Qué dicen los estudios</dt><dd>${esc(s.aj)}</dd></div><div><dt>Evita</dt><dd>${esc(s.no)}</dd></div></dl>${ptDeepBtn(`sp:${i}`)}</section>`).join("")}
    <section class="mi-cols"><div><h3>De ella sí se sabe</h3>${li(MX_HADSELL.si, "mi-ok")}</div><div><h3>Esto no está comprobado</h3>${li(MX_HADSELL.no, "mi-no")}</div></section>
    <p class="mi-p"><b>Úsalo con cabeza.</b> Sirve para lo que depende de ti, al menos en parte. No es para apostar, ni para que alguien te quiera, ni en lugar de un tratamiento.</p>
    <section><h3 class="mi-h">Practica SPEC</h3><div class="mi-two">${["tal:spec4", "tal:mientras", "esc:llego", "esc:animador", "rt:spec1", "rt:gracias1", "rt:espera3", "rt:spec7"].map(mxGoRow).join("")}</div></section>
    <section><h3 class="mi-h">Ve más adentro</h3><div class="mi-two">${["n10", "n11", "n12"].map(id => { const l = mxOf(id); return miRow(`l:${id}`, l.icon, l.n, `Lección de ${l.mins} minutos, con ejemplos y desafíos.`); }).join("")}${mxGoRow("frenos")}</div></section>
    <p class="mi-dim">Resumen con palabras propias. El método y su nombre son de Helene Hadsell.</p></div>`;
  ws.querySelectorAll("[data-sp]").forEach(b => { b.onclick = () => { sfx("click"); const s = ws.querySelector(`#sp-${b.dataset.sp}`); s.focus({ preventScroll: true }); s.scrollIntoView({ block: "start", behavior: "smooth" }); }; });
  const rd = ws.querySelector(".mi-read");
  if (rd) rd.onclick = () => miRead(MX_SPEC.flatMap(s => [miDot(s.n), s.r, ...s.st]), rd);
}

function mxFrenos() { const D = mxData(); if (!D.frenos || typeof D.frenos !== "object" || Array.isArray(D.frenos)) D.frenos = {}; return D.frenos; }
function mxFrenoPage(ws) {
  ws.innerHTML = `<div class="mi mx">${miBack("p:manifestar", "Manifestar en serio")}
    <header class="pl-head"><h2>Lo que frena que se vuelva real</h2><p>${MX_FRENOS.length} cosas que conviene evitar y qué hacer en su lugar. Marca las que te pasan hoy.</p></header>
    ${libOf("xs_frenos") ? libHtml(libOf("xs_frenos")) : ""}
    <section class="mi-seven mx-seven" id="fr-mine" aria-live="polite"></section>
    ${MX_FR_G.map(([g, n, i]) => `<section><h3 class="mi-h mx-cat">${ico(i)} ${esc(n)}</h3><div class="fr-list">${MX_FRENOS.filter(f => f[1] === g).map(([id, , no, see, why, yes, page]) => `<article class="fr"><h4>${esc(no)}</h4><p class="fr-see">${esc(see)}</p><p><b>Haz esto:</b> ${esc(yes)}</p><details><summary>Por qué frena</summary><p>${esc(why)}</p>${ptDeepBtn(`fr:${id}`)}</details><div class="fr-act"><button type="button" class="mi-tick" data-fr="${id}" aria-pressed="false"><i aria-hidden="true"></i><span>Me pasa</span></button><button type="button" class="mi-link" data-mi="${page}">Practicarlo</button></div></article>`).join("")}</div></section>`).join("")}
    <section><h3 class="mi-h">Esto no lo frena, aunque te lo hayan dicho</h3><dl class="mx-ap">${MX_NOFRENA.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></section>
    <p class="mi-p">A veces haces todo bien y no llega. Hay suerte, hay otras personas y hay cosas injustas. No es que lo hayas deseado mal.</p>
    <section><h3 class="mi-h">Suéltalos practicando</h3><div class="mi-two">${["tal:destrabar", "rt:frenos3", "esc:animador", "spec"].map(mxGoRow).join("")}${miRow("l:n13", mxOf("n13").icon, "La lección completa", "Con ejemplos, una escena para decidir y tres desafíos.")}</div></section></div>`;
  const mine = ws.querySelector("#fr-mine"), show = () => {
    const F = mxFrenos(), L = MX_FRENOS.filter(f => F[f[0]]);
    mine.innerHTML = L.length ? `<h3 class="mi-h">${L.length === 1 ? "Tu freno de hoy" : `Tus ${L.length} frenos de hoy`}</h3>${L.length > 3 ? `<p class="mi-p">Son varios, y es normal. Empieza solo por el primero.</p>` : ""}<ol class="jg-chain">${L.map(f => `<li><b>${esc(f[2])}</b><span>${esc(f[5])}</span></li>`).join("")}</ol>` : `<h3 class="mi-h">¿Cuál es el tuyo?</h3><p class="mi-p">Toca «Me pasa» en los que reconozcas. Aquí te quedará una lista corta con lo que puedes hacer.</p>`;
    ws.querySelectorAll("[data-fr]").forEach(b => { const on = !!F[b.dataset.fr]; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  };
  ws.querySelectorAll("[data-fr]").forEach(b => { b.onclick = () => { const F = mxFrenos(), k = b.dataset.fr; if (F[k]) delete F[k]; else F[k] = today(); sfx("click"); saveSoon(); show(); }; });
  show();
}

/* ---------- Herramienta: mi SPEC ---------- */

const MX_SP_WHO = ["Sobre todo yo", "En parte yo", "Otra persona", "Es pura suerte"];
const MX_SP_TIP = { "Otra persona": "No puedes pedir por la voluntad de alguien. Cambia la frase por lo que haces tú: «invitar a…», «conocer a alguien que…».", "Es pura suerte": "Aquí el método no puede hacer nada, y apostar más tampoco. Escoge algo donde tu esfuerzo cuente." };
const MX_SP_F = [
  [["que", "¿Qué quieres, exactamente?", "Una máquina de coser industrial, usada, antes del 30 de junio"], ["para", "¿Para qué lo quieres?", "Para aceptar pedidos de uniformes"]],
  [["escena", "Ya pasó. ¿Qué ves, qué oyes y qué tocas?", "Suena el motor, huele a aceite y termino el sexto uniforme"], ["paso", "¿Cuál es el paso de mañana?", "A las diez pregunto en la tienda del centro"]],
  [["gesto", "Mi gesto de cada día, mientras llega", "Aparto una prenda para vender"], ["duda", "Cuando dude, me voy a decir…", "Puede ser; igual hago lo de hoy"]],
  [["senal", "¿Cómo voy a saber que llegó?", "La máquina está en mi sala y cosí la primera prenda"], ["recibo", "¿Qué voy a hacer ese día, y con quién?", "Brindar con mi hermana y coserle algo gratis"]]
];
const MX_SP_DAY = [["s", "S", "Leí mi frase en voz alta"], ["p", "P", "Lo vi hecho y miré mi paso de hoy"], ["e", "E", "Respiré e hice mi gesto"], ["r", "R", "Agradecí algo que ya llegó"]];
const MX_SP_END = ["Llegó", "Llegó distinto", "Lo suelto"];

function mxSpecTool(box) {
  const D = mxData(), X = D.spec && typeof D.spec === "object" && !Array.isArray(D.spec) ? D.spec : (D.spec = {});
  if (!Array.isArray(X.L)) X.L = [];
  if (!X.dr || typeof X.dr !== "object") X.dr = {};
  const val = (k) => String(X.dr[k] || "").trim();
  const focus = () => { box.querySelector("[tabindex='-1']")?.focus({ preventScroll: true }); box.scrollIntoView({ block: "start", behavior: "smooth" }); };

  const list = () => {
    const card = (o, i) => {
      const t = o.dia[today()] || {}, n = Object.values(o.dia).filter(x => Object.keys(x).length).length;
      return `<article class="card sp-card"><h3>${esc(o.que)}</h3>${o.para ? `<p>${esc(miDot(o.para))}</p>` : ""}
        ${o.fin ? `<p><b>${esc(o.fin)}</b> · ${esc(miDate(o.ff))}</p><p>${o.fin === "Lo suelto" ? "Soltar también es decidir. Te queda libre la energía para lo que sigue." : `Ahora recíbelo completo${o.recibo ? `: ${esc(miUncap(miDot(o.recibo)))}` : "."}`}</p>` : `
        <dl class="sp-sum">${[["P", o.escena], ["Paso", o.paso], ["E", o.gesto], ["Si dudo", o.duda], ["R", o.senal]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
        <h4 class="mi-h4">Hoy</h4><div class="sp-day">${MX_SP_DAY.map(([k, , txt]) => `<button type="button" class="mi-tick${t[k] ? " on" : ""}" data-day="${i}:${k}" aria-pressed="${!!t[k]}"><i aria-hidden="true"></i><span>${txt}</span></button>`).join("")}</div>
        <p class="mi-dim" data-n="${i}">${spDays(n)}</p>
        <div class="row-actions"><button type="button" class="btn-secondary" data-in="${i}">Entrar un minuto</button><button type="button" class="btn-secondary" data-br>Respirar en cuadro</button></div>
        <label class="mi-lab">Algo que hiciste o que apareció hoy<textarea data-log="${i}" rows="2" maxlength="300" placeholder="Pregunté en dos tiendas. Una me guarda el precio hasta el viernes"></textarea></label><button type="button" class="btn-secondary btn-sm" data-add="${i}">Anotarlo</button>`}
        ${o.log.length ? `<ul class="mi-list mi-ok">${o.log.slice(-6).reverse().map(x => `<li>${esc(x.t)} <small class="mi-dim">${esc(miDate(x.d))}</small></li>`).join("")}</ul>` : ""}
        ${o.fin ? "" : `<p class="mi-lab">¿En qué terminó?</p><div class="mi-chips">${MX_SP_END.map(x => `<button type="button" data-end="${i}">${x}</button>`).join("")}</div>`}
        <button type="button" class="mi-link" data-rm="${i}">Borrar esta ficha</button></article>`;
    };
    const on = Object.values(X.dr).some(Boolean);
    box.innerHTML = `${X.L.length ? "" : `<section class="card"><h3>Cuatro letras, unos cinco minutos</h3><p>Escoges una cosa, la ves hecha, organizas la espera y decides cómo la vas a recibir. Después tienes una ficha con lo de cada día.</p></section>`}
      ${X.L.map(card).join("")}<div class="row-actions"><button type="button" class="${X.L.some(o => !o.fin) && !on ? "btn-secondary" : "btn-primary"}" data-new>${on ? "Seguir donde iba" : X.L.length ? "Hacer otro" : "Empezar por la S"}</button></div>
      ${X.L.filter(o => !o.fin).length > 1 ? `<p class="mi-dim">Tienes varios abiertos. Uno a la vez llega más lejos.</p>` : ""}`;
    box.querySelector("[data-new]").onclick = () => { sfx("click"); step(on ? Math.min(3, X.i || 0) : 0); focus(); };
    box.querySelectorAll("[data-day]").forEach(b => { b.onclick = () => {
      const [i, k] = b.dataset.day.split(":"), o = X.L[i], r = o.dia[today()] || (o.dia[today()] = {}), was = !!r[k];
      if (was) delete r[k]; else r[k] = 1;
      b.classList.toggle("on", !was); b.setAttribute("aria-pressed", !was);
      box.querySelector(`[data-n="${i}"]`).textContent = spDays(Object.values(o.dia).filter(x => Object.keys(x).length).length);
      sfx(was ? "click" : "ok"); saveSoon();
    }; });
    box.querySelectorAll("[data-in]").forEach(b => { b.onclick = () => { sfx("click"); enter(X.L[b.dataset.in], 0, list); }; });
    box.querySelectorAll("[data-br]").forEach(b => { b.onclick = () => rsOpen("sx_box"); });
    box.querySelectorAll("[data-add]").forEach(b => { b.onclick = () => { const x = box.querySelector(`[data-log="${b.dataset.add}"]`), t = x.value.trim(); if (!t) { x.focus(); return; } const o = X.L[b.dataset.add]; o.log = [...o.log, { d: today(), t: t.slice(0, 300) }].slice(-40); persistProgress(); sfx("success"); list(); }; });
    box.querySelectorAll("[data-end]").forEach(b => { b.onclick = () => { const o = X.L[b.dataset.end]; o.fin = b.textContent; o.ff = today(); persistProgress(); sfx("success"); list(); focus(); }; });
    box.querySelectorAll("[data-rm]").forEach(b => { b.onclick = () => { sfx("click"); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "¿Seguro? Toca otra vez"; return; } X.L.splice(Number(b.dataset.rm), 1); persistProgress(); list(); }; });
  };

  /* Un minuto guiado: cada persona avanza a su ritmo. */
  const enter = (o, i, back) => {
    const S = ["Pies en el piso. Suelta el aire despacio.", `Ya pasó: ${miDot(miUncap(o.que))}`, o.escena ? `Entra ahí. ${miDot(o.escena)}` : "¿Qué ves? ¿Qué oyes? ¿Qué tienes en las manos?", "Quédate tres respiraciones. Disfruta.", o.paso ? `Ahora mírate en tu próximo paso: ${miDot(miUncap(o.paso))}` : "Ahora mírate en tu próximo paso, con la parte incómoda incluida.", "Abre la mano. Suéltalo. Ahora deja algo listo para ese paso."], last = i === S.length - 1;
    box.innerHTML = `<section class="tl-stage"><small>${i + 1} de ${S.length}</small><h3 tabindex="-1">${esc(S[i])}</h3><div class="row-actions"><button type="button" class="btn-primary" data-n>${last ? "Listo" : "Seguir"}</button>${last ? "" : `<button type="button" class="btn-secondary" data-x>Salir</button>`}</div></section>`;
    box.querySelector("[data-n]").onclick = () => { sfx(last ? "success" : "click"); if (last) { back(); focus(); } else enter(o, i + 1, back); };
    const x = box.querySelector("[data-x]");
    if (x) x.onclick = () => { sfx("click"); back(); };
    focus();
  };

  const step = (i) => {
    X.i = i;
    const s = MX_SPEC[i];
    box.innerHTML = `<section class="card mx-form sp-form"><ol class="sp-mini" aria-label="Letra ${i + 1} de 4">${MX_SPEC.map((m, k) => `<li class="${k === i ? "on" : k < i ? "done" : ""}">${m.l}</li>`).join("")}</ol>
      <h3 tabindex="-1">${esc(s.n)}</h3><p>${esc(s.r)}</p>
      ${MX_SP_F[i].map(([k, lab, ph]) => miArea(k, X.dr[k], ph, lab)).join("")}
      ${i ? "" : `<p class="mi-lab">¿Quién lo decide?</p><div class="mi-chips">${MX_SP_WHO.map(w => `<button type="button" data-w aria-pressed="${X.dr.quien === w}" class="${X.dr.quien === w ? "on" : ""}">${w}</button>`).join("")}</div><p class="sp-tip" aria-live="polite">${esc(MX_SP_TIP[X.dr.quien] || "")}</p>`}
      ${i === 1 ? `<button type="button" class="btn-secondary" data-in>Entrar un minuto en la escena</button>` : i === 2 ? `<button type="button" class="btn-secondary" data-br>Respirar en cuadro</button><p class="mi-dim">Con embarazo, problemas del corazón o mareos, no aguantes el aire.</p>` : ""}
      <div class="row-actions"><button type="button" class="btn-primary" data-n>${i === 3 ? "Guardar mi SPEC" : `Seguir con la ${MX_SPEC[i + 1].l}`}</button><button type="button" class="btn-secondary" data-b>${i ? "Atrás" : "Salir"}</button></div></section>`;
    box.querySelectorAll("[data-txt]").forEach(x => { x.oninput = () => { X.dr[x.dataset.txt] = x.value; saveSoon(); }; });
    box.querySelectorAll("[data-w]").forEach(b => { b.onclick = () => { X.dr.quien = b.textContent; box.querySelectorAll("[data-w]").forEach(o => { const on = o === b; o.classList.toggle("on", on); o.setAttribute("aria-pressed", on); }); box.querySelector(".sp-tip").textContent = MX_SP_TIP[X.dr.quien] || ""; sfx("click"); saveSoon(); }; });
    box.querySelector("[data-in]")?.addEventListener("click", () => { sfx("click"); enter({ que: val("que"), escena: val("escena"), paso: val("paso") }, 0, () => step(1)); });
    box.querySelector("[data-br]")?.addEventListener("click", () => rsOpen("sx_box"));
    box.querySelector("[data-b]").onclick = () => { sfx("click"); if (i) { step(i - 1); focus(); } else list(); };
    box.querySelector("[data-n]").onclick = () => {
      if (!val("que")) { if (i) step(0); toast("Falta la S", "Escribe qué quieres para seguir.", "", "crown"); box.querySelector("[data-txt=que]").focus(); return; }
      if (i < 3) { sfx("click"); step(i + 1); focus(); return; }
      const o = { d: today(), dia: {}, log: [], quien: X.dr.quien || "" };
      MX_SP_F.flat().forEach(([k]) => { o[k] = val(k).slice(0, 300); });
      X.L = [o, ...X.L].slice(0, 20); X.dr = {}; X.i = 0;
      persistProgress(); sfx("success");
      toast("Tu SPEC está listo", o.paso ? `Lo próximo: ${miUncap(o.paso)}` : "Vuelve cada día y marca las cuatro letras.", "", "crown");
      list(); focus();
    };
  };
  list();
}
function spDays(n) { return n ? `Llevas ${n} ${n === 1 ? "día" : "días"} con esta ficha.` : "Marca lo que vayas haciendo. No tienen que ser las cuatro."; }
