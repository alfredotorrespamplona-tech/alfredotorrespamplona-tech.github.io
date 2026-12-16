/* ---------- Con Dios: versículos con técnica ----------
   Páginas fe:versos (por necesidad) y fe:v-<id> (pasaje, qué dice hoy, técnica, memorizar y práctica).
   El texto es de la Reina-Valera 1909, de dominio público, con la ortografía de «a» y «o» al día; algunos van recortados en una frase completa.
   La explicación y la técnica son propias. Nada promete un resultado. Se carga después de mente-fe-practica.js.
   Guarda en progress.mente.fe.vs = { id: { n, d, m } } (veces, última fecha, aprendido). */

const FE_VG = [
  ["calma", "Cuando hay miedo o angustia", "im_prepare"], ["mente", "Cuando la cabeza te ataca", "brain"], ["pedir", "Para pedir y decidir", "compass"],
  ["crear", "Para volver real algo", "map"], ["espera", "Mientras esperas", "stopwatch"], ["plata", "Trabajo y dinero", "gem"],
  ["perdon", "Culpa, rabia y perdón", "heart"], ["gente", "Con la gente", "hy_assumed_rapport"], ["valor", "Gratitud, descanso y valor", "gift"]
];

/* id, grupo, referencia, texto, qué dice hoy, técnica, pasos, minutos */
const FE_VERSES = [
  ["fil46", "calma", "Filipenses 4:6", "Por nada estéis afanosos; sino sean notorias vuestras peticiones delante de Dios en toda oración y ruego, con hacimiento de gracias.", "No dice «no sientas». Dice qué hacer con el afán: convertirlo en petición, y meterle gracias.", "Del afán a la petición", ["Escribe la preocupación tal como suena: «¿y si no me alcanza?».", "Dale la vuelta: «Señor, te pido claridad para llegar a fin de mes».", "Añade un «gracias por» que sea de verdad.", "Anota qué te toca hacer a ti hoy."], 4],
  ["pe57", "calma", "1 Pedro 5:7", "Echando toda vuestra solicitud en él, porque él tiene cuidado de vosotros.", "«Solicitud» aquí es preocupación. Se echa, como un bulto que ya pesaba mucho.", "El bulto en la mesa", ["Escoge algo que pese: una piedra, un libro gordo.", "Sostenlo con el brazo estirado y dile a Dios qué cargas.", "Déjalo en la mesa y suelta el aire.", "Si el tema vuelve, mira la mesa: «ya lo dejé ahí»."], 3],
  ["sal563", "calma", "Salmo 56:3", "En el día que temo, yo en ti confío.", "Miedo y confianza caben en el mismo día. Y en la misma frase.", "Una frase, dos respiraciones", ["Entra el aire despacio: «en el día que temo».", "Sácalo más despacio: «yo en ti confío».", "Repite diez veces, sin apretar.", "Da el paso pequeño que el miedo tenía parado."], 2],
  ["mt634", "calma", "Mateo 6:34", "Así que, no os congojéis por el día de mañana; que el día de mañana traerá su fatiga: basta al día su afán.", "No prohíbe planear. Invita a no vivir hoy el cansancio de mañana.", "Dos columnas", ["Dobla una hoja. Arriba a un lado: «hoy». Al otro: «mañana».", "Reparte lo que te da vueltas.", "Haz una cosa de la columna de hoy.", "Guarda la otra mitad hasta mañana. De verdad, en un cajón."], 5],
  ["is4110", "calma", "Isaías 41:10", "No temas, que yo soy contigo; no desmayes, que yo soy tu Dios que te esfuerzo: siempre te ayudaré, siempre te sustentaré con la diestra de mi justicia.", "Son palabras dichas a un pueblo asustado y lejos de casa. «Te esfuerzo» quiere decir «te doy fuerza».", "La mano derecha", ["Pon la mano izquierda sobre la derecha y aprieta un poco.", "Lee el versículo despacio.", "Di en qué momento de hoy necesitas esa mano.", "En ese momento, repite el gesto antes de entrar."], 3],
  ["sal48", "calma", "Salmo 4:8", "En paz me acostaré, y asimismo dormiré; porque solo tú, Jehová, me harás estar confiado.", "Una oración para soltar el día. Alguien más se queda despierto.", "Cerrar el día", ["Una hora antes, deja el celular lejos de la cama.", "Escribe tres pendientes y cierra el cuaderno.", "Acostado, suelta los pies, las manos y la mandíbula.", "Di el versículo cada vez más lento."], 6],

  ["ro122", "mente", "Romanos 12:2", "Y no os conforméis a este siglo; mas reformaos por la renovación de vuestro entendimiento.", "La mente se puede renovar. No de un golpe: como se renueva una casa, cuarto por cuarto.", "Cambia una idea vieja", ["Escribe algo que repites sin revisar: «la gente como yo no estudia».", "Pregunta de quién lo aprendiste y si es verdad.", "Escribe una frase más justa.", "Haz hoy un acto que le dé la razón a la nueva."], 6],
  ["co105", "mente", "2 Corintios 10:5", "Cautivando todo intento a la obediencia de Cristo.", "Un pensamiento puede llegar sin permiso. Que mande es otra cosa. Se le para en la puerta y se le pide el documento.", "Alto en la puerta", ["Cuando llegue la idea, di: «alto».", "Pregúntale tres cosas: ¿es verdad?, ¿me ayuda?, ¿se parece a cómo habla Jesús?", "Si no pasa, contéstale con un versículo que sepas.", "Vuelve a lo que estabas haciendo."], 2],
  ["fil48", "mente", "Filipenses 4:8", "Todo lo que es verdadero, todo lo honesto, todo lo justo, todo lo puro, todo lo amable, todo lo que es de buen nombre; si hay virtud alguna, si alguna alabanza, en esto pensad.", "Un colador para escoger en qué te quedas pensando. No se trata de negar lo malo, sino de no darle toda la mesa.", "El colador", ["Escoge lo último que viste en el celular.", "Pásalo: ¿es verdad?, ¿es justo?, ¿me deja algo bueno?", "Si no pasa, deja de seguir esa cuenta o cierra.", "Busca una cosa amable de hoy y quédate en ella un minuto."], 4],
  ["pr423", "mente", "Proverbios 4:23", "Sobre toda cosa guardada guarda tu corazón; porque de él mana la vida.", "Cuidas la puerta de tu casa. Esta también es una puerta.", "El portero", ["Anota tres cosas que entraron hoy: una charla, una noticia, un comentario.", "Marca cuál te dejó peor.", "Decide su horario, o si ya no entra.", "Anota algo que sí quieres dejar entrar mañana."], 4],
  ["sal425", "mente", "Salmo 42:5", "¿Por qué te abates, oh alma mía, y te conturbas en mí? Espera a Dios; porque aun le tengo de alabar por las saludes de su presencia.", "Quien escribe se habla a sí mismo. Primero pregunta qué pasa, y después se anima. No se regaña.", "Háblale a tu alma", ["Di tu nombre y pregúntate: «¿por qué estás así hoy?».", "Contesta con la verdad, en voz alta.", "Háblate como a alguien que quieres: «esto es duro, y no termina aquí».", "Si llevas más de dos semanas así, cuéntaselo también a un profesional."], 4],
  ["ti17", "mente", "2 Timoteo 1:7", "Porque no nos ha dado Dios el espíritu de temor, sino el de fortaleza, y de amor, y de templanza.", "Tres cosas para cambiar por el susto: fuerza, cariño y dominio propio.", "Tres preguntas antes de entrar", ["Fuerza: ¿cuál es el paso valiente y pequeño?", "Amor: ¿a quién le sirve que yo lo haga?", "Templanza: ¿qué no voy a hacer, aunque me provoquen?", "Entra con las tres respuestas en la mano."], 3],

  ["mt77", "pedir", "Mateo 7:7", "Pedid, y se os dará; buscad, y hallaréis; llamad, y se os abrirá.", "Tres verbos, y los tres se mueven. Primero la boca, luego los pies, luego la mano en la puerta. No es una garantía de recibir lo que uno quiera: unas líneas después habla de un Padre que da cosas buenas.", "Pide, busca, llama", ["Pide: dile a Dios en una frase qué necesitas.", "Busca: averigua hoy un dato que te falta.", "Llama: toca una puerta de verdad. Una llamada, una visita.", "Anota cuál de los tres siempre te saltas."], 5],
  ["stg15", "pedir", "Santiago 1:5", "Y si alguno de vosotros tiene falta de sabiduría, demándela a Dios, el cual da a todos abundantemente, y no zahiere; y le será dada.", "«No zahiere» significa que no te humilla por preguntar. Se puede llegar sin saber.", "La pregunta que falta", ["Cambia «dame esto» por «muéstrame qué no estoy viendo».", "Quédate dos minutos en silencio, con papel cerca.", "Escribe lo que aparezca, sin darlo todavía por cierto.", "Pásalo por tres filtros: ¿es honesto?, ¿no daña a nadie?, ¿qué dice alguien sabio que te conoce?"], 6],
  ["mr924", "pedir", "Marcos 9:24", "Creo, ayuda mi incredulidad.", "Lo dijo un papá desesperado, con fe y con dudas a la vez. Nadie lo echó.", "Las dos manos", ["Abre la mano derecha: di qué sí crees.", "Abre la izquierda: di qué te cuesta creer.", "Júntalas. «Las dos son mías, y te las traigo.»", "Haz hoy algo con la parte que sí crees."], 2],
  ["jn514", "pedir", "1 Juan 5:14", "Y esta es la confianza que tenemos en él, que si demandáremos alguna cosa conforme a su voluntad, él nos oye.", "La confianza está en que te oye. No en que siempre diga que sí.", "Con las manos abiertas", ["Escribe tu petición.", "Debajo escribe: «y si no es bueno para mí o para otros, cámbialo».", "Léela en voz alta con las palmas hacia arriba.", "Mira si quedó algo que le quita a otra persona. Corrígelo."], 3],
  ["pr1522", "pedir", "Proverbios 15:22", "Los pensamientos son frustrados donde no hay consejo; mas en la multitud de consejeros se afirman.", "Decidir con la cabeza caliente y sin hablarlo con nadie sale caro.", "Mi mesa de consejo", ["Escribe la decisión en una línea.", "Escoge tres personas: una que sepa, una que te quiera y una que no te dé siempre la razón.", "Hazles la misma pregunta: «¿qué no estoy viendo?».", "Escucha sin defenderte. Decide tú."], 10],

  ["hab22", "crear", "Habacuc 2:2", "Escribe la visión, y declárala en tablas, para que corra el que leyere en ella.", "A Habacuc le pidieron escribir lo que Dios le mostró. Como costumbre también nos sirve: lo escrito claro se puede seguir.", "Que se lea corriendo", ["Escribe lo que quieres construir, en una sola línea.", "Enséñasela cinco segundos a alguien.", "Pregúntale qué entendió.", "Corrige hasta que lo diga igual. Pégala donde la veas."], 5],
  ["lc1428", "crear", "Lucas 14:28", "¿Cuál de vosotros, queriendo edificar una torre, no cuenta primero sentado los gastos, si tiene lo que necesita para acabarla?", "Jesús usa una torre para hablar de lo que cuesta seguirlo. La imagen es clarísima: siéntate y haz la cuenta.", "La cuenta de la torre", ["Siéntate con papel. Sentado, no en el bus.", "Escribe cuánto cuesta en plata, en tiempo y en paciencia.", "Escribe qué tienes hoy de cada cosa.", "Anota el hueco. Ese hueco es tu oración y también tu tarea."], 8],
  ["pr215", "crear", "Proverbios 21:5", "Los pensamientos del solícito ciertamente van a abundancia; mas todo presuroso, indefectiblemente a pobreza.", "Pensar con cuidado y trabajar parejo rinde más que correr. Es un dicho sabio, no un contrato.", "Despacio y parejo", ["Escoge la decisión que te está apurando.", "Pregunta: ¿quién gana si la tomo hoy?", "Espera una noche antes de firmar o pagar.", "Mañana haz una parte, no todo."], 4],
  ["ec114", "crear", "Eclesiastés 11:4", "El que al viento mira, no sembrará; y el que mira a las nubes, no segará.", "Si esperas el clima perfecto, se te pasa la siembra.", "Siembra con viento", ["Escribe tu excusa del clima: «cuando tenga más tiempo…».", "¿Qué parte se puede sembrar hoy, aunque sople?", "Hazla en diez minutos.", "Anota qué pasó de verdad con el viento."], 10],
  ["lc1610", "crear", "Lucas 16:10", "El que es fiel en lo muy poco, también en lo más es fiel.", "Lo grande se ensaya en lo pequeño: la hora a la que llegas, los mil pesos que devuelves.", "Lo muy poco", ["Escoge algo pequeño que tengas a medias.", "Termínalo hoy como si alguien importante lo fuera a recibir.", "Repítelo mañana.", "Pregunta qué parte de tu sueño se parece a eso."], 10],
  ["stg217", "crear", "Santiago 2:17", "Así también la fe, si no tuviere obras, es muerta en sí misma.", "La oración se levanta de la silla.", "Ora y muévete", ["Mira la última petición de tu cuaderno.", "¿Qué harían tus manos si creyeras que vale la pena?", "Hazlo antes de volver a pedirlo.", "Escribe debajo: «hecho», con la fecha."], 5],

  ["ga69", "espera", "Gálatas 6:9", "No nos cansemos, pues, de hacer bien; que a su tiempo segaremos, si no hubiéremos desmayado.", "Habla de seguir haciendo el bien cuando no se nota. Entre sembrar y recoger hay un tiempo.", "Lo que sí creció", ["Escribe algo bueno que llevas haciendo sin ver fruto.", "Busca tres señales pequeñas de que algo cambió.", "Si estás agotado, descansa hoy. Descansar no es desmayar.", "Decide el próximo gesto, del tamaño que puedas."], 5],
  ["sal377", "espera", "Salmo 37:7", "Calla a Jehová, y espera en él: no te alteres con motivo del que prospera en su camino.", "Hay un cansancio que viene de mirar cómo le va a otro, sobre todo si hace trampa.", "Cierra la ventana ajena", ["Di a quién estás mirando con rabia o envidia.", "Silencia su cuenta siete días.", "Quédate un minuto callado, sin pedir nada.", "Vuelve a tu propio surco: ¿qué toca hoy?"], 4],
  ["is4031", "espera", "Isaías 40:31", "Los que esperan a Jehová tendrán nuevas fuerzas; levantarán las alas como águilas; correrán, y no se cansarán; caminarán, y no se fatigarán.", "Volar, correr, caminar. Hay días de cada uno, y caminar también cuenta.", "¿Volar, correr o caminar?", ["Mide tu energía de hoy: alas, piernas o pasitos.", "Escoge una tarea de ese tamaño.", "Camina diez minutos diciendo el versículo al ritmo de los pasos.", "No te compares con tu día de alas."], 10],
  ["ec31", "espera", "Eclesiastés 3:1", "Para todas las cosas hay sazón, y todo lo que se quiere debajo del cielo, tiene su tiempo.", "No todo es ahora. Saber en qué estación estás quita mucha culpa.", "¿En qué estación estoy?", ["Escoge un tema: trabajo, pareja, salud.", "Di su estación: preparar la tierra, sembrar, cuidar o recoger.", "Escribe qué se hace en esa estación, y qué todavía no.", "Haz solo lo de esta."], 5],

  ["col323", "plata", "Colosenses 3:23", "Y todo lo que hagáis, hacedlo de ánimo, como al Señor, y no a los hombres.", "Cambia para quién lo haces, y cambia cómo lo haces. No es una razón para aguantar un mal trato ni un pago injusto.", "Cambia de jefe por una hora", ["Escoge la tarea que más pereza te da.", "Antes de empezar di: «esto es para ti».", "Hazla una hora con cuidado, sin buscar que te vean.", "Al final mira qué cambió: el trabajo o tú."], 60],
  ["pr66", "plata", "Proverbios 6:6-8", "Ve a la hormiga, oh perezoso, mira sus caminos, y sé sabio; la cual no teniendo capitán, ni gobernador, ni señor, prepara en el verano su comida y allega en el tiempo de la siega su mantenimiento.", "La hormiga guarda cuando hay, sin que nadie la mande.", "El granito", ["Escoge una cantidad tan pequeña que no duela.", "Apártala apenas recibas, antes de gastar.", "Ponla donde no la veas.", "Súbela un poquito dentro de tres meses."], 5],
  ["pr163", "plata", "Proverbios 16:3", "Encomienda a Jehová tus obras, y tus pensamientos serán afirmados.", "Se entrega la obra completa, no solo el susto del final.", "Antes de abrir la puerta", ["Antes de empezar a trabajar, pon las manos en la mesa o en la herramienta.", "Di qué vas a hacer hoy y para quién.", "Pide hacerlo con honestidad.", "Al cerrar, da gracias y di una cosa por mejorar."], 2],
  ["co97", "plata", "2 Corintios 9:7", "Cada uno dé como propuso en su corazón: no con tristeza, o por necesidad; porque Dios ama el dador alegre.", "Se da en libertad. Si alguien te presiona o te promete que se multiplica, eso no es lo que dice aquí.", "Dar con cabeza y alegría", ["Mira primero lo que tu casa necesita.", "Decide una cantidad con calma, no en medio de la presión.", "Dásela a alguien o a algo que puedas ver.", "No esperes nada a cambio. Si te dio tristeza, baja la cantidad."], 5],
  ["pr327", "plata", "Proverbios 3:27", "No detengas el bien de sus dueños, cuando tuvieres poder para hacerlo.", "Si está en tu mano pagar, devolver o reconocer, hazlo ya.", "Lo que ya es de otro", ["Haz la lista: un pago, un libro, un reconocimiento.", "Escoge lo que puedes resolver hoy.", "Entrégalo sin discurso.", "Si debes más de lo que puedes pagar, llama y propón fechas."], 8],

  ["jn19", "perdon", "1 Juan 1:9", "Si confesamos nuestros pecados, él es fiel y justo para que nos perdone nuestros pecados, y nos limpie de toda maldad.", "La culpa pide escondite. Aquí se invita a decirlo, sin maquillaje, y a soltarlo.", "Dilo por su nombre", ["Dile a Dios qué hiciste, sin «es que».", "Lee el versículo despacio.", "Si le hiciste daño a alguien, escribe cómo lo vas a reparar.", "Cuando vuelva la culpa: «eso ya lo hablé, y estoy reparando»."], 5],
  ["col313", "perdon", "Colosenses 3:13", "Perdonándoos los unos a los otros si alguno tuviere queja del otro: de la manera que Cristo os perdonó, así también hacedlo vosotros.", "Perdonar es dejar de cobrar. No es volver, ni callar un abuso, ni fingir que no pasó.", "Rompe el recibo", ["Escribe en un papel qué te debe esa persona: una disculpa, años, plata.", "Dile a Dios cuánto te dolió.", "Cuando puedas, rompe el papel: «ya no te cobro».", "Escribe el límite que sigue en pie."], 8],
  ["ef426", "perdon", "Efesios 4:26", "Airaos, y no pequéis; no se ponga el sol sobre vuestro enojo.", "La rabia se permite. Hacer daño con ella, no. Y mejor no guardarla años.", "Antes de que baje el sol", ["Dale diez minutos al cuerpo: camina, sacude los brazos.", "Escribe: «me enojé porque necesitaba…».", "Dilo hoy en una frase sin insultos. Si no es momento seguro, escríbelo y ponle cita.", "Cierra el día contándoselo a Dios."], 12],
  ["lm322", "perdon", "Lamentaciones 3:22-23", "Es por la misericordia de Jehová que no somos consumidos, porque nunca decayeron sus misericordias. Nuevas son cada mañana; grande es tu fidelidad.", "Lo escribió alguien rodeado de ruinas. No niega el desastre: encuentra una mañana.", "Mañana nueva", ["Al despertar, antes del celular, abre la ventana.", "Di: «hoy es nuevo».", "Nombra el error de ayer en una línea.", "Nombra lo primero que harás distinto."], 2],
  ["is4318", "perdon", "Isaías 43:18-19", "No os acordéis de las cosas pasadas, ni traigáis a memoria las cosas antiguas. He aquí que yo hago cosa nueva: presto saldrá a luz: ¿no la sabréis?", "No te pide borrar la memoria. Pregunta si eres capaz de ver lo que está naciendo.", "Lo que está brotando", ["Escribe algo viejo que sigues mirando.", "Busca una cosa nueva de este mes, aunque sea pequeña.", "Dale diez minutos hoy a la nueva.", "Si lo viejo es un trauma, no lo cargues a solas: busca ayuda profesional."], 10],

  ["stg119", "gente", "Santiago 1:19", "Todo hombre sea pronto para oír, tardío para hablar, tardío para airarse.", "Tres velocidades: rápido el oído, lenta la lengua, más lenta la rabia.", "Tres velocidades", ["En tu próxima charla, deja terminar al otro.", "Repite lo que entendiste: «o sea que…».", "Cuenta dos respiraciones antes de contestar.", "Si la rabia sube, pide una pausa con hora de regreso."], 5],
  ["pr151", "gente", "Proverbios 15:1", "La blanda respuesta quita la ira: mas la palabra áspera hace subir el furor.", "Blanda no es débil. Se puede decir que no, bajito.", "Baja un tono", ["Cuando te hablen duro, baja tú el volumen.", "Empieza por lo que entiendes: «veo que estás molesto».", "Di tu punto en una frase.", "Si hay insultos o peligro, no te quedes: aléjate y busca ayuda."], 3],
  ["ef429", "gente", "Efesios 4:29", "Ninguna palabra torpe salga de vuestra boca, sino la que sea buena para edificación, para que dé gracia a los oyentes.", "Cada palabra pone un ladrillo o lo quita.", "El ladrillo", ["Escoge a una persona de tu casa.", "Dile algo bueno que hizo, con detalle.", "Si ibas a criticar, espera y conviértelo en un pedido.", "En la noche cuenta ladrillos: puestos y quitados."], 4],
  ["ga62", "gente", "Gálatas 6:2", "Sobrellevad los unos las cargas de los otros; y cumplid así la ley de Cristo.", "Ayudar a cargar, y dejarse ayudar. Las dos partes.", "Un extremo del sofá", ["Piensa en alguien que anda con mucho peso.", "Ofrece algo exacto: «el martes llevo el almuerzo».", "Di también qué te pesa a ti, a una persona.", "Acepta que te ayude."], 5],
  ["ec49", "gente", "Eclesiastés 4:9-10", "Mejores son dos que uno; porque tienen mejor paga de su trabajo. Porque si cayeren, el uno levantará a su compañero.", "Un sueño con compañía aguanta más caídas.", "Tu par", ["Escoge a alguien con una meta parecida.", "Acuerden un día fijo para preguntarse: «¿lo hiciste?».", "Cuando uno falle, el otro no regaña: ayuda a volver.", "Revisen en un mes."], 6],

  ["ts518", "valor", "1 Tesalonicenses 5:18", "Dad gracias en todo; porque esta es la voluntad de Dios para con vosotros en Cristo Jesús.", "Dice «en todo», no «por todo». No hay que agradecer el golpe. Se puede encontrar algo bueno aun ese día.", "Gracias con detalle", ["Escoge un momento feo de hoy.", "Busca a alguien o algo que ayudó, aunque fuera poquito.", "Di gracias con detalle: quién, qué, a qué hora.", "Si se puede, díselo a esa persona."], 3],
  ["sal1032", "valor", "Salmo 103:2", "Bendice, alma mía, a Jehová, y no olvides ninguno de sus beneficios.", "La memoria guarda mejor los golpes. Hay que recordarle lo bueno a propósito.", "El frasco", ["Consigue un frasco o abre una nota.", "Cada noche mete un papel con algo bueno.", "El día que estés mal, saca tres.", "Léelos en voz alta."], 2],
  ["sal13914", "valor", "Salmo 139:14", "Te alabaré; porque formidables, maravillosas son tus obras: estoy maravillado, y mi alma lo conoce mucho.", "Tú también estás en esa lista de obras.", "El espejo amable", ["Mírate la cara diez segundos, sin corregir nada.", "Nombra tres cosas que tu cuerpo hizo hoy por ti.", "Di: «esto también es obra tuya».", "Cuídalo con un gesto: agua, sueño, una cita médica."], 2],
  ["sa167", "valor", "1 Samuel 16:7", "El hombre mira lo que está delante de sus ojos, mas Jehová mira el corazón.", "Samuel buscaba un rey y casi escoge por la estatura. Escogieron al que nadie llamó a la sala.", "Segunda mirada", ["Piensa en alguien a quien juzgaste por cómo se ve.", "Hazle una pregunta de verdad hoy.", "Piensa en algo tuyo que nadie ve y que vale.", "Haz una cosa con eso, aunque nadie la vea."], 5],
  ["mt1128", "valor", "Mateo 11:28", "Venid a mí todos los que estáis trabajados y cargados, que yo os haré descansar.", "La invitación es para cansados. No pide llegar bien peinado.", "Diez minutos sin producir", ["Pon diez minutos en el reloj. Siéntate o acuéstate.", "Di qué te tiene así. Después, calla.", "No arregles nada hasta que suene.", "Al levantarte, quita una tarea de la lista de hoy."], 10],
  ["ef210", "valor", "Efesios 2:10", "Porque somos hechura suya, criados en Cristo Jesús para buenas obras, las cuales Dios preparó para que anduviésemos en ellas.", "No tienes que ganarte el valor con lo que haces. Haces cosas buenas porque ya vales.", "Desde ahí", ["Di: «soy obra de sus manos». Sin «pero».", "Piensa en algo que se te da bien y le sirve a otro.", "Hazlo hoy en pequeño, gratis y con gusto.", "Nota la diferencia entre hacerlo para valer y hacerlo porque vales."], 5]
];

