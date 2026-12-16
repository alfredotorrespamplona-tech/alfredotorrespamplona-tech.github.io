/* ---------- Trucos: códigos como los de un videojuego, pero para la vida real ----------
   Cada código abre una jugada concreta y probada que mueve algo en el mundo: dinero, cosas, tiempo, energía, gente o problemas.
   Nada aparece por pensarlo. c categoría, code código, n nombre, get qué aparece, gain lo que suma en el tablero, t cuánto toma,
   ev respaldo (N1 mucho, N2 bastante, N3 útil y poco estudiado), why por qué funciona, st pasos, say guion para copiar, lim límite, src fuente.
   Educación general: no es asesoría financiera ni médica. */

const TR_CATS = [
  { id: "dinero", n: "Dinero", icon: "rp_money_habits", color: "#4fd37a" },
  { id: "cosas", n: "Cosas que quieres", icon: "package", color: "#ffb03a" },
  { id: "tiempo", n: "Tiempo", icon: "stopwatch", color: "#6ec8ff" },
  { id: "salud", n: "Salud y armadura", icon: "heart", color: "#ff7b8f" },
  { id: "gente", n: "Respeto y contactos", icon: "globe", color: "#b59bff" },
  { id: "lios", n: "Quitar estrellas de búsqueda", icon: "star", color: "#ffd75e" }
];

const TR_RULES = [
  ["La materia se mueve con cuatro cosas", "Manos, palabras, acuerdos y tiempo. Todo truco usa al menos una."],
  ["Cada truco gasta algo", "Una hora, un poco de energía o un momento de pena. Ese es su precio."],
  ["Sube tus probabilidades, no las garantiza", "Si no sale a la primera, no está roto: se vuelve a meter el código."],
  ["No hay truco que dañe a otro", "Si para ganar tú alguien tiene que perder engañado, eso no es un truco: es una trampa, y se paga."]
];

