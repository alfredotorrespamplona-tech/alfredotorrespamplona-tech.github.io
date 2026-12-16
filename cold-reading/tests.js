/* ---------- Tests con plan de acción ----------
   Cada test son frases cortas («¿cuántas veces te pasa?») y, en algunos, una o dos escenas para contestar con tus palabras.
   Con eso sale: una gráfica por áreas, tu punto fuerte, lo que te frena y un plan.
   · Sin IA: el plan se arma solo con las técnicas de tus áreas más flojas.
   · Con IA (tu clave de Groq): lee tus respuestas y tus frases, te corrige y te escribe el plan día a día.
   El plan entra en «Mi plan» (planes.js) como uno más. Todo se guarda en progress.tests.
   Es una foto de cómo te ves, no un diagnóstico. */

const TS_SCALE = ["Casi nunca", "Pocas veces", "A veces", "Muchas veces", "Casi siempre"];

/* dims: [id, nombre, qué hacer si sale bajo, [técnicas]] · items: [dim, frase, 1 si cuenta al revés] · scenes: escenas para contestar.
   En el mapa general cada área apunta a un plan de 21 días (plan). */
const TESTS = [
  { id: "mapa", name: "¿Por dónde empiezo?", icon: "compass", mins: 4, general: true,
    get: "Una foto de doce áreas de tu vida y el plan que más te cambiaría ahora.",
    dims: [
      ["calma", "Calma", "Empieza por el cuerpo: soltar el aire largo.", ["lv_exhale", "lv_name_emotion", "lv_brain_dump"]],
      ["seguro", "Hablar seguro", "Silencios y finales firmes: se nota desde el primer día.", ["vz_pause", "vz_ending", "vz_breath"]],
      ["mios", "Los tuyos", "Diez segundos de atención, muchas veces al día.", ["lv_bids", "lv_repair", "lv_good_news"]],
      ["habitos", "Cumplir", "Un plan «si pasa X, hago Y» y una versión ridícula.", ["lv_if_then", "lv_never_twice", "lv_environment"]],
      ["limites", "Decir que no", "Un «no» corto y amable al día.", ["rp_boundaries", "ch_broken_record", "lv_second_order"]],
      ["defensa", "Que no te manipulen", "«Nunca decido en el momento».", ["cl_influence_defense", "cl_manipulation_tactics", "cl_scams"]],
      ["leer", "Entender a la gente", "Mirar cómo es normalmente y preguntar.", ["pj_baseline", "pj_emotion_map", "l_bayesian"]],
      ["vender", "Pedir y negociar", "Di tu cifra y cállate.", ["pe_harvard_batna", "vz_sales", "sa_isolate_objection"]],
      ["trabajo", "Tu trabajo", "Cuatro preguntas y un paso el jueves.", ["lv_grow", "rp_value_risk", "lv_ask_help"]],
      ["dinero", "Tu dinero", "Cinco minutos mirando tus cuentas.", ["rp_money_habits", "lv_second_order", "in_sunk_cost_hacking"]],
      ["amigos", "Tus amigos", "El segundo café lo propones tú.", ["lv_friends", "lv_closer", "ch_interesting_statements"]],
      ["memoria", "Cabeza despierta", "Una sola ventana y el móvil lejos.", ["lv_attention", "lv_recall", "sh_mind_palace"]]
    ],
    items: [
      ["calma", "Cuando algo sale mal, me calmo en pocos minutos."], ["seguro", "Digo lo que pienso aunque haya mucha gente."],
      ["mios", "En casa dejo el móvil y escucho de verdad."], ["habitos", "Lo que me propongo el lunes sigue vivo el jueves."],
      ["limites", "Digo que no sin dar mil explicaciones."], ["defensa", "Cuando me meten prisa, freno y lo pienso."],
      ["leer", "Noto cuándo alguien está incómodo aunque no lo diga."], ["vender", "Pido lo que vale mi trabajo sin encogerme."],
      ["trabajo", "Doy algún paso cada semana hacia el trabajo que quiero."], ["dinero", "Sé en qué se me va el dinero cada mes."],
      ["amigos", "Empiezo conversaciones con gente que no conozco."], ["memoria", "Termino lo que empiezo sin mirar el móvil."],
      ["calma", "Por la noche doy vueltas a las preocupaciones.", 1], ["seguro", "Al hablar me acelero o se me apaga la voz.", 1],
      ["mios", "Mis discusiones acaban en portazos o en días sin hablar.", 1], ["habitos", "Dejo las cosas para mañana.", 1],
      ["limites", "Digo que sí y luego me arrepiento.", 1], ["defensa", "Me doy cuenta tarde de que me convencieron de algo.", 1],
      ["leer", "Los enfados de los demás me pillan por sorpresa.", 1], ["vender", "Cuando me dicen que no, me quedo sin palabras.", 1],
      ["trabajo", "Siento que en el trabajo estoy parado.", 1], ["dinero", "Compro cosas que luego no uso.", 1],
      ["amigos", "Echo de menos tener más gente con quien contar.", 1], ["memoria", "Se me olvidan los nombres y lo que acabo de leer.", 1]
    ] },

  { id: "persuasion", name: "¿Cómo de bien convences?", icon: "pillar_persuasion", pillars: ["persuasion"], mins: 5,
    get: "Saber en qué parte pierdes a la gente: al escuchar, al explicar, al encajar un «no» o al pedir.",
    dims: [
      ["escuchar", "Escuchar antes", "Antes de proponer, tres preguntas. Nada más.", ["pe_map", "pe_active_listening", "pe_needs_map", "pe_voss_calibrated"]],
      ["preparar", "Preparar el momento", "Elige cuándo, dónde y con qué primera frase.", ["pe_presuasion", "pe_hook", "pe_two_routes", "pe_group"]],
      ["mensaje", "Ir al grano", "Una petición, tres razones y palabras que se puedan ver.", ["pe_one_ask", "pe_three_reasons", "pe_concrete", "pe_framing"]],
      ["emocionar", "Mover con historias", "Una persona con nombre vale más que diez datos.", ["pe_storytelling", "pe_one_face", "pe_five_steps", "pe_three_proofs"]],
      ["resistencia", "Encajar el «no»", "Di su idea mejor que él antes de decir la tuya.", ["pe_say_it_better", "pe_change_talk", "pe_two_sided", "pe_ury_past_no"]],
      ["pedir", "Pedir y cerrar", "Termina siempre con qué, quién y cuándo.", ["pe_will_you", "pe_draft", "pe_message", "pe_self_convince"]]
    ],
    items: [
      ["escuchar", "Antes de proponer algo, pregunto qué le preocupa a la otra persona."], ["preparar", "Elijo cuándo y dónde pedir algo importante."],
      ["mensaje", "Puedo decir lo que quiero en una sola frase."], ["emocionar", "Para que me entiendan, cuento el caso de una persona real."],
      ["resistencia", "Cuando no estamos de acuerdo, puedo decir su idea mejor que él."], ["pedir", "Termino pidiendo algo concreto, con día y hora."],
      ["escuchar", "Mientras el otro habla, voy preparando mi respuesta.", 1], ["preparar", "Pido las cosas según me acuerdo, sin preparar nada.", 1],
      ["mensaje", "Doy muchas razones seguidas para que me digan que sí.", 1], ["emocionar", "Mis explicaciones son casi todo datos.", 1],
      ["resistencia", "Cuando me llevan la contraria, insisto con más fuerza.", 1], ["pedir", "Dejo las conversaciones en «ya hablamos».", 1]
    ],
    scenes: [
      "Quieres trabajar los viernes desde casa. Tu jefa dice: «Aquí siempre se ha venido a la oficina». ¿Qué le contestas?",
      "Tu padre no quiere ir al médico: «A mí no me pasa nada». ¿Qué le dices?"
    ] },

  { id: "negociacion", name: "¿Cómo negocias?", icon: "pillar_negotiation", pillars: ["negotiation"], mins: 5,
    get: "Ver por dónde se te escapan el dinero y el tiempo cuando hay que llegar a un acuerdo.",
    dims: [
      ["preparar", "Llegar preparado", "Una hoja con siete líneas antes de sentarte.", ["ng_prep_sheet", "ng_zone", "ng_swap_chairs"]],
      ["planb", "Tener un plan B", "Quien puede irse, negocia tranquilo.", ["pe_harvard_batna", "ng_weak_hand", "ng_the_walk_away"]],
      ["intereses", "Preguntar para qué", "Debajo de lo que piden hay algo que sí puedes dar.", ["pe_harvard_interests", "ng_grow_pie", "ng_one_question_silence", "pe_voss_calibrated"]],
      ["cifras", "Números y silencio", "Di tu cifra exacta y cuenta hasta cinco.", ["ng_first_number", "ng_counter_anchor", "ng_power_pause", "pe_voss_bargain"]],
      ["cambiar", "Ceder cobrando", "«Si tú…, entonces yo…». Nunca gratis.", ["ng_trade", "ng_three_offers", "ng_bet"]],
      ["presion", "Aguantar la presión", "Ponle nombre al truco y vuelve al tema.", ["ng_deadline", "ng_good_cop", "ng_nibble", "pe_ury_past_no"]]
    ],
    items: [
      ["preparar", "Antes de negociar, escribo qué quiero y cuál es mi mínimo."], ["planb", "Tengo otra opción pensada por si no llegamos a un acuerdo."],
      ["intereses", "Pregunto para qué quiere el otro lo que pide."], ["cifras", "Digo mi cifra y me callo."],
      ["cambiar", "Cuando cedo en algo, pido algo a cambio."], ["presion", "Si me meten prisa o me levantan la voz, mantengo mi ritmo."],
      ["preparar", "Entro a negociar sin haberlo preparado.", 1], ["planb", "Acepto tratos malos por miedo a quedarme sin nada.", 1],
      ["intereses", "Doy por hecho que al otro solo le importa el precio.", 1], ["cifras", "Si el otro se queda callado, bajo yo mi cifra.", 1],
      ["cambiar", "Hago rebajas sin que me den nada.", 1], ["presion", "Por acabar con la tensión, digo que sí.", 1]
    ],
    scenes: [
      "Vendes tu coche por 5.000. Te dicen: «Te doy 3.500 ahora mismo, en efectivo». ¿Qué contestas?",
      "Tu casero quiere subirte el alquiler 150 al mes. ¿Qué le dices?"
    ] },

  { id: "pnl", name: "Tu caja de herramientas de PNL", icon: "pillar_pnl", pillars: ["pnl"], mins: 5,
    get: "Qué sabes hacer ya con tu ánimo, tus palabras y tus imágenes, y qué te conviene entrenar.",
    dims: [
      ["notar", "Notar al otro", "Juega a adivinar el sí y el no antes de oírlo.", ["nl_calibrate", "nl_recon_vak", "nl_model_of_the_world"]],
      ["conectar", "Conectar", "Copia el ritmo, no los gestos.", ["nl_crossover", "nl_voss_mirror", "nl_pacing_321", "nl_rapport_exit"]],
      ["preguntar", "Preguntar fino", "Cambia «siempre» por «¿cuándo fue la última vez?».", ["nl_clean_language", "nl_precision", "nl_meta_model", "nl_meta_outcome"]],
      ["animo", "Cambiar tu ánimo", "Cuerpo primero: un círculo en el suelo y tres recuerdos buenos.", ["nl_circle", "nl_stack_anchor", "nl_chain_anchor", "nl_state_management"]],
      ["dentro", "Tu cine de dentro", "Baja el volumen de esa voz y aleja la imagen.", ["nl_inner_voice", "nl_cinema", "nl_third_person", "nl_submodalities_edit"]],
      ["metas", "Metas e ideas", "Di lo que sí quieres y cómo lo notarás.", ["nl_say_yes", "nl_ecology", "nl_new_behavior", "nl_belief_walk"]]
    ],
    items: [
      ["notar", "Noto cuándo cambia la respiración o el tono de alguien."], ["conectar", "Ajusto mi ritmo y mi volumen a la persona con la que hablo."],
      ["preguntar", "Cuando alguien dice «siempre» o «nunca», le pregunto por un caso."], ["animo", "Puedo cambiar mi ánimo a propósito antes de algo importante."],
      ["dentro", "Uso mi imaginación para ensayar lo que voy a hacer."], ["metas", "Sé cómo voy a notar que conseguí lo que quiero."],
      ["notar", "Me entero de que alguien estaba molesto cuando ya es tarde.", 1], ["conectar", "Hablo igual con todo el mundo.", 1],
      ["preguntar", "Hago mal un encargo por no haber preguntado.", 1], ["animo", "Si me levanto de mal humor, así sigo todo el día.", 1],
      ["dentro", "Mi voz de dentro me habla peor que un enemigo.", 1], ["metas", "Me digo lo que NO quiero, en vez de lo que quiero.", 1]
    ],
    scenes: [
      "Una amiga te dice: «Todo me sale mal, siempre». ¿Qué le preguntas o qué le dices?",
      "Mañana tienes algo importante y estás nervioso. ¿Qué harías esta noche y cinco minutos antes?"
    ] },

  { id: "imaginacion", name: "¿Cómo es tu imaginación?", icon: "pillar_imagery", pillars: ["imagery"], mins: 5,
    get: "Qué sentidos tienes despiertos por dentro y cómo sacarle partido a tu imaginación.",
    dims: [
      ["ver", "Ver por dentro", "Mira, cierra los ojos y compara. Un minuto al día.", ["im_perceive_compare", "im_zoom_detail", "im_hold_stable", "im_reading_movie"]],
      ["oir", "Oír por dentro", "Empieza por una voz que quieras mucho.", ["im_auditory", "im_sense_swap", "im_multisense_stack"]],
      ["cuerpo", "Sentir y moverte", "Pasa una pelota invisible de mano en mano.", ["im_mime", "im_touch", "im_motor", "im_bio_scripts"]],
      ["oler", "Olor y sabor", "El limón. Siempre empieza por el limón.", ["im_lemon", "im_smell_taste", "im_savor"]],
      ["mover", "Mandar en la imagen", "Gira, agranda y cambia el color de una cosa.", ["im_mental_rotation", "im_blind_route", "im_abacus", "im_transform"]],
      ["inventar", "Inventar", "Treinta ideas malas antes de una buena.", ["im_thirty", "im_random_word", "im_scamper", "im_nature"]],
      ["usar", "Usarla en tu vida", "Imagina el tropiezo y cómo te levantas.", ["im_stumble", "im_woop", "im_mental_rehearsal", "im_moon_camera"]]
    ],
    items: [
      ["ver", "Cierro los ojos y puedo ver la cara de alguien que quiero."], ["oir", "Puedo oír por dentro la voz de un amigo."],
      ["cuerpo", "Imagino que corro y casi lo noto en las piernas."], ["oler", "Pienso en pan recién hecho y casi lo huelo."],
      ["mover", "Puedo girar un objeto en mi cabeza y verlo por detrás."], ["inventar", "Se me ocurren muchas ideas distintas para un mismo problema."],
      ["usar", "Antes de hacer algo, imagino los pasos."],
      ["ver", "Mis imágenes salen borrosas o se apagan enseguida.", 1], ["oir", "Me cuesta recordar cómo suena una canción sin ponerla.", 1],
      ["cuerpo", "Me cuesta imaginar el frío, el peso o el roce de algo.", 1], ["oler", "No consigo imaginar sabores.", 1],
      ["mover", "Mis imágenes hacen lo que quieren, no lo que yo digo.", 1], ["inventar", "Me quedo con la primera idea que me viene.", 1],
      ["usar", "Uso la imaginación sobre todo para preocuparme.", 1]
    ],
    scenes: [
      "Describe la cocina de tu infancia con los cinco sentidos. Cuatro o cinco frases.",
      "Un minuto: todas las cosas que se pueden hacer con una cuchara, además de comer."
    ] },

  { id: "vida", name: "¿Cómo estás viviendo?", icon: "compass", pillars: ["life"], mins: 4,
    get: "Calma, descanso, hábitos, tu gente y tu rumbo: por dónde se te va la vida.",
    dims: [
      ["calma", "Calma", "Suelta el aire largo antes de contestar.", ["lv_exhale", "lv_ninety", "lv_center", "lv_next_move"]],
      ["descanso", "Descanso", "Levántate a la misma hora y deja el móvil fuera.", ["lv_sleep", "lv_brain_dump", "lv_energy"]],
      ["habitos", "Hábitos", "Si pasa esto, hago esto. Y nunca dos veces.", ["lv_if_then", "lv_never_twice", "lv_environment", "lv_fun_hard"]],
      ["gente", "Tu gente", "Celebra sus alegrías y frena a tiempo.", ["lv_good_news", "lv_repair", "lv_ask_help", "lv_friends"]],
      ["rumbo", "Rumbo", "¿Hoy lo elegirías? Pon una línea con fecha.", ["lv_grow", "lv_regret", "lv_leave", "lv_important"]]
    ],
    items: [
      ["calma", "Cuando me enfado, espero antes de contestar."], ["descanso", "Me levanto más o menos a la misma hora."],
      ["habitos", "Cumplo lo que me propongo aunque no tenga ganas."], ["gente", "Celebro las alegrías de los míos."], ["rumbo", "Sé qué quiero cambiar en mi vida este año."],
      ["calma", "Los nervios deciden por mí.", 1], ["descanso", "Me llevo los problemas a la cama.", 1],
      ["habitos", "Si fallo un día, abandono.", 1], ["gente", "Me cuesta pedir ayuda o pedir perdón.", 1], ["rumbo", "Sigo en cosas que ya no me hacen bien.", 1]
    ],
    note: "Si llevas más de dos semanas mal casi todos los días, habla con tu médico o con un psicólogo. Esto acompaña, no sustituye." },

  { id: "sexual", name: "¿Cómo está tu vida íntima?", icon: "flame", pillars: ["sexual"], mins: 4, adult: true,
    get: "Nervios, pelvis, control, cabeza, pareja y salud: por dónde empezar y con qué ejercicios.",
    dims: [
      ["calma", "Nervios", "Cinco minutos de barriga al día, sentado.", ["sx_belly", "sx_straw", "sx_box", "sx_melt"]],
      ["pelvis", "Tu pelvis", "Aprende primero a soltar. Después, a apretar.", ["sx_find", "sx_reverse", "sx_release", "sx_kegel"]],
      ["freno", "El freno", "Aprende dónde está tu siete y para ahí.", ["sx_scale", "sx_waves", "sx_brake", "sx_first3"]],
      ["cabeza", "Estar presente", "Cada vez que te vigiles, vuelve a tus manos.", ["sx_head", "sx_reset", "sx_orbit", "sx_testicle"]],
      ["pareja", "Con tu pareja", "Di una cosa que te gusta y pregunta «¿y a ti?».", ["sx_talk", "sx_eye", "sx_slow", "sx_yabyum"]],
      ["salud", "Tu salud", "Revisión en la ducha y, si toca, cita.", ["sx_check", "sx_recover", "sx_sleep", "sx_cat"]]
    ],
    items: [
      ["calma", "Puedo estar con alguien sin ponerme muy nervioso."], ["pelvis", "Noto si tengo la pelvis apretada o suelta."],
      ["freno", "Sé cuándo parar antes de que sea tarde."], ["cabeza", "Durante la intimidad estoy ahí, y no pensando."],
      ["pareja", "Digo con palabras lo que me gusta y lo que no."], ["salud", "Si notara algo raro en mi cuerpo, pediría cita."],
      ["calma", "Evito la intimidad por miedo a que salga mal.", 1], ["pelvis", "Aprieto las nalgas o la pelvis sin darme cuenta.", 1],
      ["freno", "Termino antes de lo que me gustaría.", 1], ["cabeza", "Necesito una pantalla para excitarme.", 1],
      ["pareja", "Hay algo importante que no me atrevo a hablar.", 1], ["salud", "Tengo dolor o molestias y lo voy dejando.", 1]
    ],
    scenes: ["Tu pareja te pregunta: «¿qué te gustaría que fuera distinto?». Escribe lo que le dirías, con tus palabras."],
    note: "Dolor fuerte y repentino en un testículo o una erección de más de cuatro horas: urgencias. Sangre, un bulto, dolor o un problema de más de tres meses: médico. Esto acompaña, no sustituye." },

  { id: "leer", name: "¿Sabes leer a la gente?", icon: "eye", pillars: ["sherlock", "jane"], mins: 4,
    get: "Si miras de verdad o te cuentas historias.",
    dims: [
      ["mirar", "Mirar", "Diez segundos al entrar en cada sitio.", ["sh_kim_game", "pj_general_to_specific", "cl_situational", "sh_hands"]],
      ["normal", "Saber lo normal", "Antes de juzgar, ¿cómo es cuando está tranquilo?", ["pj_baseline", "pj_proxemics_barriers", "vz_read_voice"]],
      ["emocion", "Ver la emoción", "Elige una zona de la cara y quédate ahí.", ["pj_microexpressions", "pj_emotion_map", "pj_jaw_lips_tension"]],
      ["pistas", "Sumar pistas", "Tres pistas antes de una idea.", ["sh_microclues", "sh_abductive_chain", "pj_fade_period_cluster"]],
      ["comprobar", "Comprobar", "Di lo que notas y deja que te corrijan.", ["pj_feedback_loop", "l_bayesian", "cl_reader_biases"]]
    ],
    items: [
      ["mirar", "Al entrar en un sitio, me fijo en la gente y en las salidas."], ["normal", "Antes de sacar conclusiones, pienso cómo es esa persona normalmente."],
      ["emocion", "Noto un cambio de cara aunque dure un segundo."], ["pistas", "Busco varias pistas antes de pensar algo."], ["comprobar", "Digo lo que noto y dejo que me corrijan."],
      ["mirar", "No sabría decir qué ropa llevaba la última persona con la que hablé.", 1], ["normal", "Juzgo a la gente por el primer gesto.", 1],
      ["emocion", "No sé si alguien está triste o enfadado hasta que lo dice.", 1], ["pistas", "Con un solo detalle ya me hago la película.", 1], ["comprobar", "Estoy seguro de lo que piensan los demás sin preguntarles.", 1]
    ],
    scenes: ["Tu compañero, que siempre bromea, hoy no habla, mira el reloj y no ha tocado el café. ¿Qué piensas y qué haces?"] },

  { id: "escuchar", name: "¿Oyes lo que no dicen?", icon: "speech", pillars: ["verbal"], mins: 3,
    get: "Si te quedas con la respuesta o con el rodeo.",
    dims: [
      ["respuesta", "Cazar rodeos", "¿Contestó a lo que pregunté? Sí o no.", ["pv_trap_phrases", "pv_lie_types_redflags", "pv_linguistic_markers"]],
      ["preguntar", "Preguntar bien", "«Cuéntame», y a callar.", ["pv_ted_questions", "pv_better_questions", "ng_one_question_silence"]],
      ["detalle", "Comprobar", "Pide el detalle que nadie prepara.", ["pv_truth_criteria", "pv_cognitive_load", "pv_evidence_timing"]],
      ["calma", "No picar", "Nombra lo que siente el otro.", ["pv_tactical_empathy", "pv_provocation"]]
    ],
    items: [
      ["respuesta", "Me doy cuenta cuando alguien no contesta a lo que pregunté."], ["preguntar", "Pregunto de forma que me cuenten, no que me digan sí o no."],
      ["detalle", "Pido que me lo cuenten otra vez, desde otro sitio."], ["calma", "Digo en voz alta lo que el otro parece sentir."],
      ["respuesta", "Me conformo con respuestas a medias.", 1], ["preguntar", "Hago dos o tres preguntas seguidas.", 1],
      ["detalle", "Si suena seguro, me lo creo.", 1], ["calma", "Si alguien se enfada, me enfado yo también.", 1]
    ],
    scenes: ["Preguntas: «¿Llamaste al cliente?». Te dicen: «Ya sabes que yo siempre llamo a los clientes». ¿Qué contestas?"] },

  { id: "pensar", name: "¿Piensas con claridad?", icon: "brain", pillars: ["l_method", "forensic"], mins: 4,
    get: "Dónde te engañas tú solo al decidir.",
    dims: [
      ["opciones", "Ver más de una", "Siempre dos explicaciones.", ["l_bayesian", "l_competing_hypotheses", "fp_bottom_up"]],
      ["numero", "Dudar con medida", "Ponle un número a tu seguridad.", ["l_confidence", "l_base_rates"]],
      ["tumbar", "Buscar tu error", "¿Qué tendría que ver para cambiar de idea?", ["l_falsification", "l_red_team", "l_variable_isolation"]],
      ["fuentes", "Mirar la fuente", "¿Quién lo dice y cómo lo sabe?", ["l_source_grading", "l_timeline_contradiction"]],
      ["decidir", "Decidir", "¿Cómo saldría mal? ¿Y luego qué?", ["l_reverse_thinking", "l_think_ahead", "l_strategy", "lv_second_order"]]
    ],
    items: [
      ["opciones", "Ante algo raro, pienso al menos dos explicaciones."], ["numero", "Digo «seguro al setenta por ciento» en vez de «segurísimo»."],
      ["tumbar", "Busco pruebas de que estoy equivocado."], ["fuentes", "Antes de creer algo, miro quién lo dice."], ["decidir", "Antes de decidir, imagino cómo podría salir mal."],
      ["opciones", "Me quedo con la primera explicación.", 1], ["numero", "Pienso en lo más raro antes que en lo más normal.", 1],
      ["tumbar", "Leo sobre todo lo que me da la razón.", 1], ["fuentes", "Comparto noticias sin comprobarlas.", 1], ["decidir", "Decido con prisa y luego me arrepiento.", 1]
    ] },

  { id: "defensa", name: "¿Es fácil engañarte?", icon: "pillar_defense", pillars: ["defense"], mins: 4,
    get: "Por qué puerta entran: la prisa, el halago, el móvil, la culpa o la provocación.",
    dims: [
      ["prisa", "Frenar la prisa", "«Nunca decido en el momento».", ["cl_influence_defense", "pe_cialdini_authority_scarcity", "ng_deadline"]],
      ["halago", "El halago y el favor", "¿Va demasiado rápido?", ["cl_recruitment", "pe_cialdini_reciprocity", "cl_manipulation_tactics"]],
      ["movil", "El móvil", "Cuelga y llama tú.", ["cl_scams", "cl_phone_privacy", "lv_family_plan"]],
      ["culpa", "La culpa", "No discutas en círculos: corta y escribe.", ["cl_dark_tactics", "rp_boundaries", "cl_dark_personalities", "fr_line_in_the_sand"]],
      ["provocar", "La provocación", "Cuatro palabras y al tema.", ["pv_provocation", "lv_ninety", "lv_presidential"]]
    ],
    items: [
      ["prisa", "Si me meten prisa, espero un día."], ["halago", "Sospecho un poco de quien es demasiado bueno demasiado pronto."],
      ["movil", "Compruebo el número o la web antes de dar un dato."], ["culpa", "Si una conversación me hace daño, la corto."], ["provocar", "Cuando me provocan, no contesto en caliente."],
      ["prisa", "Compro por ofertas que se acaban hoy.", 1], ["halago", "Si me hacen un favor, siento que debo devolverlo aunque no quiera.", 1],
      ["movil", "Abro enlaces sin mirar quién los manda.", 1], ["culpa", "Acabo pidiendo perdón por cosas que no hice.", 1], ["provocar", "Saben qué tecla tocar para que salte.", 1]
    ],
    scenes: ["Te llama «tu banco»: alguien está usando tu tarjeta y necesitan un código que te acaba de llegar. ¿Qué haces y qué dices?"] },

  { id: "ventas", name: "¿Cómo vendes?", icon: "pillar_sales", pillars: ["sales"], mins: 4,
    get: "En qué momento se te caen las ventas.",
    dims: [
      ["preguntar", "Preguntar", "Tres preguntas antes de abrir la boca.", ["pe_needs_map", "sa_implication_questions", "ng_anti_pitch_questions"]],
      ["valor", "Enseñar el valor", "Qué cambia el martes en su vida.", ["sa_value_building_6steps", "sa_pnl_future_pacing", "pe_storytelling", "sa_gap_inaction"]],
      ["pegas", "Encajar pegas", "«¿Es solo eso?»", ["sa_isolate_objection", "sa_pre_handling", "vz_objections", "ng_no_budget"]],
      ["confianza", "Dar confianza", "Cuenta tú el defecto.", ["sa_damaging_admission", "sa_not_sure_if_for_you", "ng_trust_trinity"]],
      ["cierre", "Cerrar", "Día, hora y quién.", ["ng_clear_next_step", "vz_sales", "lv_collect_no"]]
    ],
    items: [
      ["preguntar", "Antes de ofrecer, sé qué problema tiene esa persona."], ["valor", "Explico qué cambia en su vida, no las características."],
      ["pegas", "Cuando me ponen una pega, pregunto antes de contestar."], ["confianza", "Cuento también el defecto de lo que ofrezco."], ["cierre", "Acabo con un siguiente paso, con día y hora."],
      ["preguntar", "Empiezo hablando de lo mío.", 1], ["valor", "Bajo el precio antes de que me lo pidan.", 1],
      ["pegas", "Una pega me deja sin palabras.", 1], ["confianza", "Prometo un poco de más para cerrar.", 1], ["cierre", "Espero a que me llamen.", 1]
    ],
    scenes: ["Un cliente te dice: «Me gusta, pero está caro». ¿Qué le contestas?"] },

  { id: "carisma", name: "¿Cómo caes?", icon: "pillar_charisma", pillars: ["charisma"], mins: 4,
    get: "Qué parte de una conversación se te atraganta.",
    dims: [
      ["empezar", "Empezar", "Di lo que ves.", ["ch_interesting_statements", "ch_multiple_threads", "hy_assumed_rapport"]],
      ["contar", "Contar", "Veinte segundos y un giro.", ["ch_short_form_stories", "ch_narrative_gap", "ch_story_circle"]],
      ["interes", "Interesarte", "Una pregunta más antes de hablar de ti.", ["lv_closer", "lv_full_attention", "ch_question_reframing"]],
      ["firme", "Ser firme", "«Puede que sí», y sigues.", ["ch_fogging_technique", "ch_broken_record", "ch_negative_assertion"]],
      ["cuidar", "Cuidar la amistad", "Escribe tú primero.", ["lv_friends", "lv_good_news", "ch_benjamin_franklin_effect"]]
    ],
    items: [
      ["empezar", "Empiezo conversaciones con desconocidos."], ["contar", "Cuando cuento algo, quieren oír el final."], ["interes", "La gente me cuenta cosas personales."],
      ["firme", "Acepto una crítica sin hundirme ni pelear."], ["cuidar", "Vuelvo a escribir a la gente que me cae bien."],
      ["empezar", "Me quedo sin tema enseguida.", 1], ["contar", "Cuando cuento algo, se distraen.", 1], ["interes", "Hablo más de mí que del otro.", 1],
      ["firme", "Cedo para que no se enfaden.", 1], ["cuidar", "Pierdo el contacto con la gente.", 1]
    ],
    scenes: ["En una fiesta, alguien que no conoces te dice: «¿Y tú, de qué conoces a Ana?». ¿Qué le contestas para que siga la charla?"] },

  { id: "voz", name: "¿Cómo suena tu voz?", icon: "pillar_voice", pillars: ["voice"], mins: 3,
    get: "Qué arreglar primero: el aire, el ritmo, el color o los finales.",
    dims: [
      ["aire", "Aire y volumen", "Aire de barriga antes de la primera palabra.", ["vz_breath", "vz_volume", "vz_health"]],
      ["ritmo", "Ritmo y silencios", "Silencio en vez de «eh».", ["vz_pause", "vz_speed", "vz_fillers"]],
      ["color", "Subir y bajar", "Una palabra fuerte por frase.", ["vz_pitch", "vz_emphasis", "vz_intonation"]],
      ["firme", "Sonar seguro", "El final de la frase, hacia abajo.", ["vz_ending", "vz_assertive", "vz_credibility"]],
      ["emocion", "Transmitir", "La cara se oye: sonríe antes.", ["vz_tone_emotion_map", "vz_warm", "vz_face_voice"]]
    ],
    items: [
      ["aire", "Se me oye bien sin forzar."], ["ritmo", "Hago silencios a propósito."], ["color", "Mi voz sube y baja según lo que cuento."],
      ["firme", "Acabo las frases con fuerza."], ["emocion", "Mi voz transmite lo que siento."],
      ["aire", "Acabo con la garganta cansada.", 1], ["ritmo", "Hablo muy rápido o lleno de «eh».", 1], ["color", "Me dicen que hablo monótono.", 1],
      ["firme", "Parece que pregunto cuando afirmo.", 1], ["emocion", "Creen que estoy enfadado cuando no lo estoy.", 1]
    ] },

  { id: "palabras", name: "¿Tus palabras mueven?", icon: "pillar_hypnotic", pillars: ["hypnotic", "frames", "influence"], mins: 4,
    get: "Si tus frases abren puertas o levantan muros.",
    dims: [
      ["marco", "Cambiar el marco", "Antes de discutir, cambia la pregunta.", ["fr_pre_framing", "fr_meaning_frame", "fr_context_reframing"]],
      ["suave", "Hablar suave", "«Y» en lugar de «pero».", ["hy_connection_words", "sa_softeners", "in_because_frame"]],
      ["imaginar", "Hacer imaginar", "«Imagina que es martes y…»", ["hy_critical_factor_bypass", "ng_exercise_frame", "ch_metaphors"]],
      ["libre", "Dejar libre", "«Y si no quieres, no pasa nada».", ["in_reactance_hacking", "hy_ohm_law_persuasion", "fr_illusion_control"]],
      ["ver", "Ver el truco", "¿Qué opción está puesta para que elija otra?", ["in_asymmetric_decoy", "in_extreme_anchoring", "hy_confusion_pattern"]]
    ],
    items: [
      ["marco", "Cuando algo está mal planteado, consigo que lo veamos de otra forma."], ["suave", "Elijo las palabras para que el otro no se ponga a la defensiva."],
      ["imaginar", "Hago que la otra persona se imagine el resultado."], ["libre", "Dejo claro que pueden decirme que no."], ["ver", "Reconozco cuándo usan estos trucos conmigo."],
      ["marco", "Discuto dentro de lo que el otro planteó.", 1], ["suave", "Me dicen que mis frases suenan a orden.", 1],
      ["imaginar", "Me quedo en explicaciones sueltas.", 1], ["libre", "Cuanto más se resisten, más empujo.", 1], ["ver", "Salgo de una tienda con algo que no iba a comprar.", 1]
    ] },

  { id: "sentidos", name: "¿Estás despierto?", icon: "pillar_senses", pillars: ["senses"], mins: 3,
    get: "Cómo andan tus sentidos, tu memoria y tu atención.",
    dims: [
      ["vista", "Vista", "Diez segundos y cierra los ojos.", ["se_sight", "sh_kim_game"]],
      ["oido", "Oído", "Tres capas: cerca, medio, lejos.", ["se_hearing"]],
      ["cuerpo", "Cuerpo", "El primer bocado, en silencio.", ["se_kinesthetic", "se_taste", "se_smell", "se_touch"]],
      ["memoria", "Memoria", "Ponle una imagen rara.", ["im_names", "sh_mind_palace", "im_chain", "lv_recall"]],
      ["atencion", "Atención", "Una sola ventana.", ["lv_attention", "se_training_plan", "lv_environment"]]
    ],
    items: [
      ["vista", "Noto los cambios pequeños en un sitio que conozco."], ["oido", "Distingo varios sonidos a la vez."], ["cuerpo", "Noto la tensión en mi cuerpo antes de que duela."],
      ["memoria", "Recuerdo los nombres de la gente que me presentan."], ["atencion", "Hago una sola cosa a la vez."],
      ["vista", "Busco cosas que tengo delante.", 1], ["oido", "Me pierdo en las conversaciones con ruido.", 1], ["cuerpo", "Como sin enterarme del sabor.", 1],
      ["memoria", "Necesito apuntarlo todo.", 1], ["atencion", "Miro el móvil cada pocos minutos.", 1]
    ] }
];

