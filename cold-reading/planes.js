/* ---------- Cambia tu vida: planes de 21 días y «Lo necesito ahora» ----------
   Un plan = una meta de la vida real, siete técnicas y tres vueltas:
     semana 1, la aprendes · semana 2, la usas con alguien · semana 3, en el momento difícil.
   Volver a cada técnica a los 7 y a los 14 días es lo que hace que se quede.
   Cada día: entrenar, una misión y, por la noche, una nota de 0 a 10. Se guarda en progress.plans.
   «Lo necesito ahora»: qué hacer y qué decir en este momento, en tres pasos. */

const PL_WEEKS = ["Aprende", "Úsalo con alguien", "Hazlo tuyo"];
const PL_WHEN = ["Al despertar", "Después de comer", "Al llegar a casa", "Antes de dormir"];

/* t: [técnica, misión de la semana 2, misión de la semana 3]. La de la semana 1 es la misión de la técnica.
   up: true si lo bueno es que la nota suba; false si lo bueno es que baje. */
const PLANS = [
  { id: "calma", name: "Estar más tranquilo", icon: "cl_calm_pressure", color: "#5ad1e6", up: false,
    get: "Que los nervios no decidan por ti: calmarte rápido, dormir mejor y hablarte bien.",
    ask: "¿Cuánta tensión tuviste hoy?",
    note: "Si la ansiedad o la tristeza no te dejan vivir, o te dan ataques de pánico, habla con un profesional: tiene buen tratamiento. Esto acompaña, no sustituye.",
    t: [
      ["lv_exhale", "Hazlo en una cola, en un semáforo o antes de contestar un mensaje.", "Hazlo en el momento más tenso de hoy, sin que nadie lo note."],
      ["lv_name_emotion", "Tres veces hoy, para y di qué sientes con una palabra exacta.", "Dilo a alguien de confianza: «siento esto y me ayudaría esto otro»."],
      ["lv_next_move", "Elige lo que más te agobia y haz solo los dos primeros minutos.", "Haz el primer paso de eso que llevas una semana esquivando."],
      ["rp_defusion", "A cada pensamiento feo ponle delante: «estoy teniendo el pensamiento de que…».", "Haz algo útil con el pensamiento feo puesto, sin esperar a que se vaya."],
      ["lv_worst_case", "Termina por escrito tres «¿y si…?».", "Haz algo pequeño que te da miedo y compara: ¿qué temías y qué pasó?"],
      ["lv_sleep", "Esta noche, la rampa entera: luz baja, móvil fuera y papel si das vueltas.", "Cuenta cuántas noches cumpliste tu hora de levantarte y arregla lo que falló."],
      ["lv_self_compassion", "Escríbete tres líneas como se las escribirías a un amigo.", "Perdónate algo viejo: escribe qué aprendiste y rompe el papel."]
    ] },
  { id: "seguro", name: "Hablar con seguridad", icon: "vz_presentation", color: "#ff7a59", up: true,
    get: "Que te oigan, te entiendan y se te note tranquilo.",
    ask: "¿Con cuánta seguridad hablaste hoy?",
    t: [
      ["vz_breath", "Antes de una llamada de hoy, tres aires de barriga y habla al soltar.", "Hazlo justo antes de hablar con alguien que te imponga."],
      ["vz_pause", "Espera dos segundos antes de contestar una pregunta.", "Di algo importante, calla tres segundos y deja que lo digieran."],
      ["vz_fillers", "Pide a alguien que te avise de cada «eh» durante cinco minutos.", "Manda un audio de un minuto sin un solo «eh». Si sale uno, repítelo una vez y envíalo."],
      ["vz_ending", "Pide algo hoy bajando la voz al final, como quien pone un punto.", "Da una opinión en grupo y termina la frase con la misma fuerza con la que empezaste."],
      ["vz_assertive", "Di hoy un «prefiero esto» tranquilo, sin pedir perdón.", "Di lo que no te gusta a quien puede cambiarlo. Despacio y sin gritar."],
      ["vz_presentation", "Cuenta algo a dos personas: empieza con un silencio y una frase corta.", "Habla un minuto delante de un grupo: una reunión, una cena o un brindis."],
      ["sa_strong_method", "Explica tu trabajo en un minuto a alguien que no lo conozca.", "Propón una idea tuya en un minuto a quien pueda decir que sí."]
    ] },
  { id: "mios", name: "Cuidar a los míos", icon: "heart", color: "#ff8ac0", up: true,
    get: "Menos peleas, más risas y la sensación de que en casa te escuchan y escuchas.",
    ask: "¿Cómo de cerca estuviste hoy de los tuyos?",
    note: "Si en casa hay miedo, golpes o amenazas, esto no es lo que toca: pide ayuda. En España, 016; en Colombia, 155; o el teléfono de tu país.",
    t: [
      ["lv_bids", "Coge hoy cinco manos tendidas, también la de quien siempre cuenta lo mismo.", "Tiende tú tres: enséñale algo, pregúntale algo, tócale el hombro."],
      ["lv_full_attention", "Una comida entera sin móviles en la mesa. Empieza tú.", "Veinte minutos con quien menos atención le das. Sin prisa y sin pantalla."],
      ["lv_good_news", "Pregunta: «¿qué fue lo mejor de tu día?» y celebra lo que salga.", "Cuenta a otra persona, con él o ella delante, algo bueno que hizo."],
      ["pe_active_listening", "Cuando te cuenten un problema, no des consejos: di con tus palabras lo que has oído.", "Escucha una queja sobre ti hasta el final y di: «entiendo que te dolió esto»."],
      ["lv_closer", "Haz una pregunta que nunca le hayas hecho.", "Cuéntale algo tuyo que no sepa y pregúntale por lo mismo."],
      ["lv_repair", "Acuerden en frío la palabra de freno y pruébenla riéndose.", "Úsala en la primera discusión, o saca con calma un tema que estén esquivando."],
      ["lv_apology", "Pide perdón por algo pequeño de esta semana, sin «pero».", "Pide perdón por algo viejo que todavía pesa."]
    ] },
  { id: "habitos", name: "Cumplir lo que me propongo", icon: "check", color: "#7ddc8b", up: true,
    get: "Dejar de empezar los lunes: costumbres pequeñas que aguantan los días malos.",
    ask: "¿Cuánto cumpliste hoy de lo que te propusiste?",
    t: [
      ["lv_if_then", "¿Se cumplió tu plan? Si no, cambia la señal por otra que veas sí o sí.", "Añade un segundo «si… entonces…» para el día malo."],
      ["lv_environment", "Cambia otras dos cosas de sitio: una en el móvil y otra en la cocina.", "Pide a los de casa que te ayuden con un cambio."],
      ["rp_act_first", "Empieza sin ganas lo que más te cuesta: dos minutos de reloj.", "Haz lo difícil lo primero, antes de mirar el móvil."],
      ["lv_fun_hard", "Elige la tarea más pesada de la semana y pégale algo que te encante.", "Reta a alguien: los dos, veinte minutos, y comparan."],
      ["lv_attention", "Dos tandas de veinticinco minutos con el móvil en otra habitación.", "Una mañana entera sin notificaciones."],
      ["lv_never_twice", "¿Dónde fallaste dos veces seguidas? Haz hoy la versión ridícula.", "Cuenta a alguien tu regla de «nunca dos veces» y pídele que te pregunte."],
      ["lv_weekly", "Quince minutos para mirar la semana, aunque hoy no sea domingo.", "Escribe qué costumbre ya sale sola y cuál será la próxima."]
    ] },
  { id: "limites", name: "Decir que no y poner límites", icon: "rp_boundaries", color: "#f5b93b", up: true,
    get: "Que tu tiempo vuelva a ser tuyo, sin gritos y sin culpa.",
    ask: "¿Cuánto respetaste hoy tu tiempo y lo tuyo?",
    t: [
      ["rp_boundaries", "Di un «no» pequeño hoy, amable y sin excusas.", "Di el «no» que llevas meses debiendo."],
      ["lv_second_order", "Antes de cada «sí» de hoy, pregunta «¿y luego qué?».", "Deshaz un «sí» que te pesa: avisa hoy, cuanto antes mejor."],
      ["vz_assertive", "Di tu «no» con voz lenta y el final hacia abajo.", "Pide que cambien algo que te molesta, mirando a los ojos."],
      ["ch_broken_record", "Si insisten, repite la misma frase tres veces sin subir el tono.", "Úsalo con quien más insiste."],
      ["ch_fogging_technique", "A una crítica, contesta «puede que sí» y sigue con lo tuyo.", "Úsalo en familia, con la crítica de siempre."],
      ["fr_line_in_the_sand", "Elige una línea y dila a quien la pisa.", "Si la pisan, cumple lo que dijiste. Sin gritos."],
      ["ng_polite_evasion", "Sal de una conversación sin mentir y sin quedarte de más.", "Apunta qué temías que pasara al decir que no… y qué pasó de verdad."]
    ] },
  { id: "defensa", name: "Que no me manipulen", icon: "pillar_defense", color: "#64b5f6", up: true,
    get: "Ver el truco a tiempo, frenar la prisa y decidir tú.",
    ask: "¿Cuánto decidiste tú hoy, sin que te empujaran?",
    t: [
      ["cl_influence_defense", "A la primera prisa de hoy, di: «nunca decido en el momento».", "Mira tu última compra por impulso: ¿qué te empujó?"],
      ["cl_manipulation_tactics", "Mira diez minutos de anuncios y ponle nombre al truco de cada uno.", "Piensa en alguien que siempre consigue lo que quiere de ti. ¿Qué hace justo antes?"],
      ["pv_provocation", "Deja una provocación sin morder y mira qué hace la otra persona.", "Contesta a una pulla con una pregunta tranquila: «¿qué necesitas?»."],
      ["rp_boundaries", "Di un «no, gracias» sin explicación.", "Di que no a alguien a quien siempre le dices que sí."],
      ["cl_dark_tactics", "Si una conversación da vueltas, dilo: «así no llegamos a nada; sigo mañana».", "Escribe lo que acordaste con alguien que cambia de versión y envíaselo."],
      ["cl_scams", "Revisa tus mensajes: ¿cuáles te meten prisa o miedo? Bórralos.", "Enseña las tres reglas contra estafas a alguien mayor de tu familia."],
      ["lv_family_plan", "Pregunta en casa la palabra secreta sin avisar. ¿Se acuerdan?", "Caminen juntos hasta el punto de encuentro."]
    ] },
  { id: "leer", name: "Entender a la gente", icon: "eye", color: "#ff9f1c", up: true,
    get: "Notar lo que nadie dice y preguntar en vez de suponer.",
    ask: "¿Cuánto entendiste hoy a quien tenías delante?",
    t: [
      ["pj_baseline", "Mira a alguien cinco minutos cuando está tranquilo: voz, manos, ritmo.", "¿Qué cambió hoy respecto a lo normal? Pregunta, no acuses."],
      ["pj_emotion_map", "Dile a alguien «te noto…» y comprueba si aciertas.", "Acompaña una emoción difícil sin arreglarla."],
      ["l_bayesian", "Antes de pensar mal de alguien, busca otra explicación.", "Pregúntale a esa persona cuál de las dos era."],
      ["sh_microclues", "Con un desconocido en la calle, suma tres pistas antes de pensar nada.", "Hazlo con alguien que conoces poco y compruébalo charlando."],
      ["pv_ted_questions", "Cambia tres «¿qué tal?» por tres «cuéntame».", "Que alguien te hable diez minutos con solo tres preguntas tuyas."],
      ["nl_model_of_the_world", "Cuenta el problema de otra persona como lo contaría ella.", "Con alguien con quien discutes, di su punto de vista hasta que te diga «eso es»."],
      ["vz_read_voice", "Escucha un audio solo por el tono. ¿Cómo está esa persona?", "Cierra los ojos en una llamada y apunta tres cambios de voz."]
    ] },
  { id: "vender", name: "Vender y negociar mejor", icon: "pillar_sales", color: "#81c784", up: true,
    get: "Pedir lo que vale tu trabajo sin presionar y sin encogerte.",
    ask: "¿Cuánto te atreviste hoy a pedir o a proponer?",
    t: [
      ["pe_needs_map", "Antes de ofrecer nada, haz tres preguntas a un cliente o a tu jefe.", "Reescribe tu oferta con las palabras que te dijeron."],
      ["sa_damaging_admission", "Cuenta a alguien para quién NO es lo que ofreces.", "Pon un defecto verdadero de lo tuyo en tu próximo mensaje de venta."],
      ["pe_storytelling", "Cuenta cómo ayudaste a alguien: persona, problema y cambio. Con su permiso.", "Usa esa historia en una venta, en vez de un dato."],
      ["sa_isolate_objection", "A la primera pega, pregunta: «¿es solo eso?».", "Llama a alguien que te dijo que no y pregúntale qué le faltó."],
      ["pe_harvard_batna", "Escribe tu plan B para una negociación real y mejóralo un poco.", "Entra en una negociación sabiendo en qué número te levantas."],
      ["vz_sales", "Di tu precio en voz alta diez veces y luego a una persona. Y calla.", "Di a un cliente nuevo un precio un poco más alto que el de siempre. Y calla."],
      ["ng_clear_next_step", "Termina una conversación con día, hora y quién hace qué.", "Recupera una venta dormida: propón día y hora."]
    ] },
  { id: "sexual", name: "Intimidad sin nervios", icon: "flame", color: "#ff6b8b", up: true, adult: true,
    get: "Calma, control y disfrute: respirar, soltar la pelvis, frenar a tiempo y hablarlo.",
    ask: "¿Cuánta calma y control sentiste hoy?",
    note: "Si hay dolor, sangre, o un problema que dura más de tres meses, pide cita con tu médico o con un fisioterapeuta de suelo pélvico. Esto acompaña, no sustituye.",
    t: [
      ["sx_belly", "Respira así un minuto antes de una conversación que te imponga.", "Úsala a solas, en el momento en que notes que te aceleras."],
      ["sx_reverse", "Ocho repeticiones sentado en el trabajo. Que nadie lo note.", "Hazlo de pie y caminando, a la vez que respiras abajo."],
      ["sx_scale", "Ponle número al enfado o a la prisa y frena en el siete.", "Encuentra a solas la señal de tu cuerpo justo en el siete."],
      ["sx_waves", "Dos olas a solas, sin pantallas y sin prisa.", "Tres olas. La última, la más lenta de todas."],
      ["sx_head", "Acaricia a alguien un minuto, notando solo tu mano.", "Cuando te pilles vigilándote, di en voz alta algo que te gusta."],
      ["sx_talk", "Di una cosa que te gusta y pregunta «¿y a ti?».", "Habla de lo que te da más corte, vestidos y sin prisa."],
      ["sx_slow", "Un abrazo de seis respiraciones, sin nada más.", "Diez minutos de caricias por turnos, sin meta."]
    ] },
  { id: "trabajo", name: "Conseguir trabajo o subir", icon: "ladder", color: "#4dd0e1", up: true,
    get: "Saber qué quieres, contarlo en una frase y moverte cada día.",
    ask: "¿Cuánto te moviste hoy por tu trabajo?",
    t: [
      ["lv_grow", "Repite las cuatro preguntas: ¿en qué número estás ahora?", "Ayuda a otra persona con las cuatro preguntas. Verás las tuyas más claras."],
      ["rp_value_risk", "Di tu frase a dos personas y pregúntales qué entendieron.", "Ponla hoy en tu perfil o al principio de tu currículum."],
      ["vz_interview", "Graba tres logros con un número cada uno y escúchate.", "Haz una entrevista de mentira con alguien, con preguntas difíciles."],
      ["lv_ask_help", "Pide a alguien que mire tu currículum o tu propuesta.", "Pide a alguien que te presente a otra persona."],
      ["ch_short_form_stories", "Cuenta en veinte segundos el problema más difícil que resolviste.", "Cuéntalo a alguien de tu sector y mira qué pregunta."],
      ["pe_harvard_batna", "Busca dos opciones más, aunque no las quieras: son tu plan B.", "Decide tu número mínimo y dilo en voz alta."],
      ["lv_collect_no", "Manda hoy dos propuestas o solicitudes. El punto es mandarlas.", "Escribe a quien de verdad quieres que te contrate."]
    ] },
  { id: "dinero", name: "Mandar en mi dinero", icon: "rp_money_habits", color: "#ffc83d", up: true,
    get: "Mirar tus cuentas sin miedo y gastar en lo que tú elegiste.",
    ask: "¿Cuánto mandaste tú hoy sobre tu dinero?",
    note: "Esto son costumbres, no consejos de inversión. Para deudas o inversiones, habla con alguien que sepa.",
    t: [
      ["rp_money_scripts", "Cuando gastes hoy, escucha: ¿qué frase de tu casa suena?", "Cambia esa frase por otra que te creas y llévala en la cartera."],
      ["rp_money_habits", "Cinco minutos: apunta los tres gastos más grandes del mes.", "Deja una cosa en automático: un ahorro pequeño o un pago."],
      ["in_extreme_anchoring", "Busca tres precios antes de comprar algo.", "Di tú la primera cifra en un trato pequeño."],
      ["lv_second_order", "Pasa una compra que te apetece por los tres «¿y luego qué?».", "Revisa una cuota que pagas y decide si sigue."],
      ["in_sunk_cost_hacking", "Cancela una suscripción que ya no usas.", "Deja algo que sigues pagando «porque ya empezaste»."],
      ["cl_influence_defense", "Espera veinticuatro horas antes de una compra que te tiente.", "Borra la tarjeta guardada de una tienda."],
      ["lv_money_talk", "Ten la charla del café y los números: veinte minutos.", "Segunda charla: ¿cumplimos? ¿Qué cambiamos?"]
    ] },
  { id: "amigos", name: "Hacer amigos y caer bien", icon: "party", color: "#c9a6ff", up: true,
    get: "Empezar una charla, que fluya y volver a verse.",
    ask: "¿Cuánto conectaste hoy con alguien?",
    t: [
      ["hy_assumed_rapport", "Habla con alguien en una cola como si ya se conocieran.", "Saluda por su nombre a tres personas que ves siempre."],
      ["ch_interesting_statements", "Empieza una charla con algo que ves, sin preguntar.", "Hazlo con alguien que te impone."],
      ["ch_multiple_threads", "En una charla, deja tres hilos y mira cuál coge.", "Retoma un hilo de hace una semana: «¿cómo salió lo de…?»."],
      ["lv_closer", "Pregunta por su primer trabajo, su primera casa o su primer viaje.", "Cuenta tú algo un poco más tuyo de lo normal."],
      ["lv_full_attention", "Una charla entera sin mirar el móvil.", "Recuérdale mañana un detalle que te contó hoy."],
      ["lv_friends", "Propón un plan con día y hora a alguien.", "Repite con la misma persona: el segundo café."],
      ["lv_good_news", "Celebra la buena noticia de alguien que no se lo espera.", "Escribe a alguien para preguntarle cómo le salió algo."]
    ] },
  { id: "memoria", name: "Memoria y concentración", icon: "sh_mind_palace", color: "#9b8cff", up: true,
    get: "Terminar lo que empiezas, recordar nombres y aprender en menos tiempo.",
    ask: "¿Cómo de despierta tuviste la cabeza hoy?",
    t: [
      ["lv_attention", "Lee veinte minutos en papel con el móvil en otra habitación.", "Una cosa cada vez durante toda una mañana."],
      ["sh_kim_game", "Entra en un sitio, mira diez segundos y al salir escribe diez cosas.", "Hazlo con personas: ropa, manos y zapatos de tres desconocidos."],
      ["sh_mind_palace", "Guarda la lista de la compra en tu casa mental y ve sin papel.", "Guarda los cinco puntos de algo que tengas que contar y cuéntalo sin mirar."],
      ["lv_recall", "Explica a alguien lo último que aprendiste, sin mirar.", "Repasa lo de hace dos semanas: ¿qué queda? Vuelve solo a lo que falta."],
      ["im_dual_coding", "Convierte tus apuntes o tu plan en un dibujo de un minuto.", "Explica algo a alguien dibujando en una servilleta."],
      ["sh_spatial_memory", "Dibuja de memoria un sitio que pisas a diario.", "Vuelve a casa por otro camino y dibújalo al llegar."],
      ["im_hold_stable", "Mantén una imagen un minuto y cuenta cuántas veces volvió.", "Aprende tres nombres nuevos con una imagen para cada uno."]
    ] }
];