MX_TALLER.push({ id: "versiculo", fe: true, n: "Un versículo para esto", icon: "scroll", d: "Te dan una situación. Escoge un pasaje y di cómo lo vas a vivir hoy.", q: "¿Qué pasaje te acompaña y qué haces con él?",
  ck: ["El pasaje sí habla de esto", "Dices qué vas a hacer hoy", "No prometes qué va a pasar"], L: [
    ["Son las dos de la mañana y no puedes dormir pensando en una deuda.", "Mateo 6:34. Anoto la deuda en la hoja de mañana y la guardo en el cajón. A las nueve llamo a proponer fechas. Ahora respiro y descanso."],
    ["Un familiar te gritó delante de todos.", "Proverbios 15:1. Le digo bajito: «así no puedo hablar, en una hora te busco». Camino diez minutos. Vuelvo y le digo qué me dolió."],
    ["Quieres abrir un negocio y llevas un año esperando el momento perfecto.", "Eclesiastés 11:4. Siempre va a haber viento. Hoy preparo diez muestras y se las ofrezco a mis vecinos."],
    ["A tu prima le va muy bien y te cuesta alegrarte.", "Salmo 37:7. Le pido a Dios que me limpie eso. Dejo de mirar sus fotos una semana y vuelvo a lo mío. Cuando pueda, la felicito de verdad."],
    ["Cometiste un error grave en el trabajo y lo estás escondiendo.", "1 Juan 1:9. Se lo digo a Dios sin excusas. Y hoy, antes de irme, se lo cuento a mi jefe con una idea para arreglarlo."],
    ["En una reunión te piden que des dinero «para que se te multiplique». Todos te miran.", "2 Corintios 9:7. Se da en libertad, no por presión. Digo «lo voy a pensar en mi casa» y no doy nada hoy."],
    ["Llevas meses cuidando a tu papá y no te queda energía.", "Gálatas 6:2. También me pueden ayudar a cargar. Hoy le pido a mi hermano los sábados, y busco un grupo para cuidadores."],
    ["Te ofrecen firmar hoy mismo un contrato que no entiendes bien.", "Proverbios 15:22. No firmo. Pido una copia y mañana se la muestro a dos personas que sepan."]
  ] });
