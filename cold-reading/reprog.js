/* Laboratorio de reprogramación (Pilar XVII).
   Agente de IA, seis tests orientativos, lienzo del alter ego en 7 etapas, programa de 6 semanas
   y ejercicios prácticos por niveles. Todo se guarda en progress.reprog. La clave de la IA sigue
   solo en este dispositivo (ai.js). */

const RP_COLOR = "#f5b93b";

/* ---------- Tests orientativos (preguntas propias; no son pruebas clínicas) ---------- */
/* good: true → puntuación alta es deseable; false → alta pide atención. r: ítem inverso. */
const RP_TESTS = [
  { id: "control", name: "¿Quién dirige tu vida?", icon: "pe_voss_calibrated", good: true, mod: "rp_locus",
    desc: "Dónde pones la causa de lo que te pasa: en ti o fuera de ti.",
    items: [
      { t: "Lo que consigo depende sobre todo de lo que hago." },
      { t: "Haga lo que haga, mi situación la deciden otros.", r: 1 },
      { t: "Cuando algo sale mal, busco qué parte puedo cambiar yo." },
      { t: "La suerte manda más que el esfuerzo en mi vida.", r: 1 },
      { t: "Si me pongo un objetivo concreto, suelo encontrar la forma de avanzar." },
      { t: "No vale la pena planificar porque siempre pasa algo.", r: 1 },
      { t: "Puedo mejorar mis ingresos con mis decisiones." },
      { t: "Mi economía depende del gobierno, del jefe o de la crisis, no de mí.", r: 1 }
    ],
    bands: ["Sueles poner la causa fuera de ti. Es comprensible si has vivido situaciones injustas, pero te deja con poco margen. Empieza por las preguntas que empoderan y las dos columnas.",
            "Mezclas las dos miradas. Fíjate en qué terrenos sientes control y en cuáles no: ahí está tu trabajo.",
            "Sueles sentir que diriges tu vida. Cuida no culparte de lo que de verdad no depende de ti."] },
  { id: "victim", name: "El papel de víctima", icon: "warning", good: false, mod: "rp_victim_map",
    desc: "Cuánto te atrapa el papel de víctima: rumiar, culpar y esperar que te reconozcan el daño.",
    items: [
      { t: "Siento que la vida es más injusta conmigo que con los demás." },
      { t: "Me cuesta dejar de pensar en lo que me hicieron." },
      { t: "Necesito que reconozcan el daño que me han hecho." },
      { t: "Cuando algo sale mal, casi siempre es por culpa de otros." },
      { t: "Cuando me pasa algo malo, pronto pienso en qué puedo hacer al respecto.", r: 1 },
      { t: "Me molesta que otros tengan éxito porque yo no tengo las mismas oportunidades." },
      { t: "Puedo reconocer mi parte en un conflicto sin sentirme atacado.", r: 1 },
      { t: "Contar mis problemas me da más atención que contar mis avances." }
    ],
    bands: ["El papel de víctima te atrapa poco. Sigue nombrando los daños reales cuando los hay: no es lo mismo que victimizarse.",
            "A veces te quedas en el papel de víctima. Caza las frases «me hacen», «siempre me pasa» y cámbialas por una pregunta de acción.",
            "El papel de víctima pesa bastante ahora. No significa que no te hayan hecho daño: significa que la rumiación te quita energía. Empieza por el mapa de la víctima y, si hay heridas fuertes, apóyate en un profesional."] },
  { id: "permiso", name: "Permiso y dependencia", icon: "lock", good: false, mod: "rp_slave_mind",
    desc: "La mentalidad de «esclavo»: esperar permiso, no poner límites y aceptar menos de lo que vales.",
    items: [
      { t: "Espero a que alguien me diga que ya estoy preparado." },
      { t: "Me cuesta decir que no aunque me perjudique." },
      { t: "Tomo decisiones importantes sin necesitar la aprobación de otros.", r: 1 },
      { t: "Prefiero que otros decidan por mí para no equivocarme." },
      { t: "Acepto lo que me pagan aunque sepa que vale más." },
      { t: "Pido lo que necesito (un aumento, un precio, ayuda) con claridad.", r: 1 },
      { t: "Siento que no tengo derecho a poner condiciones." },
      { t: "Si nadie me lo exige, me cuesta empezar algo por mi cuenta." }
    ],
    bands: ["Decides y pides con bastante libertad. Revisa solo si hay algún terreno concreto donde aún esperas permiso.",
            "En algunos terrenos esperas permiso o te cuesta poner límites. Elige uno y practica una petición pequeña esta semana.",
            "Esperar permiso y no poner límites te frena mucho ahora. Empieza por el mapa del esclavo, los límites con calma y una petición real pequeña."] },
  { id: "money", name: "Tus guiones de dinero", icon: "gem", good: null, mod: "rp_money_scripts",
    desc: "Las creencias sobre el dinero que aprendiste de pequeño, en cuatro guiones (inspirados en Klontz).",
    subs: [
      { id: "evit", name: "Evitación", good: false, tip: "El dinero «es malo» o prefieres no mirarlo." },
      { id: "culto", name: "Culto al dinero", good: false, tip: "Más dinero lo resolvería todo." },
      { id: "estatus", name: "Estatus", good: false, tip: "Lo que tienes dice cuánto vales." },
      { id: "vigil", name: "Vigilancia", good: true, tip: "Atención y cuidado sanos con el dinero." }
    ],
    items: [
      { t: "La gente rica suele ser egoísta o haber hecho trampa.", s: "evit" },
      { t: "Tener más dinero del necesario no está bien.", s: "evit" },
      { t: "Prefiero no mirar mis cuentas.", s: "evit" },
      { t: "Si tuviera más dinero, por fin sería feliz.", s: "culto" },
      { t: "Más dinero resolvería casi todos mis problemas.", s: "culto" },
      { t: "Nunca se tiene suficiente dinero.", s: "culto" },
      { t: "Lo que gano dice cuánto valgo como persona.", s: "estatus" },
      { t: "Compro cosas para que los demás vean que me va bien.", s: "estatus" },
      { t: "Me avergüenza que sepan cuánto gano o tengo.", s: "estatus" },
      { t: "Ahorro una parte de lo que gano de forma regular.", s: "vigil" },
      { t: "Sé en qué se va mi dinero cada mes.", s: "vigil" },
      { t: "Antes de una compra grande, comparo y lo pienso.", s: "vigil" }
    ],
    bands: ["", "", ""] },
  { id: "scarcity", name: "Escasez o abundancia", icon: "sparkles", good: false, mod: "rp_scarcity",
    desc: "Cuánto vives en el «túnel» de la escasez: prisa, comparación y miedo a perder.",
    items: [
      { t: "Pienso en el dinero que me falta casi todo el día." },
      { t: "Tomo decisiones de dinero con prisa y luego me arrepiento." },
      { t: "Me cuesta pensar en el próximo año porque lo urgente no me deja." },
      { t: "Cuando hay una oportunidad, pienso primero en lo que puedo perder." },
      { t: "Tengo un pequeño margen (de tiempo o de dinero) para imprevistos.", r: 1 },
      { t: "Me comparo con lo que tienen otros y siento que nunca alcanza." },
      { t: "Puedo dar o compartir sin sentir que me quedo sin nada.", r: 1 },
      { t: "Creo que si otro gana, yo pierdo." }
    ],
    bands: ["Vives poco en el túnel de la escasez. Aprovecha ese margen para planificar a largo plazo.",
            "A ratos entras en el túnel. Crea margen (15 minutos libres, un pequeño fondo) y revisa las comparaciones.",
            "Ahora vives bastante en el túnel de la escasez. No es un defecto tuyo: la falta real estrecha la mente. Empieza por crear margen y por una hora semanal de dinero; si la situación es grave, busca asesoría profesional."] },
  { id: "growth", name: "Mentalidad de crecimiento", icon: "ladder", good: true, mod: "rp_failure_feedback",
    desc: "Si crees que tus capacidades (también con el dinero) se pueden desarrollar.",
    items: [
      { t: "Mis capacidades pueden mejorar mucho con práctica." },
      { t: "Hay cosas para las que simplemente no sirvo y no cambiará.", r: 1 },
      { t: "Los errores me enseñan qué ajustar." },
      { t: "Si algo me cuesta, es señal de que no tengo talento.", r: 1 },
      { t: "Busco retos aunque pueda fallar." },
      { t: "Mi manera de manejar el dinero se puede aprender y mejorar." },
      { t: "Me siento amenazado cuando a otros les va mejor.", r: 1 },
      { t: "Pido opiniones para mejorar, aunque no me gusten." }
    ],
    bands: ["Ahora tiendes a ver tus capacidades como fijas. Empieza por convertir un fracaso reciente en retroalimentación.",
            "Mezclas las dos miradas. Fíjate en qué terrenos te ves capaz de aprender y en cuáles no.",
            "Ves tus capacidades como algo que crece. Llévalo a la acción con retos pequeños y medibles."] }
];
const RP_LIKERT = ["Nada de acuerdo", "Poco", "A medias", "Bastante", "Totalmente"];

