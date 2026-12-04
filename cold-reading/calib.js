/* ---------- Juego de calibración: ¿cuánto de seguro estás? ----------
   El jugador decide si una afirmación es verdadera o falsa y dice cuánta
   seguridad tiene (50–100 %). Al final ve si su seguridad coincide con sus
   aciertos: la puntuación de Brier y la curva de calibración.
   Técnicas: l_confidence y l_decision_threshold. */

const CAL_MODS = ["l_confidence", "l_decision_threshold", "l_bayesian"];
const CAL_LEVELS = [50, 60, 70, 80, 90, 100];
const CAL_ROUND = 10;

const CAL_CATS = {
  mente: { name: "Mente y sesgos", icon: "brain" },
  mentira: { name: "Mentira y cuerpo", icon: "pj_microexpressions" },
  forense: { name: "Forense y crimen", icon: "detective" },
  espias: { name: "Espías e historia", icon: "telescope" },
  sentidos: { name: "Sentidos y memoria", icon: "pillar_senses" },
  numeros: { name: "Probabilidad y decisiones", icon: "dice" }
};

// t = la afirmación es verdadera. e = explicación con su fuente.
const CAL_BANK = [
  // Mente y sesgos
  { id: "m1", c: "mente", t: true, s: "En una encuesta clásica, la gran mayoría de los conductores se consideraba mejor que la media.", e: "Ola Svenson (1981): alrededor del 93 % de los conductores estadounidenses se situaba por encima de la mediana. Es el sesgo de superioridad: no todos podemos estar por encima de la media." },
  { id: "m2", c: "mente", t: false, s: "Solo usamos el 10 % del cerebro.", e: "Es un mito. Las imágenes cerebrales muestran actividad en todas las zonas a lo largo del día, y una lesión en casi cualquier parte tiene efectos." },
  { id: "m3", c: "mente", t: false, s: "Un hábito tarda exactamente 21 días en formarse.", e: "Phillippa Lally (2009) encontró una media de 66 días, con mucha variación: de 18 a más de 250 días según la persona y el hábito." },
  { id: "m4", c: "mente", t: true, s: "Oír varias veces una afirmación falsa hace que parezca más verdadera, incluso si sabíamos que era falsa.", e: "Es el efecto de verdad ilusoria (Hasher y colaboradores, 1977; Fazio y colaboradores, 2015). Por eso la propaganda repite en vez de demostrar." },
  { id: "m5", c: "mente", t: true, s: "En el experimento de obediencia de Milgram (1963), alrededor de dos de cada tres participantes llegaron a la descarga máxima.", e: "El 65 % siguió hasta los 450 voltios cuando una figura de autoridad se lo pedía. Las descargas eran falsas, pero ellos no lo sabían." },
  { id: "m6", c: "mente", t: false, s: "En el experimento del «gorila invisible», casi todos los participantes vieron al gorila.", e: "Simons y Chabris (1999): alrededor de la mitad no vio a una persona disfrazada de gorila que cruzaba la escena mientras contaban pases. Es la ceguera por falta de atención." },
  { id: "m7", c: "mente", t: true, s: "Las personas con menos habilidad en una tarea suelen sobrestimar su rendimiento.", e: "Kruger y Dunning (1999): quienes puntuaban más bajo creían estar por encima de la media. Saber poco impide ver lo que no sabes." },
  { id: "m8", c: "mente", t: false, s: "Cuando la gente dice estar «totalmente segura» de una respuesta de cultura general, acierta prácticamente siempre.", e: "Fischhoff, Slovic y Lichtenstein (1977) mostraron que las respuestas marcadas como seguras fallaban con frecuencia. Sentirse seguro no es lo mismo que acertar: por eso existe este juego." },
  { id: "m9", c: "mente", t: false, s: "En el juego del ultimátum, la mayoría de la gente acepta cualquier oferta mayor que cero.", e: "Güth y colaboradores (1982): la mayoría rechaza ofertas por debajo del 20–30 %, aunque rechazar significa no cobrar nada. Castigamos lo que sentimos injusto." },
  { id: "m10", c: "mente", t: true, s: "Voluntarios bien entrenados del proyecto de Philip Tetlock predijeron acontecimientos mundiales mejor que analistas con acceso a información secreta.", e: "En el torneo de predicción de IARPA (2011–2015), los «superpronosticadores» del Good Judgment Project superaron a los demás equipos y, según informes publicados, también a analistas con información clasificada." },
  { id: "m11", c: "mente", t: false, s: "El experimento de la cárcel de Stanford (Zimbardo, 1971) duró las dos semanas previstas.", e: "Se detuvo a los seis días. Además, hoy se sabe que los guardias recibieron indicaciones, lo que pone en duda sus conclusiones." },
  { id: "m12", c: "mente", t: true, s: "Solemos recordar mejor el principio y el final de una lista que la parte del medio.", e: "Es el efecto de posición serial (primacía y recencia). Si quieres que algo se recuerde, ponlo al principio o al final." },
  { id: "m13", c: "mente", t: false, s: "Hay personas de «cerebro derecho» (creativas) y personas de «cerebro izquierdo» (lógicas).", e: "Nielsen y colaboradores (2013) analizaron más de mil cerebros y no encontraron personas que usaran más un hemisferio que otro. Los dos trabajan juntos." },
  // Mentira y cuerpo
  { id: "l1", c: "mentira", t: true, s: "De media, la gente detecta mentiras solo un poco mejor que tirando una moneda.", e: "Bond y DePaulo (2006), con más de 200 estudios: alrededor del 54 % de aciertos, cuando el azar es el 50 %." },
  { id: "l2", c: "mentira", t: false, s: "Mirar hacia arriba y a la derecha indica que alguien está mintiendo.", e: "Wiseman y colaboradores (2012) lo pusieron a prueba y no encontraron ninguna relación entre la dirección de la mirada y la mentira." },
  { id: "l3", c: "mentira", t: true, s: "El desprecio es la única emoción básica que suele verse en un solo lado de la cara.", e: "Paul Ekman: una comisura del labio sube y se tensa. Las demás emociones básicas suelen ser simétricas." },
  { id: "l4", c: "mentira", t: false, s: "Cruzar los brazos significa siempre que la persona está a la defensiva.", e: "Puede ser frío, comodidad o costumbre. Una señal sola no significa nada: hay que compararla con la línea base de la persona y buscar grupos de señales." },
  { id: "l5", c: "mentira", t: false, s: "Los policías y jueces detectan mentiras mucho mejor que la gente normal.", e: "En la mayoría de estudios, los profesionales apenas aciertan más que el resto, aunque se sienten mucho más seguros. Más seguridad sin más acierto es mala calibración." },
  { id: "l6", c: "mentira", t: true, s: "Una microexpresión puede durar menos de medio segundo.", e: "Ekman las describe con duraciones de entre 1/25 y 1/2 segundo: la emoción real se escapa antes de que la persona la tape." },
  { id: "l7", c: "mentira", t: false, s: "Los mentirosos evitan siempre el contacto visual.", e: "Muchos mantienen la mirada más de lo normal precisamente porque saben que se espera lo contrario. La mirada no es un indicador fiable (DePaulo y colaboradores, 2003)." },
  { id: "l8", c: "mentira", t: true, s: "Pedir a alguien que cuente su historia en orden inverso puede hacer más difícil mentir.", e: "Vrij y colaboradores (2008): contar hacia atrás aumenta la carga mental, y al mentiroso, que ya está ocupado inventando, se le notan más fallos." },
  { id: "l9", c: "mentira", t: false, s: "Las pupilas dilatadas son una prueba fiable de que alguien miente.", e: "Los cambios por emoción o esfuerzo mental son de fracciones de milímetro y la luz los tapa por completo. Solo se miden con un pupilómetro en laboratorio." },
  { id: "l10", c: "mentira", t: true, s: "Una sonrisa auténtica activa también los músculos de alrededor de los ojos.", e: "Es la sonrisa de Duchenne: el músculo orbicular de los ojos forma «patas de gallo». La sonrisa social suele quedarse en la boca." },
  { id: "l11", c: "mentira", t: true, s: "El interrogador alemán Hanns Scharff obtenía información de pilotos aliados sin violencia, con amabilidad y aparentando saberlo ya todo.", e: "Durante la Segunda Guerra Mundial, Scharff consiguió muchos datos haciendo creer a los prisioneros que no le estaban contando nada nuevo. Hoy su método se estudia en la investigación sobre entrevistas." },
  { id: "l12", c: "mentira", t: false, s: "El polígrafo detecta directamente cuándo alguien miente.", e: "Mide la activación del cuerpo (pulso, sudor, respiración), que también sube con los nervios. La Academia Nacional de Ciencias de EE. UU. (2003) lo consideró poco fiable para detectar mentiras." },
  { id: "l13", c: "mentira", t: true, s: "Las personas ciegas de nacimiento hacen las mismas expresiones de emoción que las videntes.", e: "Matsumoto y Willingham (2009) compararon judocas paralímpicos ciegos de nacimiento con judocas videntes: ganadores y perdedores mostraban las mismas expresiones." },
  // Forense y crimen
  { id: "f1", c: "forense", t: false, s: "Los gemelos idénticos tienen las mismas huellas dactilares.", e: "Comparten ADN, pero las huellas se forman en el útero con influencias como la presión y la posición: son distintas." },
  { id: "f2", c: "forense", t: true, s: "En EE. UU., la identificación errónea por testigos aparece en la mayoría de las condenas anuladas gracias al ADN.", e: "Según el Innocence Project, está presente en alrededor del 69 % de esos casos. La memoria del testigo se puede contaminar con facilidad." },
  { id: "f3", c: "forense", t: true, s: "La «sangre fetal» que se usó para condenar a Lindy Chamberlain resultó ser material insonorizante del coche.", e: "La Comisión Real Morling (1987) revisó las pruebas y su condena se anuló en 1988. Un dingo se había llevado a su bebé, como ella dijo." },
  { id: "f4", c: "forense", t: false, s: "Está demostrado que los perfiladores criminales aciertan mucho más que cualquier otra persona.", e: "Revisiones como la de Snook y colaboradores (2007) encontraron poca evidencia de que los perfiladores superen claramente a otros grupos. El perfil orienta; no resuelve casos solo." },
  { id: "f5", c: "forense", t: true, s: "Edmond Locard formuló la idea de que todo contacto deja un rastro.", e: "Es el principio de intercambio de Locard (principios del siglo XX): quien entra en un lugar se lleva algo y deja algo." },
  { id: "f6", c: "forense", t: true, s: "Hay personas que confiesan crímenes que no cometieron.", e: "Según el Innocence Project, alrededor de una de cada cuatro condenas anuladas por ADN incluía una confesión falsa, a menudo tras interrogatorios largos y presión." },
  { id: "f7", c: "forense", t: false, s: "El análisis de la letra (grafología) permite conocer la personalidad de alguien de forma fiable.", e: "Los estudios controlados no encuentran que la grafología prediga la personalidad mejor que el azar. Otra cosa es el análisis forense de documentos, que compara escrituras para saber quién escribió algo." },
  { id: "f8", c: "forense", t: false, s: "La mayoría de los asesinos en serie son genios con una inteligencia muy superior a la media.", e: "Las bases de datos (como la de la Universidad de Radford) muestran una inteligencia media normal. El mito viene del cine." },
  { id: "f9", c: "forense", t: true, s: "Elizabeth Loftus logró que algunas personas «recordaran» haberse perdido de niños en un centro comercial, aunque nunca ocurrió.", e: "En su estudio de 1995, alrededor de una de cada cuatro personas aceptó y amplió el recuerdo falso. La memoria se reconstruye cada vez que la usamos." },
  // Espías e historia
  { id: "e1", c: "espias", t: true, s: "«Curveball», la fuente de los laboratorios móviles de armas biológicas de Irak, admitió en 2011 que se lo había inventado.", e: "Lo contó a The Guardian. La Comisión Robb-Silberman (2005) ya había señalado que nunca se le entrevistó directamente ni se comprobó su acceso." },
  { id: "e2", c: "espias", t: true, s: "En 1943, los británicos engañaron a los alemanes con un cadáver vestido de oficial que llevaba documentos falsos.", e: "Fue la Operación Carne Picada (Mincemeat): los papeles hacían creer que el desembarco sería en Grecia y Cerdeña, no en Sicilia." },
  { id: "e3", c: "espias", t: true, s: "Juan Pujol, «Garbo», fue un agente doble español que ayudó a engañar a Hitler sobre el desembarco de Normandía.", e: "Se inventó una red de agentes inexistentes y convenció a los alemanes de que Normandía era una distracción. Recibió condecoraciones de los dos bandos." },
  { id: "e4", c: "espias", t: true, s: "Antes de la batalla de Midway, EE. UU. confirmó que «AF» significaba Midway enviando un falso aviso de que allí faltaba agua.", e: "Poco después los japoneses informaron de que «AF» tenía poca agua. Es una trampa de información: un dato inventado para ver quién lo repite." },
  { id: "e5", c: "espias", t: false, s: "Hernán Cortés quemó sus barcos al llegar a México en 1519.", e: "Según Bernal Díaz del Castillo, los hizo hundir (barrenar), no quemar. La idea era la misma: quitar a sus hombres la opción de volver, un compromiso creíble." },
  { id: "e6", c: "espias", t: true, s: "Los «Cinco de Cambridge» eran espías soviéticos infiltrados en las instituciones británicas, incluida la inteligencia.", e: "Kim Philby, Guy Burgess, Donald Maclean, Anthony Blunt y John Cairncross pasaron información a la URSS durante años." },
  { id: "e7", c: "espias", t: false, s: "Ana Montes, que espió para Cuba desde la inteligencia de defensa de EE. UU., fue descubierta a los pocos meses.", e: "Espió durante unos 16 años, de 1985 a 2001. Era una analista brillante y respetada: el perfil del espía rara vez es el que esperamos." },
  { id: "e8", c: "espias", t: true, s: "En el Everest en 1996, varias expediciones no respetaron su hora límite para darse la vuelta.", e: "Siguieron subiendo pasada la hora fijada y quedaron atrapadas por la tormenta en el descenso; murieron ocho personas ese día. Por eso los umbrales se fijan antes y se respetan." },
  // Sentidos y memoria
  { id: "s1", c: "sentidos", t: false, s: "Los humanos tenemos solo cinco sentidos.", e: "Además de vista, oído, olfato, gusto y tacto, tenemos equilibrio, propiocepción (saber dónde están tus brazos sin mirar), temperatura, dolor y señales internas del cuerpo." },
  { id: "s2", c: "sentidos", t: false, s: "La lengua tiene zonas separadas para cada sabor: dulce en la punta y amargo al fondo.", e: "El «mapa de la lengua» viene de una mala traducción de un estudio alemán de 1901. Todas las zonas con papilas detectan todos los sabores." },
  { id: "s3", c: "sentidos", t: false, s: "La memoria funciona como una grabación de vídeo fiel.", e: "Cada vez que recordamos, reconstruimos el recuerdo y puede cambiar con preguntas, imágenes o lo que nos cuentan otros (Elizabeth Loftus)." },
  { id: "s4", c: "sentidos", t: true, s: "La mayoría de los campeones de memoria usan el palacio de la memoria (método de los lugares).", e: "Maguire y colaboradores (2003) estudiaron a los mejores memorizadores: no tenían cerebros especiales, sino que usaban técnicas como el método de los lugares." },
  { id: "s5", c: "sentidos", t: true, s: "Los taxistas de Londres que memorizan la ciudad tienen más grande una parte del hipocampo, la zona de la memoria espacial.", e: "Eleanor Maguire (2000): el hipocampo posterior era mayor y crecía con los años de experiencia. El cerebro cambia con el entrenamiento." },
  { id: "s6", c: "sentidos", t: true, s: "Nos basta con ver una cara una décima de segundo para decidir si alguien parece de fiar.", e: "Willis y Todorov (2006): los juicios hechos en 100 milisegundos se parecían mucho a los hechos sin límite de tiempo." },
  { id: "s7", c: "sentidos", t: false, s: "Esas primeras impresiones de las caras suelen ser muy acertadas.", e: "Son rápidas y coinciden mucho entre personas, pero aciertan poco sobre cómo es alguien de verdad (Todorov, «Face Value», 2017). Rápido no es lo mismo que correcto." },
  { id: "s8", c: "sentidos", t: true, s: "Algunos perros pueden detectar enfermedades por el olor.", e: "Hay estudios con perros entrenados que detectan ciertos cánceres, bajadas de azúcar en diabéticos o la COVID-19 con buenos resultados, aunque varían según el entrenamiento." },
  { id: "s9", c: "sentidos", t: true, s: "La memoria de trabajo (la que usas para retener algo un momento) maneja unos cuatro elementos a la vez.", e: "Nelson Cowan (2001) revisó la famosa cifra de 7 ± 2 de Miller y propuso unos 4 elementos. Por eso agrupamos los teléfonos en bloques." },
  { id: "s10", c: "sentidos", t: true, s: "Los olores despiertan recuerdos más emocionales que otros sentidos.", e: "El olfato tiene una conexión muy directa con la amígdala y el hipocampo. Los recuerdos evocados por olores suelen ser más antiguos y emotivos (Herz, 2004)." },
  // Probabilidad y decisiones
  { id: "n1", c: "numeros", t: false, s: "Si una moneda sale cara cinco veces seguidas, la siguiente tirada tiene más probabilidades de salir cruz.", e: "Es la falacia del jugador. La moneda no recuerda: sigue siendo 50 %." },
  { id: "n2", c: "numeros", t: true, s: "En un grupo de 23 personas, hay más de un 50 % de probabilidad de que dos cumplan años el mismo día.", e: "Es la paradoja del cumpleaños: no importa una fecha concreta, sino cualquier pareja, y con 23 personas hay 253 parejas posibles." },
  { id: "n3", c: "numeros", t: false, s: "Si una prueba médica acierta el 99 % de las veces, un resultado positivo significa un 99 % de probabilidad de tener la enfermedad.", e: "Depende de lo común que sea la enfermedad (la tasa base). Si solo la tiene 1 de cada 10.000, la mayoría de los positivos serán falsos." },
  { id: "n4", c: "numeros", t: false, s: "Es más probable morir por un ataque de tiburón que por un rayo.", e: "Los rayos matan a muchas más personas cada año que los tiburones. Lo llamativo parece más frecuente: es el sesgo de disponibilidad." },
  { id: "n5", c: "numeros", t: true, s: "Jeff Bezos recomienda tomar la mayoría de las decisiones con alrededor del 70 % de la información que te gustaría tener.", e: "Lo escribió en su carta a los accionistas de 2016: esperar al 90 % suele ser demasiado lento, sobre todo en decisiones que se pueden deshacer." },
  { id: "n6", c: "numeros", t: true, s: "La ley de Goodhart dice que cuando una medida se convierte en objetivo, deja de ser una buena medida.", e: "Charles Goodhart (1975). Si premias un número, la gente aprende a mover el número en lugar de mejorar lo que medía." },
  { id: "n7", c: "numeros", t: false, s: "Si algo es muy probable (un 80 %), lo correcto es actuar siempre como si fuera seguro.", e: "Depende del coste de equivocarte. Si el 20 % restante es un desastre irreversible, conviene protegerse igualmente: es la regla del umbral de decisión." },
  { id: "n8", c: "numeros", t: true, s: "En las decisiones de pareja, trabajo o salud, la gente tiende a quedarse con la opción actual aunque otra sea mejor.", e: "Es el sesgo del statu quo (Samuelson y Zeckhauser, 1988). Steven Levitt (2016) vio además que quienes se atrevieron a cambiar de vida tras lanzar una moneda eran, de media, más felices meses después." }
];

