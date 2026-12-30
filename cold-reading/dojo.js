/* ---------- Simulador: convence y negocia ----------
   Dieciséis personas difíciles. Cada una tiene algo que no te cuenta (secret).
   · «Con la IA»: hablas libremente; ella hace de la otra persona, la barra de acuerdo sube o baja y al final te pone nota.
   · «Guiado»: tres momentos con tres frases posibles; cada una mueve la barra y te explica qué técnica usaste. Funciona sin internet.
   · «Mi situación»: cuentas tu caso real y lo ensayas antes de vivirlo.
   Se guarda en progress.dojo. Nunca se premia mentir, presionar o asustar: eso baja la barra. */

const DJ_FACES = ["neutral", "seria", "curiosa", "queja", "calida", "insegura", "asombro", "agresiva", "ludica", "analitica", "sarcastica", "calma", "firme"];
const DJ_LEVELS = [["facil", "Fácil", "Se abre pronto si le preguntas."], ["normal", "Normal", "Como en la vida."], ["duro", "Duro", "Interrumpe, duda y pone trampas."]];
const DJ_TURNS = 8;

/* g: "" cara de hombre, "b_" cara de mujer · r: momentos guiados [lo que dice, cara, [[frase, puntos, por qué, técnica]×3]] */
const DOJO = [
  { id: "viernes", k: "per", n: "Los viernes desde casa", who: "Nuria, tu jefa", g: "b_", icon: "home", lvl: 1, start: 35,
    scene: "Quieres trabajar los viernes desde casa. Nuria cree que fuera de la oficina se trabaja menos.",
    goal: "Que acepte una prueba de un mes.",
    secret: "El año pasado un equipo que trabajaba desde casa no contestó una urgencia y la bronca se la llevó ella. Lo que teme es que vuelva a pasar.",
    open: "¿Los viernes en casa? Aquí siempre se ha venido a la oficina.", tech: ["pe_map", "pe_say_it_better", "pe_will_you"],
    r: [
      ["¿Los viernes en casa? Aquí siempre se ha venido a la oficina.", "seria", [
        ["Entiendo. Antes de pedirte nada: ¿qué es lo que más te preocuparía si alguien trabaja desde casa?", 20, "Preguntaste antes de pedir. Ahora sabes qué hay que resolver.", "pe_map"],
        ["Es que todas las empresas modernas lo hacen ya.", -5, "La comparas con otros y se siente anticuada. Se defiende."],
        ["Pues si no me dejas, tendré que buscar otro sitio.", -20, "Una amenaza al primer minuto. Ahora ya no habla del viernes, habla de ti."]]],
      ["Que pase algo urgente y nadie conteste. Ya me pasó una vez, y la bronca fue para mí.", "insegura", [
        ["Claro: si yo hubiera pagado ese error de otro, tampoco querría repetirlo. ¿Y si el viernes contesto en menos de diez minutos, siempre?", 22, "Dijiste su miedo mejor que ella y lo resolviste con algo que se puede medir.", "pe_say_it_better"],
        ["Conmigo no te va a pasar, te lo prometo.", 4, "Suena bien, pero una promesa no se puede comprobar."],
        ["Eso fue otro equipo, no tiene nada que ver conmigo.", -10, "Le dijiste que su preocupación no cuenta. Ahora la defenderá más."]]],
      ["Mmm. ¿Y si luego todos quieren lo mismo?", "analitica", [
        ["¿Probamos cuatro viernes? Si un solo día fallo, volvemos a lo de antes y no digo nada más. ¿Empezamos este?", 23, "Una petición pequeña, con final y con fecha. Decir que sí casi no cuesta.", "pe_will_you"],
        ["Bueno, piénsatelo y ya me dices.", -4, "Sin día ni hora, «ya te digo» suele ser nunca."],
        ["Eso ya es problema tuyo, ¿no?", -18, "Le dejaste a ella el lío. Nadie firma un problema."]]]
    ] },

  { id: "medico", k: "per", n: "Papá y el médico", who: "Tu padre", g: "", icon: "heart", lvl: 2, start: 30,
    scene: "Tu padre lleva dos meses cansado y no quiere ir al médico. Cada vez que insistes, se enfada.",
    goal: "Que pida él la cita, esta semana.",
    secret: "Su hermano fue a una revisión y salió con una noticia mala. Tiene miedo de lo que le digan, y le da vergüenza decirlo.",
    open: "A mí no me pasa nada. Es la edad.", tech: ["pe_change_talk", "pe_active_listening", "pe_self_convince"],
    r: [
      ["A mí no me pasa nada. Es la edad.", "seria", [
        ["Igual sí. Cuéntame: ¿qué cosas te cuestan ahora que antes hacías sin pensar?", 20, "No discutes. Le haces una pregunta para que lo diga él.", "pe_change_talk"],
        ["Papá, tienes que ir. Es por tu bien.", -6, "Cuando empujas, él empuja al otro lado."],
        ["Eres un cabezota, como siempre.", -18, "Lo insultaste. Ahora defiende su orgullo, no su salud."]]],
      ["Pues… subir las escaleras. Y jugar con el niño, que me canso enseguida. Pero si voy, seguro que me encuentran algo.", "insegura", [
        ["Parece que lo que da miedo no es el médico, es lo que pueda decir. Como con el tío.", 22, "Le pusiste nombre al miedo. Cuando alguien se siente entendido, baja la guardia.", "pe_active_listening"],
        ["No va a ser nada, ya verás.", -2, "Quieres calmarlo, pero le cierras la puerta justo cuando se abría."],
        ["Pues si tienes algo, mejor saberlo ya, ¿no?", -6, "Es verdad, pero le asustaste más."]]],
      ["…Sí. Desde lo de tu tío no he vuelto a pisar uno.", "queja", [
        ["Si te encontraras mejor para jugar con el niño, ¿qué sería lo primero que harías para conseguirlo?", 24, "La razón la pone él. Lo que uno se dice a sí mismo pesa más que cualquier consejo.", "pe_self_convince"],
        ["Yo te pido la cita y te llevo.", 8, "Es un cariño, y ayuda. Pero la decisión vuelve a ser tuya, no suya."],
        ["Si no vas, no te dejo con el niño.", -25, "Un castigo. Puede que vaya, pero no te contará lo que le digan."]]]
    ] },

  { id: "movil", k: "per", n: "El móvil en la cena", who: "Leo, tu hijo de 14", g: "", icon: "phone", lvl: 2, start: 30,
    scene: "Quieres que en la cena no haya móviles. La última vez acabó en gritos.",
    goal: "Un acuerdo que él ayude a inventar.",
    secret: "Está en un grupo de clase donde, si no contestas rápido, te dejan fuera y se ríen de ti.",
    open: "¿Otra vez con lo del móvil? Todos cenan con el móvil menos yo.", tech: ["pe_kids", "pe_say_it_better", "ng_trade"],
    r: [
      ["¿Otra vez con lo del móvil? Todos cenan con el móvil menos yo.", "queja", [
        ["No vengo a quitártelo. Quiero entender: ¿qué pasa si no contestas en media hora?", 22, "Preguntaste sin acusar. Ahora puede contarte lo de verdad.", "pe_kids"],
        ["En esta casa se hace lo que yo digo.", -18, "Puede que obedezca hoy. Mañana lo esconde mejor."],
        ["El móvil te está friendo el cerebro.", -10, "Un sermón. Ya dejó de oírte."]]],
      ["Que se ríen de mí. Si no contestas, te echan del grupo.", "insegura", [
        ["O sea que no es por jugar: es por no quedarte fuera. Eso es duro. Yo tampoco querría.", 22, "Dijiste su mundo mejor que él. Ahora sois dos contra el problema.", "pe_say_it_better"],
        ["Pues vaya amigos que tienes.", -14, "Atacaste a sus amigos: los va a defender."],
        ["A tu edad eso parece importante, ya se te pasará.", -6, "Le dijiste que lo suyo es pequeño."]]],
      ["Ya… pero tampoco quiero estar todo el día con eso.", "neutral", [
        ["¿Cómo lo harías tú? Media hora sin móviles, yo también. ¿Les avisas antes, o ponemos la hora entre los dos?", 24, "Le dejaste inventar la regla. Uno cumple lo que ha decidido.", "ng_trade"],
        ["Vale, pero como te vea mirándolo te lo quito una semana.", -8, "Ibas bien y acabaste en amenaza."],
        ["Perfecto: de nueve a nueve y media, sin móvil.", 8, "Un trato claro, pero lo decidiste tú solo."]]]
    ] },

  { id: "vecino", k: "per", n: "La rampa del portal", who: "Don Ramón, el vecino del tercero", g: "", icon: "map", lvl: 3, start: 25,
    scene: "La comunidad vota poner una rampa. Don Ramón va a votar que no y le siguen cuatro vecinos.",
    goal: "Que no vote en contra.",
    secret: "Este año no tiene dinero y le da vergüenza decirlo delante de todos.",
    open: "Cuarenta años sin rampa y aquí seguimos. Esto es tirar el dinero.", tech: ["pe_active_listening", "pe_two_sided", "pe_group"],
    r: [
      ["Cuarenta años sin rampa y aquí seguimos. Esto es tirar el dinero.", "firme", [
        ["Vine a verlo a usted antes de la reunión porque los demás le escuchan. ¿Qué es lo que no ve claro?", 22, "Hablaste a solas y con respeto. En público tendría que defenderse.", "pe_group"],
        ["¿Y si mañana la necesita usted?", -8, "Le recordaste que se hace mayor. Le dolió."],
        ["Es una obligación legal, don Ramón.", -5, "Quizá lo sea, pero nadie se convence porque le digan que no tiene opción."]]],
      ["Lo del dinero. Son muchos gastos este año, para todos.", "insegura", [
        ["Suena a que este año viene apretado. Le pasa a más de uno en el edificio.", 24, "Lo dijiste por él y sin señalarlo. Ya no tiene que fingir.", "pe_active_listening"],
        ["¿Es que no puede pagarlo?", -22, "Lo dejaste en evidencia. Ahora votará que no por orgullo."],
        ["Son solo sesenta euros al mes.", -8, "Para ti es «solo». Para él, no."]]],
      ["Bueno… a más de uno, sí. Yo no digo que la idea sea mala.", "neutral", [
        ["Le digo lo malo primero: va a costar y habrá ruido un mes. Por eso pido pagarlo en dos años. ¿Así lo vería mejor?", 24, "Contaste tú lo malo y trajiste la solución. Quien esconde nada, convence.", "pe_two_sided"],
        ["Entonces, ¿vota que sí?", 2, "Aún no resolviste lo que le preocupa."],
        ["Si vota que no, diré a todos por qué.", -30, "Un chantaje. Perdiste un voto y un vecino."]]]
    ] },

  { id: "idea", k: "per", n: "Vende tu idea", who: "Clara, tu compañera", g: "b_", icon: "bulb", lvl: 2, start: 30,
    scene: "Propones cambiar la forma de atender a los clientes. Clara lo frena en cada reunión.",
    goal: "Que te apoye en la reunión del jueves.",
    secret: "Hace un año ella propuso algo parecido y se rieron de su idea.",
    open: "Eso ya se intentó y no funcionó. ¿Para qué repetirlo?", tech: ["pe_map", "pe_self_convince", "pe_one_ask"],
    r: [
      ["Eso ya se intentó y no funcionó. ¿Para qué repetirlo?", "seria", [
        ["¿Se intentó? No lo sabía. ¿Qué pasó exactamente?", 22, "Curiosidad de verdad. Debajo del «no» siempre hay una historia.", "pe_map"],
        ["Esta vez es distinto, ya lo verás.", -6, "Le dijiste que no sabe de lo que habla."],
        ["Siempre estás en contra de todo.", -20, "La atacaste a ella, no a la idea."]]],
      ["Lo propuse yo. Nadie me escuchó y luego se rieron.", "insegura", [
        ["Entonces la primera en verlo fuiste tú. ¿Qué cambiarías para que esta vez salga?", 24, "Le devolviste la idea. Ahora es de las dos.", "pe_self_convince"],
        ["Qué mal. Bueno, ¿me apoyas?", -2, "Pasaste por encima de lo que le dolía."],
        ["Igual no la explicaste bien.", -20, "Le diste la razón a los que se rieron."]]],
      ["Pues… empezaría con un solo cliente, para no asustar a nadie.", "curiosa", [
        ["Me encanta. ¿Lo dices tú el jueves y yo cuento los números? Dos minutos cada una.", 22, "Una sola petición, concreta, y con ella en el sitio bueno.", "pe_one_ask"],
        ["Vale, lo pongo en mi presentación.", -10, "Le quitaste la idea por segunda vez."],
        ["Genial, pues ya lo vemos.", 0, "Se enfría. Pide algo concreto."]]]
    ] },

  { id: "amigo", k: "per", n: "Tu amigo y el «chollo»", who: "Andrés, tu amigo", g: "", icon: "lock", lvl: 3, start: 25,
    scene: "Andrés va a meter sus ahorros en un sistema que promete un veinte por ciento al mes.",
    goal: "Que espere una semana y saque un poco de lo que ya metió.",
    secret: "Ya metió dos mil y le da vergüenza decirlo. En el fondo, sospecha.",
    open: "Tú no lo entiendes. Hay gente que ya está viviendo de esto.", tech: ["pe_change_talk", "pe_vaccine", "pe_will_you"],
    r: [
      ["Tú no lo entiendes. Hay gente que ya está viviendo de esto.", "firme", [
        ["Puede que no lo entienda. Explícamelo: ¿de dónde sale ese dinero cada mes?", 22, "Le pediste que lo explicara él. Al explicarlo, oye los huecos.", "pe_change_talk"],
        ["Es una estafa, está clarísimo.", -12, "Si dices que es tonto, defenderá la estafa para no serlo."],
        ["Con lo listo que eres y caes en eso.", -22, "Lo humillaste. La próxima vez no te lo contará."]]],
      ["Pues… de los que van entrando, creo. Pero el que me lo contó ya ha cobrado.", "insegura", [
        ["Al principio suelen pagar, para que metas más. ¿Probaste ya a sacar todo?", 22, "Le enseñaste el truco antes de que se lo hagan. Eso protege.", "pe_vaccine"],
        ["¿Ya has metido dinero?", 4, "Buena pregunta, pero se sintió acusado."],
        ["Voy a llamar a tu madre.", -22, "Lo tratas como a un niño. Se cierra."]]],
      ["No. La verdad es que ya metí algo.", "queja", [
        ["Gracias por contármelo. Hagamos una prueba: hoy pides sacar la mitad. Si te la dan, te invito a cenar. ¿Lo hacemos juntos?", 26, "Sin juicio y con un paso pequeño que le muestra la verdad.", "pe_will_you"],
        ["Pues eso ya lo has perdido.", -16, "Puede que sea cierto, pero ahora querrá recuperarlo metiendo más."],
        ["Bueno, tú verás.", -8, "Te fuiste justo cuando se abrió."]]]
    ] },

  { id: "caro", k: "per", n: "«Está caro»", who: "Rosa, tu clienta", g: "b_", icon: "pillar_sales", lvl: 2, start: 35,
    scene: "Le diste un precio por reformar su cocina. Le gusta, pero duda.",
    goal: "Cerrar sin bajar el precio.",
    secret: "El año pasado otro le dejó el trabajo a medias y perdió dinero. Lo que teme no es el precio: es que vuelva a pasar.",
    open: "Me gusta, pero está caro. He visto otros más baratos.", tech: ["sa_isolate_objection", "pe_two_sided", "ng_clear_next_step"],
    r: [
      ["Me gusta, pero está caro. He visto otros más baratos.", "queja", [
        ["Es verdad, los hay. Si el precio fuera el mismo, ¿me elegirías, o hay algo más?", 22, "Separaste el precio de lo demás. Casi siempre hay algo más.", "sa_isolate_objection"],
        ["Te puedo hacer un diez por ciento.", -8, "Bajaste sin saber qué le preocupa. Ahora tu primer precio parece mentira."],
        ["Lo barato sale caro.", -10, "Suena a regañina."]]],
      ["La verdad… el año pasado me dejaron el baño a medias. No quiero otra igual.", "insegura", [
        ["Normal que dudes. Te digo mi defecto: tardo una semana más que otros, porque no empiezo otra obra hasta acabar la tuya.", 22, "Contaste un defecto que, justo, resuelve su miedo.", "pe_two_sided"],
        ["Conmigo eso no pasa.", 0, "Seguro que el otro dijo lo mismo."],
        ["¿Y no hiciste contrato?", -16, "Ahora la tonta es ella."]]],
      ["¿Y si te pago por partes?", "curiosa", [
        ["Hecho: un tercio hoy, otro cuando veas los muebles y el último cuando estés contenta. ¿Empiezo el lunes o el jueves?", 22, "Trato claro, con día. Y la tranquilidad la tiene ella.", "ng_clear_next_step"],
        ["Bueno, la mitad por adelantado.", 2, "Le pides justo lo que la quemó."],
        ["Ya lo hablaremos.", -6, "Estaba lista y la dejaste ir."]]]
    ] },

  { id: "voluntarios", k: "per", n: "Mueve a un grupo", who: "Marisa, del grupo de padres", g: "b_", icon: "crowd", lvl: 2, start: 30,
    scene: "Hace falta gente para la fiesta del colegio. Todos dicen «qué buena idea» y nadie se apunta.",
    goal: "Que Marisa se apunte y traiga a dos más.",
    secret: "La última vez lo hizo todo ella sola y nadie le dio las gracias.",
    open: "Sí, sí, qué bonito. Ya si eso ayudo en algo.", tech: ["pe_concrete", "pe_one_face", "pe_will_you"],
    r: [
      ["Sí, sí, qué bonito. Ya si eso ayudo en algo.", "neutral", [
        ["¿Cómo te fue la última vez que ayudaste?", 20, "Preguntaste por su historia. Ahí está la razón del «ya si eso».", "pe_map"],
        ["¡Hace falta que todos pongamos de nuestra parte!", -5, "Si es cosa de todos, no es de nadie."],
        ["Si nadie ayuda, no habrá fiesta y será culpa de todos.", -14, "Culpar cansa. Y se apuntan menos."]]],
      ["Pues la hice yo sola. Y ni las gracias.", "queja", [
        ["Así no se puede. Esta vez quiero que hagas una sola cosa de una hora, y que salga tu nombre en el cartel.", 22, "Concreto, pequeño y con reconocimiento. Justo lo que faltó.", "pe_concrete"],
        ["Ya, es que la gente es así.", -2, "Le das la razón y no cambia nada."],
        ["Pero lo hiciste genial, ¡repite!", -8, "Le pides lo mismo que la quemó."]]],
      ["¿Una hora? Eso sí. ¿De qué?", "curiosa", [
        ["Del puesto de limonada, sábado de once a doce. ¿A qué dos se lo pedirías tú, con nombre?", 24, "Día, hora, cosa y dos nombres. Así se mueve un grupo.", "pe_will_you"],
        ["De lo que quieras, ya veremos.", -4, "Se diluye otra vez."],
        ["Perfecto, y ya que estás, ¿llevas la caja y la música?", -16, "Le ampliaste el trabajo después del sí. No te creerá otra vez."]]]
    ] },

  { id: "aumento", k: "neg", n: "Pide un aumento", who: "Marta, tu jefa", g: "b_", icon: "chart", lvl: 2, start: 30,
    scene: "Llevas dos años y haces el trabajo de alguien que se fue. Quieres un doce por ciento más.",
    goal: "Un aumento, o un acuerdo con fecha.",
    secret: "No tiene dinero hasta enero, pero sí puede dar días libres, un curso y un cambio de puesto. Le asusta que te vayas.",
    open: "Me pillas en mal momento. ¿Es algo rápido?", tech: ["ng_raise", "ng_first_number", "ng_better_later"],
    r: [
      ["Me pillas en mal momento. ¿Es algo rápido?", "seria", [
        ["Es importante y quiero hacerlo bien. ¿Mañana a las diez, quince minutos?", 18, "Elegiste el momento. Un «no» con prisa es casi seguro.", "pe_presuasion"],
        ["Nada, era por si me puedes subir el sueldo.", -10, "Lo pediste pequeñito. Te responderán igual de pequeño."],
        ["Siempre estás en mal momento.", -15, "Empezaste con una queja."]]],
      ["(Al día siguiente) Bueno, dime.", "neutral", [
        ["Desde marzo llevo también los pedidos de Juan: bajaron las quejas de nueve a dos. Pido un doce por ciento.", 24, "Un hecho, una cifra exacta y silencio. Ahora le toca a ella.", "ng_first_number"],
        ["Es que todo está muy caro y no llego.", -10, "Tus gastos no son su problema. Tu trabajo, sí."],
        ["¿Qué te parecería algo como un cinco, o lo que puedas?", -6, "Te rebajaste antes de que hablara."]]],
      ["Te lo mereces, pero no tengo dinero hasta enero.", "insegura", [
        ["Entonces, ¿qué sí puedes hoy? Y pongamos por escrito el doce para enero.", 24, "No aceptaste el «no» ni peleaste: pediste algo ahora y una fecha.", "ng_better_later"],
        ["Vale, pues en enero hablamos.", -4, "Sin papel ni fecha, en enero habrá otro motivo."],
        ["Pues entonces me voy.", -18, "Si no lo harías de verdad, acabas de perder tu palabra."]]]
    ] },

  { id: "coche", k: "neg", n: "Vende tu coche", who: "Iván, el comprador", g: "", icon: "bolt", lvl: 1, start: 35,
    scene: "Pides 5.000 por tu coche. Iván acaba de probarlo.",
    goal: "Venderlo por 4.700 o más.",
    secret: "Empieza un trabajo el lunes y necesita el coche sí o sí. Tiene 4.900.",
    open: "Te doy 3.500 ahora mismo, en efectivo.", tech: ["ng_counter_anchor", "ng_power_pause", "ng_trade"],
    r: [
      ["Te doy 3.500 ahora mismo, en efectivo.", "firme", [
        ["No puedo hacer eso. (Y te callas.) ¿Cómo llegaste a esa cifra?", 20, "Dijiste que no con calma y le devolviste el trabajo. Su número no es tu punto de partida.", "ng_counter_anchor"],
        ["¿Y si lo dejamos en 4.200?", -10, "Bajaste ochocientos de golpe, y él ni se movió."],
        ["¿Me estás tomando el pelo?", -12, "Te ofendiste. Se acabó la charla amable."]]],
      ["Bueno… es lo que suelen costar. ¿Cuánto es lo menos?", "curiosa", [
        ["Vale 5.000: frenos y correa nuevos, aquí están las facturas. ¿Para cuándo lo necesitas?", 22, "Razones que se tocan, y una pregunta que descubre su prisa.", "ng_prep_sheet"],
        ["Lo menos, 4.500.", -8, "Le dijiste tu límite. Ahora ese es el techo."],
        ["Pues 5.000 y punto.", 0, "Firme, pero no avanzas."]]],
      ["Para el lunes, que empiezo a trabajar. Llego a 4.500.", "insegura", [
        ["Si me lo pagas hoy, te dejo el portaequipajes y el depósito lleno por 4.800.", 24, "Cediste algo barato para ti, pero a cambio de algo. Eso es negociar.", "ng_trade"],
        ["Venga, 4.500 y acabamos.", 4, "Vendido. Te dejaste trescientos por no esperar cinco segundos."],
        ["¿El lunes? Entonces 5.300.", -20, "Te aprovechaste de su apuro. Se levanta y se va."]]]
    ] },

  { id: "alquiler", k: "neg", n: "Te suben el alquiler", who: "Don Emilio, tu casero", g: "", icon: "home", lvl: 2, start: 30,
    scene: "Don Emilio quiere subirte 150 al mes. Llevas tres años pagando puntual.",
    goal: "Que la subida sea de 50 o menos.",
    secret: "Su mayor miedo es el piso vacío dos meses o un inquilino que no pague. Además, hay que arreglar la caldera y le da pereza.",
    open: "Está todo subiendo. Son 150 más, y te hago un favor.", tech: ["ng_fair_rule", "ng_grow_pie", "ng_trade"],
    r: [
      ["Está todo subiendo. Son 150 más, y te hago un favor.", "firme", [
        ["¿De dónde sale el 150? He mirado tres pisos iguales en el barrio y están entre 40 y 60 más.", 20, "Sacaste la discusión de «quién manda» y la llevaste a un dato de fuera.", "ng_fair_rule"],
        ["¡Eso es un abuso!", -14, "Puede que sí, pero ahora los dos gritan."],
        ["Uf… ¿y si son 100?", -4, "Aceptaste discutir dentro de su número."]]],
      ["Bueno, pero aquellos no tienen terraza. ¿Y qué quieres que haga?", "seria", [
        ["¿Qué es lo que más te preocupa con un piso: que esté vacío, que no paguen, las averías?", 22, "Preguntaste qué le importa. Ahí hay algo que tú puedes darle.", "ng_grow_pie"],
        ["Que me lo dejes como está.", -4, "Pides, pero no ofreces nada."],
        ["Pues me voy y se te queda vacío.", -8, "Es su miedo, pero dicho así suena a guerra."]]],
      ["Que se quede vacío, claro. Y estoy harto de la caldera.", "insegura", [
        ["Si firmo dos años y me ocupo de llamar al de la caldera, ¿lo dejamos en 40 más?", 25, "Cambias lo que a ti te cuesta poco por lo que a él le importa mucho.", "ng_trade"],
        ["Pues me quedo yo la caldera y no subes nada.", 6, "Vas bien, pero lo quieres todo."],
        ["Entonces ya sabes: o 40 o me voy.", -6, "Convertiste un trato en un pulso."]]]
    ] },

  { id: "factura", k: "neg", n: "Baja una factura", who: "Sonia, de la compañía de internet", g: "b_", icon: "phone", lvl: 1, start: 35,
    scene: "Pagas 52 al mes. Otra compañía ofrece lo mismo por 35.",
    goal: "Pagar 40 o menos.",
    secret: "Puede hacer un treinta por ciento de descuento, pero solo si tú mencionas otra oferta y preguntas por «retención». A ella la miden por los clientes que se quedan.",
    open: "Buenos días, le atiende Sonia. ¿En qué le ayudo?", tech: ["ng_bill", "pe_voss_calibrated", "ng_power_pause"],
    r: [
      ["Buenos días, le atiende Sonia. ¿En qué le ayudo?", "neutral", [
        ["Hola, Sonia. Llevo seis años y me gustaría quedarme, pero me ofrecen lo mismo por 35. ¿Qué puedes hacer tú?", 24, "Nombre, buenas intenciones y otra oferta real. Le pones fácil ayudarte.", "ng_bill"],
        ["Quiero que me bajen la factura.", 2, "Es una petición sin razón. Te dirán que no sin pensarlo."],
        ["Son unos ladrones, llevo seis años pagando de más.", -18, "Sonia no puso el precio. Y es la única que puede ayudarte."]]],
      ["Lo siento, en el sistema no me aparece ninguna promoción.", "queja", [
        ["Te entiendo, no depende de ti. ¿Cómo lo harías tú si fueras yo? ¿Hay alguien que lleve las bajas?", 24, "Una pregunta con «cómo». Le pediste consejo, y ella sabe el camino.", "pe_voss_calibrated"],
        ["Pues mire otra vez.", -6, "Mandas, y te dirá lo mismo."],
        ["Bueno, gracias.", -15, "Te rendiste en el primer «no»."]]],
      ["Le paso con retención. (…) Podríamos dejarlo en 45.", "neutral", [
        ["Gracias, es un paso. (Silencio de cinco segundos.) Con 38 me quedo hoy mismo.", 22, "Silencio y una cifra exacta con un sí inmediato detrás.", "ng_power_pause"],
        ["Vale, 45 está bien.", 2, "Ahorraste siete. Había catorce."],
        ["¡Eso es una miseria!", -12, "Te ofendiste con quien estaba ayudando."]]]
    ] },

  { id: "plazo", k: "neg", n: "El plazo imposible", who: "Gonzalo, tu cliente", g: "", icon: "calendar", lvl: 2, start: 30,
    scene: "Gonzalo quiere el trabajo entero para el viernes. Tú necesitas dos semanas.",
    goal: "Acordar entregar una parte ahora y el resto después.",
    secret: "Solo necesita una parte para enseñarla en una reunión el lunes. Lo demás le da igual cuándo llegue.",
    open: "Lo necesito todo el viernes. Si no puedes, busco a otro.", tech: ["pe_harvard_interests", "ng_three_offers", "pe_voss_calibrated"],
    r: [
      ["Lo necesito todo el viernes. Si no puedes, busco a otro.", "agresiva", [
        ["Quiero que el viernes te salga bien. ¿Para qué lo vas a usar?", 24, "Pasaste de «qué quiere» a «para qué». Ahí está la salida.", "pe_harvard_interests"],
        ["Vale, no duermo y lo tienes.", -10, "Dijiste que sí a algo imposible. El viernes quedarás mal."],
        ["Pues busca a otro.", -20, "Quizá le hagas un favor, pero perdiste el cliente sin preguntar."]]],
      ["Para enseñarlo el lunes en una reunión. Me juego mucho.", "insegura", [
        ["¿Qué es lo que van a mirar en esa reunión? ¿Todo, o una parte?", 20, "Otra pregunta, y el problema se hace la mitad de grande.", "pe_voss_calibrated"],
        ["Con todo lo que hay que hacer, imposible.", -6, "Sigues peleando por la fecha."],
        ["Te costará el doble.", -8, "Puede ser justo, pero aún no le resolviste nada."]]],
      ["La portada y los precios, más que nada.", "curiosa", [
        ["Tres opciones: el viernes portada y precios; todo el viernes 15; o todo el 10 con un plus. ¿Cuál te sirve?", 26, "Tres caminos, todos buenos para ti. Él elige y nadie pierde.", "ng_three_offers"],
        ["Vale, el viernes eso y lo demás ya veremos.", 6, "Resuelto a medias: pon fecha a lo demás."],
        ["¿Solo eso? Haberlo dicho antes.", -10, "Tenías el acuerdo y le diste un zasca."]]]
    ] },

  { id: "socio", k: "neg", n: "El reparto con tu socio", who: "Hugo, tu socio", g: "", icon: "strategy", lvl: 3, start: 25,
    scene: "Montaron juntos un negocio. Hugo quiere el setenta por ciento.",
    goal: "Un reparto que los dos puedan firmar.",
    secret: "No es el dinero: siente que nadie sabe que la idea fue suya.",
    open: "La idea fue mía. Setenta para mí y treinta para ti.", tech: ["pe_harvard_interests", "ng_cut_choose", "ng_fair_rule"],
    r: [
      ["La idea fue mía. Setenta para mí y treinta para ti.", "firme", [
        ["La idea fue tuya, eso es verdad. Ayúdame a entender: ¿qué tendría que pasar para que sintieras que es justo?", 24, "Reconociste lo suyo y preguntaste qué hay detrás del número.", "pe_harvard_interests"],
        ["¡Si el trabajo lo hago yo!", -12, "Empezó el torneo de «quién hizo más»."],
        ["Vale, sesenta y cuarenta.", -6, "Bajaste sin saber qué quería de verdad."]]],
      ["Que se sepa. En la web sales tú, en las fotos sales tú…", "queja", [
        ["Tienes razón, no lo había visto. ¿Y si tu nombre va como fundador en la web desde hoy?", 24, "Le diste lo que quería de verdad, y a ti no te cuesta nada.", "ng_grow_pie"],
        ["Eso es una tontería.", -20, "Era lo más importante para él."],
        ["Bueno, pero hablábamos del dinero.", -8, "Te estaba enseñando la llave y la dejaste en la mesa."]]],
      ["…Eso me gustaría. ¿Y el reparto?", "neutral", [
        ["Miremos horas y dinero que puso cada uno, con números. Yo hago dos repartos y tú eliges.", 24, "Una regla justa que ninguno controla solo.", "ng_cut_choose"],
        ["Mitad y mitad, y ya.", 6, "Puede ser justo, pero es tu palabra contra la suya."],
        ["Ahora que ya te di lo de la web, te toca ceder.", -16, "Convertiste un gesto en una factura."]]]
    ] },

  { id: "duro", k: "neg", n: "El comprador duro", who: "Víctor, jefe de compras", g: "", icon: "swords", lvl: 3, start: 25,
    scene: "Víctor usa todos los trucos: prisa, silencio, desprecio y «mi jefe no me deja».",
    goal: "Cerrar sin regalar nada.",
    secret: "Su jefe ya aprobó la compra. Si no la cierra hoy, queda mal él.",
    open: "Tengo tres mejores que tú. Última oferta: un treinta por ciento menos, y decide ya.", tech: ["ng_deadline", "ng_good_cop", "ng_nibble"],
    r: [
      ["Tengo tres mejores que tú. Última oferta: un treinta por ciento menos, y decide ya.", "agresiva", [
        ["Si tienes a tres mejores, entiendo que los elijas. (Sonríes.) ¿Qué pasa si decidimos mañana?", 24, "No picaste y le preguntaste por su prisa. La prisa, casi siempre, es de él.", "ng_deadline"],
        ["Puedo llegar al veinte.", -12, "Pagaste por miedo."],
        ["A mí no me hables así.", -10, "Entraste en su juego: ahora pelean por el respeto."]]],
      ["(Silencio) …Mañana no puedo. Mi jefe no me deja pasar de ahí, yo te ayudaría.", "seria", [
        ["Te agradezco que me ayudes. Sentémonos los tres, así tu jefe me dice qué le preocupa.", 22, "Es el truco del bueno y el malo. Al pedir ver al malo, el truco se cae.", "ng_good_cop"],
        ["¿Y no puedes convencerlo tú?", -2, "Aceptaste que existe un malo. Ahora negocias con un fantasma."],
        ["Eso es un truco viejo.", -8, "Cierto, pero lo dejaste en ridículo."]]],
      ["No hace falta… Trato hecho a tu precio. Eso sí, el transporte lo pones tú, ¿no?", "ludica", [
        ["Puedo ponerlo si pagas por adelantado. Si no, son doscientos.", 26, "El mordisco final. Nada gratis: todo cambio tiene precio.", "ng_nibble"],
        ["Bueno, venga, el transporte también.", -8, "Te mordió al final, cuando ya estabas contento."],
        ["¡Ya estamos! Pues no hay trato.", -14, "Te enfadaste con un trato casi firmado."]]]
    ] },

  { id: "hermana", k: "neg", n: "Cuidar a mamá", who: "Lucía, tu hermana", g: "b_", icon: "heart", lvl: 3, start: 25,
    scene: "Mamá necesita ayuda. Lucía la cuida casi siempre y está a punto de estallar.",
    goal: "Un reparto que aguante más de un mes.",
    secret: "Más que ayuda, quiere que alguien vea lo que hace. Se siente sola.",
    open: "Claro, tú apareces cuando te conviene.", tech: ["pe_active_listening", "ng_kind_firm", "ng_one_paper"],
    r: [
      ["Claro, tú apareces cuando te conviene.", "agresiva", [
        ["Tienes razón en que lo llevas casi todo tú. Y no te lo he agradecido.", 26, "Reconociste lo verdadero antes de defenderte. El enfado se queda sin sitio.", "pe_active_listening"],
        ["¡No es verdad! El mes pasado fui dos veces.", -16, "Contaste puntos. Ella lleva muchos más."],
        ["Ya estamos con el drama.", -25, "La dejaste más sola."]]],
      ["…Es que estoy agotada. Y nadie pregunta.", "insegura", [
        ["¿Cuál es la parte que más te pesa?", 22, "Una pregunta corta. Y te callas.", "pe_map"],
        ["Pues contratemos a alguien y listo.", -4, "Buena idea, demasiado pronto: aún no se sintió oída."],
        ["Yo también estoy cansado.", -14, "Una competición de cansancio. No la gana nadie."]]],
      ["Las noches. Y los papeles del médico, que me pierdo.", "queja", [
        ["Los papeles, míos desde hoy. Y dos noches a la semana. Lo escribimos y lo miramos en un mes, ¿te parece?", 26, "Concreto, por escrito y con fecha para revisarlo.", "ng_one_paper"],
        ["Vale, yo ayudo más.", -4, "«Más» no se puede comprobar."],
        ["Los papeles sí. Lo de las noches, imposible.", 6, "Algo es algo: di qué sí puedes."]]]
    ] }
];