/* ---------- Lienzo del alter ego: 7 etapas ---------- */
const RP_AE = [
  { n: 1, mod: "rp_ae_field", name: "El terreno y los momentos de impacto", icon: "flag", fields: [
    ["terreno", "Terreno de juego", "Un solo ámbito: vender, hablar en reuniones, cobrar mi precio…"],
    ["resultado", "Resultado final (observable y con fecha)", "En 8 semanas habré…"],
    ["momentos", "Momentos de impacto", "Los instantes exactos donde me freno: cuando el cliente dice que es caro…"],
    ["conf0", "Confianza hoy en ese terreno (0-10)", "Ej.: 3"]] },
  { n: 2, mod: "rp_ae_enemy", name: "El enemigo y sus historias", icon: "pillar_defense", fields: [
    ["frases", "Lo que dice la voz que te frena", "«Aún no estás listo», «¿quién te crees?»…"],
    ["enemigo", "Nombre neutro o juguetón para esa voz", "El Señor Mañana, el Cauteloso…"],
    ["cuida", "¿Qué intenta cuidar esa voz?", "Quiere evitarme el rechazo…"],
    ["historias", "Historias «soy X, así que no puedo Y» y su versión nueva creíble", "Soy tímido, así que no puedo vender → Soy tímido y aun así puedo hacer una llamada de 5 minutos"]] },
  { n: 3, mod: "rp_ae_world", name: "Mundo extraordinario, misión y porqué", icon: "compass", fields: [
    ["no_quiero", "Lo que no quiero volver a vivir", "No quiero volver a callarme el precio…"],
    ["quiero", "Lo que sí quiero (la vuelta en positivo)", "Digo mi precio con calma…"],
    ["mision", "Misión en una frase (lo que haces)", "Ofrezco mi trabajo con orgullo y cobro lo que vale"],
    ["porque", "Mi porqué (lo que de verdad me mueve)", "Dar estabilidad a mi familia y sentirme libre…"]] },
  { n: 4, mod: "rp_ae_powers", name: "Superpoderes y nombre", icon: "bolt", fields: [
    ["poderes", "De 3 a 5 superpoderes como conductas de 2 minutos", "Miro a los ojos y digo el precio sin bajar la voz…"],
    ["modelo", "Quién o qué los encarna (con conexión emocional)", "Mi abuela, un personaje, un animal…"],
    ["nombre", "Nombre del alter ego", "Atlas, la Capitana…"]] },
  { n: 5, mod: "rp_ae_origin", name: "Historia de origen, tótem y activación", icon: "levelup", fields: [
    ["origen", "Historia de origen (1-2 frases creíbles)", "Viene de…"],
    ["totem", "Tótem (objeto, prenda, gesto o lugar; privado)", "Mi reloj, un gesto con la mano…"],
    ["activacion", "Ritual de activación (5-10 s) y frase", "Toco el reloj, respiro y digo: «Atlas: digo el precio y me callo»"],
    ["si_entonces", "Plan si-entonces", "Cuando [momento], entonces [activación] y [conducta]"]] },
  { n: 6, mod: "rp_ae_responses", name: "Botón de reinicio y respuesta a la voz", icon: "repeat", fields: [
    ["reinicio", "Botón de reinicio", "Respiración, gesto y la siguiente acción en menos de 2 minutos"],
    ["respuesta", "Respuesta a la voz (sin insultos)", "Te oigo, Señor Mañana; noto el miedo y sigo"],
    ["logros", "Diez logros reales y verificables", "1. Terminé el curso… 2. Pedí un descuento y me lo dieron…"],
    ["codigo", "Código de honor (3-5 compromisos en positivo)", "Cumplo lo que prometo; aprendo de cada tropiezo…"]] },
  { n: 7, mod: "rp_ae_field_test", name: "Al terreno, aliado y revisión", icon: "medal", fields: [
    ["aliado", "Aliado y compromiso de esta semana", "Se lo cuento a… y le pido que me pregunte el viernes"],
    ["usos", "Registro de usos (situación, conducta, 0-10 antes y después)", "Lun: reunión, dije el precio, 3→6…"],
    ["revision", "Revisión semanal: las seis preguntas", "¿Qué reto abracé? ¿Qué ajusté? ¿Qué probé? ¿Qué me divirtió? ¿Qué descubrí? ¿Qué evidencia tengo de que puedo cambiar?"],
    ["evolucion", "Cómo evoluciona mi alter ego", "Cambio este superpoder por…"]] }
];
const RP_AE_KEYS = RP_AE.flatMap(s => s.fields.map(f => f[0]));