function calData() {
  const p = state.progress;
  p.calib = Object.assign({ answers: [], rounds: 0, best_brier: null, seen: [] }, p.calib || {});
  return p.calib;
}

let calRun = null;

function calPoints(conf, ok) {
  const c = conf / 100;
  return Math.round((1 - (c - (ok ? 1 : 0)) ** 2 - 0.75) * 100);
}

function calStats(answers) {
  const n = answers.length;
  if (!n) return null;
  const hits = answers.filter(a => a.ok).length;
  const avgConf = answers.reduce((s, a) => s + a.c, 0) / n;
  const brier = answers.reduce((s, a) => s + (a.c / 100 - (a.ok ? 1 : 0)) ** 2, 0) / n;
  const buckets = CAL_LEVELS.map(level => {
    const list = answers.filter(a => a.c === level);
    return { level, n: list.length, hits: list.filter(a => a.ok).length };
  });
  return { n, hits, acc: hits / n * 100, avgConf, over: avgConf - hits / n * 100, brier, buckets };
}

function calVerdict(st) {
  if (!st) return "";
  if (st.n < 10) return "Aún hay pocas respuestas para juzgar tu calibración. Sigue jugando.";
  if (st.over > 10) return `Exceso de confianza: dices estar seguro un ${Math.round(st.avgConf)} % de media, pero aciertas un ${Math.round(st.acc)} %. Usa más el 60 y el 70.`;
  if (st.over < -10) return `Te falta confianza: aciertas un ${Math.round(st.acc)} %, pero solo dices estar seguro un ${Math.round(st.avgConf)} %. Atrévete con el 80 y el 90 cuando lo sepas.`;
  return `Bien calibrado: tu seguridad media (${Math.round(st.avgConf)} %) coincide con tus aciertos (${Math.round(st.acc)} %). Así deciden los buenos analistas.`;
}

