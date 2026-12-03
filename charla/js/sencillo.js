// Dígalo sencillo (v71): armar frases mientras habla, sin trabarse. Contenido y revisión sin pantalla (se prueba
// con node); la pantalla está en sencilloscreen.js.
//
// Dos herramientas que usan los que hablan bien un idioma aprendido (estrategias de comunicación: simplificar y
// parafrasear, o «circunlocución»):
// · Frases cortas: lo que se piensa en español suele ser largo («aunque…», «si me hubieran…»). En vez de
//   traducirlo palabra por palabra, se parte en ideas sueltas de 3 a 8 palabras (quién + hace + qué) y se unen
//   con and, but, so, because, then. Así no hay que armar la frase entera antes de empezar a hablar.
// · Con otras palabras: si falta una palabra, no se queda callado: se describe («It's a thing you use to…»,
//   «It's the person who…»). La otra persona casi siempre le dice la palabra, y la conversación sigue.
// Regla de la app: primero responde usted; el ejemplo y la revisión de la IA salen solo DESPUÉS.

export const ROUND_SIZE = 5;
export const MAX_CHUNK = 10;   // más palabras que esto sin un punto ni un conector ya no es «frase corta»

export const MODES = [
  { id: 'cortas', icon: '✂', name: 'Una idea, frases cortas',
    sub: 'Una idea larga en español → varias frases cortas en inglés' },
  { id: 'rodeo', icon: '🔄', name: 'Dígalo con otras palabras',
    sub: 'No sabe la palabra → la describe y sigue hablando' },
];
export const modeById = id => MODES.find(m => m.id === id) || MODES[0];

// Su caja de herramientas (no son las respuestas: son las piezas para armarlas usted).
export const CUT_RULES = [
  'Una idea por frase: quién + hace + qué.',
  'Frases de 3 a 8 palabras.',
  'Únalas con palabras sencillas (abajo).',
  'Si una parte es difícil («aunque», «si me hubieran…»), dígala con algo más simple que diga casi lo mismo.',
];
export const CUT_LINKS = [['and', 'y'], ['but', 'pero'], ['so', 'así que'], ['because', 'porque'], ['then', 'después'], ['also', 'también']];
export const SAY_RULES = [
  'No diga la palabra en inglés (aunque la sepa): descríbala.',
  'Diga para qué sirve, cómo es o a qué se parece.',
  'Dos o tres frases cortas bastan.',
];
export const SAY_KIT = [
  ["It's a thing you use to…", 'Es una cosa que se usa para…'],
  ["It's a kind of…", 'Es un tipo de…'],
  ["It's like a…, but…", 'Es como un…, pero…'],
  ["It's the person who…", 'Es la persona que…'],
  ["It's a place where…", 'Es un lugar donde…'],
  ["It's when you…", 'Es cuando uno…'],
  ["It's the opposite of…", 'Es lo contrario de…'],
];

