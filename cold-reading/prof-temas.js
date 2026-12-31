/* ---------- El profesor dentro de cada tema ----------
   Debajo de cada pantalla de contenido aparece un bloque para preguntarle al profesor: unas preguntas listas para ese tema
   y un cuadro para escribir la tuya. También hay enlaces «Profundizar» en cada freno, letra, historia e idioma (data-ask).
   ptRich completa el tema que arma mxTopic o miTopic con ejemplos, cuidados y fuentes (facts) y con sus preguntas (qs).
   Cada pregunta: { label, icon, ask, local }. «local» es lo que lee si no hay clave de la IA; sin clave solo salen las que lo tienen.
   own: true = el tema no sale de los cerebros (SPEC, frenos, fe): la fuente es lo que dice la app. faith: true = parte de fe. */

const PT_EV = { N1: "Esto está bien estudiado: hay varios estudios serios que lo apoyan.", N2: "Hay algunos estudios a favor. Funciona en muchas personas, no en todas.", N3: "Es una práctica útil con poca prueba directa. Pruébala y mira qué te pasa a ti.", N4: "Esto es una idea, no algo probado. Tómala como una imagen para pensar." };
/* Pantallas donde el bloque estorba: retos contra el reloj o con respuesta, y las que ya son un chat. Ahí queda el botón flotante. */
const PT_OFF = new Set(["daily", "surprise", "challenges", "flash", "silent", "boss", "ai", "search", "brains"]);
const PT_OWN_L = ["n10", "n11", "n12", "n13"], PT_OWN_T = ["spec", "cuadrospec", "gestodia", "buscafreno"];

function ptQ(label, icon, ask, local) { return { label, icon, ask, local: local || null }; }
function ptCase(n) { return ptQ("Aplícalo a mi caso", "target", `Quiero aplicar «${n}» a algo mío. Hazme una sola pregunta para entender mi caso, espera mi respuesta y después dame un solo paso concreto.`); }
function ptEasy(n, local) { return ptQ("Explícamelo más fácil", "bulb", `Explícame «${n}» como si tuviera 12 años, con una comparación de la casa o de la calle.`, () => local); }
function ptProof(n, ev, src) { return ptQ("¿Qué tan probado está?", "l_source_grading", `¿Qué tan probado está lo de «${n}»? Dime qué parte tiene estudios, cuál es práctica y qué no se debe prometer. Usa solo las fuentes de la lección.`, () => `${PT_EV[String(ev).slice(0, 2)] || ""} ${src?.length ? `Se apoya en: ${src.join("; ")}.` : ""}`); }
function ptOther(n, list) { const L = (list || []).filter(Boolean); return ptQ("Otro ejemplo", "sparkles", `Dame un ejemplo nuevo y cotidiano de «${n}», contado como una historia corta. Que no sea ninguno de los que ya están en la lección.`, L.length ? () => L[Math.floor(Math.random() * L.length)] : null); }
function ptPair(x) { return Array.isArray(x) ? `${miDot(x[0])} ${x[1]}` : x; }

