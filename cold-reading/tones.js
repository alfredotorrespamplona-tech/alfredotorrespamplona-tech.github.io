/* Tonalidades y caras (Pilar XVIII · Voz persuasiva).
   Catálogo de tonos de voz: qué emoción tienden a despertar en el otro, cómo suenan,
   qué gestos faciales los acompañan (con avatares dibujados aquí mismo en SVG),
   cuándo usarlos y cómo entrenarlos con el micrófono, la cámara (espejo) y juegos.
   Todo se calcula en el dispositivo: ni el audio ni la imagen de la cámara salen de él. */

/* ---------- Avatares ---------- */
let VZF_N = 0;
const VZ_AVATARS = {
  a: { name: "Leo", skin: "#f2c6a0", skin2: "#d99b74", hair: "#2b1d16", shirt: "#ff7a59", style: "short" },
  b: { name: "Ana", skin: "#c68863", skin2: "#9c6345", hair: "#3d2216", shirt: "#7c5cff", style: "long" }
};

/* Parámetros de una expresión (todos opcionales):
   bi cejas: interior arriba (+) o abajo (−) · bo exterior · bk fruncir (juntar y bajar) · ba levantar solo la ceja derecha
   eo apertura de ojos · sq mejillas arriba y patas de gallo (sonrisa de verdad) · lid párpado caído
   gx, gy dirección de la mirada · ml, mr comisuras izquierda y derecha (+ arriba) · mo boca abierta · mw anchura
   lp labios apretados · teeth dientes · tilt inclinación de la cabeza · lean acercarse · fy cara arriba (barbilla alta) */
const VZ_FACE_BASE = { bi: 0, bo: 0, bk: 0, ba: 0, eo: 1, sq: 0, lid: 0, gx: 0, gy: 0, ml: 0, mr: 0, mo: 0, mw: 1, lp: 0, teeth: false, tilt: 0, lean: 1, fy: 0, blush: 0.15 };

const VZ_FACES = {
  neutral: {},
  calida: { bi: 0.25, bo: 0.1, sq: 0.5, ml: 0.55, mr: 0.55, mw: 1.05, tilt: -6, blush: 0.35, eo: 0.95 },
  calma: { lid: 0.35, ml: 0.25, mr: 0.25, mw: 0.95, sq: 0.2, bi: 0.05, tilt: -2, eo: 0.9 },
  ludica: { bi: 0.45, bo: 0.5, sq: 0.85, ml: 1, mr: 1, mo: 0.35, teeth: true, mw: 1.15, blush: 0.45, tilt: 4 },
  curiosa: { ba: 0.9, bi: 0.2, eo: 1.1, ml: 0.3, mr: 0.15, tilt: -10, gx: 0.2 },
  entusiasta: { bi: 0.8, bo: 0.8, eo: 1.2, sq: 0.55, ml: 1, mr: 1, mo: 0.6, teeth: true, mw: 1.2, blush: 0.4, lean: 1.04 },
  confidencial: { bi: 0.3, eo: 0.8, sq: 0.3, ml: 0.35, mr: 0.35, mw: 0.85, lean: 1.07, tilt: -8, gx: -0.3 },
  firme: { bk: 0.15, eo: 1, lp: 0.35, mw: 0.95 },
  mando: { bk: 0.6, bi: -0.4, eo: 1.15, mo: 0.45, mw: 0.9, ml: -0.1, mr: -0.1, lean: 1.04 },
  seria: { bi: 0.25, bk: 0.2, eo: 0.95, lp: 0.4, ml: -0.15, mr: -0.15, mw: 0.95 },
  compasiva: { bi: 0.85, bk: 0.45, bo: -0.25, eo: 0.9, ml: 0.15, mr: 0.15, mw: 0.9, tilt: -10, lid: 0.15 },
  inspiradora: { bi: 0.4, bo: 0.5, eo: 1.1, sq: 0.35, ml: 0.7, mr: 0.7, mo: 0.2, teeth: true, gy: -0.5, mw: 1.1 },
  suspense: { bi: 0.7, bo: 0.4, eo: 1.25, mo: 0.25, mw: 0.7, lean: 1.06, gx: 0.2 },
  asombro: { bi: 1, bo: 1, eo: 1.35, mo: 0.8, mw: 0.55, ml: 0.1, mr: 0.1 },
  hipnotica: { lid: 0.6, eo: 0.85, ml: 0.1, mr: 0.1, mw: 0.9 },
  analitica: { bk: 0.3, eo: 0.95, lp: 0.2, ml: 0.05, mr: 0.05, gx: 0.15, tilt: 3 },
  disculpa: { bi: 0.7, bk: 0.35, eo: 0.9, ml: -0.1, mr: -0.1, gy: 0.35, lid: 0.2, tilt: -6, lp: 0.2 },
  sarcastica: { ba: 0.8, lid: 0.3, ml: -0.1, mr: 0.75, gy: -0.9, gx: 0.4 },
  condescendiente: { fy: -2, lid: 0.5, bo: 0.3, bi: 0.15, ml: 0.35, mr: 0.35, lp: 0.5, mw: 0.85, tilt: 5 },
  agresiva: { bk: 1, bi: -0.7, bo: 0.3, eo: 1.15, mo: 0.35, teeth: true, ml: -0.4, mr: -0.4, mw: 1.05, lean: 1.05, blush: 0.55 },
  queja: { bi: 0.9, bk: 0.3, bo: -0.4, ml: -0.7, mr: -0.7, mw: 0.9, gy: 0.5, lid: 0.25, tilt: 8 },
  insegura: { bi: 0.6, bk: 0.2, gx: -0.8, gy: 0.5, lp: 0.5, ml: 0.15, mr: 0.15, mw: 0.8, eo: 0.9 },
  monotona: { lid: 0.55, eo: 0.9, ml: -0.05, mr: -0.05, mw: 0.9 }
};

/* Avatares generados como imagen (hojas AH–AK, recortadas en icons/ui/face_<id>.webp y face_b_<id>.webp).
   Si hay imagen para esa expresión, se usa la imagen; si no, el dibujo SVG de reserva. */
const VZ_FACE_IMG = { a: new Set(), b: new Set() };
function vzFaceImgSet(av, ids) { ids.forEach(id => VZ_FACE_IMG[av].add(id)); }
vzFaceImgSet("a", ["neutral", "calida", "ludica", "curiosa", "confidencial", "asombro", "entusiasta", "inspiradora", "suspense", "calma", "compasiva", "disculpa",
  "hipnotica", "firme", "mando", "seria", "analitica", "sarcastica", "condescendiente", "agresiva", "queja", "insegura", "monotona"]);
vzFaceImgSet("b", [...VZ_FACE_IMG.a]);
function vzAvatarKey(opt = {}) {
  const want = opt.avatar || (typeof state !== "undefined" && state.progress?.voice?.avatar) || "a";
  return want === "b" && VZ_FACE_IMG.b.size ? "b" : "a";
}
function vzFaceSvg(spec, opt = {}) {
  if (typeof spec === "string") {
    const av = vzAvatarKey(opt);
    if (VZ_FACE_IMG[av].has(spec)) {
      const size = opt.size || 96;
      return `<img class="vz-face vz-face-img ${opt.cls || ""}" src="icons/ui/face_${av === "b" ? "b_" : ""}${spec}.webp" width="${size}" height="${size}" alt="${esc(opt.label || "Avatar")}" loading="lazy" draggable="false">`;
    }
  }
  return vzFaceSvgDraw(spec, opt);
}
function vzFaceSvgDraw(spec, opt = {}) {
  const f = { ...VZ_FACE_BASE, ...(typeof spec === "string" ? (VZ_FACES[spec] || {}) : (spec || {})) };
  const A = VZ_AVATARS[opt.avatar || (typeof state !== "undefined" && state.progress?.voice?.avatar) || "a"] || VZ_AVATARS.a;
  const id = `vzf${++VZF_N}`;
  const y = f.fy;
  const r = (n) => Math.round(n * 10) / 10;

  const brow = (s) => {
    const raise = s > 0 ? f.ba : 0;
    const eyeTop = 58 + y - 5.6 * f.eo - 1.6;
    const ix = 60 + s * (8 - f.bk * 2.5), ox = 60 + s * 24;
    const iy = Math.min(eyeTop, 45 + y - f.bi * 7 + f.bk * 4.2 - raise * 6);
    const oy = Math.min(eyeTop, 45 + y - f.bo * 6 - raise * 7);
    const cy = Math.min(iy, oy) - 2.6 - raise * 1.2;
    return `<path d="M${r(ix)} ${r(iy)} Q${r((ix + ox) / 2)} ${r(cy)} ${r(ox)} ${r(oy)}" stroke="${A.hair}" stroke-width="4.4" stroke-linecap="round" fill="none"/>`;
  };
  const eye = (s) => {
    const cx = 60 + s * 13.5, cy = 58 + y;
    const ry = 5.6 * f.eo * (1 - 0.42 * f.sq);
    if (ry < 1.6) return `<path d="M${cx - 7} ${cy} Q${cx} ${cy + 3} ${cx + 7} ${cy}" stroke="#2a1b17" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    const ix = cx + f.gx * 3, iy = cy + f.gy * Math.min(2.2, ry * 0.5);
    const k = `${id}${s > 0 ? "R" : "L"}`;
    const lidY = cy - ry + 2 * ry * f.lid * 0.8;
    const feet = f.sq > 0.45 ? `<path d="M${cx + s * 9} ${cy - 2} l${s * 3.6} -1.8 M${cx + s * 9.4} ${cy + 0.8} l${s * 3.8} 0.5 M${cx + s * 9} ${cy + 3} l${s * 3.2} 2" stroke="${A.skin2}" stroke-width="1.3" stroke-linecap="round"/>` : "";
    const lower = f.sq > 0.25 ? `<path d="M${cx - 7} ${r(cy + ry + 1.4)} Q${cx} ${r(cy + ry - 2 * f.sq)} ${cx + 7} ${r(cy + ry + 1.4)}" stroke="${A.skin2}" stroke-width="1.6" fill="none"/>` : "";
    const lidLine = f.lid > 0.05
      ? `<path d="M${cx - 7.6} ${r(lidY + 0.6)} Q${cx} ${r(lidY - 1.2)} ${cx + 7.6} ${r(lidY + 0.6)}" stroke="#2a1b17" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
      : `<path d="M${cx - 7.8} ${r(cy + 0.6)} Q${cx} ${r(cy - ry - 2.2)} ${cx + 7.8} ${r(cy + 0.6)}" stroke="#2a1b17" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    return `
      <clipPath id="${k}"><ellipse cx="${cx}" cy="${cy}" rx="7.4" ry="${r(ry)}"/></clipPath>
      <ellipse cx="${cx}" cy="${cy}" rx="7.4" ry="${r(ry)}" fill="#fff"/>
      <g clip-path="url(#${k})"><circle cx="${r(ix)}" cy="${r(iy)}" r="3.9" fill="#5a3b2a"/><circle cx="${r(ix)}" cy="${r(iy)}" r="1.9" fill="#140c09"/><circle cx="${r(ix + 1.3)}" cy="${r(iy - 1.3)}" r="0.95" fill="#fff"/>
        ${f.lid > 0.05 ? `<rect x="${cx - 8}" y="${r(cy - ry - 1)}" width="16" height="${r(lidY - (cy - ry) + 1)}" fill="${A.skin}"/>` : ""}</g>
      ${lidLine}${lower}${feet}`;
  };
  const mouth = () => {
    const my = 83 + y, half = 10 * f.mw;
    const lx = 60 - half, rx = 60 + half;
    const ly = my - f.ml * 7, ry2 = my - f.mr * 7, avg = (f.ml + f.mr) / 2;
    const lines = avg > 0.6 ? `<path d="M${r(lx - 1.5)} ${r(ly - 5)} Q${r(lx - 4.5)} ${r(ly)} ${r(lx - 1)} ${r(ly + 3)} M${r(rx + 1.5)} ${r(ry2 - 5)} Q${r(rx + 4.5)} ${r(ry2)} ${r(rx + 1)} ${r(ry2 + 3)}" stroke="${A.skin2}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` : "";
    if (f.mo < 0.08) {
      return `${lines}<path d="M${r(lx)} ${r(ly)} Q60 ${r(my + avg * 7)} ${r(rx)} ${r(ry2)}" stroke="#7a2e3a" stroke-width="${r(3 + f.lp * 1.2)}" fill="none" stroke-linecap="round"/>`;
    }
    const up = `M${r(lx)} ${r(ly)} Q60 ${r(my - 1.5 + avg * 3)} ${r(rx)} ${r(ry2)}`;
    const shape = `${up} Q60 ${r(my + 3 + f.mo * 14 + avg * 5)} ${r(lx)} ${r(ly)} Z`;
    const k = `${id}M`;
    return `${lines}
      <clipPath id="${k}"><path d="${shape}"/></clipPath>
      <path d="${shape}" fill="#5b1a28"/>
      <g clip-path="url(#${k})">
        ${f.teeth ? `<rect x="${r(lx)}" y="${r(my - 10)}" width="${r(rx - lx)}" height="${r(10 + 2.5 + f.mo * 3 + avg * 2)}" fill="#fff"/>` : ""}
        ${f.mo > 0.4 ? `<ellipse cx="60" cy="${r(my + 3 + f.mo * 12)}" rx="${r(half * 0.62)}" ry="4" fill="#d4566a"/>` : ""}
      </g>
      <path d="${shape}" fill="none" stroke="#7a2e3a" stroke-width="2" stroke-linejoin="round"/>`;
  };

  const hairBack = A.style === "long" ? `<path d="M27 60 Q24 16 60 17 Q96 16 93 60 L97 104 Q60 112 23 104 Z" fill="${A.hair}"/>` : "";
  const hairTop = A.style === "long"
    ? `<path d="M29 54 Q29 21 60 20 Q91 21 91 54 Q84 31 63 30 Q46 31 39 42 Q33 47 29 54 Z" fill="${A.hair}"/>`
    : `<path d="M29 55 Q27 21 60 19 Q93 21 91 55 Q88 35 74 31 Q61 38 45 31 Q32 36 29 55 Z" fill="${A.hair}"/>`;
  const size = opt.size || 96;
  const blush = r(Math.min(0.75, f.blush * 0.65 + f.sq * 0.22) * 100) / 100;
  return `<svg class="vz-face ${opt.cls || ""}" viewBox="8 6 104 108" width="${size}" height="${size}" role="img" aria-label="${esc(opt.label || "Avatar")}">
    ${opt.bg === false ? "" : `<circle cx="60" cy="60" r="52" fill="${opt.bg || "rgba(255,255,255,0.07)"}"/>`}
    <path d="M18 120 Q20 99 45 96 L60 105 L75 96 Q100 99 102 120 Z" fill="${A.shirt}"/>
    <rect x="51" y="88" width="18" height="15" rx="5" fill="${A.skin2}"/>
    <g transform="rotate(${f.tilt} 60 96) translate(60 70) scale(${f.lean}) translate(-60 -70)">
      ${hairBack}
      <ellipse cx="29" cy="63" rx="4.6" ry="7.5" fill="${A.skin2}"/><ellipse cx="91" cy="63" rx="4.6" ry="7.5" fill="${A.skin2}"/>
      <ellipse cx="60" cy="61" rx="31" ry="35" fill="${A.skin}"/>
      ${hairTop}
      <ellipse cx="40" cy="${r(72 + y - f.sq * 2.5)}" rx="6" ry="4.4" fill="#ff6f7f" opacity="${blush}"/>
      <ellipse cx="80" cy="${r(72 + y - f.sq * 2.5)}" rx="6" ry="4.4" fill="#ff6f7f" opacity="${blush}"/>
      ${brow(-1)}${brow(1)}${eye(-1)}${eye(1)}
      <path d="M60 ${62 + y} Q56 ${71 + y} 59.5 ${72.5 + y} Q62.5 ${73 + y} 64 ${71.2 + y}" stroke="${A.skin2}" stroke-width="1.9" fill="none" stroke-linecap="round"/>
      ${mouth()}
    </g>
  </svg>`;
}

