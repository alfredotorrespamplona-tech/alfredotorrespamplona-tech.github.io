/* ---------- Valentía y determinación ----------
   Para dar el paso con miedo y seguir cuando ya no hay ganas. Junta a Rachman, Bandura, Duckworth (con lo que vino después),
   Milkman, Giné, el efecto Batman, el «ningún día en cero» de Reddit, Mel Robbins, Goggins y los estoicos. Resumido con palabras propias.
   Añade a la parte «manifestar»: dos lecciones (n21 y n22), un grupo de técnicas nuevo («coraje») con ocho técnicas,
   un taller, una conversación, dos desafíos y un grupo de gimnasio. Se carga después de mente-neville.js. */

MT_GROUPS.push({ id: "coraje", n: "Valentía y determinación", icon: "flame", zone: "voz", d: "Dar el paso con miedo y seguir cuando ya no hay ganas." });

// Van con las lecciones básicas, antes de «Un nivel más adentro».
MX.splice(MX.findIndex(l => l.part === "manifestar" && l.lv === 2), 0,
  { id: "n21", part: "manifestar", n: "Valentía: dar el paso con miedo", icon: "flame", mins: 10,
    idea: "La valentía no es no tener miedo. Stanley Rachman, un psicólogo que estudió a soldados y a personas con fobias, la definió así: acercarte a lo que te da miedo mientras sientes el miedo. Y vio que se entrena: cada vez que lo haces, la siguiente cuesta un poco menos. Paul Smith separa tres clases de valor: dar el primer paso aunque tengas miedo, seguir después de fallar varias veces y dejar de lado el «qué dirán».",
    ex: "Daniela quiere vender sus postres, pero le da pánico ofrecer. No espera a que se le pase. Mira qué clase de valor le toca: el del primer paso. Cuenta 5, 4, 3, 2, 1 y le escribe a su vecina. Le tiemblan las manos. La vecina le compra dos. La segunda vez le tiemblan menos.",
    know: ["El miedo no tiene que irse para que actúes. En un estudio con personas que le temían a las arañas, las que se sentían más valientes se acercaron más, aunque tenían el mismo miedo (Norton y Weiss, 2009).", "Lo que más sube la confianza en ti es haberlo hecho antes (Bandura, 1977). Por eso el primer paso se hace pequeño: para ganar la primera vez.", "Valentía no es imprudencia. Si el riesgo es real (tu salud, tu plata, tu seguridad), primero lo mides."],
    do: { t: "Da tu primer paso con miedo", st: [["Escribe lo que te da miedo hacer", "Concreto."], ["Mira qué clase de valor te toca", "Empezar, seguir después de fallar o soltar el qué dirán."], ["Hazlo diminuto", "Una versión que puedas hacer hoy en menos de diez minutos."], ["Mide el miedo del 0 al 10", "Y no esperes a que baje."], ["Cuenta 5, 4, 3, 2, 1 y hazlo", "Después mide el miedo otra vez."]], rs: "suspiro", f: [["miedo", "Lo que me da miedo hacer", "Ofrecer mis postres"], ["paso", "Mi primer paso diminuto", "Escribirle a mi vecina"], ["antes", "Miedo antes y después (0 a 10)", "8 antes, 4 después"]] },
    sc: { q: "Te ofrecen hablar cinco minutos en la reunión de padres. Te da pánico hablar en público.", o: [["Dices que no: mejor cuando se te pase el miedo.", 0, "El miedo baja después de actuar, casi nunca antes."], ["Dices que sí, preparas tres frases y las ensayas en voz alta dos veces.", 2, "Paso con miedo y con preparación. Eso es valor."], ["Dices que sí y no preparas nada para no pensar en eso.", 1, "Diste el paso. Pero sin preparar es más fácil que salga mal y te quede un mal recuerdo."]] },
    ap: [["Con un aumento", "El primer paso no es pedir el aumento: es pedir la reunión."], ["Con una conversación pendiente", "Escribe la primera frase y mándala."], ["Con el qué dirán", "Sube tu primer video. Si hace falta, con los comentarios cerrados."]],
    mi: "Hoy da un primer paso diminuto en algo que te da miedo. Mide el miedo antes y después.", ev: "N2", src: ["Rachman (1978), «Fear and Courage»", "Norton y Weiss (2009): valentía y miedo a las arañas", "Bandura (1977): las experiencias de logro", "Segundo cerebro · Paul Smith, «Lead with a Story», cap. 16 (las tres clases de valor)"] },
  { id: "n22", part: "manifestar", n: "Determinación: seguir cuando no hay ganas", icon: "ladder", mins: 10,
    idea: "Las ganas suben y bajan. La determinación es lo que haces cuando bajan. Angela Duckworth la llamó «grit»: pasión y perseverancia por metas largas. Estudios posteriores encontraron que el efecto es más pequeño de lo que se vendió, y que la parte que más pesa es la perseverancia: seguir haciendo, aunque sea poco. De ahí salen ideas simples que sí ayudan: ningún día en cero, no romperte si fallas un día, mirar tu avance y hablarte como si fueras otra persona.",
    ex: "Mateo quiere terminar su tesis. Hay días en que no tiene ni una gota de ganas. Su regla: ningún día en cero. Esos días escribe una sola oración. Un día falló por completo y al otro siguió, sin castigarse. Cada viernes mira cuántas páginas lleva. Cuando quiere tirar la toalla, se pregunta: «¿qué haría Mateo, el que ya se graduó?».",
    know: ["Saltarte un día no rompe un hábito. Lo que pesa es volver al siguiente (Lally y otros, 2010).", "Ver tu avance, aunque sea pequeño, es de lo que más motiva en el trabajo (Amabile y Kramer, 2011).", "Hablarse en tercera persona, o pensar en un personaje que admiras, hizo que unos niños aguantaran más en una tarea aburrida. Lo llamaron el efecto Batman (White y otros, 2017)."],
    do: { t: "Arma tu plan para los días sin ganas", st: [["Escribe tu meta larga", "Una línea."], ["Define el mínimo de un día sin ganas", "Tan pequeño que no haya excusa: una oración, cinco minutos."], ["Decide cómo vas a ver tu avance", "Una raya, una página, un número."], ["Escoge quién eres los días difíciles", "Tu nombre o un personaje: «¿qué haría…?»."], ["Escribe qué haces si fallas un día", "Volver mañana, sin castigo."]], f: [["meta", "Mi meta larga", "Terminar la tesis"], ["minimo", "Mi mínimo de los días sin ganas", "Una oración"], ["falla", "Si fallo un día, entonces…", "Al otro día hago el mínimo, sin castigarme"]] },
    sc: { q: "Llevas doce días seguidos estudiando inglés. Hoy llegas sin energía y sin ninguna gana.", o: [["Te saltas el día y mañana haces el doble para compensar.", 1, "Saltar un día no daña. Pero el doble de mañana suele ser lo que hace que lo dejes."], ["Haces tu mínimo: cinco minutos con la aplicación, y a dormir.", 2, "Ningún día en cero. Mantienes el hilo con lo mínimo."], ["Te dices «no tengo disciplina» y lo dejas.", 0, "Un día sin ganas no dice nada de ti. Volver es la disciplina."]] },
    ap: [["Con el ejercicio", "Mínimo: ponerte los tenis y caminar hasta la esquina."], ["Con un negocio", "Mínimo: un mensaje a un cliente al día."], ["Con un idioma", "Mínimo: cinco minutos o diez palabras."]],
    mi: "Escribe tu mínimo para los días sin ganas. Si hoy no tienes ganas, haz ese mínimo.", ev: "N2", src: ["Duckworth y otros (2007) y «Grit» (2016)", "Credé, Tynan y Harms (2017): el grit pesa menos de lo que se dijo", "Lally y otros (2010): un día perdido no rompe el hábito", "Amabile y Kramer (2011): el principio del avance", "White y otros (2017): el efecto Batman", "r/getdisciplined, «No Zero Days» (2015): testimonios"] }
);
MX.sort((a, b) => MX_PARTS.findIndex(p => p.id === a.part) - MX_PARTS.findIndex(p => p.id === b.part));

