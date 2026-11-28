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
