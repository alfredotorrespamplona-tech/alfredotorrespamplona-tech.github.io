// Aviso de cada sección (v72), de cada técnica (v73) y de las conjunciones (v74). La primera vez que abre una sección sale un aviso (se cierra con ✕) que dice en
// pocas palabras de qué trata y para qué niveles es, con el botón «📋 Paso a paso» que explica cómo se usa.
// Después, el botón «?» del título vuelve a abrirlo. Lo visto se guarda en s.help.seen; en Ajustes se reinicia.
import * as store from './store.js';
import { h, sheet, closeSheet, setText } from './ui.js';
import { TECHNIQUES } from './tecnicas.js';

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// title = el título de la pantalla (.topbar h2). La portada y el mapa no tienen título: se reconocen por su clase.
const S = (key, title, icon, about, [from, to], note, steps, cls = '') => ({ key, title, icon, about, from, to, note, steps, cls });
export const SECTION_HELP = [
  S('cover', 'Portada', '🏠',
    'Su punto de partida cada día: la meta de minutos, la racha, el plan de hoy y el siguiente paso de su ruta. Desde aquí se abre todo.',
    ['A1', 'C2'], 'Para todos los niveles.',
    ['Mire el anillo de arriba: cuántos minutos lleva de su meta de hoy.',
      'Toque «Empezar a hablar» para una charla, o «Siguiente» en Mi ruta para el paso que toca.',
      'Haga el «Plan de hoy»: cada tarea se marca sola cuando la termina.',
      'Más abajo están las demás secciones, ordenadas por grupos.',
      'Para estudiar con descansos, toque ⏱ (Pomodoro): el relojito sigue arriba en cada sección.',
      'Vuelva cada día: la racha 🔥 cuenta los días seguidos.'], 'dashboard'),
  S('ruta', 'Mi ruta', '🧭',
    'El camino de su nivel, paso a paso: un tema de gramática, frases y palabras, otro tema, una técnica y una charla para usar lo aprendido. Al final, el examen del nivel.',
    ['A1', 'C2'], 'Empiece por su nivel (lo pone en Ajustes o lo mide con «Su nivel del mes»). Nada tiene candado.',
    ['Mire su nivel arriba y el paso que sigue, resaltado.',
      'Toque el paso: se abre lo que toca hacer.',
      'Termínelo y vuelva: queda marcado con la fecha.',
      'Siga en orden; si quiere, puede saltar a cualquier paso.',
      'Al final haga el examen del nivel: con 80 % le propone pasar al siguiente.']),
  S('map', 'Hablar (mapa)', '🗺️',
    'Charlas de voz con Amy en 19 lugares de una ciudad (cafetería, aeropuerto, hotel, entrevista…). Cada lugar tiene su situación y sus misiones.',
    ['A1', 'C2'], 'Para todos: Amy le habla según el nivel que tenga en Ajustes (más despacio y con palabras fáciles en A1 y A2).',
    ['Toque un lugar del mapa (o cambie a ☰ Lista).',
      'Lea la misión y empiece la charla.',
      'Toque 🎤 y responda en voz alta; también puede escribir.',
      'Si se traba, 💡 le ayuda a empezar. Las ideas completas salen solo después de que usted responde.',
      'Al salir vea su resumen: correcciones, palabras nuevas y puntos.'], 'home'),
  S('listen', 'Escuchar', '🎧',
    '16 historias y diálogos para entrenar el oído: primero sin texto, después 3 preguntas y al final el texto, con cada palabra para tocar.',
    ['A2', 'B2'], 'Hay historias de A2, B1, B1 alto y B2: empiece por las de su nivel.',
    ['Elija una historia de su nivel.',
      'Escúchela sin texto (puede bajar la velocidad).',
      'Responda las 3 preguntas.',
      'Lea el texto: toque las palabras que no conoce. Cada frase tiene 🔊, 🐢 y español.',
      'Guarde con ⭐ las frases útiles: se van a su repaso.']),
  S('mock', 'Simulacro de entrevista', '💼',
    'Una entrevista de trabajo completa en inglés con Laura: 9 preguntas (10 a 15 minutos) y una nota de 0 a 100 en fluidez, gramática, vocabulario y orden.',
    ['B1', 'C2'], 'Mejor desde B1. En A2 practique antes «Responder en el momento» (Técnicas). Con su clave de IA la nota es más completa.',
    ['Busque un lugar tranquilo y empiece.',
      'Responda cada pregunta en voz alta y completa; Laura puede repreguntar.',
      'Si se equivoca, corríjase y siga: no pare.',
      'Al final vea su nota, lo que hizo bien y lo que más le falta.',
      'Repítalo cada semana y compare las notas.']),
  S('ofertas', 'Su oferta de trabajo', '📄',
    'Pegue el aviso de un trabajo al que se va a presentar y la IA arma las 10 preguntas más probables de esa entrevista, con cómo empezar cada respuesta, las palabras del puesto y preguntas para hacerles a ellos.',
    ['B1', 'C2'], 'Desde B1. Necesita su clave de IA (Ajustes).',
    ['Copie el aviso completo del trabajo y péguelo.',
      'Ponga la fecha de la entrevista y toque para prepararla.',
      'Revise las preguntas: cada una trae cómo empezar y su estructura.',
      'Practíquelas: primero responde usted y después ve el ejemplo.',
      'Lleve las palabras del puesto a su repaso.']),
  S('tecnicas', 'Técnicas avanzadas', '🚀',
    '20 técnicas para aprender más rápido (dictado, sombra, un minuto sin parar, Dígalo sencillo…), en grupos. Cada una dice qué es, por qué funciona y cómo se hace.',
    ['A1', 'C2'], 'Hay para todos los niveles; Mi ruta le va dando la que mejor va con el suyo.',
    ['Elija un grupo según lo que quiere mejorar: entender, hablar con fluidez, armar frases…',
      'Abra una técnica y lea «Qué es» y «Cómo se hace».',
      'Toque el botón para empezar y responda siempre usted primero.',
      'Arriba está «Las 5 de hoy»: las mismas 5 frases oídas, repetidas y dichas de memoria.',
      'Pruebe una técnica nueva cada semana.']),
  S('grabarse', 'Grabarse y compararse', '🎙',
    'Se graba hablando de un tema (o leyendo un texto) y se escucha, para notar lo que no oye mientras habla: los finales de las palabras, las pausas y las muletillas.',
    ['A1', 'C2'], 'En A1, grábese leyendo un texto en voz alta; desde A2, hablando de un tema. Sirve más con el tiempo: oiga su primera grabación del mismo tema.',
    ['Elija un tema o un texto para leer.',
      'Toque grabar y hable hasta 2 minutos y medio (se detiene sola tras 6 segundos de silencio).',
      'Óigase y marque lo que notó.',
      'Anote sus errores directo en «Mis errores».',
      'Más adelante grábese otra vez con el mismo tema y compare.']),
  S('diario', 'Diario en inglés', '✍',
    'Escribe unos 15 minutos sobre su día o lo que piensa, y la IA le corrige todo con su porqué. Escribir sin apuro le ayuda a hablar mejor.',
    ['A2', 'C2'], 'Desde A2: con frases simples basta. La corrección necesita su clave de IA; sin ella se guarda para releerlo.',
    ['Si no sabe qué escribir, use una frase para arrancar.',
      'Escriba sin parar a corregirse.',
      'Reléalo y corrija usted mismo lo que vea.',
      'Toque revisar y lea cada corrección con su porqué.',
      'Guarde las frases buenas en el repaso; sus errores quedan en «Mis errores».']),
  S('pronunciacion', 'Pronunciación', '🗣',
    'Lea en voz alta y vea cada palabra en verde, ámbar o rojo, con el sonido que falló («th», «v», «sh»…). Además: pares mínimos, una prueba semanal con su porcentaje, acento, entonación, escucharse, diccionario y situaciones reales.',
    ['A1', 'C2'], 'Para todos: estos sonidos le cuestan a cualquier hispanohablante, también en los niveles altos. Con Whisper (clave de Groq) la nota es más fiel y puede oírse.',
    ['Haga primero la «Prueba de pronunciación»: le da su porcentaje y los sonidos flojos.',
      'Cada día haga el «Plan de hoy»: va al sonido que más le falla.',
      'En «Leer y puntuar», toque 🎤, lea y mire los colores; toque una palabra roja para oírla.',
      'Use «Escucharse» para oír su voz y enseguida la nativa.',
      'Repita la prueba una vez por semana y mire cómo suben las barras.']),
  S('mil', 'Mil palabras', '📇',
    'Las 1000 palabras más usadas del inglés en tarjetas como las de Anki, cada una con su imagen, su frase y su audio. Adentro también están las 60 conjunciones.',
    ['A1', 'B1'], 'Las 300 primeras son de A1, hasta la 600 de A2 y hasta la 1000 de B1. Si ya va más arriba, le sirven de repaso rápido.',
    ['Toque «Estudiar»: salen las nuevas de hoy y las que toca repasar.',
      'Mire la palabra e intente recordar qué significa.',
      'Toque «Mostrar respuesta» y oiga la frase.',
      'Califíquese con honestidad: Otra vez, Difícil, Bien o Fácil.',
      'Vuelva cada día: cada palabra regresa justo antes de que se le olvide.']),
  S('review', 'Repaso', '🧠',
    'Las palabras y frases que guardó (de las charlas, de Escuchar, de las técnicas) vuelven cuando toca, cada vez más espaciadas, para que no se le olviden.',
    ['A1', 'C2'], 'Para todos los niveles.',
    ['Mire cuántas tarjetas tocan hoy.',
      'Lea la tarjeta y responda usted primero, en voz alta.',
      'Vea la respuesta y diga si acertó.',
      'Si acierta, vuelve más tarde; si falla, vuelve mañana.',
      'Unos minutos cada día valen más que una hora a la semana.']),
  S('essentials', 'Frases esenciales', '📚',
    '210 frases muy usadas del inglés en 21 paquetes (saludar, pedir, no entender, opinar, debatir…), para decirlas sin pensar.',
    ['A1', 'C2'], 'Los paquetes van de A1 a C2: empiece por los de su nivel.',
    ['Elija un paquete de su nivel.',
      'Oiga cada frase y repítala en voz alta.',
      'Practíquelas: usted las dice primero y después compara.',
      'Lleve al repaso las que quiere recordar.',
      'Úselas en su próxima charla.']),
  S('vocab', 'Vocabulario', '📖',
    'Todas las palabras y frases que ha guardado, con su traducción y qué tan bien las conoce. Aquí las ordena, las filtra y las archiva.',
    ['A1', 'C2'], 'Para todos los niveles.',
    ['Busque, ordene o filtre por familiaridad o por tipo de palabra.',
      'Toque una palabra para ver su detalle y oírla.',
      'Archive las que ya domina: dejan de salir en el repaso.',
      'Mire las «Palabras sugeridas» y guárdelas con un toque.']),
  S('grammar', 'Gramática', '🧱',
    'Gramática sin reglas con nombre, con el método de Pablo Bolen: reconoce la forma del verbo en español y la cambia por su pieza en inglés, como un rompecabezas.',
    ['A1', 'C2'], 'Primero los Atajos: más de cien trucos, del más sencillo al más avanzado. Después, tres lecciones por nivel.',
    ['En «Atajos» lea un truco, pruébelo y dígalo en voz alta.',
      'En «Niveles» elija una lección del suyo.',
      'Lea cómo se arma la pieza en español y en inglés.',
      'Arme las frases usted primero; después vea la respuesta.',
      'Pruebe «Su frase»: escriba algo suyo en español y vea sus piezas en inglés.',
      'Vuelva a la lección hasta que le salga sin pensar.']),
  S('levels', 'Contenido por nivel', '🎓',
    'Todo lo de cada nivel, de A1 a C2, en un solo lugar: los temas de gramática con sus preguntas, frases, vocabulario, temas para charlar y el examen del nivel.',
    ['A1', 'C2'], 'Toque su nivel arriba; los demás también están abiertos.',
    ['Elija el nivel arriba.',
      'Abra un tema de gramática y lea su ficha.',
      'Practique con las 10 preguntas y después con «Dígalo usted».',
      'Charle usando ese tema con «Charlar usando esto».',
      'Cuando termine los temas, haga el examen del nivel (80 % para aprobarlo).']),
  S('nivel', 'Su nivel del mes', '📏',
    'Una prueba de unos 10 minutos en 4 partes (escuchar, palabras, armar frases y hablar) que le dice en qué nivel está y qué le falta para el siguiente.',
    ['A2', 'B2'], 'Mide de A2 a B2. Hágala una vez al mes para ver cómo avanza.',
    ['Busque 10 minutos tranquilos y un lugar donde pueda hablar.',
      'Haga las 4 partes en orden, sin ayudas.',
      'Lea su resultado: su nivel y cuántos puntos le faltan para el siguiente.',
      'Repase las frases que falló y sus errores más repetidos.',
      'Vuelva a hacerla el próximo mes.']),
  S('errors', 'Mi bitácora', '📒',
    'Sus errores de las charlas, el diario y las grabaciones, de los más repetidos a los menos, para corregirlos de verdad y no volver a cometerlos.',
    ['A1', 'C2'], 'Para todos los niveles.',
    ['Mire sus errores más repetidos.',
      'Toque uno para ver cómo se dice bien.',
      'Practíquelo: dígalo bien usted, en voz alta.',
      'Cuando ya no lo comete, márquelo como resuelto.']),
  S('stats', 'Estadísticas', '📊',
    'Cómo va: puntos, charlas, minutos, tiempo hablado, palabras por minuto y palabras distintas, por semana, mes y año, con el calendario de su racha.',
    ['A1', 'C2'], 'Para todos los niveles.',
    ['Elija semana, mes o año.',
      'Mire el gráfico y compárelo con el periodo anterior.',
      'Revise el calendario de la racha: 🔥 son los días que practicó.',
      'Con lo que ve, ajuste su meta diaria en «Mi plan».']),
  S('settings', 'Ajustes', '⚙️',
    'Aquí se configura la app: su nivel, su plan y meta diaria, la voz y el micrófono, las claves de IA, la apariencia y la copia de su avance.',
    ['A1', 'C2'], 'Para todos los niveles.',
    ['Ponga su nivel: cambia cómo le hablan en las charlas.',
      'Si la app no le oye bien, revise «Micrófono y voz».',
      'Ponga su clave de IA (la de Groq es gratis) para las correcciones.',
      'De vez en cuando haga una copia (Exportar); con Importar la pasa a otro aparato.',
      'Aquí también puede ver otra vez los avisos de cada sección y técnica.']),
];
// Pantallas de adentro que también traen su aviso (v74): el mazo de las conjunciones, dentro de Mil palabras.
export const SUB_HELP = [
  // v97: los sonidos parecidos ahora están dentro de Pronunciación; su aviso sigue saliendo en su pantalla.
  S('sonidos', 'Sonidos parecidos', '👂',
    'Pares de palabras que solo cambian en un sonido (ship / sheep, work / walk, thirteen / thirty). Primero aprende a oír la diferencia y después a decirla.',
    ['A1', 'C2'], 'Para todos: estos sonidos le cuestan a cualquier hispanohablante, también en los niveles altos.',
    ['Elija un grupo de sonidos y lea cómo se hace cada uno.',
      '«Oír»: suena una palabra y usted elige cuál fue.',
      '«Decir»: dígala y mire cuál entendió el teléfono.',
      'Repita unos días los grupos que más le cuestan.']),
  S('conj', 'Conjunciones', '🔗',
    'Las 60 conjunciones del inglés, las palabras que unen ideas (and, but, although, unless, as soon as…), en tarjetas como las de Anki con su imagen, su frase y de qué tipo es.',
    ['A1', 'C1'], 'Las que unen ideas iguales (and, but, so) son de A1 y A2; las de dos partes y muchas de las que unen una idea con otra (although, unless, whereas) son de B1 y B2; unas pocas, como «lest», de C1.',
    ['Abra «Los tres tipos de conjunciones» para ver para qué sirve cada grupo.',
      'Toque «Estudiar»: salen las nuevas de hoy y las que toca repasar.',
      'Mire la conjunción e intente recordar qué significa.',
      'Toque «Mostrar respuesta»: lea la nota 🧩 con su tipo y oiga la frase con la conjunción resaltada.',
      'Califíquese con Otra vez, Difícil, Bien o Fácil, y vuelva cada día. Su avance va aparte del de las mil palabras.']),
];