MT.push(
  { id: "cuentaregresiva", g: "coraje", p: "actos", n: "Cuenta 5, 4, 3, 2, 1 y muévete", icon: "comet", ev: "N3", mins: 1, mod: ["rp_act_first"],
    w: "Contar hacia atrás de cinco a uno y moverte en el uno, antes de que la cabeza invente excusas.",
    why: "Es la regla de los cinco segundos de Mel Robbins. No tiene estudios propios. Funciona como una señal de arranque: acorta el rato en que el miedo arma razones para no hacerlo. Se parece a los planes «si pasa, entonces», que sí tienen estudios: decides antes y en el momento solo ejecutas.",
    when: "Cuando ya sabes qué hacer y estás dudando: levantarte, marcar, levantar la mano.",
    st: [["Nota la duda", "«Debería…, pero…»."], ["Cuenta hacia atrás", "5, 4, 3, 2, 1, en voz baja."], ["En el uno, muévete", "Un movimiento físico: te paras, tomas el celular, levantas la mano."], ["Haz solo el primer gesto", "No tienes que terminar, solo arrancar."], ["Anota cuántas veces lo usaste hoy", "Para ver que sí puedes."]],
    say: "Cinco, cuatro, tres, dos, uno. Ya.",
    ex: "Lleva diez minutos mirando el número de su papá para pedirle perdón. Cuenta 5, 4, 3, 2, 1 y marca en el uno.",
    no: "No sirve para cosas que no conviene hacer de impulso, como una compra grande o una decisión de salud. Ahí primero piensa.",
    src: ["Mel Robbins, «The 5 Second Rule» (2017)", "Gollwitzer (1999): planes si pasa, entonces", "Cerebro hipnosis · wiki/supremacia-mental/m15 (actuar primero)"] },
  { id: "tresvalores", g: "coraje", p: "cabeza", n: "¿Qué clase de valor te toca?", icon: "compass", ev: "N3", mins: 3, mod: ["rp_values", "rp_hero_story"],
    w: "Nombrar qué clase de valor te pide la situación para saber qué hacer.",
    why: "Paul Smith separa tres: dar el primer paso con miedo, seguir después de fallar y soltar el qué dirán. Cada una pide algo distinto. Nombrarla te da un paso claro en vez de un «tengo que ser valiente» que no dice nada.",
    when: "Cuando algo te frena y no sabes bien qué es.",
    st: [["Describe la situación", "Una línea."], ["¿Me da miedo empezar?", "Valor del primer paso: hazlo diminuto."], ["¿Ya fallé y me quiero rendir?", "Valor de seguir: cambia la forma, no la meta."], ["¿Me preocupa lo que piensen?", "Valor de soltar el qué dirán: ¿a quién le importa de verdad?"], ["Escoge un paso para ese valor", "Para hoy."]],
    say: "Lo que me toca hoy es el valor de seguir.",
    ex: "Abrió cuatro veces su cuenta de videos y las borró todas. No le falta valor para empezar: le falta el de soltar el qué dirán. Paso: sube un video y no lo mira en veinticuatro horas.",
    no: "No hace falta tener las tres el mismo día. Una a la vez.",
    src: ["Segundo cerebro · Paul Smith, «Lead with a Story», cap. 16"] },
  { id: "frasco", g: "coraje", p: "cabeza", n: "El frasco de batallas ganadas", icon: "trophy", ev: "N2", mins: 5, mod: ["rp_hero_story", "rp_identity_script"],
    w: "Guardar una lista de cosas difíciles que ya superaste para leerla cuando te quieras rendir.",
    why: "David Goggins lo llama su frasco de galletas: cuando ya no puede más, se acuerda de todo lo que ya aguantó. La ciencia lo respalda por otro lado: lo que más sube la confianza en ti es recordar que ya lo hiciste (Bandura).",
    when: "Arma la lista un día tranquilo. Léela en el momento difícil.",
    st: [["Escribe cinco cosas difíciles que superaste", "Grandes o pequeñas."], ["Al lado, qué te sirvió", "Qué hiciste o quién te ayudó."], ["Guárdala donde la veas", "El celular, la billetera, la nevera."], ["Agrega una cada semana", "Aunque sea pequeña."], ["En el momento difícil, lee tres", "Y pregúntate cuál de esas herramientas sirve hoy."]],
    say: "Ya pasé por cosas peores. Esto también lo puedo.",
    ex: "En su lista: «pasé cálculo a la tercera», «salí de una relación que me hacía daño», «aprendí a manejar a los cuarenta». Antes de una entrevista difícil leyó tres y entró.",
    no: "Goggins también habla de la regla del 40 %: que cuando crees que no puedes más, apenas vas en el 40 %. No la uses con el cuerpo: forzarlo con dolor causa lesiones. Escucha a tu médico.",
    src: ["David Goggins, «Can't Hurt Me» (2018)", "Bandura (1977)"] },
  { id: "ningundiacero", g: "coraje", p: "actos", n: "Ningún día en cero", icon: "calendar", ev: "N2", mins: 5, mod: ["rp_act_first", "lv_if_then"],
    w: "Hacer cada día algo por tu meta, aunque sea mínimo.",
    why: "Nació en Reddit, en r/getdisciplined, y miles de personas cuentan que fue lo que por fin les funcionó. Los estudios explican por qué: un hábito se arma repitiendo, y fallar un día no lo rompe si vuelves al siguiente.",
    when: "Con metas largas: un idioma, un negocio, el ejercicio, una tesis.",
    st: [["Escoge tu meta", "Una sola."], ["Define el mínimo", "Una oración, cinco minutos, una flexión."], ["Cada noche pregúntate: ¿hoy fue cero?", "Si no fue cero, una raya."], ["Si fue cero, haz el mínimo antes de dormir", "Dos minutos alcanzan."], ["Si fallaste, al otro día vuelves", "Sin castigo y sin hacer el doble."]],
    say: "Hoy no fue cero.",
    ex: "Su mínimo para aprender guitarra: tocar un acorde. Hay días que toca una hora y otros solo el acorde. A los tres meses ya toca cinco canciones.",
    no: "Si la raya te da ansiedad o te quita el sueño, aflójala: la meta es avanzar, no la cadena.",
    src: ["r/getdisciplined, «No Zero Days» (2015): testimonios", "Lally y otros (2010)"] },
  { id: "regladuro", g: "coraje", p: "actos", n: "La regla de lo difícil", icon: "ladder", ev: "N3", mins: 5, mod: ["rp_values"],
    w: "Escoger algo difícil, quedarte con eso un tiempo fijo y no dejarlo en un mal día.",
    why: "Angela Duckworth la usa en su casa: cada quien escoge algo difícil que exija práctica. Se puede cambiar, pero no antes de terminar el tiempo acordado y nunca en un mal día. Así aprendes que el avance pasa por días feos.",
    when: "Cuando dejas todo a la mitad.",
    st: [["Escoge una cosa difícil", "Que exija práctica."], ["Ponle un tiempo fijo", "Un mes, un semestre, una temporada."], ["Regla: no se deja en un mal día", "Si quieres dejarlo, espera a un día bueno y decide con calma."], ["Al terminar el tiempo, decides", "Sigues, cambias o paras."], ["Anota qué aprendiste", "Aunque decidas parar."]],
    say: "Hoy es un mal día. Hoy no decido nada.",
    ex: "Se inscribió a natación por tres meses. En la tercera semana quería dejarlo después de tragar agua. No decidió ese día. Al mes ya nadaba dos piscinas seguidas.",
    no: "No sirve para quedarte en algo que te hace daño, como una relación o un trabajo donde te maltratan. De ahí se sale.",
    src: ["Angela Duckworth, «Grit» (2016)", "Credé, Tynan y Harms (2017)"] },
  { id: "contrato", g: "coraje", p: "actos", n: "Contrato con algo en juego", icon: "scroll", ev: "N2", mins: 10, mod: ["rp_values"],
    w: "Comprometerte por escrito ante alguien y poner algo en juego si no cumples.",
    why: "En Filipinas, personas que querían dejar de fumar ahorraban en una cuenta que perdían si fallaban la prueba de nicotina. Les fue mejor que a quienes no la tenían (Giné y otros, 2010). Ponerte tus propias fechas también ayuda (Ariely y Wertenbroch, 2002). Y comprometerte ante alguien hace más difícil echarse atrás.",
    when: "Cuando sabes que, en el momento, vas a querer zafarte.",
    st: [["Escribe qué vas a hacer, cuánto y para cuándo", "Que se pueda medir."], ["Escoge un testigo", "Alguien que te pregunte."], ["Pon algo en juego", "Pequeño: invitar el almuerzo, donar a una causa, lavar los platos una semana."], ["Fírmalo y mándale una foto al testigo", "Hoy."], ["Revisen juntos en la fecha", "Y si fallaste, cumple sin drama."]],
    say: "Ya lo firmé. Si no lo hago, invito el almuerzo.",
    ex: "Contrato: «correr tres kilómetros tres veces por semana durante un mes». Testigo: su hermano. En juego: si falla una semana, lava los platos del domingo. Cumplió tres semanas; lavó una vez.",
    no: "Nunca pongas en juego plata que necesitas, ni algo que te humille. Pequeño y que duela un poco, no que te haga daño.",
    src: ["Giné, Karlan y Zinman (2010)", "Ariely y Wertenbroch (2002)", "Cerebro hipnosis · wiki/arquitectura-de-creencias/llam-gran-vision-gran-compromiso (el contrato largo)"] },
  { id: "paquete", g: "coraje", p: "actos", n: "Lo difícil con algo que te gusta", icon: "gift", ev: "N2", mins: 2, mod: ["rp_rituals"],
    w: "Juntar la tarea que evitas con un gusto que solo te das mientras la haces.",
    why: "Katherine Milkman lo llamó empaquetar tentaciones. En su estudio, quienes solo podían oír su audiolibro favorito en el gimnasio fueron un 51 % más al principio. El efecto se va apagando, así que conviene cambiar el gusto de vez en cuando.",
    when: "Con tareas aburridas que sabes que debes hacer.",
    st: [["Escribe la tarea que evitas", "Planchar, caminar, hacer cuentas."], ["Escribe un gusto que te encanta", "Un pódcast, una serie, un café especial."], ["Regla: ese gusto solo va con esa tarea", "Fuera de ahí, no."], ["Empieza hoy", "El gusto te arrastra."], ["Cambia el gusto cuando se gaste", "Cada mes, uno nuevo."]],
    say: "El capítulo nuevo solo lo oigo caminando.",
    ex: "Su novela en audio solo la oye mientras hace las cuentas del negocio. Ahora espera con ganas el viernes de cuentas.",
    no: "No uses de premio algo que te haga daño, como comer de más o apostar.",
    src: ["Milkman, Minson y Volpp (2014)"] },
  { id: "incomodidad", g: "coraje", p: "cuerpo", n: "Una incomodidad elegida al día", icon: "flame", ev: "N3", mins: 5, mod: ["rp_exposure"],
    w: "Hacer a propósito algo pequeño e incómodo cada día para entrenar el aguante.",
    why: "Séneca proponía vivir algunos días con muy poco para perderle el miedo a la pobreza. Epicteto pedía entrenar con cosas pequeñas. La idea es que, si eliges una incomodidad y la aguantas, aprendes que puedes, y eso te sirve cuando llega una que no elegiste. Hay pocos estudios directos; por eso es N3.",
    when: "Una vez al día, con algo pequeño.",
    st: [["Escoge una incomodidad pequeña", "Terminar la ducha con agua fría, subir por las escaleras, no quejarte una mañana, pedir un descuento."], ["Hazla a propósito", "Sabiendo que la escogiste tú."], ["Nota qué dice tu cabeza", "«No puedo», «qué pereza»."], ["Termínala", "Aunque sea corta."], ["Anota: lo aguanté", "Una línea."]],
    say: "Esto lo escogí yo. Lo aguanto.",
    ex: "Cada mañana, los últimos treinta segundos de la ducha con agua fría. Al mes, cuando tuvo que dar una mala noticia en el trabajo, se dijo: «esto también es solo incómodo».",
    no: "El agua fría no es para quien tiene problemas del corazón o de presión, ni en el embarazo, sin hablar antes con el médico. Incómodo no es dolor ni riesgo: nada que te lastime.",
    src: ["Séneca, «Cartas a Lucilio», 18", "Epicteto, «Disertaciones»", "Rachman (1978)"] }
);
Object.assign(MT_EJ, {
  cuentaregresiva: "En la reunión tiene una idea y siente el calor en la cara. Cuenta 5, 4, 3, 2, 1 por dentro y en el uno levanta la mano. La idea no era perfecta. La dijo.",
  tresvalores: "Lleva un año sin terminar su libro. Se pregunta: ¿me da miedo empezar? No, ya empecé. ¿Fallé y me quiero rendir? Sí, dos editoriales dijeron que no. Le toca el valor de seguir: hoy lo manda a una tercera.",
  frasco: "Antes de su primera carrera de diez kilómetros quería devolverse. Leyó su frasco: «cuidé a mi mamá un año en el hospital». Pensó: «esto es una mañana». Corrió.",
  ningundiacero: "Quiere ahorrar. Su mínimo: guardar mil pesos al día en una alcancía. Hay días que guarda más. A fin de año abrió la alcancía y le alcanzó para el regalo que quería.",
  regladuro: "Su hija quería dejar el violín a las dos semanas. Hicieron la regla: hasta junio, y nunca en un mal día. En junio decidió seguir.",
  contrato: "Le debía a su prima terminar su hoja de vida. Le mandó un mensaje: «el domingo a las seis te la mando; si no, te invito el helado». La mandó el sábado.",
  paquete: "Solo se toma su café favorito, el caro, mientras contesta los correos que lleva días aplazando.",
  incomodidad: "Su incomodidad del día: pedir un descuento en la tienda, aunque le dé pena. A veces se lo dan. Siempre aprende que pedir no hace daño."
});
Object.assign(MX_EJ, {
  n21: [
    ["La entrevista en inglés", "Le daba terror. Su primer paso: grabarse un minuto presentándose en inglés. Lo hizo cinco días. En la entrevista le temblaba la voz, pero ya sabía que podía."],
    ["El que volvió a manejar", "Después de un choque no quería volver a manejar. Primer paso: sentarse en el carro con el motor apagado. Luego una vuelta a la manzana. Luego al supermercado."],
    ["El qué dirán en el barrio", "Quería caminar con ropa de ejercicio por su barrio, pero le daba vergüenza. El primer día salió a las seis de la mañana, cuando no había nadie. A la semana ya salía a las siete."]
  ],
  n22: [
    ["La tienda en línea", "Tres meses sin ventas. Su mínimo: subir un producto al día. El día 87 vendió el primero. No sabe si fue suerte, pero sin los 86 anteriores no habría pasado."],
    ["La que habló en tercera persona", "Cuando quería dejar el curso, se escribía: «Lucía, ¿qué harías si tu hermana quisiera dejarlo?». Se contestaba lo que le diría a su hermana."],
    ["El lunes que no llegó", "Siempre empezaba la dieta «el lunes». Cambió a ningún día en cero: cada día, una comida con verdura. Sin lunes. Así siguió."]
  ]
});
Object.assign(MX_DES, {
  n21: ["Escribe algo que te da miedo y bájalo a un paso de diez minutos.", "Da ese paso hoy y mide el miedo antes y después.", "Una semana dando un paso con miedo cada día. Anota cómo baja el número."],
  n22: ["Escribe tu mínimo para los días sin ganas.", "Siete días sin ceros. Si fallas uno, vuelves al otro.", "Un mes sin ceros, con avance a la vista cada viernes."]
});