const TRUCOS = [
  /* Dinero */
  { c: "dinero", code: "VENDEYA", n: "Aparece efectivo", get: "Dinero en la mano esta semana, con lo que ya tienes en casa.", gain: "+ efectivo", t: "2 horas", ev: "N3",
    why: "Es el truco más rápido porque no tienes que crear nada: ya está hecho y guardado en un clóset. Solo cambia de forma: de cosa a dinero.",
    st: [["Busca cinco cosas que no usas hace un año", "Cajones, clóset, garaje."], ["Mira a cuánto se venden usadas", "Busca tres avisos iguales y pon un precio en la mitad."], ["Tres fotos con luz de ventana", "Entera, de cerca y el defecto. Mostrar el defecto da confianza."], ["Publica hoy", "En grupos del barrio y sitios de segunda mano."], ["Entrega en un lugar público y de día", "Y confirma el pago en tu banco, no en una captura de pantalla."]],
    say: "Vendo ___, en buen estado. Tiene este detalle: ___. Lo entrego hoy en ___. Precio: ___.", lim: "No vendas lo que usas para trabajar ni lo que no es solo tuyo.", src: "Práctica común; conocimiento general" },
  { c: "dinero", code: "COBRAYA", n: "Vuelve lo que te deben", get: "Dinero que ya era tuyo.", gain: "+ efectivo", t: "15 min", ev: "N3",
    why: "Mucha gente no paga porque nadie le recuerda con fecha y monto. Un mensaje claro y amable hace la mitad del trabajo.",
    st: [["Haz la lista", "Quién, cuánto y desde cuándo."], ["Escribe a la persona más fácil", "Sin rodeos y sin reclamo."], ["Da dos salidas", "Todo en una fecha, o en dos partes."], ["Deja el acuerdo por escrito", "Un mensaje basta."], ["Recuerda el día anterior", "Con la misma amabilidad."]],
    say: "Hola, ___. Te escribo por los ___ que quedaron pendientes desde ___. ¿Te queda mejor pagarme todo el viernes o la mitad ahora y la mitad el 30?", lim: "Sin amenazas ni avergonzar a nadie en público. Si es una suma grande, busca asesoría.", src: "Dar opciones y fecha concreta: principios de negociación de tu cerebro de persuasión" },
  { c: "dinero", code: "DIEZPUERTAS", n: "Aparecen clientes", get: "Tu primera venta, o una pista clara de qué arreglar.", gain: "+ clientes", t: "1 hora", ev: "N3",
    why: "Una venta es una cuenta de probabilidades. Si de cada diez uno compra, con una sola pregunta casi seguro oyes un no. Con diez, la cuenta empieza a jugar a tu favor.",
    st: [["Escribe qué problema resuelves", "«Ayudo a ___ a ___»."], ["Haz una lista de diez personas", "Que tengan ese problema, o que conozcan a alguien."], ["Escríbeles uno por uno", "Con su nombre. Nada de mensajes en cadena."], ["Pregunta antes de ofrecer", "«¿Esto te pasa?»."], ["Anota las respuestas", "Los «no» traen la información que le falta a tu oferta."]],
    say: "Hola, ___. Estoy ayudando a ___ con ___. ¿Te pasa a ti o conoces a alguien a quien le pase?", lim: "Si alguien dice que no, se agradece y no se insiste.", src: "Cerebro persuasión: preguntar antes de ofrecer" },
  { c: "dinero", code: "SUBEPRECIO", n: "Sube tu sueldo o tu tarifa", get: "Más dinero por el mismo trabajo bien hecho.", gain: "+ ingreso", t: "1 semana", ev: "N2",
    why: "Quien pide con datos suele conseguir más que quien espera a que lo noten. El número que se dice primero, si está bien sustentado, influye en el resultado.",
    st: [["Averigua el precio real", "Tres fuentes: avisos, colegas, gremio."], ["Escribe tres resultados tuyos", "Con número: ahorré, vendí, terminé antes."], ["Escoge tu cifra y tu mínimo", "La que pides y la que aceptas."], ["Pide cita con motivo", "Que no sea de sorpresa ni en un pasillo."], ["Dilo y quédate en silencio", "Cinco segundos. Es lo más difícil y lo que más sirve."]],
    say: "En estos meses logré ___, ___ y ___. Por eso quiero que mi pago quede en ___. ¿Cómo lo podemos hacer?", lim: "No amenaces con irte si no lo vas a cumplir. Si dicen que no, pregunta qué tendría que pasar para que sea sí, y cuándo.", src: "Efecto del primer número en la negociación; cerebro de persuasión · negociación" },
  { c: "dinero", code: "TAPAFUGAS", n: "Aparece dinero que se te iba", get: "Plata todos los meses, sin trabajar más.", gain: "+ cada mes", t: "45 min", ev: "N3",
    why: "Los cobros automáticos se volvieron invisibles. Cerrar uno hoy te paga cada mes sin que hagas nada más.",
    st: [["Abre tus movimientos del último mes", "Banco, tarjeta y billeteras."], ["Subraya lo que se repite", "Suscripciones, seguros, comisiones."], ["Pregunta por cada uno", "«¿Lo volvería a comprar hoy?»."], ["Cancela lo que no", "Ahora, no después."], ["Llama por los que sí", "Internet, celular, seguro: pide un mejor plan."]],
    say: "Llevo ___ años con ustedes y vi un plan más barato en otra parte. Me gustaría quedarme. ¿Qué me pueden ofrecer?", lim: "No canceles un seguro que de verdad te protege. Revisa las penalidades antes.", src: "Conocimiento general de finanzas personales" },
  { c: "dinero", code: "AHORROSOLO", n: "Dinero que se guarda solo", get: "Un colchón que crece sin acordarte.", gain: "+ colchón", t: "10 min", ev: "N2",
    why: "Lo que pasa solo, pasa. Cuando el dinero se aparta el mismo día que llega, no lo extrañas. Funciona mejor si prometes subirlo con tu próximo aumento, porque así nunca sientes que te quitan.",
    st: [["Escoge un porcentaje que ni se note", "Uno o dos por ciento está bien para empezar."], ["Prográmalo para el día de pago", "A otra cuenta, sin tarjeta."], ["Ponle nombre a la cuenta", "«Coche». «Paz». No «ahorros»."], ["Promete subirlo con tu próximo aumento", "La mitad de cada subida va para allá."], ["No lo mires cada día", "Una vez al mes."]],
    say: "Primero yo, después las cuentas, y al final los antojos.", lim: "Si tienes deudas caras, muchas veces conviene pagarlas primero. Pregunta en una asesoría gratuita y seria.", src: "Thaler y Benartzi (2004), «Save More Tomorrow»: quienes entraron pasaron de ahorrar 3,5 % a 13,6 % en 40 meses (no fue un experimento al azar)" },
  { c: "dinero", code: "VENDEANTES", n: "Cobra antes de construir", get: "La prueba de que alguien sí paga por tu idea.", gain: "+ clientes", t: "3 días", ev: "N3",
    why: "Casi todos hacen primero y venden después. Al revés arriesgas menos: si nadie paga, te ahorraste meses. Si pagan, ya tienes con qué empezar.",
    st: [["Describe el resultado en una frase", "Lo que la persona va a tener al final."], ["Pon precio, fecha y cupo", "Cinco cupos, el sábado, a tanto."], ["Ofrécelo a diez personas", "Con un dibujo o una foto sencilla."], ["Recibe el pago o un abono", "Un «qué buena idea» no cuenta."], ["Cumple, o devuelve el dinero completo", "Dilo desde el principio."]],
    say: "El sábado voy a hacer ___ para cinco personas. Cuesta ___ y, si no queda como te digo, te devuelvo todo. ¿Te guardo un cupo?", lim: "Solo vende lo que puedes cumplir. Cobrar y desaparecer es una estafa.", src: "Práctica de emprendimiento: validar con ventas" },
  { c: "dinero", code: "SUBENIVEL", n: "Desbloquea una habilidad que se paga", get: "Algo nuevo que sabes hacer y por lo que te pagan.", gain: "+ habilidad", t: "20 horas", ev: "N2",
    why: "Es el truco de dinero más lento y el más fuerte. Lo que aprendes a hacer no te lo quitan ni en una crisis. Y unas pocas horas bien practicadas ya te sacan del grupo de los que no saben nada.",
    st: [["Mira qué piden y pagan cerca de ti", "Diez avisos de trabajo. ¿Qué palabra se repite?"], ["Escoge una que se sume a lo que ya sabes", "Mecánico y también fotos. Cocina y también cuentas."], ["Divídela en partes", "Empieza por la que más se usa."], ["Practica cuarenta minutos con corrección", "Hazlo, muéstralo, arréglalo."], ["Haz un trabajo real y pequeño", "Aunque sea para un conocido. Ese es tu primer certificado."]],
    say: "Estoy empezando con ___. Te lo hago a mitad de precio si me dices con sinceridad qué le falta.", lim: "Desconfía de los cursos que prometen dinero rápido. Hay mucho bueno y gratis en bibliotecas y sitios públicos.", src: "Ericsson: práctica deliberada con corrección" },

  /* Cosas */
  { c: "cosas", code: "COCHEYA", n: "Aparece un coche", get: "El plano exacto de tu coche: fecha, cuota y primera pieza.", gain: "+ plano", t: "1 hora", ev: "N2", tool: "plano",
    why: "En el juego cae del cielo. Aquí llega en piezas, y la primera es saber el número real. Un sueño sin cifra asusta siempre; con cifra, es una cuenta.",
    st: [["Escoge uno", "Modelo y año. Uno que de verdad uses."], ["Ve a verlo y siéntate en él", "Pregunta todo. No vas a comprar hoy, y dilo."], ["Suma el costo completo", "Precio, seguro, impuestos, gasolina, arreglos."], ["Resta lo que ya tienes", "Ahorro y lo que puedes vender."], ["Divide lo que falta por meses", "¿Sale muy alto? Cambia el modelo o el plazo, no el sueño."], ["Aparta hoy la primera parte", "Aunque sea mínima. El coche ya empezó a existir."]],
    say: "Hoy solo vengo a conocerlo. ¿Cuánto me costaría en total, con papeles y todo, al mes?", lim: "Si la cuota te deja sin comer bien o sin dormir, ese coche te compró a ti. Antes de firmar un crédito, duerme una noche.", src: "Oettingen (contraste mental) y Gollwitzer (planes si-entonces)" },
  { c: "cosas", code: "SINCOMPRAR", n: "Consíguelo sin pagarlo", get: "Lo que necesitas, sin gastar o gastando muy poco.", gain: "+ cosas", t: "20 min", ev: "N3",
    why: "Casi siempre necesitas usar la cosa, no ser su dueño. Y alguien cerca la tiene guardada.",
    st: [["Di para qué lo quieres", "«Hacer un hueco en la pared», no «un taladro»."], ["Pregunta quién lo tiene", "Vecinos, familia, grupo del edificio."], ["Ofrece algo a cambio", "Un favor, una comida, algo tuyo prestado."], ["Busca de segunda", "Reacondicionado, en remate, por piezas."], ["Devuélvelo mejor de como te lo dieron", "Limpio, cargado y con un gracias. Así te prestan siempre."]],
    say: "¿Alguien tiene ___ que me preste el sábado? Lo devuelvo el domingo y a cambio ayudo con ___.", lim: "Si se te daña, lo pagas. Eso también es identidad de excelencia.", src: "Conocimiento general" },
  { c: "cosas", code: "VERSIONFEA", n: "Tu idea se puede tocar", get: "La primera versión real de algo que solo estaba en tu cabeza.", gain: "+ creación", t: "1 hora", ev: "N3",
    why: "Una idea perfecta en la cabeza pesa cero gramos. Una versión fea en la mesa ya recibe opiniones, se corrige y crece.",
    st: [["Pon el reloj en una hora", "Cuando suene, se acaba."], ["Usa lo que hay", "Cartón, papel, tu celular, la cocina."], ["Haz solo la parte más importante", "La que, si falta, no hay idea."], ["Muéstrala a una persona hoy", "Pregunta: «¿qué no se entiende?»."], ["Cambia una cosa", "Una sola, y ya tienes la versión dos."]],
    say: "Es un borrador feo, a propósito. ¿Qué es lo primero que cambiarías?", lim: "Si es algo de salud, comida para vender, electricidad o seguridad, cumple las normas antes de que otro lo use.", src: "Prototipos rápidos: práctica de diseño" },
  { c: "cosas", code: "PIEZAUNO", n: "Pon la primera pieza en el mundo", get: "Una prueba física de que tu meta ya arrancó.", gain: "+ avance", t: "10 min", ev: "N2",
    why: "Ver que ya avanzaste da ganas de seguir. Por eso la gente termina más las tarjetas de sellos que ya traen dos puestos.",
    st: [["Escoge tu meta", "Una."], ["Busca su pieza más pequeña que se pueda tocar", "Una carpeta, unas llaves vacías, la cuenta abierta, los tenis en la puerta."], ["Ponla donde la veas cada día", "En el camino, no en un cajón."], ["Marca tu avance", "Una barra dibujada en papel. Ya lleva un cuadrito lleno."], ["Agrega un cuadrito por semana", "Nunca lo dejes igual dos semanas seguidas."]],
    say: "Ya empecé. Falta menos que ayer.", lim: "La pieza recuerda; no reemplaza. Si a la semana no hay otra, vuelve al plano.", src: "Nunes y Drèze (2006): avance inicial y ganas de terminar" },

  /* Tiempo */
  { c: "tiempo", code: "RELOJLENTO", n: "El tiempo rinde el doble", get: "Una hora de las que sí cuentan.", gain: "+ 1 hora", t: "60 min", ev: "N2",
    why: "Cada vez que saltas de una cosa a otra, una parte de tu cabeza se queda atrás. Una hora sin saltos hace lo que tres con interrupciones.",
    st: [["Escoge una sola tarea", "La que más movería tu vida si quedara hecha."], ["Define cómo se ve terminada", "«Enviado». «Impreso»."], ["Apaga las notificaciones", "Y avisa que vuelves en una hora."], ["Trabaja cincuenta minutos", "Si llega otra idea, la anotas en un papel y sigues."], ["Para diez minutos", "Levántate. Sin pantalla."]],
    say: "Estoy en algo hasta las once. ¿Te llamo apenas termine?", lim: "Si cuidas a alguien o estás de turno, deja abierto un canal para emergencias.", src: "Leroy (2009): la atención se queda pegada a la tarea anterior" },
  { c: "tiempo", code: "CLONAME", n: "Aparece un clon tuyo", get: "Un trabajo que se hace sin ti, o en la mitad del tiempo.", gain: "+ horas", t: "30 min", ev: "N3",
    why: "Si haces algo más de tres veces, ya es una receta. Y una receta la puede seguir otra persona, una plantilla o una máquina.",
    st: [["Busca lo que repites cada semana", "Mensajes, informes, compras."], ["Escribe los pasos mientras lo haces", "Como para alguien que llega hoy."], ["Decide quién lo hace", "Una plantilla, una regla automática, tu hijo, un ayudante."], ["Pruébalo una vez juntos", "Y corrige el papel, no a la persona."], ["Suéltalo", "Aunque no quede igualito a como lo haces tú."]],
    say: "Te dejo los pasos escritos. Hazlo como está ahí y me dices qué no se entendió.", lim: "Delegar no es tirarle al otro lo que no te gusta. Se pide, se explica y se agradece.", src: "Conocimiento general de organización" },
  { c: "tiempo", code: "BORRATAREA", n: "Desaparece una obligación", get: "Espacio libre en tu semana.", gain: "+ espacio", t: "10 min", ev: "N3",
    why: "Al buscar mejoras, la gente casi siempre piensa en agregar algo y se olvida de quitar. Quitar es más rápido y es gratis.",
    st: [["Escribe todo lo de esta semana", "Sin ordenar."], ["Pregunta: «¿qué pasa si no lo hago?»", "Si la respuesta es «nada», ya sabes."], ["Tacha una", "De verdad."], ["Avisa si alguien espera", "Corto y sin novela."], ["Protege ese hueco", "No lo llenes hasta la otra semana."]],
    say: "Gracias por pensar en mí. Esta vez no voy a poder. Te deseo que salga muy bien.", lim: "No taches el sueño, la medicina ni la gente que quieres.", src: "Adams y otros (2021): solemos olvidar las soluciones que quitan" },
  { c: "tiempo", code: "PILOTOSI", n: "Se hace casi solo", get: "Una acción que arranca sin tener que convencerte.", gain: "+ constancia", t: "3 min", ev: "N1",
    why: "Decidir cansa. Si ya está escrito qué harás y con qué señal, cuando llega el momento el cuerpo arranca sin debate. Es de los trucos con más estudios detrás.",
    st: [["Escoge una acción pequeña", "De diez minutos o menos."], ["Escoge una señal que pase sí o sí", "Servir el café. Cerrar la puerta del carro."], ["Escríbelo así", "«Si ___, entonces ___»."], ["Imagínalo una vez con detalle", "La señal y tu cuerpo moviéndose."], ["Agrega el plan para el tropiezo", "«Si no puedo, entonces hago dos minutos en la noche»."]],
    say: "Si ___, entonces ___.", lim: "Uno a la vez. Con diez planes juntos, ninguno arranca.", src: "Gollwitzer y Sheeran (2006): revisión de 94 estudios" },

  /* Salud */
  { c: "salud", code: "VIDALLENA", n: "Se llena la barra de vida", get: "Energía y mejor cabeza para mañana.", gain: "+ vida", t: "una noche", ev: "N1",
    why: "Dormir es el truco que mejora todos los demás. Con poco sueño decides peor, comes peor y la voz interna se vuelve cruel.",
    st: [["Escoge la hora de levantarte", "La misma todos los días, también el domingo."], ["Cuenta ocho horas hacia atrás", "Esa es tu hora de acostarte."], ["Baja luces una hora antes", "Y deja el celular cargando en otro cuarto."], ["Corta el café después de almuerzo", "Dura en el cuerpo más de lo que parece."], ["Sal a la luz en la mañana", "Diez minutos. Le pone la hora a tu reloj interno."]],
    say: "Por hoy es suficiente.", lim: "Si roncas fuerte, te ahogas al dormir o llevas más de un mes durmiendo mal, ve al médico.", src: "Recomendaciones generales de higiene del sueño" },
  { c: "salud", code: "BOTASVELOCES", n: "Ánimo y energía en diez minutos", get: "Más ganas y la cabeza más clara.", gain: "+ energía", t: "10 min", ev: "N1",
    why: "Moverte cambia cómo te sientes más rápido que pensar. Y caminando se te ocurren más ideas que en la silla.",
    st: [["Ponte los zapatos", "Solo eso. Ya casi."], ["Sal sin destino", "Cinco minutos de ida."], ["Camina como si fueras a encontrarte con alguien", "Paso vivo."], ["Lleva una pregunta", "«¿Cómo resuelvo esto?». No la contestes a la fuerza."], ["Vuelve y anota la primera idea", "Antes de abrir el celular."]],
    say: "Solo hasta la esquina.", lim: "Si tienes problemas del corazón, dolor en el pecho o llevas mucho sin moverte, pregunta antes a tu médico.", src: "Oppezzo y Schwartz (2014): caminar y creatividad; ejercicio y estado de ánimo, muchos estudios" },
  { c: "salud", code: "ARMADURA", n: "Escudo contra estafas", get: "El dinero que no te van a quitar.", gain: "+ armadura", t: "15 min", ev: "N2",
    why: "Quien te quiere robar usa siempre lo mismo: prisa, secreto y una ganancia o un susto muy grande. Si conoces las tres señales, el golpe rebota.",
    st: [["Apréndete las tres señales", "«Ya mismo». «No le cuentes a nadie». «Ganancia segura»."], ["Cuelga y llama tú", "Al número que está en tu tarjeta, no al que te dieron."], ["Pon verificación en dos pasos", "En el correo, el banco y los mensajes."], ["Acuerden una palabra clave en familia", "Para cuando alguien llame pidiendo plata con voz de tu hijo."], ["Regla de la noche", "Ninguna inversión se decide el mismo día."]],
    say: "Yo nunca decido esto por teléfono. Cuelgo y llamo al banco.", lim: "Si ya caíste, no es por bobo: les pasa a expertos. Llama al banco de inmediato y denuncia.", src: "Cerebro persuasión · SOP Defensa contra manipulación y engaño" },
  { c: "salud", code: "CAMARALENTA", n: "El mundo baja la velocidad", get: "Un minuto de calma para decidir bien.", gain: "+ calma", t: "1 min", ev: "N2", rs: "suspiro",
    why: "Cuando el aire sale más largo de lo que entra, el corazón baja el ritmo. Es el control del juego que siempre llevas encima.",
    st: [["Entra aire por la nariz", "Y un sorbito más arriba."], ["Sácalo muy largo por la boca", "Como si empañaras un vidrio."], ["Repite tres veces", "Afloja la mandíbula."], ["Nombra lo que pasa", "«Esto es prisa». «Esto es rabia»."], ["Ahora sí, decide", "O pide tiempo."]],
    say: "Dame un minuto y te respondo.", lim: "Si te mareas, respira normal. Si hay dolor en el pecho o no puedes respirar, llama a emergencias.", src: "Balban y otros (2023): suspiro con salida larga" },

  /* Gente */
  { c: "gente", code: "PIDEYA", n: "Aparece ayuda", get: "Un sí que no creías posible.", gain: "+ aliados", t: "5 min", ev: "N2",
    why: "Creemos que nos van a decir que no mucho más de lo que de verdad pasa. A la gente le cuesta negarse cuando se lo piden de frente, con nombre y con algo concreto.",
    st: [["Pide una sola cosa", "Pequeña y clara."], ["Escoge a una persona, no a un grupo", "En los grupos todos esperan que responda otro."], ["Di por qué a esa persona", "De verdad, sin adular."], ["Hazlo en persona o con la voz", "Funciona mucho mejor que un correo."], ["Deja fácil el no", "Y cuéntale después cómo te fue."]],
    say: "Tú sabes de ___. ¿Me regalas quince minutos esta semana para preguntarte por ___? Si no puedes, no hay problema.", lim: "Pedir no es exigir. Y lleva la cuenta de lo que también das.", src: "Flynn y Lake (2008); Roghanizad y Bohns (2017): pedir en persona" },
  { c: "gente", code: "PUENTES", n: "Se abren puertas nuevas", get: "Datos, trabajos y clientes que tu círculo cercano no tiene.", gain: "+ contactos", t: "20 min", ev: "N1",
    why: "Tus mejores amigos saben casi lo mismo que tú. Las oportunidades nuevas suelen venir de conocidos: la excompañera, el primo del vecino.",
    st: [["Haz una lista de diez conocidos", "Gente con la que no hablas hace más de seis meses."], ["Escríbeles a tres hoy", "Con un recuerdo concreto o algo que les sirva."], ["No pidas nada en el primer mensaje", "Interésate de verdad."], ["Cuenta en qué andas en una línea", "Para que sepan qué buscar por ti."], ["Repite cada viernes", "Tres mensajes. En un año son ciento cincuenta puertas."]],
    say: "Hola, ___. Vi ___ y me acordé de ti. ¿En qué andas? Yo estoy empezando con ___.", lim: "Si solo apareces para pedir, la puerta se cierra.", src: "Rajkumar y otros (2022), «Science»: experimentos con 20 millones de personas en LinkedIn; Granovetter (1973)" },
  { c: "gente", code: "MAPASECRETO", n: "El camino de quien ya pasó el nivel", get: "Años de errores que te ahorras.", gain: "+ mapa", t: "30 min", ev: "N2",
    why: "Aprender mirando a alguien que ya lo hizo es una de las formas más viejas y rápidas de aprender. No copies su vida: copia sus pasos.",
    st: [["Busca a alguien uno o dos niveles arriba", "No la estrella mundial: el que empezó como tú."], ["Pregunta por el proceso", "«¿Qué hiciste el primer mes?»."], ["Pregunta por el error caro", "«¿En qué perdiste tiempo o dinero?»."], ["Haz uno de sus pasos esta semana", "Exactamente como te lo dijo."], ["Vuelve y cuéntale", "Nadie vuelve. Por eso te va a seguir ayudando."]],
    say: "¿Qué harías distinto si empezaras hoy desde donde yo estoy?", lim: "Quien tuvo éxito también tuvo suerte y no siempre lo sabe. Pregúntales a varios.", src: "Bandura: aprender observando" },
  { c: "gente", code: "RESPETOMAX", n: "Sube tu respeto", get: "Que tu palabra valga sin firmar papeles.", gain: "+ respeto", t: "1 semana", ev: "N3",
    why: "El respeto no se pide: se acumula. La gente recuerda quién cumplió cuando nadie estaba mirando.",
    st: [["Promete la mitad", "Durante una semana."], ["Escribe cada promesa", "«Te llamo mañana» también cuenta."], ["Cumple antes de la hora", "Aunque sea por diez minutos."], ["Si no vas a poder, avisa antes", "Con nueva fecha."], ["Reconoce algo bueno de otro en público", "Sin pedir nada."]],
    say: "Te lo entrego el jueves a las cuatro.", lim: "Respeto no es miedo. Si te obedecen por susto, tienes cero puntos.", src: "Cerebro persuasión · SOP Rapport, atención y respeto (Poumpouras)" },
  { c: "gente", code: "MASSUERTE", n: "Sube la suerte", get: "Más casualidades buenas.", gain: "+ suerte", t: "1 semana", ev: "N3",
    why: "La suerte no se controla, pero sí se le ponen más sillas. Quien habla con más gente, prueba más cosas y lo cuenta tiene más choques afortunados.",
    st: [["Cambia una ruta", "Otro café, otra clase, otra calle."], ["Habla con un desconocido", "Una pregunta amable en una fila."], ["Di que sí a una invitación rara", "Una por semana."], ["Cuenta en qué trabajas", "Sin vender. Solo para que se sepa."], ["Anota las casualidades", "Y sigue una de ellas en menos de un día."]],
    say: "Es la primera vez que vengo. ¿Qué me recomiendas?", lim: "Esto no sirve para loterías ni apuestas: ahí las cuentas siempre van en tu contra.", src: "Richard Wiseman, estudios sobre personas que se sienten afortunadas (evidencia limitada)" },

  /* Líos */
  { c: "lios", code: "CEROESTRELLAS", n: "Te dejan de perseguir", get: "Una deuda o un lío con acuerdo y fecha.", gain: "− un problema", t: "20 min", ev: "N3",
    why: "Los problemas crecen en silencio. Quien llama primero casi siempre consigue mejores condiciones que quien se esconde.",
    st: [["Escribe el lío en una línea", "Cuánto, con quién y desde cuándo."], ["Calcula qué puedes cumplir de verdad", "Poco y seguro, mejor que mucho y mentira."], ["Llama tú, antes de que te llamen", "A media mañana."], ["Propón fecha y monto", "Y pide que te lo confirmen por escrito."], ["Cumple la primera cuota como sea", "Esa es la que te devuelve la confianza."]],
    say: "Sé que estoy atrasado y quiero ponerme al día. Puedo pagar ___ cada ___. ¿Lo dejamos por escrito?", lim: "Si te amenazan, es un préstamo ilegal o es un tema de leyes, no vayas solo: busca a las autoridades o un consultorio jurídico gratuito.", src: "Cerebro persuasión · negociación" },
  { c: "lios", code: "REPARAR", n: "Se arregla una relación", get: "Una puerta que estaba cerrada y se vuelve a abrir.", gain: "− un peso", t: "10 min", ev: "N2",
    why: "En los estudios sobre disculpas, lo que más pesa es reconocer la culpa y ofrecer cómo repararla. Las explicaciones ayudan poco; los «peros» lo dañan.",
    st: [["Di qué hiciste", "Con sus palabras: «te dejé esperando»."], ["Di qué le causó", "«Quedaste mal con tu jefe»."], ["Asúmelo", "«Fue mi culpa». Punto."], ["Ofrece reparar", "Algo concreto que cueste un poquito."], ["No exijas perdón", "Dale su tiempo."]],
    say: "Te quedé mal con ___. Sé que eso te causó ___. Fue mi culpa. Quiero arreglarlo así: ___.", lim: "Si esa persona te hizo daño o te da miedo, no tienes que buscarla.", src: "Lewicki, Polin y Lount (2016): partes de una buena disculpa" },
  { c: "lios", code: "GUARDAPARTIDA", n: "Guarda tu avance", get: "No volver a empezar de cero cada lunes.", gain: "+ progreso", t: "15 min", ev: "N1",
    why: "Vigilar el avance ayuda a llegar, y más si lo escribes o se lo cuentas a alguien. Es el punto de guardado de tu semana.",
    st: [["Mismo día y misma hora", "Domingo, siete de la noche."], ["¿Qué apareció esta semana?", "Dinero, tiempo, gente, algo terminado."], ["¿Qué se atascó?", "Sin regaño: ¿qué pieza faltaba?"], ["Escoge un solo truco para la próxima", "Uno."], ["Mándaselo a alguien", "«Esta semana voy a…»."]],
    say: "Esta semana logré ___. La próxima voy por ___.", lim: "Es para mirar, no para castigarte.", src: "Harkin y otros (2016): revisión de 138 estudios sobre vigilar el avance" }
];