/* Temas de las pantallas que antes caían en la portada del módulo. */
function ptMore(kind, id) {
  const T = (key, title, icon, say, more) => ({ color: MX_COLOR, pillar: state.curriculum.pillars.find(p => p.id === "reprog") || null, rule: MX_RULE, key: `x:${key}`, title, icon, say, ...more });
  if (kind === "p") {
    const p = MX_PARTS.find(x => x.id === id), L = p && MX.filter(l => l.part === id);
    return p ? T(`p-${id}`, p.n, p.icon, [`Esta parte se llama ${miDot(miUncap(p.n))} ${p.d}`, `Tiene ${L.length} lecciones: ${L.map(l => miUncap(l.n)).join("; ")}.`, "¿Qué te gustaría entender mejor?"], { facts: L.map(l => `${miDot(l.n)} ${l.idea}`), qs: [
      ptQ("¿Por dónde empiezo?", "compass", `¿Por dónde me recomiendas empezar en «${p.n}»? Hazme antes una pregunta para saber qué busco.`, () => `Empieza por la primera lección: ${miDot(miUncap(L[0].n))} ${L[0].idea}`),
      ptCase(p.n),
      ptQ("Resúmeme esta parte", "scroll", `Resúmeme «${p.n}» en las tres ideas que más cambian la vida diaria.`, () => L.slice(0, 3).map(l => `${miDot(l.n)} ${l.idea}`).join(" "))] }) : null;
  }
  if (kind === "tool" && MX_TOOLS[id]) {
    const t = MX_TOOLS[id];
    return T(`tool-${id}`, t.n, t.icon, [`Esta herramienta se llama ${miDot(miUncap(t.n))} ${t.d}`, "Hazla con algo tuyo, sin buscar que quede perfecta.", "¿Con qué parte te ayudo?"], { qs: [
      ptQ("¿Cómo la uso?", "map", `Explícame para qué sirve «${t.n}» (${t.d}) y cómo usarla hoy en tres pasos.`, () => `${t.d} Empieza con algo pequeño y vuelve mañana a mirarlo.`),
      ptQ("Ayúdame a llenarla", "notebook", `Ayúdame a llenar «${t.n}» con algo mío. Hazme una pregunta a la vez y espera mi respuesta.`)] });
  }
  if (kind === "gym") {
    const [g, k] = String(id || "").split("-"), grp = MX_GYM.find(x => x.id === g), e = grp?.L[k];
    if (e) return T(`gym-${id}`, e[0], grp.icon, [`Este ejercicio se llama ${miDot(miUncap(e[0]))} ${e[2]}`, "¿Qué duda tienes?"], { qs: [
      ptEasy(e[0], e[2]),
      ptQ("¿Para qué sirve?", "question", `¿Para qué sirve el ejercicio «${e[0]}» (${e[2]}) y en qué momento del día me conviene?`),
      ptQ("¿Y si me cuesta?", "ladder", `Me cuesta el ejercicio «${e[0]}» (${e[2]}). Dame una versión más fácil.`)] });
    return T("gym", "Gimnasio de la mente", "stopwatch", ["Aquí hay ejercicios de uno a diez minutos.", ...MX_GYM.map(x => `${miDot(x.n)} ${x.L.map(y => miUncap(y[0])).join("; ")}.`), "¿Qué quieres entrenar?"], { qs: [
      ptQ("¿Cuál me sirve hoy?", "compass", "¿Cuál ejercicio del gimnasio me sirve hoy? Hazme una pregunta sobre cómo estoy y recomiéndame uno por su nombre."),
      ptQ("Hazme una rutina", "calendar", "Hazme una rutina de cinco minutos al día para esta semana con ejercicios de este gimnasio, por su nombre."),
      ptQ("¿Cada cuánto lo hago?", "stopwatch", "¿Cada cuánto me conviene hacer estos ejercicios?", () => "Poquito y seguido. Uno al día vale más que diez el domingo. Escoge uno corto y pégalo a algo que ya haces, como el café.")] });
  }
  if (kind === "mundo") return T("mundo", "Manifestar en todos los idiomas", "globe", ["Cada cultura lo dice con otras palabras, y lo que sirve se repite: imaginar, mirar lo que frena, decidir, hacer y medir.", ...MX_WORLD.flatMap(g => g.L.map(x => `${x[0]}, ${x[1]}: ${x[3]} Te llevas: ${x[4]}${x[5] ? ` Ojo: ${x[5]}` : ""}`)), "¿Cuál quieres entender mejor?"], { qs: [
    ptQ("¿Qué tienen en común?", "globe", "¿Qué tienen en común todas estas formas de manifestar, y en qué se diferencian?", () => "Se repiten cinco cosas: imagina, choca con lo que te frena, decide cuándo y dónde, haz una pieza hoy y mide."),
    ptQ("¿Cuál tiene estudios?", "l_source_grading", "¿Cuáles de estas formas tienen estudios detrás y cuáles no?", () => MX_WORLD[0].L.map(x => `${x[1]}: ${x[5]}`).join(" ")),
    ptQ("Una para mí", "target", "Recomiéndame una de estas para lo que quiero. Pregúntame primero qué es.")] });
  if (kind === "libros") return T("libros", "Textos que hablan de la mente", "scroll", ["Son resúmenes de textos antiguos y de hoy, con lo que sirve y lo que no.", ...MX_BOOKS.map(b => `${b.n}, ${b.who}: ${b.idea} ${b.use}${b.care ? ` Ojo: ${b.care}` : ""}`), "¿De cuál te hablo?"], { qs: [
    ptQ("¿Con cuál empiezo?", "compass", "¿Con cuál de estos textos me conviene empezar? Pregúntame primero qué estoy viviendo.", () => `Empieza por este: ${MX_BOOKS[0].n}. ${MX_BOOKS[0].idea} ${MX_BOOKS[0].use}`),
    ptQ("La idea que se repite", "brain", "¿Qué idea se repite en casi todos estos textos?")] });
  if (kind === "trucos" || kind === "botin") return T("trucos", TR_NAME, TR_ICON, ["Aquí los trucos doblan lo que sí se deja doblar: tu atención, tus costumbres, el tiempo y los acuerdos.", ...TR_RULES.map(ptPair), "Dime qué te pasa y te digo qué código probar."], { facts: TRUCOS.map(t => `${t.code} (${t.n}): ${t.get}`), qs: [
    ptQ("¿Cuál código me sirve?", "search", "Pregúntame en una frase qué me está pasando y recomiéndame un solo código por su nombre."),
    ptQ("¿Qué es un NPC?", "question", "¿Qué quiere decir aquí vivir como un NPC y cómo se sale de ahí? Recuerda que es una imagen de juego.", () => "Es una imagen de juego: vivir en automático, con las mismas frases y las mismas rutas. Se sale escogiendo una cosa pequeña a propósito. Las demás personas son reales, igual que tú."),
    ptQ("¿Por dónde empiezo?", "compass", "Soy nuevo en el Modo jugador. Dame el orden de los tres primeros códigos y por qué.")] });
  if (kind === "reto") return T("reto", "De NPC a jugador en 21 días", "ladder", ["Son veintiún días con una acción corta cada uno: ver, romper y crear.", ...MX_21.map((x, i) => `Día ${i + 1}: ${x[1]}`), "¿En qué día vas?"], { qs: [
    ptQ("¿Y si fallo un día?", "heart", "Fallé un día del reto de 21 días. ¿Qué hago?", () => "Nada se rompe. Haz mañana el que seguía, sin doblar la tarea."),
    ptCase("el reto de 21 días")] });
  if (kind === "taller" || kind === "retos") {
    const tl = kind === "taller", L = tl ? [...tlPub(MX_TALLER), ...MX_ESC] : tlPub(MX_RETOS);
    return T(kind, tl ? "Taller de práctica" : "Desafíos", tl ? "notebook" : "flag", [tl ? "Aquí lees una situación, respondes con tus palabras y después comparas." : "Aquí hay desafíos de uno, tres y siete días. Haz uno a la vez.", ...L.map(x => `${miDot(x.n)} ${x.d}`), "¿Cuál quieres?"], { qs: [
      ptQ("¿Cuál hago hoy?", "compass", "Recomiéndame uno de esta lista por su nombre. Pregúntame antes qué quiero mejorar.", () => { const x = L[Math.floor(Math.random() * L.length)]; return `Prueba este: ${miDot(miUncap(x.n))} ${x.d}`; }),
      ptQ("Invéntame uno", "dice", tl ? "Invéntame una situación nueva para responder, como las de esta lista. Espera mi respuesta y corrígeme." : "Invéntame un desafío corto y seguro para hoy, como los de esta lista.")] });
  }
  return null;
}