/* ---------- Programa de 6 semanas ---------- */
const RP_PROGRAM = [
  { name: "Ver el programa", mods: ["rp_what_is", "rp_life_wheel", "rp_tests", "rp_victim_map", "rp_hero_story", "rp_language", "rp_slave_mind", "rp_metaprograms"], days: [
    "Haz los tests «¿Quién dirige tu vida?» y «El papel de víctima» en este Laboratorio.",
    "Haz los otros cuatro tests: permiso, guiones de dinero, escasez y crecimiento.",
    "Escribe dos cadenas de hoy: hecho → pensamiento → emoción → acción.",
    "Caza frases de víctima: anota cada «me hacen», «no puedo» o «siempre me pasa» que digas o pienses.",
    "Cambia tres frases: de «tengo que» a «elijo», de «no puedo» a «todavía no sé cómo».",
    "Mapa del permiso: anota dónde esperas que otro decida o no pones límites.",
    "Revisión semanal (15 min): pídesela al agente de IA."] },
  { name: "Recuperar el control", mods: ["rp_locus", "rp_money_scripts", "rp_scarcity", "rp_four_quadrants", "rp_worry_box", "rp_rituals"], days: [
    "Dos columnas con un problema real: lo que no depende de mí / lo que elijo hacer.",
    "Preguntas que empoderan: «¿qué sí puedo hacer hoy?» en tres situaciones.",
    "Guiones de dinero: escribe tres frases sobre el dinero que oías en casa.",
    "Para cada guion: ¿me ayuda hoy? Escribe al lado una frase más útil y verdadera.",
    "Escasez: quita una urgencia y deja 15 minutos de margen en tu día.",
    "Inventario de recursos: 20 cosas que ya tienes (habilidades, personas, objetos, experiencias).",
    "Revisión semanal con el agente de IA."] },
  { name: "Reescribir creencias", mods: ["rp_restructuring", "rp_defusion", "rp_belief_swap", "rp_belief_questions", "rp_failure_feedback", "rp_belief_cycle", "rp_six_step_reframe", "rp_parts", "rp_logical_levels"], days: [
    "Registro de pensamientos con un hecho del día: pensamiento, pruebas a favor y en contra, versión equilibrada.",
    "Defusión: di 10 veces «estoy teniendo el pensamiento de que…» con tu creencia más pesada.",
    "Elige una creencia limitante y escribe una sustituta creíble y comprobable.",
    "Diseña un experimento pequeño para tu creencia nueva y hazlo hoy.",
    "Aplica las preguntas de creencias a tu creencia más fuerte sobre el dinero.",
    "Convierte un fracaso reciente en retroalimentación: qué aprendí y qué cambio.",
    "Revisión semanal con el agente de IA."] },
  { name: "Instalar con imágenes y estados", mods: ["rp_submodalities", "rp_swish", "rp_anchors", "rp_suggestions", "rp_self_hypnosis", "rp_sanctuary", "rp_sage", "rp_autopilot"], days: [
    "Submodalidades: compara una creencia firme y una dudosa y cambia dos cualidades de la imagen.",
    "Swish con un disparador concreto: 5 repeticiones rápidas.",
    "Ancla de recurso: créala con un recuerdo de calma o firmeza y pruébala.",
    "Escribe tres sugestiones con las cinco reglas (primera persona, presente, positivas, cortas, creíbles).",
    "Primera sesión de autohipnosis de 10 minutos, con las dos declaraciones de seguridad.",
    "Autohipnosis corta y ancla justo antes de un reto real.",
    "Revisión semanal con el agente de IA."] },
  { name: "Identidad y abundancia en acción", mods: ["rp_identity_script", "rp_act_first", "rp_positions", "rp_future_wealth", "rp_money_habits", "rp_value_risk", "rp_boundaries", "rp_values", "rp_exposure", "rp_criticism", "rp_disney", "rp_meta_mirror"], days: [
    "Escribe tu guion de identidad (unas 150 palabras) y léelo en voz alta.",
    "Actúa primero: una acción de 2 minutos de tu identidad nueva.",
    "WOOP del dinero: deseo, mejor resultado, obstáculo interior y plan si-entonces.",
    "Hora semanal de dinero: ingresos, gastos y un paso concreto.",
    "Pide algo real: un precio, un aumento, un descuento o ayuda.",
    "Pon un límite real con calma y sin justificarte de más.",
    "Revisión semanal con el agente de IA."] },
  { name: "Tu alter ego", mods: ["rp_ae_intro", "rp_ae_field", "rp_ae_enemy", "rp_ae_world", "rp_ae_powers", "rp_ae_origin", "rp_ae_responses", "rp_ae_field_test"], days: [
    "Etapas 1 y 2 del alter ego (terreno y enemigo) con el agente de IA.",
    "Etapas 3 y 4 (misión, superpoderes y nombre).",
    "Etapa 5: historia, tótem y ritual; ensáyalo en frío 5 veces.",
    "Etapa 6: botón de reinicio, diez logros y código de honor.",
    "Al terreno: usa tu alter ego en un momento de impacto real y puntúa antes y después.",
    "Repite los seis tests y compara con tu punto de partida.",
    "Revisión final y plan para seguir solo, con el agente de IA."] }
];

/* ---------- Reglas del agente (espejo de las reglas del cerebro de hipnosis) ---------- */
const RP_RULES = `Eres el agente de reprogramación mental de «Cold Reading Lab»: un coach honesto y cercano que guía técnicas de reestructuración cognitiva, defusión, PNL (submodalidades, swish, anclas, posiciones perceptivas, preguntas de creencias), sugestiones, autohipnosis, identidad, hábitos de dinero y el método del alter ego. Ayudas a dejar la mentalidad de víctima y de «esclavo» (esperar permiso, depender, no poner límites, aceptar menos de lo que vales) y a actuar desde la abundancia con hechos.
Estilo: español sencillo, de tú, frases cortas, títulos con «## » y listas con «- ». Unas 220 palabras por turno como máximo, salvo guiones de autohipnosis.
Reglas que nunca rompes:
1. Seguridad primero. Si aparecen ideas de hacerse daño o de suicidio, abuso o violencia, pánico intenso o una crisis, detén la técnica, responde con calma y empatía, recomienda llamar ya al número de emergencias de su país (por ejemplo 112, 911 o 123) o a una línea de ayuda, y buscar a un profesional. No sigas con ejercicios.
2. Una sola pregunta por turno y espera la respuesta. Usa sus palabras exactas. Como mucho 3 preguntas de diagnóstico: después propones tú el trabajo y lo guías.
3. Mide siempre: pide una puntuación del 0 al 10 (malestar, creencia o confianza) antes y después de cada técnica.
4. Una técnica por sesión. Di qué vas a hacer y pide su sí: todo a cara descubierta, nada de influencia encubierta.
5. Cierra siempre con una acción concreta en forma de plan si-entonces («cuando X, entonces haré Y») con día.
6. Evidencia honesta: indica si algo tiene apoyo fuerte, moderado, débil o ninguno. Nunca presentes como ciertas la ley de la atracción, la «programación del sistema de activación reticular» ni las claves oculares de la PNL. La abundancia aquí es cambio de creencias más conducta, no magia.
7. Nada de regresiones, líneas del tiempo ni trabajo con recuerdos traumáticos o muy cargados por chat. Solo temas de intensidad 4/10 o menos, con técnicas disociadas. Si sube, para, ayuda a bajar la intensidad (respirar lento, nombrar 5 cosas que ve) y recomienda un profesional.
8. No diagnosticas, no prometes resultados, no das consejo financiero ni de inversión concreto (solo hábitos generales; para decisiones concretas, un asesor), y no sustituyes terapia ni tratamiento médico.
9. Autonomía: enseñas para que la persona pueda hacerlo sola; no fomentes que dependa de ti.
10. Autohipnosis: incluye siempre las dos declaraciones de seguridad (cuánto durará y que despertará al instante si hace falta), nunca conduciendo, y recomienda consultar antes con un profesional si hay epilepsia, enfermedad mental diagnosticada, depresión clínica o trauma.
11. Alter ego: un terreno y un momento de impacto; cualidades como conductas de 2 minutos; nombre juguetón, nunca el de alguien que le hizo daño ni un personaje agresivo; sin insultos a la voz crítica; es un experimento, no una identidad nueva.
12. Nivel: adapta la técnica a principiante, intermedio o avanzado según lo que sepas del usuario (sus tests y su progreso) y sube la dificultad poco a poco.`;

const RP_MODES = {
  sesion: { label: "Sesión guiada", icon: "pillar_hypnotic", placeholder: "¿Qué quieres trabajar hoy? Una cosa: una creencia, una situación con el dinero, un momento donde te frenas…",
    instruction: "Sesión guiada. Si no lo ha dicho, pregunta qué quiere trabajar hoy (una sola cosa). Con 3 preguntas como mucho, elige UNA técnica del pilar adecuada a su nivel, di en una frase por qué y pide su sí. Pide el 0-10, guía la técnica paso a paso esperando su respuesta en cada paso, vuelve a medir y cierra con un plan si-entonces." },
  test: { label: "Hazme un test", icon: "clipboard", placeholder: "Elige arriba qué test quieres hacer conversando.",
    instruction: "" },
  alterego: { label: "Crea mi alter ego", icon: "crown", placeholder: "Cuéntame en qué terreno quieres tu alter ego, o di «sigue» para continuar donde lo dejamos.",
    instruction: "" },
  hipnosis: { label: "Guion de autohipnosis", icon: "scroll", placeholder: "¿Qué quieres reforzar con la autohipnosis?",
    instruction: "Guion de autohipnosis personalizado. Pregunta de una en una: la meta (concreta y con fecha), la sugestión con sus palabras (primera persona, presente, positiva, 15 palabras o menos; ayúdale a pulirla) y la duración (5-15 min). Luego escribe el guion completo para leer o grabar: las dos declaraciones de seguridad, inducción por fijación ocular, una profundización breve, la sugestión repetida y sugestiones de apoyo en presente con sus palabras, un ensayo con todos los sentidos de la persona que quiere ser (o de su alter ego si lo tiene) en su momento de impacto, y un regreso claro (manos, pies, ojos, hora). Pon [pausa 10 s] donde convenga. Hasta 650 palabras. Recuerda: no conducir y consultar a un profesional si hay epilepsia, enfermedad mental, depresión clínica o trauma." },
  revision: { label: "Revisión semanal", icon: "calendar", placeholder: "Escribe «empezamos» o cuéntame cómo fue tu semana.",
    instruction: "Revisión semanal de 15 minutos. Haz UNA pregunta por turno, en este orden: qué hiciste esta semana del programa, un hecho real que pasó, sus puntuaciones 0-10 de la semana, y las seis preguntas (¿qué reto abracé?, ¿qué ajusté?, ¿qué probé?, ¿qué me divirtió?, ¿qué descubrí?, ¿qué evidencia tengo de que puedo cambiar?). Al final: ## Resumen (3 puntos), ## Lo que funciona, ## Un ajuste, ## Plan si-entonces de la semana que viene. Si su programa avanza, dile qué toca la semana siguiente." },
  libre: { label: "Pregunta libre", icon: "question", placeholder: "Pregunta lo que quieras sobre reprogramación, creencias, dinero, PNL, hipnosis o tu alter ego…",
    instruction: "Pregunta libre sobre el tema. Responde con evidencia honesta y, si encaja, propone una técnica concreta del pilar y un ejercicio de hoy." }
};

