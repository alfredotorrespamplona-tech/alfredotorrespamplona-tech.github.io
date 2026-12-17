/* ---------- Respira: ejercicios con conteo ----------
   Un círculo marca los tiempos (toma aire, aguanta, suelta, aprieta, empuja, descansa) con cuenta atrás, series,
   descansos, sonidos, voz y vibración. Lo usan el módulo «Energía sexual», «Lo necesito ahora» y la pantalla Respira.
   · RS = los ejercicios. lv = niveles: { s: series, r: descanso, b: bloques [{ t, ph: "in4 out6", n: veces, cue, lab, pose }] }
   · Fases: in (toma aire) hold (aguanta) out (suelta) empty (espera vacío) squeeze (aprieta) push (empuja suave) rest (suelta todo)
   · mode "waves" = subir y frenar (la escala del 0 al 10), sin reloj: avanza cuando la persona toca el botón.
   Todo se guarda en progress.breath = { h: [{ d, id, s, b, a, w }], lv, cfg, mine, opt }. */

const RS_T = {
  in: { n: "Toma aire", c: "#4a9dff" },
  hold: { n: "Aguanta", c: "#d99a2b" },
  out: { n: "Suelta el aire", c: "#1fb894" },
  empty: { n: "Espera, vacío", c: "#9b7bff" },
  squeeze: { n: "Aprieta", c: "#f4507f" },
  push: { n: "Empuja suave", c: "#ff8a3d" },
  rest: { n: "Suelta todo", c: "#8f88c8" },
  prep: { n: "Prepárate", c: "#ffd23f" },
  note: { n: "Ahora", c: "#ffd23f" },
  pause: { n: "Descansa", c: "#8f88c8" },
  close: { n: "Quédate quieto", c: "#8f88c8" }
};

const RS_GOALS = [
  { id: "calma", name: "Calmarme", icon: "cl_calm_pressure", q: "¿Qué tan nervioso estás?", up: false },
  { id: "dormir", name: "Dormir", icon: "im_hypnagogia", q: "¿Qué tan despierta está tu cabeza?", up: false },
  { id: "soltar", name: "Soltar la pelvis", icon: "im_health", q: "¿Cuánta tensión notas en la pelvis?", up: false },
  { id: "fuerza", name: "Músculo PC", icon: "bolt", q: "¿Qué tan bien notas ese músculo?", up: true },
  { id: "durar", name: "Durar más", icon: "stopwatch", q: "¿Qué tan en control te sientes?", up: true, adult: true },
  { id: "energia", name: "Energía", icon: "sparkles", q: "¿Qué tan despierto notas el cuerpo?", up: true },
  { id: "firme", name: "Erección y segunda ronda", icon: "levelup", q: "¿Qué tan tranquilo estás con tu erección?", up: true, adult: true },
  { id: "ella", name: "El placer de ella", icon: "sparkles", q: "¿Qué tan cerca se sienten?", up: true, adult: true },
  { id: "masaje", name: "Masajes", icon: "se_touch", q: "¿Qué tan relajados están?", up: true, adult: true },
  { id: "pareja", name: "En pareja", icon: "heart", q: "¿Qué tan cerca te sientes de tu pareja?", up: true, adult: true }
];

const rsL = (ph, n, s = 1, r = 30) => ({ s, r, b: [{ ph, n }] });
const RS_SAFE_PELVIS = "Sin dolor y sin hacer fuerza. Si te duele, si tienes una hernia o si se te escapa la orina, antes pregunta a un médico o a un fisioterapeuta de suelo pélvico.";
const RS_SAFE_DUO = "Los dos quieren, y cualquiera puede decir «para» sin dar explicaciones.";
const RS_SAFE_HOLD = "Nada de aguantar hasta marearte. Si estás embarazada o tienes problemas de corazón, de tensión o de epilepsia, hazlo sin las pausas.";

