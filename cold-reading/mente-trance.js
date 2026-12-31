/* ---------- Autohipnosis para ti ----------
   Herramientas de autohipnosis para tu propio día, tomadas del cerebro de hipnosis (Igor Ledochowski: los regalos hipnóticos,
   el Museo de los recuerdos y el entrenamiento clínico CHPH). Resumido con palabras propias y sin creencias de energía.
   Añade un grupo de técnicas («trance») con ocho técnicas, un grupo de gimnasio y un desafío de siete días.
   Se carga después de mente-coraje.js. */

MT_GROUPS.push({ id: "trance", n: "Autohipnosis para ti", icon: "rp_self_hypnosis", zone: "voz", d: "Dormir mejor, callar al crítico, revivir un buen momento y entrenar una habilidad por dentro." });

// Todas empiezan igual: ojos flojos, cuerpo flojo y una sonrisa por dentro (el «ritual de entrada» de los regalos).
const MT_ENTRA = ["Entra", "Cierra los ojos y aflójalos hasta que no quieran abrirse; prueba y deja de probar. Pasa esa flojera al cuerpo. Pon una sonrisa por dentro."];

MT.push(
  { id: "revivir", g: "trance", p: "cuerpo", n: "Revivificación: volver a sentir un buen momento", icon: "im_memory_rebuild", ev: "N2", mins: 5, mod: ["im_memory_rebuild", "rp_anchors"],
    w: "Traer un buen momento de tu vida con tanto detalle que lo vuelves a sentir ahora, cuando lo necesitas.",
    why: "Ledochowski la enseña como un protocolo de cuatro pasos: un momento concreto, detalles de los sentidos, el eco de tus propias palabras y el paso del pasado al presente. El pasado deja distancia; el presente la cierra. Hay estudios que muestran que recordar con detalle un buen momento baja la respuesta de estrés (Speer y Delgado, 2017).",
    when: "Antes de algo que te pone en tensión, en un mal rato o para empezar el día con otro ánimo.",
    st: [["Elige un momento concreto", "Uno solo, con fecha y lugar: «el día que me gradué», no «mis vacaciones»."], ["Busca los detalles de los sentidos", "¿Quién estaba? ¿Qué colores, qué sonidos, qué temperatura? Pregúntate en opciones: ¿adentro o afuera?, ¿de día o de noche?"], ["Hazte eco", "Repite por dentro tus propias palabras exactas, sin cambiarlas: «el sol en la cara, el sol en la cara»."], ["Pásalo al presente", "De «estaba en la playa» a «estoy en la playa, siento la arena». Poco a poco, sin forzar."], ["Vuelve cuando quieras", "Quédate un minuto en silencio. Luego abre los ojos y trae esa sensación contigo."]],
    say: "Estoy ahí. Lo veo, lo oigo y lo siento ahora.",
    ex: "Antes de la entrevista se encierra en el baño dos minutos. Vuelve al día en que su equipo ganó la final: el grito, el olor del pasto, la camiseta mojada. «Estoy en la cancha.» Sale con los hombros sueltos.",
    no: "Solo con recuerdos buenos. No te inventes detalles: si no te acuerdas de algo, déjalo así. Si sale un recuerdo doloroso o un trauma, abre los ojos y vuelve al presente; eso se trabaja con un profesional.",
    src: ["Cerebro hipnosis · wiki/terapia-clinica/tecnica-de-revivificacion", "Cerebro hipnosis · wiki/fundamentos/tipos-de-memoria-hipnotica", "Speer y Delgado (2017), Nature Human Behaviour: recordar buenos momentos amortigua el estrés"] },
  { id: "fraccionar", g: "trance", p: "cuerpo", n: "Fraccionamiento: entrar y salir para bajar más", icon: "ladder", ev: "N3", mins: 6, mod: ["rp_self_hypnosis"],
    w: "Entrar en trance, salir un momento y volver a entrar varias veces. Cada vuelta baja un poco más.",
    why: "Los hipnotistas notaron que una persona entra más rápido y más hondo la segunda vez. Acortaron el tiempo entre una y otra hasta hacerlo en la misma sesión. La fuente lo enseña para hipnotizar a otra persona; aquí va adaptado para ti, con una señal que te das a ti.",
    when: "Cuando tu autohipnosis se queda en la superficie y quieres bajar más antes de usar otra técnica.",
    st: [MT_ENTRA, ["Decide tu señal de vuelta", "Por ejemplo: «cuando junte el pulgar con el índice, vuelvo más hondo que ahora»."], ["Sal un momento", "Cuenta 1, 2, 3 y abre los ojos, como si ya terminaras."], ["Usa la señal", "Junta los dedos, cierra los ojos y deja que el cuerpo baje otra vez."], ["Repite tres o cuatro veces", "Cuando te cueste mucho abrir los ojos, ya está: quédate ahí y haz lo que ibas a hacer."], ["Sal del todo", "Cuenta 1, 2, 3, estírate y di: «aquí, presente, bien»."]],
    say: "Cada vez que vuelvo, bajo más.",
    ex: "Su autohipnosis para estudiar duraba poco. Probó entrar y salir tres veces con la señal de los dedos. La tercera vez le costó abrir los ojos. Ahí repasó el examen por dentro.",
    no: "Nunca manejando ni en algo que pida tu atención. Al terminar, sal del todo antes de levantarte o manejar. Si tienes epilepsia, psicosis o un trastorno disociativo, habla antes con tu médico.",
    src: ["Cerebro hipnosis · wiki/induccion/fraccionamiento", "Cerebro hipnosis · wiki/lenguaje-hipnotico/double-dip"] },
  { id: "camarasueno", g: "trance", p: "cuerpo", n: "La cámara del sueño", icon: "im_hypnagogia", ev: "N3", mins: 5, mod: ["lv_sleep", "rp_self_hypnosis"],
    w: "Ensayar de día cómo te duermes fácil, mirándote desde afuera, y usarlo de noche desde adentro.",
    why: "Es el regalo 6 de Ledochowski. De día miras a tu versión que se duerme sin meterte en ella, porque meterte puede darte sueño en el peor momento. De noche, en la cama, te metes dentro de esa versión y el cuerpo la sigue. Ya lo practicaste, así que la escena sale sola.",
    when: "Si te cuesta dormirte o te despiertas de madrugada y no vuelves a dormir.",
    st: [MT_ENTRA, ["De día: mírate desde afuera", "Ve a tu versión sonriente prepararse, acostarse y dormirse fácil. Nota su respiración lenta y su cara tranquila."], ["Si te despiertas de noche", "Mírala despertarse, sonreír y volver a dormirse. Repite la escena hasta que amanece."], ["Sal y deja la semilla", "Abre los ojos. No te metas en la escena de día."], ["De noche, en la cama", "Ahora sí: métete dentro de esa versión y deja que el cuerpo se derrita, sin esfuerzo."]],
    say: "Ya sé cómo se ve dormirme fácil. Esta noche me meto en esa escena.",
    ex: "Se despertaba a las tres y daba vueltas. Por la tarde se vio a sí misma despertarse, sonreír y dormirse otra vez. A las tres de la mañana se metió en esa escena y no vio el reloj de nuevo.",
    no: "De día, solo desde afuera. No reemplaza al médico: si el insomnio dura más de tres meses, roncas fuerte o te falta el aire mientras duermes, consulta. Úsala con «La rampa del sueño».",
    src: ["Cerebro hipnosis · wiki/guiones/regalo-6-chamber-of-sleep", "Cerebro hipnosis · wiki/guiones/habitaciones-de-la-mente-y-la-habitacion-del-sueno"] },
  { id: "lugarsilencioso", g: "trance", p: "cabeza", n: "El lugar silencioso: que el crítico se justifique", icon: "mute", ev: "N3", mins: 5, mod: ["rp_criticism", "rp_defusion"],
    w: "Llamar a tu crítico interno y pedirle pruebas hasta que se queda sin argumentos y se calla.",
    why: "Es el regalo 9 de Ledochowski. No discutes lo que dice el crítico: dudas de que tenga razón y le pides que lo demuestre. Puede aguantar una o dos rondas, pero no tiene argumentos nuevos y termina repitiendo lo mismo, como un loro. Ahí se apaga. La energía que gastabas en él te queda libre.",
    when: "Cuando la voz de «no vas a poder» o «eso va a salir mal» te frena.",
    st: [MT_ENTRA, ["Llama al crítico", "Ponte en una situación donde suele aparecer y deja que diga su frase."], ["Pídele pruebas", "Con duda de verdad: «no te creo; demuéstralo»."], ["Si repite, díselo", "Con humor: «si no puedes justificarlo, ¿por qué te voy a hacer caso?». Y sigue pidiendo pruebas."], ["Deja que se apague", "Se acelera y se calla, o se va apagando. Las dos cosas valen."], ["Disfruta el silencio", "Quédate un rato en esa calma y tráela al abrir los ojos."]],
    say: "No te creo. Demuéstralo.",
    ex: "La voz le decía «vas a hacer el ridículo en la presentación». Le pidió pruebas. «Porque sí.» «¿Y eso por qué?» «Porque sí.» Se rió de lo repetida que sonaba y la voz se calló.",
    no: "Es para la voz que critica sin razones. Si oyes voces que no sientes tuyas, o una voz te dice que te hagas daño, esto no es para ti: busca ayuda ya (Colombia 123; España 024 o 112).",
    src: ["Cerebro hipnosis · wiki/guiones/regalo-9-silent-place", "Cerebro hipnosis · wiki/fuentes/hypnotic-gifts-revealed"] },
  { id: "twister", g: "trance", p: "cuerpo", n: "El Twister: ensayo exagerado", icon: "im_mental_rehearsal", ev: "N3", mins: 4, mod: ["im_mental_rehearsal", "im_motor"],
    w: "Practicar una habilidad por dentro, desde tu propio cuerpo y exagerada, y medir antes y después.",
    why: "Es el regalo 2 de Ledochowski. Su principio: en el ensayo mental, exagerar funciona mejor que ser realista, como hacen los deportistas. Que practicar por dentro mejora una habilidad sí tiene estudios (Driskell y colegas, 1994). Lo de exagerar viene de la práctica, no de estudios propios.",
    when: "Para soltar un movimiento, cantar, hablar en público o cualquier habilidad que puedas medir.",
    st: [["Mide antes", "Algo que se vea: gira la cabeza a un lado y nota hasta qué hora del reloj miras."], MT_ENTRA, ["Hazlo desde adentro y exagerado", "Desde tu cuerpo, no como espectador: un cuello de goma que gira como un búho. Repite hasta que se sienta bien."], ["Abre los ojos y mide otra vez", "Haz el movimiento real, suave, y compara."], ["Pásalo a otra habilidad", "Hazla simple y exagérala: para cantar, imagina unos pulmones enormes y una voz que llena el estadio."]],
    say: "Por dentro lo hago enorme. Afuera me sale mejor.",
    ex: "Antes de su exposición se imaginó con una voz que llenaba un estadio y una calma de roca. Al hablar, la voz le salió más firme que en el ensayo.",
    no: "Al medir, nada de forzar: movimiento suave y sin dolor. Si tienes una lesión de cuello o espalda, usa otra habilidad.",
    src: ["Cerebro hipnosis · wiki/guiones/regalo-2-the-twister", "Driskell, Copper y Moran (1994), Journal of Applied Psychology: la práctica mental mejora el desempeño"] },
  { id: "sonrisaorganos", g: "trance", p: "cuerpo", n: "Dr. Tao: sonreírle a tu cuerpo", icon: "heart", ev: "N3", mins: 6, mod: ["sx_smile", "rp_self_hypnosis"],
    w: "Llevar la sonrisa por dentro a cada parte de tu cuerpo, con una mano encima, para pasar de alerta a descanso.",
    why: "Es el regalo 5 de Ledochowski. Él le puso ese nombre porque partió de una meditación antigua; aquí va solo como un ejercicio de atención y relajación, sin creencias de energía. Poner atención amable en el cuerpo, despacio, ayuda a pasar del modo alerta (simpático) al modo descanso (parasimpático).",
    when: "En una pausa del día o cuando el cuerpo se siente tenso.",
    st: [MT_ENTRA, ["Corazón", "Mano en el pecho. Imagina una sonrisa ahí hasta notar algo: calor, que algo se afloja."], ["Pulmones y estómago", "Pasa la mano y la sonrisa. Sin prisa."], ["Barriga, hígado y riñones", "La barriga; el lado derecho bajo las costillas; la mitad de la espalda."], ["Cabeza", "Las manos a los lados de la cabeza. Una sonrisa para ella."], ["Cierra", "Baja las manos, nota el bienestar en todo el cuerpo y vuelve a tu ritmo."]],
    say: "Le sonrío a mi cuerpo, parte por parte.",
    ex: "A mitad de la tarde tenía la espalda dura. Se sentó en el carro cinco minutos y le sonrió a cada parte, con la mano encima. Volvió a la oficina más suelto.",
    no: "Es un tónico para sentirte bien, no un tratamiento. Si tienes un dolor o una enfermedad, ve al médico. La fuente dice que el intestino hace casi toda la serotonina del cuerpo; es cierto, pero esa serotonina no llega al cerebro: no es por eso que te sientes mejor.",
    src: ["Cerebro hipnosis · wiki/guiones/regalo-5-dr-tao", "Cerebro hipnosis · wiki/guiones/regalo-1-inner-smile", "Cerebro hipnosis · wiki/terapia-clinica/manejo-del-dolor-y-referencia-medica"] },
  { id: "museo", g: "trance", p: "raiz", n: "El museo de los recuerdos", icon: "trophy", ev: "N3", mins: 7, mod: ["im_memory_rebuild", "rp_sanctuary"],
    w: "Guardar tus buenos recuerdos en un museo por dentro para que tu cabeza espere más éxitos y te atrevas más.",
    why: "La memoria sirve para predecir: recuerdos de éxito te hacen esperar éxito y arriesgarte; recuerdos de fracaso te hacen evitar. Ledochowski propone escoger qué recuerdos tener a mano: una fuente en un patio y cuatro salas (salud, plata, relaciones y descanso). Cada visita sacas un recuerdo y dejas un objeto que lo representa.",
    when: "Una vez por semana, con calma: por ejemplo, cinco minutos más en la cama un domingo.",
    st: [MT_ENTRA, ["Siéntate frente a la fuente", "Un banco y una pila de piedritas lisas."], ["Tira una piedra", "Si quieres, con una intención: «un recuerdo de salud». Mira qué recuerdo sale con las ondas."], ["Saca un objeto", "Mete la mano en el agua y saca algo que represente ese recuerdo."], ["Déjalo en su sala", "Ponlo en un lugar especial. La primera vez basta con dejarlo junto a la fuente."], ["La próxima visita, repasa primero", "Antes de agregar uno nuevo, camina dos minutos por lo que ya guardaste."]],
    say: "Este recuerdo se queda en mi museo.",
    ex: "Tiró la piedra pensando en plata. Salió el día que cobró su primer sueldo y le invitó un almuerzo a su mamá. Sacó del agua una servilleta de aquel restaurante y la puso en la sala de la plata.",
    no: "Una piedra por visita: llenarlo de golpe le quita valor. Si sale un recuerdo doloroso, déjalo ir y tira otra piedra. Para cambiar cómo se siente un recuerdo molesto usa «Submodalidades»; los traumas, con un profesional.",
    src: ["Cerebro hipnosis · wiki/guiones/museo-de-los-recuerdos", "Cerebro hipnosis · wiki/guiones/habitaciones-de-la-mente-y-la-habitacion-del-sueno"] },
  { id: "romana", g: "trance", p: "cabeza", n: "Terapia romana: una batalla a la vez", icon: "swords", ev: "N3", mins: 5, mod: ["rp_submodalities", "rp_worry_box"],
    w: "Partir un problema grande en momentos concretos y trabajar uno a la vez, hasta que la cabeza aprende el patrón.",
    why: "Ledochowski la nombró por los romanos: no tenían el ejército más grande, ganaban una batalla pequeña a la vez. Un problema se arma con años de momentos parecidos; querer arreglarlo todo de una vez es imposible y deja desesperanza. Arreglas un momento, luego otro, y la mente generaliza sola. Basta con avanzar un diez por ciento cada vuelta.",
    when: "Cuando dices «siempre me pasa» o «toda mi vida he sido así».",
    st: [["Escribe el problema grande", "Tal como lo dices: «siempre me quedo callado en las reuniones»."], ["Baja a un momento concreto", "¿Cuándo y dónde, exactamente? «El martes, en la reunión de las nueve.»"], ["Trabaja solo ese momento", "Con otra técnica: revive un buen momento, haz callar al crítico o cambia la imagen."], ["Mide un diez por ciento", "¿Se siente un poco distinto? Con eso basta por hoy."], ["Mañana, otra batalla", "Otro momento concreto. Anota cuántas llevas."]],
    say: "Hoy solo esta batalla.",
    ex: "Sentía que no servía para la plata. En vez de eso, trabajó un momento: el día que no se atrevió a cobrar un trabajo. La semana siguiente, otro. A la cuarta, cobrar ya no le daba tanto miedo.",
    no: "Si el problema viene de un trauma, de violencia o de una adicción, no lo trabajes a solas: busca un profesional.",
    src: ["Cerebro hipnosis · wiki/terapia-clinica/terapia-romana"] }
);
Object.assign(MT_EJ, {
  revivir: "Cuando su hija llora de noche y se le acaba la paciencia, vuelve treinta segundos al día en que la cargó por primera vez: el olor, el peso, la luz de la ventana. «La estoy cargando.» Entra al cuarto más suave.",
  fraccionar: "Antes de dormir hace tres vueltas: entra, cuenta y abre los ojos, junta los dedos y baja. En la tercera ya no quiere abrirlos.",
  camarasueno: "En el almuerzo se ve, desde afuera, acostarse y dormirse en un minuto. A las once, en la cama, se mete en esa escena.",
  lugarsilencioso: "La voz decía «nadie va a comprar». «Demuéstralo.» «Nadie compra.» «Eso ya lo dijiste.» A la tercera vuelta, silencio.",
  twister: "No le salía el saque de tenis. Lo ensayó por dentro con un brazo de goma que llegaba al cielo. En la cancha el brazo se soltó.",
  sonrisaorganos: "En la fila del banco, con los ojos abiertos, le sonríe por dentro al estómago, que tenía apretado. Se le afloja.",
  museo: "Un domingo tiró una piedra por las relaciones. Salió la tarde en que su abuelo le enseñó a montar en bicicleta. Guardó un timbre de bicicleta en esa sala.",
  romana: "«Siempre me pongo nervioso al llamar.» Escogió una llamada: la del lunes al banco. La ensayó por dentro, la hizo, y anotó: batalla uno."
});