// ---------------- Técnicas (v73) ----------------
// Cada técnica también trae su aviso la primera vez que se abre. De qué trata y el paso a paso salen de su ficha
// (tecnicas.js: what y how); aquí solo van sus niveles: [desde, hasta, nota].
const ALL = 'Sirve en todos los niveles.';
export const TECH_LEVELS = {
  dictado: ['A1', 'C2', 'En A1 y A2, con frases cortas y a velocidad lenta; más arriba, con frases largas y rápidas.'],
  prediccion: ['A2', 'C2', 'Desde A2: necesita entender el comienzo de la frase para adivinar el final.'],
  sombra: ['A1', 'C2', ALL + ' Empiece despacio y suba la velocidad.'],
  jam: ['B1', 'C2', 'Desde B1: hablar un minuto seguido pide algo de soltura. En A2 pruebe antes «Frase que crece».'],
  crece: ['A1', 'B2', 'De A1 a B2: ayuda a pasar de frases cortas a frases largas sin trabarse.'],
  capas: ['B1', 'C2', 'Desde B1: trabaja el ritmo, la emoción y la velocidad de frases que ya entiende.'],
  cuento: ['A2', 'B2', 'De A2 a B2: practica cambiar «I» por «he» o «she» y todo lo que cambia con eso.'],
  ida: ['B1', 'C2', 'Desde B1: pide traducir textos de 5 frases en las dos direcciones.'],
  islas: ['A2', 'C2', 'Desde A2: sus frases pueden ser sencillas; con su clave de IA las pasa a inglés natural.'],
  imprevisto: ['B1', 'C2', 'Desde B1: hay que resolver en inglés algo que no esperaba.'],
  responder: ['B1', 'C2', 'Desde B1. En A2 sirve con respuestas cortas, empezando con las palabras de la pregunta.'],
  grabarse: ['A1', 'C2', 'En A1, grábese leyendo en voz alta; desde A2, hablando de un tema.'],
  diario: ['A2', 'C2', 'Desde A2: con frases simples basta. La corrección necesita su clave de IA.'],
  sonidos: ['A1', 'C2', 'Para todos: estos sonidos le cuestan a cualquier hispanohablante.'],
  ensenar: ['B1', 'C2', 'Desde B1: explicar algo en inglés pide armar varias frases seguidas.'],
  telarana: ['A1', 'C2', ALL + ' Si una conexión no le sale en inglés, dígala en español.'],
  consigo: ['A2', 'C2', 'Desde A2: las situaciones de A2 vienen primero; las de B1 y B2, después.'],
  pensar: ['A1', 'C2', ALL + ' En A1, nombre cosas sueltas; más arriba, cuente y narre.'],
  pausas: ['A1', 'C2', ALL + ' Salen solas en el dictado, la sombra y «De memoria».'],
  sencillo: ['A2', 'C2', 'Desde A2: justo cuando todavía no sabe decirlo todo, partir la idea y describir lo que falta le deja seguir hablando.'],
};
export function techHelp(id) {
  const t = TECHNIQUES.find(x => x.id === id);
  if (!t) return null;
  const [from, to, note] = TECH_LEVELS[id] || ['A1', 'C2', ALL];
  return { key: `tec:${id}`, title: t.name, icon: t.icon, about: t.what, from, to, note, steps: t.how };
}