/* ---------- Catálogo de tonos ---------- */
const VZ_TONE_FAMS = [
  { id: "acerca", name: "Conectar y acercar", icon: "speech" },
  { id: "activa", name: "Activar y motivar", icon: "bolt" },
  { id: "calma", name: "Calmar y contener", icon: "ng_tonality_change" },
  { id: "autoridad", name: "Autoridad y credibilidad", icon: "pillar_charisma" },
  { id: "aleja", name: "Tonos que alejan (para reconocerlos y evitarlos)", icon: "warning" }
];

/* prof: perfil aproximado para el analizador. wpm palabras/min · st melodía en semitonos ·
   fall mínimo de finales que bajan · up máximo de finales que suben (upMin: mínimo) ·
   ppm pausas por minuto · rel tono medio respecto a tu voz habitual, en semitonos. */
const VZ_TONES = [
  { id: "calida", fam: "acerca", name: "Cálido y empático", mod: "vz_warm",
    emo: "Confianza y sensación de ser bienvenido. El otro baja la guardia y se abre.",
    inner: "Interés real por la persona. Piensa: «me alegra que estés aquí».",
    sound: { tono: "medio, un poco más grave que tu voz de prisa", melodia: "moderada y suave, sin picos", volumen: "medio-bajo (2–3 de 5)", velocidad: "pausada (115–150 ppm)", finales: "bajan suaves; alguno sube al preguntar", pausas: "breves, para dejar hablar" },
    prof: { wpm: [115, 150], st: [4, 9], fall: 0.5, up: 0.3, ppm: [5, 16], rel: [-1.5, 1] },
    gest: { cejas: "relajadas, con el interior un poco arriba (gesto de interés)", ojos: "suaves, con las mejillas algo elevadas: la sonrisa llega a los ojos", boca: "sonrisa leve con los labios cerrados o apenas abiertos", cabeza: "ligeramente inclinada; cuerpo orientado hacia la persona" },
    cue: "Recuerda algo que te guste de esa persona o una vez que te ayudó. La sonrisa de verdad sale sola y cambia la voz.",
    use: ["Saludar y abrir una conversación", "Escuchar un problema", "Pedir información personal", "Primera llamada a un cliente"],
    avoid: ["Cuando hay que poner un límite firme", "Si no lo sientes: una calidez fingida se nota y resta"],
    spec: "Qué bien que hayas venido [v2 medio baja normal 500] / cuéntame [v2 bajo plano lento 300] / ¿cómo estás de verdad? [v2 medio sube lento !]",
    why: "Volumen bajo, sonrisa en la voz, la pregunta sube al final.",
    tts: { rate: 0.9, pitch: 0.95 },
    ev: "N2 · La sonrisa se oye: cambia la resonancia de la voz y los oyentes la detectan, incluso por teléfono." },
  { id: "ludica", fam: "acerca", name: "Lúdico y alegre", mod: "vz_playful",
    emo: "Buen humor, ligereza y ganas de colaborar. La gente piensa con más flexibilidad cuando está a gusto.",
    inner: "Juego. Nada es tan grave; disfrutas de la conversación.",
    sound: { tono: "medio-alto", melodia: "viva, con subidas y bajadas", volumen: "medio (3 de 5)", velocidad: "ágil (140–175 ppm)", finales: "variados, muchos suben con gracia", pausas: "cortas, con ritmo" },
    prof: { wpm: [140, 175], st: [7, 14], fall: 0.35, up: 0.4, ppm: [3, 12], rel: [0.5, 3] },
    gest: { cejas: "arriba, abiertas", ojos: "achinados por la sonrisa (patas de gallo)", boca: "sonrisa amplia que enseña los dientes", cabeza: "movimientos pequeños y sueltos; hombros relajados" },
    cue: "Piensa en algo gracioso que te pasó esta semana justo antes de hablar.",
    use: ["Por defecto en la mayoría de conversaciones", "Abrir reuniones", "Pedir algo sin presión", "Redes y teléfono"],
    avoid: ["Malas noticias", "Cuando el otro está dolido o enfadado"],
    spec: "¡Oye! [v4 alto sube rapido 200] / tengo una idea un poco loca [v3 alto plano normal 300] / ¿te la cuento? [v3 alto sube normal !]",
    why: "Arranque alto y vivo, melodía que juega, final que sube.",
    tts: { rate: 1.1, pitch: 1.2 },
    ev: "N2 · El buen humor se contagia por la voz (contagio emocional) y un ánimo positivo favorece la cooperación." },
  { id: "curiosa", fam: "acerca", name: "Curioso", mod: "vz_curious",
    emo: "Interés por explicarse. El otro siente que lo que piensa importa y habla más.",
    inner: "Curiosidad genuina: no sabes la respuesta y quieres saberla.",
    sound: { tono: "medio, sube en la pregunta", melodia: "media", volumen: "medio-bajo", velocidad: "normal (120–155 ppm)", finales: "las preguntas suben; las afirmaciones no", pausas: "después de preguntar, silencio" },
    prof: { wpm: [120, 155], st: [5, 12], fall: 0.2, up: 0.6, upMin: 0.3, ppm: [4, 14], rel: [0, 2.5] },
    gest: { cejas: "una o las dos ligeramente levantadas", ojos: "abiertos y atentos, mirando a la persona", boca: "media sonrisa o neutra relajada", cabeza: "inclinada hacia un lado; cuerpo un poco adelantado" },
    cue: "Antes de preguntar, piensa en algo que de verdad no sabes de esa persona.",
    use: ["Preguntas abiertas (¿qué?, ¿cómo?)", "Descubrir necesidades", "Desactivar una crítica preguntando"],
    avoid: ["Afirmaciones: si también suben, suenas inseguro", "Preguntas trampa: la curiosidad fingida se nota"],
    spec: "Me llama la atención [v3 medio plano normal 300] / ¿qué te hizo elegir eso? [v3 medio sube normal ! 1200]",
    why: "Pregunta con el final arriba y luego silencio largo para que responda.",
    tts: { rate: 0.95, pitch: 1.1 },
    ev: "N2 · Las preguntas abiertas y calibradas aumentan la cooperación en negociación; la ceja que sube acompaña a la pregunta en muchas culturas." },
  { id: "confidencial", fam: "acerca", name: "Confidencial", mod: "vz_confidential",
    emo: "Complicidad y atención máxima: «esto es solo para ti». El otro se inclina para escuchar.",
    inner: "Compartes algo valioso con alguien de confianza.",
    sound: { tono: "medio-bajo", melodia: "estrecha", volumen: "bajo (1–2 de 5), pero claro", velocidad: "lenta (100–135 ppm)", finales: "bajan", pausas: "antes de la palabra clave" },
    prof: { wpm: [100, 135], st: [2, 6], fall: 0.6, up: 0.15, ppm: [6, 18], rel: [-2.5, 0] },
    gest: { cejas: "un poco arriba en el interior", ojos: "algo entornados, mirada cómplice", boca: "media sonrisa cerrada", cabeza: "te acercas e inclinas; manos tranquilas" },
    cue: "Imagina que vas a contar un secreto bueno, no un cotilleo.",
    use: ["Destacar la idea más importante", "Dar un consejo personal", "Romper la monotonía de una charla bajando la voz"],
    avoid: ["En salas grandes sin micrófono", "Para contar cotilleos: destruye la confianza"],
    spec: "Te voy a decir algo [v2 bajo plano lento 600] / que poca gente sabe [v1 bajo baja lento ! 800]",
    why: "Baja el volumen y la velocidad: la atención sube.",
    tts: { rate: 0.85, pitch: 0.9 },
    ev: "N3 · Bajar la voz como contraste capta la atención; es un recurso de oratoria, no un efecto medido con precisión." },
  { id: "asombro", fam: "acerca", name: "Asombro y validación", mod: "vz_suspense",
    emo: "Sentirse importante y escuchado. El otro quiere contarte más.",
    inner: "Sorpresa sincera por lo que la otra persona logró o vivió.",
    sound: { tono: "alto al empezar, luego baja", melodia: "amplia", volumen: "medio-alto", velocidad: "ágil (130–170 ppm)", finales: "suben en «¿de verdad?»", pausas: "antes de la reacción" },
    prof: { wpm: [130, 170], st: [9, 18], fall: 0.3, up: 0.6, upMin: 0.3, ppm: [4, 14], rel: [1.5, 5] },
    gest: { cejas: "muy arriba", ojos: "muy abiertos", boca: "abierta en «o» o en sonrisa", cabeza: "atrás un instante y luego hacia la persona" },
    cue: "Escucha de verdad: busca el detalle que te sorprende y reacciona a ese.",
    use: ["Reaccionar a un logro", "Animar a alguien a seguir contando", "Celebrar con el equipo"],
    avoid: ["Si no te sorprende: el asombro exagerado suena a burla"],
    spec: "¿En serio? [v4 alto sube rapido 400] / ¡eso es increíble! [v4 alto baja normal !]",
    why: "Pico alto de sorpresa y final que cae con energía.",
    tts: { rate: 1.05, pitch: 1.35 },
    ev: "N2 · La sorpresa se reconoce bien en la voz y en la cara (cejas y ojos muy abiertos)." },
  { id: "entusiasta", fam: "activa", name: "Entusiasta", mod: "vz_enthusiasm",
    emo: "Energía e ilusión. El entusiasmo es de lo que más se contagia.",
    inner: "Ganas reales: crees en lo que cuentas.",
    sound: { tono: "medio-alto", melodia: "amplia", volumen: "medio-alto (3–4 de 5)", velocidad: "rápida en lo bueno (150–190 ppm)", finales: "caen con fuerza en lo importante", pausas: "pocas, pero una antes del dato clave" },
    prof: { wpm: [150, 190], st: [8, 16], fall: 0.45, up: 0.35, ppm: [3, 10], rel: [1, 4] },
    gest: { cejas: "arriba", ojos: "muy abiertos y brillantes", boca: "sonrisa abierta", cabeza: "hacia delante; manos abiertas y activas" },
    cue: "Recuerda el momento en que esto te ilusionó por primera vez.",
    use: ["Presentar una idea o un producto", "Arrancar un proyecto", "Motivar a un equipo"],
    avoid: ["Ante alguien preocupado: primero cálido, luego entusiasta", "Todo el tiempo: cansa y suena a vendedor"],
    spec: "Esto [v4 alto plano normal 400] / lo cambia todo [v5 alto baja rapido ! 600] / y te lo voy a enseñar ahora [v4 medio baja rapido]",
    why: "Pausa antes de la idea fuerte, volumen arriba, final que cae con energía.",
    tts: { rate: 1.12, pitch: 1.2 },
    ev: "N2 · Las emociones de alta energía se transmiten por volumen, velocidad y melodía amplia." },
  { id: "inspiradora", fam: "activa", name: "Inspirador", mod: "vz_inspire",
    emo: "Esperanza, sentido y ganas de actuar. Lleva al otro de «no se puede» a «vamos».",
    inner: "Ves claro el futuro mejor y lo quieres compartir.",
    sound: { tono: "empieza medio-bajo y sube", melodia: "amplia, en escalera", volumen: "crescendo: de 2 a 5", velocidad: "lenta al principio y más viva al final", finales: "bajan firmes en la llamada a la acción", pausas: "largas antes de la frase final" },
    prof: { wpm: [110, 160], st: [8, 16], fall: 0.6, up: 0.2, ppm: [5, 16], rel: [0, 3] },
    gest: { cejas: "abiertas y arriba", ojos: "mirada al frente y algo hacia arriba, al horizonte", boca: "sonrisa que va creciendo", cabeza: "alta; pecho abierto" },
    cue: "Ve en tu mente el resultado ya conseguido y descríbelo como si lo estuvieras viendo.",
    use: ["Cierre de una charla", "Arrancar un cambio", "Dar ánimo a alguien que duda"],
    avoid: ["Sin plan detrás: inspira un día y frustra después"],
    spec: "Hace un año [v2 bajo plano lento 600] / esto parecía imposible [v3 medio baja normal 900] / hoy [v4 alto plano lento 700] / es nuestro punto de partida [v5 alto baja normal !]",
    why: "Escalera: volumen y tono suben tramo a tramo; pausa larga antes del final.",
    tts: { rate: 0.95, pitch: 1.1 },
    ev: "N3 · El crescendo es un recurso clásico de oratoria; la evidencia es sobre todo de práctica y observación." },
  { id: "suspense", fam: "activa", name: "Suspense", mod: "vz_suspense",
    emo: "Expectativa e intriga: el otro necesita saber qué pasa después.",
    inner: "Tienes un final que vale la pena y lo guardas un poco.",
    sound: { tono: "medio-bajo antes del giro", melodia: "contrastada", volumen: "baja antes de la revelación", velocidad: "frena antes del giro", finales: "suspendidos (planos) antes de revelar", pausas: "largas, justo antes del dato" },
    prof: { wpm: [90, 160], st: [6, 14], fall: 0.4, up: 0.3, ppm: [8, 22], rel: [-2, 1] },
    gest: { cejas: "arriba en el interior", ojos: "muy abiertos, mirada fija", boca: "entreabierta", cabeza: "te inclinas; manos quietas" },
    cue: "Cuéntalo como si tú mismo no supieras todavía cómo acaba.",
    use: ["Historias", "Presentar un dato o resultado", "Captar la atención al inicio"],
    avoid: ["Alargarlo demasiado: el suspense sin recompensa irrita"],
    spec: "Abrimos la caja [v3 medio plano normal 500] / y dentro [v2 bajo plano lento 1500] / no había nada [v4 medio baja lento !]",
    why: "Frena, baja la voz y deja un silencio largo antes de revelar.",
    tts: { rate: 0.9, pitch: 0.95 },
    ev: "N2 · Una laguna de información genera curiosidad (teoría del vacío de información); las pausas antes del dato la aumentan." },
  { id: "calma", fam: "calma", name: "Calma de locutor nocturno", mod: "vz_fm_dj",
    emo: "Tranquilidad y sensación de control: «esto está en buenas manos».",
    inner: "Calma de verdad: respiras lento y no tienes prisa.",
    sound: { tono: "bajo", melodia: "estrecha", volumen: "medio-bajo", velocidad: "lenta (95–130 ppm)", finales: "bajan", pausas: "frecuentes y tranquilas" },
    prof: { wpm: [95, 130], st: [2, 6], fall: 0.7, up: 0.1, ppm: [7, 20], rel: [-3, -0.5] },
    gest: { cejas: "relajadas", ojos: "párpados algo caídos, mirada tranquila", boca: "comisuras sueltas, sonrisa mínima", cabeza: "quieta; hombros abajo" },
    cue: "Suelta el aire despacio dos veces antes de hablar y afloja la mandíbula.",
    use: ["Poner límites", "Dar malas noticias", "Calmar a alguien alterado"],
    avoid: ["Animar a un grupo", "Usarla siempre: puede sonar fría"],
    spec: "Entiendo que lo necesitas [v2 bajo baja lento 700] / y aun así [v2 bajo plano lento 500] / eso no va a ser posible [v3 bajo baja lento !]",
    why: "Lenta, baja y con finales que bajan.",
    tts: { rate: 0.8, pitch: 0.8 },
    ev: "N2 · El habla más lenta y grave se asocia con calma y control; la calma del que habla tiende a contagiarse." },
  { id: "compasiva", fam: "calma", name: "Compasivo", mod: "vz_serious_empathy",
    emo: "Alivio y sentirse comprendido: «no estoy solo con esto».",
    inner: "Te importa lo que le pasa; no tienes prisa por arreglarlo.",
    sound: { tono: "medio-bajo", melodia: "suave", volumen: "bajo", velocidad: "lenta (95–125 ppm)", finales: "bajan suaves", pausas: "largas, para que el otro sienta" },
    prof: { wpm: [95, 125], st: [3, 7], fall: 0.6, up: 0.15, ppm: [8, 22], rel: [-2, 0] },
    gest: { cejas: "el interior hacia arriba y juntas (gesto de preocupación)", ojos: "suaves, mirada mantenida sin presión", boca: "labios cerrados, apenas una sonrisa triste", cabeza: "inclinada; cuerpo cerca y quieto" },
    cue: "Piensa: «si yo estuviera en su lugar, ¿qué me ayudaría oír?».",
    use: ["Consolar", "Acompañar una pérdida o un error", "Responder a una queja seria"],
    avoid: ["Con quien pide soluciones rápidas: primero valida, luego actúa"],
    spec: "Siento mucho lo que ha pasado [v2 bajo baja lento 900] / aquí estoy [v2 bajo baja lento ! 1200]",
    why: "Volumen bajo, lento y silencios largos.",
    tts: { rate: 0.8, pitch: 0.85 },
    ev: "N2 · Las cejas con el interior arriba se leen como preocupación o tristeza; la empatía verbal reduce la tensión." },
  { id: "disculpa", fam: "calma", name: "Disculpa sincera", mod: "vz_serious_empathy",
    emo: "Reparación: el otro baja la defensa porque siente que asumes tu parte.",
    inner: "Responsabilidad sin humillarte: te equivocaste y lo vas a arreglar.",
    sound: { tono: "medio-bajo", melodia: "estrecha", volumen: "medio-bajo", velocidad: "lenta", finales: "bajan, sin «pero»", pausas: "después de «lo siento»" },
    prof: { wpm: [95, 125], st: [2, 6], fall: 0.7, up: 0.1, ppm: [8, 20], rel: [-2.5, -0.5] },
    gest: { cejas: "interior un poco arriba", ojos: "mirada a la persona; bajarla un momento está bien, esconderla no", boca: "seria, sin sonrisa", cabeza: "algo baja al principio y luego al frente" },
    cue: "Antes de hablar, escribe en una línea qué hiciste y qué efecto tuvo en el otro.",
    use: ["Reconocer un error", "Reparar una relación", "Atender a un cliente perjudicado"],
    avoid: ["Disculpa con sonrisa: suena a que no te importa", "Añadir «pero» al final"],
    spec: "Me equivoqué [v3 bajo baja lento ! 800] / y voy a arreglarlo hoy [v3 medio baja normal]",
    why: "Asume sin rodeos; el final baja y suena firme.",
    tts: { rate: 0.85, pitch: 0.85 },
    ev: "N2 · Las disculpas que asumen la responsabilidad y ofrecen reparación se perciben como más sinceras." },
  { id: "hipnotica", fam: "calma", name: "Hipnótico y relajante", mod: "vz_hypnotic",
    emo: "Relajación y atención hacia dentro, siempre con permiso del otro.",
    inner: "Tú te relajas primero: tu calma guía la del otro.",
    sound: { tono: "bajo", melodia: "muy estrecha, casi plana", volumen: "bajo", velocidad: "muy lenta (70–110 ppm), al ritmo de la respiración", finales: "bajan", pausas: "largas, con la exhalación" },
    prof: { wpm: [70, 110], st: [1.5, 5], fall: 0.7, up: 0.05, ppm: [10, 28], rel: [-3.5, -1] },
    gest: { cejas: "sueltas", ojos: "párpados medio caídos, parpadeo lento", boca: "relajada", cabeza: "quieta; respiración visible y lenta" },
    cue: "Respira a 6 respiraciones por minuto y habla solo al soltar el aire.",
    use: ["Relajación y autohipnosis", "Visualizaciones guiadas", "Ayudar a dormir"],
    avoid: ["Con alguien que conduce o maneja máquinas", "Sin permiso: nunca de forma encubierta"],
    spec: "Y mientras respiras [v2 bajo plano lento 1200] / puedes notar [v2 bajo plano lento 1000] / cómo el cuerpo se suelta [v1 bajo baja lento !]",
    why: "Muy lenta, baja, pausas al ritmo de la respiración.",
    tts: { rate: 0.7, pitch: 0.75 },
    ev: "N3 · Ayuda a relajar y a enfocar; no existe una «voz mágica» que haga obedecer (N4)." },
  { id: "firme", fam: "autoridad", name: "Firme y asertivo", mod: "vz_assertive",
    emo: "Respeto y claridad: el otro entiende que hablas en serio sin sentirse atacado.",
    inner: "Seguridad tranquila: sabes lo que quieres y no necesitas pelear.",
    sound: { tono: "medio-bajo y estable", melodia: "contenida", volumen: "medio-alto (3–4 de 5)", velocidad: "pausada (110–145 ppm)", finales: "bajan siempre", pausas: "después de la frase clave" },
    prof: { wpm: [110, 145], st: [3, 8], fall: 0.75, up: 0.1, ppm: [4, 14], rel: [-1.5, 0.5] },
    gest: { cejas: "rectas y quietas", ojos: "mirada directa y estable (sin desafiar)", boca: "neutra, labios juntos sin apretar", cabeza: "recta, barbilla nivelada; pies firmes" },
    cue: "Siente los pies en el suelo y suelta los hombros antes de la frase.",
    use: ["Pedir lo que necesitas", "Decir que no", "Defender una decisión"],
    avoid: ["Con alguien muy alterado: antes, calma", "Si la cara está tensa: parecerá enfado"],
    spec: "Necesito el informe [v4 medio plano normal 300] / el viernes [v4 bajo baja normal ! 800] / ¿cuento contigo? [v3 medio baja normal]",
    why: "Volumen estable, finales que bajan, pausa después de lo importante.",
    tts: { rate: 0.95, pitch: 0.9 },
    ev: "N2 · Los finales descendentes y un tono estable se perciben como más seguros que los finales que suben." },
  { id: "mando", fam: "autoridad", name: "Mando (urgencia)", mod: "vz_assertive",
    emo: "Acción inmediata. Corta el ruido en una emergencia.",
    inner: "Foco total en la seguridad: no hay tiempo para matices.",
    sound: { tono: "medio, golpe de voz al empezar", melodia: "estrecha", volumen: "alto (5 de 5) y corto", velocidad: "frases muy cortas", finales: "bajan secos", pausas: "entre órdenes" },
    prof: { wpm: [120, 170], st: [3, 9], fall: 0.8, up: 0.05, ppm: [6, 20], rel: [0, 3] },
    gest: { cejas: "un poco bajas y juntas (concentración)", ojos: "muy abiertos, mirada a quien recibe la orden", boca: "articulación grande", cabeza: "hacia delante; un gesto de mano que señala" },
    cue: "Piensa solo en la acción que la persona debe hacer ya.",
    use: ["Emergencias", "Seguridad", "Cortar una pelea"],
    avoid: ["Fuera de una urgencia: suena a gritar y genera rechazo"],
    spec: "¡Para! [v5 medio baja rapido ! 500] / Llama al 112 [v5 medio baja normal !]",
    why: "Corto, fuerte, final que baja.",
    tts: { rate: 1.05, pitch: 1 },
    ev: "N2 · Las órdenes cortas y fuertes se entienden y obedecen mejor en emergencias." },
  { id: "seria", fam: "autoridad", name: "Serio y grave", mod: "vz_serious_empathy",
    emo: "Peso e importancia: el otro entiende que esto no es una broma.",
    inner: "Respeto por lo que está en juego.",
    sound: { tono: "bajo", melodia: "estrecha", volumen: "medio", velocidad: "lenta (95–125 ppm)", finales: "bajan", pausas: "antes y después de la noticia" },
    prof: { wpm: [95, 125], st: [2, 6], fall: 0.75, up: 0.1, ppm: [8, 22], rel: [-3, -0.5] },
    gest: { cejas: "interior algo arriba o un poco fruncidas", ojos: "mirada mantenida", boca: "labios juntos, sin sonrisa", cabeza: "quieta" },
    cue: "Piensa en las personas a las que afecta lo que vas a decir.",
    use: ["Noticias importantes", "Riesgos y seguridad", "Compromisos"],
    avoid: ["Sonreír por nervios: contradice el mensaje"],
    spec: "Tengo que contarte algo importante [v2 bajo baja lento 900] / el proyecto se retrasa un mes [v3 bajo baja lento ! 1500]",
    why: "Pausa antes y después de la noticia.",
    tts: { rate: 0.82, pitch: 0.8 },
    ev: "N2 · Que el tono coincida con el contenido aumenta la credibilidad; la incongruencia la rompe." },
  { id: "analitica", fam: "autoridad", name: "Analítico y preciso", mod: "vz_credibility",
    emo: "Credibilidad y claridad: el otro confía en tus datos.",
    inner: "Precisión: quieres que se entienda bien, no impresionar.",
    sound: { tono: "medio y estable", melodia: "moderada", volumen: "medio", velocidad: "normal (125–155 ppm)", finales: "bajan en cada dato", pausas: "después de cada cifra" },
    prof: { wpm: [125, 155], st: [3, 8], fall: 0.65, up: 0.15, ppm: [5, 14], rel: [-1, 1] },
    gest: { cejas: "un poco juntas (atención)", ojos: "atentos, mirada al interlocutor al dar el dato", boca: "neutra", cabeza: "estable; manos que ordenan (1, 2, 3)" },
    cue: "Ordena tus 3 datos antes de hablar y dilos uno por respiración.",
    use: ["Informes y resultados", "Reuniones técnicas", "Responder preguntas difíciles"],
    avoid: ["Para conectar emocionalmente: suena distante"],
    spec: "Las ventas subieron [v3 medio plano normal 300] / un doce por ciento [v4 medio baja lento ! 700] / en tres meses [v3 medio baja normal]",
    why: "Énfasis en la cifra y pausa después.",
    tts: { rate: 0.95, pitch: 1 },
    ev: "N2 · Hablar con fluidez y sin finales que suben aumenta la credibilidad percibida." },
  /* Tonos que alejan */
  { id: "sarcastica", fam: "aleja", name: "Sarcasmo y desprecio", alt: "firme",
    emo: "Humillación y resentimiento. El desprecio es de lo que más daña una relación.",
    inner: "Superioridad: «tú no estás a mi altura».",
    sound: { tono: "exagerado, con alargamientos («claaaro»)", melodia: "irónica", volumen: "medio", velocidad: "lenta y arrastrada", finales: "planos o con subida burlona", pausas: "teatrales" },
    gest: { cejas: "una sola levantada", ojos: "en blanco (mirar arriba)", boca: "una sola comisura arriba: media sonrisa torcida", cabeza: "ladeada hacia atrás" },
    use: [], avoid: [],
    ev: "N2 · En estudios de parejas, el desprecio (con la media sonrisa de un solo lado) es de los mejores predictores de ruptura." },
  { id: "condescendiente", fam: "aleja", name: "Condescendiente", alt: "calida",
    emo: "Sentirse tratado como un niño. Rechazo, aunque las palabras sean amables.",
    inner: "«Te lo explico despacito porque no lo entiendes».",
    sound: { tono: "agudo y cantarín", melodia: "repetitiva (sonsonete)", volumen: "medio", velocidad: "exageradamente lenta", finales: "suben como a un niño", pausas: "marcadas en exceso" },
    gest: { cejas: "un poco arriba", ojos: "párpados caídos, mirada desde arriba", boca: "sonrisa tensa con los labios apretados", cabeza: "barbilla alta" },
    use: [], avoid: [],
    ev: "N2 · El habla infantilizada con adultos (por ejemplo, con personas mayores) se percibe como falta de respeto." },
  { id: "agresiva", fam: "aleja", name: "Agresivo", alt: "firme",
    emo: "Miedo o contraataque: el otro se defiende en vez de escuchar.",
    inner: "Enfado sin control.",
    sound: { tono: "alto y tenso", melodia: "picos bruscos", volumen: "muy alto", velocidad: "rápida", finales: "cortados de golpe", pausas: "casi ninguna" },
    gest: { cejas: "bajas y juntas", ojos: "mirada fija y dura", boca: "tensa, dientes a la vista o labios apretados", cabeza: "adelantada; mandíbula apretada" },
    use: [], avoid: [],
    ev: "N2 · La ira se reconoce muy bien en la voz y la cara, y activa respuestas de defensa en quien la recibe." },
  { id: "queja", fam: "aleja", name: "Quejumbroso (víctima)", alt: "firme",
    emo: "Cansancio y ganas de evitarte. A la larga resta autoridad.",
    inner: "«Todo me pasa a mí; no puedo hacer nada».",
    sound: { tono: "medio-alto y arrastrado", melodia: "que sube y cae con desgana", volumen: "bajo", velocidad: "lenta", finales: "se apagan", pausas: "suspiros" },
    gest: { cejas: "interior arriba", ojos: "mirada baja", boca: "comisuras hacia abajo", cabeza: "caída; hombros hundidos" },
    use: [], avoid: [],
    ev: "N3 · La queja constante se asocia a menor estatus percibido; es observación más que medición fina." },
  { id: "insegura", fam: "aleja", name: "Inseguro", alt: "firme",
    emo: "Desconfianza: si tú no te lo crees, el otro tampoco.",
    inner: "Miedo a equivocarte o a molestar.",
    sound: { tono: "sube al final de las afirmaciones", melodia: "irregular", volumen: "bajo y se apaga", velocidad: "rápida o con titubeos", finales: "suben o se apagan", pausas: "llenas de «eh»" },
    prof: { wpm: [140, 200], st: [4, 10], fall: 0.2, up: 0.5, upMin: 0.4, ppm: [8, 25] },
    gest: { cejas: "interior arriba", ojos: "mirada que huye", boca: "labios apretados o mordidos, sonrisa forzada", cabeza: "baja; manos que tocan la cara" },
    use: [], avoid: [],
    ev: "N2 · Los finales que suben en afirmaciones, las muletillas y la voz que se apaga reducen la credibilidad percibida." },
  { id: "monotona", fam: "aleja", name: "Monótono", alt: "ludica",
    emo: "Aburrimiento y desconexión: el otro deja de escuchar en segundos.",
    inner: "Piloto automático: lees o recitas sin pensar en quien escucha.",
    sound: { tono: "siempre igual", melodia: "plana (menos de 3 semitonos)", volumen: "igual todo el rato", velocidad: "constante", finales: "planos", pausas: "pocas o siempre iguales" },
    prof: { wpm: [110, 175], st: [0, 2.8], fall: 0.2, up: 0.2, ppm: [0, 8] },
    gest: { cejas: "quietas", ojos: "párpados caídos, mirada perdida", boca: "sin expresión", cabeza: "quieta; cuerpo sin energía" },
    use: [], avoid: [],
    ev: "N2 · La variación de tono se asocia a más atención y mejor recuerdo; la voz plana se percibe como aburrida y menos convincente." }
];