// ---------------- Frases cortas ----------------
// es = lo que uno piensa en español (largo, con «aunque», «hubiera»…); model = una forma sencilla, en frases cortas.
const I = (id, es, ...model) => ({ id, es, model: model.map(([en, tr]) => ({ en, es: tr })) });
export const IDEAS = [
  I('cambio', 'Aunque llevo varios años en la empresa, quiero cambiar de área porque siento que no estoy creciendo.',
    ["I've worked at my company for years.", 'Llevo años trabajando en mi empresa.'],
    ['But I want to change areas.', 'Pero quiero cambiar de área.'],
    ["I'm not growing there.", 'No estoy creciendo ahí.']),
  I('carro', 'Ayer no pude ir a la reunión porque se me varó el carro en la autopista y tuve que esperar la grúa casi dos horas.',
    ['Yesterday I missed the meeting.', 'Ayer me perdí la reunión.'],
    ['My car broke down on the highway.', 'Se me varó el carro en la autopista.'],
    ['I waited for the tow truck for almost two hours.', 'Esperé la grúa casi dos horas.']),
  I('barrio', 'Lo que más me gusta de mi barrio es que todo queda cerca, pero lo malo es que por las noches hay mucho ruido.',
    ['I like my neighborhood.', 'Me gusta mi barrio.'],
    ['Everything is close.', 'Todo queda cerca.'],
    ["But it's very noisy at night.", 'Pero hay mucho ruido por la noche.']),
  I('ingles', 'Estoy aprendiendo inglés porque quiero conseguir un mejor trabajo y, de paso, poder viajar sin depender de nadie.',
    ["I'm learning English.", 'Estoy aprendiendo inglés.'],
    ['I want a better job.', 'Quiero un mejor trabajo.'],
    ['I also want to travel on my own.', 'También quiero viajar solo.']),
  I('aviso', 'Si me hubieran avisado con tiempo que la reunión era hoy, habría preparado los números.',
    ['Nobody told me about the meeting.', 'Nadie me avisó de la reunión.'],
    ["So I didn't prepare the numbers.", 'Así que no preparé los números.'],
    ['Next time, please tell me earlier.', 'La próxima vez, avíseme antes, por favor.']),
  I('medico', 'El médico me dijo que tengo que dejar el azúcar y hacer ejercicio por lo menos tres veces a la semana.',
    ['I went to the doctor.', 'Fui al médico.'],
    ['He said I need to stop eating sugar.', 'Me dijo que tengo que dejar el azúcar.'],
    ['And I need to exercise three times a week.', 'Y tengo que hacer ejercicio tres veces a la semana.']),
  I('hermana', 'Mi hermana, que vive en España desde hace diez años, viene en diciembre a pasar las fiestas con nosotros.',
    ['My sister lives in Spain.', 'Mi hermana vive en España.'],
    ['She moved there ten years ago.', 'Se fue para allá hace diez años.'],
    ["She's coming in December for the holidays.", 'Viene en diciembre para las fiestas.']),
  I('picante', 'No es que no me guste la comida picante, es que me cae mal al estómago.',
    ['I like spicy food.', 'Me gusta la comida picante.'],
    ['But it hurts my stomach.', 'Pero me cae mal al estómago.'],
    ["So I don't eat it.", 'Así que no la como.']),
  I('vuelo', 'Quisiera saber si es posible cambiar la fecha del vuelo sin pagar la multa, porque tuve una emergencia familiar.',
    ['I had a family emergency.', 'Tuve una emergencia familiar.'],
    ['I need to change my flight.', 'Necesito cambiar mi vuelo.'],
    ['Can I do it without paying a fee?', '¿Puedo hacerlo sin pagar multa?']),
  I('finca', 'El fin de semana pasado fuimos a una finca con unos amigos, montamos a caballo y comimos sancocho.',
    ['Last weekend I went to a farm with some friends.', 'El fin de semana pasado fui a una finca con unos amigos.'],
    ['We rode horses.', 'Montamos a caballo.'],
    ['Then we ate a traditional soup.', 'Después comimos una sopa típica.']),
  I('casa', 'Me parece que trabajar desde la casa es cómodo, pero a veces uno se siente solo y termina trabajando más horas.',
    ['Working from home is comfortable.', 'Trabajar desde la casa es cómodo.'],
    ['But sometimes I feel alone.', 'Pero a veces me siento solo.'],
    ['And I work more hours.', 'Y trabajo más horas.']),
  I('pedido', 'Llevo como media hora esperando el pedido y todavía no me ha llegado, ¿me puede decir qué pasó?',
    ['I ordered food thirty minutes ago.', 'Pedí comida hace treinta minutos.'],
    ["It's not here yet.", 'Todavía no ha llegado.'],
    ['What happened?', '¿Qué pasó?']),
  I('compu', 'Lo que pasa es que el computador se pone lento cada vez que abro más de dos programas al mismo tiempo.',
    ['My computer has a problem.', 'Mi computador tiene un problema.'],
    ['I open two programs.', 'Abro dos programas.'],
    ['Then it gets very slow.', 'Y se pone muy lento.']),
  I('pueblo', 'Cuando era niño vivía en un pueblo pequeño donde todos se conocían y jugábamos en la calle hasta tarde.',
    ['I grew up in a small town.', 'Crecí en un pueblo pequeño.'],
    ['Everybody knew everybody.', 'Todos se conocían.'],
    ['We played in the street until late.', 'Jugábamos en la calle hasta tarde.']),
  I('informe', 'Mi jefe quiere que entreguemos el informe el viernes, pero todavía nos faltan los datos de ventas.',
    ['My boss wants the report on Friday.', 'Mi jefe quiere el informe el viernes.'],
    ["But we don't have the sales numbers yet.", 'Pero todavía no tenemos los datos de ventas.'],
    ['So we need more time.', 'Así que necesitamos más tiempo.']),
  I('fiesta', 'Me encantaría ir a la fiesta, pero ya había quedado con mi mamá de acompañarla al médico.',
    ["I'd love to go to the party.", 'Me encantaría ir a la fiesta.'],
    ["But I can't.", 'Pero no puedo.'],
    ["I'm taking my mom to the doctor.", 'Voy a llevar a mi mamá al médico.']),
  // v72: 24 más.
  I('arriendo', 'El arriendo subió otra vez este año y, la verdad, estoy pensando en mudarme a un apartamento más pequeño pero más cerca del trabajo.',
    ['The rent went up again this year.', 'El arriendo subió otra vez este año.'],
    ["So I'm thinking about moving.", 'Así que estoy pensando en mudarme.'],
    ['I want a smaller place closer to work.', 'Quiero un lugar más pequeño, más cerca del trabajo.']),
  I('cita', 'Necesito cancelar la cita del jueves porque me salió un viaje de trabajo, pero me gustaría pasarla para la otra semana si se puede.',
    ['I need to cancel my appointment on Thursday.', 'Necesito cancelar mi cita del jueves.'],
    ['I have a work trip.', 'Tengo un viaje de trabajo.'],
    ['Can we move it to next week?', '¿La podemos pasar para la otra semana?']),
  I('gimnasio', 'Desde que empecé a ir al gimnasio por las mañanas me siento con más energía, aunque al principio me costaba mucho madrugar.',
    ['I go to the gym in the morning now.', 'Ahora voy al gimnasio por la mañana.'],
    ['I have more energy.', 'Tengo más energía.'],
    ['At first it was hard to get up early.', 'Al principio me costaba madrugar.']),
  I('perro', 'A mi perro le da miedo la pólvora, así que en diciembre tenemos que quedarnos en la casa con él para que no se vuele.',
    ['My dog is afraid of fireworks.', 'A mi perro le da miedo la pólvora.'],
    ['So in December we stay home with him.', 'Así que en diciembre nos quedamos en la casa con él.'],
    ["We don't want him to run away.", 'No queremos que se vuele.']),
  I('banco', 'Fui al banco a abrir una cuenta, pero me pidieron un montón de papeles que no tenía y me tocó volver al otro día.',
    ['I went to the bank to open an account.', 'Fui al banco a abrir una cuenta.'],
    ['They asked for many papers.', 'Me pidieron muchos papeles.'],
    ["I didn't have them.", 'No los tenía.'],
    ['So I went back the next day.', 'Así que volví al otro día.']),
  I('virtual', 'En la reunión virtual se me fue el internet justo cuando me tocaba presentar, y cuando volví ya habían pasado al siguiente tema.',
    ['My internet went down in the online meeting.', 'Se me fue el internet en la reunión virtual.'],
    ['It was my turn to present.', 'Me tocaba presentar.'],
    ['When I came back, they were on the next topic.', 'Cuando volví, ya iban en el siguiente tema.']),
  I('cumple', 'El sábado es el cumpleaños de mi mamá y le queremos hacer una sorpresa, pero todavía no sabemos si hacerla en la casa o en un restaurante.',
    ["Saturday is my mom's birthday.", 'El sábado es el cumpleaños de mi mamá.'],
    ['We want to surprise her.', 'Le queremos dar una sorpresa.'],
    ["But we don't know where yet.", 'Pero todavía no sabemos dónde.'],
    ['At home or at a restaurant?', '¿En la casa o en un restaurante?']),
  I('zapatos', 'Compré unos zapatos por internet, pero me llegaron de una talla más pequeña y ahora no sé cómo hacer para cambiarlos.',
    ['I bought some shoes online.', 'Compré unos zapatos por internet.'],
    ['But they are too small.', 'Pero me quedaron pequeños.'],
    ["I don't know how to change them.", 'No sé cómo cambiarlos.']),
  I('nuevo', 'En mi trabajo nuevo la gente es muy amable, pero todavía me pierdo con tantos programas y procesos que no conocía.',
    ['People are very nice at my new job.', 'La gente es muy amable en mi trabajo nuevo.'],
    ['But I still get lost.', 'Pero todavía me pierdo.'],
    ['There are many new programs and processes.', 'Hay muchos programas y procesos nuevos.']),
  I('clima', 'Aquí en Bogotá el clima es muy raro, porque en la mañana hace sol, al mediodía llueve y por la noche hace un frío tremendo.',
    ['The weather in Bogotá is strange.', 'El clima en Bogotá es raro.'],
    ["In the morning it's sunny.", 'En la mañana hace sol.'],
    ['At noon it rains.', 'Al mediodía llueve.'],
    ["And at night it's very cold.", 'Y por la noche hace mucho frío.']),
  I('serie', 'Anoche me quedé hasta las tres de la mañana viendo una serie y hoy estoy que me duermo en el trabajo.',
    ['Last night I watched a series.', 'Anoche vi una serie.'],
    ['I went to bed at three in the morning.', 'Me acosté a las tres de la mañana.'],
    ["Now I'm very sleepy at work.", 'Ahora tengo mucho sueño en el trabajo.']),
  I('nevera', 'Este mes no me alcanzó la plata porque se me dañó la nevera y tuve que comprar una nueva de un día para otro.',
    ["This month I didn't have enough money.", 'Este mes no me alcanzó la plata.'],
    ['My fridge broke.', 'Se me dañó la nevera.'],
    ['I had to buy a new one fast.', 'Tuve que comprar una nueva de una.']),
  I('vacaciones', 'Lo que más quiero en estas vacaciones es desconectarme del trabajo, dormir hasta tarde y pasar tiempo con mis hijos.',
    ['On this vacation I want to rest.', 'En estas vacaciones quiero descansar.'],
    ["I don't want to think about work.", 'No quiero pensar en el trabajo.'],
    ['I want to sleep late and be with my kids.', 'Quiero dormir hasta tarde y estar con mis hijos.']),
  I('vecino', 'El vecino de arriba pone música a todo volumen hasta la madrugada y ya le he dicho varias veces, pero no hace caso.',
    ['My upstairs neighbor plays loud music.', 'El vecino de arriba pone música a todo volumen.'],
    ['He plays it until very late.', 'La pone hasta muy tarde.'],
    ["I told him many times, but he doesn't listen.", 'Le he dicho muchas veces, pero no hace caso.']),
  I('nervios', 'En la entrevista me preguntaron por qué quería cambiar de trabajo y me puse tan nervioso que no supe qué decir.',
    ['In the interview they asked me a question.', 'En la entrevista me hicieron una pregunta.'],
    ['Why did I want a new job?', '¿Por qué quería un trabajo nuevo?'],
    ['I got very nervous.', 'Me puse muy nervioso.'],
    ["So I didn't know what to say.", 'Así que no supe qué decir.']),
  I('plato', 'Quisiera pedir el plato del día, pero sin cebolla porque soy alérgico, y si se puede, con jugo en vez de gaseosa.',
    ["I'd like the dish of the day.", 'Quisiera el plato del día.'],
    ["No onion, please. I'm allergic.", 'Sin cebolla, por favor. Soy alérgico.'],
    ['Can I have juice instead of soda?', '¿Me puede dar jugo en vez de gaseosa?']),
  I('taxi', 'El taxista no quería poner el taxímetro y me quería cobrar el doble porque, según él, era hora pico y había mucho tráfico.',
    ["The taxi driver didn't want to use the meter.", 'El taxista no quería poner el taxímetro.'],
    ['He wanted to charge me double.', 'Me quería cobrar el doble.'],
    ['He said there was a lot of traffic.', 'Dijo que había mucho tráfico.']),
  I('maestria', 'Me gustaría estudiar una maestría en el exterior, pero primero tengo que mejorar mi inglés y ahorrar suficiente plata.',
    ["I want to study a master's abroad.", 'Quiero estudiar una maestría en el exterior.'],
    ['But first I need better English.', 'Pero primero necesito mejorar mi inglés.'],
    ['And I need to save money.', 'Y tengo que ahorrar plata.']),
  I('tareas', 'Mi hijo no quiere hacer las tareas porque dice que son aburridas, y yo ya no sé qué hacer para motivarlo.',
    ["My son doesn't want to do his homework.", 'Mi hijo no quiere hacer las tareas.'],
    ['He says it is boring.', 'Dice que son aburridas.'],
    ["I don't know how to help him.", 'No sé cómo ayudarlo.']),
  I('celular', 'Se me cayó el celular al agua y, aunque lo metí en arroz toda la noche, no volvió a prender.',
    ['My phone fell in the water.', 'Se me cayó el celular al agua.'],
    ['I put it in rice all night.', 'Lo metí en arroz toda la noche.'],
    ["But it didn't turn on again.", 'Pero no volvió a prender.']),
  I('final', 'Mi equipo perdió la final por un penalti en el último minuto y todavía no lo puedo creer.',
    ['My team lost the final.', 'Mi equipo perdió la final.'],
    ['It was a penalty in the last minute.', 'Fue un penalti en el último minuto.'],
    ["I still can't believe it.", 'Todavía no lo puedo creer.']),
  I('domingos', 'Los domingos me gusta cocinar algo especial para mi familia, aunque siempre termino dejando la cocina hecha un desastre.',
    ['On Sundays I cook for my family.', 'Los domingos cocino para mi familia.'],
    ['I like to make something special.', 'Me gusta hacer algo especial.'],
    ['But the kitchen is always a mess.', 'Pero la cocina siempre queda hecha un desastre.']),
  I('sabado', 'Mi jefe me preguntó si podía trabajar el sábado, pero ya tenía planes con mi familia y no supe cómo decirle que no.',
    ['My boss asked me to work on Saturday.', 'Mi jefe me pidió trabajar el sábado.'],
    ['But I had plans with my family.', 'Pero tenía planes con mi familia.'],
    ["I didn't know how to say no.", 'No supe cómo decirle que no.']),
  I('vista', 'Reservé una habitación con vista al mar, pero me dieron una que da al parqueadero y además huele a humedad.',
    ['I booked a room with an ocean view.', 'Reservé una habitación con vista al mar.'],
    ['But my room faces the parking lot.', 'Pero mi habitación da al parqueadero.'],
    ['And it smells damp.', 'Y huele a humedad.']),
];