const RS = [
  /* ----- Calmarse ----- */
  { id: "sx_belly", name: "Respirar con la barriga", goal: ["calma", "durar"], icon: "pj_breathing_physiology", sc: "flow", flow: { in: "nose_belly", out: "nose_belly-" },
    get: "La base de todo: le dice a tu cuerpo que no hay peligro.",
    cue: { in: "La barriga se infla como un globo. El pecho, quieto.", out: "Se desinfla sola. Baja los hombros." },
    lv: [rsL("in4 out4", 15), rsL("in4 out6", 20), rsL("in5 out7", 25)] },
  { id: "sx_straw", name: "Soplar por una pajita", goal: ["calma", "durar"], icon: "vz_breath", sc: "flow", flow: { in: "nose_belly", out: "belly_mouth" },
    get: "El freno más rápido: soltar el aire muy largo.",
    cue: { in: "Por la nariz, hasta abajo.", out: "Labios juntos, como si soplaras por una pajita fina. La barriga no se hunde de golpe." },
    lv: [rsL("in4 out6", 12), rsL("in4 out8", 15), rsL("in4 hold2 out10", 15)] },
  { id: "suspiro", name: "Doble suspiro", goal: ["calma"], icon: "vz_breath", sc: "orb",
    get: "Dos tragos de aire y uno largo hacia fuera. Un minuto y baja el susto.",
    cue: { in: ["Toma aire por la nariz.", "Un poquito más, encima."], out: "Todo fuera por la boca, muy despacio." },
    lv: [rsL("in3 in1 out7", 6), rsL("in3 in1 out8", 12), rsL("in3 in1 out8", 25)] },
  { id: "tactica", name: "Respiración táctica", goal: ["calma"], icon: "cl_calm_pressure", sc: "orb",
    get: "Antes de una conversación difícil: cuatro vueltas y listo.",
    cue: { in: "Por la nariz.", hold: "Quieto, sin apretar la garganta.", out: "Despacio. Suelta la mandíbula." },
    lv: [rsL("in4 hold4 out6", 4), rsL("in4 hold4 out6", 10), rsL("in4 hold4 out8", 15)] },
  { id: "sx_box", name: "El cuadrado", goal: ["calma"], icon: "target", sc: "orb", safe: RS_SAFE_HOLD,
    get: "Cuatro lados iguales. Le da a la cabeza algo que contar.",
    cue: { in: "Sube por el primer lado.", hold: "Cruza por arriba, quieto.", out: "Baja por el otro lado.", empty: "Cruza por abajo, vacío." },
    lv: [rsL("in3 hold3 out3 empty3", 10), rsL("in4 hold4 out4 empty4", 12), rsL("in5 hold5 out5 empty5", 12)] },
  { id: "sx_feet", name: "Respirar por los pies", goal: ["calma", "energia"], icon: "pj_feedback_loop", sc: "flow", flow: { in: "feet_up", out: "feet_up-" },
    get: "Baja la cabeza a la tierra cuando piensas demasiado.",
    cue: { in: "Imagina que el aire entra por toda la planta de los pies.", out: "Los pies pesan. El calor de la cabeza baja al suelo." },
    lv: [rsL("in4 out6", 12), rsL("in4 out6", 24), rsL("in5 out7", 30)] },
  { id: "sx_melt", name: "Derretirte de arriba abajo", goal: ["calma", "dormir"], icon: "im_lecoq", sc: "zones",
    get: "Cada vez que sueltas el aire, una parte del cuerpo se vuelve agua.",
    zones: [["la cara y la mandíbula", 134, 104], ["la lengua y la garganta", 118, 134], ["los hombros", 108, 168], ["el pecho", 114, 204], ["la barriga", 120, 268], ["el suelo de la pelvis", 112, 338], ["los muslos", 180, 312], ["las piernas", 254, 384], ["los pies", 276, 452]],
    cue: { in: "Nota esa parte: {z}.", out: "{z}: se derrite como hielo al sol." },
    lv: [rsL("in4 out6", 9), rsL("in4 out7", 18), rsL("in5 out8", 27)] },
  { id: "sx_smile", name: "Sonrisa por dentro", goal: ["calma", "energia"], icon: "heart", sc: "flow", flow: { in: "base_heart", out: "heart_base" },
    get: "Cambia las prisas por cariño. También sirve antes de una charla difícil.",
    cue: { in: "Sonríe un poco. Recuerda a alguien que quieres.", out: "Ese calor baja del pecho a la barriga y a la pelvis." },
    lv: [rsL("in4 out6", 12), rsL("in5 out6", 18), rsL("in5 out7", 25)] },
  { id: "sx_sound", name: "Soltar el aire con voz", goal: ["calma", "durar"], icon: "vz_breath", sc: "flow", flow: { in: "nose_belly", out: "belly_mouth" },
    get: "La voz grave afloja la garganta, y la garganta afloja la pelvis.",
    cue: { in: "Hasta abajo.", out: ["Un «ooooh» grave, que vibre en la barriga.", "Un «aaaah» en el pecho.", "Un suspiro largo, con ganas."] }, hush: true,
    lv: [rsL("in4 out6", 9), rsL("in4 out8", 15), rsL("in5 out10", 18)] },
  { id: "sx_sleep", name: "Para dormir", goal: ["dormir"], icon: "im_hypnagogia", sc: "zones", quiet: true,
    get: "Aprietas todo el cuerpo, lo sueltas y bajas el ritmo hasta apagarte.",
    zones: [["la cara", 134, 96], ["la mandíbula", 134, 116], ["los hombros", 108, 168], ["el pecho", 114, 204], ["la barriga", 120, 268], ["la pelvis", 112, 330], ["las piernas", 254, 384], ["los pies", 276, 452]],
    end: "No hace falta que hagas nada más. Deja la pantalla boca abajo.",
    lv: [
      { s: 1, r: 0, b: [{ t: "Aprieta y suelta", ph: "squeeze6 rest10", n: 3, lab: { squeeze: "Aprieta todo el cuerpo" }, cue: { squeeze: "Puños, piernas, cara. Todo a la vez, sin dolor.", rest: "Suelta de golpe. Nota cuánto pesas." } }, { t: "Baja el ritmo", ph: "in4 out8", n: 16, cue: { in: "Piensa en {z}.", out: "Suelta {z}." } }] },
      { s: 1, r: 0, b: [{ t: "Aprieta y suelta", ph: "squeeze6 rest10", n: 3, lab: { squeeze: "Aprieta todo el cuerpo" }, cue: { squeeze: "Puños, piernas, cara. Todo a la vez, sin dolor.", rest: "Suelta de golpe. Nota cuánto pesas." } }, { t: "Baja el ritmo", ph: "in4 out8", n: 24, cue: { in: "Piensa en {z}.", out: "Suelta {z}." } }, { t: "Más lento", ph: "in4 out10", n: 24, cue: { in: "Sin prisa.", out: "{z}, dormida." } }] }
    ] },
  { id: "sx_yinyang", name: "Fuerte y suave", goal: ["calma", "durar"], icon: "im_perceive_compare", sc: "pelvis", safe: RS_SAFE_HOLD,
    get: "Unas con empuje y otras casi sin esfuerzo: entrena al cuerpo a pasar de excitado a tranquilo.",
    lv: [
      { s: 2, r: 15, b: [{ t: "Fuerte", ph: "in4 push3 out7", n: 4, cue: { in: "Hondo, a la barriga.", push: "Aguanta y empuja hacia abajo, como inflando.", out: "Por la boca, soplando por una pajita." } }, { t: "Suave", ph: "in4 out5", n: 6, cue: { in: "Por la nariz, sin ruido. Menos aire del que cabe.", out: "La pelvis se derrite como miel." } }] },
      { s: 3, r: 15, b: [{ t: "Fuerte", ph: "in4 push4 out8", n: 5, cue: { in: "Hondo, a la barriga.", push: "Aguanta y empuja hacia abajo, como inflando.", out: "Por la boca, soplando por una pajita." } }, { t: "Suave", ph: "in4 out6", n: 7, cue: { in: "Por la nariz, sin ruido. Menos aire del que cabe.", out: "La pelvis se derrite como miel." } }] }
    ] },

  /* ----- El suelo de la pelvis ----- */
  { id: "sx_find", name: "Encuentra el suelo de tu pelvis", goal: ["soltar", "fuerza"], icon: "im_schematic", sc: "pelvis", safe: RS_SAFE_PELVIS,
    get: "Notar los dos movimientos: hacia arriba (apretar) y hacia abajo (soltar).",
    lv: [{ s: 1, r: 0, b: [
      { t: "Arriba: apretar", ph: "squeeze3 rest6", n: 5, cue: { squeeze: "Como si cortaras el pis y aguantaras un gas. Nalgas y barriga, sueltas.", rest: "Déjalo caer. Tarda más de lo que crees." } },
      { t: "Abajo: soltar", ph: "in4 out6", n: 5, cue: { in: "El aire empuja la pelvis hacia abajo: se abre.", out: "Vuelve sola a su sitio. No la subas tú." } },
      { t: "Los dos", ph: "squeeze2 rest4 in4 out5", n: 5, cue: { squeeze: "Sube, flojito.", rest: "Cae.", in: "Se abre hacia abajo.", out: "Vuelve sola." } }] }] },
  { id: "sx_reverse", name: "Kegel inverso", goal: ["soltar", "durar"], icon: "im_mechanical", sc: "pelvis", safe: RS_SAFE_PELVIS,
    get: "Empujar muy suave hacia fuera para que el músculo aprenda a soltarse.",
    cue: { push: "Como cuando empieza a salir el pis. Fuerza: 3 de 10. Sigue respirando.", rest: "Nada. Deja que vuelva solo." },
    lv: [rsL("push5 rest7", 8), rsL("push10 rest10", 8, 2, 30), rsL("push20 rest10", 10, 3, 40)] },
  { id: "sx_front_back", name: "Kegel inverso: delante y detrás", goal: ["soltar"], icon: "im_perspective", sc: "pelvis", safe: RS_SAFE_PELVIS,
    get: "Aprender a soltar por separado la parte de delante y la de atrás.",
    lv: [
      { s: 1, r: 0, b: [{ t: "Delante", ph: "in4 push5 out5", n: 6, cue: { in: "Aire hasta abajo.", push: "Empuja suave hacia delante, como para hacer pis.", out: "Suelta." } }, { t: "Detrás", ph: "in4 out3 push5 rest3", n: 6, cue: { in: "Aire hasta abajo.", out: "Suéltalo.", push: "Abre atrás, como para dejar salir un gas. Sin fuerza.", rest: "Vuelve solo." } }] },
      { s: 2, r: 30, b: [{ t: "Delante", ph: "in4 push8 out6", n: 6, cue: { in: "Aire hasta abajo.", push: "Empuja suave hacia delante, como para hacer pis.", out: "Suelta." } }, { t: "Detrás", ph: "in4 out3 push7 rest4", n: 6, cue: { in: "Aire hasta abajo.", out: "Suéltalo.", push: "Abre atrás, como para dejar salir un gas. Sin fuerza.", rest: "Vuelve solo." } }] }
    ] },
  { id: "sx_rhythm", name: "Kegel inverso con ritmo", goal: ["soltar", "durar"], icon: "vz_rhythm_pulse", sc: "pelvis", safe: RS_SAFE_PELVIS,
    get: "Empujar y soltar al compás: el cuerpo aprende a no apretar cuando hay movimiento.",
    cue: { push: "Suave, a la mitad de tu fuerza.", rest: "Suelta." },
    lv: [rsL("push2 rest3", 12, 2, 30), rsL("push1 rest2", 15, 3, 30), rsL("push1 rest1", 20, 4, 30)] },
  { id: "sx_kegel", name: "Kegel: el músculo PC", goal: ["fuerza"], icon: "bolt", sc: "pelvis", safe: RS_SAFE_PELVIS + " Si ya notas la zona dura o dolorida, empieza por el Kegel inverso.",
    get: "Fuerza y control: aprieta contando, y suelta del todo.",
    cue: { squeeze: "Como si cortaras el pis, hacia arriba y adentro. No aguantes el aire.", rest: "Suelta del todo. Esto vale tanto como apretar." },
    lv: [rsL("squeeze3 rest6", 8, 2, 30), rsL("squeeze4 rest4", 10, 3, 40), rsL("squeeze6 rest6", 10, 3, 40), rsL("squeeze10 rest10", 10, 3, 60)] },
  { id: "sx_quick", name: "Apretones rápidos", goal: ["fuerza"], icon: "flame", sc: "pelvis", safe: RS_SAFE_PELVIS,
    get: "Pulsos cortos que llaman sangre a la zona.",
    cue: { squeeze: "¡Arriba!", rest: "Suelta." },
    lv: [rsL("squeeze1 rest2", 10, 2, 30), rsL("squeeze1 rest1", 10, 3, 30), rsL("squeeze1 rest1", 20, 4, 40)] },
  { id: "sx_release", name: "Doce minutos para soltar la pelvis", goal: ["soltar"], icon: "im_motion_scenes", sc: "pose", safe: RS_SAFE_PELVIS + " Ninguna postura debe doler: usa cojines.",
    get: "Seis posturas tumbado. La mejor sesión si pasas el día sentado.",
    lv: [rsPoses(5, 4, 5), rsPoses(12, 4, 6), rsPoses(16, 4, 7)] },
  { id: "sx_cat", name: "La mesa (postura del gato)", goal: ["soltar"], icon: "pj_muscle_reading", sc: "pose", safe: "Muñecas o rodillas doloridas: pon una manta o apoya los antebrazos.",
    get: "Cadera firme para que la pelvis no tenga que sujetarlo todo.",
    lv: [60, 100, 150].map((secs, i) => ({ s: i + 2, r: 30, b: [{ t: "A cuatro patas", pose: "gato", ph: "in4 out6", n: Math.round(secs / 10), cue: { in: "Barriga hacia el suelo, espalda larga.", out: "Mete un poco el coxis. Suelta la pelvis." } }] })) },
  { id: "sx_hips", name: "Mecer la cadera", goal: ["soltar", "energia"], icon: "im_dragon", sc: "hips",
    get: "Despierta una cadera dormida por la silla.",
    cue: { in: "Arquea: saca el coxis hacia atrás.", out: "Redondea: mételo hacia dentro." },
    lv: [rsL("in3 out3", 15, 2, 20), rsL("in3 out3", 20, 3, 20), rsL("in2 out2", 30, 3, 30)] },
  { id: "sx_weight", name: "Kegel inverso con peso", goal: ["soltar", "durar"], icon: "im_layers", sc: "pelvis", safe: "No lo hagas con hernia, embarazo o tensión alta. Dos kilos como mucho, bajo el ombligo. Si notas presión en la cabeza, es demasiado.",
    get: "Un saquito sobre la barriga te enseña adónde va el aire.",
    lv: [
      { s: 1, r: 0, b: [{ t: "Sube el peso", ph: "in4 hold2 out5", n: 6, cue: { in: "Tumbado. Levanta el peso con la barriga.", hold: "Arriba, sin apretar el cuello.", out: "Baja despacio." } }, { t: "Dirígelo abajo", ph: "in4 push5 out6", n: 5, cue: { in: "Levanta el peso.", push: "Lleva esa presión hacia los pies, suave.", out: "Suelta todo." } }] },
      { s: 2, r: 30, b: [{ t: "Sube el peso", ph: "in4 hold3 out5", n: 6, cue: { in: "Tumbado. Levanta el peso con la barriga.", hold: "Arriba, sin apretar el cuello.", out: "Baja despacio." } }, { t: "Dirígelo abajo", ph: "in4 push6 out6", n: 5, cue: { in: "Levanta el peso.", push: "Lleva esa presión hacia los pies, suave.", out: "Suelta todo." } }, { t: "Pulsos", ph: "in4 push1 push1 push1 out6", n: 5, lab: { push: "Pulso" }, cue: { in: "Levanta el peso.", push: "Empujoncito.", out: "Suelta todo." } }] }
    ] },
  { id: "sx_ball", name: "La pelota de tenis", goal: ["soltar"], icon: "eye", sc: "pose", safe: "Tres minutos como mucho: más tiempo corta la circulación y duerme la zona. Si te duele o se te duerme, quítala.",
    get: "Sentarte sobre una pelota blanda para que el músculo se rinda.",
    lv: [1, 2].map(k => ({ s: 1, r: 0, b: [["En el centro", "sentado", "Pelota entre los genitales y el ano. Si pesa mucho, apóyate en las manos."], ["Un poco a la derecha", "sentado", "Junto al hueso de sentarse."], ["Un poco a la izquierda", "sentado", "Junto al otro hueso."]].map(([t, pose, c]) => ({ t, pose, ph: "in4 out6", n: 3 * k, cue: { in: c, out: "Al soltar el aire, déjate caer sobre la pelota." } })) })) },

  /* ----- Durar más ----- */
  { id: "sx_waves", name: "Subir y frenar", goal: ["durar"], adult: true, icon: "chart", mode: "waves", sc: "waves", safe: "A solas, con calma y sin pantallas. Si hay dolor, sangre o curvatura nueva, para y consulta a un urólogo.",
    get: "La técnica con más respaldo: acercarte, parar, respirar y volver a empezar.",
    lv: [{ w: 2 }, { w: 3 }, { w: 5 }] },
  { id: "sx_pot", name: "La barriga de tambor", goal: ["durar"], adult: true, icon: "cl_controlled_errors", sc: "pelvis", safe: RS_SAFE_HOLD,
    get: "Llena, aguanta un momento y suelta. Baja el calentón sin parar.",
    cue: { in: "Saca barriga, como si estuvieras embarazado. El pecho, quieto.", hold: "Barriga llena. Pelvis suelta.", out: "Por la boca, metiendo la barriga poco a poco." },
    lv: [rsL("in4 hold2 out5", 10), rsL("in4 hold3 out6", 15), rsL("in3 hold4 out6", 20)] },
  { id: "sx_low_back", name: "Aire a los riñones", goal: ["durar"], adult: true, icon: "im_transform", sc: "pelvis",
    get: "Al revés que siempre: metes la barriga al tomar aire. Al principio es raro.",
    cue: { in: "Mete la barriga y manda el aire a la espalda baja. Pelvis suelta.", out: "Por la boca, con sonido. La barriga vuelve." },
    lv: [rsL("in4 out5", 8), rsL("in4 out6", 15), rsL("in4 out7", 22)] },
  { id: "sx_push_breath", name: "Respirar empujando abajo", goal: ["durar"], adult: true, icon: "ladder", sc: "pelvis", safe: RS_SAFE_HOLD,
    get: "El Kegel inverso metido dentro de la respiración. Nunca al volante.",
    cue: { in: "Hondo, hasta abajo.", push: "Aguanta y baja la presión hacia la vejiga. Suave.", out: "Suelta todo." },
    lv: [rsL("in4 push3 out6", 10), rsL("in4 push5 out6", 14), rsL("in4 push8 out8", 16)] },
  { id: "sx_glutes", name: "Nalgas sí, pelvis no", goal: ["durar"], adult: true, icon: "pj_muscle_reading", sc: "pelvis", safe: RS_SAFE_PELVIS,
    get: "Separar dos músculos que siempre van juntos: mover la cadera sin apretar lo de dentro.",
    lab: { squeeze: "Aprieta las nalgas", rest: "Suelta las nalgas" }, inner: "soft",
    cue: { squeeze: "Fuerza: 4 de 10. Por dentro, todo suelto.", rest: "Suelta y comprueba: ¿lo de dentro seguía flojo?" },
    lv: [rsL("squeeze3 rest5", 10), rsL("squeeze2 rest2", 15, 2, 30), rsL("squeeze1 rest1", 20, 3, 30)] },
  { id: "sx_brake", name: "El freno", goal: ["durar"], adult: true, icon: "stopwatch", sc: "pelvis", safe: "Es para bajar antes de llegar al final, no para cortarlo a la fuerza.",
    get: "Parar, apretar las nalgas un momento y soltar el aire muy largo.",
    lab: { squeeze: "Quieto. Aprieta las nalgas" },
    cue: { squeeze: "Nada se mueve.", out: "Suelta el aire y suelta las nalgas.", in: "Toma un poco.", rest: "Espera a que baje a 5." },
    lv: [rsL("squeeze4 out8 rest6", 5), rsL("squeeze5 out8 in3 out8 rest6", 6), rsL("squeeze5 out8 in3 out8 rest4", 10)] },
  { id: "sx_first3", name: "Los tres primeros minutos", goal: ["durar"], adult: true, icon: "flag", sc: "pelvis",
    get: "El ensayo de los tres minutos que más cuestan, minuto a minuto.",
    lv: [{ s: 1, r: 0, b: [
      { t: "Minuto 1. Para y mira", ph: "in4 out8", n: 5, cue: { in: "Acabas de empezar. Quieto.", out: "Mira a tu pareja. Afloja la pelvis." } },
      { t: "Minuto 2. Con voz", ph: "in4 out6", n: 6, cue: { in: "Hasta abajo.", out: "Con un sonido grave. Cadera lenta." } },
      { t: "Minuto 3. Muévete con las nalgas", ph: "in3 squeeze1 out4", n: 8, lab: { squeeze: "Nalgas" }, cue: { in: "Retrocede.", squeeze: "Avanza con las nalgas, no con lo de dentro.", out: "Suelta todo." } }] }] },
  { id: "sx_head", name: "Sal de tu cabeza", goal: ["durar", "calma"], adult: true, icon: "brain", sc: "orb",
    get: "Para cuando te vigilas: devuelve la atención a la piel.",
    cue: { in: ["¿Qué sienten tus manos?", "¿Qué temperatura hay?", "¿Qué hueles?", "¿Qué oyes cerca?", "¿Qué parte de ti toca algo?"], out: ["Quédate ahí.", "Solo eso.", "Sin nota, sin examen.", "Otra vez a la piel.", "Suelta la mandíbula."] },
    lv: [rsL("in4 out6", 10), rsL("in4 out6", 20), rsL("in4 out7", 30)] },

  /* ----- Energía (tradición taoísta) ----- */
  { id: "sx_testicle", name: "Respiración testicular", goal: ["energia"], adult: true, icon: "se_touch", sc: "flow", safe: "Es una práctica de atención: no se aprieta nada. Dolor fuerte y repentino en un testículo = urgencias, sin esperar.",
    get: "Llevar toda la atención a la base y aprender a moverla por el cuerpo.",
    lv: [
      { s: 1, r: 0, b: [{ t: "La base", ph: "in5 out5", n: 10, flow: { in: "base", out: "base" }, cue: { in: "La atención en la base. Como una esponja que se llena.", out: "Se recoge hacia dentro." } }] },
      { s: 1, r: 0, b: [{ t: "La base", ph: "in5 out5", n: 8, flow: { in: "base", out: "base" }, cue: { in: "La atención en la base. Como una esponja que se llena.", out: "Se recoge hacia dentro." } }, { t: "Sube por la espalda", ph: "in6 out6", n: 10, flow: { in: "spine_up", out: "crown" }, cue: { in: "Como por una pajita: base, coxis, espalda, coronilla.", out: "Se derrite dentro de la cabeza." } }] },
      { s: 1, r: 0, b: [{ t: "La base", ph: "in5 out5", n: 8, flow: { in: "base", out: "base" }, cue: { in: "La atención en la base. Como una esponja que se llena.", out: "Se recoge hacia dentro." } }, { t: "Sube por la espalda", ph: "in6 out6", n: 10, flow: { in: "spine_up", out: "crown" }, cue: { in: "Como por una pajita: base, coxis, espalda, coronilla.", out: "Se derrite dentro de la cabeza." } }, { t: "Da la vuelta", ph: "in6 out7", n: 14, flow: { in: "spine_up", out: "front_down" }, cue: { in: "Sube por detrás. Lengua en el paladar.", out: "Baja por delante como miel, hasta debajo del ombligo." } }] }
    ] },
  { id: "sx_sacrum", name: "Respirar por el sacro", goal: ["energia", "soltar"], icon: "im_bio_scripts", sc: "flow", flow: { in: "sacrum_in", out: "sacrum_in-" },
    get: "Despertar la base de la espalda, dormida por la silla.",
    cue: { in: "El aire entra por el hueso de encima de las nalgas.", out: "Sale por el mismo sitio, fresco." },
    lv: [rsL("in4 out5", 15), rsL("in5 out5", 30), rsL("in5 out6", 45)] },
  { id: "sx_orbit", name: "La vuelta completa (órbita)", goal: ["energia"], icon: "im_motion_scenes", sc: "flow", flow: { in: "spine_up", out: "front_down" },
    get: "Un paseo de la atención: sube por la espalda y baja por delante.",
    cue: { in: "Sube por la espalda hasta la coronilla. Lengua en el paladar.", out: "Baja por la cara, el pecho y la barriga, como miel." },
    lv: [rsL("in5 out6", 12), rsL("in6 out7", 24), rsL("in6 out8", 40)] },
  { id: "sx_dantian", name: "Respirar en el centro", goal: ["energia", "calma"], icon: "gem", sc: "flow", flow: { in: "qihai", out: "qihai-" },
    get: "Juntar la atención tres dedos por debajo del ombligo.",
    cue: { in: "Entra por debajo del ombligo y baja hasta la base.", hold: "Quieto. Tres latidos suaves abajo, casi imaginados.", out: "Vuelve al centro y sale." },
    lv: [rsL("in4 out5", 15), rsL("in5 hold3 out6", 20), rsL("in6 hold3 out7", 35)] },
  { id: "sx_waterfire", name: "Agua y fuego", goal: ["energia", "pareja"], icon: "im_combine", sc: "flow", flow: { in: "base_dantian", out: "heart_dantian" },
    get: "Juntar deseo y cariño en el mismo sitio: la barriga.",
    cue: { in: "El deseo sube de la pelvis a la barriga.", out: "El cariño baja del pecho a la barriga. Se mezclan." },
    lv: [rsL("in5 out6", 12), rsL("in5 out6", 24), rsL("in5 out7", 40)] },
  { id: "sx_bone", name: "Respirar por los huesos", goal: ["energia", "calma"], icon: "im_layers", sc: "zones",
    get: "Recorrer el cuerpo hueso por hueso hasta sentirlo entero.",
    zones: [["las manos", 248, 278], ["los brazos", 148, 226], ["los pies", 276, 452], ["las piernas", 254, 384], ["los muslos", 180, 312], ["la pelvis", 112, 330], ["la columna", 84, 244], ["las costillas", 112, 216], ["los hombros", 108, 168], ["el cráneo", 116, 84]],
    cue: { in: "{z}: el aire entra y aprieta hasta el hueso.", out: "{z}: sale calor, como una brasa." },
    end: "Para terminar: aplaude una vez y sopla fuerte. Suelta los brazos.",
    lv: [rsL("in5 out6", 10), rsL("in5 out6", 20), rsL("in5 out7", 30)] },
  { id: "sx_sips", name: "A sorbitos", goal: ["energia", "durar"], icon: "ladder", sc: "pelvis", safe: RS_SAFE_HOLD + " Ve antes al baño.",
    get: "Tomar el aire en sorbos cortos, dejando la pelvis abierta.",
    lab: { in: "Sorbo" },
    cue: { in: ["Un sorbo por la nariz.", "Otro.", "Otro.", "Y otro."], push: "La presión baja. Pelvis abierta.", out: "Todo fuera." },
    lv: [rsL("in1 in1 in1 push2 out6", 8), rsL("in1 in1 in1 in1 push3 out7", 12), rsL("in1 in1 in1 in1 in1 push4 out8", 15)] },
  { id: "sx_power", name: "Nueve y quieto", goal: ["energia", "durar"], icon: "trophy", sc: "flow", flow: { in: "base_dantian", out: "dantian" }, safe: "Siempre tumbado. Nada de agua, coche ni estar de pie. Si te hormiguean los dedos o te mareas, para. No lo hagas con epilepsia, embarazo, ansiedad fuerte ni problemas de corazón.",
    get: "Nueve respiraciones hondas y un silencio. Despeja.",
    lv: [
      { s: 2, r: 40, b: [{ t: "Nueve hondas", ph: "in2 out3", n: 9, cue: { in: "Hondo, a la barriga.", out: "Todo fuera." } }, { t: "El silencio", ph: "empty4 in4 hold6 out8", n: 1, cue: { empty: "Vacío. Cómodo.", in: "Entra despacio.", hold: "Atención debajo del ombligo.", out: "Suelta todo." } }] },
      { s: 3, r: 45, b: [{ t: "Nueve hondas", ph: "in2 out3", n: 9, cue: { in: "Hondo, a la barriga.", out: "Todo fuera." } }, { t: "El silencio", ph: "empty5 in4 hold10 out8", n: 1, cue: { empty: "Vacío. Cómodo.", in: "Entra despacio.", hold: "Atención debajo del ombligo.", out: "Suelta todo." } }] }
    ] },

  /* ----- En pareja ----- */
  { id: "sx_eye", name: "Respirar mirándose", goal: ["pareja"], adult: true, icon: "eye", sc: "pair", alt: true,
    get: "Cinco minutos de ojos y aire. Baja los nervios de los dos.",
    cue: { in: "Tú tomas aire, tu pareja lo suelta.", out: "Tú sueltas, tu pareja toma." },
    lv: [rsL("in4 out4", 12), rsL("in5 out5", 24), rsL("in5 out5", 36)] },
  { id: "sx_yabyum", name: "Respirar abrazados", goal: ["pareja"], adult: true, icon: "heart", sc: "pair",
    get: "Sentados frente a frente, al mismo ritmo.",
    cue: { in: "Los dos a la vez. Nota su espalda crecer.", out: "Los dos sueltan. Los hombros caen." },
    lv: [rsL("in4 out5", 15), rsL("in5 out6", 24), rsL("in5 out6", 40)] },
  { id: "sx_slow", name: "Diez minutos sin meta", goal: ["pareja"], adult: true, icon: "se_touch", sc: "pair", safe: "Los dos quieren, y cualquiera puede decir «para» sin dar explicaciones.",
    get: "Caricias por turnos, sin tener que llegar a nada.",
    lv: [{ s: 1, r: 0, b: [
      { t: "Mírense y respiren", ph: "in5 out5", n: 9, cue: { in: "Quietos, cogidos de las manos.", out: "Suelten los hombros." } },
      { t: "Tú das", ph: "in5 out6", n: 18, cue: { in: "Espalda, pelo, brazos, pies. Despacio.", out: ["Pregunta: ¿así o más suave?", "Más lento todavía.", "Solo nota la piel."] } },
      { t: "Tú recibes", ph: "in5 out6", n: 18, cue: { in: "No hagas nada.", out: ["Di una cosa que te gusta.", "Suelta la pelvis.", "Solo nota la piel."] } },
      { t: "Abrazo", ph: "in5 out6", n: 9, cue: { in: "Los dos a la vez.", out: "Quietos." } }] }] },
  { id: "sx_recover", name: "Recuperarte", goal: ["energia", "calma"], adult: true, icon: "restore", sc: "flow", flow: { in: "feet_up", out: "feet_up-" },
    get: "Cinco minutos tranquilos para después, en vez de correr al móvil.",
    cue: { in: "Recoge un poco los dedos de los pies. El aire sube por las piernas.", out: "Afloja los pies. Calor en la espalda baja." },
    lv: [rsL("in5 out7", 15), rsL("in5 out7", 25), rsL("in5 out7", 50)] },

  /* ----- Controlar la excitación, con pareja ----- */
  { id: "sx_stopgo", name: "Parar y seguir, en pareja", goal: ["durar"], adult: true, icon: "repeat", sc: "orb", safe: RS_SAFE_DUO,
    get: "Tu pareja acaricia, tú cuentas; en el 7 paran y bajas a 4. Tres veces.",
    lv: [
      { s: 3, r: 0, b: [{ t: "Acaricia y cuenta", ph: "in4 out6", n: 6, cue: { in: ["Despacio. ¿Por qué número vas?", "Nota la piel, no el final.", "Cuenta por dentro."], out: "Suelta la pelvis." } }, { t: "En el 7: «para»", ph: "in3 out8", n: 4, lab: { out: "Sopla largo" }, cue: { in: "Manos quietas. Nadie se disculpa.", out: "Muy largo. Baja hasta el 4." } }] },
      { s: 4, r: 0, b: [{ t: "Acaricia y cuenta", ph: "in4 out6", n: 9, cue: { in: ["Despacio. ¿Por qué número vas?", "Nota la piel, no el final.", "Cuenta por dentro."], out: "Suelta la pelvis." } }, { t: "En el 7: «para»", ph: "in3 out8", n: 3, lab: { out: "Sopla largo" }, cue: { in: "Manos quietas.", out: "Muy largo. Baja hasta el 4." } }] }] },
  { id: "sx_squeeze", name: "El apretón", goal: ["durar"], adult: true, icon: "target", sc: "orb", safe: "Firme pero sin dolor. Es para bajar en el 7, no para cortar en el 9.",
    get: "Subir, parar en el 7, apretar diez segundos bajo la cabeza del pene y esperar.",
    lv: [{ s: 3, r: 0, b: [
      { t: "Sube hasta el 7", ph: "in4 out5", n: 6, cue: { in: "Despacio.", out: "¿Por qué número vas?" } },
      { t: "Aprieta", ph: "squeeze10", n: 1, lab: { squeeze: "Aprieta firme" }, cue: { squeeze: "Pulgar delante, dos dedos detrás, bajo la cabeza." } },
      { t: "Quieto", ph: "in4 out8", n: 3, cue: { in: "Suelta la mano.", out: "Aire largo. Espera a que baje." } }] }] },
  { id: "sx_valley", name: "Quedarte en el seis", goal: ["durar", "energia"], adult: true, icon: "sparkles", sc: "orb",
    get: "Ni subir ni bajar: diez minutos a gusto en el seis.",
    lv: [
      { s: 1, r: 0, b: [{ t: "Sube a 6", ph: "in4 out6", n: 5, cue: { in: "Despacio.", out: "El 6: muy rico y podrías seguir." } }, { t: "Afloja", ph: "in4 out7", n: 4, cue: { in: ["Mandíbula.", "Barriga.", "Nalgas.", "Todo."], out: "Suéltalo." } }, { t: "Quédate", ph: "in4 out6", n: 18, cue: { in: ["Muévete la mitad.", "Si sube a 7, la cuarta parte.", "Si baja a 5, un poco más."], out: "Pelvis blanda." } }, { t: "Reparte el calor", ph: "in5 out7", n: 6, cue: { in: ["Nota las piernas.", "La espalda.", "La cara."], out: "El calor se reparte." } }] },
      { s: 1, r: 0, b: [{ t: "Sube a 6", ph: "in4 out6", n: 5, cue: { in: "Despacio.", out: "El 6: muy rico y podrías seguir." } }, { t: "Afloja", ph: "in4 out7", n: 4, cue: { in: ["Mandíbula.", "Barriga.", "Nalgas.", "Todo."], out: "Suéltalo." } }, { t: "Quédate", ph: "in4 out6", n: 40, cue: { in: ["Muévete la mitad.", "Si sube a 7, la cuarta parte.", "Si baja a 5, un poco más."], out: "Pelvis blanda." } }, { t: "Reparte el calor", ph: "in5 out7", n: 8, cue: { in: ["Nota las piernas.", "La espalda.", "La cara."], out: "El calor se reparte." } }] }] },

  /* ----- Erección y segunda ronda ----- */
  { id: "sx_wane", name: "Dejarla ir y que vuelva", goal: ["firme"], adult: true, icon: "repeat", sc: "orb",
    get: "Subir, dejar que baje del todo y que vuelva sola. Quita el miedo.",
    lv: [2, 3].map(s => ({ s, r: 0, b: [
      { t: "Que llegue", ph: "in4 out6", n: 8, cue: { in: "Caricias sin prisa.", out: "Piensa en la piel, no en el resultado." } },
      { t: "Para y deja que baje", ph: "in4 out8", n: 7, cue: { in: "Manos quietas.", out: ["Sí, del todo.", "No pasa nada.", "Siempre vuelve."] } },
      { t: "Vuelve", ph: "in4 out6", n: 8, cue: { in: "Caricia lenta.", out: ["Calor.", "Textura.", "Sin mirar."] } }] })) },
  { id: "sx_base", name: "Despertar la base", goal: ["firme"], adult: true, icon: "se_touch", sc: "pelvis", safe: "Suave y sin tirar. Nada de aparatos ni estiramientos. Si hay dolor, bulto o curva nueva, al urólogo.",
    get: "Tres minutos de calor y masaje suave de la base hacia arriba.",
    lv: [{ s: 1, r: 0, b: [
      { t: "Calor", ph: "in4 out6", n: 6, cue: { in: "Un paño tibio sobre la zona.", out: "Todo se afloja." } },
      { t: "La base", ph: "in4 out6", n: 6, cue: { in: "Dos dedos, círculos suaves.", out: "Entre los testículos y el ano." } },
      { t: "De abajo arriba", ph: "in4 out6", n: 6, cue: { in: "Con lubricante, despacio.", out: "Sin tocar la punta." } },
      { t: "Suelta", ph: "in4 out8", n: 5, cue: { in: "Hasta abajo.", out: "Pelvis floja." } }] }] },
  { id: "sx_rescue", name: "El rescate", goal: ["firme", "pareja"], adult: true, icon: "stopwatch", sc: "orb",
    get: "Si baja a mitad de camino: frase, aire, ella y apretones.",
    lv: [{ s: 1, r: 0, b: [
      { t: "La frase", ph: "in3 out5", n: 2, cue: { in: "Sonríe.", out: "«Tranquila, vuelve. Ven aquí.»" } },
      { t: "Tres soplos largos", ph: "in4 out10", n: 3, cue: { in: "Hasta abajo.", out: "Caen los hombros y la pelvis." } },
      { t: "Todo para ella", ph: "in4 out6", n: 6, cue: { in: ["Bésale el cuello.", "Las manos en su espalda.", "Despacio."], out: "Tu cabeza se va de ti." } },
      { t: "Diez apretones", ph: "squeeze1 rest1", n: 10, lab: { squeeze: "Aprieta", rest: "Suelta" }, cue: { squeeze: "Músculo PC y nalgas.", rest: "Suelta." } },
      { t: "Vuelve", ph: "in4 out6", n: 4, cue: { in: "Que te acaricie.", out: "Sin mirar el resultado." } }] }] },
  { id: "sx_after1", name: "Los diez minutos después", goal: ["firme", "pareja"], adult: true, icon: "restore", sc: "pic",
    get: "Justo después de la primera: abrazo, aire largo, agua y manos para ella.",
    lv: [{ s: 1, r: 0, b: [
      { t: "Quietos y abrazados", ph: "in4 out6", n: 6, pic: "p_cuchara", cue: { in: "Nada de saltar al baño ni al móvil.", out: "Quieto." } },
      { t: "Aire largo", ph: "in4 out8", n: 6, cue: { in: "Entra en cuatro.", out: "Sale en ocho. Baja el corazón." } },
      { t: "Agua y manta", ph: "in4 out6", n: 4, cue: { in: "Un vaso de agua.", out: "Que no te enfríes." } },
      { t: "Ahora tú", ph: "in4 out6", n: 9, cue: { in: ["Dilo: «ahora tú».", "Muslos, vientre.", "Despacio."], out: "Nada sobre tu punta: está sensible." } }] }] },
  { id: "sx_second", name: "La segunda ronda", goal: ["firme", "pareja"], adult: true, icon: "levelup", sc: "pic", safe: "Si no llega, no pasa nada: ella ya llegó y el abrazo cuenta. Nunca pastillas de otro.",
    get: "Calma, todo para ella, calor en la base y juego sin meta.",
    lv: [[20, 30, 12, 12], [50, 75, 25, 25]].map(([a, b, c, d]) => ({ s: 1, r: 0, b: [
      { t: "Calma", ph: "in5 out7", n: a, pic: "p_cuchara", cue: { in: ["Abrazo.", "Agua.", "Quietos."], out: "Aire largo." } },
      { t: "Todo para ella", ph: "in5 out7", n: b, pic: "p_cuchara", cue: { in: ["Manos o boca.", "Sin mirarte a ti.", "Pregunta: ¿así o más suave?"], out: "Verla disfrutar te enciende." } },
      { t: "Calor en la base", ph: "in4 squeeze1 out5", n: c, lab: { squeeze: "Aprieta" }, cue: { in: "Masaje suave en el perineo.", squeeze: "Un apretón.", out: "Suelta. Sin tocar la punta." } },
      { t: "Sin meta", ph: "in5 out7", n: d, pic: "p_lado", cue: { in: ["Roce con lubricante.", "De lado, despacio.", "Si no, abrazados."], out: "Lo que venga, viene." } }] })) },

  /* ----- El placer de ella ----- */
  { id: "sx_her_20", name: "Calentar veinte minutos", goal: ["ella"], adult: true, icon: "flame", sc: "pic", safe: RS_SAFE_DUO,
    get: "Cinco de abrazo, cinco de espalda, cinco de orillas y cinco rozando. El centro, al final.",
    lv: [10, 25].map(n => ({ s: 1, r: 0, b: [
      { t: "Abrazo y besos", ph: "in5 out7", n, pic: "abrazo_0", cue: { in: ["Respiren juntos.", "Besos lentos.", "La ropa puesta."], out: "Sin prisa." } },
      { t: "Espalda, cabeza y pies", ph: "in5 out7", n, pic: "m_espalda", cue: { in: ["La mano entera.", "Hombros.", "Cabeza.", "Pies."], out: "Despacio." } },
      { t: "Las orillas", ph: "in5 out7", n, pic: "m_pies", cue: { in: ["Cuello.", "Vientre.", "Dentro de los muslos.", "Detrás de las rodillas."], out: "Sin llegar al centro." } },
      { t: "Rozar y alejarse", ph: "in5 out7", n, pic: "m_yoni", cue: { in: ["Pasa cerca.", "Y aléjate.", "Espera a que su cadera te busque."], out: "Ella decide cuándo." } }] })) },
  { id: "sx_peaks", name: "Subir y pausar", goal: ["ella"], adult: true, icon: "ladder", sc: "orb",
    get: "Tres pausas pequeñas y a la cuarta, hasta arriba.",
    lv: [{ s: 1, r: 0, b: [1, 2, 3].flatMap(i => [
      { t: `Sube ${i}`, ph: "in4 out6", n: 6, cue: { in: "Mismo ritmo.", out: "«Avísame en el siete.»" } },
      { t: `Pausa ${i}`, ph: "in4 out8", n: 2, cue: { in: "Mitad de presión. La mano no se va.", out: "Quieto." } }]).concat([{ t: "Ahora, sin parar", ph: "in4 out6", n: 10, cue: { in: "Igual.", out: "No cambies nada." } }]) }] },
  { id: "sx_same", name: "No cambies nada", goal: ["ella"], adult: true, icon: "vz_rhythm_pulse", sc: "orb",
    get: "Un metrónomo para tu mano: mismo sitio, mismo ritmo, misma fuerza.",
    lab: { in: "Igual", out: "Igual" },
    cue: { in: ["Mismo sitio.", "Mismo ritmo.", "Misma fuerza."], out: ["No aceleres.", "Aunque gima, igual.", "Igual."] },
    lv: [rsL("in2 out2", 30), rsL("in2 out2", 60), rsL("in2 out2", 90)] },

  /* ----- Posturas ----- */
  { id: "sx_p_cat", name: "El balanceo pegado", goal: ["ella", "pareja"], adult: true, icon: "im_motor", sc: "pic", pic: "p_cat",
    get: "Mecerse por turnos, sin entrar y salir.",
    lab: { in: "Empuja ella", out: "Empujas tú" },
    cue: { in: "Ella sube la pelvis; tú cedes.", out: "Tú bajas; ella cede." },
    lv: [rsL("in3 out3", 20), rsL("in3 out3", 40), rsL("in3 out3", 80)] },
  { id: "sx_p_top", name: "El columpio", goal: ["ella", "pareja"], adult: true, icon: "crown", sc: "pic", pic: "p_montada",
    get: "Ella arriba, adelante y atrás, pegada. Tú, quieto.",
    lab: { in: "Adelante", out: "Atrás" },
    cue: { in: "Pegada a ti.", out: "Tú, quieto. Aire largo." },
    lv: [rsL("in3 out3", 20), rsL("in3 out3", 40), rsL("in3 out3", 80)] },
  { id: "sx_p_lotus", name: "El abrazo sentado", goal: ["pareja"], adult: true, icon: "face_calida", sc: "pic", pic: "abrazo_0",
    get: "Mismo aire y luego mecerse, abrazados.",
    lv: [12, 30].map(n => ({ s: 1, r: 0, b: [
      { t: "Mismo aire", ph: "in5 out5", n: 6, cue: { in: "Los dos a la vez.", out: "Pecho con pecho." } },
      { t: "Mecerse", ph: "in3 out3", n, lab: { in: "Adelante", out: "Atrás" }, cue: { in: "Muy pequeño.", out: "Mirándose." } }] })) },

  /* ----- Masajes ----- */
  { id: "sx_m_back", name: "Masaje de espalda", goal: ["masaje"], adult: true, icon: "se_touch", sc: "pic", pic: "m_espalda", safe: RS_SAFE_DUO,
    get: "Quince minutos: relaja primero y despierta después. Respira lento: tus manos van a tu ritmo.",
    lv: [[3, 10, 12, 8, 5], [5, 20, 25, 15, 10]].map(([a, b, c, d, e]) => ({ s: 1, r: 0, b: [
      { t: "Manos quietas", ph: "in5 out7", n: a, cue: { in: "Calienta el aceite en tus manos.", out: "Las dos palmas, quietas, en su espalda." } },
      { t: "Pasadas largas", ph: "in5 out7", n: b, cue: { in: "De la cadera a los hombros.", out: "Y vuelve por los lados." } },
      { t: "Hombros y espalda", ph: "in5 out7", n: c, cue: { in: ["Amasa los hombros.", "El cuello.", "A los lados de la columna, nunca encima."], out: "Despacio." } },
      { t: "Nalgas y muslos", ph: "in5 out7", n: d, cue: { in: ["Puños suaves.", "Muslos por detrás."], out: "Toda la mano." } },
      { t: "Yemas", ph: "in5 out7", n: e, cue: { in: "Casi sin tocar.", out: "Se le eriza la piel." } }] })) },
  { id: "sx_m_feet", name: "Masaje de pies y piernas", goal: ["masaje"], adult: true, icon: "gift", sc: "pic", pic: "m_pies", safe: "Con varices o hinchazón, muy suave o nada.",
    get: "De los pies al muslo, siempre hacia arriba.",
    lv: [[8, 6, 6, 6], [15, 10, 10, 10]].map(([a, b, c, d]) => ({ s: 1, r: 0, b: [
      { t: "Pies", ph: "in5 out7", n: a, cue: { in: ["Pulgares por la planta.", "Dedo por dedo.", "El talón."], out: "Firme, sin cosquillas." } },
      { t: "Pantorrillas", ph: "in5 out7", n: b, cue: { in: "Del tobillo a la rodilla.", out: "Siempre hacia arriba." } },
      { t: "Muslos", ph: "in5 out7", n: c, cue: { in: "Por fuera y por delante.", out: "La palma entera." } },
      { t: "El interior", ph: "in5 out7", n: d, cue: { in: "Detrás de la rodilla, por dentro del muslo.", out: "Muy lento. Para antes del centro." } }] })) },
  { id: "sx_m_head", name: "Masaje de cabeza y cara", goal: ["masaje", "dormir"], adult: true, icon: "face_calma", sc: "pic", pic: "m_cabeza",
    get: "Ocho minutos en silencio para vaciarle la cabeza.",
    lv: [{ s: 1, r: 0, b: [
      { t: "La nuca pesa", ph: "in5 out7", n: 5, cue: { in: "Las dos manos bajo su nuca.", out: "Que pese." } },
      { t: "Sienes y frente", ph: "in5 out7", n: 10, cue: { in: "Círculos lentos en las sienes.", out: "Del centro de la frente hacia fuera." } },
      { t: "Mandíbula y orejas", ph: "in5 out7", n: 10, cue: { in: "La mandíbula, suelta.", out: "Las orejas, de arriba abajo." } },
      { t: "El pelo", ph: "in5 out7", n: 10, cue: { in: "Yemas por todo el cuero cabelludo.", out: "Como lavándolo." } },
      { t: "La mano en el pecho", ph: "in5 out7", n: 5, cue: { in: "Una mano en su pecho.", out: "Respiren juntos." } }] }] },
  { id: "sx_m_yoni", name: "Masaje yoni", goal: ["masaje"], adult: true, icon: "sparkles", sc: "pic", pic: "m_yoni", safe: RS_SAFE_DUO + " Uñas cortas y lubricante. Si llora o tiembla, se para, se abraza y se respira.",
    get: "Un masaje solo para ella, por fases y sin meta. Nada tiene que pasar después.",
    lv: [[12, 15, 18, 18, 5], [25, 35, 40, 40, 10]].map(([a, b, c, d, e]) => ({ s: 1, r: 0, b: [
      { t: "Llegar", ph: "in5 out7", n: a, cue: { in: ["Tu mano en su corazón.", "La otra, quieta y tibia, sobre el pubis.", "Respiren juntos."], out: "Nada más." } },
      { t: "Las orillas", ph: "in5 out7", n: b, cue: { in: ["Aceite tibio en el vientre.", "Las ingles.", "Los muslos."], out: "Presiona y levanta, como amasando." } },
      { t: "Por fuera y los labios", ph: "in5 out7", n: c, cue: { in: ["Mucho lubricante.", "Los labios, uno a uno, entre las yemas.", "Pregunta: ¿así o así?"], out: "Lo que le guste, no lo cambies." } },
      { t: "El clítoris, a lo largo", ph: "in5 out7", n: d, cue: { in: ["Muy suave.", "A lo largo, despacio.", "Dentro, solo si ella lo pide."], out: "Sigue así hasta que te diga." } },
      { t: "Cierre", ph: "in5 out7", n: e, cue: { in: "La mano quieta.", out: "Una manta. Silencio." } }] })) },
  { id: "sx_m_lingam", name: "Masaje lingam", goal: ["masaje", "durar"], adult: true, icon: "flame", sc: "pic", pic: "m_lingam", safe: RS_SAFE_DUO + " El aceite rompe el preservativo de látex: límpienlo bien antes.",
    get: "Un masaje solo para él, sin tener que cumplir: caricias lentas y olas.",
    lv: [{ s: 1, r: 0, b: [
      { t: "Aprender a recibir", ph: "in5 out7", n: 8, cue: { in: "Él, manos quietas.", out: "Solo dice: suave, firme, lento." } },
      { t: "Arraigo", ph: "in5 out7", n: 10, cue: { in: "Una mano en su pecho.", out: "La otra, quieta en el perineo." } },
      { t: "Caricias", ph: "in5 out7", n: 20, cue: { in: ["Vientre y muslos.", "Los testículos, muy suave.", "El tronco, de abajo arriba."], out: "Cambia de mano y de ritmo." } },
      ...[1, 2, 3].flatMap(i => [
        { t: `Ola ${i}: sube`, ph: "in4 out6", n: 6, cue: { in: "Despacio.", out: "En el 7, avisa." } },
        { t: `Ola ${i}: baja`, ph: "in4 out8", n: 4, cue: { in: "Mano quieta en la base.", out: "Baja a 4." } }]),
      { t: "Cierre", ph: "in5 out7", n: 6, cue: { in: "Termine o no, da igual.", out: "Abrazo." } }] }] },
  { id: "sx_m_sense", name: "Los cinco sentidos", goal: ["masaje", "pareja"], adult: true, icon: "se_training_plan", sc: "orb", safe: RS_SAFE_DUO,
    get: "Oler, oír, probar, tocar y mirarse: dos minutos cada uno.",
    lv: [{ s: 1, r: 0, b: [
      { t: "Oler", ph: "in5 out7", n: 10, cue: { in: "Un aceite o una colonia, cerca.", out: "Despacio." } },
      { t: "Oír", ph: "in5 out7", n: 10, cue: { in: "La canción, o tu voz al oído.", out: "Bajito." } },
      { t: "Probar", ph: "in5 out7", n: 10, cue: { in: "Una fresa, un trozo de chocolate.", out: "Que se deshaga." } },
      { t: "Tocar", ph: "in5 out7", n: 10, cue: { in: ["La pluma.", "El hielo, un segundo.", "La mano tibia."], out: "Sin sustos." } },
      { t: "Mirarse", ph: "in5 out7", n: 5, cue: { in: "Fuera el pañuelo.", out: "Sin hablar." } }] }] },
  { id: "sx_m_session", name: "Una noche de una hora", goal: ["masaje", "pareja"], adult: true, icon: "party", sc: "orb", safe: RS_SAFE_DUO,
    get: "Llegar, mirarse, masaje uno y uno, lo que pida el cuerpo y abrazo.",
    lv: [{ s: 1, r: 0, b: [
      { t: "Llegar", ph: "in5 out7", n: 25, cue: { in: ["Ducha.", "Móviles fuera.", "Luz baja."], out: "Despacio." } },
      { t: "Mirarse y agradecer", ph: "in5 out7", n: 25, cue: { in: ["Respiren juntos.", "Una cosa que le agradeces."], out: "Sin prisa." } },
      { t: "Masaje: ella recibe", ph: "in5 out7", n: 75, cue: { in: ["Espalda.", "Pies.", "Cabeza."], out: "Ella solo recibe." } },
      { t: "Masaje: tú recibes", ph: "in5 out7", n: 75, cue: { in: ["Espalda.", "Pies.", "Cabeza."], out: "Tú solo recibes." } },
      { t: "Lo que pida el cuerpo", ph: "in5 out7", n: 50, cue: { in: "Lo que los dos quieran.", out: "O nada, y está bien." } },
      { t: "Abrazo", ph: "in5 out7", n: 50, cue: { in: "Quietos.", out: "Agua y manta." } }] }] },
  { id: "sx_after", name: "Los diez minutos de después", goal: ["pareja"], adult: true, icon: "heart", sc: "pic", pic: "p_cuchara",
    get: "Quietos, seis respiraciones, una frase y abrazo.",
    lv: [{ s: 1, r: 0, b: [
      { t: "Quietos", ph: "in5 out7", n: 10, cue: { in: "Nada de móvil.", out: "Abrazados." } },
      { t: "Seis respiraciones", ph: "in4 out8", n: 6, cue: { in: "Juntos.", out: "Largo." } },
      { t: "Una frase", ph: "in4 out6", n: 2, cue: { in: "Algo concreto que te gustó.", out: "«Me encantó cuando…»" } },
      { t: "Agua, risa y abrazo", ph: "in5 out7", n: 20, cue: { in: "Agua para los dos.", out: "Quietos." } }] }] }
];

