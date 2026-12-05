/* =========================================================
   Gimnasio de imaginación: sesiones guiadas paso a paso
   (con voz opcional para tener los ojos cerrados), una
   puntuación de viveza del 1 al 5 por sentido al acabar,
   y los ejercicios prácticos de cada técnica del Pilar XVI.
   Usa utilidades de app.js (ico, esc, go, reward, track,
   persistProgress, toast, sfx, today, findModule), de
   memory.js (memLater, memClear) y de senses.js (senTimer,
   senTone). Todo se guarda en progress.imagery.
   ========================================================= */

const IMG_COLOR = "#5ad1e6";

const IMG_SENSES = [
  { id: "sight", name: "Vista", icon: "se_sight" },
  { id: "hearing", name: "Oído", icon: "se_hearing" },
  { id: "touch", name: "Tacto", icon: "se_touch" },
  { id: "smell", name: "Olfato", icon: "se_smell" },
  { id: "taste", name: "Gusto", icon: "se_taste" },
  { id: "motion", name: "Movimiento", icon: "se_kinesthetic" }
];

const IMG_TIERS = {
  basic: "Básico",
  medium: "Medio",
  creative: "Creativa",
  adv: "Avanzado",
  deep: "A fondo"
};

const IMG_PREP = ["Siéntate cómodo con la espalda recta, cierra los ojos y suelta el aire despacio tres veces, más despacio de lo que entra.", 20];
const IMG_END = ["Respira, mueve un poco los dedos y abre los ojos cuando quieras. Ahora puntúa cada sentido.", 10];