/* ---------- Datos ---------- */

function djData() {
  const p = state.progress;
  if (!p.dojo || typeof p.dojo !== "object") p.dojo = {};
  const d = p.dojo;
  if (!d.best || typeof d.best !== "object") d.best = {};
  if (!Array.isArray(d.log)) d.log = [];
  return d;
}
function djOf(id) { return DOJO.find(x => x.id === id) || null; }
function djFace(s, face) { return `<img class="pr-face" src="icons/ui/face_${s.g}${DJ_FACES.includes(face) ? face : "neutral"}.webp" alt="">`; }
function djSave(s, score, mode) {
  const d = djData();
  d.best[s.id] = Math.max(d.best[s.id] || 0, score);
  d.log = [...d.log, { id: s.id, d: today(), n: score, m: mode }].slice(-40);
  track("train"); track("correct");
  state.progress.game.bonus_xp += 20 + Math.round(score / 2);
  if (score >= 80) { confetti(); sfx("quest"); }
  persistProgress();
}

/* ---------- Pantallas ---------- */

function renderDojoView(ws) {
  if (state.dojoOpen === "mio") { djOwnScreen(ws); return; }
  const s = djOf(state.dojoOpen);
  if (s) { djIntroScreen(ws, s); return; }
  const best = djData().best;
  const group = (k, title, sub) => `
    <h3 class="dj-title">${esc(title)}</h3><p class="muted">${esc(sub)}</p>
    <div class="pl-list">${DOJO.filter(x => x.k === k).map(x => `
      <button type="button" class="pl-item dj-item" style="${pc(k === "per" ? "#ff6b6b" : "#64b5f6")}" data-dojo="${x.id}">
        ${djFace(x, x.r[0][1])}
        <span class="pl-txt"><b>${esc(x.n)}</b><span>${esc(x.who)} · ${["", "Fácil", "Normal", "Duro"][x.lvl]}</span></span>
        ${best[x.id] ? `<span class="pl-tag ${best[x.id] >= 80 ? "ok" : ""}">${best[x.id] >= 80 ? "✓ " : ""}Tu mejor nota: ${best[x.id]}</span>` : ""}
      </button>`).join("")}</div>`;
  ws.innerHTML = `
    <div class="pl-wrap">
      <header class="pl-head"><h2>Simulador</h2><p>Practica con gente difícil antes de hablar con la de verdad. La barra de acuerdo sube o baja con cada frase tuya.</p></header>
      <button type="button" class="pl-item dj-own" style="${pc("#9b6bff")}" data-dojo="mio"><span class="pl-ico">${ico("ai_lab")}</span><span class="pl-txt"><b>Ensaya tu situación real</b><span>Cuéntale a la IA con quién tienes que hablar y practica hoy lo que vas a decir mañana.</span></span></button>
      ${group("per", "Convencer", "Mueve a alguien sin empujar.")}
      ${group("neg", "Negociar", "Llega a un acuerdo sin regalar nada.")}
    </div>`;
  ws.querySelectorAll("[data-dojo]").forEach(b => { b.onclick = () => { sfx("click"); go("dojo", { dojoOpen: b.dataset.dojo }); }; });
}