/* Técnicas de otros módulos que también abren un ejercicio de aquí. */
const RS_ALIAS = { lv_exhale: "suspiro", vz_breath: "sx_belly", cl_calm_pressure: "tactica", lv_body_scan: "sx_melt", lv_sleep: "sx_sleep", sx_scale: "sx_waves" };

function rsPoses(n, i, o) {
  const ph = `in${i} out${o}`, out = "Al soltar el aire, la pelvis se derrite.";
  return { s: 1, r: 0, b: [
    ["Cadera en alto", "sacro", "Boca arriba, un cojín duro bajo el hueso de encima de las nalgas."],
    ["Piernas abiertas arriba", "arriba", "Sube las rodillas y déjalas caer a los lados. Sujétalas por detrás."],
    ["Mariposa", "mariposa", "Quita el cojín. Plantas juntas, rodillas fuera, con cojines debajo."],
    ["Una pierna: derecha", "cuatro", "Estira la izquierda y deja doblada la derecha."],
    ["Una pierna: izquierda", "cuatro2", "Al revés: estira la derecha."],
    ["La rana", "rana", "Boca abajo, rodillas bien abiertas, apoyado en los codos."]
  ].map(([t, pose, c]) => ({ t, pose, ph, n, cue: { in: c, out } })) };
}