/* ---------- Lo necesito ahora ----------
   t: qué me pasa · id: la técnica · do: tres pasos · say: frase para decir · no: lo que no hay que hacer */
const PL_NOW = [
  { id: "nervios", t: "Estoy muy nervioso", icon: "lv_exhale", tec: "lv_exhale", breath: true, do: ["Dos tragos de aire por la nariz, sin soltar.", "Suelta por la boca muy despacio, hasta vaciarte.", "Otra vez. Y otra. Los hombros caen solos."], say: "Es normal que mi cuerpo se ponga así.", no: "No te ordenes «cálmate». Pisa el freno: suelta largo." },
  { id: "explotar", t: "Voy a explotar", icon: "flame", tec: "lv_ninety", breath: true, do: ["Da un paso atrás o deja el móvil boca abajo.", "Suelta el aire largo tres veces. No repitas la frase en la cabeza.", "Pregúntate: ¿qué límite me han pisado?"], say: "Ahora no. Dame diez minutos y lo hablamos bien.", no: "No escribas la respuesta «para desahogarte». El dedo se va solo." },
  { id: "bloqueo", t: "Me quedé bloqueado", icon: "lock", tec: "lv_next_move", do: ["Pies en el suelo. Suelta el aire.", "Di en una frase qué pasa.", "¿Qué puedo hacer con las manos en dos minutos? Solo eso."], say: "¿Cuál es mi próximo movimiento?", no: "No intentes resolverlo entero en la cabeza." },
  { id: "pelea", t: "Estamos peleando", icon: "swords", tec: "lv_repair", breath: true, do: ["Para en mitad de la frase.", "Reconoce tu parte, aunque sea pequeña.", "Pon hora para volver. Y vuelve."], say: "Freno. Lo estoy diciendo mal. ¿Veinte minutos y seguimos?", no: "No digas «tranquilízate» ni te vayas sin decir cuándo vuelves. Si hay miedo o golpes, sal y pide ayuda." },
  { id: "humillar", t: "Me acaban de dejar mal", icon: "crown", tec: "lv_presidential", do: ["Dos segundos. Cara tranquila.", "Una frase de cuatro palabras.", "Vuelve al tema."], say: "Puede ser. ¿Seguimos?", no: "No busques la réplica perfecta: quien mira no juzga el insulto, juzga cómo lo recibes." },
  { id: "no", t: "Tengo que decir que no", icon: "rp_boundaries", tec: "rp_boundaries", do: ["Agradece en tres palabras.", "Di que no con «esta vez no puedo».", "Calla. No des explicaciones: son agarraderas."], say: "Gracias por pensar en mí. Esta vez no puedo.", no: "No digas «a ver si puedo». Eso es un sí que se paga el sábado." },
  { id: "prisa", t: "Me meten prisa para decidir", icon: "stopwatch", tec: "cl_influence_defense", do: ["Nota la prisa: alguien gana con ella.", "Pide que te lo manden por escrito.", "Pon tú la fecha."], say: "Nunca decido en el momento. Mañana te digo.", no: "Si la oferta se muere por esperar un día, no era tan buena." },
  { id: "estafa", t: "Me piden dinero o un código", icon: "warning", tec: "cl_scams", do: ["Cuelga o cierra el mensaje. Ya.", "Busca tú el número oficial y llama.", "Si dicen ser de tu familia, pide la palabra secreta."], say: "Te llamo yo en cinco minutos.", no: "Nadie serio te pide un código o una transferencia con prisa. Si ya enviaste dinero, llama ahora a tu banco." },
  { id: "pedir", t: "Voy a pedir dinero o un aumento", icon: "gem", tec: "vz_sales", do: ["Decide tu número y tu plan B.", "Di un logro con número.", "Di la cifra y cállate."], say: "Con esto que he conseguido, quiero hablar de mi sueldo. Pensaba en…", no: "No rellenes el silencio ni bajes tú la cifra antes de que contesten." },
  { id: "publico", t: "Voy a hablar en público", icon: "vz_presentation", tec: "vz_presentation", breath: true, do: ["Planta los pies. Suelta el aire.", "Mira a una persona con cara amable.", "Dos segundos de silencio y una primera frase corta."], say: "Les voy a contar una sola cosa.", no: "No pidas perdón por estar nervioso: casi nunca se nota." },
  { id: "perdon", t: "Tengo que pedir perdón", icon: "heart", tec: "lv_apology", do: ["Di lo que hiciste, con «yo».", "Di cómo crees que le dejaste.", "Di qué harás distinto. Y calla."], say: "Me equivoqué. Te dejé… Lo voy a arreglar así…", no: "Ningún «pero». Y nada de «siento si te molestó»." },
  { id: "triste", t: "Alguien lo está pasando mal", icon: "face_compasiva", tec: "pe_active_listening", do: ["Siéntate a su lado y deja el móvil.", "Di con tus palabras lo que oyes.", "Pregunta qué necesita antes de aconsejar."], say: "Qué duro. ¿Quieres que te escuche o que busquemos una salida?", no: "No digas «anímate» ni cuentes lo tuyo. Si habla de hacerse daño, no le dejes solo y llama a emergencias." },
  { id: "mentira", t: "Creo que me ocultan algo", icon: "search", tec: "pv_ted_questions", do: ["Piensa otra explicación, además de la tuya.", "Pide que lo cuente desde el principio.", "Pregunta por un detalle que no espere. Escucha."], say: "Cuéntame otra vez cómo fue, desde el principio.", no: "No acuses por un gesto: ninguna señal prueba una mentira." },
  { id: "prisa_sx", t: "Todo va muy rápido (en la intimidad)", icon: "sx_brake", tec: "sx_brake", rs: "sx_brake", adult: true, do: ["Para del todo. Nada se mueve.", "Aprieta las nalgas cuatro segundos y suelta.", "Sopla el aire muy largo, dos veces. Vuelve cuando estés en el cinco."], say: "Espera un momento, quédate así.", no: "No aprietes la pelvis ni pienses en otra cosa: eso empuja hacia el final." },
  { id: "nervios_sx", t: "Nervioso antes de estar con alguien", icon: "sx_head", tec: "sx_head", rs: "sx_belly", adult: true, do: ["Cinco respiraciones de barriga, con la salida muy larga.", "Nota tus manos: frío, calor, textura.", "Di en voz alta una cosa que te gusta de este momento."], say: "Estoy un poco nervioso y con muchas ganas. ¿Vamos despacio?", no: "No compruebes si todo funciona: cada comprobación lo apaga un poco." },
  { id: "charla", t: "No sé de qué hablar", icon: "speech", tec: "ch_interesting_statements", do: ["Mira alrededor y di algo que ves.", "Pregunta por algo que ya hizo.", "Coge una palabra de su respuesta y tira del hilo."], say: "¿Y cómo acabaste haciendo eso?", no: "No prepares tu próxima frase mientras habla." },
  { id: "dormir", t: "No me puedo dormir", icon: "lv_sleep", tec: "lv_brain_dump", do: ["Levántate. Poca luz y nada de móvil.", "Cinco minutos de papel: todo lo pendiente y un pasito para cada cosa.", "Vuelve cuando tengas sueño. Suelta la mandíbula."], say: "Ya está apuntado. Mañana.", no: "No mires la hora: cada vez que la ves, te despiertas un poco más." },
  { id: "ganas", t: "No arranco", icon: "bolt", tec: "rp_act_first", do: ["Elige una sola cosa.", "Hazla tan pequeña que dé risa.", "Reloj: dos minutos. Al acabar puedes parar."], say: "Solo dos minutos.", no: "No esperes a tener ganas: llegan después de empezar." },
  { id: "mal", t: "Me siento fatal conmigo", icon: "lv_self_compassion", tec: "lv_self_compassion", breath: true, do: ["Mano en el pecho. Di: «esto es difícil».", "Di: «a todo el mundo le pasa alguna vez».", "¿Qué le dirías a un amigo? Dilo con tu nombre."], say: "Estoy haciendo lo que puedo. ¿Qué necesito ahora?", no: "Si piensas en hacerte daño, no te quedes solo: llama ahora a emergencias o a alguien de confianza." }
];