function calChart(st) {
  const W = 300, H = 230, L = 38, B = 32, T = 10, R = 10;
  const x = v => L + (v - 50) / 50 * (W - L - R);
  const y = v => H - B - v / 100 * (H - B - T);
  const pts = st ? st.buckets.filter(b => b.n > 0) : [];
  const grid = [0, 25, 50, 75, 100].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="cal-grid"/><text x="${L - 6}" y="${y(v) + 4}" class="cal-ax" text-anchor="end">${v}</text>`).join("");
  const xt = CAL_LEVELS.map(v => `<text x="${x(v)}" y="${H - B + 16}" class="cal-ax" text-anchor="middle">${v}</text>`).join("");
  const path = pts.map((b, i) => `${i ? "L" : "M"}${x(b.level)},${y(b.hits / b.n * 100)}`).join(" ");
  const dots = pts.map(b => {
    const r = Math.min(4 + Math.sqrt(b.n) * 2, 13);
    const real = Math.round(b.hits / b.n * 100);
    return `<circle cx="${x(b.level)}" cy="${y(real)}" r="${r}" class="cal-dot"><title>Dijiste ${b.level} %: acertaste ${b.hits} de ${b.n} (${real} %)</title></circle>`;
  }).join("");
  return `
    <svg class="cal-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Curva de calibración: seguridad que dijiste frente a aciertos reales">
      ${grid}${xt}
      <line x1="${x(50)}" y1="${y(50)}" x2="${x(100)}" y2="${y(100)}" class="cal-ideal"/>
      ${path ? `<path d="${path}" class="cal-line"/>` : ""}
      ${dots}
      <text x="${(L + W - R) / 2}" y="${H - 2}" class="cal-ax" text-anchor="middle">Seguridad que dijiste (%)</text>
      <text x="10" y="${(H - B) / 2}" class="cal-ax" text-anchor="middle" transform="rotate(-90 10 ${(H - B) / 2})">Aciertos reales (%)</text>
    </svg>
    <p class="muted small cal-legend"><span class="cal-key ideal"></span> calibración perfecta <span class="cal-key real"></span> tú (el tamaño del punto = número de respuestas)</p>`;
}

function calBucketTable(st) {
  return `
    <table class="cal-table">
      <tr><th>Dijiste</th>${st.buckets.map(b => `<td>${b.level} %</td>`).join("")}</tr>
      <tr><th>Acertaste</th>${st.buckets.map(b => {
        if (!b.n) return `<td class="muted">—</td>`;
        const real = Math.round(b.hits / b.n * 100);
        const cls = real < b.level - 15 ? "over" : real > b.level + 15 && b.level < 100 ? "under" : "fine";
        return `<td class="${cls}">${real} %<small>${b.hits}/${b.n}</small></td>`;
      }).join("")}</tr>
    </table>`;
}

function calPickRound() {
  const d = calData();
  let fresh = CAL_BANK.filter(q => !d.seen.includes(q.id));
  if (fresh.length < CAL_ROUND) {
    d.seen = [];
    fresh = [...CAL_BANK];
  }
  for (let i = fresh.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
  }
  return fresh.slice(0, CAL_ROUND).map(q => q.id);
}

function renderCalibView(ws) {
  if (calRun && !calRun.done) {
    calQuestion(ws);
    return;
  }
  if (calRun && calRun.done) {
    calSummary(ws);
    return;
  }
  const d = calData();
  const all = calStats(d.answers);
  const mods = CAL_MODS.map(id => findModule(id)).filter(Boolean);
  ws.innerHTML = `
    <section class="mem-hero">
      <div class="mem-hero-ico">${ico("cal_game")}</div>
      <div>
        <span class="level-pill">Juego de calibración · ${d.rounds} rondas · ${d.answers.length} respuestas</span>
        <h2>¿Cuánto de seguro estás? Demuéstralo</h2>
        <p class="muted">Verás ${CAL_ROUND} afirmaciones sobre la mente, la mentira, el crimen, los espías y los sentidos. Di si son <b>verdaderas o falsas</b> y <b>cuánto de seguro estás</b> (del 50 %, «ni idea», al 100 %, «lo sé seguro»). No gana quien más acierta, sino quien mejor sabe cuánto sabe: si dices 80 %, deberías acertar 8 de cada 10.</p>
      </div>
    </section>

    <div class="grid-2 grid-even">
      <div class="card">
        <h3>${ico("target")} Cómo se puntúa</h3>
        <ul class="cal-rules">
          <li>Al 50 % no ganas ni pierdes: es decir «no lo sé» con honestidad.</li>
          <li>Acertar al 100 % da <b>+25</b>; fallar al 100 % quita <b>−75</b>. El exceso de confianza sale caro.</li>
          <li>Acertar al 80 % da <b>+21</b>; fallar al 80 % quita <b>−39</b>. Las puntuaciones premian decir tu seguridad real.</li>
          <li>Al final verás tu <b>puntuación de Brier</b> (0 = perfecto, 0,25 = decir siempre 50 %) y tu curva de calibración.</li>
        </ul>
        <button class="btn-primary" id="cal-start">${ico("cal_game")} Empezar ronda de ${CAL_ROUND}</button>
      </div>
      <div class="card">
        <h3>${ico("chart")} Tu calibración (todas las rondas)</h3>
        ${all ? `
          ${calChart(all)}
          <p class="cal-verdict">${esc(calVerdict(all))}</p>
          <p class="muted small">Brier total: <b>${all.brier.toFixed(3)}</b>${d.best_brier !== null ? ` · mejor ronda: <b>${d.best_brier.toFixed(3)}</b>` : ""}</p>` : `<p class="muted">Juega tu primera ronda para ver tu curva. La mayoría de la gente empieza con exceso de confianza: los puntos quedan por debajo de la diagonal.</p>`}
      </div>
    </div>

    <h3 class="section-title">${ico("scroll")} Las técnicas que entrena</h3>
    <div class="play-grid">
      ${mods.map(({ mod, pillar }) => `
        <button class="play-tile" style="--tc:${esc(pillar.color || "#9b6bff")}" data-cal-mod="${esc(mod.id)}">
          <span class="t-ico">${ico(mod.icon)}</span>
          <span><span class="t-name">${esc(mod.title)}</span><br><span class="t-sub">${esc((mod.essence || "").slice(0, 90))}…</span></span>
        </button>`).join("")}
    </div>
  `;
  document.getElementById("cal-start").onclick = () => {
    sfx("click");
    calRun = { ids: calPickRound(), i: 0, answers: [], pick: null, revealed: false, done: false };
    renderCalibView(ws);
  };
  ws.querySelectorAll("[data-cal-mod]").forEach(el => {
    el.onclick = () => { sfx("click"); go("module", { activeModuleId: el.dataset.calMod, expandedPillar: findModule(el.dataset.calMod).pillar.id }); };
  });
}

function calQuestion(ws) {
  const q = CAL_BANK.find(x => x.id === calRun.ids[calRun.i]);
  const cat = CAL_CATS[q.c];
  const last = calRun.answers[calRun.answers.length - 1];
  const showing = calRun.revealed && last;
  const pts = calRun.answers.reduce((s, a) => s + a.pts, 0);
  ws.innerHTML = `
    <div class="cal-top">
      <span class="level-pill">${ico(cat.icon)} ${esc(cat.name)}</span>
      <span class="muted small">Afirmación ${calRun.i + 1} de ${calRun.ids.length} · puntos: <b class="${pts < 0 ? "cal-neg" : ""}">${pts > 0 ? "+" : ""}${pts}</b></span>
    </div>
    <div class="mem-lvbar cal-progress"><i style="width:${(calRun.i + (showing ? 1 : 0)) / calRun.ids.length * 100}%"></i></div>
    <div class="card cal-card">
      <p class="cal-statement">${esc(q.s)}</p>
      ${showing ? `
        <div class="cal-reveal ${last.ok ? "ok" : "bad"}">
          <div class="cal-reveal-head">
            <b>${last.ok ? "Acertaste" : "Fallaste"}</b>: es <b>${q.t ? "VERDADERA" : "FALSA"}</b>.
            Dijiste ${last.pick ? "verdadera" : "falsa"} al ${last.c} % →
            <span class="cal-pts ${last.pts < 0 ? "neg" : ""}">${last.pts > 0 ? "+" : ""}${last.pts}</span>
          </div>
          <p>${esc(q.e)}</p>
          ${!last.ok && last.c >= 90 ? `<p class="muted small">${ico("warning")} Estabas muy seguro y fallaste: justo lo que este juego enseña a detectar. ¿En qué te basaste?</p>` : ""}
          ${last.ok && last.c === 50 ? `<p class="muted small">${ico("bulb")} Acertaste diciendo «ni idea»: quizá sabías más de lo que creías.</p>` : ""}
        </div>
        <button class="btn-primary" id="cal-next">${calRun.i + 1 < calRun.ids.length ? `${ico("check")} Siguiente` : `${ico("chart")} Ver mi calibración`}</button>
      ` : `
        <p class="muted small">1. ¿Verdadera o falsa? <span class="cal-keys">(teclas V / F)</span></p>
        <div class="cal-tf">
          <button class="cal-choice ${calRun.pick === true ? "active" : ""}" data-pick="1">${ico("check")} Verdadera</button>
          <button class="cal-choice ${calRun.pick === false ? "active" : ""}" data-pick="0">${ico("cross")} Falsa</button>
        </div>
        <p class="muted small">2. ¿Cuánto de seguro estás? <span class="cal-keys">(teclas 1–6)</span></p>
        <div class="cal-conf ${calRun.pick === null ? "disabled" : ""}">
          ${CAL_LEVELS.map(v => `<button class="cal-level" data-conf="${v}" ${calRun.pick === null ? "disabled" : ""}><b>${v} %</b><small>${v === 50 ? "ni idea" : v === 100 ? "lo sé seguro" : v >= 80 ? "bastante" : "algo"}</small></button>`).join("")}
        </div>
      `}
    </div>
    <p class="muted small cal-foot">${ico("bulb")} Pregunta clave: si dijeras este número 10 veces, ¿cuántas acertarías?</p>
  `;
  const next = document.getElementById("cal-next");
  if (next) {
    next.onclick = () => {
      sfx("click");
      calRun.i += 1;
      calRun.pick = null;
      calRun.revealed = false;
      if (calRun.i >= calRun.ids.length) calFinish();
      renderCalibView(ws);
    };
    document.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next.click(); } };
    return;
  }
  const choose = (val) => { sfx("click"); calRun.pick = val; calQuestion(ws); };
  ws.querySelectorAll("[data-pick]").forEach(b => { b.onclick = () => choose(b.dataset.pick === "1"); });
  const answer = (btn, conf) => {
    if (calRun.pick === null) return;
    const ok = calRun.pick === q.t;
    const pts = calPoints(conf, ok);
    calRun.answers.push({ id: q.id, pick: calRun.pick, c: conf, ok, pts });
    calRun.revealed = true;
    reward(ok, btn, { base: 4 });
    calQuestion(ws);
  };
  ws.querySelectorAll("[data-conf]").forEach(b => { b.onclick = () => answer(b, Number(b.dataset.conf)); });
  document.onkeydown = (e) => {
    if (e.target && /input|textarea/i.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === "v") choose(true);
    else if (k === "f") choose(false);
    else if (/^[1-6]$/.test(k) && calRun.pick !== null) {
      const v = CAL_LEVELS[Number(k) - 1];
      answer(ws.querySelector(`[data-conf="${v}"]`), v);
    }
  };
}

async function calFinish() {
  const d = calData();
  const st = calStats(calRun.answers);
  const score = calRun.answers.reduce((s, a) => s + a.pts, 0);
  const xp = 15 + Math.max(0, Math.round(score / 2));
  calRun.done = true;
  calRun.score = score;
  calRun.xp = xp;
  calRun.prevBest = d.best_brier;
  d.rounds += 1;
  d.answers = [...d.answers, ...calRun.answers.map(a => ({ c: a.c, ok: a.ok }))].slice(-500);
  d.seen = [...new Set([...d.seen, ...calRun.ids])];
  if (d.best_brier === null || st.brier < d.best_brier) d.best_brier = Math.round(st.brier * 1000) / 1000;
  state.progress.game.bonus_xp += xp;
  track("calib");
  await persistProgress();
  toast("Ronda de calibración", `Brier ${st.brier.toFixed(3)} · +${xp} XP`, "quest", "cal_game");
}

function calSummary(ws) {
  const st = calStats(calRun.answers);
  const all = calStats(calData().answers);
  const newBest = calRun.prevBest !== null && st.brier < calRun.prevBest;
  const worst = calRun.answers.filter(a => !a.ok).sort((a, b) => b.c - a.c)[0];
  const worstQ = worst && CAL_BANK.find(q => q.id === worst.id);
  ws.innerHTML = `
    <section class="mem-hero">
      <div class="mem-hero-ico">${ico("cal_game")}</div>
      <div>
        <span class="level-pill">Ronda terminada · ${st.hits}/${st.n} aciertos · +${calRun.xp} XP</span>
        <h2>Puntuación de Brier: ${st.brier.toFixed(3)} ${newBest ? `<span class="cal-best">${ico("trophy")} ¡tu mejor ronda!</span>` : ""}</h2>
        <p class="cal-verdict">${esc(calVerdict(st))}</p>
      </div>
    </section>
    <div class="grid-2 grid-even">
      <div class="card">
        <h3>${ico("chart")} Esta ronda</h3>
        ${calChart(st)}
        ${calBucketTable(st)}
        <p class="muted small">Puntos de calibración: <b class="${calRun.score < 0 ? "cal-neg" : ""}">${calRun.score > 0 ? "+" : ""}${calRun.score}</b> · seguridad media ${Math.round(st.avgConf)} % · aciertos ${Math.round(st.acc)} %.</p>
      </div>
      <div class="card">
        <h3>${ico("bulb")} Qué significa</h3>
        <ul class="cal-rules">
          <li><b>Brier</b>: 0 es perfecto; 0,25 es lo que sacarías diciendo siempre 50 %. Por debajo de 0,15 es muy bueno; por encima de 0,25, tu seguridad te está engañando.</li>
          <li>Si tus puntos quedan <b>por debajo de la diagonal</b>, estás más seguro de lo que aciertas (exceso de confianza). Por encima, te subestimas.</li>
          <li>En la vida real, esto decide cuándo actuar: con exceso de confianza acusas o arriesgas demasiado pronto; con falta de confianza, no actúas cuando deberías.</li>
        </ul>
        ${worstQ ? `<div class="cal-worst"><b>${ico("warning")} Tu fallo más caro</b> (dijiste ${worst.c} %):<br>«${esc(worstQ.s)}»<br><span class="muted small">${esc(worstQ.e)}</span></div>` : `<p class="cal-verdict">${ico("star")} Ningún fallo en esta ronda.</p>`}
        ${all && all.n > st.n ? `<p class="muted small">Con todas tus rondas (${all.n} respuestas): Brier ${all.brier.toFixed(3)}. ${esc(calVerdict(all))}</p>` : ""}
      </div>
    </div>
    <div class="row-actions">
      <button class="btn-primary" id="cal-again">${ico("repeat")} Otra ronda</button>
      <button class="btn-secondary" id="cal-home">${ico("chart")} Ver mi curva total</button>
      <button class="btn-secondary" id="cal-mod">${ico("l_confidence")} Repasar la técnica</button>
    </div>
  `;
  document.onkeydown = null;
  document.getElementById("cal-again").onclick = () => {
    sfx("click");
    calRun = { ids: calPickRound(), i: 0, answers: [], pick: null, revealed: false, done: false };
    renderCalibView(ws);
  };
  document.getElementById("cal-home").onclick = () => { sfx("click"); calRun = null; renderCalibView(ws); };
  document.getElementById("cal-mod").onclick = () => { sfx("click"); calRun = null; go("module", { activeModuleId: "l_confidence", expandedPillar: "l_method" }); };
}