/* Preguntas de un módulo completo. */
function ptPillarQs(p) {
  const a = p.modules[0], n = shortName(p);
  return [ptQ("¿Por dónde empiezo?", "compass", `¿Por dónde me recomiendas empezar en «${n}»? Hazme antes una pregunta para saber qué busco.`, () => `Empieza por ${miDot(a.title)} ${a.essence || ""}`),
    ptQ("¿Cuál técnica me sirve?", "target", `Te voy a contar algo que me pasa y me dices cuál técnica de «${n}» me sirve. Pregúntame qué es. Las técnicas son: ${p.modules.map(m => m.title).join("; ")}.`),
    ptQ("¿Qué voy a aprender?", "books", `Explícame con palabras sencillas qué voy a poder hacer cuando termine «${n}».`, () => `${p.description || ""} Las primeras son: ${p.modules.slice(0, 3).map(m => miDot(m.title)).join(" ")}`),
    ptQ("Hazme un plan", "calendar", `Hazme un plan de una semana con las primeras técnicas de «${n}», diez minutos al día.`)];
}

/* Las demás pantallas. Si hay un plan, un test, un «lo necesito ahora» o un personaje abierto, el tema es ese. */
function ptView(t) {
  const v = t.key.slice(2), n = t.title, T = (id, title, icon, say, qs, rule) => ({ ...t, key: `${t.key}:${id}`, title, icon, say: [...say.filter(Boolean), "¿Qué duda tienes?"], qs, rule });
  const now = v === "now" && PL_NOW.find(x => x.id === state.nowOpen);
  if (now) return T(now.id, now.t, now.icon, [`Haz esto ahora. ${now.do.join(" ")}`, `Puedes decir: ${now.say}`, now.no], [
    ptQ("Acompáñame paso a paso", "heart", `Me pasa esto ahora: «${now.t}». Acompáñame con un paso a la vez, frases muy cortas, y espera a que te diga que ya lo hice.`, () => now.do.map((x, i) => `Paso ${i + 1}. ${x}`).join(" ")),
    ptQ("¿Qué digo?", "hy_conversation_levels", `Me pasa esto: «${now.t}». Dame una frase corta para decir ahora mismo.`, () => now.say),
    ptQ("¿Qué no debo hacer?", "warning", `Me pasa esto: «${now.t}». ¿Qué no debo hacer en este momento?`, () => now.no)],
    "Puede estar pasándola mal: frases cortas, calma y un solo paso. Si hay peligro, violencia o ganas de hacerse daño, dile que llame ya a emergencias (Colombia 123; España 112 o 024).");
  const pl = v === "plans" && (plOf(state.planPick) || (!state.planList && plActive()?.p));
  if (pl) return T(pl.id, `Plan: ${pl.name}`, pl.icon, [`Este plan se llama ${miDot(miUncap(pl.name))} ${pl.get}`, "Son veintiún días: una semana para aprender, otra para usarlo con alguien y otra para hacerlo tuyo.", pl.note], [
    ptQ("¿Para qué me sirve?", "question", `¿Qué va a cambiar en mi día si hago el plan «${pl.name}»?`, () => pl.get),
    ptQ("¿Y si fallo un día?", "heart", `Fallé un día del plan «${pl.name}». ¿Qué hago?`, () => "No pasa nada: hoy haces el que sigue. Solo evita fallar dos días seguidos."),
    ptQ("Adáptalo a mi día", "target", `Adapta el plan «${pl.name}» a mi vida. Pregúntame primero a qué hora puedo y qué me lo complica.`)]);
  const ts = v === "tests" && tsOf(state.testOpen), last = ts && tsLast(ts.id);
  if (ts) return T(ts.id, `Test: ${ts.name}`, ts.icon, [`Este test te da esto: ${ts.get}`, `Mira estas áreas: ${ts.dims.map(d => `${d[1]}. ${d[2]}`).join(" ")}`], [
    ptQ("¿Cómo contesto bien?", "check", `¿Cómo contesto el test «${ts.name}» para que el resultado me sirva?`, () => "Contesta como eres un día cualquiera, no como te gustaría ser. No lo pienses mucho: la primera respuesta suele ser la buena. No hay respuestas malas."),
    ptQ("¿Qué mide?", "question", `¿Qué mide el test «${ts.name}» y qué no puede decir de mí?`, () => `Mira estas áreas: ${ts.dims.map(d => d[1]).join(", ")}. Es una foto de hoy, no un diagnóstico.`),
    ...(last ? [ptQ("Hablemos de mi resultado", "target", `Ya hice el test «${ts.name}». Pregúntame qué me salió más bajo y ayúdame a escoger un solo paso para esta semana.`)] : [])], "No diagnostiques: el test es una foto de hoy.");
  const dj = v === "dojo" && djOf(state.dojoOpen);
  if (dj) return T(dj.id, dj.n, dj.icon, [`${dj.scene} Tu meta: ${miUncap(dj.goal)}`, "Antes de pedir, pregunta. Cada personaje tiene algo que no te cuenta."], [
    ptQ("¿Cómo empiezo?", "compass", `¿Cómo empiezo la conversación «${dj.n}» con ${dj.who}? Dame una pista, sin hacerla por mí.`, () => "Empieza con una pregunta abierta: ¿qué es lo que más le preocuparía si dice que sí? Después escucha antes de pedir."),
    ptQ("Ayúdame a prepararla", "notebook", `Ayúdame a preparar la escena «${dj.n}». Pregúntame qué diría primero y mejóralo conmigo.`)], "Esta persona guarda un secreto que el alumno debe descubrir solo: no lo inventes ni lo adelantes. Da pistas sobre cómo preguntar.");
  return { ...t, qs: [
    ptQ(v === "home" ? "¿Por dónde empiezo?" : "¿Cómo funciona esto?", v === "home" ? "compass" : "question", v === "home" ? "Acabo de llegar a la app. Pregúntame qué quiero mejorar y dime a qué módulo entrar." : `Explícame cómo se usa «${n}» y para qué me sirve.`, () => t.say.slice(0, -1).join(" ")),
    ptQ("Úsalo en mi caso", "target", `Quiero sacarle provecho a «${n}» con algo mío. Hazme una sola pregunta y después dime qué hacer hoy.`),
    ptQ("Dame un truco", "bulb", `Dame un consejo que casi nadie conoce para aprovechar mejor «${n}».`, () => t.say[1] || t.say[0])] };
}