/* ---------- Datos ---------- */

function tsData() {
  const p = state.progress;
  if (!p.tests || typeof p.tests !== "object" || Array.isArray(p.tests)) p.tests = {};
  return p.tests;
}
function tsOf(id) { return TESTS.find(t => t.id === id) || null; }
function tsLast(id) { const h = tsData()[id]?.h || []; return h[h.length - 1] || null; }
function tsPrev(id) { const h = tsData()[id]?.h || []; return h[h.length - 2] || null; }
function tsForPillar(pid) { return TESTS.find(t => (t.pillars || []).includes(pid)) || null; }
function tsPillar(t) { return state.curriculum.pillars.find(p => p.id === (t.pillars || ["life"])[0]); }

/* De 0 a 100 en cada área. */
function tsScore(t, answers) {
  const out = {};
  for (const [id] of t.dims) {
    const vals = t.items.map((it, i) => it[0] === id ? (it[2] ? 6 - answers[i] : answers[i]) : null).filter(v => v !== null);
    out[id] = Math.round((plAvg(vals) - 1) / 4 * 100);
  }
  return out;
}
/* Las áreas de más floja a más fuerte. */
function tsRank(t, pct) { return [...t.dims].sort((a, b) => pct[a[0]] - pct[b[0]]); }

/* Siete técnicas de las áreas más flojas: 3 + 2 + 1 + 1. */
function tsPickTech(t, pct) {
  const rank = tsRank(t, pct), out = [];
  const add = id => { if (out.length < 7 && prOf(id) && findModule(id) && !out.includes(id)) out.push(id); };
  rank.forEach((d, k) => d[3].slice(0, [3, 2, 1, 1][k] || 1).forEach(add));
  rank.forEach(d => d[3].forEach(add));
  return out;
}