const IMG_SESSIONS = [
  { id: "lemon", name: "El limón", icon: "im_lemon", tier: "basic", mod: "im_lemon",
    sub: "Tu primera imagen con cinco sentidos",
    senses: ["sight", "touch", "hearing", "smell", "taste"],
    steps: [IMG_PREP,
      ["Imagina un limón encima de la mesa, delante de ti. Mira su amarillo brillante, su forma ovalada y la puntita de cada extremo.", 25],
      ["Cógelo con la mano. Nota su peso, la piel rugosa llena de poros y lo frío que está, recién sacado de la nevera.", 25],
      ["Ponlo en una tabla y córtalo por la mitad. Oye el cuchillo atravesando la piel y mira cómo sale el zumo.", 25],
      ["Acércate una mitad a la nariz. Haz una pequeña inspiración y deja que llegue el olor ácido y fresco.", 25],
      ["Ahora muerde la mitad. Siente el zumo ácido en la boca, cómo se te arruga la cara y cómo se te hace la boca agua.", 25],
      ["Quédate unos segundos con todo a la vez: el amarillo, el frío, el sonido, el olor y el sabor.", 20],
      IMG_END] },
  { id: "safe", name: "Tu lugar seguro", icon: "im_emotion_care", tier: "basic", mod: "im_emotion_care",
    sub: "Un sitio tranquilo al que volver cuando haya nervios",
    senses: ["sight", "hearing", "touch", "smell"],
    steps: [["Siéntate cómodo y cierra los ojos. Respira despacio, alargando cada salida del aire.", 25],
      ["Piensa en un lugar donde te sientas tranquilo y seguro, real o inventado: una playa, una habitación, un bosque, una montaña.", 25],
      ["Mira a tu alrededor. La luz es suave. Fíjate en tres cosas concretas que ves.", 25],
      ["Escucha los sonidos tranquilos de ese lugar, cerca y lejos.", 25],
      ["Nota una temperatura agradable en la piel y algo cómodo bajo tu cuerpo.", 25],
      ["Respira el olor de ese sitio y deja que te calme.", 25],
      ["Elige una palabra para este lugar y repítela por dentro mientras respiras despacio. Esa palabra te traerá aquí cuando la necesites.", 30],
      ["Quédate un poco más disfrutando del lugar.", 25],
      IMG_END] },
  { id: "beach", name: "La playa por capas", icon: "im_layers", tier: "basic", mod: "im_layers",
    sub: "Monta una escena capa a capa",
    senses: ["sight", "hearing", "touch", "smell", "taste", "motion"],
    steps: [IMG_PREP,
      ["Estás de pie, descalzo, en una playa. Nota la arena bajo los pies: caliente arriba y más fresca al hundir los dedos.", 25],
      ["Levanta la vista. Es media tarde y el sol está a tu derecha, bajo. Mira cómo la luz dora la arena y brilla sobre el agua.", 25],
      ["Mira el mar: las olas llegan en filas, rompen en blanco y se retiran dejando la arena oscura y brillante.", 25],
      ["Escucha: el rumor de las olas, una gaviota a lo lejos y el viento en los oídos.", 25],
      ["Respira el olor a sal y a algas. Pásate la lengua por los labios: saben un poco salados.", 25],
      ["Camina hacia la orilla. Una ola te moja los pies: está fría, y la arena se escapa bajo tus talones al retirarse.", 30],
      ["Haz una ronda: mira, escucha, siente el frío, huele la sal, nota el viento. Un par de segundos en cada sentido.", 30],
      IMG_END] },
  { id: "kitchen", name: "La cocina de un recuerdo", icon: "im_memory_rebuild", tier: "medium", mod: "im_memory_rebuild",
    sub: "Reconstruye un recuerdo con todos los sentidos",
    senses: ["sight", "hearing", "touch", "smell", "taste"],
    steps: [IMG_PREP,
      ["Elige una cocina de tu pasado: la de tu infancia, la de tus abuelos o una que recuerdes con cariño. Estás en la puerta.", 25],
      ["¿Qué luz hay? ¿Entra por una ventana? ¿Qué hora del día es? Deja que aparezca sin forzarla.", 25],
      ["Recorre la cocina con la mirada de izquierda a derecha: los muebles, la mesa y lo que hay sobre la encimera.", 30],
      ["Escucha: ¿hay algo hirviendo, una radio, voces, una nevera zumbando?", 25],
      ["Respira. ¿A qué huele esa cocina? Deja que el olor traiga más detalles.", 25],
      ["Toca algo: la mesa, el tirador de un cajón, un vaso. Nota su textura y su temperatura.", 25],
      ["Si recuerdas un sabor de esa cocina, saboréalo ahora.", 25],
      ["Antes de salir, separa por dentro lo que recuerdas seguro de lo que estás rellenando con la imaginación.", 25],
      IMG_END] },
  { id: "forest", name: "Bosque bajo la lluvia", icon: "im_multisense_stack", tier: "medium", mod: "im_multisense_stack",
    sub: "Los seis sentidos encendidos a la vez",
    senses: ["sight", "hearing", "touch", "smell", "taste", "motion"],
    steps: [IMG_PREP,
      ["Estás en un sendero dentro de un bosque. Árboles altos, troncos oscuros y musgo verde. La luz entra gris y suave.", 25],
      ["Empieza a llover. Primero oyes las gotas en las hojas de arriba, un tamborileo que crece poco a poco.", 25],
      ["Las gotas te alcanzan: frías en la cara y en las manos. La ropa empieza a pesar un poco.", 25],
      ["Respira: huele a tierra mojada, a madera y a musgo. Es un olor intenso y limpio.", 25],
      ["Camina. Nota el barro blando que cede bajo tus botas y las ramas mojadas que rozas al pasar.", 30],
      ["Abre la boca un momento: una gota cae en tu lengua, fresca, casi sin sabor.", 20],
      ["Ahora haz rondas: vista, oído, piel, olor, gusto y movimiento. Tres segundos en cada uno y vuelta a empezar.", 40],
      ["Encuentra un árbol grande y refúgiate debajo. La lluvia suena más lejos, arriba. Respira.", 25],
      IMG_END] },
  { id: "creature", name: "Inventa una criatura", icon: "im_creatures", tier: "creative", mod: "im_creatures",
    sub: "Diseña un ser que no existe y conócelo",
    senses: ["sight", "hearing", "touch", "smell", "motion"],
    steps: [IMG_PREP,
      ["Vas a inventar una criatura que no existe. Primero su mundo: imagina un lugar raro, como una cueva de cristal, un desierto de sal o un bosque bajo el mar.", 30],
      ["En ese mundo vive tu criatura. Decide cómo se mueve: ¿camina, flota, se arrastra, planea?", 25],
      ["Decide cómo percibe: ¿tiene ojos, o siente el calor, las vibraciones o el eco? Deja que eso cambie la forma de su cuerpo.", 30],
      ["Ahora mírala: su tamaño comparado contigo, su piel o su caparazón, sus colores y cómo le da la luz.", 30],
      ["Escucha cómo suena al moverse y qué sonido hace para comunicarse.", 25],
      ["Se acerca a ti. ¿A qué huele? ¿Notas calor o frío cuando está cerca?", 25],
      ["Acércale la mano y tócala con cuidado. ¿Cómo es su textura? ¿Cómo reacciona?", 25],
      ["Ponle un nombre. Al abrir los ojos, si quieres, dibújala en dos minutos.", 15],
      IMG_END] },
  { id: "city", name: "La ciudad imposible", icon: "im_transform", tier: "creative", mod: "im_transform",
    sub: "Cambia las reglas de un lugar real",
    senses: ["sight", "hearing", "touch", "motion"],
    steps: [IMG_PREP,
      ["Estás en la plaza de una ciudad que conoces. Mírala bien: los edificios, el suelo y la gente.", 25],
      ["Ahora cambia una regla: la gravedad baja a la mitad. Da un paso y nota cómo tu cuerpo sube más de lo esperado.", 30],
      ["Mira a la gente: dan saltos largos y lentos, y el agua de la fuente sube en bolas que flotan.", 30],
      ["Cambia el material de los edificios: ahora son de cristal. La luz los atraviesa y ves a la gente dentro.", 30],
      ["Escucha la ciudad: los pasos ligeros, el agua que flota, el viento entre los edificios de cristal.", 25],
      ["Toca la pared de un edificio: fría, lisa, y vibra un poco con el ruido de la calle.", 25],
      ["Busca tres consecuencias más de estas dos reglas y míralas con detalle.", 40],
      ["Devuelve la gravedad a la normalidad y nota el peso de tu cuerpo otra vez.", 15],
      IMG_END] },
  { id: "dragon", name: "Vuela en un dragón", icon: "im_dragon", tier: "adv", mod: "im_dragon",
    sub: "El proyecto final: todo el cuerpo en vuelo",
    senses: ["sight", "hearing", "touch", "smell", "taste", "motion"],
    steps: [["Siéntate con la espalda recta, cierra los ojos y respira despacio tres veces. Nota tu cuerpo apoyado y pesado.", 25],
      ["Estás en un prado al pie de una montaña. Hace fresco y huele a hierba. Delante de ti, tumbado, hay un dragón.", 25],
      ["Míralo: es tan grande como un autobús. Sus escamas son oscuras con reflejos de cobre y brillan cada vez que respira.", 30],
      ["Escucha su respiración: lenta y profunda, como un fuelle enorme. Al exhalar te llega un soplo de aire caliente que huele a humo y a piedra caliente.", 30],
      ["Acércate y pon la mano en su costado: escamas duras y lisas como el cuero viejo de una cartera y, debajo, el calor de su cuerpo.", 30],
      ["Sube a su lomo. Siéntate en la base del cuello y abrázalo con las piernas, como a un caballo. Nota cómo se mueve al respirar.", 30],
      ["El dragón se levanta y todo sube de golpe. Abre las alas: oyes un chasquido enorme, como una vela gigante tensándose al viento.", 25],
      ["Despegue: un salto, dos aletazos fuertes y el suelo se aleja. El estómago se te queda abajo, como en un ascensor rápido. Te agarras fuerte.", 30],
      ["Ya estás arriba. El viento te empuja la cara y el pecho, te silba en los oídos y te hace llorar un poco los ojos. Hace frío.", 30],
      ["Mira abajo: el prado es una mancha verde, los árboles parecen musgo y un río brilla como un hilo de plata.", 30],
      ["Siente el ritmo de las alas: cada aletazo te sube un poco y después planeas. Tu cuerpo sube y baja con él.", 30],
      ["El dragón gira a la izquierda. Tu cuerpo se inclina hacia dentro y aprietas las piernas. El horizonte se tumba y el paisaje gira debajo de ti.", 30],
      ["Atravesáis una nube: todo se vuelve blanco, el aire es húmedo y frío en la cara y sabe a lluvia. Salís al sol de golpe.", 30],
      ["Ahora un picado hacia un lago. El estómago te sube a la garganta, el viento ruge y el agua se acerca muy deprisa.", 25],
      ["En el último momento el dragón abre las alas y frena. Notas el tirón en todo el cuerpo y pasáis rozando el agua: te salpican gotas frías.", 30],
      ["Haz una ronda con todos los sentidos: vista, oído, piel, olor, el sabor del aire y el movimiento.", 35],
      ["El dragón vuelve al prado y aterriza con un golpe suave. Bajas de su lomo con las piernas temblando. Pon la mano en su cuello y dale las gracias.", 30],
      IMG_END] },
  { id: "rehearsal", name: "Ensaya tu reto", icon: "im_mental_rehearsal", tier: "adv", mod: "im_mental_rehearsal",
    sub: "Ensayo mental de algo real que vas a hacer",
    senses: ["sight", "hearing", "touch", "motion"],
    steps: [["Piensa en algo que vas a hacer pronto y que te importa: una charla, un partido, una entrevista o una conversación. Elige uno.", 25],
      ["Ponte en una postura parecida a la de ese momento, de pie si estarás de pie. Cierra los ojos y respira despacio.", 25],
      ["Imagina el sitio real: la sala o el campo, la luz, la temperatura y quién estará.", 30],
      ["Llega desde dentro, con tus propios ojos. ¿Qué oyes? ¿Qué sientes en el cuerpo?", 30],
      ["Empieza la acción a velocidad real. Haz los primeros pasos con calma y siente cada gesto.", 40],
      ["Aparece un imprevisto: te quedas en blanco, fallas un pase o te hacen una pregunta difícil. Respira, nota la emoción y resuélvelo con calma.", 40],
      ["Sigue hasta el final con buen nivel, no perfecto. Nota cómo cierras.", 35],
      ["Sal un momento y mírate desde fuera, como en un vídeo. Busca un detalle de postura o de tono que quieras mejorar.", 30],
      ["Vuelve a ensayar solo ese trozo, ya mejorado, desde dentro.", 30],
      IMG_END] },

  /* ---------- Sesiones a fondo: largas, con respuestas del cuerpo, cambios de perspectiva y control ---------- */
  { id: "construct", name: "Construir, sostener y disolver", icon: "im_construct_hold", tier: "deep", mod: "im_construct_hold",
    sub: "El entrenamiento de control más exigente: un mandala de luz completo",
    senses: ["sight", "hearing", "touch"],
    steps: [["Siéntate con la espalda recta y la luz baja. Cierra los ojos y respira despacio cinco veces, dejando que el cuerpo se quede quieto.", 35],
      ["Delante de ti, a la altura de los ojos, aparece un punto de luz blanca del tamaño de una lenteja. Solo eso. Mantenlo quieto.", 30],
      ["El punto se abre en un círculo dorado del tamaño de una moneda. Mira su borde nítido y su brillo cálido.", 30],
      ["Alrededor del círculo aparece un cuadrado azul profundo, con las esquinas apuntando arriba, abajo, izquierda y derecha. Comprueba que el círculo sigue ahí.", 35],
      ["En cada esquina del cuadrado se enciende un punto: rojo arriba, verde abajo, blanco a la izquierda, violeta a la derecha. Recorre los cuatro.", 35],
      ["Un anillo de ocho pétalos de cristal rodea el cuadrado. Cada pétalo refleja la luz dorada del centro.", 35],
      ["Repasa desde el centro hacia fuera: punto, círculo, cuadrado, cuatro puntos de color, ocho pétalos. Refresca lo que se haya apagado.", 40],
      ["Añade un sonido: un zumbido grave y suave, como una campana que vibra, que sale del centro del mandala.", 30],
      ["Nota un calor tenue en la cara, como si el mandala desprendiera la luz de una vela.", 25],
      ["Ahora el paso difícil: intenta ver el mandala entero a la vez, sin recorrerlo. Si la atención salta, vuelve con calma al conjunto.", 45],
      ["Sigue sosteniéndolo entero. No lo mejores, no lo cambies: solo mantenlo.", 45],
      ["Gira el mandala muy despacio en el sentido del reloj, sin que pierda ninguna pieza.", 35],
      ["Detén el giro y vuelve a sostenerlo entero unos segundos más.", 30],
      ["Disuelve desde fuera hacia dentro: los pétalos se vuelven luz, después los puntos de color, después el cuadrado, después el círculo.", 40],
      ["Solo queda el punto de luz. Déjalo apagarse y quédate un momento sin ninguna imagen, en calma.", 30],
      ["Respira, mueve los dedos y abre los ojos. Puntúa la vista, el sonido y el calor, y anota cuántos segundos sostuviste el mandala entero.", 10]] },
  { id: "script", name: "Guion de respuesta: tu momento de presión", icon: "im_bio_scripts", tier: "deep", mod: "im_bio_scripts",
    sub: "Ensayo con lo que hace tu cuerpo (método de Lang)",
    senses: ["sight", "hearing", "touch", "motion"],
    steps: [["Elige un momento real de presión que tengas pronto: un examen, una entrevista, hablar en público, una conversación difícil.", 25],
      ["Ponte en la postura de ese momento, de pie si estarás de pie. Cierra los ojos y respira despacio tres veces.", 25],
      ["Estás llegando al sitio. Mira la puerta, la luz y a la gente. Oye los ruidos de fondo.", 30],
      ["Nota lo que hace tu cuerpo, sin esconderlo: el corazón late más rápido, las manos están algo frías, la respiración sube al pecho.", 35],
      ["Ahora la respuesta que entrenas: suelta el aire despacio, baja los hombros, nota el peso de los pies contra el suelo.", 35],
      ["Empieza. Siente tu voz o tu gesto saliendo firmes. Nota la garganta, la mandíbula suelta y las manos que se mueven con calma.", 40],
      ["Llega el momento más difícil: una pregunta dura, un fallo, un silencio. El pulso sube de golpe. Nótalo.", 35],
      ["Respuesta: una respiración larga, una pausa de dos segundos, la mirada que se apoya en un punto, y sigues.", 40],
      ["Continúa hasta el final con buen nivel. Nota cómo el cuerpo se va soltando y la respiración baja al abdomen.", 40],
      ["Termina. Siente el alivio en los hombros y el pecho, y una pequeña sensación de haberlo hecho bien.", 30],
      ["Repite solo el momento difícil una vez más, más rápido: subida del pulso, respiración, pausa, sigues.", 40],
      IMG_END] },
  { id: "future", name: "Tu yo futuro", icon: "im_future_self", tier: "deep", mod: "im_future_self",
    sub: "Un día concreto de tu vida dentro de diez años",
    senses: ["sight", "hearing", "touch", "smell"],
    steps: [IMG_PREP,
      ["Es una mañana normal dentro de diez años. Te despiertas. ¿Dónde estás? Mira la habitación, la luz que entra y la hora que es.", 35],
      ["Levántate. Nota cómo se mueve tu cuerpo con diez años más: las rodillas, la espalda, la energía.", 30],
      ["Ve a la cocina. ¿Qué hay? ¿A qué huele? ¿Quién más está, si hay alguien?", 30],
      ["Mírate en un espejo. Fíjate en tu cara con calma: las arrugas nuevas, el pelo, la expresión.", 35],
      ["Piensa qué hace hoy tu yo futuro: su trabajo, sus planes, con quién habla.", 35],
      ["Pregúntale qué hábito de hoy le alegra que mantuvieras y cuál le habría gustado que cambiaras. Escucha la respuesta.", 40],
      ["Elige una cosa pequeña que harás esta semana por esa persona. Imagínate haciéndola el día y en el lugar concretos.", 35],
      IMG_END] },
  { id: "dragon_deep", name: "Dragón a fondo", icon: "im_dragon", tier: "deep", mod: "im_dragon",
    sub: "El vuelo completo con cuerpo, cámara, luz y control",
    senses: ["sight", "hearing", "touch", "smell", "taste", "motion"],
    steps: [["Siéntate con la espalda recta y la luz baja. Cierra los ojos y respira despacio cinco veces. Nota tu cuerpo apoyado.", 35],
      ["Antes de volar, recoge las piezas reales. Recuerda una vez que sacaste la cara por la ventanilla de un coche rápido: la presión del viento en la cara.", 30],
      ["Recuerda un ascensor rápido o la bajada de una montaña rusa: el estómago que se queda atrás.", 25],
      ["Recuerda el calor de una hoguera en la cara y su olor a humo.", 25],
      ["Recuerda montar en bici en una curva: el cuerpo que se inclina hacia dentro sin pensarlo.", 25],
      ["Ahora el lugar: un prado al pie de una montaña al amanecer. Primero el suelo bajo tus pies: hierba húmeda y fría.", 30],
      ["La luz: el sol sale por detrás de la montaña y las sombras son largas y azules. El aire huele a hierba y a tierra.", 30],
      ["El dragón está tumbado delante. Primero su silueta: tan largo como un autobús, cuello curvado, alas plegadas.", 30],
      ["Acércate con el zoom a sus escamas: placas oscuras con bordes de cobre, algunas rayadas, otras brillantes. Fíjate en una sola.", 35],
      ["Oye su respiración: un fuelle enorme, lento. Al exhalar te llega aire caliente que huele a humo y a piedra caliente. Notas el calor en la cara.", 35],
      ["Tu cuerpo responde: el corazón late fuerte, se te seca un poco la boca, das medio paso atrás. Respira y vuelve a acercarte.", 35],
      ["Pon la mano en su cuello: escamas lisas y duras como cuero viejo, calientes. Debajo notas el pulso lento del animal.", 35],
      ["Sube a su lomo. Las piernas abrazan el cuello, como en un caballo. Cada respiración del dragón te sube y te baja.", 35],
      ["El dragón se levanta. Todo sube de golpe. Las alas se abren con un chasquido de vela gigante. Aprietas las piernas y te agarras.", 30],
      ["Despegue: un salto, dos aletazos. El estómago se queda abajo. El viento te empuja la cara y el pecho, como en la ventanilla del coche, pero mucho más fuerte.", 35],
      ["Ya arriba: el ruido del viento llena los oídos, hace frío, los ojos te lloran un poco. Respiras aire limpio y helado.", 35],
      ["Ronda de sentidos: vista del paisaje, oído del viento y las alas, frío en la piel, olor del aire, sabor helado en la boca, el cuerpo que sube y baja.", 45],
      ["Ahora cambia de cámara: sal de tu cuerpo y mira desde lejos, como un director. Plano general: el dragón pequeño contra la montaña y tú en su lomo.", 35],
      ["Vuelve a tus ojos. Siente otra vez las piernas apretadas y el viento en la cara.", 25],
      ["Giro cerrado a la izquierda: el cuerpo se inclina hacia dentro como en la bici, el horizonte se tumba y el valle gira debajo de ti.", 35],
      ["Atravesáis una nube: todo blanco, humedad fría en la cara, sabor a lluvia. Salís al sol de golpe y la luz te deslumbra.", 35],
      ["Picado hacia un lago: el estómago sube a la garganta, el viento ruge, el agua crece muy deprisa. Notas tu corazón disparado.", 30],
      ["El dragón abre las alas y frena. El tirón te aplasta contra su lomo. Pasáis rozando el agua y te salpican gotas frías en las manos.", 35],
      ["Ahora sostén: vuelo tranquilo y recto sobre el lago. No añadas nada. Mantén toda la escena, todos los sentidos, sin que se apague nada.", 45],
      ["Cambia la luz a voluntad: el sol baja y todo se vuelve dorado y naranja. El agua refleja el cielo. Nota cómo cambia la emoción.", 35],
      ["Ponle música si quieres: una música lenta y grande de fondo, y deja que el vuelo siga su ritmo.", 30],
      ["El dragón vuelve al prado. Aterrizaje: las patas tocan el suelo, una sacudida suave. Bajas con las piernas temblando.", 35],
      ["Pon la mano en su cuello y nota el calor una última vez. Mírale a un ojo: dorado, enorme, tranquilo.", 30],
      ["Deja que la escena se disuelva poco a poco en luz, como el final de una película.", 25],
      ["Respira, mueve los dedos y abre los ojos. Puntúa cada sentido y escribe qué fue lo más vivo y qué se te escapó.", 10]] }
];