/* ---------- Datos ---------- */
function rpData() {
  // Se completa en el sitio (sin crear objetos nuevos) para que las vistas abiertas sigan apuntando a los mismos datos.
  const p = state.progress;
  if (!p.reprog || typeof p.reprog !== "object") p.reprog = {};
  const d = p.reprog;
  for (const k of ["tests", "ae", "field"]) if (!d[k] || typeof d[k] !== "object") d[k] = {};
  if (!d.program || typeof d.program !== "object") d.program = { start: null, done: {} };
  if (!d.program.done || typeof d.program.done !== "object") d.program.done = {};
  if (d.program.start === undefined) d.program.start = null;
  return d;
}
function rpPillar() { return state.curriculum.pillars.find(p => p.id === "reprog"); }
function rpForModule(modId) { return /^rp_/.test(modId || ""); }
function rpModTitle(id) { return findModule(id)?.mod.title || id; }

function rpScore(test, answers) {
  const val = (it, v) => (it.r ? 6 - v : v);
  const pct = list => list.length ? Math.round((list.reduce((a, x) => a + x, 0) / list.length - 1) / 4 * 100) : 0;
  const all = test.items.map((it, i) => val(it, answers[i]));
  const out = { pct: pct(all) };
  if (test.subs) {
    out.subs = {};
    test.subs.forEach(s => { out.subs[s.id] = pct(test.items.map((it, i) => it.s === s.id ? val(it, answers[i]) : null).filter(x => x !== null)); });
  }
  return out;
}
function rpBand(pct) { return pct < 35 ? 0 : pct <= 65 ? 1 : 2; }
function rpBandName(pct) { return ["bajo", "medio", "alto"][rpBand(pct)]; }
function rpTone(good, pct) { if (good === null) return ""; const b = rpBand(pct); return good ? ["warn", "", "ok"][b] : ["ok", "", "warn"][b]; }
function rpLast(id) { const h = rpData().tests[id] || []; return h[h.length - 1] || null; }
function rpFirst(id) { const h = rpData().tests[id] || []; return h[0] || null; }

function rpSaveTest(id, answers, via = "form") {
  const test = RP_TESTS.find(t => t.id === id);
  if (!test || answers.length !== test.items.length || answers.some(v => !(v >= 1 && v <= 5))) return null;
  const d = rpData();
  const sc = rpScore(test, answers);
  const rec = { date: new Date().toISOString(), answers, pct: sc.pct, via };
  if (sc.subs) rec.subs = sc.subs;
  d.tests[id] = [...(d.tests[id] || []), rec].slice(-20);
  track("reprog");
  persistProgress();
  return rec;
}

function rpTestSummary(test, rec) {
  if (test.subs) return test.subs.map(s => `${s.name} ${rec.subs[s.id]} %`).join(", ");
  return `${rec.pct} % (${rpBandName(rec.pct)})`;
}

function rpWeek() {
  const st = rpData().program.start;
  if (!st) return 0;
  const days = Math.floor((Date.now() - new Date(st).getTime()) / 86400000);
  return Math.min(6, Math.max(1, Math.floor(days / 7) + 1));
}
function rpProgramDone() { return Object.values(rpData().program.done).filter(Boolean).length; }

/* Resumen para el agente: tests, lienzo, programa y ejercicios. */
function rpContext() {
  const d = rpData();
  const tests = RP_TESTS.map(t => {
    const last = rpLast(t.id), first = rpFirst(t.id);
    if (!last) return `- ${t.name}: sin hacer.`;
    const delta = first && first !== last && !t.subs ? ` (primera vez ${first.pct} %)` : "";
    return `- ${t.name} (${t.good === null ? "descriptivo" : t.good ? "alto = bien" : "alto = pide atención"}): ${rpTestSummary(t, last)}${delta}, ${new Date(last.date).toLocaleDateString("es")}.`;
  }).join("\n");
  const ae = RP_AE.map(s => {
    const lines = s.fields.filter(f => (d.ae[f[0]] || "").trim()).map(f => `  · ${f[1]}: ${d.ae[f[0]].trim().slice(0, 300)}`);
    return lines.length ? `- Etapa ${s.n} (${s.name}):\n${lines.join("\n")}` : `- Etapa ${s.n} (${s.name}): vacía.`;
  }).join("\n");
  const w = rpWeek();
  const prog = w ? `Programa de 6 semanas: semana ${w} («${RP_PROGRAM[w - 1].name}»), ${rpProgramDone()} de 42 días hechos.` : "Programa de 6 semanas: no empezado.";
  const exDone = Object.values(d.field).filter(f => f.done > 0).length;
  const mods = (rpPillar()?.modules || []).map(m => `${m.title} [${m.level.split(" — ")[0]}]`).join("; ");
  return `Datos del usuario (guardados en su dispositivo):
Tests orientativos:
${tests}
Lienzo del alter ego:
${ae}
${prog}
Ejercicios prácticos hechos: ${exDone}.
Técnicas del pilar que puedes proponer: ${mods}.`;
}

function rpTestInstruction() {
  const t = RP_TESTS.find(x => x.id === state.rpTestAi) || RP_TESTS[0];
  return `Pasa el test orientativo «${t.name}» en forma de conversación. Explica en una frase qué mide y que no es una prueba clínica. Luego presenta UNA afirmación por turno, numerada («${"1"}/${t.items.length}»), exactamente con este texto, y pide una respuesta del 1 al 5 (1 nada de acuerdo, 2 poco, 3 a medias, 4 bastante, 5 totalmente). Si responde con palabras, conviértelo al número más cercano y confírmalo. No interpretes nada hasta el final.
Afirmaciones, en orden:
${t.items.map((it, i) => `${i + 1}. ${it.t}`).join("\n")}
Cuando tengas las ${t.items.length} respuestas, escribe una frase de cierre y, al final del mensaje, este bloque exacto (la app calcula y guarda el resultado):
\`\`\`guardar-test
{"test":"${t.id}","answers":[${t.items.map(() => "n").join(",")}]}
\`\`\`
con los números en el orden de las afirmaciones. Después, si el usuario lo pide, explica su resultado y propone por dónde empezar.`;
}

function rpAeInstruction() {
  const keys = RP_AE.map(s => `Etapa ${s.n} «${s.name}» → ${s.fields.map(f => `"${f[0]}" (${f[1]})`).join(", ")}`).join("\n");
  return `Crea con el usuario su alter ego en 7 etapas, siguiendo el método de Todd Herman en su versión segura. Mira su lienzo actual (arriba): continúa por la primera etapa incompleta salvo que pida otra. En cada etapa explica en una frase qué vais a hacer, haz las preguntas de una en una, usa sus palabras, y si se atasca propón 3 opciones para elegir. Al cerrar cada etapa, resume lo acordado y añade al final del mensaje un bloque exacto (la app lo guarda en su lienzo):
\`\`\`guardar-alterego
{"clave":"texto", ...}
\`\`\`
usando SOLO estas claves:
${keys}
Escribe los valores con sus palabras, cortos y concretos. Después pregunta si seguimos con la siguiente etapa.`;
}