const vzTone = (id) => VZ_TONES.find(t => t.id === id);

/* Situaciones para el juego «¿Qué tono pide?». */
const VZ_TONE_SITS = [
  { s: "Un compañero te cuenta que su padre está en el hospital.", t: "compasiva", why: "Primero acompañar: lento, bajo y con silencios." },
  { s: "Abres una reunión de lunes con el equipo medio dormido.", t: "ludica", why: "Una voz alegre y ágil despierta y crea buen clima." },
  { s: "Un cliente pide un descuento que no puedes dar.", t: "calma", why: "Calma de locutor: el no se dice bajo, lento y sin dureza." },
  { s: "Alguien está a punto de cruzar la calle con un coche encima.", t: "mando", why: "Urgencia: fuerte, corto y con el final que baja." },
  { s: "Presentas el resultado de un trimestre a dirección.", t: "analitica", why: "Datos: tono estable, pausa después de cada cifra." },
  { s: "Quieres que tu hijo adolescente te cuente cómo le fue.", t: "curiosa", why: "Pregunta abierta, final que sube y silencio para que hable." },
  { s: "Cometiste un error que afectó a un cliente.", t: "disculpa", why: "Asumir sin «pero», tono bajo y final firme." },
  { s: "Cierras una charla y quieres que la gente actúe.", t: "inspiradora", why: "Crescendo: de bajo a fuerte, pausa antes de la frase final." },
  { s: "Necesitas que un proveedor entregue el viernes sin falta.", t: "firme", why: "Volumen estable, finales que bajan, sin agresividad." },
  { s: "Vas a revelar el giro final de una historia.", t: "suspense", why: "Frena, baja la voz y deja un silencio antes del dato." },
  { s: "Saludas a un cliente nuevo en la primera llamada.", t: "calida", why: "Calidez: sonrisa en la voz y volumen medio-bajo." },
  { s: "Un amigo te cuenta que ha corrido su primer maratón.", t: "asombro", why: "Validar: sorpresa sincera, cejas arriba, final con energía." },
  { s: "Guías una relajación antes de dormir, con permiso.", t: "hipnotica", why: "Muy lento, bajo y al ritmo de la respiración." },
  { s: "Lanzas un producto en el que crees de verdad.", t: "entusiasta", why: "Energía, melodía amplia y fuerza en la idea clave." },
  { s: "Quieres destacar el consejo más importante de la charla.", t: "confidencial", why: "Bajar la voz hace que todos se inclinen a escuchar." },
  { s: "Tienes que anunciar despidos al equipo.", t: "seria", why: "Peso: lento, bajo y sin sonrisas de nervios." },
  { s: "Un cliente llama muy enfadado por una avería.", t: "calma", why: "Tu calma se contagia; luego pasa a compasivo y a solución." },
  { s: "Explicas un cambio de horario a tu equipo.", t: "firme", why: "Claro y estable; se puede añadir calidez al final." },
  { s: "Un alumno se bloquea en un examen oral.", t: "calida", why: "Calidez y lentitud bajan la ansiedad." },
  { s: "Te entrevistan para un trabajo y te preguntan por tus logros.", t: "analitica", why: "Datos concretos con finales que bajan: credibilidad." },
  { s: "Quieres pedir un favor pequeño a un vecino.", t: "ludica", why: "Ligero y alegre: pedir sin presión." },
  { s: "Alguien te interrumpe por tercera vez en una reunión.", t: "firme", why: "Firme y tranquilo: «déjame terminar», con el final abajo." }
];