MX_TALLER.push(
  { id: "primerpaso", n: "Del miedo al primer paso", icon: "flame", d: "Te dan algo que da miedo y tú dices qué clase de valor pide y cuál es el primer paso diminuto.", q: "¿Qué clase de valor pide y cuál es el primer paso?",
    ck: ["Nombra la clase de valor", "El paso se puede hacer hoy en menos de diez minutos", "No espera a que se vaya el miedo"], L: [
      ["«Quiero renunciar y montar mi negocio, pero me da terror.»", "Valor del primer paso. Paso: hoy les pregunto a tres personas si me comprarían. Todavía no renuncio."],
      ["«Quiero pedirle a mi jefe que me pague las horas extra.»", "Valor del primer paso. Paso: hoy anoto las horas de este mes y pido diez minutos de reunión."],
      ["«Ya me rechazaron en ocho entrevistas.»", "Valor de seguir. Paso: le pido a alguien una entrevista de práctica y cambio la respuesta que más me cuesta."],
      ["«Quiero cantar en la fiesta de mi familia, pero qué dirán.»", "Soltar el qué dirán. Paso: hoy le canto una canción a mi hermana, a solas."],
      ["«Quiero decirle a mi pareja que algo me molesta.»", "Valor del primer paso. Paso: escribo la primera frase: «hay algo que me cuesta decirte»."],
      ["«Dejé el gimnasio tres veces.»", "Valor de seguir. Cambio la forma, no la meta: hoy camino quince minutos por el barrio."],
      ["«Me da vergüenza volver a estudiar a mi edad.»", "Soltar el qué dirán. Paso: hoy averiguo los horarios de las clases de la noche."],
      ["«Quiero hablar con mi hijo de algo difícil.»", "Valor del primer paso. Paso: escojo el momento: el sábado en el carro, sin mirarnos de frente."]
    ] }
);
MX_ESC.push(
  { id: "renunciar", n: "«Ya no doy más»", icon: "flame", d: "Tu hermano abrió un negocio hace dos meses y quiere cerrarlo después del primer mes malo. Acompáñalo sin presionar.", L: [
    ["«Este mes vendí la mitad. Ya sabía que esto no era para mí. Lo cierro.»", "Pues sí, mejor busca un empleo.", "Qué mes tan duro. ¿Qué pasó distinto este mes?", "Separas el mal mes de la conclusión «no es para mí»."],
    ["«No sé. Llovió, cerraron la calle y yo no tenía ganas.»", "Eso son excusas.", "O sea que hubo cosas de afuera. ¿Hay algo que sí dependía de ti y quisieras cambiar?", "Le ayudas a separar lo que sí controla."],
    ["«Quizás ofrecer por WhatsApp. Pero me da pena molestar.»", "Ay, no seas tan tímido.", "Ahí hay una clase de valor: soltar el qué dirán. ¿Y si mandas cinco mensajes esta semana y miramos qué pasa?", "Nombras el valor y lo bajas a un paso."],
    ["«Bueno, cinco. Y si el otro mes sigue igual, lo pienso.»", "Así me gusta, nunca te rindas.", "Me parece. No se decide en un mal día. Pongamos una fecha para revisarlo juntos: el 30.", "Es la regla de lo difícil: no se deja en un mal día y se decide con fecha."]
  ] }
);
MX_RETOS.push(
  { id: "valor1", lv: 1, n: "Un paso con miedo", icon: "flame", d: "Hacer hoy algo pequeño que te da miedo.", st: ["Escoge algo que te da miedo hacer y bájalo a un paso de menos de diez minutos. Mide el miedo del 0 al 10. Cuenta 5, 4, 3, 2, 1 y hazlo. Después mide el miedo otra vez y anota qué pasó de verdad."], win: "¿Cuánto miedo tenías antes y cuánto después?", lim: "Nada que ponga en riesgo tu salud, tu plata o tu seguridad." },
  { id: "diacero7", lv: 3, n: "Siete días sin ceros", icon: "calendar", d: "Una semana de determinación, con lo mínimo.", st: [
    "Escoge una meta larga y escribe tu mínimo de los días sin ganas. Hazlo hoy.",
    "Arma tu frasco: cinco cosas difíciles que ya superaste. Hoy, el mínimo o más.",
    "Junta la tarea con un gusto que solo te das mientras la haces.",
    "Hazle un contrato a alguien: qué haces esta semana y qué pones en juego.",
    "Una incomodidad elegida, pequeña. Y el mínimo.",
    "Si quieres dejarlo, usa la regla: no se decide en un mal día. Háblate con tu nombre: «¿qué va a hacer [tu nombre] ahora?».",
    "Cuenta tus días sin cero y lee tu frasco. Decide la semana que viene."
  ], win: "¿Cuántos días no fueron cero y qué te salvó el día más difícil?", lim: "Si fallas un día, el reto sigue. Al otro día vuelves." }
);
Object.assign(MX_LINK, { n21: "primerpaso", n22: "sientonces" });
Object.assign(MX_LINK_ESC, { n21: "no", n22: "renunciar" });