/* ---------- Lista ---------- */

function renderTestsView(ws) {
  const t = tsOf(state.testOpen);
  if (t) { if (state.testResult || !tsRun(t)) (tsLast(t.id) && state.testResult !== "new" ? tsResultScreen : tsIntroScreen)(ws, t); else tsQuestionScreen(ws, t); return; }
  ws.innerHTML = `
    <div class="pl-wrap">
      <header class="pl-head"><h2>Tests</h2><p>Contesta en tres o cuatro minutos. Verás en qué vas bien, qué te frena y un plan de 21 días hecho para ti. Si pusiste tu clave de la IA, lo escribe ella leyendo tus respuestas.</p></header>
      <div class="pl-list">
        ${TESTS.filter(plOpen).map(x => {
          const last = tsLast(x.id), run = tsData()[x.id]?.run;
          const pil = tsPillar(x);
          return `<button type="button" class="pl-item ${x.general ? "ts-main" : ""}" style="${pc(x.general ? "#9b6bff" : pil?.color || "#9b6bff")}" data-test="${x.id}">
            <span class="pl-ico">${ico(x.icon)}</span>
            <span class="pl-txt"><b>${esc(x.name)}</b><span>${esc(x.get)}</span></span>
            <span class="pl-tag">${run?.a?.length ? `Lo dejaste en la ${run.a.length + 1} de ${x.items.length}` : last ? `Hecho el ${esc(tsDate(last.d))}` : `${x.mins} min`}</span>
          </button>`;
        }).join("")}
        <button type="button" class="pl-item" style="${pc(MI_COLOR)}" data-testfear><span class="pl-ico">${ico(MI_ICON)}</span><span class="pl-txt"><b>El mapa de tus miedos</b><span>Cuál te frena más hoy y cómo transformarlo.</span></span><span class="pl-tag">5 min</span></button>
        <button type="button" class="pl-item" style="${pc(MX_COLOR)}" data-testmind><span class="pl-ico">${ico(MX_ICON)}</span><span class="pl-txt"><b>¿Desde dónde vives hoy?</b><span>Tu voz interna, tu ego, el dinero y quién maneja tu mente.</span></span><span class="pl-tag">4 min</span></button>
        <button type="button" class="pl-item" style="${pc("#f5b93b")}" data-testgo="reprog"><span class="pl-ico">${ico("pillar_reprog")}</span><span class="pl-txt"><b>Seis tests de tu forma de pensar</b><span>Quién dirige tu vida, el dinero, la víctima, la abundancia… En el laboratorio de reprogramación.</span></span></button>
      </div>
    </div>`;
  ws.querySelectorAll("[data-test]").forEach(b => { b.onclick = () => { sfx("click"); tsOpen(b.dataset.test); }; });
  ws.querySelector("[data-testgo]").onclick = () => { sfx("click"); go("reprog", { rpTab: "tests" }); };
  ws.querySelector("[data-testmind]").onclick = () => { sfx("click"); go("mind", { miPage: miData().tests.mapavoz?.last ? "res:mapavoz" : "test:mapavoz" }); };
  ws.querySelector("[data-testfear]").onclick = () => { sfx("click"); go("fear", { miPage: miData().tests.mapa?.last ? "res:mapa" : "test:mapa" }); };
}