/* Frases para «Misma frase, tres tonos». */
const VZ_THREE = [
  { phrase: "Mañana empezamos a las ocho.", tones: ["calida", "firme", "entusiasta"] },
  { phrase: "Tenemos que hablar del proyecto.", tones: ["calma", "ludica", "seria"] },
  { phrase: "Esto lo cambia todo.", tones: ["confidencial", "entusiasta", "suspense"] },
  { phrase: "Te llamo esta tarde.", tones: ["calida", "analitica", "asombro"] }
];

/* ---------- Datos ---------- */
function vzToneData() {
  const d = vzData();
  if (!d.tones || typeof d.tones !== "object") d.tones = {};
  const t = d.tones;
  if (!t.practiced || typeof t.practiced !== "object") t.practiced = {};
  if (!Array.isArray(t.takes)) t.takes = [];
  if (!t.games || typeof t.games !== "object") t.games = {};
  return t;
}

/* Tu tono habitual (mediana de tus tomas). Sin él, el analizador no compara si el tono es más grave o más agudo. */
function vzBaseSt() {
  const d = vzData();
  const hz = [...d.sessions.map(s => s.hz), ...(d.tones?.takes || []).map(s => s.hz)].filter(v => Number.isFinite(v) && v > 50);
  if (hz.length < 2) return null;
  const s = [...hz].sort((a, b) => a - b);
  return vzSt(s[Math.floor(s.length / 2)]);
}