MX_RETOS.push(
  { id: "trance7", lv: 2, n: "Siete días de autohipnosis", icon: "rp_self_hypnosis", d: "Una herramienta nueva cada día, de cinco minutos.", st: [
    "Practica el ritual de entrada tres veces: ojos flojos, cuerpo flojo y una sonrisa por dentro.",
    "Revivificación: vuelve a un buen momento con los cuatro pasos y quédate un minuto ahí.",
    "Cámara del sueño: de día, mírate dormir desde afuera. De noche, en la cama, métete en la escena.",
    "Lugar silencioso: llama a tu crítico y pídele pruebas hasta que se calle.",
    "Twister: mide algo, ensáyalo por dentro exagerado y vuelve a medir.",
    "Fraccionamiento: entra y sal tres veces con tu señal antes de una de las técnicas anteriores.",
    "Museo: tira tu primera piedra y guarda un recuerdo junto a la fuente. Escoge la herramienta que te quedas."
  ], win: "¿Cuál te sirvió más y en qué momento del día la vas a usar?", lim: "Nunca manejando ni en algo que pida tu atención. Si sale un recuerdo doloroso, abre los ojos y para." }
);

MX_GYM.push({ id: "trance", n: "Autohipnosis para ti", icon: "rp_self_hypnosis", L: [
  ["Ritual de entrada", 1, "Ojos flojos hasta que no quieran abrirse, cuerpo flojo y una sonrisa por dentro. Un minuto."],
  ["Revivir un buen momento", 2, "Un momento concreto, tres detalles de los sentidos, tus palabras en eco y al presente."],
  ["Dormir por dentro", 1, "Mírate desde afuera acostarte y dormirte fácil. Solo de día y solo mirando."],
  ["Que se justifique", 2, "Trae la frase de tu crítico y respóndele: «no te creo; demuéstralo». Hasta que se calle."],
  ["Ensayo exagerado", 2, "Mide algo, ensáyalo por dentro exagerado y mide otra vez."],
  ["Entrar y salir", 3, "Tres vueltas con tu señal de los dedos. Sal del todo al terminar."],
  ["Una batalla", 2, "Baja un «siempre me pasa» a un momento concreto y trabaja solo ese."]
] });