/* Añade al tema ejemplos, cuidados, fuentes y preguntas propias. */
function ptRich(t) {
  const [kind, id] = (state.miPage || "").split(":"), mind = miMind();
  if (mind && t.key === "x:inicio" && kind) t = ptMore(kind, id) || t;
  if (t.qs) return t;
  const n = t.title, l = mind && kind === "l" && mxOf(id), k = mind && kind === "tr" && mxTrick(id), c = t.key === `f:t-${id}` && miTec(id), f = /^f:(?!t-)/.test(t.key) && miOf(t.key.slice(2));
  if (l) {
    const best = l.sc.o.find(o => o[1] === 2), E = MX_EJ[id].map(ptPair);
    return { ...t, own: PT_OWN_L.includes(id), facts: [...E.map(x => `Ejemplo. ${x}`), `Para decidir: ${l.sc.q} La mejor opción: ${best[0]} ${best[2]}`, ...l.ap.map(ptPair), ...MX_DES[id].map(x => `Desafío: ${x}`), `Evidencia ${l.ev}. Fuentes: ${l.src.join("; ")}`], qs: [
      ptEasy(n, `${l.idea} ${l.ex}`), ptCase(n), ptOther(n, E),
      ptQ("¿Y si no me funciona?", "l_after_action", `Probé «${n}» y no me funcionó. Pregúntame qué hice exactamente y ayúdame a ver qué ajustar.`),
      ptProof(n, l.ev, l.src)] };
  }
  if (k) return { ...t, facts: [...(TR_EJ[id] || []).map(x => `Ejemplo. ${x}`), ...k.up.map(x => `Subirle el nivel: ${ptPair(x)}`), `Evidencia ${k.ev}. Fuentes: ${[].concat(k.src).join("; ")}`], qs: [
    ptQ("¿Por qué funciona?", "brain", `¿Por qué funciona el truco «${n}»? Explícamelo sencillo.`, () => k.why), ptCase(n), ptOther(n, TR_EJ[id]),
    ptQ("¿Cuándo no usarlo?", "warning", `¿Cuándo no debo usar el truco «${n}»?`, () => k.lim), ptProof(n, k.ev, [].concat(k.src))] };
  if (c) return { ...t, own: PT_OWN_T.includes(id), facts: [`Cuándo: ${c.when}`, `Frase: ${c.say}`, `Ejemplo. ${c.ex}`, MT_EJ[id] && `Ejemplo. ${MT_EJ[id]}`, `Evidencia ${c.ev}. Fuentes: ${c.src.join("; ")}`].filter(Boolean), qs: [
    ptEasy(n, `${c.w} ${c.why}`),
    ptQ("Guíame paso a paso", "map", `Guíame en «${n}» con algo mío. Un paso a la vez: dime el primero, espera mi respuesta y sigue.`),
    ptOther(n, [c.ex, MT_EJ[id]]),
    ptQ("¿Y si no me sale?", "ladder", `Intenté «${n}» y no me sale. Pregúntame en qué paso me quedé y dame una versión más fácil.`),
    ptQ("¿Cuándo no usarla?", "warning", `¿Cuándo no debo usar «${n}»?`, () => c.no), ptProof(n, c.ev, c.src)] };
  if (f) {
    const E = (MD_EJ[f.id] || []).map(ptPair);
    return { ...t, facts: [`De dónde viene: ${f.root}`, `Cómo se esconde: ${f.hide.join(" ")}`, ...E.map(x => `Ejemplo. ${x}`), ...(MD_DES[f.id] || []).map(x => `Desafío: ${x}`), `Cuándo pedir ayuda: ${f.help}`], qs: [
      ptQ("Ayúdame con mi caso", "target", `Quiero hablar de mi caso con «${n}». Hazme una sola pregunta, escucha y dame un paso pequeño.`),
      ptQ("¿De dónde viene?", "search", `¿De dónde suele venir «${n}»? No me diagnostiques.`, () => f.root), ptOther(n, E),
      ptQ("¿Por dónde empiezo hoy?", "compass", `¿Qué hago hoy, en diez minutos, para empezar a transformar «${n}»?`, () => `Empieza por este paso: ${miDot(miUncap(f.route[0][1]))} ${f.route[0][2]}`),
      ptQ("¿Cuándo pido ayuda?", "heart", `¿Cómo sé si con «${n}» necesito ayuda de un profesional?`, () => f.help)] };
  }
  if (t.key === "x:spec") return { ...t, own: true, facts: [...MX_SPEC.map(s => `${s.l}. Ejemplo: ${s.ej} Qué enseñaba ella: ${s.ella} Qué dicen los estudios: ${s.aj}`), ...MX_HADSELL.si.map(x => `Documentado: ${x}`), ...MX_HADSELL.no.map(x => `No comprobado: ${x}`)], qs: [
    ptQ("Ayúdame a hacer mi SPEC", "crown", "Ayúdame a hacer mi SPEC. Vamos letra por letra: hazme la pregunta de la S, espera mi respuesta, ayúdame a dejarla exacta y sigue con la P."),
    ptQ("¿Cómo espero sin angustia?", "stopwatch", "En la letra E, ¿cómo espero sin angustiarme y sin quedarme quieto?", () => `${MX_SPEC[2].r} ${MX_SPEC[2].st.join(" ")}`),
    ptQ("¿Es ley de la atracción?", "question", "¿En qué se parece y en qué se diferencia SPEC de la ley de la atracción? ¿Qué tiene estudios y qué no?", () => "Se parecen en imaginarlo ya hecho. La diferencia es que aquí también te mueves: escoges algo exacto, das el paso de mañana y haces un gesto cada día. Que el pensamiento atraiga cosas no tiene pruebas. Tener una meta clara y mirar tu avance, sí."),
    ptQ("¿Y si depende de otra persona?", "hy_assumed_rapport", "¿Qué hago con mi SPEC si lo que quiero lo decide otra persona?", () => MX_SP_TIP["Otra persona"]),
    ptQ("¿Quién fue Helene Hadsell?", "scroll", "Cuéntame quién fue Helene Hadsell: qué está documentado y qué no.", () => [...MX_HADSELL.si, "Y esto no está comprobado.", ...MX_HADSELL.no].join(" "))] };
  if (t.key === "x:frenos") return { ...t, own: true, qs: [
    ptQ("Encuentra mi freno", "search", "Ayúdame a encontrar mi freno. Hazme hasta tres preguntas, una por una, y al final dime cuál de la lista puede ser y qué hago hoy."),
    ptQ("¿Un mal pensamiento lo daña?", "brain", "Tuve un pensamiento negativo sobre lo que quiero. ¿Ya lo dañé?", () => MX_NOFRENA.slice(0, 3).map(ptPair).join(" ")),
    ptQ("¿Cómo dejo de apretar?", "stopwatch", "Reviso todo el día si ya llegó. ¿Cómo aflojo sin dejar de hacer mi parte?", () => { const x = MX_FRENOS.find(y => y[0] === "apretar"); return `${x[4]} ${x[5]}`; }),
    ptQ("Hice todo y no llega", "heart", "Hice todo bien y no llega. ¿Qué hago ahora?", () => "A veces hay suerte, otras personas y cosas injustas. No es que lo hayas deseado mal. Mira qué dependía de ti y decide con fecha: sigues, giras o sueltas.")] };
  const v = /^x:fe:/.test(t.key) && fvOf(t.key.slice(5));
  if (v) {
    const L = FE_VERSES.filter(x => x[1] === v[1]), nx = L[(L.indexOf(v) + 1) % L.length];
    return { ...t, own: true, faith: true, qs: [
      ptEasy(v[2], v[4]),
      ptQ("¿Cómo lo vivo en mi caso?", "target", `Quiero vivir ${v[2]} en algo que me pasa hoy. Hazme una sola pregunta y después dame un acto pequeño y honesto.`),
      ptQ("¿Qué pasaba cuando se escribió?", "scroll", `¿Quién habla en ${v[2]}, a quién y qué pasaba? Si no estás seguro de un dato, dilo.`),
      ptQ("Otro pasaje parecido", "books", `Dime otro pasaje de esta app que ayude con lo mismo que ${v[2]} y por qué. Los de este tema son: ${L.map(x => `${x[2]} («${x[3]}»)`).join("; ")}.`, () => `Mira también ${nx[2].replace(":", ", ")}. ${nx[3]} ${nx[4]}`),
      ptQ("¿Cómo lo memorizo?", "brain", `Ayúdame a aprenderme ${v[2]} de memoria con un truco sencillo.`, () => "Léelo dos veces en voz alta. Tapa algunas palabras y dilo completo. Después tápalo todo. Repásalo mañana y dentro de una semana.")] };
  }
  if (t.key === "x:fe") return { ...t, own: true, faith: true, qs: [
    ptQ("¿Qué pasaje me sirve?", "scroll", "¿Qué pasaje me sirve para lo que estoy viviendo? Pregúntame primero qué es y recomiéndame uno de los de la app, con su técnica."),
    ptQ("¿Y si no me responde?", "stopwatch", "Llevo tiempo pidiendo y no veo respuesta. ¿Qué dice la Biblia de eso, sin echarme la culpa?", () => ptPair(FE_CARE[1])),
    ptQ("¿Está mal querer cosas?", "gift", "¿Está mal pedirle a Dios cosas materiales?", () => FE_HEART[1].slice(0, 2).join(" ")),
    ptQ("¿Qué me toca a mí?", "compass", "¿Cuál es mi parte y cuál la de Dios cuando pido algo?", () => ptPair(FE_IDEAS[4])),
    ptQ("Ayúdame a pedir claro", "rp_sanctuary", "Ayúdame a escribir una petición clara y honesta con mis palabras. Pregúntame qué necesito y cuál va a ser mi parte.")] };
  const w = mind && { tal: MX_TALLER, esc: MX_ESC, rt: MX_RETOS }[kind]?.find(x => x.id === id);
  if (w) {
    const own = !!w.fe;
    if (kind === "tal") return { ...t, own, faith: own, facts: w.L.map(([a, b]) => `Situación: ${a} Posible respuesta: ${b}`), qs: [
      ptQ("Dame otra situación", "dice", `Dame una situación nueva para practicar «${n}» (${w.q}). Espera mi respuesta y revísala con esto: ${w.ck.join("; ")}.`, () => { const x = w.L[Math.floor(Math.random() * w.L.length)]; return `${x[0]} Piensa tu respuesta. Una posible sería: ${x[1]}`; }),
      ptQ("Usa algo mío", "target", `Quiero practicar «${n}» con algo que me pasa. Pregúntame qué es y ayúdame a decirlo mejor.`),
      ptQ("¿Qué la hace buena?", "check", `¿Qué hace buena una respuesta en «${n}»?`, () => `Tres cosas. ${w.ck.map(miDot).join(" ")}`)] };
    if (kind === "esc") return { ...t, facts: w.L.map(x => `Pasa: ${x[0]} En automático: ${x[1]} Mejor: ${x[2]} Por qué: ${x[3]}`), qs: [
      ptQ("Practica conmigo", "hy_conversation_levels", `Haz tú de la otra persona en la escena «${n}» (${w.d}). Di solo su primera frase y espera la mía. Después de cada respuesta mía, dime en una frase qué estuvo bien y sigue la escena.`),
      ptQ("¿Por qué funciona?", "brain", `¿Por qué funcionan mejor las respuestas de jugador en «${n}»?`, () => w.L.map(x => x[3]).join(" ")),
      ptQ("En mi vida real", "target", `Tengo una conversación parecida a «${n}». Pregúntame con quién es y qué me preocupa, y ayúdame a preparar mi primera frase.`)] };
    return { ...t, own, faith: own, qs: [
      ptQ("¿Y si fallo un día?", "heart", `Fallé un día del desafío «${n}». ¿Qué hago?`, () => `No se rompe nada: sigue en el que ibas, sin doblar la tarea. ${w.lim || ""}`),
      ptQ("Adáptalo a mi vida", "target", `Adapta el desafío «${n}» a mi vida. Pregúntame primero cuánto tiempo tengo y qué se me hace difícil.`),
      ptQ("¿Para qué me sirve?", "question", `¿Para qué me sirve el desafío «${n}» y qué debo mirar mientras lo hago?`, () => `${w.d} Al final, contesta: ${w.win}`)] };
  }
  return { ...t, qs: [
    ptQ("¿Por dónde empiezo?", "compass", `¿Por dónde me recomiendas empezar en «${n}»? Hazme antes una pregunta para saber qué necesito.`, () => t.say.slice(1, 3).join(" ")), ptCase(n),
    ptQ("Explícame este módulo", "scroll", `Explícame para qué sirve «${n}» y qué puedo esperar, sin prometer de más.`, () => t.say.slice(0, 2).join(" "))] };
}