/* ---------- Datos ---------- */

function plData() {
  const p = state.progress;
  if (!p.plans || typeof p.plans !== "object") p.plans = {};
  const d = p.plans;
  if (!d.runs || typeof d.runs !== "object") d.runs = {};
  if (!d.now || typeof d.now !== "object") d.now = {};
  return d;
}
/* Los planes de la casa y los tuyos (los que salen de un test: tests.js). */
function plOwn() { return Object.values(plData().custom || {}).filter(p => p && Array.isArray(p.t) && p.t.length === 7); }
function plOpen(x) { return !x.adult || rsAdult(); }   // lo de adultos, solo si ya dijo que lo es
function plOf(id) { return PLANS.find(p => p.id === id) || plOwn().find(p => p.id === id) || null; }
function plRun(id) { return plData().runs[id] || null; }
function plActive() { const id = plData().active, r = id && plRun(id), p = id && plOf(id); return p && r && !r.end ? { p, r } : null; }
function plClosedToday(r) { return r.days.length > 0 && r.days[r.days.length - 1].d === today(); }
function plDayNum(r) { return Math.min(21, r.days.length + (plClosedToday(r) && !r.ahead ? 0 : 1)); }
function plWeek(n) { return Math.min(2, Math.floor((n - 1) / 7)); }
function plTech(p, n) { return p.t[(n - 1) % 7][0]; }
function plMission(p, n) { const w = plWeek(n), row = p.t[(n - 1) % 7]; return w ? row[w] : (row[3] || prOf(row[0])?.m || ""); }
function plIcon(tec) { const f = findModule(tec); return f ? f.mod.icon : "star"; }
/* La técnica que toca hoy en el plan (la usa el final del entrenamiento para volver aquí). */
function plTodayTech() { const a = plActive(); return a && !(plClosedToday(a.r) && !a.r.ahead) ? plTech(a.p, plDayNum(a.r)) : ""; }
function plAvg(list) { return list.length ? list.reduce((a, b) => a + b, 0) / list.length : null; }
function plNum(n) { return n === null ? "–" : (Math.round(n * 10) / 10).toLocaleString("es"); }
function plGap(a, b) { return Math.round((new Date(`${a}T12:00`) - new Date(`${b}T12:00`)) / 86400000); }