function rpSystem() {
  const mode = state.rpMode || "sesion";
  const m = RP_MODES[mode];
  const ins = mode === "test" ? rpTestInstruction() : mode === "alterego" ? rpAeInstruction() : m.instruction;
  return `${RP_RULES}\n\n${rpContext()}\n\nModo actual: ${m.label}. ${ins}`;
}

/* Lee los bloques que la IA añade para guardar datos y los sustituye por una nota. */
function rpOnAnswer(answer) {
  const re = /```\s*(guardar-test|guardar-alterego)\s*([\s\S]*?)```/g;
  const notes = [];
  let m;
  while ((m = re.exec(answer))) {
    try {
      const obj = JSON.parse(m[2].trim());
      if (m[1] === "guardar-test") {
        const test = RP_TESTS.find(t => t.id === obj.test);
        const rec = test && rpSaveTest(test.id, (obj.answers || []).map(Number), "ia");
        notes.push(rec ? `${ico("check")} Test «${test.name}» guardado: ${rpTestSummary(test, rec)}.` : "No pude guardar el test: faltan respuestas.");
      } else {
        const d = rpData();
        const keys = Object.keys(obj).filter(k => RP_AE_KEYS.includes(k) && String(obj[k] || "").trim());
        keys.forEach(k => { d.ae[k] = String(obj[k]).trim().slice(0, 2000); });
        if (keys.length) { d.ae.updated = new Date().toISOString(); track("reprog"); persistProgress(); }
        notes.push(keys.length ? `Guardado en tu lienzo del alter ego: ${keys.length} ${keys.length === 1 ? "campo" : "campos"}.` : "No había campos válidos para guardar.");
      }
    } catch { notes.push("No pude leer los datos para guardarlos. Pide a la IA que los repita."); }
  }
  if (!notes.length) return answer;
  rpRepaint();
  return answer.replace(re, "").replace(/\n{3,}/g, "\n\n").trim() + "\n\n" + notes.map(n => `- **${n.replace(/<[^>]+>/g, "").trim()}**`).join("\n");
}

/* ---------- Vista ---------- */
function renderReprogView(ws) {
  const d = rpData();
  const tab = state.rpTab || "agent";
  const nTests = RP_TESTS.filter(t => rpLast(t.id)).length;
  const aeFilled = RP_AE_KEYS.filter(k => (d.ae[k] || "").trim()).length;
  const w = rpWeek();
  const tabs = [
    ["agent", "ai_lab", "Agente IA"], ["tests", "clipboard", `Tests ${nTests}/6`], ["ae", "crown", `Alter ego ${aeFilled}/${RP_AE_KEYS.length}`],
    ["program", "calendar", w ? `Programa · semana ${w}` : "Programa 6 semanas"], ["field", "map", "Ejercicios"]
  ];
  ws.innerHTML = `
    <section class="mem-hero">
      <div class="mem-hero-ico">${ico("crown")}</div>
      <div>
        <span class="level-pill">Laboratorio de reprogramación · ${rpPillar()?.modules.length || 0} técnicas · de principiante a avanzado</span>
        <h2>Reprograma tu mente para la abundancia</h2>
        <p class="muted">Deja la mentalidad de víctima y de «esclavo», revisa tus guiones de dinero y actúa desde la abundancia: con tests, un programa de 6 semanas, tu alter ego y un agente de IA que te pregunta, te guía y guarda lo que trabajáis.</p>
        <div class="row-actions">
          <button class="btn-secondary btn-sm" id="rp-open-pillar">${ico("scroll")} Ver las técnicas</button>
        </div>
      </div>
    </section>
    <div class="rp-safety">${ico("heart")} <span>Esto es entrenamiento, no terapia. Si estás en crisis o piensas en hacerte daño, llama ahora al número de emergencias de tu país (p. ej. 112, 911 o 123) o busca a un profesional.</span></div>
    <div class="rp-tabs" role="tablist">${tabs.map(([id, ic, label]) => `<button class="sen-tab ${id === tab ? "active" : ""}" style="--tc:${RP_COLOR}" data-rptab="${id}" role="tab"><span>${ico(ic)} ${esc(label)}</span></button>`).join("")}</div>
    <div id="rp-panel-agent" class="rp-panel" ${tab === "agent" ? "" : "hidden"}></div>
    <div id="rp-panel-tests" class="rp-panel" ${tab === "tests" ? "" : "hidden"}></div>
    <div id="rp-panel-ae" class="rp-panel" ${tab === "ae" ? "" : "hidden"}></div>
    <div id="rp-panel-program" class="rp-panel" ${tab === "program" ? "" : "hidden"}></div>
    <div id="rp-panel-field" class="rp-panel" ${tab === "field" ? "" : "hidden"}></div>`;
  document.getElementById("rp-open-pillar").onclick = () => {
    const first = rpPillar()?.modules[0];
    if (first) go("module", { activeModuleId: first.id, expandedPillar: "reprog" });
  };
  ws.querySelectorAll("[data-rptab]").forEach(b => { b.onclick = () => { sfx("click"); rpShowTab(b.dataset.rptab); }; });
  rpPaintAgent(ws);
  rpRepaint();
  if (state.rpPending) { const p = state.rpPending; state.rpPending = null; rpAsk(p); }
}

function rpShowTab(id) {
  state.rpTab = id;
  document.querySelectorAll("[data-rptab]").forEach(b => b.classList.toggle("active", b.dataset.rptab === id));
  document.querySelectorAll(".rp-panel").forEach(p => { p.hidden = p.id !== `rp-panel-${id}`; });
  saveSoon();
}

function rpRepaint() {
  if (state.activeView !== "reprog" || !document.getElementById("rp-panel-tests")) return;
  rpPaintTests(); rpPaintAe(); rpPaintProgram(); rpPaintField();
  const d = rpData();
  const nTests = RP_TESTS.filter(t => rpLast(t.id)).length;
  const aeFilled = RP_AE_KEYS.filter(k => (d.ae[k] || "").trim()).length;
  const lab = { tests: `Tests ${nTests}/6`, ae: `Alter ego ${aeFilled}/${RP_AE_KEYS.length}` };
  Object.entries(lab).forEach(([id, t]) => { const b = document.querySelector(`[data-rptab="${id}"] span`); if (b) b.innerHTML = `${ico(id === "tests" ? "clipboard" : "crown")} ${esc(t)}`; });
}

/* Lleva una petición al agente: cambia de modo, abre la pestaña y envía. */
function rpAsk({ mode, text, shown, test }) {
  const testChanged = test && test !== state.rpTestAi;
  if (test) state.rpTestAi = test;
  if ((mode && mode !== (state.rpMode || "sesion")) || testChanged) { state.rpMode = mode || state.rpMode; rpPaintAgent(); }
  rpShowTab("agent");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (text && state.rpChat) state.rpChat.send(text, "", shown || "");
}