/* Partituras de los tonos (para Escúchala / Lee conmigo / Lee y analízame). */
function vzParseSpec(spec) {
  return spec.split(" / ").map(part => {
    const m = part.trim().match(/^(.*?)\s*(?:\[([^\]]*)\])?$/);
    const seg = { t: m[1].trim(), v: 3, tone: "medio", c: "plano", s: "normal", p: 0, e: false };
    (m[2] || "").split(/\s+/).filter(Boolean).forEach(tg => {
      if (/^v[1-5]$/.test(tg)) seg.v = +tg[1];
      else if (["alto", "medio", "bajo"].includes(tg)) seg.tone = tg;
      else if (["sube", "baja", "plano"].includes(tg)) seg.c = tg;
      else if (["lento", "normal", "rapido"].includes(tg)) seg.s = tg;
      else if (/^\d+$/.test(tg)) seg.p = +tg;
      else if (tg === "!") seg.e = true;
    });
    return seg;
  });
}
let VZ_TONE_SCORE_CACHE = null;
function vzToneScores() {
  if (!VZ_TONE_SCORE_CACHE) VZ_TONE_SCORE_CACHE = VZ_TONES.filter(t => t.spec).map(t => ({ sid: `tone:${t.id}`, mod: null, score: { scene: `Tono ${t.name.toLowerCase()}`, why: t.why, face: t.id, segs: vzParseSpec(t.spec) } }));
  return VZ_TONE_SCORE_CACHE;
}

/* ---------- Comparar una toma con un tono ---------- */
function vzToneDist(m, t, baseSt) {
  const P = t.prof; if (!P) return null;
  // Fuera de la franja: distancia al borde. Dentro: un pequeño coste por alejarse del centro, para desempatar.
  const band = (v, [lo, hi], sc) => v < lo ? (lo - v) / sc : v > hi ? -(v - hi) / sc : 0.3 * ((lo + hi) / 2 - v) / Math.max(1e-6, (hi - lo) / 2);
  const parts = [];
  if (Number.isFinite(m.wpm)) parts.push({ k: "wpm", d: band(m.wpm, P.wpm, 18), w: 1.2 });
  if (Number.isFinite(m.range)) parts.push({ k: "st", d: band(m.range, P.st, 2), w: 1 });
  if (m.ends?.n >= 2) {
    parts.push({ k: "fall", d: Math.max(0, P.fall - m.fallR) / 0.2, w: 0.7 });
    if (P.upMin != null) parts.push({ k: "upMin", d: Math.max(0, P.upMin - m.upR) / 0.2, w: 0.8 });
    parts.push({ k: "up", d: -Math.max(0, m.upR - P.up) / 0.2, w: 0.7 });
  }
  if (Number.isFinite(m.ppm)) parts.push({ k: "ppm", d: band(m.ppm, P.ppm, 4), w: 0.6 });
  if (baseSt != null && P.rel && Number.isFinite(m.hz)) parts.push({ k: "rel", d: band(vzSt(m.hz) - baseSt, P.rel, 1.2), w: 1, val: vzSt(m.hz) - baseSt });
  const W = parts.reduce((s, p) => s + p.w, 0) || 1;
  const dist = Math.sqrt(parts.reduce((s, p) => s + p.w * p.d * p.d, 0) / W);
  return { sim: Math.round(100 * Math.exp(-0.9 * dist)), parts };
}

function vzToneTips(m, t, res) {
  const P = t.prof, out = [];
  res.parts.filter(p => Math.abs(p.d) > 0.31).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).forEach(p => {
    if (p.k === "wpm") out.push(p.d > 0 ? `Habla un poco más rápido: este tono va a ${P.wpm[0]}–${P.wpm[1]} palabras por minuto y fuiste a ≈ ${Math.round(m.wpm)}.` : `Más despacio: este tono va a ${P.wpm[0]}–${P.wpm[1]} palabras por minuto y fuiste a ≈ ${Math.round(m.wpm)}.`);
    if (p.k === "st") out.push(p.d > 0 ? `Más melodía: sube y baja más el tono (buscas ${P.st[0]}–${P.st[1]} semitonos y tuviste ${vzFmt(m.range, 1)}).` : `Menos subidas y bajadas: este tono es más contenido (${P.st[0]}–${P.st[1]} semitonos; tuviste ${vzFmt(m.range, 1)}).`);
    if (p.k === "fall") out.push(`Deja caer más finales: en este tono al menos el ${Math.round(P.fall * 100)} % de las frases terminan bajando (tú, ${vzPctTxt(m.fallR)}).`);
    if (p.k === "up") out.push(`Menos finales que suben (${vzPctTxt(m.upR)}): en las afirmaciones suena a duda.`);
    if (p.k === "upMin") out.push(`Termina más frases subiendo: es un tono de pregunta o de sorpresa (tú, ${vzPctTxt(m.upR)}).`);
    if (p.k === "ppm") out.push(p.d > 0 ? `Haz más pausas: este tono vive de los silencios (${P.ppm[0]}–${P.ppm[1]} por minuto).` : `Menos pausas: junta las ideas, este tono fluye (${P.ppm[0]}–${P.ppm[1]} por minuto).`);
    if (p.k === "rel") out.push(p.d > 0 ? `Sube un poco el tono: en este tono vas ${vzFmt(P.rel[0], 1)} a ${vzFmt(P.rel[1], 1)} semitonos sobre tu voz habitual y fuiste ${vzFmt(p.val, 1)}.` : `Baja un poco el tono, sin apretar la garganta: este tono va ${vzFmt(P.rel[0], 1)} a ${vzFmt(P.rel[1], 1)} semitonos respecto a tu voz habitual y fuiste ${vzFmt(p.val, 1)}.`);
  });
  return out;
}