/* Códigos que la gente prueba y no existen: aquí también se aprende. */
const TR_FAKE = [
  { codes: ["DINEROINFINITO", "INFINITO", "MILLONES", "MILLONARIO", "PLATAGRATIS", "DINEROFACIL"], n: "Ese código no existe en este mapa", t: "Quien te lo venda se queda con tu dinero. Pero hay uno que se acerca: el que pone clientes en tu puerta.", go: "DIEZPUERTAS" },
  { codes: ["LOTERIA", "CASINO", "APUESTA", "RULETA", "CHANCE"], n: "Código trampa", t: "Está programado para que gane la casa. Si quieres casualidades buenas, hay otro que sí las sube.", go: "MASSUERTE" },
  { codes: ["ATRAER", "DECRETO", "SECRETO", "MANIFESTAR", "UNIVERSO", "MATERIALIZAR"], n: "Le falta una parte al código", t: "Tener claro lo que quieres es la mitad. La otra mitad son las manos. Este tiene las dos.", go: "COCHEYA" },
  { codes: ["GODMODE", "INMORTAL", "INVENCIBLE", "VIDAINFINITA"], n: "Aquí nadie es invencible", t: "Pero sí puedes llenar la barra de vida cada noche.", go: "VIDALLENA" },
  { codes: ["NEO", "MATRIX", "PASTILLAROJA", "DESPERTAR"], n: "Ya estás despierto", t: "Nadie te va a sacar de la Matrix: tú aprendes a leer el código. Empieza por el más sencillo.", go: "PILOTOSI" }
];