// ---------------- Con otras palabras ----------------
// es = la palabra que le falta; avoid = cómo se dice en inglés (no la puede decir: tiene que describirla);
// model = una descripción sencilla (sale después de que usted responde).
const W = (id, es, avoid, ...model) => ({ id, es, word: avoid[0], avoid, model: model.map(([en, tr]) => ({ en, es: tr })) });
export const WORDS = [
  W('destornillador', 'un destornillador', ['screwdriver'],
    ["It's a tool.", 'Es una herramienta.'], ['You use it to put in screws or take them out.', 'Se usa para poner o quitar tornillos.']),
  W('sarten', 'una sartén', ['frying pan', 'pan', 'skillet'],
    ["It's a thing in the kitchen.", 'Es una cosa de la cocina.'], ['You use it to fry eggs. It is flat and round.', 'Se usa para freír huevos. Es plana y redonda.']),
  W('grapadora', 'una grapadora', ['stapler'],
    ["It's a small thing in the office.", 'Es una cosa pequeña de la oficina.'], ['You use it to join papers together.', 'Se usa para unir papeles.']),
  W('fontanero', 'un plomero', ['plumber'],
    ["It's the person who fixes the pipes in your house.", 'Es la persona que arregla los tubos de la casa.'], ['You call him when there is water on the floor.', 'Uno lo llama cuando hay agua en el piso.']),
  W('cargador', 'un cargador', ['charger'],
    ["It's the thing you use to put energy in your phone.", 'Es la cosa que se usa para darle energía al teléfono.'], ['You connect it to the wall.', 'Se conecta a la pared.']),
  W('recibo', 'un recibo', ['receipt'],
    ["It's a small paper.", 'Es un papelito.'], ['The store gives it to you after you pay. It shows what you bought.', 'La tienda se lo da después de pagar. Dice lo que compró.']),
  W('ferreteria', 'una ferretería', ['hardware store', 'hardware'],
    ["It's a store where you buy tools, nails and paint.", 'Es una tienda donde se compran herramientas, puntillas y pintura.']),
  W('tendedero', 'un tendedero', ['clothesline'],
    ["It's a long string, usually outside.", 'Es una cuerda larga, casi siempre afuera.'], ['You put wet clothes on it to dry.', 'Ahí se pone la ropa mojada para que se seque.']),
  W('trapeador', 'un trapeador', ['mop'],
    ["It's a thing with a long stick.", 'Es una cosa con un palo largo.'], ['You use it to clean the floor with water.', 'Se usa para limpiar el piso con agua.']),
  W('cerradura', 'una cerradura', ['lock'],
    ["It's the part of the door where you put the key.", 'Es la parte de la puerta donde se mete la llave.']),
  W('cajero', 'un cajero automático', ['atm', 'cash machine'],
    ["It's a machine on the street.", 'Es una máquina en la calle.'], ['You use your card to take out money.', 'Se usa la tarjeta para sacar plata.']),
  W('enfermera', 'una enfermera', ['nurse'],
    ["It's the person who helps the doctor.", 'Es la persona que le ayuda al médico.'], ['She takes care of sick people in the hospital.', 'Cuida a los enfermos en el hospital.']),
  W('peaje', 'un peaje', ['toll'],
    ["It's a place on the highway.", 'Es un lugar en la autopista.'], ['You stop there and pay money to continue.', 'Uno para ahí y paga para seguir.']),
  W('regañar', 'regañar', ['scold'],
    ["It's when someone is angry with you.", 'Es cuando alguien está bravo con usted.'], ['They tell you that you did something wrong, like a mother with a child.', 'Le dice que hizo algo mal, como una mamá a un niño.']),
  W('cuñado', 'mi cuñado', ['brother-in-law', 'brother in law'],
    ["It's the brother of my wife.", 'Es el hermano de mi esposa.'], ['Or the husband of my sister.', 'O el esposo de mi hermana.']),
  W('almohada', 'una almohada', ['pillow'],
    ["It's a soft thing on the bed.", 'Es una cosa blandita de la cama.'], ['You put your head on it to sleep.', 'Uno pone la cabeza ahí para dormir.']),
  W('bombillo', 'un bombillo', ['light bulb', 'bulb'],
    ["It's the thing that gives light in a lamp.", 'Es la cosa que da luz en una lámpara.'], ["It's made of glass.", 'Es de vidrio.']),
  W('ahorrar', 'ahorrar', ['save'],
    ["It's when you don't spend your money.", 'Es cuando uno no se gasta la plata.'], ['You keep it for later.', 'La guarda para después.']),
  W('trancon', 'un trancón', ['traffic jam', 'jam'],
    ["It's when there are too many cars on the street.", 'Es cuando hay demasiados carros en la calle.'], ['Nobody can move.', 'Nadie se puede mover.']),
  W('tobillo', 'el tobillo', ['ankle'],
    ["It's the part of the body between the leg and the foot.", 'Es la parte del cuerpo entre la pierna y el pie.']),
  W('delantal', 'un delantal', ['apron'],
    ["It's a kind of clothing for the kitchen.", 'Es un tipo de ropa para la cocina.'], ['You wear it so your clothes stay clean.', 'Se lo pone para no ensuciarse la ropa.']),
  W('guayabo', 'el guayabo (la resaca)', ['hangover'],
    ["It's how you feel the morning after you drink too much.", 'Es como uno se siente la mañana después de tomar mucho.'], ['Your head hurts.', 'Le duele la cabeza.']),
  W('madrugar', 'madrugar', ['get up early'],
    ["It's when you wake up very early, before the sun comes up.", 'Es cuando uno se despierta muy temprano, antes de que salga el sol.']),
  W('sobrino', 'mi sobrino', ['nephew'],
    ["It's the son of my brother or my sister.", 'Es el hijo de mi hermano o de mi hermana.']),
  // v72: 36 más (cosas, personas, lugares, acciones, cómo es alguien, el cuerpo y la plata).
  W('paraguas', 'una sombrilla (paraguas)', ['umbrella'],
    ["It's a thing you use when it rains.", 'Es una cosa que se usa cuando llueve.'], ['You open it over your head.', 'La abre encima de la cabeza.']),
  W('billetera', 'una billetera', ['wallet'],
    ["It's a small thing you keep in your pocket.", 'Es una cosa pequeña que se lleva en el bolsillo.'], ['You put your money and cards in it.', 'Ahí guarda la plata y las tarjetas.']),
  W('escoba', 'una escoba', ['broom'],
    ["It's a thing with a long stick.", 'Es una cosa con un palo largo.'], ['You use it to clean the floor without water.', 'Se usa para limpiar el piso sin agua.']),
  W('tijeras', 'unas tijeras', ['scissors'],
    ["It's a tool you use to cut paper.", 'Es una herramienta que se usa para cortar papel.']),
  W('cobija', 'una cobija', ['blanket'],
    ["It's a big soft thing on the bed.", 'Es una cosa grande y blandita de la cama.'], ['You use it to stay warm at night.', 'Se usa para no tener frío en la noche.']),
  W('nevera', 'la nevera', ['fridge', 'refrigerator'],
    ["It's a big machine in the kitchen.", 'Es una máquina grande de la cocina.'], ['It keeps the food cold.', 'Mantiene la comida fría.']),
  W('licuadora', 'una licuadora', ['blender'],
    ["It's a machine in the kitchen.", 'Es una máquina de la cocina.'], ['You use it to make juice with fruit.', 'Se usa para hacer jugo con fruta.']),
  W('cepillo', 'un cepillo de dientes', ['toothbrush'],
    ["It's a small thing you use to clean your teeth.", 'Es una cosa pequeña que se usa para lavarse los dientes.']),
  W('mesero', 'un mesero', ['waiter', 'waitress'],
    ["It's the person who brings the food in a restaurant.", 'Es la persona que trae la comida en un restaurante.']),
  W('cartero', 'un cartero', ['mail carrier', 'mailman', 'postman'],
    ["It's the person who brings letters to your house.", 'Es la persona que le lleva las cartas a la casa.']),
  W('electricista', 'un electricista', ['electrician'],
    ["It's the person who fixes the lights and the cables in your house.", 'Es la persona que arregla las luces y los cables de la casa.']),
  W('cajera', 'una cajera', ['cashier'],
    ["It's the person in a store who takes your money.", 'Es la persona de la tienda que le recibe la plata.']),
  W('albanil', 'un albañil', ['bricklayer', 'construction worker'],
    ["It's the person who builds houses and walls.", 'Es la persona que construye casas y paredes.']),
  W('farmacia', 'una droguería', ['pharmacy', 'drugstore'],
    ["It's a store where you buy medicine.", 'Es una tienda donde se compran remedios.']),
  W('parqueadero', 'un parqueadero', ['parking lot', 'parking'],
    ["It's a place where you leave your car.", 'Es un lugar donde se deja el carro.']),
  W('panaderia', 'una panadería', ['bakery'],
    ["It's a store where they make and sell bread.", 'Es una tienda donde hacen y venden pan.']),
  W('peluqueria', 'una peluquería', ['hair salon', 'barbershop', 'salon'],
    ["It's a place where you go to cut your hair.", 'Es un lugar donde uno va a cortarse el pelo.']),
  W('gasolinera', 'una bomba de gasolina', ['gas station'],
    ["It's a place where you put fuel in your car.", 'Es un lugar donde se le echa combustible al carro.']),
  W('estornudar', 'estornudar', ['sneeze'],
    ["It's when air comes out of your nose very fast.", 'Es cuando el aire sale por la nariz muy rápido.'], ['It happens when you have a cold.', 'Pasa cuando uno tiene gripa.']),
  W('bostezar', 'bostezar', ['yawn'],
    ["It's when you open your mouth big because you are tired.", 'Es cuando uno abre mucho la boca porque está cansado.']),
  W('prestado', 'pedir prestado', ['borrow'],
    ["It's when you take something from a friend.", 'Es cuando uno le recibe algo a un amigo.'], ['Later you give it back.', 'Después se lo devuelve.']),
  W('arreglar', 'arreglar', ['fix', 'repair'],
    ["It's when something is broken and you make it work again.", 'Es cuando algo está dañado y uno lo hace funcionar otra vez.']),
  W('echar', 'echar a alguien del trabajo', ['fire', 'fired', 'lay off'],
    ["It's when your boss says you can't work there anymore.", 'Es cuando el jefe le dice que ya no puede trabajar ahí.']),
  W('trasnochar', 'trasnochar', ['stay up late'],
    ["It's when you don't sleep at night.", 'Es cuando uno no duerme en la noche.'], ['You go to bed very late.', 'Se acuesta muy tarde.']),
  W('mareado', 'mareado', ['dizzy'],
    ["It's when you feel that everything is moving around you.", 'Es cuando uno siente que todo se mueve alrededor.'], ['It can happen on a boat.', 'Puede pasar en un barco.']),
  W('tacaño', 'tacaño', ['stingy', 'cheap'],
    ["It's a person who doesn't like to spend money.", 'Es una persona a la que no le gusta gastar plata.'], ['He never pays for anything.', 'Nunca paga nada.']),
  W('terco', 'terco', ['stubborn'],
    ["It's a person who never changes his opinion.", 'Es una persona que nunca cambia de opinión.'], ['He never listens to others.', 'Nunca escucha a los demás.']),
  W('puntual', 'puntual', ['punctual', 'on time'],
    ["It's a person who always arrives at the right time.", 'Es una persona que siempre llega a la hora.']),
  W('chismoso', 'chismoso', ['gossip', 'nosy'],
    ["It's a person who likes to talk about other people's lives.", 'Es una persona a la que le gusta hablar de la vida de los demás.']),
  W('suegra', 'mi suegra', ['mother-in-law', 'mother in law'],
    ["It's the mother of my wife or my husband.", 'Es la mamá de mi esposa o de mi esposo.']),
  W('rodilla', 'la rodilla', ['knee'],
    ["It's the part in the middle of your leg.", 'Es la parte de la mitad de la pierna.'], ['It bends when you sit down.', 'Se dobla cuando uno se sienta.']),
  W('muñeca', 'la muñeca (de la mano)', ['wrist'],
    ["It's the part of the body between the hand and the arm.", 'Es la parte del cuerpo entre la mano y el brazo.']),
  W('codo', 'el codo', ['elbow'],
    ["It's the part in the middle of your arm.", 'Es la parte de la mitad del brazo.'], ['It bends when you eat.', 'Se dobla cuando uno come.']),
  W('factura', 'el recibo de la luz', ['electricity bill', 'bill'],
    ["It's a paper you get every month.", 'Es un papel que le llega cada mes.'], ['It says how much you pay for electricity.', 'Dice cuánto paga de luz.']),
  W('propina', 'la propina', ['tip'],
    ["It's extra money you give to the waiter.", 'Es plata de más que se le da al mesero.'], ['You give it when the service is good.', 'Se da cuando el servicio es bueno.']),
  W('descuento', 'un descuento', ['discount', 'sale'],
    ["It's when a store makes the price lower.", 'Es cuando una tienda baja el precio.'], ['You pay less than usual.', 'Uno paga menos que de costumbre.']),
];