/* Bloque para el informe del Analizador: a qué tonos se parece la toma. */
function vzToneGuessHtml(m) {
  const base = vzBaseSt();
  const rank = VZ_TONES.filter(t => t.prof).map(t => ({ t, r: vzToneDist(m, t, base) })).sort((a, b) => b.r.sim - a.r.sim).slice(0, 3);
  if (!rank.length) return "";
  return `
    <div class="vz-guess">
      <h4>${ico("ng_tonality_change")} Por ritmo y melodía, esta toma se parece a…</h4>
      <div class="vz-guess-row">${rank.map(({ t, r }) => `
        <button class="vz-guess-item ${t.fam === "aleja" ? "vz-bad" : ""}" data-vztone="${t.id}">
          ${vzFaceSvg(t.id, { size: 56, label: t.name })}
          <span><b>${esc(t.name)}</b><small>${r.sim} % de parecido</small></span>
        </button>`).join("")}</div>
      ${rank.length > 1 && rank[0].r.sim - rank[1].r.sim < 6 ? `<p class="small">${ico("se_sight")} Estos tonos suenan parecidos en ritmo y melodía: los distingue sobre todo la cara, el timbre y las palabras.</p>` : ""}
      <p class="muted small">Es una estimación por velocidad, melodía, finales, pausas${base != null ? " y tono respecto a tu voz habitual" : ""}. La emoción real también depende del timbre, la cara y las palabras, que aquí no se miden.${base == null ? " Con dos tomas o más, también comparo tu tono con tu voz habitual." : ""}</p>
    </div>`;
}

/* ---------- Bloque para la página de la técnica ---------- */
function vzModuleTonesHtml(mod) {
  const list = VZ_TONES.filter(t => t.mod === mod.id || (mod.tones || []).includes(t.id));
  if (!list.length) return "";
  return `
    <div class="card vz-mod-tones">
      <h3>${ico("ng_tonality_change")} Tonos y caras de esta técnica</h3>
      <p class="muted small">Cómo suena cada tono, qué emoción tiende a despertar y qué gestos de la cara lo acompañan. Ábrelo en el Laboratorio para escucharlo, grabarte y practicar con el espejo.</p>
      <div class="vz-tone-grid">${list.map(t => vzToneCardHtml(t)).join("")}</div>
    </div>`;
}
function vzBindModuleTones(root) {
  root.querySelectorAll(".vz-mod-tones [data-vztone]").forEach(b => { b.onclick = () => { state.vzToneSel = b.dataset.vztone; state.vzToneView = "detail"; go("voice", { vzTab: "tones" }); }; });
}

function vzToneCardHtml(t) {
  const n = vzToneData().practiced[t.id] || 0;
  return `
    <button class="vz-tone-card ${t.fam === "aleja" ? "vz-tone-bad" : ""}" data-vztone="${t.id}">
      ${vzFaceSvg(t.id, { size: 78, label: t.name })}
      <b>${esc(t.name)}</b>
      <small>${esc(t.emo.split(".")[0])}.</small>
      ${n ? `<span class="vz-tone-n">${ico("check")} ${n}</span>` : ""}
    </button>`;
}

/* ---------- Pestaña «Tonos y caras» ---------- */
const VZT = { cam: null, rec: false };

function vzCamStop() {
  if (VZT.cam) { VZT.cam.getTracks().forEach(t => t.stop()); VZT.cam = null; }
}
if (typeof vzHush === "function") {
  const _vzHushBase = vzHush;
  // eslint-disable-next-line no-global-assign
  vzHush = function () { _vzHushBase(); vzCamStop(); };
}

function vzPaintTones() {
  const host = document.getElementById("vz-panel-tones");
  if (!host) return;
  const view = state.vzToneView || "catalog";
  const sub = [["catalog", "books", "Catálogo"], ["detail", "target", "Entrenar un tono"], ["mirror", "se_sight", "Espejo"], ["games", "dice", "Juegos"], ["guide", "scroll", "Guía"]];
  const av = vzData().avatar || "a";
  host.innerHTML = `
    <div class="card vz-tones-head">
      <div class="vz-tones-intro">
        ${vzFaceSvg("calida", { size: 70, label: "Avatar" })}
        <div>
          <h3>${ico("ng_tonality_change")} Tonos y caras: qué emoción despierta tu voz</h3>
          <p class="muted small">Cada tono combina tono, melodía, volumen, velocidad, finales y pausas, y va con una cara. Aquí ves qué emoción tiende a despertar cada uno en quien escucha, cuándo usarlo, los gestos faciales que lo acompañan y cómo entrenarlo con el micrófono, el espejo y juegos.</p>
          ${VZ_FACE_IMG.b.size && VZ_FACE_IMG.a.size ? `<div class="ai-quick"><span class="muted small">Avatar:</span>${Object.entries(VZ_AVATARS).map(([k, a]) => `<button class="chip ${k === av ? "selected" : ""}" data-vzav="${k}">${esc(a.name)}</button>`).join("")}</div>` : ""}
        </div>
      </div>
      <div class="ai-quick vz-subtabs">${sub.map(([id, ic, label]) => `<button class="chip ${id === view ? "selected" : ""}" data-vzsub="${id}">${ico(ic)} ${esc(label)}</button>`).join("")}</div>
    </div>
    <div id="vz-tones-body"></div>`;
  host.querySelectorAll("[data-vzsub]").forEach(b => { b.onclick = () => { sfx("click"); vzHush(); state.vzToneView = b.dataset.vzsub; vzPaintTones(); }; });
  host.querySelectorAll("[data-vzav]").forEach(b => { b.onclick = () => { vzData().avatar = b.dataset.vzav; saveSoon(); vzPaintTones(); }; });
  const body = host.querySelector("#vz-tones-body");
  ({ catalog: vzTonesCatalog, detail: vzTonesDetail, mirror: vzTonesMirror, games: vzTonesGames, guide: vzTonesGuide })[view]?.(body);
}

function vzTonesCatalog(body) {
  body.innerHTML = VZ_TONE_FAMS.map(f => `
    <div class="card">
      <h3>${ico(f.icon)} ${esc(f.name)}</h3>
      <div class="vz-tone-grid">${VZ_TONES.filter(t => t.fam === f.id).map(vzToneCardHtml).join("")}</div>
    </div>`).join("");
  body.querySelectorAll("[data-vztone]").forEach(b => { b.onclick = () => { sfx("click"); state.vzToneSel = b.dataset.vztone; state.vzToneView = "detail"; vzPaintTones(); window.scrollTo({ top: 0, behavior: "smooth" }); }; });
}