/* Un punto concreto de la pantalla: fr = freno, sp = letra, fi = enseñanza, fs = historia, fh = corazón, w = idioma, b = texto. */
function ptItem(ref) {
  const [k, id] = ref.split(":"), x = { fr: () => MX_FRENOS.find(f => f[0] === id), sp: () => MX_SPEC[id], fi: () => FE_IDEAS[id], fs: () => FE_STORIES[id], fh: () => FE_HEART[id], w: () => MX_WORLD.flatMap(g => g.L)[id], b: () => MX_BOOKS[id] }[k]?.();
  if (!x) return null;
  const [name, body] = k === "fr" ? [x[2], `${x[3]} ${x[4]} En cambio: ${x[5]}`]
    : k === "sp" ? [`${x.l}, ${miUncap(x.n)}`, `${x.r} ${x.st.join(" ")} ${x.ej} ${x.aj} Evita: ${miUncap(x.no)}`]
    : k === "fs" ? [x[0], `${x[1]} ${x[2]} (${x[3]})`]
    : k === "w" ? [`${x[1]} (${x[0]})`, `${x[3]} Te llevas: ${x[4]}${x[5] ? ` Ojo: ${x[5]}` : ""}`]
    : k === "b" ? [x.n.replace(/[«»]/g, ""), `${x.idea} ${x.use}${x.care ? ` Ojo: ${x.care}` : ""}`]
    : [x[0], `${x[1]} (${x[2]})`];
  return { shown: `Profundizar en «${name}»`, ask: `Quiero profundizar en esto: «${name}». Lo que dice la app: ${body} Explícamelo con más detalle, dame un ejemplo de la vida diaria y termina con algo que pueda hacer hoy.`, local: () => `${miDot(name)} ${body}` };
}
/* Hasta dos pantallas de la app que hablan de lo que se preguntó, para seguir por ahí. En la parte de fe, primero los pasajes.
   Las palabras se recortan («perdono» y «perdonar» buscan lo mismo) y se quitan las que no dicen de qué va la pregunta. */