MX_GYM.push({ id: "coraje", n: "Valentía y determinación", icon: "flame", L: [
  ["Cuenta regresiva", 1, "Escoge algo que estás aplazando. Cuenta 5, 4, 3, 2, 1 y haz el primer gesto."],
  ["¿Qué valor me toca?", 2, "Piensa en algo que te frena y nombra la clase de valor: empezar, seguir o soltar el qué dirán."],
  ["Mi frasco", 3, "Escribe tres cosas difíciles que ya superaste y qué te sirvió."],
  ["El mínimo", 1, "Define el mínimo de hoy para tu meta y hazlo ya."],
  ["Con tu nombre", 1, "Pregúntate con tu nombre: «¿qué va a hacer [tu nombre] ahora?»."],
  ["Incomodidad pequeña", 2, "Haz algo pequeño e incómodo a propósito: escaleras, agua fría al final, una hora sin quejarte."],
  ["Paquete", 1, "Junta una tarea que evitas con un gusto que solo te das mientras la haces."],
  ["Realidad y fe", 2, "Escribe cómo está hoy algo difícil, sin adornos, y una línea de fe en el final, sin fecha."],
  ["Soy alguien que…", 2, "Completa la frase y úsala para una cosa difícil de hoy."],
  ["Te atiendo luego", 1, "Nombra una emoción que te distrae, ponle una hora y vuelve a la tarea."],
  ["Un desconocido", 2, "Hazle una pregunta del momento a alguien en una fila o en una sala de espera."]
] });
MX_BOOKS.push(
  { g: "Hoy", n: "«Grit»", who: "Angela Duckworth, 2016", idea: "En metas largas, la pasión y la perseverancia pesan más que el talento.", use: "Quédate con la regla de lo difícil y con seguir en los días feos.", care: "Estudios posteriores encontraron que el efecto es menor de lo que dice el libro.", go: "l:n22" },
  { g: "Hoy", n: "«The 5 Second Rule»", who: "Mel Robbins, 2017", idea: "Cuenta de cinco a uno y muévete antes de que la cabeza te frene.", use: "Como señal de arranque para algo que ya sabes que quieres hacer.", care: "No tiene estudios propios. Es un truco, no una ley.", go: "t:cuentaregresiva" },
  { g: "Con cuidado", n: "«Can't Hurt Me»", who: "David Goggins, 2018", idea: "Endurecer la mente con retos duros y acordarte de lo que ya aguantaste.", use: "El frasco de batallas ganadas.", care: "Su regla del 40 % y forzar el cuerpo con dolor causan lesiones. Toma la idea, no el extremo.", go: "t:frasco" }
);