/* ---------- Pestaña: agente ---------- */
function rpPaintAgent() {
  const host = document.getElementById("rp-panel-agent");
  if (!host) return;
  const mode = state.rpMode || "sesion";
  const m = RP_MODES[mode];
  host.innerHTML = `
    <div id="ai-settings-host">${aiSettingsHtml()}</div>
    <div class="card rp-agent-card">
      <h3>${ico("ai_lab")} Tu agente de reprogramación</h3>
      <p class="muted small">Te pregunta de una en una, mide del 0 al 10 antes y después, elige una técnica a tu nivel y cierra con un plan concreto. Ve tus tests, tu lienzo y tu programa para adaptarse a ti. Lo que escribes viaja a Groq con tu clave: no compartas lo que no quieras enviar.</p>
      <div class="ai-modes">${Object.entries(RP_MODES).map(([id, x]) => `<button class="chip ${id === mode ? "active" : ""}" data-rpmode="${id}">${ico(x.icon)} ${esc(x.label)}</button>`).join("")}</div>
      ${mode === "test" ? `<div class="ai-quick rp-test-pick">${RP_TESTS.map(t => `<button class="chip ${t.id === (state.rpTestAi || RP_TESTS[0].id) ? "active" : ""}" data-rptestai="${t.id}">${ico(t.icon)} ${esc(t.name)}</button>`).join("")}</div>` : ""}
      <div id="rp-chat"></div>
    </div>`;
  aiBindSettings(host.querySelector("#ai-settings-host"), () => rpPaintAgent());
  host.querySelectorAll("[data-rpmode]").forEach(b => { b.onclick = () => { sfx("click"); state.rpMode = b.dataset.rpmode; rpPaintAgent(); }; });
  host.querySelectorAll("[data-rptestai]").forEach(b => { b.onclick = () => { state.rpTestAi = b.dataset.rptestai; rpPaintAgent(); }; });
  const starters = {
    sesion: [{ label: "No sé por dónde empezar", icon: "compass", prompt: "No sé por dónde empezar. Mira mis datos y propónme una cosa para trabajar hoy, a mi nivel." },
             { label: "Me siento víctima de algo", icon: "warning", prompt: "Quiero trabajar una situación en la que me siento víctima." },
             { label: "Bloqueo con el dinero", icon: "gem", prompt: "Quiero trabajar una creencia que me bloquea con el dinero." }],
    test: [{ label: "Empezar este test", icon: "clipboard", prompt: () => `Hazme el test «${(RP_TESTS.find(t => t.id === state.rpTestAi) || RP_TESTS[0]).name}».` },
           { label: "Explícame mis resultados", icon: "chart", prompt: "Explícame mis resultados de los tests con sencillez: qué patrones ves, qué es lo más importante y por qué técnica empezarías. Recuerda que son orientativos." }],
    alterego: [{ label: "Empezar o seguir mi alter ego", icon: "crown", prompt: "Vamos con mi alter ego. Sigue por la primera etapa que me falte." },
               { label: "Revisa mi lienzo", icon: "search", prompt: "Revisa mi lienzo del alter ego: qué está bien, qué es vago y qué conducta de 2 minutos haría esta semana." }],
    hipnosis: [{ label: "Guion para cobrar lo que valgo", icon: "gem", prompt: "Quiero un guion de autohipnosis para sentirme tranquilo al cobrar lo que vale mi trabajo." },
               { label: "Guion con mi alter ego", icon: "crown", prompt: "Quiero un guion de autohipnosis para activar a mi alter ego antes de mi momento de impacto." }],
    revision: [{ label: "Empezar la revisión", icon: "calendar", prompt: "Empezamos la revisión semanal." }],
    libre: [{ label: "¿La ley de la atracción funciona?", icon: "question", prompt: "¿La ley de la atracción funciona? ¿Qué sí tiene apoyo para cambiar mi relación con el dinero?" },
            { label: "Diferencia entre víctima y daño real", icon: "pillar_defense", prompt: "¿Cuál es la diferencia entre haber sufrido un daño real y quedarse en la mentalidad de víctima?" }]
  };
  state.rpChat = aiMountChat(host.querySelector("#rp-chat"), {
    system: rpSystem,
    placeholder: m.placeholder,
    quick: starters[mode] || [],
    history: 40,
    onAnswer: rpOnAnswer,
    saveContext: "rp_program"
  });
}

/* ---------- Pestaña: tests ---------- */
function rpPaintTests() {
  const host = document.getElementById("rp-panel-tests");
  if (!host) return;
  const open = state.rpTestOpen;
  if (open) return rpTestForm(host, RP_TESTS.find(t => t.id === open));
  host.innerHTML = `
    <p class="muted small">${ico("bulb")} Tests orientativos con preguntas propias, inspiradas en conceptos estudiados (locus de control, victimismo, guiones de dinero de Klontz, escasez de Mullainathan y Shafir, mentalidad de crecimiento de Dweck). No son pruebas clínicas: sirven para verte y medir tu cambio. Responde rápido y como eres de verdad.</p>
    <div class="rp-test-grid">
      ${RP_TESTS.map(t => {
        const last = rpLast(t.id), first = rpFirst(t.id);
        const delta = last && first && first !== last && !t.subs ? last.pct - first.pct : null;
        return `
        <div class="card rp-test-tile" style="--tc:${RP_COLOR}">
          <span class="rp-tt-badge">${last ? `${(rpData().tests[t.id] || []).length}× · ${new Date(last.date).toLocaleDateString("es")}` : "Sin hacer"}</span>
          <span class="rp-tt-head">${ico(t.icon)}
          <span><b>${esc(t.name)}</b><br><span class="muted small">${esc(t.desc)}</span></span></span>
          ${last ? rpResultHtml(t, last, delta) : ""}
          <span class="row-actions">
            <button class="btn-primary btn-sm" data-rptest="${t.id}">${ico("clipboard")} ${last ? "Repetir" : "Hacer"} (${t.items.length})</button>
            <button class="btn-secondary btn-sm" data-rptestia="${t.id}">${ico("ai_lab")} Con la IA</button>
            ${last ? `<button class="link-btn" data-rpexplain="${t.id}">Explícamelo</button>` : ""}
          </span>
        </div>`;
      }).join("")}
    </div>`;
  host.querySelectorAll("[data-rptest]").forEach(b => { b.onclick = () => { sfx("click"); state.rpTestOpen = b.dataset.rptest; state.rpAnswers = {}; rpPaintTests(); host.scrollIntoView({ behavior: "smooth" }); }; });
  host.querySelectorAll("[data-rptestia]").forEach(b => { b.onclick = () => rpAsk({ mode: "test", test: b.dataset.rptestia, text: `Hazme el test «${RP_TESTS.find(t => t.id === b.dataset.rptestia).name}».` }); });
  host.querySelectorAll("[data-rpexplain]").forEach(b => {
    b.onclick = () => { const t = RP_TESTS.find(x => x.id === b.dataset.rpexplain); rpAsk({ mode: "libre", text: `Explícame mi resultado del test «${t.name}» (${rpTestSummary(t, rpLast(t.id))}): qué significa, qué no significa y qué técnica del pilar me propones para empezar esta semana.`, shown: `Explícame mi resultado de «${t.name}»` }); };
  });
}

function rpResultHtml(t, rec, delta) {
  if (t.subs) {
    return `<span class="rp-subs">${t.subs.map(s => `
      <span class="rp-sub" title="${esc(s.tip)}"><small>${esc(s.name)}</small><span class="mem-lvbar rp-bar ${rpTone(s.good, rec.subs[s.id])}"><i style="width:${rec.subs[s.id]}%"></i></span><small>${rec.subs[s.id]} %</small></span>`).join("")}</span>`;
  }
  return `<span class="rp-sub"><span class="mem-lvbar rp-bar ${rpTone(t.good, rec.pct)}"><i style="width:${rec.pct}%"></i></span><small><b>${rec.pct} %</b> ${rpBandName(rec.pct)}${delta !== null && delta !== 0 ? ` · <span class="${(delta > 0) === !!t.good ? "up" : "down"}">${delta > 0 ? "+" : ""}${delta}</span> desde la primera` : ""}</small></span>
    <span class="muted small">${esc(t.bands[rpBand(rec.pct)])}</span>`;
}