function tsDate(d) { const x = new Date(`${d}T12:00`); return x.toLocaleDateString("es", { day: "numeric", month: "short" }); }
function tsRun(t) { return tsData()[t.id]?.run || null; }
function tsOpen(id) { go("tests", { testOpen: id, testResult: tsLast(id) && !tsData()[id]?.run ? "show" : "" }); }

function tsIntroScreen(ws, t) {
  const pil = tsPillar(t);
  ws.innerHTML = `
    <div class="pl-wrap" style="${pc(t.general ? "#9b6bff" : pil?.color || "#9b6bff")}">
      <button type="button" class="btn-secondary btn-sm pl-back">◀ Todos los tests</button>
      <header class="pl-head pl-hero"><span class="pl-ico">${ico(t.icon)}</span><div><h2>${esc(t.name)}</h2><p>${esc(t.get)}</p></div></header>
      <div class="card">
        <p class="pr-idea">${t.items.length} frases. Di cuántas veces te pasa${t.scenes ? `, y luego ${t.scenes.length === 1 ? "una escena" : "dos escenas"} para contestar con tus palabras` : ""}.</p>
        <p class="muted">No hay respuestas buenas. Contesta como eres un martes cualquiera, no como te gustaría ser.</p>
        ${t.note ? `<p class="pl-note">${ico("warning")} ${esc(t.note)}</p>` : ""}
        <button type="button" class="btn-primary" id="ts-go">${ico("bolt")} Empezar · ${t.mins} min</button>
      </div>
    </div>`;
  ws.querySelector(".pl-back").onclick = () => { sfx("click"); go("tests", { testOpen: "", testResult: "" }); };
  document.getElementById("ts-go").onclick = () => {
    sfx("click");
    const d = tsData(); (d[t.id] = d[t.id] || { h: [] }).run = { a: [], open: [] };
    state.testResult = "";
    saveSoon(); renderWorkspace(); window.scrollTo({ top: 0 });
  };
}