const PT_SKIP = new Set("alguien algo cuando como para porque esta este esto esos cosas nada siempre mucho quiero quiere querer puede nuevo nueva otra otro otros hizo dijo mismo sobre desde hasta donde siento siente solo sola".split(" "));
function ptAlso(t, q) {
  const here = t.mod ? `mod:${t.mod.id}` : `view:${state.activeView}/${state.miPage || ""}`, fe = (r) => /^fe:v-/.test(r.entry.v?.page || "");
  const ws = srchNorm(q).split(/[^a-z0-9ñ]+/).filter(x => x.length > 3 && !PT_SKIP.has(x) && !(typeof BR_NOISE !== "undefined" && BR_NOISE.has(x))).map(x => x.slice(0, x.length > 8 ? 7 : x.length > 6 ? 6 : /[aei]r$/.test(x) ? x.length : Math.max(4, x.length - 1)));
  if (!ws.length) return [];
  const L = srchRun(ws.join(" ")).filter(r => r.key !== here && ["mod", "view"].includes(r.entry.type) && (r.entry.pillar?.id !== "sexual" || (t.pillar?.id === "sexual" && !pillarLocked(t.pillar))) && r.cover >= 0.6 && r.final >= (t.faith && fe(r) ? 4 : 9));
  if (t.faith) L.sort((a, b) => fe(b) - fe(a));
  return L.slice(0, 2).map(r => ({ e: r.entry, name: r.entry.mod ? r.entry.mod.title : r.entry.v.name }));
}
function ptDeepBtn(ref) { return `<button type="button" class="mi-link pt-deep" data-ask="${ref}">Profundizar con el profesor</button>`; }

/* ---------- El bloque ---------- */

function ptHidden(t) {
  const v = state.activeView, [kind] = (state.miPage || "").split(":");
  const ts = v === "tests" && tsOf(state.testOpen);
  return PT_OFF.has(v) || (v !== "fear" && v !== "mind" && !!t.pillar && pillarLocked(t.pillar)) || (ts && !state.testResult && !!tsRun(ts)) || (v === "module" && !!t.mod && prRunning(t.mod.id)) || ((v === "fear" || v === "mind") && (["test", "now"].includes(kind) || !!document.getElementById("mi-adult")));
}
function ptList(t) { return (t.qs || pfQuick(t).filter(q => !q.run && !q.follow)).filter(q => aiHasKey() || q.local).slice(0, 6); }