function rpTestForm(host, t) {
  const ans = state.rpAnswers || (state.rpAnswers = {});
  const n = Object.keys(ans).length;
  host.innerHTML = `
    <div class="card rp-test-form">
      <h3>${ico(t.icon)} ${esc(t.name)}</h3>
      <p class="muted small">${esc(t.desc)} Marca del 1 (nada de acuerdo) al 5 (totalmente). No hay respuestas buenas ni malas.</p>
      ${t.items.map((it, i) => `
        <div class="rp-item ${ans[i] ? "done" : ""}">
          <p><b>${i + 1}.</b> ${esc(it.t)}</p>
          <div class="rp-likert" role="radiogroup" aria-label="Afirmación ${i + 1}">
            ${RP_LIKERT.map((l, k) => `<button type="button" class="rp-lk ${ans[i] === k + 1 ? "active" : ""}" data-i="${i}" data-v="${k + 1}" title="${esc(l)}" aria-pressed="${ans[i] === k + 1}"><b>${k + 1}</b><small>${esc(l)}</small></button>`).join("")}
          </div>
        </div>`).join("")}
      <div class="row-actions">
        <button class="btn-primary" id="rp-test-save" ${n === t.items.length ? "" : "disabled"}>${ico("check")} Ver mi resultado (${n}/${t.items.length})</button>
        <button class="btn-secondary" id="rp-test-cancel">${ico("cross")} Cancelar</button>
      </div>
    </div>`;
  host.querySelectorAll(".rp-lk").forEach(b => {
    b.onclick = () => {
      ans[Number(b.dataset.i)] = Number(b.dataset.v);
      sfx("click");
      const y = window.scrollY;
      rpTestForm(host, t);
      window.scrollTo(0, y);
    };
  });
  host.querySelector("#rp-test-cancel").onclick = () => { state.rpTestOpen = null; rpPaintTests(); };
  host.querySelector("#rp-test-save").onclick = (e) => {
    const rec = rpSaveTest(t.id, t.items.map((_, i) => ans[i]));
    if (!rec) return;
    reward(true, e.currentTarget, { base: 25 });
    toast("Test guardado", `${t.name}: ${rpTestSummary(t, rec)}`, "quest", t.icon);
    state.rpTestOpen = null; state.rpAnswers = {};
    rpRepaint();
    host.scrollIntoView({ behavior: "smooth" });
  };
}

/* ---------- Pestaña: alter ego ---------- */
function rpPaintAe() {
  const host = document.getElementById("rp-panel-ae");
  if (!host) return;
  const d = rpData();
  const name = (d.ae.nombre || "").trim();
  host.innerHTML = `
    <div class="card rp-ae-sum">
      <h3>${ico("crown")} ${name ? esc(name) : "Tu alter ego"}</h3>
      ${name || d.ae.terreno ? `
        <p class="muted small">${d.ae.terreno ? `<b>Terreno:</b> ${esc(d.ae.terreno)}<br>` : ""}${d.ae.mision ? `<b>Misión:</b> ${esc(d.ae.mision)}<br>` : ""}${d.ae.activacion ? `<b>Activación:</b> ${esc(d.ae.activacion)}<br>` : ""}${d.ae.si_entonces ? `<b>Si-entonces:</b> ${esc(d.ae.si_entonces)}` : ""}</p>` :
        `<p class="muted small">Construye tu alter ego en 7 etapas. Puedes escribir aquí o pedirle al agente que te pregunte etapa por etapa: lo que acordéis se guarda solo en este lienzo.</p>`}
      <div class="row-actions">
        <button class="btn-primary btn-sm" id="rp-ae-ai">${ico("ai_lab")} ${name ? "Sigue con la IA" : "Créalo con la IA"}</button>
        <button class="btn-secondary btn-sm" id="rp-ae-copy">${ico("clipboard")} Copiar mi lienzo</button>
      </div>
    </div>
    ${RP_AE.map(s => {
      const filled = s.fields.filter(f => (d.ae[f[0]] || "").trim()).length;
      return `
      <details class="card sen-tier rp-stage" style="--pc:${RP_COLOR}" ${state.rpAeOpen === s.n ? "open" : ""} data-stage="${s.n}">
        <summary class="sen-tier-head"><span>${ico(s.icon)} <b>Etapa ${s.n}: ${esc(s.name)}</b></span><span class="muted small">${filled === s.fields.length ? ico("check") : ""} ${filled}/${s.fields.length}</span></summary>
        ${s.fields.map(([k, label, ph]) => `
          <label class="rp-field"><span>${esc(label)}</span>
            <textarea class="search-input" rows="${k === "logros" || k === "usos" || k === "revision" ? 4 : 2}" maxlength="2000" data-ae="${k}" placeholder="${esc(ph)}">${esc(d.ae[k] || "")}</textarea></label>`).join("")}
        <div class="row-actions">
          <button class="btn-secondary btn-sm" data-aestage="${s.n}">${ico("ai_lab")} Ayúdame con esta etapa</button>
          <button class="link-btn" data-mod="${s.mod}">Ver la técnica</button>
        </div>
      </details>`;
    }).join("")}`;
  host.querySelectorAll("details[data-stage]").forEach(det => { det.ontoggle = () => { if (det.open) state.rpAeOpen = Number(det.dataset.stage); }; });
  host.querySelectorAll("[data-ae]").forEach(ta => {
    ta.oninput = () => { d.ae[ta.dataset.ae] = ta.value; d.ae.updated = new Date().toISOString(); saveSoon(); };
    ta.onchange = () => rpRepaintAeSummary();
  });
  host.querySelector("#rp-ae-ai").onclick = () => rpAsk({ mode: "alterego", text: "Vamos con mi alter ego. Sigue por la primera etapa que me falte." });
  host.querySelector("#rp-ae-copy").onclick = () => {
    const txt = RP_AE.map(s => `Etapa ${s.n}: ${s.name}\n` + s.fields.map(f => `- ${f[1]}: ${(d.ae[f[0]] || "").trim() || "—"}`).join("\n")).join("\n\n");
    keysCopy(txt).then(() => toast("Copiado", "Tu lienzo está en el portapapeles.", "good", "clipboard"));
  };
  host.querySelectorAll("[data-aestage]").forEach(b => {
    b.onclick = () => { const s = RP_AE[Number(b.dataset.aestage) - 1]; rpAsk({ mode: "alterego", text: `Ayúdame con la etapa ${s.n} de mi alter ego: «${s.name}».` }); };
  });
  host.querySelectorAll("[data-mod]").forEach(el => { el.onclick = () => go("module", { activeModuleId: el.dataset.mod, expandedPillar: "reprog" }); });
}
function rpRepaintAeSummary() { const y = window.scrollY; rpPaintAe(); window.scrollTo(0, y); rpRepaint(); }

/* ---------- Pestaña: programa de 6 semanas ---------- */
function rpPaintProgram() {
  const host = document.getElementById("rp-panel-program");
  if (!host) return;
  const d = rpData();
  const w = rpWeek();
  if (!d.program.start) {
    host.innerHTML = `
      <div class="card">
        <h3>${ico("calendar")} Programa de 6 semanas</h3>
        <p class="muted">Cada día, una práctica de 10-20 minutos y una acción en la vida real; cada domingo, una revisión de 15 minutos con el agente. De ver el programa (semana 1) a construir tu alter ego (semana 6), y al final repites los tests para comparar.</p>
        <ol class="rp-weeks-preview">${RP_PROGRAM.map(x => `<li><b>${esc(x.name)}</b></li>`).join("")}</ol>
        <p class="muted small">${ico("heart")} Si un día no puedes, haz la versión mínima de 2 minutos. Si algo te remueve más de lo esperado (llanto que no para, pánico, ideas de hacerte daño), para y busca ayuda profesional.</p>
        <button class="btn-primary" id="rp-start">${ico("flag")} Empezar el programa</button>
      </div>`;
    host.querySelector("#rp-start").onclick = (e) => {
      d.program.start = new Date().toISOString();
      reward(true, e.currentTarget, { base: 25 });
      persistProgress();
      toast("Programa empezado", "Semana 1: ver el programa. Empieza por los tests.", "quest", "calendar");
      rpRepaint();
    };
    return;
  }
  const done = rpProgramDone();
  host.innerHTML = `
    <div class="card">
      <h3>${ico("calendar")} Semana ${w} de 6 · ${done}/42 días</h3>
      <span class="mem-lvbar"><i style="width:${Math.round(done / 42 * 100)}%"></i></span>
      <p class="muted small">Empezaste el ${new Date(d.program.start).toLocaleDateString("es")}. Marca cada día cuando hagas la práctica y la acción. Puedes ir a tu ritmo: la semana actual se calcula por fecha, pero los días se marcan cuando tú quieras.</p>
    </div>
    ${RP_PROGRAM.map((wk, i) => {
      const n = i + 1;
      const wDone = wk.days.filter((_, k) => d.program.done[`${n}_${k + 1}`]).length;
      return `
      <details class="card sen-tier" style="--pc:${RP_COLOR}" ${n === (state.rpWeekOpen || w) ? "open" : ""} data-week="${n}">
        <summary class="sen-tier-head"><span>${n === w ? ico("flag") : ""} <b>Semana ${n}: ${esc(wk.name)}</b></span><span class="muted small">${wDone}/7</span></summary>
        ${wk.days.map((t, k) => {
          const key = `${n}_${k + 1}`;
          return `<label class="rp-day ${d.program.done[key] ? "done" : ""}"><input type="checkbox" data-day="${key}" ${d.program.done[key] ? "checked" : ""}> <span><b>Día ${k + 1}.</b> ${esc(t)}</span></label>`;
        }).join("")}
        <p class="muted small">Técnicas de esta semana: ${wk.mods.map(id => `<button class="link-btn" data-mod="${id}">${esc(rpModTitle(id))}</button>`).join(" · ")}</p>
        <div class="row-actions"><button class="btn-secondary btn-sm" data-weekai="${n}">${ico("ai_lab")} Revisión de la semana ${n} con la IA</button></div>
      </details>`;
    }).join("")}
    <p class="row-actions"><button class="link-btn" id="rp-restart">${ico("repeat")} Volver a empezar el programa</button></p>`;
  host.querySelectorAll("details[data-week]").forEach(det => { det.ontoggle = () => { if (det.open) state.rpWeekOpen = Number(det.dataset.week); }; });
  host.querySelectorAll("[data-day]").forEach(cb => {
    cb.onchange = () => {
      d.program.done[cb.dataset.day] = cb.checked;
      if (cb.checked) { track("reprog"); reward(true, cb, { base: 15 }); }
      persistProgress();
      cb.closest(".rp-day").classList.toggle("done", cb.checked);
      if (rpProgramDone() === 42) toast("¡Programa completado!", "Repite los tests y escribe tu plan para seguir solo.", "quest", "medal");
    };
  });
  host.querySelectorAll("[data-mod]").forEach(el => { el.onclick = () => go("module", { activeModuleId: el.dataset.mod, expandedPillar: "reprog" }); });
  host.querySelectorAll("[data-weekai]").forEach(b => { b.onclick = () => rpAsk({ mode: "revision", text: `Empezamos la revisión de la semana ${b.dataset.weekai} del programa.` }); });
  host.querySelector("#rp-restart").onclick = () => {
    if (!confirm("¿Volver a empezar el programa? Se borran las marcas de los días (tus tests y tu alter ego se quedan).")) return;
    d.program = { start: new Date().toISOString(), done: {} };
    persistProgress();
    rpRepaint();
  };
}