/* ---------- Una pregunta por pantalla ---------- */

function tsQuestionScreen(ws, t) {
  const run = tsRun(t), n = t.items.length, sc = t.scenes || [];
  const total = n + sc.length + 1, at = run.a.length < n ? run.a.length : n + run.open.length;
  const top = `
    <div class="pr-top"><button type="button" class="icon-btn" id="ts-x" aria-label="Salir del test (se guarda)" title="Salir (se guarda)">✕</button>
      <div class="ts-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${at}" aria-label="Avance del test"><i style="width:${Math.round(at / total * 100)}%"></i></div>
      <span class="pr-count">${at + 1}/${total}</span></div>`;
  const foot = at ? `<button type="button" class="link-btn" id="ts-prev">◀ Anterior</button>` : "";
  let body;
  if (at < n) {
    body = `<h3 class="ts-q" tabindex="-1">${esc(t.items[at][1])}</h3><p class="muted">¿Cuántas veces te pasa?</p>
      <div class="ts-opts">${TS_SCALE.map((x, i) => `<button type="button" class="option-btn" data-v="${i + 1}"><i class="ts-dot" aria-hidden="true">${[1, 2, 3, 4, 5].map(k => `<b class="${k <= i + 1 ? "on" : ""}"></b>`).join("")}</i>${x}</button>`).join("")}</div>`;
  } else if (at < n + sc.length) {
    body = `<p class="pr-kick">Con tus palabras</p><h3 class="ts-q" tabindex="-1">${esc(sc[at - n])}</h3>
      <textarea id="ts-text" class="ts-text" rows="4" maxlength="900" placeholder="Escribe como hablarías…" aria-label="Tu respuesta"></textarea>
      <div class="row-actions"><button type="button" class="btn-primary" id="ts-ok">Listo ▶</button>${prMicHtml("ts-text")}<button type="button" class="btn-secondary" id="ts-skip">Saltar</button></div>`;
  } else {
    body = `<p class="pr-kick">La última</p><h3 class="ts-q" tabindex="-1">¿Qué te gustaría conseguir en las próximas tres semanas?</h3>
      <textarea id="ts-text" class="ts-text" rows="3" maxlength="500" placeholder="Por ejemplo: pedir un aumento sin ponerme rojo…" aria-label="Lo que quieres conseguir"></textarea>
      <p class="pr-q">¿Cuánto tiempo tienes al día?</p>
      <div class="pl-chips">${[5, 10, 20].map(m => `<button type="button" data-min="${m}" class="${m === 10 ? "on" : ""}" aria-pressed="${m === 10}">${m} minutos</button>`).join("")}</div>
      <div class="row-actions"><button type="button" class="btn-primary" id="ts-end">${ico("chart")} Ver mi resultado</button>${prMicHtml("ts-text")}</div>`;
  }
  ws.innerHTML = `<div class="pl-wrap ts-wrap">${top}<div class="card ts-card">${body}</div>${foot}</div>`;
  prBindMics(ws);
  const paint = () => { prHush(); saveSoon(); renderWorkspace(); window.scrollTo({ top: 0 }); document.querySelector(".ts-q")?.focus({ preventScroll: true }); };
  document.getElementById("ts-x").onclick = () => { sfx("click"); go("tests", { testOpen: "", testResult: "" }); };
  const prev = document.getElementById("ts-prev");
  if (prev) prev.onclick = () => { sfx("click"); if (run.open.length) run.open.pop(); else run.a.pop(); paint(); };
  ws.querySelectorAll("[data-v]").forEach(b => { b.onclick = () => { if (b.disabled) return; sfx("click"); ws.querySelectorAll("[data-v]").forEach(x => { x.disabled = true; }); b.classList.add("ts-on"); run.a.push(Number(b.dataset.v)); prLater(paint, 160); }; });
  if (at < n) bindOptionKeys(ws); else document.onkeydown = null;
  const ok = document.getElementById("ts-ok"), ta = document.getElementById("ts-text");
  if (ok) { ok.onclick = () => { if (!ta.value.trim()) { ta.focus(); return; } sfx("click"); run.open.push(ta.value.trim().slice(0, 900)); paint(); }; document.getElementById("ts-skip").onclick = () => { sfx("click"); run.open.push(""); paint(); }; }
  let mins = 10;
  ws.querySelectorAll("[data-min]").forEach(b => { b.onclick = () => { sfx("click"); mins = Number(b.dataset.min); ws.querySelectorAll("[data-min]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); }; });
  const end = document.getElementById("ts-end");
  if (end) end.onclick = () => {
    const d = tsData()[t.id];
    d.h = [...(d.h || []), { d: today(), a: run.a, open: run.open, goal: ta.value.trim().slice(0, 500), mins, pct: tsScore(t, run.a) }].slice(-10);
    delete d.run; delete d.ai;
    state.testResult = "show";
    track("train"); state.progress.game.bonus_xp += 40;
    sfx("quest");
    persistProgress(); prHush(); renderWorkspace(); window.scrollTo({ top: 0 });
  };
}

/* ---------- Resultado ---------- */

function tsBarsHtml(t, rec, prev) {
  const rank = tsRank(t, rec.pct), low = rank.slice(0, t.general ? 3 : 2).map(d => d[0]);
  return `<div class="ts-bars">${rank.slice().reverse().map(d => {
    const v = rec.pct[d[0]], old = prev?.pct?.[d[0]];
    return `<div class="ts-row ${low.includes(d[0]) ? "low" : ""}"><span class="ts-name">${esc(d[1])}</span><span class="ts-track"><i style="width:${Math.max(2, v)}%"></i>${old !== undefined ? `<b style="left:${old}%" title="La vez anterior: ${old}"></b>` : ""}</span><span class="ts-num">${v}</span></div>`;
  }).join("")}</div>
  <p class="muted small">De 0 a 100. En naranja, por donde conviene empezar.${prev ? " La raya blanca es tu vez anterior." : ""}</p>`;
}

function tsResultScreen(ws, t) {
  const rec = tsLast(t.id), prev = tsPrev(t.id), rank = tsRank(t, rec.pct), pil = tsPillar(t);
  const best = rank[rank.length - 1], low = rank.slice(0, 2), ai = tsData()[t.id].ai;
  const custom = plData().custom?.[`t_${t.id}`];
  ws.innerHTML = `
    <div class="pl-wrap" style="${pc(t.general ? "#9b6bff" : pil?.color || "#9b6bff")}">
      <button type="button" class="btn-secondary btn-sm pl-back">◀ Todos los tests</button>
      <header class="pl-head pl-hero"><span class="pl-ico">${ico(t.icon)}</span><div><h2>${esc(t.name)}</h2><p>Tu punto fuerte: <b>${esc(best[1].toLowerCase())}</b>. Empieza por: <b>${esc(low[0][1].toLowerCase())}</b>.</p></div></header>
      <section class="card">
        ${tsBarsHtml(t, rec, prev)}
        <div class="ts-first">
          ${low.map((d, i) => `<div><h3>${i + 1}. ${esc(d[1])}</h3><p>${esc(d[2])}</p></div>`).join("")}
        </div>
        <p class="muted small">Es una foto de cómo te ves tú hoy. No es un diagnóstico.${t.note ? ` ${esc(t.note)}` : ""}</p>
      </section>
      <section class="card ts-ai" id="ts-ai"></section>
      <div class="row-actions">
        <button type="button" class="btn-secondary btn-sm" id="ts-again">${ico("repeat")} Repetir el test</button>
        ${t.id === "voz" ? `<button type="button" class="btn-secondary btn-sm" id="ts-voz">${ico("chart")} Medir mi voz de verdad</button>` : ""}
      </div>
    </div>`;
  ws.querySelector(".pl-back").onclick = () => { sfx("click"); go("tests", { testOpen: "", testResult: "" }); };
  document.getElementById("ts-again").onclick = () => { sfx("click"); state.testResult = "new"; renderWorkspace(); window.scrollTo({ top: 0 }); };
  const vz = document.getElementById("ts-voz");
  if (vz) vz.onclick = () => { sfx("click"); go("voice", { vzTab: "analyzer" }); };
  tsPlanBox(document.getElementById("ts-ai"), t, rec, ai || null, custom || null);
}

/* El plan de acción: el de la IA si ya está; si no, el automático y el botón para pedírselo. */
function tsPlanBox(box, t, rec, ai) {
  const plan = ai || tsLocalPlan(t, rec), cid = `t_${t.id}`, run = plRun(cid), going = run && !run.end;
  const ready = t.general && !ai ? plOf(tsRank(t, rec.pct)[0][0]) : null;
  box.innerHTML = `
    <h3>${ico(ai ? "ai_lab" : "map")} Tu plan de acción</h3>
    ${ai ? `
      ${ai.resumen ? `<p class="pr-idea">${esc(ai.resumen)}</p>` : ""}
      <div class="ts-two">
        ${ai.fuerte ? `<div class="ts-good"><h4>${ico("check")} Apóyate en esto</h4><p>${esc(ai.fuerte)}</p></div>` : ""}
        ${ai.freno ? `<div class="ts-bad"><h4>${ico("warning")} Lo que te frena</h4><p>${esc(ai.freno)}</p></div>` : ""}
      </div>
      ${(ai.corregidas || []).length ? `<h4>Tus respuestas, mejoradas</h4>${ai.corregidas.map(x => `<div class="ts-fix"><p class="muted">${esc(x.escena)}</p>${x.tuya ? `<p class="pr-bub mine">${esc(x.tuya)}</p>` : ""}<p class="ts-note">${Number.isFinite(x.nota) ? `<b class="pr-grade">${x.nota}<small>/10</small></b>` : ""}${esc(x.porque || "")}</p><p class="pr-bub mine ts-best">${esc(x.mejor)}</p></div>`).join("")}` : ""}` : `<p>Esta semana, estas siete técnicas. Salen de lo que has contestado${rec.goal ? ` y de tu meta: <b>«${esc(rec.goal)}»</b>` : ""}.</p>`}
    <ol class="ts-days">${plan.t.map((row, i) => `<li><span class="ts-day">Día ${i + 1}</span><div><b>${ico(plIcon(row[0]))} ${esc(prOf(row[0])?.n || "")}</b><p>${esc(row[3] || prOf(row[0])?.m || "")}</p></div></li>`).join("")}</ol>
    <p class="muted small">En la segunda semana las repites con alguien y en la tercera, en lo que más te cuesta.</p>
    ${ai?.cuidado ? `<p class="pl-note">${ico("warning")} ${esc(ai.cuidado)}</p>` : ""}
    <div class="row-actions">
      ${!ai ? `<button type="button" class="btn-primary" id="ts-ask">${ico("ai_lab")} Que la IA me haga mi plan</button>` : ""}
      <button type="button" class="${ai ? "btn-primary" : "btn-secondary"}" id="ts-start">${ico("calendar")} ${going ? "Seguir con este plan" : "Empezar este plan"}</button>
      ${ready ? `<button type="button" class="btn-secondary" id="ts-ready">${ico(ready.icon)} Plan completo: ${esc(ready.name)}</button>` : ""}
      ${ai ? `<button type="button" class="btn-secondary" id="ts-ask">${ico("repeat")} Otro plan</button>` : ""}
    </div>
    <div id="ts-msg" aria-live="polite">${!ai && !aiHasKey() ? `<p class="muted small">Para que la IA lea tus respuestas y te escriba un plan a medida hace falta tu clave gratis de Groq. Mientras, este plan sirve igual.</p>` : !ai ? `<p class="muted small">Se enviarán a la IA tus respuestas y tu meta. Nada más.</p>` : ""}</div>`;
  document.getElementById("ts-start").onclick = () => {
    sfx("click");
    const d = plData(); (d.custom = d.custom || {})[cid] = tsToPlan(t, plan, cid);
    saveSoon();
    if (going) { d.active = cid; go("plans", { planPick: "", planList: false }); }
    else go("plans", { planPick: cid, planList: false });
  };
  const rd = document.getElementById("ts-ready");
  if (rd) rd.onclick = () => { sfx("click"); const r = plRun(ready.id); if (r && !r.end) { plData().active = ready.id; go("plans", { planPick: "", planList: false }); } else go("plans", { planPick: ready.id, planList: false }); };
  const ask = document.getElementById("ts-ask");
  if (ask) ask.onclick = async () => {
    sfx("click");
    const msg = document.getElementById("ts-msg");
    if (!aiHasKey()) { msg.innerHTML = `<p class="ai-err">${ico("warning")} Falta tu clave de la IA. <button type="button" class="link-btn" id="ts-key">Ponerla ahora</button></p>`; document.getElementById("ts-key").onclick = () => go("ai"); return; }
    ask.disabled = true;
    msg.innerHTML = `<p class="muted">${ico("ai_lab")} Leyendo tus respuestas y armando tu plan… tarda unos segundos.</p>`;
    try {
      const r = await tsAskAi(t, rec);
      tsData()[t.id].ai = r;
      state.progress.game.bonus_xp += 20;
      persistProgress();
      if (box.isConnected) { tsPlanBox(box, t, rec, r); box.scrollIntoView({ behavior: "smooth", block: "start" }); sfx("quest"); }
    } catch (e) {
      ask.disabled = false;
      if (msg.isConnected) msg.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(e.message)} Mientras, puedes empezar el plan de arriba.</p>`;
    }
  };
}

/* Plan automático, sin IA. */
function tsLocalPlan(t, rec) {
  return { t: tsPickTech(t, rec.pct).map(id => { const m = prOf(id).m; return [id, `Hazlo hoy con otra persona. ${m}`, `Hazlo en la situación que más te cuesta. ${m}`, m]; }) };
}

function tsToPlan(t, plan, cid) {
  const pil = tsPillar(t);
  return { id: cid, name: `Mi plan: ${t.name.replace(/[¿?]/g, "").replace(/^./, c => c.toLowerCase())}`.replace("Mi plan: por dónde empiezo", "Mi plan para empezar"), icon: t.icon, color: t.general ? "#9b6bff" : pil?.color || "#9b6bff", up: true, own: true, from: t.id,
    get: plan.resumen || `Hecho con tus respuestas: ${tsRank(t, tsLast(t.id).pct).slice(0, 2).map(d => d[1].toLowerCase()).join(" y ")}.`,
    ask: plan.medir || "¿Cuánto usaste hoy lo que estás entrenando?", note: plan.cuidado || t.note || "", t: plan.t };
}

/* ---------- La IA ---------- */

async function tsAskAi(t, rec) {
  const rank = tsRank(t, rec.pct), pil = tsPillar(t);
  // Las candidatas: las de las áreas flojas primero, y alguna más del módulo.
  const cand = [];
  const add = id => { if (cand.length < 22 && prOf(id) && findModule(id) && !cand.includes(id)) cand.push(id); };
  rank.forEach(d => d[3].forEach(add));
  if (!t.general) (pil?.modules || []).forEach(m => add(m.id));
  const list = cand.map(id => `${id} = ${prOf(id).n}: ${prOf(id).c}`).join("\n");
  const word = v => v < 35 ? "flojo" : v < 65 ? "regular" : "bien";
  const answers = t.items.map((it, i) => `- ${it[1]} → ${TS_SCALE[rec.a[i] - 1]}`).join("\n");
  const scenes = (t.scenes || []).map((s, i) => rec.open?.[i] ? `Escena ${i + 1}: ${s}\nSu respuesta: ${rec.open[i]}` : "").filter(Boolean).join("\n\n");
  const sys = `${aiRulesFor(pil)}

Eres además un entrenador personal. Vas a leer un test y a escribir un plan de acción de 21 días que le cambie algo de verdad a esta persona.
- Habla de tú, con palabras de la calle, concreto y cariñoso. Sin tecnicismos, sin promesas, sin diagnósticos.
- Cada misión: una acción que se pueda hacer HOY en la vida real, con quién, dónde y qué decir. En menos de 30 palabras. Adáptala a su meta y a sus minutos.
- Usa SOLO técnicas de la lista, por su identificador exacto. Siete distintas, de más fácil a más difícil, empezando por lo más flojo.
- Nada de engañar, presionar o manipular a nadie. Si algo suena a peligro, violencia o a hacerse daño, dilo en "cuidado" y anima a pedir ayuda profesional hoy.

Contesta SOLO con un JSON con esta forma:
{"resumen":"2 o 3 frases: qué ves en sus respuestas","fuerte":"una frase: en qué apoyarse","freno":"una frase: qué le frena y por qué","corregidas":[{"n":1,"nota":0-10,"porque":"una frase: qué funciona y qué cambiar","mejor":"su respuesta reescrita, natural, menos de 45 palabras"}],"dias":[{"tecnica":"identificador","semana1":"misión para aprenderla","semana2":"misión para usarla con alguien","semana3":"misión en el momento difícil"}],"medir":"una pregunta corta de 0 a 10 para cada noche, que empiece por ¿Cuánto o ¿Con cuánta y lleve la palabra hoy","cuidado":"un error que debe evitar"}
"dias" tiene exactamente 7 elementos. "corregidas" solo si hay escenas contestadas; si no, [].`;
  const user = `TEST: ${t.name}
RESULTADOS (0 a 100): ${rank.map(d => `${d[1]} ${rec.pct[d[0]]} (${word(rec.pct[d[0]])})`).join(", ")}
SU META: ${rec.goal || "no la ha dicho"}
TIEMPO AL DÍA: ${rec.mins} minutos
RESPUESTAS:
${answers}
${scenes ? `\n${scenes}\n` : ""}
TÉCNICAS DISPONIBLES:
${list}`;
  const r = await aiChat([{ role: "system", content: sys }, { role: "user", content: user }], { json: true, maxTokens: 3200, temperature: 0.5 });
  const txt = (x, n = 400) => typeof x === "string" ? x.trim().slice(0, n) : "";
  const rows = [];
  for (const d of Array.isArray(r.dias) ? r.dias : []) {
    const id = txt(d?.tecnica, 60).split(/[\s=:]/)[0];
    if (!cand.includes(id) || rows.some(x => x[0] === id) || rows.length >= 7) continue;
    const m = prOf(id).m, w1 = txt(d.semana1, 260) || m;
    rows.push([id, txt(d.semana2, 260) || w1, txt(d.semana3, 260) || w1, w1]);
  }
  if (rows.length < 3) throw new AiError(aiIsDemo() ? "Estás en el modo de prueba de la IA: con tu clave real te escribe el plan." : "La IA no devolvió un plan completo. Prueba otra vez.");
  for (const row of tsLocalPlan(t, rec).t) if (rows.length < 7 && !rows.some(x => x[0] === row[0])) rows.push(row);
  const fixes = (Array.isArray(r.corregidas) ? r.corregidas : []).map((x, i) => {
    const k = Number.isInteger(x?.n) ? x.n - 1 : i;
    return rec.open?.[k] && txt(x?.mejor) ? { escena: t.scenes[k], tuya: rec.open[k], nota: Number.isFinite(Number(x.nota)) ? Math.max(0, Math.min(10, Math.round(Number(x.nota)))) : null, porque: txt(x.porque), mejor: txt(x.mejor) } : null;
  }).filter(Boolean).slice(0, 2);
  const ask = txt(r.medir, 120);
  return { resumen: txt(r.resumen, 600), fuerte: txt(r.fuerte), freno: txt(r.freno), corregidas: fixes, t: rows, medir: /hoy/i.test(ask) && ask.includes("¿") ? ask : "", cuidado: txt(r.cuidado), d: today() };
}

/* ---------- En la página de cada módulo ---------- */

function tsWorldHtml(pillar) {
  const t = pillar.id === "reprog" ? null : tsForPillar(pillar.id);
  if (!t) return "";
  const last = tsLast(t.id);
  return `
    <button type="button" class="pl-item ts-world" style="${pc(pillar.color)}" data-testopen="${t.id}">
      <span class="pl-ico">${ico("clipboard")}</span>
      <span class="pl-txt"><b>${last ? "Tu test y tu plan" : `Test: ${esc(t.name)}`}</b><span>${last ? `Empieza por ${esc(tsRank(t, last.pct)[0][1].toLowerCase())}. Hecho el ${esc(tsDate(last.d))}.` : `${t.mins} minutos. Te digo por dónde empezar y sales con un plan.`}</span></span>
    </button>`;
}
function tsWorldBind(ws) { ws.querySelectorAll("[data-testopen]").forEach(b => { b.onclick = () => { sfx("click"); tsOpen(b.dataset.testopen); }; }); }