MX_RETOS.push(
  { id: "verso1", fe: true, lv: 1, n: "Un versículo para todo el día", icon: "scroll", d: "Uno solo, desde que abres los ojos hasta que los cierras.", st: ["Escoge un pasaje según lo que necesitas hoy. Léelo al despertar, al almorzar y al acostarte. Haz su técnica una vez. En la noche escribe en qué momento te acordaste de él."], win: "¿En qué momento del día te sirvió?" },
  { id: "verso7", fe: true, lv: 3, n: "Siete versículos, siete actos", icon: "scroll", d: "Cada día un pasaje y algo que se hace con las manos.", st: [
    "Salmo 56:3. Di la frase en dos respiraciones y da un paso que te asusta un poco.",
    "Filipenses 4:8. Pasa por el colador lo que ves en el celular. Saca una cuenta.",
    "Lucas 16:10. Termina algo pequeño que tengas a medias.",
    "Proverbios 3:27. Paga, devuelve o reconoce algo que ya es de otro.",
    "Efesios 4:29. Pon tres ladrillos: di tres cosas buenas y verdaderas a tres personas.",
    "Proverbios 15:22. Pídele consejo a alguien que no siempre te da la razón.",
    "Mateo 11:28. Diez minutos de descanso sin culpa. Escribe cuál de los siete quieres repetir."
  ], win: "¿Cuál pasaje se quedó contigo, y qué hiciste por él?", lim: "No es una lista para ganarse nada. Si un día no puedes, sigues al otro." }
);
FE_DES[0].push("Apréndete de memoria un versículo corto, como el Salmo 56:3.");
FE_DES[1].push("Haz la técnica de tres versículos distintos esta semana.");
FE_DES[2].push("Apréndete un pasaje largo y explícaselo a alguien con palabras de hoy, sin corregirlo a él.");