/* ---------- Gira la figura: prueba objetiva de rotación mental (Shepard y Metzler, en 2D) ---------- */

const ROT_TRIALS = 12;

function rotData() {
  const d = imgData();
  d.rot = Object.assign({ level: 1, best: 1, plays: 0, fails: 0, history: [] }, d.rot || {});
  return d.rot;
}

function rotSpec(level) {
  const cells = [4, 5, 5, 6, 6, 7, 7, 8, 8, 9][level - 1];
  const step = level <= 2 ? 90 : level <= 4 ? 45 : 15;
  return { cells, step, flash: level >= 8 ? 1500 : 0 };
}

function rotNorm(cells) {
  const mx = Math.min(...cells.map(c => c[0]));
  const my = Math.min(...cells.map(c => c[1]));
  return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

function rotKey(cells) {
  return rotNorm(cells).map(c => c.join(",")).join(";");
}

function rotTurns(cells) {
  const out = [];
  let cur = cells;
  for (let k = 0; k < 4; k++) {
    out.push(rotKey(cur));
    cur = cur.map(([x, y]) => [-y, x]);
  }
  return out;
}

/* Figura aleatoria de n casillas cuyo reflejo no coincide con ningún giro suyo (si no, «espejo» no tendría sentido). */
function rotShape(n) {
  for (let tries = 0; tries < 400; tries++) {
    const set = new Set(["0,0"]);
    const cells = [[0, 0]];
    while (cells.length < n) {
      const [x, y] = cells[Math.floor(Math.random() * cells.length)];
      const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)];
      const k = `${x + dx},${y + dy}`;
      if (!set.has(k)) { set.add(k); cells.push([x + dx, y + dy]); }
    }
    const turns = rotTurns(cells);
    const mirror = rotKey(cells.map(([x, y]) => [-x, y]));
    if (!turns.includes(mirror)) return rotNorm(cells);
  }
  return [[0, 0], [1, 0], [2, 0], [2, 1]];
}