/* ---------- La gráfica del plan: una línea, la nota de cada día ---------- */

function plChart(host, p, r) {
  const pts = [{ n: 0, v: r.m0, note: "Al empezar" }, ...r.days.map((x, i) => ({ n: i + 1, v: x.m, note: x.note || "", d: x.d }))].filter(x => Number.isFinite(x.v));
  if (pts.length < 2) { host.innerHTML = `<p class="muted small">Tu gráfica empieza cuando cierres el primer día.</p>`; return; }
  const W = Math.max(280, Math.min(760, host.clientWidth || 320)), H = 210, L = 30, R = 34, T = 16, B = 34;
  const x = n => L + (n / 21) * (W - L - R), y = v => T + (1 - v / 10) * (H - T - B);
  const last = pts[pts.length - 1];
  const bands = [0, 1, 2].map(w => `
    <rect x="${x(w * 7)}" y="${T}" width="${x(7) - x(0)}" height="${H - T - B}" class="${w % 2 ? "pl-band" : "pl-band alt"}"/>
    <text x="${x(w * 7 + 3.5)}" y="${H - 10}" text-anchor="middle" class="pl-ax">${W < 420 ? "Sem." : "Semana"} ${w + 1}</text>`).join("");
  host.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="${esc(`${p.ask} Empezaste en ${r.m0} y ahora estás en ${last.v}.`)}">
      ${bands}
      ${[0, 5, 10].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="pl-grid"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" class="pl-ax">${v}</text>`).join("")}
      <line x1="${L}" x2="${W - R}" y1="${y(r.m0)}" y2="${y(r.m0)}" class="pl-base"/>
      <polyline points="${pts.map(q => `${x(q.n)},${y(q.v)}`).join(" ")}" class="pl-line"/>
      ${pts.map((q, i) => `<circle cx="${x(q.n)}" cy="${y(q.v)}" r="${i === pts.length - 1 ? 6 : 4.5}" class="pl-dot"/>`).join("")}
      <text x="${x(last.n) + 11}" y="${y(last.v) + 5}" class="pl-val">${last.v}</text>
      ${pts.map((q, i) => `<rect x="${x(q.n) - 12}" y="${T}" width="24" height="${H - T - B}" fill="transparent" class="pl-hit" tabindex="0" data-i="${i}"><title>${esc(q.n ? `Día ${q.n}: ${q.v}` : `Al empezar: ${q.v}`)}</title></rect>`).join("")}
    </svg>
    <p class="pl-read" aria-live="polite"></p>`;
  const read = host.querySelector(".pl-read");
  const show = q => { read.innerHTML = `<b>${q.n ? `Día ${q.n}` : "Al empezar"}: ${q.v}</b>${q.n && q.note ? ` · «${esc(q.note)}»` : ""}`; };
  host.querySelectorAll(".pl-hit").forEach(el => { const q = pts[Number(el.dataset.i)]; ["mouseenter", "focus", "click"].forEach(ev => el.addEventListener(ev, () => show(q))); });
  show(last);
}

function plStatsHtml(p, r) {
  const w = plWeek(Math.max(1, r.days.length)), week = plAvg(r.days.slice(w * 7, w * 7 + 7).map(x => x.m).filter(Number.isFinite));
  const did = r.days.filter(x => x.mi === "y").length, diff = week === null ? 0 : week - r.m0;
  const good = p.up ? diff > 0 : diff < 0;
  return `
    <dl class="pl-stats">
      <div><dt>Al empezar</dt><dd>${r.m0}</dd></div>
      <div><dt>Media de la semana ${w + 1}</dt><dd>${plNum(week)}${week !== null && Math.abs(diff) >= 0.1 ? ` <small class="${good ? "ok" : "ko"}">${diff > 0 ? "▲" : "▼"} ${plNum(Math.abs(diff))}</small>` : ""}</dd></div>
      <div><dt>Días cerrados</dt><dd>${r.days.length}<small> de 21</small></dd></div>
      <div><dt>Misiones hechas</dt><dd>${did}</dd></div>
    </dl>`;
}

function plTableHtml(r) {
  if (!r.days.length) return "";
  const w = { y: "Hecha", h: "A medias", n: "No" };
  return `<details class="pl-diary"><summary>Ver mi diario</summary><ol>${r.days.map((x, i) => `<li><b>Día ${i + 1}</b> · ${esc(prOf(x.t)?.n || "")} · ${x.m}/10 · Misión: ${w[x.mi] || "–"}${x.note ? `<p>${esc(x.note)}</p>` : ""}</li>`).join("")}</ol></details>`;
}

/* ---------- Pantalla: los planes ---------- */

function renderPlansView(ws) {
  const a = plActive();
  if (state.planPick && plOf(state.planPick)) { plStartScreen(ws, plOf(state.planPick)); return; }
  if (a && !state.planList) { plDayScreen(ws, a.p, a.r); return; }
  plListScreen(ws);
}

function plListScreen(ws) {
  const a = plActive();
  ws.innerHTML = `
    <div class="pl-wrap">
      <header class="pl-head">
        <h2>¿Qué quieres cambiar?</h2>
        <p>Elige una cosa. Veintiún días, diez minutos al día: entrenas una técnica, haces una misión en la vida real y por la noche te pones nota.</p>
      </header>
      <button type="button" class="btn-primary" data-pltest>${ico("clipboard")} No sé cuál: hazme un test</button>
      ${a ? `<button type="button" class="btn-secondary pl-back">${ico("calendar")} Volver a mi plan: ${esc(a.p.name)}</button>` : ""}
      <div class="pl-list">
        ${[...plOwn(), ...PLANS.filter(plOpen)].map(p => {
          const r = plRun(p.id), st = r ? (r.end ? "Terminado" : `Día ${plDayNum(r)} de 21`) : "";
          return `
          <button type="button" class="pl-item" style="${pc(p.color)}" data-plan="${p.id}">
            <span class="pl-ico">${ico(p.icon)}</span>
            <span class="pl-txt"><b>${esc(p.name)}</b><span>${esc(p.own ? "Hecho con las respuestas de tu test." : p.get)}</span></span>
            ${st ? `<span class="pl-tag">${esc(st)}</span>` : ""}
          </button>`;
        }).join("")}
      </div>
    </div>`;
  ws.querySelector(".pl-back")?.addEventListener("click", () => { sfx("click"); state.planList = false; renderWorkspace(); });
  ws.querySelector("[data-pltest]").onclick = () => { sfx("click"); go("tests", { testOpen: "", testResult: "" }); };
  ws.querySelectorAll("[data-plan]").forEach(b => { b.onclick = () => {
    sfx("click");
    const r = plRun(b.dataset.plan);
    if (r && !r.end) { plData().active = b.dataset.plan; state.planList = false; saveSoon(); }
    else state.planPick = b.dataset.plan;
    renderWorkspace(); window.scrollTo({ top: 0 });
  }; });
}

/* El arranque: por qué, cuánto hoy y cuándo. */
function plStartScreen(ws, p) {
  const cur = plActive();
  let m0 = null, when = PL_WHEN[2];
  ws.innerHTML = `
    <div class="pl-wrap" style="${pc(p.color)}">
      <button type="button" class="btn-secondary btn-sm pl-back">◀ Otros planes</button>
      <header class="pl-head pl-hero">
        <span class="pl-ico">${ico(p.icon)}</span>
        <div><h2>${esc(p.name)}</h2><p>${esc(p.get)}</p></div>
      </header>
      ${p.note ? `<p class="pl-note">${ico("warning")} ${esc(p.note)}</p>` : ""}
      <div class="card">
        <h3>Las siete técnicas de tu plan</h3>
        <ol class="pl-seven">${p.t.map(x => `<li>${ico(plIcon(x[0]))}<span><b>${esc(prOf(x[0])?.n || "")}</b>${esc(prOf(x[0])?.c || "")}</span></li>`).join("")}</ol>
        <p class="muted">Semana 1: las aprendes. Semana 2: las usas con alguien. Semana 3: en los momentos difíciles.</p>
      </div>
      <div class="card pl-form">
        <h3>Antes de empezar</h3>
        <div class="pl-scale">${prScaleHtml(`${p.ask.replace("hoy", "esta semana")} (de 0 a 10)`)}</div>
        <label class="pl-lab">¿Por qué quieres cambiar esto? Una frase, para el día que no tengas ganas.
          <textarea id="pl-why" rows="2" maxlength="300" placeholder="Porque estoy harto de callarme en las reuniones…"></textarea></label>
        <p class="pr-q">¿Cuándo lo harás cada día?</p>
        <div class="pl-chips" role="group" aria-label="Momento del día">${PL_WHEN.map(w => `<button type="button" class="${w === when ? "on" : ""}" aria-pressed="${w === when}" data-when="${esc(w)}">${esc(w)}</button>`).join("")}</div>
        <p class="pl-ifthen" id="pl-ifthen"></p>
        ${cur ? `<p class="muted small">Tu plan «${esc(cur.p.name)}» se queda guardado: puedes volver cuando quieras.</p>` : ""}
        <button type="button" class="btn-primary" id="pl-go" disabled>${ico("bolt")} Empezar mi día 1</button>
        <p class="muted small" id="pl-miss">Ponte primero una nota de 0 a 10.</p>
      </div>
    </div>`;
  const say = () => { document.getElementById("pl-ifthen").textContent = `${when}, abro la app y hago mi día.`; };
  say();
  ws.querySelector(".pl-back").onclick = () => { sfx("click"); state.planPick = ""; state.planList = true; renderWorkspace(); };
  prBindScale(ws, n => { m0 = n; document.getElementById("pl-go").disabled = false; document.getElementById("pl-miss").hidden = true; });
  ws.querySelectorAll("[data-when]").forEach(b => { b.onclick = () => { sfx("click"); when = b.dataset.when; ws.querySelectorAll("[data-when]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); say(); }; });
  document.getElementById("pl-go").onclick = () => {
    const d = plData();
    if (d.runs[p.id]) (d.past = d.past || []).push({ id: p.id, ...d.runs[p.id] });
    d.runs[p.id] = { start: today(), m0, why: document.getElementById("pl-why").value.trim().slice(0, 300), when, days: [], rev: {} };
    d.active = p.id;
    state.planPick = ""; state.planList = false;
    track("train"); sfx("quest"); confetti();
    persistProgress();
    renderWorkspace(); window.scrollTo({ top: 0 });
  };
}

/* El día: entrenar, misión y cierre de la noche. */
function plDayScreen(ws, p, r) {
  if (r.end) { plEndScreen(ws, p, r); return; }
  const closed = plClosedToday(r) && !r.ahead, n = plDayNum(r), w = plWeek(n);
  const owe = r.days.length && r.days.length % 7 === 0 && !r.rev[r.days.length / 7];
  if (owe) { plReviewScreen(ws, p, r, r.days.length / 7); return; }
  const tec = plTech(p, n), d = prOf(tec), trained = prRec(tec).r === today();
  const gap = r.days.length ? plGap(today(), r.days[r.days.length - 1].d) : 0;
  const next = r.days.length < 21 ? prOf(plTech(p, r.days.length + 1)) : null;
  ws.innerHTML = `
    <div class="pl-wrap" style="${pc(p.color)}">
      <header class="pl-head pl-hero">
        <span class="pl-ico">${ico(p.icon)}</span>
        <div>
          <h2>${esc(p.name)}</h2>
          <p>Semana ${w + 1}: ${PL_WEEKS[w].toLowerCase()} · día ${n} de 21</p>
        </div>
      </header>
      <div class="pl-track" role="img" aria-label="${r.days.length} de 21 días cerrados">${Array.from({ length: 21 }, (_, i) => `<i class="${i < r.days.length ? "done" : i === n - 1 && !closed ? "on" : ""}"></i>`).join("")}</div>
      ${gap > 2 && !closed ? `<p class="pl-note">${ico("heart")} Llevas ${gap} días sin pasar por aquí. No pasa nada: hoy vale la versión pequeña. Lee la misión y hazla en dos minutos.</p>` : ""}
      ${closed ? `
        <div class="card pl-closed">
          ${pfImg("happy")}
          <div><h3>Día ${r.days.length} cerrado</h3>
          <p>${next ? `Mañana toca «${esc(next.n)}».` : "Solo queda mirar lo que has cambiado."} ${r.why ? `Y recuerda por qué: <b>${esc(r.why)}</b>` : ""}</p>
          ${next ? `<button type="button" class="btn-secondary btn-sm" id="pl-ahead">Hacer otro día ahora</button>` : ""}</div>
        </div>` : `
        <section class="card pl-step ${trained ? "done" : ""}">
          <h3><span class="pl-no">${trained ? "✓" : "1"}</span> Entrena: ${esc(d?.n || "")}</h3>
          <p>${esc(d?.c || "")}</p>
          <button type="button" class="${trained ? "btn-secondary" : "btn-primary"}" id="pl-train">${ico(trained ? "repeat" : "bolt")} ${trained ? "Entrenar otra vez" : w && prDone(tec) ? "Repasarla · 1 min" : `Entrenar · ${d ? prMins(d) : 5} min`}</button>
        </section>
        <section class="card pl-step">
          <h3><span class="pl-no">2</span> Tu misión de hoy</h3>
          <p class="pl-mission">${esc(plMission(p, n))}</p>
          ${d && d.st.length && d.k !== "hazlo" ? `<details class="pl-formula"><summary>Ver la fórmula</summary>${prBlocksHtml(d, { examples: true })}</details>` : ""}
        </section>
        <section class="card pl-step">
          <h3><span class="pl-no">3</span> Cierra el día</h3>
          <p class="pr-q">¿Cómo fue la misión?</p>
          <div class="pl-chips" role="group" aria-label="Misión">${[["y", "La hice"], ["h", "A medias"], ["n", "Hoy no"]].map(x => `<button type="button" aria-pressed="false" data-mi="${x[0]}">${x[1]}</button>`).join("")}</div>
          <div class="pl-scale">${prScaleHtml(p.ask)}</div>
          <label class="pl-lab">¿Qué pasó? Una frase basta.
            <textarea id="pl-note" rows="2" maxlength="400" placeholder="Hoy…">${esc(r.draft || "")}</textarea></label>
          <button type="button" class="btn-primary" id="pl-close" disabled>${ico("check")} Cerrar el día ${n}</button>
        </section>`}
      <section class="card">
        <h3>${ico("chart")} Cómo vas</h3>
        <p class="muted small">${esc(p.ask)} ${p.up ? "Cuanto más arriba, mejor." : "Cuanto más abajo, mejor."}</p>
        <div class="pl-chart"></div>
        ${plStatsHtml(p, r)}
        ${plTableHtml(r)}
      </section>
      ${p.note ? `<p class="pl-note">${ico("warning")} ${esc(p.note)}</p>` : ""}
      <div class="row-actions">
        <button type="button" class="btn-secondary btn-sm" data-go="now">${ico("warning")} Lo necesito ahora</button>
        <button type="button" class="btn-secondary btn-sm" id="pl-others">${ico("map")} Ver otros planes</button>
      </div>
    </div>`;
  plChart(ws.querySelector(".pl-chart"), p, r);
  ws.querySelector('[data-go="now"]').onclick = () => { sfx("click"); go("now", { nowOpen: "" }); };
  document.getElementById("pl-others").onclick = () => { sfx("click"); state.planList = true; renderWorkspace(); window.scrollTo({ top: 0 }); };
  const ahead = document.getElementById("pl-ahead");
  if (ahead) ahead.onclick = () => { sfx("click"); r.ahead = true; saveSoon(); renderWorkspace(); window.scrollTo({ top: 0 }); };
  const train = document.getElementById("pl-train");
  if (train) train.onclick = () => { sfx("click"); prLaunch(tec, Boolean(w) && prDone(tec)); };
  const close = document.getElementById("pl-close");
  if (!close) return;
  let mi = "", m = null;
  const ready = () => { close.disabled = !(mi && m !== null); };
  ws.querySelectorAll("[data-mi]").forEach(b => { b.onclick = () => { sfx("click"); mi = b.dataset.mi; ws.querySelectorAll("[data-mi]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); ready(); }; });
  prBindScale(ws, v => { m = v; ready(); });
  const note = document.getElementById("pl-note");
  note.oninput = () => { r.draft = note.value.slice(0, 400); saveSoon(); };
  close.onclick = () => {
    r.days.push({ d: today(), t: tec, mi, m, note: note.value.trim().slice(0, 400) });
    delete r.draft; delete r.ahead;
    const xp = mi === "y" ? 50 : mi === "h" ? 30 : 15;
    state.progress.game.bonus_xp += xp;
    if (mi === "y") { state.progress.game.missions[tec] = true; if (prRec(tec).m) Object.assign(prRec(tec).m, { st: "ok", done: today(), what: note.value.trim().slice(0, 160) }); }
    track("train"); track("correct");
    if (r.days.length === 21) r.full = today();
    sfx("quest");
    if (r.days.length % 7 === 0) confetti();
    toast(`Día ${r.days.length} cerrado`, `+${xp} XP`, "quest", "check");
    persistProgress();
    renderSidebar(); renderWorkspace(); window.scrollTo({ top: 0 });
  };
}

/* Cada siete días, tres preguntas. */
function plReviewScreen(ws, p, r, k) {
  const week = r.days.slice((k - 1) * 7, k * 7);
  const avg = plAvg(week.map(x => x.m)), best = [...week].sort((a, b) => p.up ? b.m - a.m : a.m - b.m)[0];
  ws.innerHTML = `
    <div class="pl-wrap" style="${pc(p.color)}">
      <header class="pl-head pl-hero"><span class="pl-ico">${ico("calendar")}</span><div><h2>Semana ${k} terminada</h2><p>Empezaste en ${r.m0}. Tu media esta semana: ${plNum(avg)}.</p></div></header>
      <section class="card"><div class="pl-chart"></div>${best ? `<p>Tu mejor día usaste <b>«${esc(prOf(best.t)?.n || "")}»</b>${best.note ? `: «${esc(best.note)}»` : "."}</p>` : ""}</section>
      <section class="card pl-form">
        <label class="pl-lab">¿Qué salió bien, aunque sea pequeño?<textarea id="rv-a" rows="2" maxlength="300"></textarea></label>
        <label class="pl-lab">¿Qué se puso en medio?<textarea id="rv-b" rows="2" maxlength="300"></textarea></label>
        <label class="pl-lab">${k < 3 ? "La semana que viene, ¿qué harás distinto?" : "¿Con qué te quedas para siempre?"}<textarea id="rv-c" rows="2" maxlength="300"></textarea></label>
        <button type="button" class="btn-primary" id="rv-go">${ico("check")} ${k < 3 ? `Empezar la semana ${k + 1}` : "Ver lo que he cambiado"}</button>
      </section>
    </div>`;
  plChart(ws.querySelector(".pl-chart"), p, r);
  document.getElementById("rv-go").onclick = () => {
    const v = id => document.getElementById(id).value.trim();
    r.rev[k] = { a: v("rv-a"), b: v("rv-b"), c: v("rv-c"), d: today() };
    state.progress.game.bonus_xp += 60;
    if (k === 3) { r.end = today(); delete plData().active; state.progress.game.bonus_xp += 300; confetti(); sfx("quest"); persistProgress(); plEndScreen(ws, p, r); window.scrollTo({ top: 0 }); return; }
    sfx("quest");
    persistProgress();
    renderWorkspace(); window.scrollTo({ top: 0 });
  };
}

function plEndScreen(ws, p, r) {
  const last = plAvg(r.days.slice(14).map(x => x.m)), notes = r.days.map((x, i) => ({ ...x, i })).filter(x => x.note && x.mi === "y");
  const better = last !== null && (p.up ? last > r.m0 : last < r.m0);
  ws.innerHTML = `
    <div class="pl-wrap" style="${pc(p.color)}">
      <div class="card pr-end">
        ${pfImg("happy")}
        <h3>Veintiún días. Lo hiciste.</h3>
        <p class="pr-score">De <b>${r.m0}</b> a <b>${plNum(last)}</b></p>
        <p class="pr-idea">${better ? "Esa diferencia la hiciste tú, un día detrás de otro." : "La nota no se movió mucho, y eso también es información. Mira qué días fueron mejores y qué hiciste distinto."}</p>
      </div>
      <section class="card"><h3>${ico("chart")} Tu camino</h3><div class="pl-chart"></div>${plStatsHtml(p, r)}${plTableHtml(r)}</section>
      ${r.rev[3]?.c ? `<section class="card"><h3>${ico("heart")} Con qué te quedas</h3><p class="pl-mission">${esc(r.rev[3].c)}</p></section>` : ""}
      ${notes.length ? `<section class="card"><h3>${ico("notebook")} Cosas que hiciste</h3><ul class="pl-did">${notes.slice(-6).map(x => `<li>${ico("check")} <span><b>Día ${x.i + 1}.</b> ${esc(x.note)}</span></li>`).join("")}</ul></section>` : ""}
      <div class="row-actions"><button type="button" class="btn-primary" id="pl-new">${ico("map")} Elegir otro plan</button></div>
    </div>`;
  plChart(ws.querySelector(".pl-chart"), p, r);
  document.getElementById("pl-new").onclick = () => { sfx("click"); state.planList = true; renderWorkspace(); window.scrollTo({ top: 0 }); };
}

/* ---------- Pantalla: lo necesito ahora ---------- */

function renderNowView(ws) {
  const s = PL_NOW.find(x => x.id === state.nowOpen);
  if (s) { plNowScreen(ws, s); return; }
  ws.innerHTML = `
    <div class="pl-wrap">
      <header class="pl-head"><h2>¿Qué te pasa ahora?</h2><p>Toca lo que se parezca. Te doy tres pasos y una frase.</p></header>
      <div class="pl-now">
        ${PL_NOW.filter(plOpen).map(x => `<button type="button" data-now="${x.id}">${plNowIco(x)}<span>${esc(x.t)}</span></button>`).join("")}
      </div>
      ${plHelpHtml()}
    </div>`;
  ws.querySelectorAll("[data-now]").forEach(b => { b.onclick = () => { sfx("click"); go("now", { nowOpen: b.dataset.now }); }; });
}

/* Los iconos de las técnicas nuevas salen de su ficha. */
function plNowIco(x) { const f = findModule(x.icon); return ico(f ? f.mod.icon : x.icon); }

function plHelpHtml() {
  return `<p class="pl-note">${ico("warning")} Si hay peligro, violencia o ganas de hacerte daño, deja la app y llama: 112 en España, 123 en Colombia, 911 en muchos países de América, o el número de emergencias del tuyo.</p>`;
}

function plNowScreen(ws, s) {
  const f = findModule(s.tec), d = prOf(s.tec);
  ws.innerHTML = `
    <div class="pl-wrap" style="${pc(f?.pillar.color || "#9b6bff")}">
      <button type="button" class="btn-secondary btn-sm pl-back">◀ Otra cosa</button>
      <header class="pl-head pl-hero"><span class="pl-ico">${plNowIco(s)}</span><div><h2>${esc(s.t)}</h2><p>Haz esto, en orden.</p></div></header>
      <ol class="pl-do">${s.do.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
      ${s.rs ? `<button type="button" class="btn-primary" data-rs="${s.rs}">${ico("stopwatch")} Hazlo conmigo, con el círculo</button>` : s.breath ? `<button type="button" class="btn-secondary" id="now-br">${ico("cl_calm_pressure")} Respira conmigo un minuto</button>` : ""}
      <div class="card pl-say">
        <p class="pr-q">Puedes decir:</p>
        <blockquote>${esc(s.say)}</blockquote>
        <div class="row-actions"><button type="button" class="btn-secondary btn-sm" id="now-say">${ico("sound")} Oírla</button></div>
      </div>
      <p class="pl-note">${ico("warning")} ${esc(s.no)}</p>
      <div class="card pl-form">
        <p class="pr-q">¿Te sirvió?</p>
        <div class="pl-chips"><button type="button" data-ok="y">Sí</button><button type="button" data-ok="n">No mucho</button></div>
        <p class="pl-thanks" aria-live="polite"></p>
        ${d ? `<button type="button" class="btn-secondary" id="now-learn">${ico("bolt")} Aprender esta técnica: ${esc(d.n)}</button>` : ""}
      </div>
      ${["mal", "triste", "pelea"].includes(s.id) ? plHelpHtml() : ""}
    </div>`;
  ws.querySelector(".pl-back").onclick = () => { sfx("click"); go("now", { nowOpen: "" }); };
  document.getElementById("now-say").onclick = () => prSpeak(s.say, { rate: 0.95 });
  const br = document.getElementById("now-br");
  if (br) br.onclick = () => { sfx("click"); openBreathing(); };
  const learn = document.getElementById("now-learn");
  if (learn) learn.onclick = () => { sfx("click"); prLaunch(s.tec); };
  ws.querySelectorAll("[data-ok]").forEach(b => { b.onclick = () => {
    sfx("click");
    ws.querySelectorAll("[data-ok]").forEach(x => x.classList.toggle("on", x === b));
    const rec = plData().now[s.id] || (plData().now[s.id] = { y: 0, n: 0 });
    rec[b.dataset.ok] += 1;
    ws.querySelectorAll("[data-ok]").forEach(x => { x.disabled = true; });
    ws.querySelector(".pl-thanks").textContent = b.dataset.ok === "y" ? "Bien. La próxima vez saldrá más fácil." : "Es normal la primera vez. Entrénala cuando estés en calma: ahí se aprende.";
    if (b.dataset.ok === "y") { track("train"); state.progress.game.bonus_xp += 10; }
    saveSoon();
  }; });
}

/* ---------- En la Base ---------- */

function plHomeHtml() {
  const a = plActive();
  const now = `<div class="pl-side">
      <button type="button" class="pl-nowbtn" data-plgo="now">${ico("warning")}<span><b>Lo necesito ahora</b>Nervios, una pelea, decir que no…</span></button>
      <button type="button" class="pl-nowbtn pl-testbtn" data-plgo="tests">${ico("clipboard")}<span><b>Tests y plan de acción</b>Cuatro minutos y sales con un plan hecho para ti.</span></button>
      <button type="button" class="pl-nowbtn pl-airbtn" data-plgo="breath">${ico("pj_breathing_physiology")}<span><b>Respira</b>Ejercicios con círculo, tiempos, voz y vibración.</span></button>
      <button type="button" class="pl-nowbtn pl-dojobtn" data-plgo="dojo">${ico("swords")}<span><b>Practica con la IA</b>Convence y negocia con gente difícil.</span></button>
    </div>`;
  if (!a) {
    return `
      <section class="pl-home" aria-label="Cambia tu vida">
        <div class="pl-home-main">
          <h3>¿Qué quieres cambiar en 21 días?</h3>
          <div class="pl-chips">${["calma", "seguro", "mios", "habitos"].map(id => { const p = plOf(id); return `<button type="button" data-plpick="${id}">${ico(p.icon)} ${esc(p.name)}</button>`; }).join("")}<button type="button" data-plgo="plans">Ver los ${PLANS.filter(plOpen).length} planes ▶</button></div>
        </div>
        ${now}
      </section>`;
  }
  const { p, r } = a, closed = plClosedToday(r) && !r.ahead, n = plDayNum(r);
  return `
    <section class="pl-home" aria-label="Tu plan">
      <div class="pl-home-main" style="${pc(p.color)}">
        <small>${ico(p.icon)} ${esc(p.name)} · día ${n} de 21</small>
        <h3>${closed ? "Hecho por hoy" : esc(prOf(plTech(p, n))?.n || "")}</h3>
        <p>${closed ? `Mañana: ${esc(r.days.length < 21 ? prOf(plTech(p, r.days.length + 1))?.n || "" : "tu resumen")}.` : esc(plMission(p, n))}</p>
        <button type="button" class="${closed ? "btn-secondary" : "btn-primary"}" data-plgo="plans">${ico("calendar")} ${closed ? "Ver cómo voy" : "Abrir mi día"}</button>
      </div>
      ${now}
    </section>`;
}

function plHomeBind(ws) {
  ws.querySelectorAll("[data-plgo]").forEach(b => { b.onclick = () => { sfx("click"); go(b.dataset.plgo, { planPick: "", planList: false, nowOpen: "", testOpen: "", testResult: "", dojoOpen: "" }); }; });
  ws.querySelectorAll("[data-plpick]").forEach(b => { b.onclick = () => { sfx("click"); go("plans", { planPick: b.dataset.plpick, planList: false }); }; });
}