/* ---------- Pantallas ---------- */

function fvOf(id) { return FE_VERSES.find(v => v[0] === id) || null; }
function fvRec(id) { const D = feData(); if (!D.vs || typeof D.vs !== "object") D.vs = {}; return D.vs[id] || (D.vs[id] = {}); }
function fvSeen(id) { return state.progress.mente?.fe?.vs?.[id] || {}; }
function fvRow(v) { const r = fvSeen(v[0]); return `<button type="button" class="fv-row" data-mi="fe:v-${v[0]}"><span><b>${esc(v[2])}</b><em>${esc(v[5])}</em></span><span>${esc(v[4])}</span>${r.n || r.m ? `<small>${[r.n ? `Practicado ${tlPlural(r.n, "vez", "veces")}` : "", r.m ? "Ya te lo sabes" : ""].filter(Boolean).join(" · ")}</small>` : ""}</button>`; }
/* El mismo durante todo el día; cambia con la fecha. */
function fvToday() { const n = [...today()].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7); return FE_VERSES[n % FE_VERSES.length]; }

function fvHomeHtml() {
  const v = fvToday();
  return `<section><h3 class="mi-h">Versículos con técnica</h3><p class="mi-p">${FE_VERSES.length} pasajes ordenados por lo que necesitas. Cada uno trae algo para hacer, no solo para leer.</p>
    <button type="button" class="fv-day" data-mi="fe:v-${v[0]}"><small>El de hoy · ${esc(v[2])}</small><q>${esc(v[3])}</q><span>${esc(v[5])}</span></button>
    <div class="mi-chips fv-go">${FE_VG.map(([g, n]) => `<button type="button" data-mi="fe:versos-${g}">${esc(n)}</button>`).join("")}</div></section>`;
}