function rotSvg(cells, angle, mirror, color) {
  const w = Math.max(...cells.map(c => c[0])) + 1;
  const h = Math.max(...cells.map(c => c[1])) + 1;
  const S = Math.min(22, 108 / Math.hypot(w, h));
  const cx = (w * S) / 2;
  const cy = (h * S) / 2;
  const rects = cells.map(([x, y]) => `<rect x="${x * S + 1}" y="${y * S + 1}" width="${S - 2}" height="${S - 2}" rx="4" fill="${color}"/>`).join("");
  return `<svg viewBox="-60 -60 120 120" class="rot-svg" aria-hidden="true"><g transform="rotate(${angle}) scale(${mirror ? -1 : 1},1) translate(${-cx},${-cy})">${rects}</g></svg>`;
}

function rotStart(ws) {
  memClear();
  imgHush();
  const r = rotData();
  const level = r.level;
  const spec = rotSpec(level);
  const results = [];
  let t = 0;
  ws.innerHTML = `
    <div class="mem-game-head" style="--pc:${IMG_COLOR}">
      <button class="btn-secondary btn-sm" id="rot-back">← Imaginación</button>
      <div class="mem-game-title">
        <span class="mem-game-ico">${ico("im_mental_rotation")}</span>
        <div>
          <div class="crumb">Prueba objetiva · rotación mental</div>
          <h2>Gira la figura</h2>
        </div>
        <span class="timer-pill">Nivel ${level}/10</span>
      </div>
      <details class="mem-tip" ${r.plays < 2 ? "open" : ""}><summary>${ico("bulb")} Cómo se juega</summary><p>¿La figura de la derecha es la misma que la de la izquierda girada, o es su reflejo en un espejo? Gírala en tu mente hasta que coincida. Contesta bien antes que rápido: se mide tu acierto y tu tiempo. Subes de nivel con 10 de ${ROT_TRIALS}. Teclas: F = igual, J = espejo.${spec.flash ? " En este nivel la figura de la izquierda se esconde a los 1,5 segundos." : ""}</p></details>
    </div>
    <div class="card mem-stage rot-stage" id="rot-stage" style="--pc:${IMG_COLOR}"></div>
    <div id="mem-result"></div>`;
  document.getElementById("rot-back").onclick = () => { document.onkeydown = null; go("imagery"); };
  const stage = document.getElementById("rot-stage");

  const trial = () => {
    if (t >= ROT_TRIALS) { document.onkeydown = null; rotFinish(ws, results); return; }
    const cells = rotShape(spec.cells);
    const mirror = Math.random() < 0.5;
    const steps = 360 / spec.step;
    const angle = (1 + Math.floor(Math.random() * (steps - 1))) * spec.step;
    stage.innerHTML = `
      <div class="crumb">Figura ${t + 1} de ${ROT_TRIALS}</div>
      <div class="rot-pair">
        <div class="rot-box" id="rot-left">${rotSvg(cells, 0, false, "#f5c542")}</div>
        <div class="rot-box">${rotSvg(cells, angle, mirror, IMG_COLOR)}</div>
      </div>
      <div class="drill-options rot-ask">
        <button class="option-btn" data-a="same">Igual, solo girada (F)</button>
        <button class="option-btn" data-a="mirror">Es su espejo (J)</button>
      </div>`;
    if (spec.flash) memLater(() => { const l = document.getElementById("rot-left"); if (l) l.innerHTML = `<span class="muted small">Recuérdala…</span>`; }, spec.flash);
    const t0 = performance.now();
    let done = false;
    const answer = a => {
      if (done) return;
      done = true;
      const ok = (a === "mirror") === mirror;
      results.push({ ok, ms: performance.now() - t0, angle });
      const btns = stage.querySelectorAll("[data-a]");
      btns.forEach(b => {
        b.disabled = true;
        if ((b.dataset.a === "mirror") === mirror) b.classList.add("correct");
        else if (b.dataset.a === a) b.classList.add("wrong");
      });
      if (spec.flash) document.getElementById("rot-left").innerHTML = rotSvg(cells, 0, false, "#f5c542");
      sfx(ok ? "ok" : "bad");
      t += 1;
      memLater(trial, ok ? 550 : 1300);
    };
    stage.querySelectorAll("[data-a]").forEach(b => { b.onclick = () => answer(b.dataset.a); });
    document.onkeydown = e => {
      if (e.key === "f" || e.key === "F") answer("same");
      if (e.key === "j" || e.key === "J") answer("mirror");
    };
  };
  trial();
}