function djBack(ws) { const b = ws.querySelector(".pl-back"); if (b) b.onclick = () => { sfx("click"); prHush(); go("dojo", { dojoOpen: "" }); }; }

function djIntroScreen(ws, s) {
  const key = aiHasKey() && !aiIsDemo();
  let lvl = DJ_LEVELS[s.lvl - 1][0];
  ws.innerHTML = `
    <div class="pl-wrap" style="${pc(s.k === "per" ? "#ff6b6b" : "#64b5f6")}">
      <button type="button" class="btn-secondary btn-sm pl-back">◀ Otras personas</button>
      <header class="pl-head pl-hero dj-hero">${djFace(s, s.r[0][1])}<div><h2>${esc(s.n)}</h2><p>${esc(s.who)}</p></div></header>
      <div class="card">
        <p class="pr-idea">${esc(s.scene)}</p>
        <p><b>Tu meta:</b> ${esc(s.goal)}</p>
        <p class="muted">Tiene algo que no te va a contar si no preguntas. Intenta descubrirlo.</p>
        <details class="pl-formula"><summary>Técnicas que te pueden ayudar</summary><ul class="pl-did">${s.tech.filter(prOf).map(id => `<li>${ico(plIcon(id))} <span><b>${esc(prOf(id).n)}.</b> ${esc(prOf(id).c)}</span></li>`).join("")}</ul></details>
        <div class="row-actions">
          <button type="button" class="${key ? "btn-secondary" : "btn-primary"}" id="dj-guide">${ico("map")} Guiado · 2 min</button>
          <button type="button" class="${key ? "btn-primary" : "btn-secondary"}" id="dj-free">${ico("ai_lab")} Hablar con la IA</button>
        </div>
        ${key ? `<p class="pr-q">¿Cómo quieres que sea?</p><div class="pl-chips">${DJ_LEVELS.map(x => `<button type="button" data-lvl="${x[0]}" class="${x[0] === lvl ? "on" : ""}" aria-pressed="${x[0] === lvl}" title="${esc(x[2])}">${x[1]}</button>`).join("")}</div>` : `<p class="muted small" id="dj-msg">Para hablar con la IA hace falta tu clave gratis de Groq. El modo guiado no necesita nada.</p>`}
      </div>
    </div>`;
  djBack(ws);
  ws.querySelectorAll("[data-lvl]").forEach(b => { b.onclick = () => { sfx("click"); lvl = b.dataset.lvl; ws.querySelectorAll("[data-lvl]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); }; });
  document.getElementById("dj-guide").onclick = () => { sfx("click"); djGuided(ws, s); };
  document.getElementById("dj-free").onclick = () => {
    sfx("click");
    if (!key) { go("ai"); return; }
    djTalk(ws, { ...s, lvl2: lvl });
  };
}

function djBarHtml(n) { return `<div class="dj-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}" aria-label="Acuerdo"><span>Acuerdo</span><div class="dj-track"><i style="width:${n}%"></i><em></em></div><b>${n}</b></div>`; }
function djBarSet(ws, n) {
  const b = ws.querySelector(".dj-bar"); if (!b) return;
  b.setAttribute("aria-valuenow", n); b.querySelector("i").style.width = `${n}%`; b.querySelector("b").textContent = n;
  b.classList.toggle("good", n >= 70); b.classList.toggle("bad", n < 30);
}
function djClamp(n) { return Math.max(0, Math.min(100, Math.round(n))); }
function djStageHtml(s, sub) {
  return `<div class="pl-wrap dj-stage" style="${pc(s.k === "per" ? "#ff6b6b" : "#64b5f6")}">
      <button type="button" class="btn-secondary btn-sm pl-back">◀ Salir</button>
      <header class="dj-top"><div><h2>${esc(s.n)}</h2><p>${esc(sub)}</p></div>${djBarHtml(s.start)}</header>
      <div class="pr-chat dj-chat" aria-live="polite"></div><div class="dj-foot"></div></div>`;
}
function djSay(chat, s, face, text) {
  chat.insertAdjacentHTML("beforeend", `<div class="pr-scene">${djFace(s, face)}<div><p class="pr-bub">${esc(text)}</p></div></div>`);
  const el = chat.lastElementChild;
  el.querySelector(".pr-bub").onclick = () => prSpeak(text, { rate: 1 });
  prLater(() => el.isConnected && el.scrollIntoView({ block: "center", behavior: "smooth" }), 60);
}

/* ---------- Modo guiado ---------- */

function djGuided(ws, s) {
  ws.innerHTML = djStageHtml(s, `Meta: ${s.goal}`);
  window.scrollTo({ top: 0 });
  djBack(ws);
  const chat = ws.querySelector(".dj-chat"), foot = ws.querySelector(".dj-foot");
  let n = s.start, i = 0;
  const step = () => {
    const [line, face, opts] = s.r[i];
    djSay(chat, s, face, line);
    foot.innerHTML = `<p class="pr-q">¿Qué le dices?</p><div class="dj-opts">${prShuffleList(opts).map(o => `<button type="button" class="option-btn" data-o="${opts.indexOf(o)}">${esc(o[0])}</button>`).join("")}</div>`;
    foot.querySelectorAll("[data-o]").forEach(b => { b.onclick = () => {
      const o = opts[Number(b.dataset.o)], good = o[1] >= 18;
      n = djClamp(n + o[1]);
      sfx(good ? "correct" : o[1] < 0 ? "wrong" : "click");
      chat.insertAdjacentHTML("beforeend", `<p class="pr-bub mine">${esc(o[0])}</p><p class="pr-advice dj-why ${good ? "ok" : o[1] < 0 ? "ko" : ""}"><b>${o[1] > 0 ? `+${o[1]}` : o[1]}</b> <span>${esc(o[2])}${o[3] && prOf(o[3]) ? ` <em>Técnica: ${esc(prOf(o[3]).n)}.</em>` : ""}${good ? "" : ` <br><b>Mejor:</b> «${esc(opts[0][0])}»`}</span></p>`);
      djBarSet(ws, n);
      i += 1;
      foot.innerHTML = `<button type="button" class="btn-primary" id="dj-next">${i < s.r.length ? "Seguir ▶" : "Ver cómo acabó ▶"}</button>`;
      const nx = document.getElementById("dj-next");
      nx.onclick = () => { sfx("click"); if (i < s.r.length) step(); else { djSave(s, n, "guia"); djEnd(ws, s, { score: n, mode: "guia" }); } };
      nx.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }; });
  };
  step();
}
function prShuffleList(list) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- Con la IA ---------- */

function djSystem(s) {
  const how = { facil: "Eres razonable: si te preguntan con interés, cuentas pronto lo que te preocupa.", normal: "Eres como la gente real: dudas, y te abres poco a poco si te sientes escuchado.", duro: "Eres un hueso: interrumpes, cambias de tema, usas la prisa o el desprecio, y solo te ablandas con mucha calma, buenas preguntas y propuestas concretas." }[s.lvl2 || "normal"];
  return `Eres un actor en un simulador para practicar persuasión y negociación limpias, en español de todos los días.
TU PERSONAJE: ${s.who}. ${how}
ESCENA: ${s.scene}
LO QUE QUIERE EL ALUMNO: ${s.goal}
${s.secret ? `TU SECRETO (no lo digas sin más: deja pistas, y cuéntalo solo si te preguntan con interés o te sientes comprendido): ${s.secret}` : "Invéntate un motivo razonable y humano que explique tu resistencia, y no lo digas si no te preguntan."}

LA BARRA DE ACUERDO va de 0 a 100 y empieza en ${s.start}. En cada turno cambia entre -20 y +18:
- Sube si el alumno pregunta para entender, dice con sus palabras lo que sientes, propone algo concreto y justo, cambia una cosa por otra, calla a tiempo o reconoce tu parte.
- Baja si insulta, presiona, amenaza, miente, te culpa, suplica, da muchas razones seguidas o pide algo enorme sin más.
- No regales el sí. Por encima de 80 solo con una propuesta concreta que tú puedas aceptar.
Contesta SOLO con un JSON: {"dice":"lo que contesta tu personaje, natural, máximo 30 palabras","cara":"una de: ${DJ_FACES.join(", ")}","acuerdo":número de 0 a 100,"consejo":"para el alumno, una frase corta: qué hizo bien o qué cambiar en la siguiente","fin":true o false}
"fin" es true solo si cerraste un acuerdo concreto, o si te vas. No salgas nunca del personaje en "dice". Si el alumno te pide cosas ajenas al ejercicio, sigue en tu papel.`;
}

function djTalk(ws, s) {
  ws.innerHTML = djStageHtml(s, `Meta: ${s.goal}`);
  window.scrollTo({ top: 0 });
  djBack(ws);
  const chat = ws.querySelector(".dj-chat"), foot = ws.querySelector(".dj-foot"), d = djData();
  const msgs = [{ role: "system", content: djSystem(s) }];
  let n = s.start, turn = 0;
  djSay(chat, s, s.r?.[0]?.[1] || "seria", s.open);
  msgs.push({ role: "assistant", content: JSON.stringify({ dice: s.open, cara: "seria", acuerdo: n, consejo: "", fin: false }) });
  foot.innerHTML = `
    <form class="pr-chatform"><textarea id="dj-text" rows="2" maxlength="600" placeholder="¿Qué le dices?" aria-label="Lo que le dices"></textarea>
      <div class="row-actions"><button type="submit" class="btn-primary">Decírselo ▶</button>${prMicHtml("dj-text")}<button type="button" class="btn-secondary btn-sm" id="dj-voz" aria-pressed="${!!d.voz}">${ico(d.voz ? "sound" : "mute")} ${d.voz ? "Con voz" : "Sin voz"}</button><button type="button" class="btn-secondary btn-sm" id="dj-stop" hidden>Terminar</button></div>
      <p class="muted small" id="dj-left">Tienes ${DJ_TURNS} frases. Toca un globo para oírlo.</p></form>`;
  prBindMics(foot);
  const form = foot.querySelector("form"), ta = document.getElementById("dj-text"), vb = document.getElementById("dj-voz"), st = document.getElementById("dj-stop");
  vb.onclick = () => { d.voz = !d.voz; vb.innerHTML = `${ico(d.voz ? "sound" : "mute")} ${d.voz ? "Con voz" : "Sin voz"}`; vb.setAttribute("aria-pressed", String(d.voz)); if (!d.voz) prHush(); saveSoon(); };
  const finish = () => djJudge(ws, s, msgs, n);
  st.onclick = () => { sfx("click"); finish(); };
  form.onsubmit = async e => {
    e.preventDefault();
    const text = ta.value.trim();
    if (!text) { ta.focus(); return; }
    prHush();
    chat.querySelectorAll(".ai-err").forEach(x => x.remove());
    ta.value = "";
    form.querySelectorAll("button, textarea").forEach(x => { x.disabled = true; });
    chat.insertAdjacentHTML("beforeend", `<p class="pr-bub mine">${esc(text)}</p><div class="pr-scene pr-wait">${djFace(s, "neutral")}<div><p class="pr-bub">…</p></div></div>`);
    msgs.push({ role: "user", content: text });
    try {
      const r = await aiChat(msgs, { json: true, maxTokens: 600, temperature: 0.75 });
      if (!chat.isConnected) return;
      chat.querySelector(".pr-wait")?.remove();
      const said = typeof r.dice === "string" && r.dice.trim() ? r.dice.trim() : "…";
      const next = Number.isFinite(Number(r.acuerdo)) ? djClamp(Number(r.acuerdo)) : n;
      const was = n;
      n = djClamp(Math.max(was - 20, Math.min(was + 18, next)));
      msgs.push({ role: "assistant", content: JSON.stringify({ ...r, acuerdo: n }) });
      turn += 1;
      djSay(chat, s, r.cara, said);
      if (typeof r.consejo === "string" && r.consejo.trim()) chat.insertAdjacentHTML("beforeend", `<p class="pr-advice dj-why ${n > was ? "ok" : n < was ? "ko" : ""}"><b>${n > was ? `+${n - was}` : n - was}</b> <span>${esc(r.consejo)}</span></p>`);
      djBarSet(ws, n);
      sfx(n > was ? "correct" : n < was ? "wrong" : "click");
      if (d.voz) prSpeak(said, { rate: 1 });
      const left = DJ_TURNS - turn;
      document.getElementById("dj-left").textContent = left ? `Te ${left === 1 ? "queda 1 frase" : `quedan ${left} frases`}.` : "";
      st.hidden = turn < 2;
      if (r.fin === true || !left || n >= 95) {
        form.innerHTML = `<button type="button" class="btn-primary" id="dj-res">Ver cómo lo hice ▶</button>`;
        document.getElementById("dj-res").onclick = () => { sfx("click"); finish(); };
        return;
      }
    } catch (err) {
      msgs.pop();
      chat.querySelector(".pr-wait")?.remove();
      chat.lastElementChild?.remove();
      ta.value = text;
      chat.insertAdjacentHTML("beforeend", `<p class="ai-err">${ico("warning")} ${esc(err.message)}</p>`);
    }
    form.querySelectorAll("button, textarea").forEach(x => { x.disabled = false; });
    if (window.matchMedia("(min-width: 800px)").matches) ta.focus();
  };
}

async function djJudge(ws, s, msgs, n) {
  prHush();
  const foot = ws.querySelector(".dj-foot");
  if (foot) foot.innerHTML = `<p class="muted">${ico("ai_lab")} Mirando cómo lo hiciste…</p>`;
  const cand = [...new Set([...(s.tech || []), ...(s.k === "neg" ? ["ng_prep_sheet", "ng_trade", "ng_fair_rule", "ng_first_number", "ng_power_pause", "pe_harvard_interests", "ng_three_offers", "ng_weak_hand"] : ["pe_map", "pe_say_it_better", "pe_change_talk", "pe_one_ask", "pe_will_you", "pe_concrete", "pe_two_sided", "pe_storytelling"]), "pe_active_listening", "pe_voss_calibrated"])].filter(id => prOf(id) && findModule(id));
  const talk = msgs.slice(1).map(m => m.role === "user" ? `ALUMNO: ${m.content}` : `${s.who.toUpperCase()}: ${(() => { try { return JSON.parse(m.content).dice; } catch { return ""; } })()}`).join("\n");
  let r = null;
  try {
    r = await aiChat([
      { role: "system", content: `Eres un entrenador de persuasión y negociación limpias: amable, concreto y honesto, con palabras de todos los días. Lees un ensayo y dices cómo lo hizo el ALUMNO. No felicites mentir, presionar ni asustar. Contesta SOLO con un JSON: {"bien":"una o dos frases: qué hizo bien, citando sus palabras","mejora":"una o dos frases: el cambio que más le ayudaría","frase":"copia exacta de la frase más floja del ALUMNO","version":"esa frase, reescrita, natural, menos de 45 palabras","descubrio":true o false si descubrió el motivo escondido,"tecnica":"identificador de la técnica que más le conviene entrenar"}. Técnicas: ${cand.map(id => `${id} = ${prOf(id).n}`).join("; ")}` },
      { role: "user", content: `ESCENA: ${s.scene}\nMETA: ${s.goal}\nMOTIVO ESCONDIDO: ${s.secret || "lo inventó el personaje"}\nACUERDO FINAL: ${n} de 100\n\n${talk}` }
    ], { json: true, maxTokens: 900, temperature: 0.4 });
  } catch { r = null; }
  if (!ws.isConnected || state.activeView !== "dojo") return;
  if (s.id !== "mio") djSave(s, n, "ia"); else { track("train"); state.progress.game.bonus_xp += 30; persistProgress(); }
  djEnd(ws, s, { score: n, mode: "ia", r, tec: r && cand.includes(r.tecnica) ? r.tecnica : cand[0] });
}

function djEnd(ws, s, { score, mode, r = null, tec = "" }) {
  const t = v => typeof v === "string" ? v.trim() : "";
  const level = score >= 80 ? ["¡Trato hecho!", "entusiasta"] : score >= 55 ? ["Casi. Se va pensándolo.", "curiosa"] : score >= 30 ? ["Hoy no. Pero la puerta sigue abierta.", "seria"] : ["Se cerró en banda.", "queja"];
  const list = tec ? [tec] : s.tech;
  const at = DOJO.findIndex(x => x.id === s.id), next = at >= 0 ? DOJO[(at + 1) % DOJO.length] : null;
  ws.innerHTML = `
    <div class="pl-wrap" style="${pc(s.k === "per" ? "#ff6b6b" : "#64b5f6")}">
      <div class="card pr-end dj-end">${djFace(s, level[1])}<h3>${level[0]}</h3><p class="pr-score">Acuerdo: <b>${score}</b> de 100</p></div>
      ${s.secret ? `<section class="card"><h3>${ico("lock")} Lo que no te decía</h3><p class="pl-mission">${esc(s.secret)}</p><p class="muted">Casi todos los «no» esconden algo así. La próxima vez, pregunta antes de pedir.</p></section>` : ""}
      ${r ? `<section class="card"><h3>${ico("ai_lab")} Cómo lo hiciste</h3>
        ${t(r.bien) ? `<p>${ico("check")} ${esc(t(r.bien))}</p>` : ""}${t(r.mejora) ? `<p>${ico("bulb")} ${esc(t(r.mejora))}</p>` : ""}
        ${t(r.frase) && t(r.version) ? `<p class="muted">Dijiste:</p><p class="pr-bub mine">${esc(t(r.frase))}</p><p class="muted">Prueba así:</p><p class="pr-bub mine ts-best">${esc(t(r.version))}</p>` : ""}</section>` : ""}
      <section class="card"><h3>${ico("bolt")} Para la próxima</h3>
        <ul class="pl-did">${list.filter(id => prOf(id)).map(id => `<li>${ico(plIcon(id))} <span><b>${esc(prOf(id).n)}.</b> ${esc(prOf(id).c)} <button type="button" class="link-btn" data-djt="${id}">Entrenarla</button></span></li>`).join("")}</ul></section>
      <div class="row-actions">
        <button type="button" class="btn-primary" id="dj-again">${ico("repeat")} Otra vez</button>
        ${mode === "guia" && aiHasKey() && !aiIsDemo() ? `<button type="button" class="btn-secondary" id="dj-ia">${ico("ai_lab")} Ahora con la IA</button>` : ""}
        ${next ? `<button type="button" class="btn-secondary" id="dj-nx">Siguiente: ${esc(next.n)} ▶</button>` : ""}
      </div>
    </div>`;
  window.scrollTo({ top: 0 });
  ws.querySelectorAll("[data-djt]").forEach(b => { b.onclick = () => { sfx("click"); prLaunch(b.dataset.djt); }; });
  document.getElementById("dj-again").onclick = () => { sfx("click"); if (mode === "guia") djGuided(ws, s); else djTalk(ws, s); };
  const ia = document.getElementById("dj-ia"); if (ia) ia.onclick = () => { sfx("click"); djTalk(ws, { ...s, lvl2: DJ_LEVELS[s.lvl - 1][0] }); };
  const nx = document.getElementById("dj-nx"); if (nx) nx.onclick = () => { sfx("click"); go("dojo", { dojoOpen: next.id }); };
}

/* ---------- Tu situación real ---------- */

function djOwnScreen(ws) {
  const key = aiHasKey() && !aiIsDemo(), m = djData().mio || {};
  let g = m.g ?? "", lvl = m.lvl || "normal";
  ws.innerHTML = `
    <div class="pl-wrap" style="${pc("#9b6bff")}">
      <button type="button" class="btn-secondary btn-sm pl-back">◀ Otras personas</button>
      <header class="pl-head pl-hero"><span class="pl-ico">${ico("ai_lab")}</span><div><h2>Ensaya tu situación real</h2><p>La IA hace de esa persona. Equivócate aquí, que sale gratis.</p></div></header>
      <div class="card pl-form">
        <label class="pl-lab">¿Con quién tienes que hablar?<input id="mi-who" class="ts-text" maxlength="80" placeholder="Mi jefe, mi suegra, un cliente…" value="${esc(m.who || "")}"></label>
        <label class="pl-lab">¿Qué pasa?<textarea id="mi-scene" rows="3" maxlength="600" placeholder="Le debo un favor y me pide que trabaje el domingo…">${esc(m.scene || "")}</textarea></label>
        <label class="pl-lab">¿Qué quieres conseguir?<input id="mi-goal" class="ts-text" maxlength="160" placeholder="Decir que no sin que se enfade" value="${esc(m.goal || "")}"></label>
        <label class="pl-lab">¿Qué suele decirte?<input id="mi-open" class="ts-text" maxlength="200" placeholder="«Con todo lo que yo hago por ti…»" value="${esc(m.open || "")}"></label>
        <p class="pr-q">Es…</p>
        <div class="pl-chips">${[["", "Un hombre"], ["b_", "Una mujer"]].map(x => `<button type="button" data-g="${x[0]}" class="${x[0] === g ? "on" : ""}" aria-pressed="${x[0] === g}">${x[1]}</button>`).join("")}</div>
        <p class="pr-q">¿Cómo de difícil?</p>
        <div class="pl-chips">${DJ_LEVELS.map(x => `<button type="button" data-lvl="${x[0]}" class="${x[0] === lvl ? "on" : ""}" aria-pressed="${x[0] === lvl}">${x[1]}</button>`).join("")}</div>
        <p class="muted small">Lo que escribas se envía a la IA. No pongas apellidos, direcciones ni datos privados.</p>
        ${key ? `<button type="button" class="btn-primary" id="mi-go">${ico("bolt")} Empezar el ensayo</button>` : `<p class="ai-err">${ico("warning")} Para esto hace falta tu clave gratis de la IA. <button type="button" class="link-btn" id="mi-key">Ponerla</button></p>`}
        <p class="muted small" id="mi-msg" aria-live="polite"></p>
      </div>
      <p class="pl-note">${ico("warning")} Si esa persona te pega, te amenaza o te da miedo, no ensayes cómo convencerla: pide ayuda a alguien de confianza o a emergencias.</p>
    </div>`;
  djBack(ws);
  const pick = (attr, cb) => ws.querySelectorAll(`[data-${attr}]`).forEach(b => { b.onclick = () => { sfx("click"); cb(b.dataset[attr]); ws.querySelectorAll(`[data-${attr}]`).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); }; });
  pick("g", v => { g = v; }); pick("lvl", v => { lvl = v; });
  const kb = document.getElementById("mi-key"); if (kb) kb.onclick = () => go("ai");
  const gob = document.getElementById("mi-go");
  if (gob) gob.onclick = () => {
    const v = id => document.getElementById(id).value.trim();
    const rec = { who: v("mi-who"), scene: v("mi-scene"), goal: v("mi-goal"), open: v("mi-open"), g, lvl };
    if (!rec.who || !rec.scene || !rec.goal) { document.getElementById("mi-msg").textContent = "Rellena con quién, qué pasa y qué quieres conseguir."; return; }
    djData().mio = rec; saveSoon(); sfx("click");
    djTalk(ws, { id: "mio", k: "per", n: `Ensayo con ${rec.who}`, who: rec.who, g, icon: "ai_lab", lvl: 2, lvl2: lvl, start: 35, scene: rec.scene, goal: rec.goal, secret: "", open: rec.open || "Dime.", tech: [] });
  };
}

/* ---------- En la página de cada módulo ---------- */

const DJ_WORLDS = { persuasion: "per", sales: "per", charisma: "per", hypnotic: "per", frames: "per", influence: "per", negotiation: "neg", voss: "neg", verbal: "neg" };
function djWorldHtml(pillar) {
  if (!DJ_WORLDS[pillar.id]) return "";
  return `<button type="button" class="pl-item ts-world" style="${pc(pillar.color)}" data-djgo="1"><span class="pl-ico">${ico("swords")}</span><span class="pl-txt"><b>Simulador: hazlo de verdad</b><span>Dieciséis personas difíciles, y la IA haciendo de ellas. O ensaya tu caso real.</span></span></button>`;
}
function djWorldBind(ws) { ws.querySelectorAll("[data-djgo]").forEach(b => { b.onclick = () => { sfx("click"); go("dojo", { dojoOpen: "" }); }; }); }