/* ---------- Dormir: la ventana de sueño ----------
   Restricción del sueño de la terapia cognitivo-conductual para el insomnio (TCC-I). Va en «Calmar el cuerpo», junto a las de dormir. */
MT.push(
  { id: "ventanasueno", g: "cuerpo", n: "La ventana de sueño", icon: "stopwatch", ev: "N1", mins: 5, mod: ["lv_sleep", "sx_sleep"],
    w: "Pasar en la cama solo el tiempo que de verdad duermes, para que el sueño se vuelva más profundo y seguido.",
    why: "Es una parte de la terapia cognitivo-conductual para el insomnio (TCC-I), el tratamiento que las guías médicas recomiendan primero para el insomnio que dura meses (Academia Americana de Medicina del Sueño, Edinger y colegas, 2021). Arthur Spielman la propuso en 1987: si pasas nueve horas en la cama y duermes seis, la cama se vuelve un lugar para dar vueltas. Al recortar el tiempo en cama a lo que de verdad duermes, junta presión de sueño, te duermes antes y te despiertas menos. Luego la ventana se va ampliando. Una revisión de estudios encontró mejoras claras con esta técnica (Miller y colegas, 2014).",
    when: "Si llevas semanas durmiendo mal: tardas mucho en dormirte o te despiertas y das vueltas. Mejor con la guía de un médico o psicólogo del sueño.",
    st: [["Lleva un diario una o dos semanas", "Cada mañana anota a qué hora te acostaste, cuánto crees que dormiste y a qué hora te levantaste."], ["Saca tu promedio", "¿Cuántas horas duermes de verdad, en promedio? Esa es tu ventana. Nunca menos de cinco horas."], ["Fija la hora de levantarte", "La misma todos los días, también el fin de semana. Tu hora de acostarte es esa hora menos tu ventana."], ["A la cama solo con sueño", "Si no te duermes en unos veinte minutos, levántate a otro cuarto con luz suave y vuelve cuando te dé sueño."], ["Ajusta cada semana", "Divide las horas dormidas entre las horas en la cama. Si pasa de 85 de cada 100, suma quince minutos a la ventana. Si baja de 80, resta quince, sin bajar de cinco horas."]],
    say: "La cama es para dormir. Me levanto a la misma hora.",
    ex: "Pasaba nueve horas en la cama y dormía cinco y media. Puso su ventana de 12:30 a 6:00. La primera semana tuvo más sueño de día; a la tercera se dormía en minutos y empezó a acostarse a las 12:15.",
    no: "No la hagas sin hablar antes con un médico si tienes trastorno bipolar, epilepsia, apnea del sueño o ronquidos fuertes con pausas, mucho sueño durante el día, si estás en embarazo, o si manejas o trabajas con máquinas o en alturas. Las primeras semanas da más sueño de día: no manejes con sueño. Si el insomnio viene con tristeza fuerte o ideas de hacerte daño, busca ayuda ya (Colombia 123, España 024).",
    src: ["Spielman, Saskin y Thorpy (1987), Sleep: tratamiento del insomnio restringiendo el tiempo en cama", "Edinger y colegas (2021), Journal of Clinical Sleep Medicine: guía de la Academia Americana de Medicina del Sueño", "Miller y colegas (2014), Sleep Medicine Reviews: revisión de la restricción del sueño"] }
);
Object.assign(MT_EJ, {
  ventanasueno: "Daba vueltas hasta las tres. Con el diario vio que dormía seis horas; fijó la ventana de 12:00 a 6:00 y se levantaba a las seis aunque fuera domingo. Al mes se dormía rápido y la fue ampliando de a quince minutos."
});