function vzTonesDetail(body) {
  const t = vzTone(state.vzToneSel) || VZ_TONES[0];
  const bad = t.fam === "aleja";
  const alt = bad ? vzTone(t.alt) : null;
  const sc = vzToneScores().find(x => x.sid === `tone:${t.id}`);
  const n = vzToneData().practiced[t.id] || 0;
  const lab = { tono: "Tono", melodia: "Melodía", volumen: "Volumen", velocidad: "Velocidad", finales: "Finales", pausas: "Pausas" };
  const gl = { cejas: "Cejas", ojos: "Ojos", boca: "Boca", cabeza: "Cabeza y cuerpo" };
  body.innerHTML = `
    <div class="card">
      <div class="ai-quick vz-tone-pick">${VZ_TONES.map(x => `<button class="chip ${x.id === t.id ? "selected" : ""} ${x.fam === "aleja" ? "vz-chip-bad" : ""}" data-vzpick="${x.id}">${esc(x.name)}</button>`).join("")}</div>
    </div>
    <div class="card vz-tone-detail ${bad ? "vz-tone-bad" : ""}">
      <div class="vz-tone-top">
        <div class="vz-faces-pair">
          <figure>${vzFaceSvg("neutral", { size: 96, label: "Cara neutra" })}<figcaption>Neutra</figcaption></figure>
          <span class="vz-arrow">→</span>
          <figure>${vzFaceSvg(t.id, { size: 150, label: t.name })}<figcaption>${esc(t.name)}</figcaption></figure>
        </div>
        <div>
          <span class="level-pill">${esc(VZ_TONE_FAMS.find(f => f.id === t.fam)?.name || "")}${n ? ` · practicado ${n}` : ""}</span>
          <h2>${esc(t.name)}</h2>
          <p><b>${bad ? "Qué provoca en el otro" : "Qué tiende a despertar en el otro"}:</b> ${esc(t.emo)}</p>
          <p><b>${bad ? "De dónde sale" : "Desde dónde lo haces"}:</b> ${esc(t.inner)}</p>
          ${bad && alt ? `<p class="vz-ok">${ico("repeat")} <b>Qué hacer en su lugar:</b> pasa al tono <button class="link-btn" data-vzpick="${alt.id}">${esc(alt.name)}</button>.</p>` : ""}
          <p class="muted small">${ico("ai_lab")} Evidencia: ${esc(t.ev)}</p>
        </div>
      </div>
      <div class="grid-2">
        <div>
          <h4>${ico("sound")} Cómo suena</h4>
          <ul class="vz-dl">${Object.entries(t.sound).map(([k, v]) => `<li><b>${lab[k]}:</b> ${esc(v)}</li>`).join("")}</ul>
        </div>
        <div>
          <h4>${ico("se_sight")} ${bad ? "Cómo se ve (para reconocerlo)" : "Gestos de la cara"}</h4>
          <ul class="vz-dl">${Object.entries(t.gest).map(([k, v]) => `<li><b>${gl[k]}:</b> ${esc(v)}</li>`).join("")}</ul>
          ${t.cue ? `<p class="small"><b>${ico("sparkles")} Cómo provocarlo de verdad (no actuarlo):</b> ${esc(t.cue)}</p>` : ""}
        </div>
      </div>
      ${t.use.length ? `<div class="grid-2">
        <div><h4>${ico("check")} Cuándo usarlo</h4><ul>${t.use.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div><h4>${ico("warning")} Cuándo no</h4><ul>${t.avoid.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      </div>` : ""}
    </div>
    ${sc ? `<div class="card"><h3>${ico("sound")} Partitura del tono</h3>${vzLegendHtml()}${vzScoreHtml(sc.score, sc.sid)}</div>` : ""}
    ${t.prof && !bad ? `<div class="card" id="vz-tone-rec">
      <h3>${ico("se_hearing")} Grábate en este tono</h3>
      <p class="muted small">Pon la cara del avatar, di la frase de la partitura dos o tres veces (o habla libre 15–30 segundos) y pulsa «Parar». Te digo cuánto se parece tu voz a este tono y qué ajustar. El audio se analiza aquí y no se guarda.</p>
      <div class="row-actions"><button class="btn-primary" id="vz-tone-go">${ico("se_hearing")} Grabar</button><span class="muted small" id="vz-tone-time"></span></div>
      <div id="vz-tone-out"></div>
    </div>` : ""}
    <div class="row-actions">
      ${t.mod ? `<button class="btn-secondary btn-sm" data-vzmod="${t.mod}">${ico("scroll")} Ver la técnica</button>` : ""}
      <button class="btn-secondary btn-sm" id="vz-tone-mirror">${ico("se_sight")} Practicar la cara en el espejo</button>
      <button class="btn-primary btn-sm" id="vz-tone-done">${ico("check")} Lo practiqué</button>
    </div>`;
  body.querySelectorAll("[data-vzpick]").forEach(b => { b.onclick = () => { sfx("click"); vzHush(); state.vzToneSel = b.dataset.vzpick; vzTonesDetail(body); }; });
  body.querySelectorAll("[data-vzmod]").forEach(b => { b.onclick = () => go("module", { activeModuleId: b.dataset.vzmod, expandedPillar: "voice" }); });
  body.querySelector("#vz-tone-mirror").onclick = () => { state.vzToneView = "mirror"; state.vzMirrorTone = t.id; vzPaintTones(); };
  body.querySelector("#vz-tone-done").onclick = async (e) => { await vzTonePracticed(t.id, e.currentTarget); vzTonesDetail(body); };
  vzBindScores(body);
  const go2 = body.querySelector("#vz-tone-go");
  if (go2) go2.onclick = () => vzToneRecord(t, body);
}

async function vzTonePracticed(id, el) {
  const T = vzToneData();
  T.practiced[id] = (T.practiced[id] || 0) + 1;
  track("voice");
  reward(true, el, { base: 15 });
  await persistProgress();
  toast("Tono practicado", `${vzTone(id)?.name || ""} · +XP`, "quest", "ng_tonality_change");
}

function vzToneRecord(t, body) {
  const btn = body.querySelector("#vz-tone-go"), out = body.querySelector("#vz-tone-out"), tm = body.querySelector("#vz-tone-time");
  if (VZ.live) { vzMicStop(); return; }
  out.innerHTML = "";
  vzMicStart({
    maxSec: 60,
    onFrame: (f) => { tm.textContent = `${Math.floor(f.t)} s`; },
    onStop: () => {
      btn.innerHTML = `${ico("se_hearing")} Grabar otra vez`; btn.classList.remove("vz-recording"); tm.textContent = "";
      const m = vzSummarize(VZ.frames);
      if (m.error) { out.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(m.error)}</p>`; return; }
      vzToneReport(t, m, out);
    }
  }).then(() => { btn.innerHTML = `${ico("check")} Parar y comparar`; btn.classList.add("vz-recording"); })
    .catch(e => { out.innerHTML = `<p class="ai-err">${ico("warning")} ${esc(vzMicError(e))}</p>`; });
}

function vzToneReport(t, m, out) {
  const base = vzBaseSt();
  const res = vzToneDist(m, t, base);
  const tips = vzToneTips(m, t, res);
  const others = VZ_TONES.filter(x => x.prof && x.id !== t.id).map(x => ({ x, s: vzToneDist(m, x, base).sim })).sort((a, b) => b.s - a.s).slice(0, 2);
  const T = vzToneData();
  T.takes.push({ d: today(), tone: t.id, sim: res.sim, wpm: Math.round(m.wpm), range: +(m.range || 0).toFixed(1), hz: Math.round(m.hz) || null });
  T.takes = T.takes.slice(-40);
  T.practiced[t.id] = (T.practiced[t.id] || 0) + 1;
  track("voice");
  persistProgress();
  const col = res.sim >= 75 ? "var(--ok)" : res.sim >= 50 ? "var(--accent)" : "var(--warn)";
  out.innerHTML = `
    <div class="vz-score-big"><div class="ring" style="--p:${res.sim};--ring-c:${col}"><span>${res.sim}</span></div>
      <div><b>Parecido con «${esc(t.name)}»</b><p class="muted small">≈ ${Math.round(m.wpm)} palabras/min · melodía ${vzFmt(m.range, 1)} semitonos · ${vzPctTxt(m.fallR)} finales bajan · ${vzFmt(m.ppm, 1)} pausas/min</p></div></div>
    ${tips.length ? `<h4>${ico("target")} Qué ajustar</h4><ol class="vz-top">${tips.slice(0, 4).map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : `<p class="vz-ok">${ico("medal")} Tu voz encaja con este tono. Ahora pruébalo en una conversación real.</p>`}
    <p class="small">También se parece a: ${others.map(o => `<b>${esc(o.x.name)}</b> (${o.s} %)`).join(" · ")}</p>
    ${VZ.audioUrl ? `<audio controls src="${VZ.audioUrl}"></audio>` : ""}
    <p class="muted small">Recuerda que la emoción también va en la cara y en el timbre. Escúchate: ¿se oye la sonrisa (o la seriedad) que buscabas?${base == null ? " Haz alguna toma más en el Analizador para que pueda comparar tu tono con tu voz habitual." : ""}</p>`;
}

/* Espejo: la cámara en vivo al lado del avatar (nada se graba ni se envía). */
function vzTonesMirror(body) {
  const pool = VZ_TONES.filter(t => t.fam !== "aleja");
  const t = vzTone(state.vzMirrorTone) || pool[0];
  body.innerHTML = `
    <div class="card">
      <h3>${ico("se_sight")} Espejo de expresiones</h3>
      <p class="muted small">Copia la cara del avatar mirándote en la cámara, mantenla 5 segundos y di la frase del tono con esa cara. La imagen solo se ve en tu pantalla: no se graba ni se envía. Si no quieres usar la cámara, hazlo frente a un espejo.</p>
      <div class="ai-quick">${pool.map(x => `<button class="chip ${x.id === t.id ? "selected" : ""}" data-vzmir="${x.id}">${esc(x.name)}</button>`).join("")}</div>
      <div class="vz-mirror">
        <figure>${vzFaceSvg(t.id, { size: 220, label: t.name })}<figcaption>${esc(t.name)}</figcaption></figure>
        <div class="vz-cam-box"><video id="vz-cam" autoplay muted playsinline></video><canvas id="vz-snap" hidden></canvas><p class="muted small" id="vz-cam-msg">Cámara apagada.</p></div>
      </div>
      <div class="row-actions">
        <button class="btn-primary" id="vz-cam-on">${ico("se_sight")} Encender cámara</button>
        <button class="btn-secondary" id="vz-cam-hold">${ico("stopwatch")} Mantener 5 s</button>
        <button class="btn-secondary" id="vz-cam-snap">${ico("sparkles")} Congelar para comparar</button>
        <button class="btn-secondary" id="vz-cam-next">${ico("repeat")} Otra cara al azar</button>
      </div>
      <h4>${ico("check")} Revisa</h4>
      <ul class="vz-checks">${Object.entries(t.gest).map(([k, v]) => `<li><label><input type="checkbox"> <b>${{ cejas: "Cejas", ojos: "Ojos", boca: "Boca", cabeza: "Cabeza y cuerpo" }[k]}:</b> ${esc(v)}</label></li>`).join("")}</ul>
      ${t.spec ? `<p class="small"><b>Frase:</b> «${esc(vzParseSpec(t.spec).map(s => s.t).join(" … "))}»</p>` : ""}
      <p class="small"><b>${ico("sparkles")} Truco:</b> ${esc(t.cue || "")}</p>
      <div class="row-actions"><button class="btn-primary btn-sm" id="vz-mir-done">${ico("check")} Lo practiqué</button></div>
    </div>`;
  body.querySelectorAll("[data-vzmir]").forEach(b => { b.onclick = () => { state.vzMirrorTone = b.dataset.vzmir; const on = !!VZT.cam; vzTonesMirror(body); if (on) body.querySelector("#vz-cam-on").click(); }; });
  const video = body.querySelector("#vz-cam"), msg = body.querySelector("#vz-cam-msg");
  body.querySelector("#vz-cam-on").onclick = async () => {
    try {
      if (!VZT.cam) VZT.cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 }, audio: false });
      video.srcObject = VZT.cam; msg.textContent = "";
    } catch (e) { msg.textContent = "No pude abrir la cámara. Permítela en el candado de la barra de direcciones o usa un espejo."; }
  };
  body.querySelector("#vz-cam-hold").onclick = (e) => {
    const b = e.currentTarget; let k = 5; b.disabled = true;
    const tick = () => { b.innerHTML = `${ico("stopwatch")} ${k} s`; if (k-- > 0) VZ.karaoke = setTimeout(tick, 1000); else { b.disabled = false; b.innerHTML = `${ico("stopwatch")} Mantener 5 s`; sfx("ok"); } };
    tick();
  };
  body.querySelector("#vz-cam-snap").onclick = () => {
    if (!VZT.cam || !video.videoWidth) { msg.textContent = "Enciende primero la cámara."; return; }
    const c = body.querySelector("#vz-snap");
    c.width = video.videoWidth; c.height = video.videoHeight;
    const g = c.getContext("2d"); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(video, 0, 0);
    c.hidden = false; video.hidden = true;
    msg.innerHTML = `<button class="link-btn" id="vz-unsnap">Volver a la cámara en vivo</button>`;
    body.querySelector("#vz-unsnap").onclick = () => { c.hidden = true; video.hidden = false; msg.textContent = ""; };
  };
  body.querySelector("#vz-cam-next").onclick = () => { const o = pool.filter(x => x.id !== t.id); state.vzMirrorTone = o[Math.floor(Math.random() * o.length)].id; const on = !!VZT.cam; vzTonesMirror(body); if (on) body.querySelector("#vz-cam-on").click(); };
  body.querySelector("#vz-mir-done").onclick = (e) => vzTonePracticed(t.id, e.currentTarget);
}

/* Juegos */
function vzTonesGames(body) {
  const G = vzToneData().games;
  const g = state.vzGame || "face";
  const games = [["face", "se_sight", "Lee la cara"], ["sit", "compass", "¿Qué tono pide?"], ["three", "repeat", "Misma frase, tres tonos"]];
  body.innerHTML = `
    <div class="card">
      <div class="ai-quick">${games.map(([id, ic, label]) => `<button class="chip ${id === g ? "selected" : ""}" data-vzg="${id}">${ico(ic)} ${esc(label)}${G[id]?.best ? ` · récord ${G[id].best}` : ""}</button>`).join("")}</div>
      <div id="vz-game"></div>
    </div>`;
  body.querySelectorAll("[data-vzg]").forEach(b => { b.onclick = () => { vzHush(); state.vzGame = b.dataset.vzg; state.vzStreak = 0; vzTonesGames(body); }; });
  const host = body.querySelector("#vz-game");
  ({ face: vzGameFace, sit: vzGameSit, three: vzGameThree })[g](host);
}

function vzShuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

function vzGameRecord(id, streak) {
  const G = vzToneData().games;
  G[id] = G[id] || { best: 0, plays: 0 };
  G[id].plays += 1;
  if (streak > G[id].best) G[id].best = streak;
  saveSoon();
}

function vzGameFace(host) {
  const t = vzShuffle(VZ_TONES)[0];
  const opts = vzShuffle([t, ...vzShuffle(VZ_TONES.filter(x => x.id !== t.id && x.id !== t.alt)).slice(0, 3)]);
  const streak = state.vzStreak || 0;
  host.innerHTML = `
    <p class="muted small">¿Qué tono acompaña esta cara? Fíjate en las cejas, los ojos (¿llega la sonrisa a los ojos?), la boca y la cabeza. Racha: <b>${streak}</b></p>
    <div class="vz-game-face">${vzFaceSvg(t.id, { size: 170, label: "¿Qué tono es?" })}</div>
    <div class="vz-game-opts">${opts.map(o => `<button class="btn-secondary" data-ans="${o.id}">${esc(o.name)}</button>`).join("")}</div>
    <div id="vz-game-fb"></div>`;
  host.querySelectorAll("[data-ans]").forEach(b => {
    b.onclick = () => {
      const ok = b.dataset.ans === t.id;
      host.querySelectorAll("[data-ans]").forEach(x => { x.disabled = true; if (x.dataset.ans === t.id) x.classList.add("vz-right"); });
      if (!ok) b.classList.add("vz-wrong");
      state.vzStreak = ok ? streak + 1 : 0;
      vzGameRecord("face", ok ? streak + 1 : streak);
      sfx(ok ? "success" : "error");
      if (ok) reward(true, b, { base: 5 });
      host.querySelector("#vz-game-fb").innerHTML = `
        <p class="${ok ? "vz-ok" : "vz-bad"}">${ico(ok ? "check" : "warning")} ${ok ? `¡Bien! Es «${esc(t.name)}».` : `Era «${esc(t.name)}».`}</p>
        <p class="small"><b>Cejas:</b> ${esc(t.gest.cejas)} · <b>Ojos:</b> ${esc(t.gest.ojos)} · <b>Boca:</b> ${esc(t.gest.boca)}</p>
        <p class="small"><b>Despierta:</b> ${esc(t.emo)}</p>
        <div class="row-actions"><button class="btn-primary btn-sm" id="vz-next">${ico("repeat")} Otra</button><button class="btn-secondary btn-sm" data-vztone="${t.id}">Ver el tono</button></div>`;
      host.querySelector("#vz-next").onclick = () => vzGameFace(host);
      host.querySelector("[data-vztone]").onclick = () => { state.vzToneSel = t.id; state.vzToneView = "detail"; vzPaintTones(); };
    };
  });
}

function vzGameSit(host) {
  const it = vzShuffle(VZ_TONE_SITS)[0];
  const t = vzTone(it.t);
  const others = vzShuffle(VZ_TONES.filter(x => x.fam !== "aleja" && x.fam !== t.fam)).slice(0, 2);
  const badOne = vzShuffle(VZ_TONES.filter(x => x.fam === "aleja"))[0];
  const opts = vzShuffle([t, ...others, badOne]);
  const streak = state.vzStreak || 0;
  host.innerHTML = `
    <p class="muted small">Elige el tono que mejor funciona. Racha: <b>${streak}</b></p>
    <p class="vz-sit">${ico("compass")} ${esc(it.s)}</p>
    <div class="vz-game-opts vz-game-opts-faces">${opts.map(o => `<button class="btn-secondary" data-ans="${o.id}">${vzFaceSvg(o.id, { size: 54, label: o.name })}<span>${esc(o.name)}</span></button>`).join("")}</div>
    <div id="vz-game-fb"></div>`;
  host.querySelectorAll("[data-ans]").forEach(b => {
    b.onclick = () => {
      const ok = b.dataset.ans === t.id;
      host.querySelectorAll("[data-ans]").forEach(x => { x.disabled = true; if (x.dataset.ans === t.id) x.classList.add("vz-right"); });
      if (!ok) b.classList.add("vz-wrong");
      state.vzStreak = ok ? streak + 1 : 0;
      vzGameRecord("sit", ok ? streak + 1 : streak);
      sfx(ok ? "success" : "error");
      if (ok) reward(true, b, { base: 5 });
      const picked = vzTone(b.dataset.ans);
      host.querySelector("#vz-game-fb").innerHTML = `
        <p class="${ok ? "vz-ok" : "vz-bad"}">${ico(ok ? "check" : "warning")} ${ok ? "¡Bien!" : `Mejor «${esc(t.name)}».`} ${esc(it.why)}</p>
        ${!ok && picked.fam === "aleja" ? `<p class="small">«${esc(picked.name)}» provoca: ${esc(picked.emo)}</p>` : ""}
        <div class="row-actions"><button class="btn-primary btn-sm" id="vz-next">${ico("repeat")} Otra</button></div>`;
      host.querySelector("#vz-next").onclick = () => vzGameSit(host);
    };
  });
}

/* Misma frase en tres tonos: el analizador comprueba que de verdad suenan distintos. */
function vzGameThree(host) {
  const k = state.vzThreeIdx ?? 0;
  const set = VZ_THREE[k % VZ_THREE.length];
  state.vzThree = state.vzThree && state.vzThree.k === k ? state.vzThree : { k, takes: {} };
  const R = state.vzThree.takes;
  host.innerHTML = `
    <p class="muted small">Di la misma frase en tres tonos. En cada uno, pon la cara del avatar y repite la frase tres veces seguidas (unos 8 segundos). Al final comparo las tres tomas para ver si de verdad suenan distintas: velocidad, melodía y tono.</p>
    <p class="vz-sit">«${esc(set.phrase)}» <button class="link-btn" id="vz-three-other">Otra frase</button></p>
    <div class="vz-three">${set.tones.map(id => { const t = vzTone(id); const r = R[id]; return `
      <div class="vz-three-col">
        ${vzFaceSvg(id, { size: 80, label: t.name })}
        <b>${esc(t.name)}</b>
        <small class="muted">${esc(t.sound.velocidad)} · ${esc(t.sound.tono)}</small>
        <button class="btn-secondary btn-sm" data-vz3="${id}">${ico("se_hearing")} ${r ? "Repetir" : "Grabar"}</button>
        <small>${r ? (r.error ? esc(r.error) : `≈ ${Math.round(r.wpm)} ppm · ${vzFmt(r.range, 1)} st · ${Math.round(r.hz) || "?"} Hz`) : ""}</small>
      </div>`; }).join("")}</div>
    <div id="vz-three-out"></div>`;
  host.querySelector("#vz-three-other").onclick = () => { state.vzThreeIdx = k + 1; vzGameThree(host); };
  host.querySelectorAll("[data-vz3]").forEach(b => {
    b.onclick = () => {
      if (VZ.live) { vzMicStop(); return; }
      const id = b.dataset.vz3;
      vzMicStart({
        maxSec: 15,
        onStop: () => {
          const m = vzSummarize(VZ.frames);
          R[id] = m.error ? { error: m.error } : m;
          vzGameThree(host);
        }
      }).then(() => { b.innerHTML = `${ico("check")} Parar`; b.classList.add("vz-recording"); })
        .catch(e => { host.querySelector("#vz-three-out").innerHTML = `<p class="ai-err">${ico("warning")} ${esc(vzMicError(e))}</p>`; });
    };
  });
  const got = set.tones.filter(id => R[id] && !R[id].error);
  if (got.length === 3) {
    const c = (id) => { const P = vzTone(id).prof; return { wpm: (P.wpm[0] + P.wpm[1]) / 2, st: (P.st[0] + P.st[1]) / 2, rel: P.rel ? (P.rel[0] + P.rel[1]) / 2 : 0 }; };
    const val = (id) => ({ wpm: R[id].wpm, st: R[id].range, rel: Number.isFinite(R[id].hz) ? vzSt(R[id].hz) : NaN });
    const feats = [["wpm", "velocidad", 15], ["st", "melodía", 3], ["rel", "tono", 1.5]];
    const checks = [];
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
      const a = set.tones[i], b2 = set.tones[j];
      feats.forEach(([f, name, min]) => {
        const want = c(a)[f] - c(b2)[f];
        if (Math.abs(want) < min) return;
        const got2 = val(a)[f] - val(b2)[f];
        if (!Number.isFinite(got2)) return;
        const hi = want > 0 ? a : b2, lo = want > 0 ? b2 : a;
        const word = { wpm: "más rápido", st: "con más melodía", rel: "más agudo" }[f];
        checks.push({ ok: Math.sign(got2) === Math.sign(want), txt: `«${vzTone(hi).name}» ${word} que «${vzTone(lo).name}»` });
      });
    }
    const hits = checks.filter(x => x.ok).length;
    const pct = checks.length ? Math.round(100 * hits / checks.length) : 0;
    vzGameRecord("three", hits);
    host.querySelector("#vz-three-out").innerHTML = `
      <h4>${ico("target")} ¿Suenan distintos? ${pct} %</h4>
      <ul class="vz-compare">${checks.map(x => `<li class="${x.ok ? "vz-ok" : "vz-bad"}">${ico(x.ok ? "check" : "warning")} ${esc(x.txt)}</li>`).join("")}</ul>
      <p class="muted small">${pct >= 70 ? "Tu voz cambia de verdad con el tono: eso es control vocal." : "Exagera más las diferencias: velocidad, altura y melodía. Ensaya exagerando y luego vuelve a un punto natural."}</p>`;
    if (pct >= 70 && !state.vzThree.rewarded) { state.vzThree.rewarded = true; track("voice"); reward(true, host.querySelector("#vz-three-out"), { base: 25 }); persistProgress(); }
  }
}

/* Guía: lo esencial y la evidencia */
function vzTonesGuide(body) {
  body.innerHTML = `
    <div class="card vz-guide-card">
      <h3>${ico("scroll")} Cómo funciona: voz, cara y emoción</h3>
      <ol>
        <li><b>Primero el estado, luego el contenido.</b> La gente decide sobre todo por cómo se siente, y luego lo justifica con razones. Antes de dar un argumento, crea el clima emocional con el tono adecuado.</li>
        <li><b>Las emociones se contagian.</b> Tendemos a imitar sin darnos cuenta la cara, la postura y el tono de quien nos habla, y con eso parte de su emoción. Tu calma calma; tu prisa acelera.</li>
        <li><b>La cara cambia la voz.</b> Sonreír acorta el tracto vocal y la voz suena más brillante y amable; se oye incluso por teléfono. Fruncir el ceño o apretar la mandíbula la endurece.</li>
        <li><b>Cuatro palancas por emoción.</b> Alegría y entusiasmo: más rápido, más agudo, más melodía y volumen. Tristeza y calma: más lento, más grave, menos melodía y volumen. Ira: fuerte, rápido y con ataques bruscos. Ternura: suave, lenta y grave.</li>
        <li><b>Congruencia.</b> Cuando el tono, la cara y las palabras dicen lo mismo, el mensaje es creíble. Si chocan (decir «tranquilo» con prisa o sonreír al dar una mala noticia), la gente cree más al tono y a la cara que a la palabra.</li>
        <li><b>La sonrisa que llega a los ojos.</b> En la sonrisa sincera se elevan las mejillas y aparecen arrugas junto a los ojos; la de cortesía solo mueve la boca y se apaga de golpe. No la finjas: provócala pensando en algo que te alegre de verdad.</li>
        <li><b>Cambia de tono a tiempo.</b> Una conversación persuasiva suele pasar por varios tonos: cálido para abrir, curioso para descubrir, serio o compasivo para el problema, entusiasta para la solución y firme para cerrar.</li>
        <li><b>Calibra.</b> Observa la reacción (cara, postura, respuestas) y ajusta. Si el otro se cierra, baja intensidad y vuelve a un tono cálido o calmado.</li>
      </ol>
      <h4>${ico("ai_lab")} Qué dice la evidencia (y qué no)</h4>
      <ul>
        <li><b>N2:</b> las emociones básicas se reconocen en la voz bastante por encima del azar y entre culturas, aunque no siempre.</li>
        <li><b>N2:</b> la sonrisa se oye en la voz y el contagio emocional (imitar caras y voces) está bien documentado.</li>
        <li><b>N2:</b> ciertas configuraciones de la cara (la sorpresa, la sonrisa sincera) se leen de forma parecida en muchas culturas; pero una cara <i>no</i> es una prueba de lo que alguien siente: el contexto cambia mucho la lectura.</li>
        <li><b>N3:</b> poner una cara cambia un poco cómo te sientes (efecto pequeño y discutido). Úsalo como ayuda, no como truco.</li>
        <li><b>N4 (no es cierto):</b> que el 93 % de la comunicación es no verbal (mal uso del estudio de Mehrabian), que exista una voz «mágica» que obliga a obedecer o que el ritmo entre en el inconsciente sin filtro.</li>
      </ul>
      <h4>${ico("cl_ethics")} Ética</h4>
      <p class="small">Estos tonos sirven para comunicar mejor lo que piensas y sientes, no para fingir emociones con las que engañar o presionar a personas vulnerables. La voz hipnótica, solo con permiso y nunca con alguien que conduce. Si notas ronquera más de 2 o 3 semanas, consulta a un otorrino o a un logopeda.</p>
    </div>`;
}