function fvList(ws, g) {
  ws.innerHTML = `<div class="mi mx fe" style="${pc(FE_COLOR)}">${miBack("fe", FE_NAME)}<header class="pl-head"><h2>Versículos con técnica</h2><p>¿Qué necesitas hoy? Escoge un pasaje, léelo y hazlo.</p></header>
    <nav class="mi-chips fv-go" aria-label="Ir a un tema">${FE_VG.map(([k, n]) => `<button type="button" data-fvg="${k}">${esc(n)}</button>`).join("")}</nav>
    ${FE_VG.map(([k, n, i]) => `<section id="fv-${k}" tabindex="-1"><h3 class="mi-h mx-cat">${ico(i)} ${esc(n)}</h3><div class="fv-list">${FE_VERSES.filter(v => v[1] === k).map(fvRow).join("")}</div></section>`).join("")}
    <section><h3 class="mi-h">Practícalo</h3><div class="mi-two">${["tal:versiculo", "rt:verso1", "rt:verso7"].map(tlRow).join("")}</div></section>
    <p class="mi-dim">Texto: Reina-Valera 1909. Algunos pasajes van recortados; léelos completos en tu Biblia, con lo que viene antes y después. La explicación y la técnica son nuestras.</p></div>`;
  const to = (k) => { const s = ws.querySelector(`#fv-${k}`); if (s) { s.focus({ preventScroll: true }); s.scrollIntoView({ block: "start" }); } };
  ws.querySelectorAll("[data-fvg]").forEach(b => { b.onclick = () => { sfx("click"); to(b.dataset.fvg); }; });
  if (g) requestAnimationFrame(() => requestAnimationFrame(() => to(g)));
}