async function rotFinish(ws, results) {
  memClear();
  const r = rotData();
  const okN = results.filter(x => x.ok).length;
  const okMs = results.filter(x => x.ok).map(x => x.ms).sort((a, b) => a - b);
  const median = okMs.length ? okMs[Math.floor(okMs.length / 2)] : 0;
  const small = results.filter(x => x.ok && (x.angle % 360 <= 90 || x.angle % 360 >= 270)).map(x => x.ms);
  const big = results.filter(x => x.ok && x.angle % 360 > 90 && x.angle % 360 < 270).map(x => x.ms);
  const avg = l => l.length ? l.reduce((a, v) => a + v, 0) / l.length : null;
  const prev = r.level;
  const pass = okN >= 10;
  r.plays += 1;
  if (pass) {
    r.level = Math.min(10, prev + 1);
    r.best = Math.max(r.best, r.level);
    r.fails = 0;
    track("imagery");
  } else {
    r.fails += 1;
    if (r.fails >= 2) { r.level = Math.max(1, prev - 1); r.fails = 0; }
  }
  r.history = [...r.history, { date: today(), level: prev, ok: okN, ms: Math.round(median) }].slice(-60);
  reward(pass, document.getElementById("rot-stage"), { base: 10 + prev * 3 });
  await persistProgress();
  const a1 = avg(small);
  const a2 = avg(big);
  const angleNote = a1 && a2 ? `Con giros pequeños tardaste ${(a1 / 1000).toFixed(1).replace(".", ",")} s de media y con giros grandes ${(a2 / 1000).toFixed(1).replace(".", ",")} s. ${a2 > a1 ? "Como en el experimento de Shepard y Metzler: cuanto más hay que girar, más se tarda, porque giras la figura en tu mente." : "Esta vez los giros grandes no te costaron más; con más rondas se ve mejor la tendencia."}` : "";
  const msg = pass ? (r.level > prev ? `¡Subes al nivel ${r.level}!` : "¡Nivel máximo superado!") : (r.level < prev ? `Bajas al nivel ${r.level} para afianzar.` : `Casi: necesitas 10 de ${ROT_TRIALS} para subir.`);
  document.getElementById("mem-result").innerHTML = `
    <div class="card mem-result ${pass ? "win" : "lose"}" style="--pc:${IMG_COLOR}">
      <div class="ring" style="--p:${Math.round((okN / ROT_TRIALS) * 100)}"><span class="ring-num">${okN}/${ROT_TRIALS}</span></div>
      <div>
        <h3>${pass ? ico("trophy") : ico("repeat")} ${esc(msg)}</h3>
        <p class="muted small">Tiempo típico al acertar: ${(median / 1000).toFixed(1).replace(".", ",")} s. ${esc(angleNote)}</p>
        <div class="row-actions">
          <button class="btn-primary" id="rot-again">${ico("repeat")} Otra ronda (nivel ${r.level})</button>
          <button class="btn-secondary" id="rot-home">Volver al gimnasio</button>
        </div>
      </div>
    </div>`;
  if (pass && r.level > prev) toast("Rotación mental: sube de nivel", `Gira la figura · nivel ${r.level}`, "quest", "im_mental_rotation");
  document.getElementById("rot-again").onclick = () => rotStart(ws);
  document.getElementById("rot-home").onclick = () => go("imagery");
}

/* Icono de una sesión: el de su técnica si existe (los de las técnicas nuevas pueden faltar todavía). */
function imgSesIcon(s) {
  return (typeof findModule === "function" && findModule(s.mod)?.mod.icon) || "pillar_imagery";
}

function imgData() {
  const p = state.progress;
  p.imagery = Object.assign({ sessions: [], field: {}, voice: true }, p.imagery || {});
  return p.imagery;
}

function imgPillar() {
  return state.curriculum.pillars.find(p => p.id === "imagery");
}

function imgForModule(modId) {
  return /^im_/.test(modId || "");
}

function imgMins(s) {
  return Math.max(1, Math.round(s.steps.reduce((a, st) => a + st[1], 0) / 60));
}