function ptPaint(t) {
  let el = document.getElementById("prof-ask");
  if (!el) {
    el = document.createElement("section");
    el.id = "prof-ask";
    el.className = "pt-ask";
    el.setAttribute("aria-label", "Pregúntale al profesor");
    document.getElementById("workspace").after(el);
    // Algunas pantallas cambian sin pasar por go(): al repintarse, se revisa el tema.
    new MutationObserver(() => ptPaint(pfTopic())).observe(document.getElementById("workspace"), { childList: true });
  }
  const hide = ptHidden(t), L = hide ? [] : ptList(t), S = hide ? {} : ptSeq(t);
  const sig = hide ? "" : [t.key, t.title, aiHasKey(), S.prev?.n, S.next?.n, ...L.map(q => q.label)].join("|");
  if (el.dataset.sig === sig) return; // no borra lo que se esté escribiendo
  el.dataset.sig = sig;
  el.hidden = hide;
  if (hide) { el.innerHTML = ""; return; }
  el.style.setProperty("--pc", t.color);
  el.innerHTML = `${t.key.startsWith("v:") ? "" : ptMoreHtml(t)}${t.key === "v:home" ? "" : ptNotesHtml(t)}<div class="pt-box"><div class="pt-top">${pfImg("happy")}<div><h3>¿Quieres profundizar?</h3><p>Pregúntale al profesor sobre <b>${esc(t.title)}</b>. Ya sabe qué estás mirando.</p></div></div>
    ${L.length ? `<div class="pt-qs">${L.map((q, i) => `<button type="button" data-ptq="${i}">${ico(q.icon)}<span>${esc(q.label)}</span></button>`).join("")}</div>` : ""}
    <form class="pt-form"><label for="pt-in">Tu pregunta</label><div><input id="pt-in" type="text" maxlength="500" autocomplete="off" placeholder="Lo que no te quedó claro"><button type="submit" class="btn-primary">Preguntar</button></div></form>
    ${aiHasKey() ? "" : `<p class="pt-key">Sin la clave de la IA te leo lo que dice la lección. Con tu clave gratis respondo cualquier pregunta y miramos tu caso. <button type="button" class="mi-link" data-ptkey>Poner mi clave</button></p>`}</div>${ptNavHtml(S)}`;
  el.querySelectorAll("[data-ptnav]").forEach(b => { b.onclick = () => { sfx("click"); (b.dataset.ptnav === "prev" ? S.prev : S.next).go(); }; });
  const more = el.querySelector("#pt-more-go");
  if (more) more.onclick = () => ptMoreAi(t, more, el.querySelector("#pt-more-out"));
  el.querySelectorAll("[data-ptq]").forEach(b => { b.onclick = () => { const q = L[b.dataset.ptq]; ptAsk({ shown: q.label, ask: q.ask, local: q.local, about: true }); }; });
  el.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const x = el.querySelector("#pt-in"), v = x.value.trim();
    if (!v) { x.focus(); return; }
    if (!PF.busy) x.value = "";
    ptAsk({ ask: v });
  };
  el.querySelectorAll("[data-ptkey]").forEach(k => { k.onclick = () => { sfx("click"); pfOpen("quiet"); document.querySelector("#prof-nokey button").click(); }; });
  ptNotesBind(el, t);
}

/* ---------- Lección anterior y siguiente ----------
   En los pilares, el orden del mapa (el mismo de «Siguiente técnica»); en Mente y Miedo, la lista de esa clase de página. */
function ptSeq(t) {
  const v = state.activeView, [k, id] = (state.miPage || "").split(":");
  let L = [], at = id;
  if (v === "module" && t.mod) {
    L = moduleOrder().map(x => ({ id: x.mod.id, n: prName(x.mod), go: () => go("module", { activeModuleId: x.mod.id, activePillar: x.pillar.id, expandedPillar: x.pillar.id }) }));
    at = t.mod.id;
  } else if (v === "fear" || v === "mind") {
    const src = { l: MX, tr: TRUCOS, t: miTecList(), m: v === "mind" ? MV : miFears(), tal: MX_TALLER, esc: MX_ESC, rt: MX_RETOS }[k] || [];
    L = src.map(x => ({ id: x.code || x.id, n: x.n, go: () => go(v, { miPage: `${k}:${x.code || x.id}` }) }));
  }
  const i = L.findIndex(x => x.id === at);
  return i < 0 ? {} : { prev: L[i - 1], next: L[i + 1] };
}
function ptNavHtml(S) {
  if (!S.prev && !S.next) return "";
  const b = (x, d) => x ? `<button type="button" class="pt-nav-${d}" data-ptnav="${d}"><small>${d === "prev" ? "← Lección anterior" : "Siguiente lección →"}</small><span>${esc(x.n)}</span></button>` : "<span></span>";
  return `<nav class="pt-nav" aria-label="Cambiar de lección">${b(S.prev, "prev")}${b(S.next, "next")}</nav>`;
}

/* ---------- Dame 5 ejemplos más con IA ----------
   Como en Charla: la IA crea 5 ejemplos nuevos del tema, cada uno con tres opciones para escoger la correcta.
   Las palabras de la estructura vienen entre [[ ]] y se resaltan (estrAi en ai.js). */