// Las de una ronda, al azar y sin repetir.
export function pickRound(list, n = ROUND_SIZE, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}

// ---------------- Revisión sin IA ----------------
const LINK_RE = /\b(and|but|so|because|then|also|after that|or)\b/i;
const words = text => String(text).toLowerCase().replace(/[^a-z'\s-]/g, ' ').split(/\s+/).filter(Boolean);

// Frases cortas: la voz no trae puntos, así que se parte por los puntos Y por los conectores.
// chunks = pedazos de idea; longest = palabras del pedazo más largo; links = conectores que usó.
export function cutCheck(text = '') {
  const parts = String(text).split(/[.!?;\n]+|,\s*(?=(?:and|but|so|because|then|also)\b)|\s+(?=(?:and|but|so|because|then)\b)/i)
    .map(p => words(p)).filter(p => p.length);
  const links = [...new Set(words(text).filter(w => LINK_RE.test(w)))];
  const longest = parts.reduce((m, p) => Math.max(m, p.length), 0);
  const total = parts.reduce((n, p) => n + p.length, 0);
  return { chunks: parts.length, longest, links, total, ok: parts.length >= 2 && longest <= MAX_CHUNK && total >= 6 };
}

// Con otras palabras: ¿la describió (con una frase de la caja u otra descripción) sin decir la palabra?
const FRAME_RE = /^ (it'?s|it is|he'?s|he is|she'?s|she is|they'?re|you)\b|\b(thing|kind of|type of|like a|like an|like the|person who|someone who|people who|place where|when you|when someone|opposite|you use it|use it to|it'?s for|for (?:\w+ing)|part of|made of)\b/i;
export function sayCheck(text = '', item) {
  const low = ` ${words(text).join(' ')} `;
  const saidWord = (item?.avoid || []).some(a => low.includes(` ${a.toLowerCase()} `));
  const usedFrame = FRAME_RE.test(low);
  const count = words(text).length;
  return { saidWord, usedFrame, count, ok: !saidWord && usedFrame && count >= 5 };
}

// La ficha (qué es, por qué funciona, cómo se hace). tecnicas.js la suma a TECHNIQUES.
export const SIMPLE_TECHNIQUE = { id: 'sencillo', group: 'armar', icon: '✂', name: 'Dígalo sencillo',
  what: 'Para hablar sin trabarse: lo que piensa largo en español lo dice en frases cortas en inglés, y si le falta una palabra, la describe con otras («It\'s a thing you use to…») y sigue.',
  why: 'Lo que más traba al hablar es querer traducir la frase larga del español, con todos sus «aunque» y «si hubiera». Quien habla bien otro idioma hace lo contrario: parte la idea en frases de 3 a 8 palabras y las une con and, but, so, because. Y cuando no sabe una palabra, no se calla: la describe, y casi siempre la otra persona se la dice. Así se arma la frase mientras se habla, sin tener que pensarla entera antes.',
  how: ['Elija: frases cortas o decirlo con otras palabras.', 'Lea lo que quiere decir y dígalo en inglés, con sus piezas a la vista.', 'Después de responder, vea qué le salió bien y una forma sencilla de decirlo.', 'Dígalo otra vez, más sencillo, y siga con la próxima. Al final, la IA revisa toda la ronda.'] };