/* Niveles del pilar, en el orden en que aparecen (Nivel 1, 2, 3 escenas, 3 creativa, 4). */
function imgLevels() {
  const out = [];
  (imgPillar()?.modules || []).forEach(m => {
    let g = out.find(x => x.level === m.level);
    if (!g) {
      g = { level: m.level, name: (m.level.split(" — ")[1] || m.level), num: (m.level.match(/Nivel (\d)/) || [])[1] || "?", mods: [] };
      out.push(g);
    }
    g.mods.push(m);
  });
  return out;
}

/* Ejercicios prácticos de una técnica: sus pasos «BÁSICO · Nombre: texto». */
function imgField(mod) {
  const tiers = { "BÁSICO": "Básico", "MEDIO": "Medio", "AVANZADO": "Avanzado" };
  const out = [];
  (mod.protocol || []).forEach((line, k) => {
    const m = line.match(/^(BÁSICO|MEDIO|AVANZADO) · ([^:]+): (.+)$/);
    if (!m) return;
    const mins = line.match(/(\d+) minutos?/);
    const secs = line.match(/(\d+) segundos/);
    out.push({ id: `${mod.id}_${k + 1}`, tier: tiers[m[1]], name: m[2].trim(), text: m[3].trim().replace(/^./, ch => ch.toUpperCase()),
      timer: mins ? Number(mins[1]) * 60 : secs ? Number(secs[1]) : 120 });
  });
  return out;
}

/* Media de viveza por sentido: últimas 5 sesiones y cambio frente a las 5 primeras. */
function imgTrend() {
  const d = imgData();
  return IMG_SENSES.map(s => {
    const vals = d.sessions.map(x => x.r?.[s.id]).filter(v => v >= 1);
    const avg = list => list.reduce((a, v) => a + v, 0) / list.length;
    const last = vals.length ? avg(vals.slice(-5)) : null;
    const delta = vals.length >= 6 ? last - avg(vals.slice(0, 5)) : null;
    return { ...s, n: vals.length, last, delta };
  });
}

function imgFmt(n) {
  return n.toFixed(1).replace(".", ",");
}

/* ---------- Voz ---------- */

function imgSpeak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "es-ES";
  u.rate = 0.88;
  const voice = window.speechSynthesis.getVoices().find(v => /^es(-|_)ES/i.test(v.lang)) || window.speechSynthesis.getVoices().find(v => /^es/i.test(v.lang));
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}

function imgHush() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

/* ---------- Vista principal ---------- */