const PT_SEEN = {};
function ptMoreHtml(t) {
  return `<div class="pt-box pt-more"><div class="pt-top">${ico("sparkles")}<div><h3>Dame 5 ejemplos más con IA</h3><p>Ejemplos nuevos de <b>${esc(t.title)}</b>. En cada uno escoges la respuesta correcta.</p></div></div>
    ${aiHasKey() ? `<div><button type="button" class="btn-primary" id="pt-more-go">${ico("sparkles")} Dame 5 ejemplos más</button></div><div id="pt-more-out" class="pt-more-out" hidden></div>`
    : `<p class="pt-key">Con tu clave gratis de la IA puedes pedir 5 ejemplos más de esta lección. <button type="button" class="mi-link" data-ptkey>Poner mi clave</button></p>`}</div>`;
}
async function ptMoreAi(t, btn, out) {
  const seen = PT_SEEN[t.key] ||= [], f = t.mod ? prOf(t.mod.id)?.f || [] : [];
  btn.disabled = true;
  btn.innerHTML = `${ico("sparkles")} Creando…`;
  const ask = `Crea 5 ejemplos nuevos de «${t.title}», distintos entre sí y de los que ya trae la lección: trabajo, familia, pareja o amistad, calle, internet.${seen.length ? `\nNo repitas estos: ${seen.slice(-15).join(" | ")}` : ""}
Cada ejemplo es una situación corta de la vida real (1 a 3 frases, en español de Latinoamérica, de tú, sin nombres de personas reales) y una pregunta: qué decir, qué hacer o qué notar ahí. Da 3 opciones de largo parecido: la que aplica bien la técnica y dos errores típicos creíbles. Varía la posición de la correcta.
En la opción correcta, y en la situación si aparece, encierra entre [[ y ]] las palabras o frases de la estructura de la técnica, 1 a 3 trozos cortos${f.length ? `. La estructura de esta técnica es: ${f.join(" / ")}` : ""}.
Si la técnica sirve para influir, la correcta es ética: con respeto, sin engañar, presionar ni manipular. Si es una técnica de engaño o manipulación, los ejemplos enseñan a reconocerla y a defenderse.${t.pillar?.id === "sexual" ? "" : " Nada de contenido sexual."}
Devuelve SOLO un objeto JSON con la clave "items": un array de 5 objetos con "scenario", "question", "options" (array de 3 textos), "correct_index" (0, 1 o 2) y "explanation" (1 o 2 frases: por qué es la correcta).`;
  try {
    const d = await aiChat([{ role: "system", content: pfBase(t) }, { role: "user", content: ask }], { json: true, maxTokens: 3200, temperature: 0.7 });
    const items = (Array.isArray(d?.items) ? d.items : d?.scenario ? [d] : []).filter(x => x && x.scenario && Array.isArray(x.options) && x.options.length >= 2).slice(0, 5);
    if (!items.length) throw new AiError("Los ejemplos no vinieron completos. Pide otros.");
    seen.push(...items.map(x => String(x.scenario).replace(/\[\[|\]\]/g, "").slice(0, 90)));
    out.hidden = false;
    aiQuizPlay(out, items, { label: "Ejemplo de la IA", again: () => ptMoreAi(t, btn, out) });
    out.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (e) {
    out.hidden = false;
    out.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(e.message)}</p>`;
  }
  btn.disabled = false;
  btn.innerHTML = `${ico("sparkles")} Dame 5 ejemplos más`;
}

/* ---------- Tus apuntes ----------
   Cada tema (t.key) tiene su cuadro para escribir con tus palabras lo que entendiste. Se guarda solo, dentro del progreso
   (state.progress.apuntes, entra en el respaldo), y «Preguntar al profesor IA» lo lleva al chat para que lo revise. */
function ptNotesHtml(t) {
  const n = state.progress.apuntes?.[t.key];
  return `<div class="pt-box pt-notes"><div class="pt-top">${ico("notebook")}<div><h3>Tus apuntes</h3><p>Escribe con tus palabras lo que entendiste de <b>${esc(t.title)}</b>. Se guarda solo.</p></div></div>
    <textarea id="pt-note" rows="5" maxlength="4000" aria-label="Tus apuntes de ${esc(t.title)}" placeholder="Lo que entendí es que…">${esc(n?.t || "")}</textarea>
    <div class="pt-note-foot"><span class="pt-note-st" role="status">${n ? `Guardado el ${new Date(n.at).toLocaleDateString("es", { day: "numeric", month: "short" })}` : ""}</span>
    <button type="button" class="btn-primary" id="pt-note-ask">${ico("question")} Preguntar al profesor IA</button></div></div>`;
}
function ptNotesBind(el, t) {
  const box = el.querySelector("#pt-note");
  if (!box) return;
  const st = el.querySelector(".pt-note-st");
  box.oninput = () => {
    const all = state.progress.apuntes ||= {}, v = box.value;
    if (v.trim()) all[t.key] = { t: v, n: t.title, at: Date.now() }; else delete all[t.key];
    saveSoon();
    st.textContent = v.trim() ? "Guardado" : "";
  };
  el.querySelector("#pt-note-ask").onclick = () => {
    const v = box.value.trim();
    if (!v) { st.textContent = "Escribe primero lo que entendiste."; box.focus(); return; }
    ptAsk({ shown: `Mi apunte: ${v}`, about: true, long: true,
      ask: `Este es mi apunte de lo que entendí de «${t.title}», con mis palabras:\n«${v}»\nRevísalo como mi profesor: dime qué entendí bien, qué falta o está equivocado según la lección y tus fuentes, y dame una versión corregida de mi apunte en dos o tres frases. Termina con una sola pregunta corta para comprobar que lo entendí.`,
      local: () => `Para revisar tu apunte necesito tu clave gratis de la IA. Mientras tanto, compáralo con lo que dice la lección: ${(t.say || []).filter(x => x && !x.startsWith("¿")).slice(0, 4).join(" ")}` });
  };
}

/* Abre el panel y pregunta. about = la pregunta va del tema de la pantalla. */
function ptAsk({ ask, shown = "", local = null, about = false, long = false }) {
  sfx("click");
  miHush();
  pfOpen("quiet");
  if (PF.busy) { pfNote("Dame un segundo, estoy terminando la respuesta anterior."); return; }
  pfAsk(ask, { shown, local, topic: about, long });
}