/* ---------- Datos ---------- */

const RSX = {}; // la sesión abierta

function rsData() {
  const b = state.progress.breath ||= {};
  b.h ||= []; b.lv ||= {}; b.cfg ||= {}; b.mine ||= [];
  b.opt = { bell: true, sea: false, tick: false, voice: true, vibe: true, ...b.opt };
  return b;
}
function rsMine() { return rsData().mine.map(m => ({ id: m.id, name: m.name, goal: ["mio"], icon: "star", sc: "orb", mine: true, get: "Tu ejercicio.", lv: [rsL(m.ph, m.n, m.s, m.r)] })); }
function rsOf(id) { return RS.find(x => x.id === (RS_ALIAS[id] || id)) || rsMine().find(x => x.id === id) || null; }
function rsAdult() { return !!state.progress.adult; }
function rsGoal(ex) { return RS_GOALS.find(g => g.id === ex.goal[0]) || { id: "mio", name: "Los míos", icon: "star", q: "¿Cómo estás?", up: true }; }
function rsPhases(ph) { return (Array.isArray(ph) ? ph : ph.split(" ").map(x => { const m = /^([a-z]+)([\d.]+)$/.exec(x); return { k: m[1], s: +m[2] }; })); }

/* El nivel elegido, con los cambios que haya hecho la persona. */
function rsCfg(ex) {
  const D = rsData(), max = ex.lv.length - 1, at = Math.min(max, D.lv[ex.id] || 0), base = ex.lv[at], own = D.cfg[ex.id]?.at === at ? D.cfg[ex.id] : {};
  if (ex.mode === "waves") return { at, w: own.w || base.w };
  const b = base.b.map(x => ({ ...x, ph: rsPhases(x.ph) }));
  if (b.length === 1) { if (own.n) b[0].n = own.n; if (own.ph) b[0].ph = b[0].ph.map((p, i) => ({ ...p, s: own.ph[i] ?? p.s })); }
  return { at, s: own.s || base.s, r: own.r ?? base.r, pace: own.pace || 1, b };
}