/* ---------- Aguantar lo largo y valor social ----------
   Stockdale y Pilecki (casos históricos del cerebro de persuasión), compartimentar la emoción (SOP de decisión bajo amenaza)
   y hablar con desconocidos (Epley y Schroeder, 2014). */
MT.push(
  { id: "stockdale", g: "coraje", p: "cabeza", n: "La paradoja de Stockdale: realidad dura, fe en el final", icon: "flag", ev: "N3", mins: 5, mod: ["rp_defusion", "rp_values"],
    w: "Aceptar sin adornos cómo están las cosas hoy, sin perder la fe en que al final vas a salir bien.",
    why: "El almirante Jim Stockdale pasó siete años y medio preso en Vietnam. Contó que los que no aguantaron fueron los optimistas puros: se ponían una fecha de salida y, cuando no llegaba una y otra vez, se quebraban. Los que salieron aceptaban la realidad brutal y no perdían la fe en el final. Evy Poumpouras lo usa en su trabajo: optimista con el plan, sin creerse infalible. Hay estudios afines: soñar solo con el final feliz, sin mirar los obstáculos, se asocia con menos esfuerzo (Oettingen y Mayer, 2002).",
    when: "En un proceso largo e incierto: buscar trabajo, una recuperación, un proyecto que se retrasa.",
    st: [["Escribe la realidad sin adornos", "Con datos: «llevo cinco meses buscando trabajo y van doce entrevistas sin respuesta»."], ["Cambia la pregunta", "De «no puedo creer que me pase esto» a «esto me está pasando; ¿y ahora qué?»."], ["Escribe tu fe en el final, sin fecha", "«Voy a conseguir trabajo», no «para marzo ya lo tengo»."], ["Escoge el paso de hoy", "Uno que dependa de ti."], ["Si pones una fecha, que sea de revisión", "«El 1 de marzo reviso cómo voy», no «el 1 de marzo tiene que estar resuelto»."]],
    say: "Esto es lo que hay. Y voy a salir bien.",
    ex: "Su mamá empezó una recuperación larga. Dejó de decir «en un mes está como nueva» y escribió: «puede tardar un año; hoy la acompaño a la terapia». Los días malos ya no la tumbaban.",
    no: "Aceptar la realidad no es resignarte ni quedarte en algo que te hace daño. Si estás en peligro o en una relación que te lastima, aceptar es reconocerlo y pedir ayuda.",
    src: ["Cerebro persuasión · SOP Miedo y blindaje mental (Evy Poumpouras, «Becoming Bulletproof»), pasos 23 y 24", "Cerebro persuasión · casos/historicos/caso-10-paradoja-de-stockdale", "Oettingen y Mayer (2002), Journal of Personality and Social Psychology: expectativas frente a fantasías"] },
  { id: "pilecki", g: "coraje", p: "raiz", n: "La pregunta de Pilecki: valor que nace de quién eres", icon: "medal", ev: "N3", mins: 5, mod: ["rp_values", "rp_hero_story"],
    w: "Sostener algo difícil por mucho tiempo porque expresa quién eres, y revisar cada tanto si todavía lo eliges.",
    why: "Witold Pilecki, oficial polaco, se dejó arrestar en 1940 para entrar a Auschwitz y organizar la resistencia desde adentro durante casi tres años. No lo pensó como supervivencia ni como premio: era quién era como soldado. Cuando algo pasa de «apoyo esto» a «soy alguien que defiende esto», dar por ello deja de sentirse como pérdida. El cerebro avisa la parte incómoda: el mismo mecanismo empujó a otras personas a causas terribles, así que la fuerza de una convicción no prueba que la causa lo merezca. Lo que separa lo sano de lo dañino es que la duda siga permitida.",
    when: "Cuando algo que vale la pena se pone largo y pesado.",
    st: [["Escribe tu frase de identidad", "«Soy alguien que…» cumple su palabra, no abandona a los suyos, termina lo que empieza."], ["Únela a lo difícil de hoy", "«Hago esta llamada porque soy alguien que…»."], ["Hazlo", "Una acción hoy."], ["Revisa con ojos claros cada mes", "«¿Sigo recibiendo algo que compensa lo que doy? ¿Lo elegiría hoy otra vez?»."], ["Deja la puerta abierta a la duda", "Si dudar se siente como traición, para y habla con alguien de afuera."]],
    say: "Lo hago porque soy alguien que ___.",
    ex: "Cuidaba de noche a su papá enfermo y ya no daba más. Escribió: «soy alguien que no abandona a los suyos», y eso le dio fuerza. Al mes se hizo la pregunta con ojos claros y le pidió a su hermana dos noches por semana: seguir eligiendo también es pedir ayuda.",
    no: "No es aguantar cualquier cosa. Si un grupo, un trabajo o una pareja trata tu duda como traición o te pide cada vez más, esa es la señal de alarma. Nada que te ponga en peligro.",
    src: ["Cerebro persuasión · casos/historicos/caso-06-witold-pilecki", "Cerebro persuasión · SOP Influencia, reclutamiento y lealtad, pasos 31 a 37"] },
  { id: "compartimentar", g: "coraje", p: "cabeza", n: "Compartimentar: te atiendo después", icon: "package", ev: "N3", mins: 2, mod: ["rp_worry_box", "rp_defusion"],
    w: "Apartar un rato una emoción fuerte para poder actuar bien, con una hora fija para volver a ella.",
    why: "Los protocolos de decisión bajo amenaza lo enseñan así: el miedo, la duda o la rabia no desaparecen, pero no deben meterse en la decisión del momento; se reconocen, se guardan y se atienden después. No es suprimir: hacer como si no sintieras nada sube la activación del cuerpo aunque por fuera parezcas en calma (Gross y Levenson, 1997). Ponerle nombre a la emoción ayuda a pensar en vez de solo reaccionar (Lieberman y colegas, 2007). Y la cabeza no hace dos cosas difíciles a la vez: llevar una preocupación a una tarea exigente le quita precisión.",
    when: "Cuando tienes que rendir ya (una reunión, un examen, manejar una situación) y algo te está moviendo por dentro.",
    st: [["Nómbrala", "«Siento miedo», «siento rabia». Sin pelear con ella."], ["Guárdala con hora", "«Esto lo pienso hoy a las siete.» Anótalo."], ["Haz una sola cosa", "La tarea que tienes delante, completa."], ["Cierra con un ritual", "Un gesto que diga «esto termina aquí»: caminar dos minutos, lavarte la cara, cambiarte de ropa."], ["Vuelve a la hora", "Abre el compartimento: escribe, habla con alguien, decide. Si nunca vuelves, no es compartimentar: es evitar."]],
    say: "Te veo. Te atiendo a las siete.",
    ex: "Le llamaron del colegio de su hijo diez minutos antes de presentarle a un cliente. Se dijo: «siento miedo; lo atiendo a las once». Lo anotó, presentó, y a las once llamó al colegio con la cabeza clara.",
    no: "Si es una emergencia real, atiéndela ya. No decidas nada importante en el pico de la emoción. Si cargas algo pesado por mucho tiempo, háblalo con alguien de confianza o con un profesional.",
    src: ["Cerebro persuasión · SOP Decisión y rendimiento bajo amenaza extrema, pasos 11 a 13", "Cerebro persuasión · SOP Compartimentación y cooperación sin confianza total, pasos 22 a 27", "Gross y Levenson (1997), Journal of Abnormal Psychology: esconder la emoción", "Lieberman y colegas (2007), Psychological Science: ponerle nombre a lo que sientes"] },
  { id: "desconocidos", g: "coraje", p: "actos", n: "Hablar con desconocidos", icon: "speech", ev: "N2", mins: 3, mod: ["rp_exposure", "rp_act_first"],
    w: "Hablar un minuto, a propósito, con alguien que no conoces para entrenar el valor social.",
    why: "Nicholas Epley y Juliana Schroeder (2014) les pidieron a pasajeros de tren y de bus en Chicago que hablaran con un desconocido. Antes, la gente predijo que sería incómodo y que la otra persona no querría hablar. Después, los que hablaron disfrutaron más el viaje que los que se quedaron callados. Gillian Sandstrom y Elizabeth Dunn (2014) vieron algo parecido con una charla corta y amable con quien atiende en un café: más ánimo y más sensación de pertenecer. Solemos subestimar cuánto le gusta a la otra persona hablar con nosotros.",
    when: "En una fila, una sala de espera, la tienda del barrio. Una vez al día.",
    st: [["Escoge un lugar público y seguro", "La fila del banco, la tienda, la sala de espera."], ["Predice", "Del 0 al 10, ¿qué tan incómodo va a ser? Anótalo."], ["Abre con algo del momento", "«¿Esta fila siempre es así de lenta?», «qué bonito su perro»."], ["Una pregunta más y escucha", "Con un minuto basta. Despídete amable."], ["Compara", "¿Cómo fue de verdad, del 0 al 10?"]],
    say: "Un minuto. Una pregunta. Ya.",
    ex: "En la sala de espera del médico le preguntó a la señora de al lado por el libro que leía. Hablaron de novelas hasta que la llamaron. Había predicho un 8 de incomodidad; fue un 2.",
    no: "En lugares y horas seguras. Lee las señales: audífonos puestos, respuestas cortas o la mirada en el celular quieren decir «ahora no»; despídete con una sonrisa. No des datos personales ni te vayas a otro lugar con alguien que acabas de conocer.",
    src: ["Epley y Schroeder (2014), Journal of Experimental Psychology: General: subestimamos lo agradable de hablar con desconocidos", "Sandstrom y Dunn (2014), Personality and Social Psychology Bulletin: charlas cortas y sensación de pertenecer"] }
);
Object.assign(MT_EJ, {
  stockdale: "Iba en el sexto mes sin conseguir clientes. Escribió: «hoy no tengo ninguno; voy a tenerlo». Dejó de mirar el calendario y mandó tres propuestas.",
  pilecki: "«Soy alguien que termina lo que empieza.» Con eso terminó la tesis un domingo sin ganas. En enero revisó la pregunta y decidió que la maestría sí la seguía eligiendo.",
  compartimentar: "Discutió con su pareja antes del examen. «Siento rabia; lo hablamos a las ocho.» Hizo el examen y a las ocho hablaron, más tranquilos.",
  desconocidos: "En la fila del supermercado le preguntó al señor de atrás cómo se cocinaba la yuca que llevaba. Salió con una receta y de mejor ánimo."
});
MX_RETOS.push(
  { id: "desconocidos7", lv: 2, n: "Siete días hablando con desconocidos", icon: "speech", d: "Una charla corta al día, cada vez un poco más larga.", st: [
    "Saluda y sonríe a tres personas que no conoces: quien vigila el edificio, quien te cobra, alguien en el ascensor. Antes, predice del 0 al 10 qué tan incómodo será.",
    "Hazle a alguien en una fila una pregunta del momento.",
    "Pregúntale a quien te atiende cómo va su día y escucha la respuesta.",
    "Elogia algo concreto de un desconocido: su perro, la camiseta de su equipo, su bicicleta.",
    "Pídele a alguien una recomendación: un plato, un libro, una ruta.",
    "Conversa dos minutos con alguien en una sala de espera o en el bus.",
    "Repite el reto que más miedo te dio. Compara tus predicciones con lo que pasó de verdad."
  ], win: "¿Cuántos días lo que predijiste fue peor que lo que pasó?", lim: "Solo en lugares públicos y seguros. Si alguien no quiere hablar, despídete amable: eso también es entrenar." }
);
MX_BOOKS.push(
  { g: "Hoy", n: "«Becoming Bulletproof»", who: "Evy Poumpouras, 2020", idea: "Una agente del Servicio Secreto cuenta cómo usar el miedo y armar resiliencia mental.", use: "La paradoja de Stockdale y la pregunta «esto me está pasando; ¿y ahora qué?».", care: "Son lecciones de su experiencia, no estudios.", go: "t:stockdale" }
);