/* Palabras sueltas que la gente escribe, y el truco que mejor responde. */
const TR_ALIAS = {
  COCHE: "COCHEYA", CARRO: "COCHEYA", AUTO: "COCHEYA", MOTO: "COCHEYA", CASA: "COCHEYA", APARTAMENTO: "COCHEYA", VIAJE: "COCHEYA", CELULAR: "COCHEYA",
  DINERO: "VENDEYA", PLATA: "VENDEYA", EFECTIVO: "VENDEYA", BILLETES: "VENDEYA", CLIENTES: "DIEZPUERTAS", VENTAS: "DIEZPUERTAS", NEGOCIO: "VENDEANTES", SUELDO: "SUBEPRECIO", AUMENTO: "SUBEPRECIO", AHORRO: "AHORROSOLO",
  TRABAJO: "PUENTES", EMPLEO: "PUENTES", AMIGOS: "PUENTES", AYUDA: "PIDEYA", MENTOR: "MAPASECRETO", RESPETO: "RESPETOMAX", SUERTE: "MASSUERTE", AMOR: "REPARAR", PAREJA: "REPARAR", PERDON: "REPARAR",
  DEUDA: "CEROESTRELLAS", DEUDAS: "CEROESTRELLAS", PROBLEMAS: "CEROESTRELLAS", TIEMPO: "RELOJLENTO", FOCO: "RELOJLENTO", SALUD: "VIDALLENA", DORMIR: "VIDALLENA", ENERGIA: "BOTASVELOCES", CALMA: "CAMARALENTA", ESTAFA: "ARMADURA", HABITO: "PILOTOSI", DISCIPLINA: "PILOTOSI"
};