function fvPage(ws, v) {
  const [id, g, ref, txt, hoy, tec, st, mins] = v, L = FE_VERSES.filter(x => x[1] === g), next = L[(L.indexOf(v) + 1) % L.length], grp = FE_VG.find(x => x[0] === g);
  ws.innerHTML = `<div class="mi mx fe mx-lesson" style="${pc(FE_COLOR)}">${miBack(`fe:versos-${g}`, grp[1])}
    <section class="mx-carta fv-text"><p>${esc(txt)}</p><small>${esc(ref)} · Reina-Valera 1909</small></section>
    <section><h3 class="mi-h">En palabras de hoy</h3><p class="mi-p">${esc(hoy)}</p></section>
    <section class="card"><h3>La técnica: ${esc(miUncap(tec))}</h3><p class="mi-dim">${mins === 60 ? "Una hora" : `Unos ${mins} minutos`}</p><ol class="fv-st">${st.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
      <div class="row-actions"><button type="button" class="btn-primary" id="fv-ok">Ya lo hice</button>${miReadBtn()}</div><p class="mi-dim" id="fv-n" aria-live="polite"></p></section>
    <section class="card"><h3>Apréndetelo</h3><div id="fv-mem"></div></section>
    <section><h3 class="mi-h">Y ahora</h3><div class="mi-two">${miRow("fe:pedir", "notebook", "Convertirlo en una petición", "Los siete pasos, con tus palabras.")}${miRow(`fe:v-${next[0]}`, "scroll", next[2], next[5])}</div></section></div>`;
  const say = () => { const r = fvSeen(id); ws.querySelector("#fv-n").textContent = r.n ? `Lo has practicado ${tlPlural(r.n, "vez", "veces")}. La última, el ${miDate(r.d)}.` : ""; };
  ws.querySelector("#fv-ok").onclick = () => { const r = fvRec(id); r.n = (r.n || 0) + 1; r.d = today(); persistProgress(); sfx("success"); say(); };
  const rd = ws.querySelector(".mi-read");
  if (rd) rd.onclick = () => miRead([`${ref.replace(":", ", ")}.`, txt, hoy, `La técnica: ${miDot(miUncap(tec))}`, ...st], rd);
  fvMem(ws.querySelector("#fv-mem"), id, txt);
  say();
}