/* ---------- Pestaña: ejercicios prácticos por niveles ---------- */
function rpLevels() {
  const out = [];
  (rpPillar()?.modules || []).forEach(m => {
    let g = out.find(x => x.level === m.level);
    if (!g) { g = { level: m.level, name: m.level.split(" — ")[1] || m.level, num: (m.level.match(/Nivel (\d)/) || [])[1] || "?", mods: [] }; out.push(g); }
    g.mods.push(m);
  });
  return out;
}

function rpPaintField() {
  const host = document.getElementById("rp-panel-field");
  if (!host || typeof imgField !== "function") return;
  const d = rpData();
  const levels = rpLevels();
  const li = Math.min(state.rpLevel || 0, Math.max(0, levels.length - 1));
  const lv = levels[li];
  host.innerHTML = `
    <p class="muted small">${ico("ladder")} Cada técnica tiene ejercicios en escala: básico, medio y avanzado. Empieza por el nivel 1 y sube cuando los básicos te salgan solos. Mide del 0 al 10 antes y después y apúntalo al marcar «Lo hice».</p>
    <div class="img-levels">
      ${levels.map((g, k) => {
        const all = g.mods.flatMap(imgField);
        const done = all.filter(ex => (d.field[ex.id]?.done || 0) > 0).length;
        return `<button class="sen-tab ${k === li ? "active" : ""}" style="--tc:${RP_COLOR}" data-rplv="${k}"><span>Nivel ${esc(g.num)}</span><small>${esc(g.name)}</small><small>${done}/${all.length}</small></button>`;
      }).join("")}
    </div>
    ${lv ? lv.mods.map(m => {
      const list = imgField(m);
      const done = list.filter(ex => (d.field[ex.id]?.done || 0) > 0).length;
      return `
        <details class="card sen-tier img-mod" style="--pc:${RP_COLOR}" ${state.rpFieldOpen === m.id ? "open" : ""}>
          <summary class="sen-tier-head"><span>${ico(m.icon)} <b>${esc(m.title)}</b></span><span class="muted small">${done}/${list.length} hechos</span></summary>
          <p class="muted small">${esc(m.essence)} <button class="link-btn" data-mod="${m.id}">Ver la técnica</button></p>
          ${list.map(ex => {
            const rec = d.field[ex.id] || {};
            return `
              <div class="sen-ex ${rec.done ? "done" : ""}">
                <div class="sen-ex-text">
                  <b>${rec.done ? ico("check") : ""} ${esc(ex.tier)} · ${esc(ex.name)}</b>
                  <p>${esc(ex.text)}</p>
                  ${rec.done ? `<span class="muted small">Hecho ${rec.done} ${rec.done === 1 ? "vez" : "veces"}${rec.notes?.length ? ` · última nota: «${esc(rec.notes[rec.notes.length - 1])}»` : ""}</span>` : ""}
                </div>
                <div class="sen-ex-actions">
                  <button class="btn-secondary btn-sm" data-rpguide="${ex.id}" data-mid="${m.id}">${ico("ai_lab")} Guíame</button>
                  <button class="btn-primary btn-sm" data-rpdone="${ex.id}">${ico("check")} Lo hice</button>
                </div>
                <div class="sen-ex-note" id="rpnote-${ex.id}"></div>
              </div>`;
          }).join("")}
        </details>`;
    }).join("") : ""}`;
  host.querySelectorAll("[data-rplv]").forEach(el => { el.onclick = () => { sfx("click"); state.rpLevel = Number(el.dataset.rplv); rpPaintField(); }; });
  host.querySelectorAll("[data-mod]").forEach(el => { el.onclick = () => go("module", { activeModuleId: el.dataset.mod, expandedPillar: "reprog" }); });
  host.querySelectorAll("details.img-mod").forEach((det, k) => { det.ontoggle = () => { if (det.open) state.rpFieldOpen = lv.mods[k].id; }; });
  host.querySelectorAll("[data-rpguide]").forEach(b => {
    b.onclick = () => {
      const m = findModule(b.dataset.mid)?.mod;
      const ex = m && imgField(m).find(x => x.id === b.dataset.rpguide);
      if (ex) rpAsk({ mode: "sesion", text: `Guíame paso a paso en este ejercicio de «${m.title}» (${ex.tier}): «${ex.name}: ${ex.text}». Pide mi 0-10 al principio y al final.`, shown: `Guíame: ${ex.name} (${m.title})` });
    };
  });
  host.querySelectorAll("[data-rpdone]").forEach(b => { b.onclick = () => rpAskNote(b.dataset.rpdone, b); });
}

function rpAskNote(exId, btn) {
  const box = document.getElementById(`rpnote-${exId}`);
  if (!box) return;
  if (box.innerHTML) { box.innerHTML = ""; return; }
  box.innerHTML = `
    <textarea class="search-input" rows="2" maxlength="200" placeholder="¿Qué notaste? (opcional; por ejemplo: creencia 7 → 4, me costó al principio)"></textarea>
    <button class="btn-primary btn-sm">${ico("save")} Guardar</button>`;
  box.querySelector("textarea").focus();
  box.querySelector("button").onclick = async () => {
    const note = box.querySelector("textarea").value.trim();
    const d = rpData();
    const rec = d.field[exId] || { done: 0, notes: [] };
    rec.done += 1;
    rec.last = today();
    if (note) rec.notes = [...(rec.notes || []), note].slice(-5);
    d.field[exId] = rec;
    track("reprog");
    reward(true, btn, { base: 25 });
    await persistProgress();
    toast("Ejercicio hecho", "Reprogramación · +XP", "quest", "crown");
    const y = window.scrollY;
    rpPaintField();
    window.scrollTo(0, y);
  };
}