function rsBlockSecs(b) { return b.n * b.ph.reduce((a, p) => a + p.s, 0); }
function rsSecs(ex, c = rsCfg(ex)) {
  if (ex.mode === "waves") return c.w * 180 + 120;
  const many = c.b.length > 1 || c.b[0].t;
  return Math.round((c.s * c.b.reduce((a, b) => a + rsBlockSecs(b) * c.pace + (many ? 4 : 0), 0)) + (c.s - 1) * c.r + 11);
}
function rsClock(s) { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }
function rsMins(s) { return s < 90 ? `${Math.round(s / 10) * 10} s` : `${Math.round(s / 60)} min`; }

/* Todos los pasos de la sesión, uno detrás de otro. */
function rsBuild(ex, c) {
  const tl = [{ k: "prep", s: 5, cue: ex.safe ? "Cómodo y sin prisa. Nada de conducir." : "Cómodo. Suelta los hombros." }];
  let z = 0, reps = 0;
  const all = c.b.reduce((a, b) => a + b.n, 0) * c.s;
  for (let s = 0; s < c.s; s++) {
    for (const b of c.b) {
      if (b.t && (c.b.length > 1 || b.pose)) tl.push({ k: "note", s: 4, title: b.t, cue: b.pose ? (b.cue?.in || "") : "", pose: b.pose, set: s });
      const cyc = b.ph, ins = cyc.map((p, i) => i).filter(i => cyc[i].k === "in");
      for (let r = 0; r < b.n; r++) {
        const zone = ex.zones ? ex.zones[z++ % ex.zones.length] : null;
        reps++;
        cyc.forEach((p, i) => {
          const seen = ins.indexOf(i), src = (b.cue || ex.cue || {})[p.k];
          let cue = Array.isArray(src) ? src[(p.k === "in" && ins.length > 1 ? seen : r) % src.length] : src || "";
          if (zone) cue = cue.replace(/\{z\}/g, zone[0]).replace(/^./, x => x.toUpperCase());
          tl.push({ k: p.k, s: p.s * c.pace, cue, n: (b.lab || ex.lab || {})[p.k] || RS_T[p.k].n, cyc, pi: i, rep: r + 1, reps: b.n, set: s, of: reps, all, block: b, zone, pose: b.pose, full: p.k === "in" && ins.length > 1 ? (seen + 1) / ins.length : 1 });
        });
      }
    }
    if (s < c.s - 1 && c.r) tl.push({ k: "pause", s: c.r, cue: "Suelta todo. Respira normal.", set: s });
  }
  tl.push({ k: "close", s: 6, cue: ex.end || "Nota qué ha cambiado." });
  let t = 0;
  tl.forEach(x => { x.t0 = t; t += x.s; });
  return tl;
}

/* ---------- Dibujos ---------- */

const RS_I = {
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  sea: '<path d="M2 9c3-3 5-3 8 0s5 3 8 0 3-2 4-1.500"/><path d="M2 16c3-3 5-3 8 0s5 3 8 0 3-2 4-1.500"/>',
  tick: '<path d="M9 3h6l4 18H5z"/><path d="M12 17l5-9"/>',
  voice: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8.500a5 5 0 0 1 0 7M19.500 6a8.500 8.500 0 0 1 0 12"/>',
  vibe: '<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4 8v8M20 8v8"/>',
  pause: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M8 5l11 7-11 7z"/>',
  prev: '<path d="M18 6l-8 6 8 6zM6 6v12"/>', next: '<path d="M6 6l8 6-8 6zM18 6v12"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', gear: '<path d="M4 7h10M18 7h2M4 12h2M10 12h10M4 17h8M16 17h4"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="17" r="2"/>'
};
function rsIco(k) { return `<svg class="rs-i" viewBox="0 0 24 24" aria-hidden="true">${RS_I[k]}</svg>`; }

function rsPt(r, deg, c = 200) { const a = (deg - 90) * Math.PI / 180; return [c + r * Math.cos(a), c + r * Math.sin(a)]; }
function rsArc(r, a0, a1, c = 200) {
  if (a1 - a0 >= 359.9) a1 = a0 + 359.9;
  const [x0, y0] = rsPt(r, a0, c), [x1, y1] = rsPt(r, a1, c);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}
/* Los trozos del círculo, con un hueco entre ellos. */
function rsSpans(cyc, gap = 7) {
  const total = cyc.reduce((a, p) => a + p.s, 0), n = cyc.length, free = 360 - (n > 1 ? gap * n : 0);
  let a = n > 1 ? gap / 2 : 0;
  return cyc.map(p => { const w = free * p.s / total, o = { a0: a, a1: a + w }; a += w + (n > 1 ? gap : 0); return o; });
}