/* Memorizar: cada ronda tapa más palabras. Tocar un hueco lo destapa. */
function fvMem(box, id, txt) {
  const W = txt.split(" "), draw = (lv) => {
    const hide = W.map((w, i) => lv > 0 && (lv === 3 || (w.replace(/[^\p{L}]/gu, "").length > 2 && i % (lv === 1 ? 4 : 2) === 1)));
    const T = [["Léelo dos veces en voz alta.", "Tapar algunas palabras"], ["Dilo completo. Toca un hueco si lo necesitas.", "Tapar más"], ["Casi. Otra vez, en voz alta.", "Taparlo todo"], ["Ahora de memoria. Toca para mirar una palabra.", "Me lo sé"]][lv];
    box.innerHTML = `<p>${T[0]}</p><p class="fv-mem">${W.map((w, i) => (hide[i] ? `<button type="button" data-w="${i}" aria-label="Palabra tapada">${esc(w)}</button>` : esc(w))).join(" ")}</p><div class="row-actions"><button type="button" class="btn-secondary" data-n>${T[1]}</button>${lv ? `<button type="button" class="mi-link" data-r>Volver a verlo</button>` : ""}</div>${fvSeen(id).m ? `<p class="mi-dim">Lo aprendiste el ${esc(miDate(fvSeen(id).m))}.</p>` : ""}`;
    box.querySelectorAll("[data-w]").forEach(b => { b.onclick = () => { b.classList.add("on"); b.removeAttribute("aria-label"); sfx("click"); }; });
    box.querySelector("[data-n]").onclick = () => { if (lv < 3) { sfx("click"); draw(lv + 1); return; } fvRec(id).m = today(); persistProgress(); sfx("success"); toast("Ya va contigo", "Repásalo mañana y en una semana, para que se quede.", "", "scroll"); draw(0); };
    const r = box.querySelector("[data-r]");
    if (r) r.onclick = () => { sfx("click"); draw(0); };
  };
  draw(0);
}

/* Pantallas de esta sección: devuelve null si no es de aquí. */
function fvRoute(ws, id) {
  if (id === "versos" || /^versos-/.test(id || "")) return () => fvList(ws, id.slice(7));
  const v = /^v-/.test(id || "") && fvOf(id.slice(2));
  return v ? () => fvPage(ws, v) : null;
}
function fvTopic(base, id) {
  const v = /^v-/.test(id || "") && fvOf(id.slice(2));
  if (!v) return null;
  return { ...base, key: `x:fe:${v[0]}`, title: v[2], icon: FE_ICON, color: FE_COLOR, rule: `${FE_RULE}\nPASAJE EN PANTALLA: ${v[2]}, Reina-Valera 1909: «${v[3]}». Explicación de la app: ${v[4]} Técnica «${v[5]}»: ${v[6].join(" ")}`, say: [`Este pasaje es ${v[2].replace(":", ", ")}.`, v[3], v[4], `La técnica se llama ${miDot(miUncap(v[5]))}`, ...v[6], "¿Qué estás viviendo hoy que tenga que ver con esto?"] };
}