export const helpByKey = key => (String(key).startsWith('tec:') ? techHelp(String(key).slice(4)) : [...SECTION_HELP, ...SUB_HELP].find(x => x.key === key) || null);

// Los niveles de la sección: de from a to (para marcarlos en el aviso).
export const levelSpan = (from, to) => LEVELS.slice(LEVELS.indexOf(from), LEVELS.indexOf(to) + 1);
export const levelText = x => (x.from === 'A1' && x.to === 'C2' ? 'Todos los niveles (A1 a C2)' : `De ${x.from} a ${x.to}`);

// ¿Qué sección es esta pantalla? Por su clase (portada, mapa) o por su título.
// El título puede empezar con su ícono (emoji): se compara desde la primera letra.
const norm = t => String(t || '').replace(/\s+/g, ' ').trim().toLowerCase().replace(/^[^a-z0-9áéíóúüñ¿¡«(]+/i, '');
export function sectionOf({ classes = [], title = '' } = {}) {
  const byClass = SECTION_HELP.find(x => x.cls && classes.includes(x.cls));
  if (byClass) return byClass.key;
  const t = norm(title);
  if (!t) return null;
  // La ficha de una técnica (pantalla .tecnicas con el nombre de la técnica). Va antes que las secciones porque
  // «Grabarse y compararse», el diario y los sonidos son técnica y sección a la vez.
  if (classes.includes('tecnicas')) { const tec = TECHNIQUES.find(x => norm(x.name) === t); if (tec) return `tec:${tec.id}`; }
  return [...SECTION_HELP, ...SUB_HELP].find(x => norm(x.title) === t)?.key || null;
}

export const seen = (key, s = store.get()) => !!s.help?.seen?.[key];
export function markSeen(key) { store.update(s => { s.help = { ...(s.help || {}), seen: { ...(s.help?.seen || {}), [key]: 1 } }; }); }
export function resetHelp() { store.update(s => { s.help = { seen: {} }; }); }

// ---------------- Pantalla ----------------
// El aviso: de qué trata, para qué niveles y el botón «📋 Paso a paso». steps = abrirlo ya desplegado.
export function openHelp(key, { steps = false } = {}) {
  const x = helpByKey(key);
  if (!x) return null;
  const on = new Set(levelSpan(x.from, x.to));
  const list = h('ol.tec-how.help-steps', { hidden: steps ? null : true }, x.steps.map(t => h('li', {}, t)));
  const toggle = h('button.small.help-toggle', { 'aria-expanded': steps ? 'true' : 'false', onclick: () => {
    const open = list.hidden;
    list.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    setText(toggle, open ? '📋 Ocultar el paso a paso' : '📋 Paso a paso: cómo se usa');
  } }, steps ? '📋 Ocultar el paso a paso' : '📋 Paso a paso: cómo se usa');
  return sheet(h('div.help-sheet', {},
    h('h3', {}, `${x.icon} ${x.title === 'Mi bitácora' ? 'Mis errores' : x.title}`),
    h('p', {}, x.about),
    h('div.help-levels', {}, h('small.muted', {}, '🎓 ', levelText(x)),
      h('div.help-chips', {}, LEVELS.map(c => h('span.help-level', { class: on.has(c) ? 'on' : '' }, c))),
      x.note ? h('small.muted', {}, x.note) : null),
    toggle, list,
    h('button.primary.wide', { onclick: () => closeSheet() }, 'Entendido')));
}

// Al montar una pantalla: si es una sección, le pone el botón «?» y, la primera vez, abre el aviso.
export function decorate(root) {
  const doc = globalThis.document;
  if (!doc || !root?.querySelector) return null;
  const bar = root.querySelector('.topbar');
  const key = sectionOf({ classes: [...(root.classList || [])], title: bar?.querySelector('h2')?.textContent });
  if (!key) return null;
  // En la portada va junto al botón de modo claro/oscuro; en las demás, al final del título.
  const host = bar || root.querySelector('.dash-brand') || root.querySelector('.home-header');
  if (host && !host.querySelector('.help-btn')) {
    const btn = h('button.help-btn', { 'aria-label': 'Cómo se usa esta sección', title: 'Cómo se usa', onclick: e => { e.stopPropagation(); openHelp(key, { steps: true }); } }, '?');
    const theme = [...host.children].find(c => c.classList?.contains('theme-toggle'));
    if (theme) host.insertBefore(btn, theme); else host.appendChild(btn);
  }
  if (!seen(key) && store.get().onboarded && !doc.querySelector('.tut-layer, .sheet-backdrop')) {
    markSeen(key);
    setTimeout(() => { if (root.isConnected && !doc.querySelector('.tut-layer, .sheet-backdrop')) openHelp(key); }, 350);
  }
  return key;
}