/* Círculo pequeño para las tarjetas. */
function rsMini(ex, size = 64) {
  if (ex.mode === "waves") return `<svg class="rs-mini" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" class="rs-mini-bg"/><path d="M8 46 L18 22 L25 40 L36 18 L43 40 L54 16" fill="none" stroke="#ff8a3d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const b = rsCfg(ex).b[rsCfg(ex).b.length > 1 ? 1 : 0], cyc = b.ph, sp = rsSpans(cyc, cyc.length > 4 ? 14 : 20);
  return `<svg class="rs-mini" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="18" class="rs-mini-bg"/>${cyc.map((p, i) => `<path d="${rsArc(27, sp[i].a0, sp[i].a1, 32)}" fill="none" stroke="${RS_T[p.k].c}" stroke-width="7" stroke-linecap="round"/>`).join("")}<circle cx="32" cy="32" r="9" fill="${RS_T[cyc[0].k].c}" opacity=".85"/></svg>`;
}

/* ---------- Sonido y vibración ---------- */

const RSA = { ctx: null, sea: null };
function rsAudio(secs = 0) {
  try {
    RSA.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    batWake(RSA.ctx);
    batRest(RSA.ctx, secs, () => RSA.sea);
  } catch { return null; }
  return RSA.ctx;
}
/* Un cuenco: la nota y dos armónicos que se apagan. */
function rsBowl(f, vol = 0.16, long = 1.6, at = 0) {
  const ctx = rsAudio(at + long);
  if (!ctx) return;
  const t = ctx.currentTime + at;
  [[1, 1, 1], [2.71, 0.3, 0.6], [4.8, 0.12, 0.35]].forEach(([m, g, l]) => {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.frequency.value = f * m;
    a.gain.setValueAtTime(0.0001, t);
    a.gain.exponentialRampToValueAtTime(vol * g, t + 0.02);
    a.gain.exponentialRampToValueAtTime(0.0001, t + long * l);
    o.connect(a).connect(ctx.destination);
    o.start(t); o.stop(t + long * l + 0.05);
  });
}
function rsClick(f = 1500, vol = 0.05) {
  const ctx = rsAudio();
  if (!ctx) return;
  const o = ctx.createOscillator(), a = ctx.createGain(), t = ctx.currentTime;
  o.type = "triangle"; o.frequency.value = f;
  a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  o.connect(a).connect(ctx.destination);
  o.start(t); o.stop(t + 0.06);
}
/* El mar: ruido filtrado que sube al tomar aire y baja al soltarlo. */
function rsSeaOn() {
  const ctx = rsAudio();
  if (!ctx || RSA.sea) return;
  const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04; d[i] = last * 8; }
  for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[len - 4000 + i] * (1 - k); }
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; src.loop = true; src.loopEnd = (len - 4000) / ctx.sampleRate;
  f.type = "lowpass"; f.frequency.value = 400; g.gain.value = 0.0001;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start();
  RSA.sea = { src, f, g };
}
function rsSeaOff() {
  const s = RSA.sea;
  if (!s) return;
  RSA.sea = null;
  s.g.gain.setTargetAtTime(0.0001, RSA.ctx.currentTime, 0.2);
  batRest(RSA.ctx, 1.5, () => RSA.sea);
  setTimeout(() => { try { s.src.stop(); } catch { /* ya parado */ } }, 1200);
}
function rsSeaGo(k, secs) {
  const s = RSA.sea;
  if (!s) return;
  const t = RSA.ctx.currentTime, [f, g] = k === "in" ? [1500, 0.2] : k === "hold" || k === "push" ? [900, 0.1] : k === "out" ? [280, 0.05] : [350, 0.04];
  s.f.frequency.cancelScheduledValues(t); s.g.gain.cancelScheduledValues(t);
  s.f.frequency.setTargetAtTime(f, t, secs / 3); s.g.gain.setTargetAtTime(g, t, secs / 3);
}
const RS_NOTE = { in: [392, 523], hold: [523], out: [440, 330], empty: [262], squeeze: [330, 494], push: [294, 247], rest: [220], prep: [392], note: [587, 784], pause: [262, 220], close: [523, 659, 784] };
const RS_BUZZ = { in: [70, 50, 110], hold: [40, 40, 40], out: [220], empty: [40], squeeze: [350], push: [120, 60, 120], rest: [60], note: [80, 60, 80], pause: [400], close: [150, 90, 150, 90, 400] };

function rsCueSound(st) {
  const o = rsData().opt, quick = st.s < 1.6;
  if (o.bell) { if (quick) rsBowl(RS_NOTE[st.k][0] * 1.5, 0.1, 0.4); else (RS_NOTE[st.k] || []).forEach((f, i) => rsBowl(f, 0.15, 1.7, i * 0.17)); }
  if (o.sea) rsSeaGo(st.k, Math.max(0.6, st.s));
  if (o.vibe && navigator.vibrate) { try { navigator.vibrate(quick && st.k === "squeeze" ? 120 : RS_BUZZ[st.k] || 60); } catch { /* sin vibración */ } }
  if (o.voice && !quick && !RSX.waves) {
    const ex = RSX.ex;
    const first = st.rep === 1 && (st.k !== "in" || st.full < 1 || st.pi === 0) && st.s >= 4;
    let say = st.k === "note" ? `${st.title}. ${st.pose ? st.cue : ""}` : st.k === "pause" ? `Descansa ${Math.round(st.s)} segundos.` : st.k === "prep" ? "Prepárate." : st.k === "close" ? `Terminado. ${st.cue}` : st.zone ? st.cue : first ? `${st.n}. ${st.cue}` : st.n;
    if (ex.hush && st.k === "out") say = "";
    if (say) prSpeak(say, { rate: ex.quiet ? 0.85 : 0.98 }); else prHush();
  }
}

/* ---------- La sesión ---------- */

function rsIsOpen() { return !!document.getElementById("rs-over"); }

/* Abre un ejercicio. done(seconds) se llama al terminarlo (o al dejarlo con casi todo hecho). */
function rsOpen(id, { done = null, bare = false } = {}) {
  const ex = rsOf(id);
  if (!ex) return;
  if (ex.adult && !rsAdult()) { rsAskAdult(() => rsOpen(id, { done, bare })); return; }
  rsShut();
  const el = document.createElement("div");
  el.id = "rs-over";
  el.className = "rs-over";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", ex.name);
  document.body.appendChild(el);
  document.body.classList.add("rs-open");
  Object.assign(RSX, { ex, el, done, bare, run: false, leave: null, before: null, after: null, back: document.activeElement });
  el.addEventListener("keydown", rsKeys);
  rsSetup();
}

function rsKeys(e) {
  if (e.key === "Escape") { e.preventDefault(); rsAskClose(); }
  else if (e.key === " " && RSX.run && !/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) { e.preventDefault(); rsPause(); }
  else if (e.key === "Tab") {
    const f = [...RSX.el.querySelectorAll("button:not([disabled]):not([hidden]), input, a[href]")].filter(x => x.offsetParent);
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
}

/* Atrás o la equis: si la sesión va por la mitad, pregunta dentro de la misma pantalla. */
function rsAskClose() {
  if (RSX.leave) { RSX.leave(); return; }
  if (!RSX.run || RSX.spent < 20) { rsFinish(false); return; }
  if (!RSX.paused) rsPause();
  const b = RSX.el.querySelector(".rs-ask");
  b.hidden = false;
  b.querySelector("button").focus();
}

function rsShut() {
  rsDrawStop(); clearInterval(RSX.iv);
  RSX.run = false;
  rsSeaOff(); prHush();
  if (navigator.vibrate) try { navigator.vibrate(0); } catch { /* nada */ }
  RSX.lock?.release?.().catch?.(() => {});
  RSX.lock = null;
  document.getElementById("rs-over")?.remove();
  document.body.classList.remove("rs-open");
  if (RSX.back?.isConnected) RSX.back.focus?.({ preventScroll: true });
}

/* ----- Antes de empezar ----- */

function rsStep(label, key, val, unit = "") {
  return `<div class="rs-step"><span>${label}</span><div><button type="button" data-st="${key}" data-d="-1" aria-label="Menos ${label.toLowerCase()}">${rsIco("minus")}</button><b>${val}${unit}</b><button type="button" data-st="${key}" data-d="1" aria-label="Más ${label.toLowerCase()}">${rsIco("plus")}</button></div></div>`;
}

function rsSetup() {
  const { ex, el } = RSX, D = rsData(), c = rsCfg(ex), g = rsGoal(ex), waves = ex.mode === "waves", one = !waves && c.b.length === 1, secs = rsSecs(ex, c);
  const own = D.cfg[ex.id]?.at === c.at, mod = findModule(ex.id), times = D.h.filter(x => x.id === ex.id).length;
  const legend = waves ? [] : [...new Map(c.b.flatMap(b => b.ph.map(p => [`${p.k}|${(b.lab || ex.lab || {})[p.k] || ""}`, { k: p.k, n: (b.lab || ex.lab || {})[p.k] || RS_T[p.k].n }]))).values()];
  el.innerHTML = `
    <div class="rs-top"><button type="button" class="rs-x" aria-label="Cerrar">${rsIco("x")}</button><div class="rs-name"><b>${esc(ex.name)}</b><span>${times ? `${times} ${times === 1 ? "vez" : "veces"} hecho` : "Primera vez"}</span></div></div>
    <div class="rs-set">
      <div class="rs-sethead">${rsMini(ex, 112)}<div><p class="rs-get">${esc(ex.get)}</p>
        <p class="rs-big">${rsMins(secs)}</p>
        ${waves ? `<p class="rs-leg">${c.w} olas, con respiración entre medias</p>` : `<p class="rs-leg">${legend.map(x => `<span><i style="background:${RS_T[x.k].c}"></i>${esc(x.n)}</span>`).join("")}</p>`}</div></div>
      ${ex.lv.length > 1 ? `<div class="rs-levels" role="group" aria-label="Nivel">${ex.lv.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${i === c.at}">Nivel ${i + 1}</button>`).join("")}</div>` : ""}
      <details class="rs-adv"${own ? " open" : ""}><summary>${rsIco("gear")} Cambiar los tiempos</summary>
        ${waves ? rsStep("Olas", "w", c.w) : `
          ${one ? c.b[0].ph.map((p, i) => rsStep(`${esc((c.b[0].lab || ex.lab || {})[p.k] || RS_T[p.k].n)}`, `ph${i}`, p.s, " s")).join("") + rsStep("Veces", "n", c.b[0].n) : ""}
          ${rsStep("Series", "s", c.s)}${c.s > 1 ? rsStep("Descanso", "r", c.r, " s") : ""}
          ${rsStep("Ritmo", "pace", `${Math.round(c.pace * 100)} %`)}`}
        ${own ? '<button type="button" class="rs-link" data-reset>Volver a lo recomendado</button>' : ""}
      </details>
      <div class="rs-opts" role="group" aria-label="Sonidos">${rsOptsHtml()}</div>
      ${ex.safe ? `<p class="rs-safe">${ico("warning")} <span>${esc(ex.safe)}</span></p>` : ""}
      ${RSX.bare ? "" : `<div class="rs-ask10"><p>${esc(g.q)} <small>(si quieres medirlo)</small></p><div class="rs-ten" data-ten="before">${Array.from({ length: 11 }, (_, i) => `<button type="button" data-v="${i}" aria-pressed="${RSX.before === i}">${i}</button>`).join("")}</div></div>`}
      <div class="rs-gorow"><button type="button" class="btn-primary rs-go">${rsIco("play")} Empezar</button>${mod && !RSX.bare ? `<button type="button" class="btn-secondary rs-lesson">${ico("bulb")} Cómo se hace</button>` : ""}</div>
    </div>`;
  const q = s => el.querySelector(s), qa = s => el.querySelectorAll(s);
  q(".rs-x").onclick = rsAskClose;
  qa("[data-lv]").forEach(b => { b.onclick = () => { sfx("click"); D.lv[ex.id] = +b.dataset.lv; saveSoon(); rsSetup(); }; });
  qa("[data-st]").forEach(b => { b.onclick = () => rsTweak(b.dataset.st, +b.dataset.d, c); });
  if (q("[data-reset]")) q("[data-reset]").onclick = () => { delete D.cfg[ex.id]; saveSoon(); rsSetup(); };
  qa("[data-v]").forEach(b => { b.onclick = () => { sfx("click"); RSX.before = +b.dataset.v; qa("[data-v]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); }; });
  rsOptsBind();
  q(".rs-go").onclick = rsRun;
  if (q(".rs-lesson")) q(".rs-lesson").onclick = () => { rsShut(); state.moduleStage[ex.id] = "hook"; go("module", { activeModuleId: ex.id, expandedPillar: mod.pillar.id }); };
  el.scrollTop = 0;
  q(".rs-go").focus({ preventScroll: true });
}

function rsTweak(key, d, c) {
  const { ex } = RSX, D = rsData(), y = RSX.el.scrollTop;
  const o = D.cfg[ex.id]?.at === c.at ? D.cfg[ex.id] : (D.cfg[ex.id] = { at: c.at });
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  if (key === "w") o.w = lim(c.w + d, 1, 8);
  else if (key === "n") o.n = lim(c.b[0].n + d, 1, 80);
  else if (key === "s") o.s = lim(c.s + d, 1, 10);
  else if (key === "r") o.r = lim(c.r + d * 5, 0, 180);
  else if (key === "pace") o.pace = lim(Math.round((c.pace + d * 0.1) * 10) / 10, 0.6, 1.8);
  else { const i = +key.slice(2); o.ph = c.b[0].ph.map((p, j) => j === i ? lim(p.s + d, 1, 30) : p.s); }
  sfx("click");
  saveSoon();
  rsSetup();
  RSX.el.scrollTop = y;
  RSX.el.querySelector(`[data-st="${key}"][data-d="${d}"]`)?.focus({ preventScroll: true });
}

const RS_OPTS = [["bell", "Campana"], ["sea", "Mar"], ["tick", "Segundos"], ["voice", "Voz"], ["vibe", "Vibrar"]];
function rsOptsHtml() { const o = rsData().opt; return RS_OPTS.map(([k, n]) => `<button type="button" class="rs-opt" data-opt="${k}" aria-pressed="${!!o[k]}">${rsIco(k)}<span>${n}</span></button>`).join(""); }
function rsOptsBind() {
  RSX.el.querySelectorAll("[data-opt]").forEach(b => { b.onclick = () => {
    const o = rsData().opt, k = b.dataset.opt;
    o[k] = !o[k];
    b.setAttribute("aria-pressed", String(o[k]));
    saveSoon();
    if (k === "voice" && !o.voice) prHush();
    if (k === "sea" && RSX.run) { if (o.sea && !RSX.paused) { rsSeaOn(); rsSeaGo(RSX.st?.k, 2); } else rsSeaOff(); }
    else if (o[k]) { if (k === "bell") rsBowl(523, 0.15, 1.4); if (k === "tick") rsClick(); if (k === "vibe" && navigator.vibrate) navigator.vibrate(150); if (k === "sea" && !RSX.run) { rsSeaOn(); rsSeaGo("in", 1); setTimeout(() => { if (!RSX.run) rsSeaOff(); }, 1600); } }
  }; });
}

/* ----- En marcha ----- */

async function rsRun() {
  const { ex, el } = RSX, c = rsCfg(ex), waves = ex.mode === "waves", scene = rsScene(ex);
  pfShut();
  rsAudio();
  Object.assign(RSX, { c, run: true, paused: false, i: -1, el0: 0, spent: 0, v: 0, mem: {}, scene, st: null, arcKey: "", mult: 1, waves: waves ? { n: 0, of: c.w, mode: "warm", pts: [[0, 2]], t: 0, log: [] } : null });
  RSX.tl = waves ? rsLoop("in4 out6", 6, "Calienta la respiración antes de nada.") : rsBuild(ex, c);
  RSX.total = waves ? 0 : RSX.tl.reduce((a, x) => a + x.s, 0);
  el.innerHTML = `
    <div class="rs-top"><button type="button" class="rs-x" aria-label="Cerrar">${rsIco("x")}</button><div class="rs-name"><b>${esc(ex.name)}</b><span class="rs-where"></span></div><span class="rs-left" title="Tiempo que queda"></span></div>
    <div class="rs-play${scene ? " has-scene" : ""}">
      <div class="rs-ringbox">
        <svg class="rs-ring" viewBox="0 0 400 400" aria-hidden="true">
          <defs><radialGradient id="rs-g"><stop offset="0%" stop-color="var(--rc)" stop-opacity=".95"/><stop offset="70%" stop-color="var(--rc)" stop-opacity=".5"/><stop offset="100%" stop-color="var(--rc)" stop-opacity=".16"/></radialGradient></defs>
          <circle cx="200" cy="200" r="192" class="rs-tot0"/><circle cx="200" cy="200" r="192" class="rs-tot" pathLength="1" transform="rotate(-90 200 200)"/>
          <g class="rs-arcs"></g>
        </svg>
        <svg class="rs-ring rs-lay h3" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="144" class="rs-halo"/></svg>
        <svg class="rs-ring rs-lay rs-petals" viewBox="0 0 400 400" aria-hidden="true"><g transform="translate(200 200) scale(1.24) translate(-200 -200)">${Array.from({ length: 8 }, (_, i) => { const [x, y] = rsPt(48, i * 45); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="60"/>`; }).join("")}</g></svg>
        <svg class="rs-ring rs-lay rs-orb" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="86" fill="url(#rs-g)"/></svg>
        <svg class="rs-ring rs-lay rs-beadg" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="38" r="23" class="rs-bglow"/><circle cx="200" cy="38" r="15" class="rs-bead"/></svg>
        <div class="rs-mid"><b class="rs-num"></b><span class="rs-ph" role="status"></span></div>
      </div>
      <div class="rs-sidebox">
        ${scene ? `<div class="rs-scenebox">${scene.html}</div>` : ""}
        <p class="rs-cue"></p>
        ${waves ? '<button type="button" class="btn-primary rs-wave-btn"></button>' : ""}
      </div>
    </div>
    <div class="rs-ctrl">
      <button type="button" class="rs-c" data-c="slow" aria-label="Más lento">${rsIco("minus")}<span>Lento</span></button>
      <button type="button" class="rs-c" data-c="prev" aria-label="Atrás">${rsIco("prev")}<span>Atrás</span></button>
      <button type="button" class="rs-c rs-pp" data-c="pause" aria-label="Pausa">${rsIco("pause")}</button>
      <button type="button" class="rs-c" data-c="next" aria-label="Siguiente">${rsIco("next")}<span>Siguiente</span></button>
      <button type="button" class="rs-c" data-c="fast" aria-label="Más rápido">${rsIco("plus")}<span>Rápido</span></button>
    </div>
    <div class="rs-opts" role="group" aria-label="Sonidos">${rsOptsHtml()}</div>
    <div class="rs-ask" hidden><div><p>¿Lo dejas aquí?</p><div class="row-actions"><button type="button" class="btn-primary" data-a="go">Seguir</button><button type="button" class="btn-secondary" data-a="out">Salir</button></div></div></div>`;
  const q = s => el.querySelector(s);
  RSX.lay = [".h3", ".rs-petals", ".rs-orb", ".rs-beadg"].map(q); RSX.drawn = 0; RSX.drawnI = -1;
  q(".rs-x").onclick = rsAskClose;
  q('[data-a="go"]').onclick = () => { q(".rs-ask").hidden = true; if (RSX.paused) rsPause(); };
  q('[data-a="out"]').onclick = () => rsFinish(false);
  q('[data-c="pause"]').onclick = rsPause;
  q('[data-c="next"]').onclick = () => rsJump(1);
  q('[data-c="prev"]').onclick = () => rsJump(-1);
  q('[data-c="slow"]').onclick = () => rsPace(1.1);
  q('[data-c="fast"]').onclick = () => rsPace(1 / 1.1);
  if (waves) q(".rs-wave-btn").onclick = rsWaveTap;
  rsOptsBind();
  el.scrollTop = 0;
  q(".rs-pp").focus({ preventScroll: true });
  if (rsData().opt.sea) rsSeaOn();
  RSX.last = performance.now();
  rsEnter(0);
  rsDrawStop(); clearInterval(RSX.iv);
  RSX.iv = setInterval(rsTick, 200); // si la pantalla se apaga, la cuenta sigue
  rsFrame();
  if (waves && rsData().opt.voice) prSpeak(`${RS_WAVE.warm[0]}. ${RS_WAVE.warm[1]}`, { rate: 0.95 });
  rsAwake();
}

/* La pantalla se queda encendida solo mientras el ejercicio corre; en pausa puede apagarse. */
async function rsAwake() {
  if (RSX.lock && !RSX.lock.released) return;
  const lock = await navigator.wakeLock?.request("screen").catch(() => null) || null;
  if (!RSX.run || RSX.paused || (RSX.lock && !RSX.lock.released)) lock?.release().catch(() => {}); else RSX.lock = lock;
}
function rsDrawStop() { clearTimeout(RSX.rt); cancelAnimationFrame(RSX.raf); }
/* El círculo se mueve despacio: unos 30 cuadros por segundo se ven igual que 120. */
function rsDrawNext() { rsDrawStop(); RSX.rt = setTimeout(() => { RSX.raf = requestAnimationFrame(rsFrame); }, 20); }

/* Un bucle de respiración sin final (las olas). */
function rsLoop(ph, n, cue) {
  const cyc = rsPhases(ph), tl = [];
  for (let r = 0; r < n; r++) cyc.forEach((p, i) => tl.push({ k: p.k, s: p.s, n: RS_T[p.k].n, cue, cyc, pi: i, rep: r + 1, reps: n, loop: true, full: 1 }));
  return tl;
}

function rsEnter(i) {
  const st = RSX.tl[i];
  if (!st) { if (RSX.waves) { RSX.i = -1; rsEnter(0); return; } rsFinish(true); return; }
  RSX.i = i; RSX.st = st; RSX.el0 = 0; RSX.v0 = RSX.v; RSX.sec = -1;
  const el = RSX.el, c = RS_T[st.k].c;
  el.style.setProperty("--rc", c);
  el.querySelector(".rs-ph").textContent = st.k === "note" ? st.title : st.n || RS_T[st.k].n;
  const cue = el.querySelector(".rs-cue");
  if (!RSX.waves && cue.textContent !== st.cue) cue.textContent = st.cue;
  const sets = RSX.c.s || 1;
  el.querySelector(".rs-where").textContent = RSX.waves ? `Ola ${Math.min(RSX.waves.n + 1, RSX.waves.of)} de ${RSX.waves.of}` : st.rep ? `${sets > 1 ? `Serie ${st.set + 1} de ${sets} · ` : ""}${st.rep} de ${st.reps}` : st.k === "pause" ? `Serie ${st.set + 1} de ${sets} hecha` : "";
  rsArcs(st);
  if (!RSX.waves || st.k !== "in" || st.rep % 2) rsCueSound(st);
  else if (rsData().opt.sea) rsSeaGo(st.k, st.s);
  if (RSX.waves) rsWavePaint();
}

/* Dibuja los trozos del círculo; solo cuando cambia la vuelta. */
function rsArcs(st) {
  const cyc = st.cyc || [{ k: st.k, s: st.s }], key = cyc.map(p => p.k + p.s).join();
  if (RSX.arcKey === key) return;
  RSX.arcKey = key;
  const sp = RSX.spans = rsSpans(cyc, cyc.length > 4 ? 10 : 13);
  RSX.el.querySelector(".rs-arcs").innerHTML = cyc.map((p, i) => {
    const { a0, a1 } = sp[i], [tx, ty] = rsPt(162, (a0 + a1) / 2), c = RS_T[p.k].c;
    return `<path d="${rsArc(162, a0, a1)}" class="rs-arc0" style="stroke:${c}"/><path d="${rsArc(162, a0, a1)}" class="rs-arc" pathLength="1" style="stroke:${c}"/>${st.cyc && a1 - a0 > 16 ? `<text x="${tx.toFixed(1)}" y="${(ty + 6).toFixed(1)}" class="rs-asec">${p.s}</text>` : ""}`;
  }).join("");
  RSX.arcs = [...RSX.el.querySelectorAll(".rs-arc")];
}

/* Avanza el reloj. Un salto muy grande (pantalla apagada) cuenta como pausa. */
function rsTick() {
  const now = performance.now(), dt = Math.min(1.5, (now - RSX.last) / 1000);
  RSX.last = now;
  if (!RSX.run || RSX.paused) return 0;
  if (!document.getElementById("rs-over")) { rsShut(); return 0; }
  RSX.spent += dt;
  RSX.el0 += dt / RSX.mult;
  if (RSX.waves) RSX.waves.t += dt;
  let guard = 0;
  while (RSX.run && RSX.st && RSX.el0 >= RSX.st.s && guard++ < 5) { const over = RSX.el0 - RSX.st.s; RSX.v = rsTarget(RSX.st); rsEnter(RSX.i + 1); RSX.el0 = over; }
  return dt;
}

/* Cuánto aire hay al final de cada fase (0 vacío, 1 lleno). */
function rsTarget(st) { return st.k === "in" ? st.full : st.k === "hold" || st.k === "push" ? Math.max(RSX.v0, 0.82) : st.k === "out" || st.k === "empty" ? 0 : st.k === "squeeze" ? 0.2 : 0.4; }

function rsFrame() {
  if (!RSX.run) return;
  if (!RSX.paused) rsDrawNext(); // en pausa no hay nada que mover
  rsTick();
  if (!RSX.run) return;
  const { st, el } = RSX, t = Math.min(1, RSX.el0 / st.s), soft = 0.5 - 0.5 * Math.cos(Math.PI * t);
  const fast = st.k === "squeeze" || st.k === "push" || st.k === "rest" ? Math.min(1, RSX.el0 / Math.min(0.7, st.s)) : soft;
  RSX.v = RSX.v0 + (rsTarget(st) - RSX.v0) * fast;
  const v = RSX.v + (st.k === "hold" || st.k === "push" ? 0.025 * Math.sin(performance.now() / 260) : 0);
  // Lo que se mueve en cada cuadro son capas ya pintadas: solo cambia su transform, y eso no gasta casi nada.
  const sp = RSX.spans[st.cyc ? st.pi : 0], ang = st.cyc ? sp.a0 + (sp.a1 - sp.a0) * t : 360 * (1 - t), lay = RSX.lay;
  lay[3].style.transform = `rotate(${ang.toFixed(2)}deg)`;
  lay[1].style.transform = `rotate(${(26 * v).toFixed(1)}deg) scale(${((0.56 + 0.66 * v) / 1.24).toFixed(3)})`;
  lay[2].style.transform = `scale(${((46 + 40 * v) / 86).toFixed(3)})`;
  lay[0].style.transform = `scale(${((78 + 66 * v) / 144).toFixed(3)})`;
  // Lo que obliga a pintar de nuevo (el arco y el cuerpo) va unas 12 veces por segundo, o al cambiar de paso.
  const now = performance.now(), slow = RSX.paused || now - RSX.drawn > 75 || RSX.drawnI !== RSX.i;
  if (slow) RSX.arcs.forEach((a, i) => { const f = st.cyc ? (i < st.pi ? 1 : i > st.pi ? 0 : t) : 1 - t; a.style.strokeDasharray = `${f} 2`; a.style.opacity = f ? 1 : 0; });
  // el número
  const left = Math.ceil((st.s - RSX.el0) * RSX.mult - 0.001), num = st.s < 1.6 && st.rep ? st.rep : Math.max(1, left);
  if (RSX.sec !== num) {
    RSX.sec = num;
    el.querySelector(".rs-num").textContent = num;
    const o = rsData().opt;
    if (st.s >= 1.6 && left < Math.ceil(st.s * RSX.mult)) {
      if (o.tick || (st.k === "prep" && left <= 3)) rsClick(left <= 1 ? 1900 : 1400);
      if (o.vibe && st.k === "squeeze" && navigator.vibrate) try { navigator.vibrate(60); } catch { /* nada */ }
    }
  }
  if (RSX.total) {
    const gone = st.t0 + RSX.el0;
    if (slow) el.querySelector(".rs-tot").style.strokeDasharray = `${Math.min(1, gone / RSX.total)} 2`;
    rsLeft(el, rsClock((RSX.total - gone) * RSX.mult));
  } else rsLeft(el, rsClock(RSX.spent));
  if (!slow) return;
  RSX.scene?.draw(el, { k: st.k, t, v: Math.max(0, Math.min(1, RSX.v)), st, dt: Math.min(0.3, (now - RSX.drawn) / 1000), now, mem: RSX.mem });
  RSX.drawn = now; RSX.drawnI = RSX.i;
}

function rsLeft(el, txt) { const b = el.querySelector(".rs-left"); if (b.textContent !== txt) b.textContent = txt; }

function rsPause() {
  if (!RSX.run) return;
  RSX.paused = !RSX.paused;
  RSX.last = performance.now();
  const b = RSX.el.querySelector(".rs-pp");
  b.innerHTML = rsIco(RSX.paused ? "play" : "pause");
  b.setAttribute("aria-label", RSX.paused ? "Seguir" : "Pausa");
  RSX.el.classList.toggle("rs-paused", RSX.paused);
  if (RSX.paused) { prHush(); rsSeaOff(); RSX.lock?.release().catch(() => {}); RSX.lock = null; return; }
  if (rsData().opt.sea) { rsSeaOn(); rsSeaGo(RSX.st.k, 2); }
  rsDrawNext();
  rsAwake();
}

/* Salta a la repetición o al bloque de al lado. */
function rsJump(d) {
  const tl = RSX.tl, starts = tl.map((x, i) => !x.cyc || x.pi === 0 ? i : -1).filter(i => i >= 0);
  if (RSX.waves) { rsEnter(0); return; }
  const here = starts.filter(i => i <= RSX.i).length - 1, to = starts[d > 0 ? here + 1 : RSX.el0 > 1.2 || here < 1 ? here : here - 1];
  sfx("flip");
  if (to === undefined) { rsFinish(true); return; }
  rsEnter(to);
  if (RSX.paused) rsDrawNext();
}
function rsPace(k) {
  RSX.mult = Math.max(0.6, Math.min(1.8, RSX.mult * k));
  sfx("click");
  toast("Ritmo", `${Math.round(RSX.mult * 100)} %`, "", "stopwatch");
}

/* ----- Subir y frenar ----- */

const RS_WAVE = {
  warm: ["Calienta la respiración", "Un minuto así, sin tocarte. Suelta la barriga y la pelvis.", "Empezar a subir", "in4 out6"],
  up: ["Sube despacio", "Del 1 al 10, para en el 7. Respira por la barriga y no aprietes.", "Llegué a 7: freno", "in4 out6"],
  down: ["Frena", "Manos quietas. Suelta el aire muy largo y deja caer la pelvis. Espera a bajar a 4.", "Ya bajé a 4", "in4 out8"],
  end: ["Cierra con calma", "Un minuto más de aire largo. Termina aquí, o termina como quieras: tú decides.", "Terminar", "in4 out8"]
};
function rsWavePaint() {
  const w = RSX.waves, [t, cue, btn] = RS_WAVE[w.mode], el = RSX.el;
  el.querySelector(".rs-cue").innerHTML = `<b>${t}.</b> ${cue}`;
  const b = el.querySelector(".rs-wave-btn");
  if (b.textContent !== btn) b.textContent = btn;
  el.dataset.wave = w.mode;
}
function rsWavePts() {
  const w = RSX.waves || RSX.lastWaves, [t0, l0] = w.pts[w.pts.length - 1], d = w.t - t0;
  const now = w.mode === "up" ? Math.min(6.9, l0 + (7 - l0) * (1 - Math.exp(-d / 60))) : w.mode === "down" || w.mode === "end" ? Math.max(w.mode === "end" ? 1.5 : 4.1, l0 - (l0 - 3) * (1 - Math.exp(-d / 35))) : 2;
  return [...w.pts, [w.t, now]];
}
function rsWaveTap() {
  const w = RSX.waves;
  if (w.mode === "warm") w.mode = "up";
  else if (w.mode === "up") { w.pts.push([w.t, 7]); w.log.push({ u: Math.round(w.t - (w.from || 0)) }); w.from = w.t; w.mode = "down"; }
  else if (w.mode === "down") { w.pts.push([w.t, 4]); w.log[w.log.length - 1].d = Math.round(w.t - w.from); w.from = w.t; w.n += 1; w.mode = w.n >= w.of ? "end" : "up"; }
  else { rsFinish(true); return; }
  sfx("flip");
  if (navigator.vibrate) try { navigator.vibrate(w.mode === "down" ? [200, 80, 200] : 80); } catch { /* nada */ }
  const [t, cue, , ph] = RS_WAVE[w.mode];
  RSX.tl = rsLoop(ph, 30, cue);
  RSX.arcKey = "";
  if (rsData().opt.voice) prSpeak(`${t}. ${cue}`, { rate: 0.95 });
  rsEnter(0);
}

/* ----- Al terminar ----- */

async function rsFinish(full) {
  const { ex, el, done } = RSX, secs = Math.round(RSX.spent || 0), was = RSX.run;
  if (!was || (!full && secs < 45)) { rsShut(); return; }
  RSX.run = false;
  rsDrawStop(); clearInterval(RSX.iv);
  rsSeaOff();
  RSX.lastWaves = RSX.waves;
  RSX.lock?.release?.().catch?.(() => {});
  const D = rsData(), g = rsGoal(ex), rec = { d: today(), id: ex.id, s: secs, b: RSX.before ?? undefined, w: RSX.waves?.log.length || undefined };
  D.h.push(rec);
  if (D.h.length > 800) D.h.splice(0, D.h.length - 800);
  const game = state.progress.game, first = game.breath_day !== today(), xp = Math.min(60, 10 + Math.round(secs / 20)) + (first ? 15 : 0);
  game.breath_day = today();
  game.bonus_xp += xp;
  track("breath");
  saveSoon();
  if (full) { confetti(); (RS_NOTE.close).forEach((f, i) => rsBowl(f, 0.16, 2.4, i * 0.25)); }
  const lv = rsCfg(ex).at, here = D.h.filter(x => x.id === ex.id).length, up = full && lv < ex.lv.length - 1 && here % 3 === 0;
  const streak = rsStreak();
  el.style.setProperty("--rc", "#1fb894");
  el.innerHTML = `
    <div class="rs-top"><button type="button" class="rs-x" aria-label="Cerrar">${rsIco("x")}</button><div class="rs-name"><b>${esc(ex.name)}</b></div></div>
    <div class="rs-end">
      ${pfImg("happy")}
      <h3>${full ? "¡Hecho!" : "Bien. Esto también cuenta."}</h3>
      <div class="rs-nums"><div><b>${rsClock(secs)}</b><span>minutos</span></div><div><b>${streak}</b><span>${streak === 1 ? "día seguido" : "días seguidos"}</span></div><div><b>+${xp}</b><span>XP</span></div></div>
      ${RSX.waves?.log.length ? `<p class="rs-note">${rsWaveNote(RSX.waves.log)}</p>` : ""}
      ${RSX.before !== null ? `<div class="rs-ask10"><p>${esc(g.q.replace("estás", "estás ahora").replace("notas", "notas ahora").replace("te sientes", "te sientes ahora"))}</p><div class="rs-ten">${Array.from({ length: 11 }, (_, i) => `<button type="button" data-v="${i}">${i}</button>`).join("")}</div><p class="rs-note" role="status"></p></div>` : ""}
      ${up ? `<p class="rs-note">Ya lo hiciste ${here} veces. ¿Subimos?</p>` : ""}
      <div class="rs-gorow"><button type="button" class="btn-primary rs-ok">${ico("check")} Listo</button>${up ? '<button type="button" class="btn-secondary rs-up">Subir de nivel</button>' : '<button type="button" class="btn-secondary rs-again">Otra vez</button>'}</div>
    </div>`;
  const leave = RSX.leave = () => { RSX.leave = null; rsShut(); if (done) done(secs); else if (["breath", "home"].includes(state.activeView)) renderWorkspace(); };
  el.querySelector(".rs-x").onclick = leave;
  el.querySelector(".rs-ok").onclick = leave;
  const again = el.querySelector(".rs-again"), upb = el.querySelector(".rs-up");
  const redo = () => { RSX.before = null; RSX.leave = null; rsSetup(); };
  if (again) again.onclick = redo;
  if (upb) upb.onclick = () => { D.lv[ex.id] = lv + 1; delete D.cfg[ex.id]; saveSoon(); sfx("level"); redo(); };
  el.querySelectorAll("[data-v]").forEach(b => { b.onclick = () => {
    rec.a = +b.dataset.v;
    el.querySelectorAll("[data-v]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    const gain = g.up ? rec.a - rec.b : rec.b - rec.a;
    el.querySelector(".rs-ask10 .rs-note").textContent = gain > 0 ? `De ${rec.b} a ${rec.a}. Lo notaste en ${rsClock(secs)} minutos.` : gain === 0 ? "Igual que antes. Con algunos ejercicios hacen falta unos días." : "Hoy no ayudó. También pasa: prueba otro más suave.";
    sfx("ok");
    saveSoon();
  }; });
  el.scrollTop = 0;
  el.querySelector(".rs-ok").focus({ preventScroll: true });
  prHush();
}

function rsWaveNote(log) {
  const u = log.map(x => x.u), d = log.filter(x => x.d).map(x => x.d);
  return `${log.length} ${log.length === 1 ? "ola" : "olas"}. ${d.length ? `Bajar de 7 a 4 te llevó ${rsClock(d.reduce((a, x) => a + x, 0) / d.length)} de media. ` : ""}${u.length > 1 && u[u.length - 1] > u[0] ? "La última subida fue más lenta que la primera: eso es control." : "Frenar antes del 7 es lo que entrena. Mañana, un poco antes."}`;
}

function rsStreak() {
  const days = new Set(rsData().h.map(x => x.d));
  let n = days.has(today()) ? 1 : 0;
  for (let k = 1; days.has(today(-k)); k++) n++;
  return n;
}

/* ---------- Mayores de 18 ---------- */

function rsAskAdult(then) {
  const root = document.getElementById("modal-root");
  root.innerHTML = `<div class="modal-backdrop"><div class="levelup rs-adult" role="dialog" aria-label="Contenido para adultos"><div class="lu-kicker">${ico("lock")} Solo adultos</div><h3>Esto es educación sexual para mayores de 18</h3><p>Salud, respiración y control. Sin imágenes explícitas.</p><div class="row-actions" style="justify-content:center"><button type="button" class="btn-primary" id="ad-yes">Tengo 18 o más</button><button type="button" class="btn-secondary modal-x" id="ad-no">Volver</button></div></div></div>`;
  document.getElementById("ad-no").onclick = () => { root.innerHTML = ""; };
  document.getElementById("ad-yes").onclick = () => { root.innerHTML = ""; state.progress.adult = today(); persistProgress(); sfx("ok"); then(); };
  document.getElementById("ad-yes").focus();
}

/* Puerta del módulo para adultos: misma pantalla que pide abrirlo, sin ventanas que tapen nada. */
function rsGateView(ws, pillar) {
  ws.innerHTML = `
    <div class="world-banner" style="${pc(pillar.color)}">${ico(pillar.icon, "wm")}<h2>${ico(pillar.icon)} ${esc(shortName(pillar))}</h2><p>${esc(pillar.description)}</p></div>
    <section class="card rs-gate"><h3>${ico("lock")} Solo para mayores de 18</h3>
      <p>Es educación sexual: respiración, músculos de la pelvis, control y salud. Sin imágenes explícitas.</p>
      <div class="row-actions"><button type="button" class="btn-primary" id="gate-yes">Tengo 18 o más</button><button type="button" class="btn-secondary" id="gate-no">Volver</button></div></section>`;
  document.getElementById("gate-no").onclick = () => go("home");
  document.getElementById("gate-yes").onclick = () => { state.progress.adult = today(); persistProgress(); sfx("ok"); renderWorkspace(); };
}

/* ---------- Pantalla «Respira» ---------- */

function rsCardHtml(ex) {
  const c = rsCfg(ex), n = rsData().h.filter(x => x.id === ex.id).length;
  return `<button type="button" class="rs-card" data-rs="${esc(ex.id)}">${rsMini(ex)}<span class="rs-ct"><b>${esc(ex.name)}</b><span>${esc(ex.get)}</span></span><span class="rs-cm">${rsMins(rsSecs(ex, c))}${ex.lv.length > 1 ? ` · nivel ${c.at + 1}` : ""}${n ? ` · ${n} ${n === 1 ? "vez" : "veces"}` : ""}</span></button>`;
}

function renderBreathView(ws) {
  const D = rsData(), goal = state.breathGoal || "calma", G = RS_GOALS.find(x => x.id === goal), mine = rsMine();
  const list = goal === "mio" ? mine : RS.filter(x => x.goal.includes(goal)), locked = goal !== "mio" && G?.adult && !rsAdult();
  const total = D.h.reduce((a, x) => a + x.s, 0);
  ws.innerHTML = `
    <div class="pl-wrap rs-view">
      <header class="pl-head pl-hero" style="${pc("#1fb894")}"><span class="pl-ico">${ico("pj_breathing_physiology")}</span><div><h2>Respira</h2><p>Sigue el círculo: él cuenta por ti, con sonido, voz y vibración.</p></div></header>
      ${D.h.length ? `<section class="card"><div class="rs-nums"><div><b>${rsStreak()}</b><span>días seguidos</span></div><div><b>${Math.round(total / 60)}</b><span>minutos</span></div><div><b>${D.h.length}</b><span>${D.h.length === 1 ? "sesión" : "sesiones"}</span></div></div>${rsBarsHtml()}</section>` : ""}
      <div class="rs-goals" role="group" aria-label="¿Para qué?">${[...RS_GOALS, { id: "mio", name: "Los míos", icon: "star" }].map(g => `<button type="button" data-goal="${g.id}" aria-pressed="${g.id === goal}">${ico(g.icon)} ${g.name}</button>`).join("")}</div>
      ${locked ? `<section class="card"><h3>${ico("lock")} Solo adultos</h3><p>Estos ejercicios son para mayores de 18.</p><button type="button" class="btn-primary" id="rs-18">Tengo 18 o más</button></section>` : `
      <div class="rs-list">${list.map(rsCardHtml).join("")}</div>
      ${goal === "mio" ? rsMakeHtml() : ""}`}
    </div>`;
  ws.querySelectorAll("[data-goal]").forEach(b => { b.onclick = () => { sfx("click"); state.breathGoal = b.dataset.goal; renderBreathView(ws); ws.querySelector(`[data-goal="${b.dataset.goal}"]`)?.focus({ preventScroll: true }); }; });
  const a = document.getElementById("rs-18");
  if (a) a.onclick = () => rsAskAdult(() => renderBreathView(ws));
  if (goal === "mio") rsMakeBind(ws);
}

/* Minutos de los últimos catorce días. */
function rsBarsHtml() {
  const days = Array.from({ length: 14 }, (_, i) => today(i - 13)), mins = days.map(d => rsData().h.filter(x => x.d === d).reduce((a, x) => a + x.s, 0) / 60), top = Math.max(5, ...mins);
  return `<svg class="rs-bars" viewBox="0 0 420 108" role="img" aria-label="Minutos por día en las últimas dos semanas">${mins.map((m, i) => { const h = m ? Math.max(5, 74 * m / top) : 3, x = 6 + i * 29.5; return `<rect x="${x}" y="${86 - h}" width="20" height="${h}" rx="4" class="${m ? "on" : ""}"><title>${days[i]}: ${Math.round(m)} min</title></rect>${m ? `<text x="${x + 10}" y="${80 - h}" class="rs-bt">${Math.max(1, Math.round(m))}</text>` : ""}${i === 13 || i === 0 ? `<text x="${i ? x + 10 : 0}" y="104" class="rs-bt dim"${i ? "" : ` style="text-anchor:start"`}>${i ? "hoy" : "hace 13 días"}</text>` : ""}`; }).join("")}</svg>`;
}

/* Un ejercicio propio. */
function rsMakeHtml() {
  const f = [["in", "Toma aire", 4], ["hold", "Aguanta", 0], ["out", "Suelta", 6], ["empty", "Espera vacío", 0], ["squeeze", "Aprieta", 0], ["push", "Empuja suave", 0], ["rest", "Suelta todo", 0]];
  return `<section class="card rs-make"><h3>${ico("star")} Haz el tuyo</h3>
    <label class="pl-lab">¿Cómo se llama?<input id="mk-name" maxlength="40" placeholder="Mi respiración de la noche"></label>
    <div class="rs-mk">${f.map(([k, n, v]) => `<label><i style="background:${RS_T[k].c}"></i>${n}<input type="number" inputmode="numeric" data-k="${k}" min="0" max="30" value="${v}"> <small>s</small></label>`).join("")}</div>
    <div class="rs-mk"><label>Veces<input type="number" inputmode="numeric" id="mk-n" min="1" max="80" value="10"></label><label>Series<input type="number" inputmode="numeric" id="mk-s" min="1" max="10" value="1"></label><label>Descanso<input type="number" inputmode="numeric" id="mk-r" min="0" max="180" value="30"> <small>s</small></label></div>
    <p class="rs-note" role="status"></p>
    <button type="button" class="btn-primary" id="mk-ok">${ico("check")} Guardarlo</button>
    ${rsData().mine.length ? `<div class="pl-chips">${rsData().mine.map(m => `<button type="button" data-del="${esc(m.id)}">${ico("cross")} Borrar «${esc(m.name)}»</button>`).join("")}</div>` : ""}
  </section>`;
}
function rsMakeBind(ws) {
  const num = (x, a, b) => Math.max(a, Math.min(b, Math.round(+x.value || 0)));
  document.getElementById("mk-ok").onclick = () => {
    const ph = [...ws.querySelectorAll(".rs-mk [data-k]")].map(x => [x.dataset.k, num(x, 0, 30)]).filter(x => x[1]).map(x => x[0] + x[1]).join(" ");
    if (!ph) { ws.querySelector(".rs-make .rs-note").textContent = "Pon al menos un tiempo."; return; }
    rsData().mine.push({ id: `mio_${Date.now()}`, name: document.getElementById("mk-name").value.trim() || "Mi ejercicio", ph, n: num(document.getElementById("mk-n"), 1, 80), s: num(document.getElementById("mk-s"), 1, 10), r: num(document.getElementById("mk-r"), 0, 180) });
    sfx("ok");
    saveSoon();
    renderBreathView(ws);
  };
  ws.querySelectorAll("[data-del]").forEach(b => { b.onclick = () => { const D = rsData(); D.mine = D.mine.filter(m => m.id !== b.dataset.del); sfx("click"); saveSoon(); renderBreathView(ws); }; });
}

/* ---------- En las demás pantallas ---------- */

/* El botón grande de la lección. */
function rsBanner(id) {
  const ex = rsOf(id);
  if (!ex) return "";
  return `<button type="button" class="rs-banner" data-rs="${esc(ex.id)}">${rsMini(ex, 76)}<span><b>Hacerlo con el círculo</b><span>Te cuenta los segundos, con sonido y vibración · ${rsMins(rsSecs(ex))}</span></span><i>${rsIco("play")}</i></button>`;
}

/* La práctica guiada, con el círculo en vez de los pasos. */
function rsGuided(host, mod, d, done) {
  const ex = rsOf(mod.id);
  host.innerHTML = `<div class="rs-guided">${rsMini(ex, 120)}<h4>${esc(ex.name)}</h4>
    <ol>${d.st.map((s, i) => `<li><span class="pr-num" style="background:${PR_COLORS[i % 6]}">${i + 1}</span><div><b>${esc(s.t)}</b> ${esc(s.s)}</div></li>`).join("")}</ol>
    ${ex.safe ? `<p class="rs-safe">${ico("warning")} <span>${esc(ex.safe)}</span></p>` : ""}
    <div class="row-actions"><button type="button" class="btn-primary rs-launch">${rsIco("play")} Empezar · ${rsMins(rsSecs(ex))}</button><button type="button" class="btn-secondary rs-plain">Hacerlo sin el círculo</button></div></div>`;
  host.querySelector(".rs-launch").onclick = () => { sfx("click"); rsOpen(ex.id, { bare: true, done: () => { if (!host.isConnected) return; host.querySelector(".rs-launch").disabled = true; done(true, {}); } }); };
  host.querySelector(".rs-plain").onclick = () => prGuided(host, d, done);
}

document.addEventListener("click", e => { const b = e.target.closest?.("[data-rs]"); if (b) { sfx("click"); rsOpen(b.dataset.rs); } });
document.addEventListener("visibilitychange", () => { if (!document.hidden && RSX.run && !RSX.paused && rsIsOpen()) rsAwake(); });