function renderImageryView(ws) {
  memClear();
  imgHush();
  if (state.imgSessionId) {
    const id = state.imgSessionId;
    state.imgSessionId = null;
    imgPlay(ws, id);
    return;
  }
  const d = imgData();
  const levels = imgLevels();
  if (state.imgOpen) {
    const k = levels.findIndex(g => g.mods.some(m => m.id === state.imgOpen));
    if (k >= 0) state.imgLevel = k;
  }
  const li = Math.min(state.imgLevel || 0, Math.max(0, levels.length - 1));
  const lv = levels[li];
  const trend = imgTrend();
  const rated = trend.some(t => t.n > 0);
  const doneEx = Object.values(d.field).filter(f => f.done > 0).length;
  const doneBy = id => d.sessions.filter(x => x.id === id).length;

  ws.innerHTML = `
    <section class="mem-hero">
      <div class="mem-hero-ico">${ico("pillar_imagery")}</div>
      <div>
        <span class="level-pill">Gimnasio de imaginación · ${d.sessions.length} sesiones · ${doneEx} ejercicios hechos</span>
        <h2>Imagina con todos tus sentidos</h2>
        <p class="muted">Sesiones guiadas paso a paso: cierra los ojos y deja que la voz te lleve. Al acabar, puntúa del 1 al 5 lo claro que fue cada sentido y verás cómo cambia con las semanas. Empieza por el limón y termina volando en un dragón.</p>
        <div class="row-actions">
          <button class="btn-secondary btn-sm" id="img-voice">${ico("sound")} Voz guía: ${d.voice ? "sí" : "no"}</button>
          <button class="btn-secondary btn-sm" id="img-open-pillar">${ico("scroll")} Ver las ${imgPillar()?.modules.length || 0} técnicas</button>
        </div>
      </div>
    </section>

    <div class="card img-trend" style="--pc:${IMG_COLOR}">
      <h3>${ico("chart")} Tu mapa de viveza</h3>
      ${rated ? `
        <p class="muted small">Media de tus últimas 5 puntuaciones por sentido (1 = solo lo sé, 5 = casi como verlo de verdad).</p>
        ${trend.map(t => `
          <div class="img-trend-row">
            <span class="img-trend-name">${ico(t.icon)} ${esc(t.name)}</span>
            <span class="mem-lvbar img-trend-bar"><i style="width:${t.last ? t.last * 20 : 0}%"></i></span>
            <span class="img-trend-val">${t.last ? imgFmt(t.last) : "—"}${t.delta !== null && Math.abs(t.delta) >= 0.1 ? ` <small class="${t.delta > 0 ? "up" : "down"}">${t.delta > 0 ? "+" : ""}${imgFmt(t.delta)}</small>` : ""}</span>
          </div>`).join("")}
        <p class="muted small">${ico("bulb")} Lo que más suele mejorar con la práctica es el control y lo bien que notas tu imagen; la nitidez cambia distinto en cada persona. Mira la tendencia, no un día suelto.</p>` : `
        <p class="muted small">Haz tu primera sesión y puntúa cada sentido: aquí verás tu punto de partida y cómo sube.</p>`}
    </div>

    <h3 class="section-title" style="--pc:${IMG_COLOR}">${ico("sound")} Sesiones guiadas <span class="muted small">(ojos cerrados, con voz)</span></h3>
    <div class="play-grid">
      ${IMG_SESSIONS.map(s => `
        <button class="play-tile" style="--tc:${IMG_COLOR}" data-img="${s.id}">
          <span class="t-badge">${IMG_TIERS[s.tier]}${doneBy(s.id) ? ` · ${doneBy(s.id)}×` : ""}</span>
          <span class="t-ico">${ico(imgSesIcon(s))}</span>
          <span><span class="t-name">${esc(s.name)}</span><br><span class="t-sub">${esc(s.sub)} · ${imgMins(s)} min</span></span>
        </button>`).join("")}
    </div>

    <h3 class="section-title" style="--pc:${IMG_COLOR}">${ico("target")} Prueba objetiva <span class="muted small">(mide tu imaginación espacial con aciertos y tiempo)</span></h3>
    <div class="play-grid">
      <button class="play-tile" style="--tc:${IMG_COLOR}" id="rot-open">
        <span class="t-badge">Nivel ${rotData().level} · ${rotData().plays} rondas</span>
        <span class="t-ico">${ico(findModule("im_mental_rotation")?.mod.icon || "dice")}</span>
        <span><span class="t-name">Gira la figura</span><br><span class="t-sub">¿Igual girada o en espejo? Rotación mental como en el laboratorio</span></span>
        <span class="mem-lvbar"><i style="width:${rotData().level * 10}%"></i></span>
      </button>
    </div>
    ${rotData().history.length ? `<p class="muted small">${ico("chart")} Últimas rondas: ${rotData().history.slice(-5).map(h => `nivel ${h.level}: ${h.ok}/${ROT_TRIALS} en ${(h.ms / 1000).toFixed(1).replace(".", ",")} s`).join(" · ")}</p>` : ""}

    <h3 class="section-title" style="--pc:${IMG_COLOR}">${ico("map")} Ejercicios prácticos de cada técnica</h3>
    <div class="img-levels">
      ${levels.map((g, k) => {
        const all = g.mods.flatMap(imgField);
        const done = all.filter(ex => (d.field[ex.id]?.done || 0) > 0).length;
        return `<button class="sen-tab ${k === li ? "active" : ""}" style="--tc:${IMG_COLOR}" data-lv="${k}"><span>Nivel ${esc(g.num)}</span><small>${esc(g.name)}</small><small>${done}/${all.length}</small></button>`;
      }).join("")}
    </div>
    ${lv ? lv.mods.map((m, k) => {
      const list = imgField(m);
      const done = list.filter(ex => (d.field[ex.id]?.done || 0) > 0).length;
      const open = state.imgOpen ? state.imgOpen === m.id : k === 0;
      return `
        <details class="card sen-tier img-mod" style="--pc:${IMG_COLOR}" ${open ? "open" : ""}>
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
                  <button class="btn-secondary btn-sm" data-timer="${ex.timer}">${ico("stopwatch")} ${ex.timer >= 60 ? `${Math.round(ex.timer / 60)} min` : `${ex.timer} s`}</button>
                  <button class="btn-primary btn-sm" data-done="${ex.id}">${ico("check")} Lo hice</button>
                </div>
                <div class="sen-ex-note" id="note-${ex.id}"></div>
              </div>`;
          }).join("")}
        </details>`;
    }).join("") : ""}

    <div class="card">
      <h3>${ico("bulb")} Las reglas para imaginar mejor</h3>
      <div class="mem-rule">${ico("calendar")}<div><b>10 minutos al día</b><br><span class="muted small">Poco y a menudo vale más que una sesión larga el fin de semana.</span></div></div>
      <div class="mem-rule">${ico("ladder")}<div><b>Por capas y por partes</b><br><span class="muted small">Primero dónde estás y la luz; luego objetos, sonidos, olores y movimiento. Nunca todo de golpe.</span></div></div>
      <div class="mem-rule">${ico("eye")}<div><b>Mira, cierra y compara</b><br><span class="muted small">Observar bien la realidad da material a tu imaginación; comparar te dice qué faltaba.</span></div></div>
      <div class="mem-rule">${ico("sparkles")}<div><b>Lo imposible se monta con piezas reales</b><br><span class="muted small">El viento de una moto, la bajada de una montaña rusa, el calor de una hoguera: así se vuela en un dragón.</span></div></div>
      <div class="mem-rule">${ico("heart")}<div><b>Úsala a tu favor</b><br><span class="muted small">Imagina el camino y no solo la meta, y no ensayes catástrofes. Si te vienen imágenes que te angustian y no paran, habla con un profesional.</span></div></div>
    </div>
  `;
  state.imgOpen = null;

  document.getElementById("img-voice").onclick = async () => {
    d.voice = !d.voice;
    sfx("click");
    await persistProgress();
    renderImageryView(ws);
  };
  document.getElementById("img-open-pillar").onclick = () => {
    const first = imgPillar()?.modules[0];
    if (first) go("module", { activeModuleId: first.id, expandedPillar: "imagery" });
  };
  document.getElementById("rot-open").onclick = () => { sfx("click"); rotStart(ws); };
  ws.querySelectorAll("[data-img]").forEach(el => {
    el.onclick = () => { sfx("click"); imgPlay(ws, el.dataset.img); };
  });
  ws.querySelectorAll("[data-lv]").forEach(el => {
    el.onclick = () => { sfx("click"); state.imgLevel = Number(el.dataset.lv); renderImageryView(ws); };
  });
  ws.querySelectorAll("[data-mod]").forEach(el => {
    el.onclick = () => go("module", { activeModuleId: el.dataset.mod, expandedPillar: "imagery" });
  });
  ws.querySelectorAll("[data-timer]").forEach(el => {
    el.onclick = () => senTimer(el, Number(el.dataset.timer));
  });
  ws.querySelectorAll("[data-done]").forEach(el => {
    el.onclick = () => imgAskNote(ws, el.dataset.done, el);
  });
}

function imgAskNote(ws, exId, btn) {
  const box = document.getElementById(`note-${exId}`);
  if (!box) return;
  if (box.innerHTML) {
    box.innerHTML = "";
    return;
  }
  box.innerHTML = `
    <textarea class="search-input" rows="2" maxlength="200" placeholder="¿Qué notaste? (opcional; por ejemplo: vista 4, olfato 2, el olor llegó al final)"></textarea>
    <button class="btn-primary btn-sm">${ico("save")} Guardar</button>`;
  box.querySelector("textarea").focus();
  box.querySelector("button").onclick = async () => {
    const note = box.querySelector("textarea").value.trim();
    const d = imgData();
    const rec = d.field[exId] || { done: 0, notes: [] };
    rec.done += 1;
    rec.last = today();
    if (note) rec.notes = [...(rec.notes || []), note].slice(-5);
    d.field[exId] = rec;
    track("imagery");
    reward(true, btn, { base: 25 });
    await persistProgress();
    toast("Ejercicio hecho", "Imaginación · +XP", "quest", "pillar_imagery");
    state.imgOpen = exId.replace(/_\d+$/, "");
    renderImageryView(ws);
  };
}

/* ---------- Reproductor de una sesión guiada ---------- */

function imgPlay(ws, id) {
  memClear();
  imgHush();
  const s = IMG_SESSIONS.find(x => x.id === id);
  if (!s) { renderImageryView(ws); return; }
  const d = imgData();
  let i = 0;
  let left = s.steps[0][1];
  let paused = false;
  let finished = false;

  ws.innerHTML = `
    <div class="mem-game-head" style="--pc:${IMG_COLOR}">
      <button class="btn-secondary btn-sm" id="img-back">← Imaginación</button>
      <div class="mem-game-title">
        <span class="mem-game-ico">${ico(imgSesIcon(s))}</span>
        <div>
          <div class="crumb">Sesión guiada · ${IMG_TIERS[s.tier]} · ${imgMins(s)} min</div>
          <h2>${esc(s.name)}</h2>
        </div>
      </div>
      <details class="mem-tip" ${d.sessions.length < 2 ? "open" : ""}><summary>${ico("bulb")} Cómo hacerla</summary><p>${d.voice ? "Pulsa empezar, cierra los ojos y escucha: la voz lee cada paso y suena un aviso al cambiar. Puedes pausar cuando quieras." : "Lee cada paso, cierra los ojos y vívelo hasta que suene el aviso del siguiente. Si prefieres no leer, activa la voz guía."} No fuerces la imagen: si se va, vuelve con calma.</p></details>
    </div>
    <div class="card img-player" id="img-player" style="--pc:${IMG_COLOR}">
      <div class="crumb" id="img-count"></div>
      <p class="img-step" id="img-text"></p>
      <span class="mem-lvbar img-bar"><i id="img-bar"></i></span>
      <div class="img-time" id="img-time"></div>
      <div class="row-actions img-ctrl">
        <button class="btn-secondary btn-sm" id="img-prev">‹ Anterior</button>
        <button class="btn-primary" id="img-pause">Empezar</button>
        <button class="btn-secondary btn-sm" id="img-next">Siguiente ›</button>
        <button class="btn-secondary btn-sm" id="img-vo">${ico("sound")} Voz: ${d.voice ? "sí" : "no"}</button>
      </div>
    </div>
    <div id="img-rate"></div>
  `;
  const player = document.getElementById("img-player");
  const total = s.steps.reduce((a, st) => a + st[1], 0);
  const elapsed = () => s.steps.slice(0, i).reduce((a, st) => a + st[1], 0) + (s.steps[i][1] - left);
  const paint = () => {
    document.getElementById("img-count").textContent = `Paso ${i + 1} de ${s.steps.length}`;
    document.getElementById("img-bar").style.width = `${Math.min(100, (elapsed() / total) * 100)}%`;
    document.getElementById("img-time").textContent = paused ? "En pausa" : `${left} s`;
    document.getElementById("img-pause").textContent = paused ? (i === 0 && left === s.steps[0][1] ? "Empezar" : "Seguir") : "Pausa";
  };
  const show = (chime) => {
    document.getElementById("img-text").textContent = s.steps[i][0];
    left = s.steps[i][1];
    if (chime && typeof senTone === "function") senTone(660, 0, 0.18, 0.08);
    if (d.voice && !paused) imgSpeak(s.steps[i][0]);
    paint();
  };
  const finish = () => {
    finished = true;
    imgHush();
    if (typeof senTone === "function") { senTone(880, 0, 0.25, 0.12); senTone(1320, 0.3, 0.35, 0.12); }
    player.classList.add("done");
    document.getElementById("img-text").textContent = "Sesión terminada. Puntúa cada sentido mientras la impresión está fresca.";
    document.getElementById("img-time").textContent = "";
    player.querySelector(".img-ctrl").style.display = "none";
    document.getElementById("img-bar").style.width = "100%";
    imgRate(ws, s);
  };
  const step = (dir) => {
    if (finished) return;
    const n = i + dir;
    if (n >= s.steps.length) { finish(); return; }
    i = Math.max(0, n);
    show(true);
  };
  const tick = () => {
    if (!document.body.contains(player)) { imgHush(); return; }
    if (finished) return;
    if (!paused) {
      left -= 1;
      if (left <= 0) step(1);
      else paint();
    }
    memLater(tick, 1000);
  };

  paused = true;
  show(false);
  document.getElementById("img-pause").onclick = () => {
    sfx("click");
    const starting = paused;
    paused = !paused;
    if (paused) imgHush();
    else if (starting && d.voice) imgSpeak(s.steps[i][0]);
    paint();
  };
  document.getElementById("img-prev").onclick = () => step(-1);
  document.getElementById("img-next").onclick = () => step(1);
  document.getElementById("img-vo").onclick = async e => {
    d.voice = !d.voice;
    e.currentTarget.innerHTML = `${ico("sound")} Voz: ${d.voice ? "sí" : "no"}`;
    if (!d.voice) imgHush();
    else if (!paused) imgSpeak(s.steps[i][0]);
    await persistProgress();
  };
  document.getElementById("img-back").onclick = () => { imgHush(); memClear(); go("imagery"); };
  memLater(tick, 1000);
}

function imgRate(ws, s) {
  const box = document.getElementById("img-rate");
  const r = {};
  box.innerHTML = `
    <div class="card img-rate" style="--pc:${IMG_COLOR}">
      <h3>${ico("chart")} ¿Cómo de claro fue cada sentido?</h3>
      <p class="muted small">1 = nada, solo sé lo que es · 2 = vago · 3 = claro pero apagado · 4 = claro y con detalles · 5 = casi como de verdad. Sé honesto: sirve para ver tu progreso.</p>
      ${s.senses.map(id => {
        const sn = IMG_SENSES.find(x => x.id === id);
        return `
          <div class="img-rate-row">
            <span class="img-trend-name">${ico(sn.icon)} ${esc(sn.name)}</span>
            <span class="img-rate-btns">${[1, 2, 3, 4, 5].map(v => `<button class="option-btn img-rate-btn" data-s="${id}" data-v="${v}">${v}</button>`).join("")}</span>
          </div>`;
      }).join("")}
      <textarea class="search-input" id="img-note" rows="2" maxlength="200" placeholder="Nota opcional: ¿qué fue lo más vivo? ¿qué se te escapó?"></textarea>
      <div class="row-actions">
        <button class="btn-primary" id="img-save">${ico("save")} Guardar sesión</button>
        <button class="btn-secondary" id="img-skip">Salir sin guardar</button>
      </div>
    </div>`;
  box.querySelectorAll(".img-rate-btn").forEach(b => {
    b.onclick = () => {
      sfx("click");
      r[b.dataset.s] = Number(b.dataset.v);
      box.querySelectorAll(`.img-rate-btn[data-s="${b.dataset.s}"]`).forEach(x => x.classList.toggle("correct", x === b));
    };
  });
  document.getElementById("img-skip").onclick = () => go("imagery");
  document.getElementById("img-save").onclick = async e => {
    const d = imgData();
    const note = document.getElementById("img-note").value.trim();
    d.sessions.push({ id: s.id, date: today(), r: { ...r }, ...(note ? { note } : {}) });
    d.sessions = d.sessions.slice(-300);
    track("imagery");
    reward(true, e.currentTarget, { base: 30 });
    await persistProgress();
    toast("Sesión guardada", `${s.name} · +XP`, "quest", imgSesIcon(s));
    const vals = Object.values(r);
    const avg = vals.length ? vals.reduce((a, v) => a + v, 0) / vals.length : 0;
    box.innerHTML = `
      <div class="card mem-result win" style="--pc:${IMG_COLOR}">
        <div class="ring" style="--p:${Math.round(avg * 20)}"><span class="ring-num">${vals.length ? imgFmt(avg) : "—"}</span></div>
        <div>
          <h3>${ico("trophy")} ¡Sesión hecha!</h3>
          <p class="muted small">${vals.length ? `Viveza media de hoy: ${imgFmt(avg)} sobre 5.` : "Sesión guardada sin puntuaciones."} Repite la misma sesión dentro de unos días y compara.</p>
          <div class="row-actions">
            <button class="btn-primary" id="img-again">${ico("repeat")} Repetir</button>
            <button class="btn-secondary" id="img-home">Volver al gimnasio</button>
            <button class="btn-secondary" id="img-mod">${ico("scroll")} Ver la técnica</button>
          </div>
        </div>
      </div>`;
    document.getElementById("img-again").onclick = () => imgPlay(ws, s.id);
    document.getElementById("img-home").onclick = () => go("imagery");
    document.getElementById("img-mod").onclick = () => go("module", { activeModuleId: s.mod, expandedPillar: "imagery" });
  };
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
