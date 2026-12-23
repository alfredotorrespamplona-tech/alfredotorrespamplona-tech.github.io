// v97: el módulo de Pronunciación. Aquí solo la lógica y el material (se prueba con node); las pantallas están en
// pronunciacionscreen.js. No gasta tokens: compara lo que usted quiso decir con lo que entendió el reconocedor
// (Whisper con la clave de Groq, o el del teléfono) y, en cada palabra que no salió, busca el sonido que la tumbó.
//   1. Nota por sonido: cada palabra en verde, ámbar o rojo, con el sonido exacto que falló («th», «v/b», «sh/ch»…).
//   2. Pares mínimos: los 13 grupos de «Sonidos parecidos» (practica.js), dentro del módulo.
//   3. Prueba de pronunciación con porcentaje y su evolución semana a semana.
//   4. Acento de la palabra (PHOtograph / phoTOgraphy) y entonación (la frase sube o baja).
//   5. Escucharse: su voz y enseguida la nativa.
//   6. Plan del día según los sonidos que más le fallan (va también en el desafío diario).
//   7. Diccionario: cualquier palabra, con sus sonidos difíciles, su acento y su nota.
//   8. Situaciones reales con nota al final, y la nota de pronunciación de cada charla.
import { tokens, similarity } from './pronounce.js';
import { PAIR_GROUPS, groupScore } from './practica.js';
import { malo, sonidoDeFono } from './fonemas.js';

// ------------------------------------------------------------------------------------------------
// Los sonidos que más cuestan a quien habla español. clave(palabra) dice cómo suena ese punto de la palabra
// ('' = la palabra no tiene ese sonido). Si lo que se oyó da otra clave, ese sonido es el que falló.
// grupo = el grupo de pares mínimos con que se entrena.
// ------------------------------------------------------------------------------------------------
const TH_VOZ = new Set(['the', 'this', 'that', 'these', 'those', 'they', 'them', 'their', 'theirs', 'there', 'then', 'than',
  'though', 'thus', 'with', 'without', 'within', 'mother', 'father', 'brother', 'other', 'another', 'others', 'weather',
  'whether', 'together', 'rather', 'either', 'neither', 'clothes', 'breathe', 'bathe', 'smooth', 'themselves', 'therefore', 'further']);
const H_MUDA = /^(hour|honest|honor|honour|heir)/;
// «i» corta aunque termine en «e» muda (live no es «laiv»).
const I_CORTA = new Set(['live', 'lives', 'lived', 'give', 'gives', 'given', 'forgive', 'river', 'city', 'women', 'minute', 'pretty', 'village', 'visit', 'busy']);
const Z_SUENA = new Set(['is', 'was', 'his', 'has', 'as', 'does', 'these', 'those', 'because', 'easy', 'busy', 'music', 'visit', 'reason', 'season', 'cousin', 'present', 'result', 'example', 'exam', 'exactly', 'please', 'choose', 'lose', 'news', 'always', 'reasons', 'business', 'husband', 'thousand', 'design']);

export const SONIDOS = [
  { id: 'th', label: '«th» soplando', grupo: 'th-t', clave: w => (w.includes('th') && !TH_VOZ.has(w) ? 'th' : ''),
    consejo: 'Saque un poquito la punta de la lengua entre los dientes y sople, sin voz: three, think, thank. No es «t» ni «s».' },
  { id: 'dh', label: '«th» con voz', grupo: 'th-d', clave: w => (TH_VOZ.has(w) ? 'dh' : ''),
    consejo: 'La lengua entre los dientes, como en «th», pero con voz (que vibre): the, this, they, mother. No es «d».' },
  { id: 'v', label: '«v / b»', grupo: 'b-v', clave: w => (w.includes('v') ? 'v' : ''),
    consejo: 'La «v» en inglés se hace con los dientes de arriba sobre el labio de abajo, y vibra: very, have. La «b» junta los labios.' },
  { id: 'sh', label: '«sh / ch»', grupo: 'sh-ch', clave: w => (/sh|tion|sion|ssure|sure/.test(w) ? 'sh' : /ch/.test(w) && !/sch|chem|chr|chara|chor|ache|stomach|tech|mechan/.test(w) ? 'ch' : ''),
    consejo: '«sh» es como mandar a callar, un soplido largo y suave: she, nation. «ch» es un golpe corto, como en «chico»: chair, watch.' },
  { id: 'j', label: '«j / y»', grupo: 'j-y', clave: w => (/^j|dg|^g[ei]|[^n]ge$/.test(w) ? 'j' : /^y[aeiou]/.test(w) ? 'y' : ''),
    consejo: 'La «j» inglesa es como «ch» pero con voz: job, page. La «y» es suave, sin apretar: yes, you (no «llou»).' },
  { id: 'h', label: '«h» aspirada', grupo: 'h', clave: w => (/^h/.test(w) && !H_MUDA.test(w) ? 'h' : ''),
    consejo: 'La «h» es solo aire, como empañar un vidrio: hello, house. Suave, no como la «j» española.' },
  { id: 'z', label: '«z» con zumbido', grupo: 's-z', clave: w => (w.includes('z') || Z_SUENA.has(w) ? 'z' : ''),
    consejo: 'Esa «s» en realidad zumba, como una abeja: is, was, easy, prize. Ponga la mano en el cuello: debe vibrar.' },
  { id: 'sp', label: '«s» inicial (sp, st, sc)', grupo: '', clave: w => (/^s[ptkcmnlw]/.test(w) ? 's' + w[1] : ''),
    consejo: 'No diga «e» antes: es «school», no «eschool»; «Spain», no «España». Empiece con la «s» ya sonando: ssss-pain.' },
  { id: 'ed', label: '«-ed» del pasado', grupo: 'ed', clave: w => (/[a-z]{2,}ed$/.test(w) && !/(need|seed|feed|speed|red|bed|shed|bleed|indeed)$/.test(w) ? 'ed' : ''),
    consejo: 'El pasado casi nunca suena «-ed»: worked = «workt», played = «pleid». Solo suena «-id» después de t o d: wanted, needed.' },
  { id: 'ii', label: '«i» corta o larga', grupo: 'i-ii', clave: w => (/ee|ea|ie(?!w)/.test(w) ? 'larga' : /i[bcdfgklmnpstvxz](?![aeiouy])/.test(w) || I_CORTA.has(w) ? 'corta' : ''),
    consejo: 'La «i» corta es floja, casi «e»: ship, live. La larga se estira sonriendo: sheep, leave. Si las dice igual, cambia la palabra.' },
  { id: 'er', label: '«er / ir / ur»', grupo: 'er-or', clave: w => (/(ir|(?<!o)ur)(?![aeiouyr])|ear[nl]|earch|^wor|[^aeiou]er(?![aeiouyr])/.test(w) ? 'er' : ''),
    consejo: 'Ni «e» ni «o»: la boca casi quieta y la lengua hacia atrás, «errr»: work, bird, first, nurse.' },
  { id: 'uh', label: '«u» floja (cut)', grupo: 'a-uh', clave: w => (/^[^aeiou]*u[bcdfgklmnpst]{1,2}$|^(love|money|come|some|son|done|one|mother|brother|other|nothing|enough|young|cousin|does|month|front)/.test(w) ? 'uh' : ''),
    consejo: 'Esa «u» suena como una «a» corta y floja, con la boca medio cerrada: cut, but, love, money. No es «u» española.' },
  { id: 'ae', label: '«a» abierta (cat)', grupo: 'a-uh', clave: w => (/^[^aeiou]*a[bcdfgklmnpstx]{1,2}$/.test(w) && !/al{1,2}$/.test(w) ? 'ae' : ''),
    consejo: 'Abra mucho la boca, entre «a» y «e», como al decir «ah» con una sonrisa: cat, bad, hand, have.' },
  { id: 'fin', label: 'finales (-st, -nd, -ks)', grupo: '', clave: w => (/[^aeiouy'][stdkz]$/.test(w) && w.length > 2 && !/(ed|ss)$/.test(w) ? 'fin' : ''),
    consejo: 'No se coma el final: first (no «firs»), hand (no «han»), works (no «work»). La última consonante también se oye.' },
];
export const sonidoById = id => SONIDOS.find(s => s.id === id);

// Los sonidos difíciles que tiene una palabra (en orden de importancia).
export function sonidosDe(palabra) {
  const w = tokens(palabra)[0] || '';
  return w ? SONIDOS.filter(s => s.clave(w)).map(s => s.id) : [];
}

// Qué sonido tumbó la palabra. Si se oyó la palabra sin su final (works → work), el final; si no, el primero cuya
// clave cambia entre lo que quiso decir y lo que se oyó, o el que aparece de más en lo oído (berry → very: la «v»).
// Si no se oyó nada parecido, el primero de los difíciles que tiene. null si la palabra no tiene ninguno.
export function sonidoFallado(objetivo, oido = '') {
  const w = tokens(objetivo)[0] || '', x = tokens(oido)[0] || '';
  const suyos = SONIDOS.filter(s => s.clave(w));
  if (x) {
    if (x.length < w.length && w.startsWith(x) && x.length >= 2) return sonidoById('ed').clave(w) ? 'ed' : 'fin';
    const roto = suyos.find(s => s.clave(w) !== s.clave(x)); if (roto) return roto.id;
    const otro = SONIDOS.find(s => s.grupo && s.clave(x) && !s.clave(w)); if (otro) return otro.id;
  }
  return suyos.length ? suyos[0].id : null;
}

// ------------------------------------------------------------------------------------------------
// v98: lo que el reconocedor escribe distinto aunque usted lo dijo bien. Sin esto, «3» por «three», «It's» por
// «It is» o «there» por «their» salían en rojo.
// ------------------------------------------------------------------------------------------------
// Suenan igual: el reconocedor elige una al azar.
const HOMOFONOS = [
  'their there theyre', 'to two too', 'for four fore', 'right write', 'here hear', 'by buy bye', 'know no', 'knew new',
  'see sea', 'i eye', 'would wood', 'your youre', 'its it\'s', 'one won', 'hour our', 'ate eight', 'weak week', 'meat meet',
  'son sun', 'flour flower', 'wear where', 'whether weather', 'piece peace', 'break brake', 'mail male', 'sale sail',
  'pair pear', 'plain plane', 'road rode', 'whole hole', 'wait weight', 'way weigh', 'tail tale', 'blue blew', 'dear deer',
  'fair fare', 'hi high', 'not knot', 'night knight', 'allowed aloud', 'cell sell', 'cent scent sent', 'grate great',
  'heal heel', 'herd heard', 'hire higher', 'in inn', 'made maid', 'passed past', 'rain reign', 'role roll', 'sight site cite',
  'some sum', 'stair stare', 'steal steel', 'threw through', 'waist waste', 'which witch', 'whos whose', 'be bee', 'or oar',
  'seen scene', 'so sew', 'tea tee', 'won\'t wont', 'we\'ll wheel', 'aisle isle i\'ll', 'ant aunt', 'band banned', 'board bored',
];
const HOMO = new Map();
for (const g of HOMOFONOS) for (const w of g.split(' ')) HOMO.set(w, g.split(' ')[0]);
HOMO.set('they\'re', 'their'); HOMO.set('you\'re', 'your'); HOMO.set('who\'s', 'whos');
// La misma palabra escrita de otra forma (inglés británico, abreviaturas).
const VARIANTES = { ok: 'okay', alright: 'allright', colour: 'color', colours: 'colors', favourite: 'favorite', favour: 'favor',
  honour: 'honor', neighbour: 'neighbor', neighbours: 'neighbors', centre: 'center', theatre: 'theater', metre: 'meter',
  litre: 'liter', realise: 'realize', organise: 'organize', apologise: 'apologize', travelling: 'traveling', travelled: 'traveled',
  cancelled: 'canceled', grey: 'gray', programme: 'program', cheque: 'check', mr: 'mister', mrs: 'missus', dr: 'doctor', mum: 'mom' };
// Contracciones: «I'm» vale lo mismo que «I am» (y «gonna» que «going to»).
const CONTRAE = { "i'm": 'iam', "you're": 'youare', "we're": 'weare', "they're": 'theyare', "he's": 'heis hehas', "she's": 'sheis shehas',
  "it's": 'itis ithas', "that's": 'thatis', "there's": 'thereis', "what's": 'whatis', "where's": 'whereis', "who's": 'whois',
  "how's": 'howis', "here's": 'hereis', "let's": 'letus', "i've": 'ihave', "you've": 'youhave', "we've": 'wehave', "they've": 'theyhave',
  "i'll": 'iwill', "you'll": 'youwill', "he'll": 'hewill', "she'll": 'shewill', "we'll": 'wewill', "they'll": 'theywill', "it'll": 'itwill',
  "i'd": 'iwould ihad', "you'd": 'youwould youhad', "he'd": 'hewould hehad', "she'd": 'shewould shehad', "we'd": 'wewould wehad',
  "they'd": 'theywould theyhad', "isn't": 'isnot', "aren't": 'arenot', "wasn't": 'wasnot', "weren't": 'werenot', "don't": 'donot',
  "doesn't": 'doesnot', "didn't": 'didnot', "can't": 'cannot', "won't": 'willnot', "wouldn't": 'wouldnot', "shouldn't": 'shouldnot',
  "couldn't": 'couldnot', "haven't": 'havenot', "hasn't": 'hasnot', "hadn't": 'hadnot', "mustn't": 'mustnot', "needn't": 'neednot',
  gonna: 'goingto', wanna: 'wantto', gotta: 'gotto', cannot: 'cannot' };
const RELLENO = new Set(['um', 'uh', 'umm', 'uhm', 'erm', 'hmm', 'mm', 'mhm', 'eh', 'ah']);

// Los números que el reconocedor escribe con cifras: 21 → twentyone, 4th → fourth, 1990 → nineteen ninety.
const UNI = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const DEC = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function cardinal(n) {
  if (n < 20) return [UNI[n]];
  if (n < 100) return [DEC[Math.floor(n / 10)], ...(n % 10 ? [UNI[n % 10]] : [])];
  if (n < 1000) return [UNI[Math.floor(n / 100)], 'hundred', ...(n % 100 ? cardinal(n % 100) : [])];
  return [...cardinal(Math.floor(n / 1000)), 'thousand', ...(n % 1000 ? cardinal(n % 1000) : [])];
}
const ORDINAL = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
function numeros(tok) {
  const m = /^(\d{1,6})(st|nd|rd|th|s)?$/.exec(tok);
  if (!m) return null;
  const n = +m[1], ws = cardinal(n), out = [];
  if (m[2] === 's') out.push(ws.join('') + 's'); // 1990s, 20s
  else if (m[2]) { const u = ws[ws.length - 1]; out.push([...ws.slice(0, -1), ORDINAL[u] || (u.endsWith('y') ? u.slice(0, -1) + 'ieth' : u + 'th')].join('')); }
  else {
    out.push(ws.join(''));
    if (n >= 1100 && n < 2100 && n % 100) out.push(cardinal(Math.floor(n / 100)).join('') + (n % 100 < 10 ? 'oh' : '') + cardinal(n % 100).join(''));
    if (n >= 1100 && n < 2100 && !(n % 100) && n % 1000) out.push(cardinal(n / 100).join('') + 'hundred');
  }
  return out;
}
// Cómo se escribe «de verdad» una palabra (la forma con que se compara y se muestra).
const base = tok => VARIANTES[tok] || numeros(tok)?.[0] || tok;
// Todo lo que una palabra puede valer.
function formas(tok) {
  const b = base(tok), out = new Set([b, b.replace(/'/g, '')]); // o'clock = o clock; its ≈ it's
  for (const n of numeros(tok) || []) out.add(n);
  const h = HOMO.get(b) || HOMO.get(tok);
  if (h) out.add('#' + h);
  for (const c of (CONTRAE[b] || '').split(' ')) if (c) out.add(c);
  return out;
}
const comun = (a, b) => { for (const x of a) if (b.has(x)) return true; return false; };
// Lo que dijo, preparado: sin muletillas y con «3:00», «50%» o «$5» en palabras.
function prepararOido(oido, obj) {
  const txt = String(oido || '').replace(/(\d),(\d{3})/g, '$1$2').replace(/\b(\d{1,2}):00\b/g, "$1 o'clock")
    .replace(/\b(\d{1,2}):(\d{2})\b/g, '$1 $2').replace(/(\d)\s*%/g, '$1 percent').replace(/\$\s*(\d+)/g, '$1 dollars');
  const quiere = new Set(obj);
  return tokens(txt).filter(x => !RELLENO.has(x) || quiere.has(x));
}

// Alinea lo que quiso decir con lo que se oyó, en orden: una palabra puede valer por dos («It's» = «It is»,
// «downtown» = «down town», «21» = «twenty-one») y al revés. Devuelve, por cada palabra, el índice de lo que oyó
// (-1 si no se encontró) y qué palabras oídas quedaron usadas.
function alinear(T, H) {
  const n = T.length, m = H.length, F = T.map(formas), G = H.map(formas);
  const unir = (arr, a, k) => arr.slice(a, a + k).map(base).join('');
  // Cada palabra que sale vale 1; entre dos caminos con las mismas, gana el que no salta de sitio
  // («Please seat in these sit»: mejor juntar «in» con «in» que «seat» del final con el «seat» del principio).
  const eps = 1 / ((n + m + 1) ** 2), lejos = (i, j) => eps * Math.abs(i - j);
  const best = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  const paso = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(null));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
    let v = best[i + 1][j], p = ['t'];
    if (best[i][j + 1] > v) { v = best[i][j + 1]; p = ['h']; }
    for (let k = 1; k <= 3 && j + k <= m; k++) {
      const ok = k === 1 ? comun(F[i], G[j]) : F[i].has(unir(H, j, k));
      const val = 1 - lejos(i, j) + best[i + 1][j + k];
      if (ok && val >= v) { v = val; p = ['m', 1, k]; }
    }
    for (let k = 2; k <= 4 && i + k <= n; k++) {
      const val = k - k * lejos(i, j) + best[i + k][j + 1];
      if (G[j].has(unir(T, i, k)) && val >= v) { v = val; p = ['m', k, 1]; }
    }
    best[i][j] = v; paso[i][j] = p;
  }
  const pareja = new Array(n).fill(-1), usado = new Array(m).fill(false);
  for (let i = 0, j = 0; i < n && j < m;) {
    const p = paso[i][j];
    if (p[0] === 't') i++;
    else if (p[0] === 'h') j++;
    else { for (let x = 0; x < p[1]; x++) pareja[i + x] = j; for (let y = 0; y < p[2]; y++) usado[j + y] = true; i += p[1]; j += p[2]; }
  }
  return { pareja, usado };
}

// En un hueco (palabras que no salieron, entre dos que sí), qué se oyó en lugar de cada una: la más parecida de las
// palabras sobrantes de ese mismo hueco, respetando el orden.
function emparejarHueco(ts, cs, T, H) {
  const a = ts.length, b = cs.length, uno = a === 1 && b === 1;
  const sim = (i, j) => similarity(base(T[ts[i]]), base(H[cs[j]]));
  const D = Array.from({ length: a + 1 }, () => new Array(b + 1).fill(0));
  for (let i = a - 1; i >= 0; i--) for (let j = b - 1; j >= 0; j--) {
    const s = sim(i, j);
    D[i][j] = Math.max(D[i + 1][j], D[i][j + 1], s >= 0.25 || uno ? s + 0.01 + D[i + 1][j + 1] : 0);
  }
  const out = new Map();
  for (let i = 0, j = 0; i < a && j < b;) {
    const s = sim(i, j);
    if ((s >= 0.25 || uno) && Math.abs(D[i][j] - (s + 0.01 + D[i + 1][j + 1])) < 1e-9) { out.set(ts[i], { x: H[cs[j]], s }); i++; j++; }
    else if (D[i][j] === D[i + 1][j]) i++;
    else j++;
  }
  return out;
}

// La nota de una frase: cada palabra con su estado ('ok' verde, 'close' ámbar, 'miss' rojo), lo que se oyó en su
// lugar y el sonido que falló. Una palabra «casi» vale media. Si en su lugar no se oyó nada (omitida), cuenta 0 en
// la nota pero no se culpa a ningún sonido: lo más probable es que la saltara o que el reconocedor la cortara.
export function calificar(objetivo, oido) {
  const obj = tokens(objetivo), heard = prepararOido(oido, obj);
  const { pareja, usado } = alinear(obj, heard);
  const palabras = obj.map((w, i) => (pareja[i] >= 0 ? { w, estado: 'ok', oyo: w, sonido: null } : null));
  for (let i = 0; i < obj.length;) {
    if (palabras[i]) { i++; continue; }
    let f = i; while (f < obj.length && !palabras[f]) f++;
    const antes = pareja.slice(0, i).filter(j => j >= 0), despues = pareja.slice(f).filter(j => j >= 0);
    let lo = antes.length ? Math.max(...antes) + 1 : 0;
    while (lo < heard.length && usado[lo] && (!despues.length || lo < Math.min(...despues))) lo++;
    const hi = despues.length ? Math.min(...despues) : heard.length;
    const cs = []; for (let j = lo; j < hi; j++) if (!usado[j]) cs.push(j);
    const ts = []; for (let k = i; k < f; k++) ts.push(k);
    const par = emparejarHueco(ts, cs, obj, heard);
    for (const k of ts) {
      const w = obj[k], e = par.get(k);
      if (!e) { palabras[k] = { w, estado: 'miss', oyo: '', sonido: null, omitida: true }; continue; }
      const oyo = base(e.x);
      const estado = w.length >= 2 && e.s >= 0.5 ? 'close' : 'miss';
      palabras[k] = { w, estado, oyo, sonido: sonidoFallado(base(w), e.s >= 0.4 ? oyo : '') };
    }
    i = f;
  }
  return resumir(palabras);
}
function resumir(palabras) {
  const puntos = palabras.reduce((a, p) => a + (p.estado === 'ok' ? 1 : p.estado === 'close' ? 0.5 : 0), 0);
  const nota = palabras.length ? Math.round((puntos / palabras.length) * 100) : 0;
  const fallos = {};
  for (const p of palabras) if (p.sonido) fallos[p.sonido] = (fallos[p.sonido] || 0) + 1;
  return { nota, palabras, fallos };
}

// v101: suma el análisis de sonidos (fonemas.js) a la nota por texto. Cada palabra lleva sus fonemas (fonos, con
// ok) y el primero que falló (fono). Una palabra que se entendió pero con un sonido mal pasa a ámbar; nunca sube
// una palabra: si el reconocedor no la entendió, a la gente tampoco le quedaría clara.
export function combinar(res, fon) {
  if (!fon || fon.length !== res.palabras.length) return res;
  return resumir(res.palabras.map((x, i) => {
    if (!fon[i] || x.omitida) return x;
    const fonos = fon[i].map(p => ({ ...p, ok: !malo(p) })), k = fonos.findIndex(p => !p.ok);
    if (k < 0) return { ...x, fonos };
    return { ...x, fonos, fono: fonos[k], estado: x.estado === 'ok' ? 'close' : x.estado, sonido: sonidoDeFono(x.w, fonos, k) || x.sonido };
  }));
}

// Etiqueta de un porcentaje (parecida a la de las apps de pronunciación, en palabras sencillas).
export function etiqueta(pct) {
  if (pct >= 90) return { texto: 'Muy clara: se le entiende todo', cls: 'good' };
  if (pct >= 75) return { texto: 'Clara: se le entiende casi todo', cls: 'good' };
  if (pct >= 60) return { texto: 'Se entiende con algo de esfuerzo', cls: 'warn' };
  if (pct >= 40) return { texto: 'En camino: cuesta entenderle', cls: 'warn' };
  return { texto: 'Recién empieza: practique despacio', cls: 'bad' };
}

// ------------------------------------------------------------------------------------------------
// Lo guardado: s.pron = { sonidos: {id: [bien, total]}, semanas: {lunes: [suma, n]}, pruebas: [{at, pct, flojos}],
// dia: {date, hechos: []}, charlas: [{at, pct}], acento: [bien, total], entona: [bien, total] }.
// ------------------------------------------------------------------------------------------------
export const vacio = () => ({ sonidos: {}, semanas: {}, pruebas: [], dia: { date: '', hechos: [] }, charlas: [], acento: [0, 0], entona: [0, 0] });
export function normalizar(p) {
  const v = vacio();
  if (!p || typeof p !== 'object') return v;
  const par = x => (Array.isArray(x) && x.length === 2 ? [Math.max(0, +x[0] || 0), Math.max(0, +x[1] || 0)] : [0, 0]);
  for (const [k, x] of Object.entries(p.sonidos || {})) if (sonidoById(k)) v.sonidos[k] = par(x);
  for (const [k, x] of Object.entries(p.semanas || {})) if (/^\d{4}-\d{2}-\d{2}$/.test(k)) v.semanas[k] = par(x);
  const keys = Object.keys(v.semanas).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 60))) delete v.semanas[k];
  const lista = (x, n) => (Array.isArray(x) ? x.filter(e => e && +e.at > 0 && Number.isFinite(+e.pct)).slice(-n) : []);
  v.pruebas = lista(p.pruebas, 60);
  v.charlas = lista(p.charlas, 60);
  if (p.dia && typeof p.dia === 'object') v.dia = { date: String(p.dia.date || ''), hechos: Array.isArray(p.dia.hechos) ? p.dia.hechos.map(String).slice(0, 10) : [] };
  v.acento = par(p.acento);
  v.entona = par(p.entona);
  return v;
}

// El lunes de la semana de una fecha (así se agrupa la evolución).
export function lunes(at = Date.now()) {
  const d = new Date(at);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

// Suma una frase calificada: cada sonido de cada palabra cuenta (verde 1, ámbar ½, rojo 0) y la nota va a su semana.
export function registrar(p, r, at = Date.now()) {
  const out = normalizar(p);
  for (const x of r.palabras) {
    if (x.omitida) continue; // no se oyó: no dice nada de cómo pronuncia ese sonido
    const val = x.estado === 'ok' ? 1 : x.estado === 'close' ? 0.5 : 0;
    for (const id of sonidosDe(x.w)) {
      const [b, n] = out.sonidos[id] || [0, 0];
      // Si la palabra falló por otro sonido, este no tiene la culpa: cuenta como bien.
      out.sonidos[id] = [b + (x.sonido && x.sonido !== id ? 1 : val), n + 1];
    }
  }
  const k = lunes(at), [s, n] = out.semanas[k] || [0, 0];
  out.semanas[k] = [s + r.nota, n + 1];
  return out;
}

// Los sonidos que más le fallan, del peor al mejor: juntan lo de este módulo y los pares mínimos.
export function flojos(p, pares = {}, min = 3) {
  const st = normalizar(p);
  return SONIDOS.map(s => {
    let [b, n] = st.sonidos[s.id] || [0, 0];
    if (s.grupo) { const g = groupScore(pares, s.grupo); b += g.ok; n += g.n; }
    return { id: s.id, b, n, acc: n ? b / n : null };
  }).filter(x => x.n >= min && x.acc < 0.85).sort((a, b) => a.acc - b.acc || b.n - a.n).map(x => x.id);
}

// La evolución: una barra por semana (las últimas n), con el promedio de todo lo que dijo esa semana.
export function evolucion(p, n = 8, at = Date.now()) {
  const st = normalizar(p), out = [];
  for (let i = n - 1; i >= 0; i--) {
    const k = lunes(at - i * 7 * 86400000), [s, c] = st.semanas[k] || [0, 0];
    out.push({ semana: k, pct: c ? Math.round(s / c) : null, n: c });
  }
  return out;
}

// ------------------------------------------------------------------------------------------------
// 3. La prueba: 10 frases que juntan todos los sonidos difíciles.
// ------------------------------------------------------------------------------------------------
export const PRUEBA = [
  { en: 'I think there are three of them.', es: 'Creo que hay tres.' },
  { en: 'We have a very big van.', es: 'Tenemos una camioneta muy grande.' },
  { en: 'She sells cheap shoes and chairs.', es: 'Ella vende zapatos y sillas baratos.' },
  { en: 'Your job starts in June.', es: 'Su trabajo empieza en junio.' },
  { en: 'His house is easy to find.', es: 'Su casa es fácil de encontrar.' },
  { en: 'I study at a small school in Spain.', es: 'Estudio en una escuela pequeña en España.' },
  { en: 'I worked and played all day.', es: 'Trabajé y jugué todo el día.' },
  { en: 'Please sit in this seat.', es: 'Por favor, siéntese en este asiento.' },
  { en: 'The first nurse works at night.', es: 'La primera enfermera trabaja de noche.' },
  { en: 'My cousin has a black cat and a cup.', es: 'Mi primo tiene un gato negro y una taza.' },
];

// El resultado de la prueba: el promedio de las frases y los sonidos que más fallaron en ella.
export function resultadoPrueba(resultados = []) {
  const ok = resultados.filter(Boolean);
  const pct = ok.length ? Math.round(ok.reduce((a, r) => a + r.nota, 0) / ok.length) : 0;
  const cuenta = {};
  for (const r of ok) for (const [k, n] of Object.entries(r.fallos || {})) cuenta[k] = (cuenta[k] || 0) + n;
  const peores = Object.entries(cuenta).sort((a, b) => b[1] - a[1]).map(([k]) => k).slice(0, 3);
  return { pct, flojos: peores, leidas: ok.length, total: resultados.length };
}
// Las frases de una ronda que quedaron por debajo de «se le entiende» (para repetir solo esas).
export function frasesConFallos(items = [], resultados = [], limite = 75) {
  return items.filter((_, i) => resultados[i] && resultados[i].nota < limite);
}
// La última prueba comparada con la anterior: { pct, antes, delta } (antes y delta null si es la primera).
export function comparaPrueba(p) {
  const t = normalizar(p).pruebas;
  if (!t.length) return null;
  const pct = t[t.length - 1].pct, antes = t.length > 1 ? t[t.length - 2].pct : null;
  return { pct, antes, delta: antes == null ? null : pct - antes };
}
export function guardarPrueba(p, res, at = Date.now()) {
  const out = normalizar(p);
  out.pruebas = [...out.pruebas, { at, pct: res.pct, flojos: res.flojos }].slice(-60);
  return out;
}
// La mejor prueba de cada semana, de las últimas n semanas (para ver el avance).
export function pruebasPorSemana(p, n = 8, at = Date.now()) {
  const st = normalizar(p), out = [];
  for (let i = n - 1; i >= 0; i--) {
    const k = lunes(at - i * 7 * 86400000);
    const de = st.pruebas.filter(t => lunes(t.at) === k);
    out.push({ semana: k, pct: de.length ? Math.max(...de.map(t => t.pct)) : null });
  }
  return out;
}

// ------------------------------------------------------------------------------------------------
// 4. Acento de la palabra: la sílaba fuerte va en MAYÚSCULAS. Muchas son palabras que en español
// se acentúan en otra sílaba (hotel, chocolate, comfortable…).
// ------------------------------------------------------------------------------------------------
export const ACENTO = [
  ['PHO-to-graph', 'fotografía (la foto)'], ['pho-TO-gra-phy', 'fotografía (el arte)'], ['pho-TO-gra-pher', 'fotógrafo'],
  ['RE-cord', 'un registro (sustantivo)'], ['re-CORD', 'grabar (verbo)'], ['PRE-sent', 'regalo / presente'], ['pre-SENT', 'presentar'],
  ['CON-tract', 'un contrato'], ['IN-crease', 'un aumento'], ['in-CREASE', 'aumentar'],
  ['ho-TEL', 'hotel'], ['CHOC-late', 'chocolate'], ['COMF-ta-ble', 'cómodo'], ['VEG-ta-ble', 'verdura'],
  ['IN-tres-ting', 'interesante'], ['FA-mi-ly', 'familia'], ['DIF-frent', 'diferente'], ['im-POR-tant', 'importante'],
  ['de-VEL-op', 'desarrollar'], ['de-VEL-op-ment', 'desarrollo'], ['in-for-MA-tion', 'información'], ['op-por-TU-ni-ty', 'oportunidad'],
  ['RES-tau-rant', 'restaurante'], ['tech-NO-lo-gy', 'tecnología'], ['en-gi-NEER', 'ingeniero'], ['MA-na-ger', 'gerente'],
  ['ex-PE-ri-ence', 'experiencia'], ['e-VENT', 'evento'], ['A-re-a', 'área'], ['i-DE-a', 'idea'], ['HOS-pi-tal', 'hospital'],
  ['A-ni-mal', 'animal'], ['com-PU-ter', 'computadora'], ['ba-NA-na', 'banana'], ['to-MOR-row', 'mañana'], ['em-ploy-EE', 'empleado'],
  ['e-CO-no-my', 'economía'], ['e-co-NO-mic', 'económico'], ['CA-te-go-ry', 'categoría'], ['PO-li-tics', 'política'],
  ['po-LI-ti-cal', 'político'], ['a-ME-ri-ca', 'América'], ['a-DULT', 'adulto'], ['ca-NAL', 'canal'], ['IN-ter-view', 'entrevista'],
  ['ca-REER', 'carrera (profesión)'], ['CUS-to-mer', 'cliente'], ['de-CIDE', 'decidir'], ['PRO-blem', 'problema'], ['ad-VEN-ture', 'aventura'],
];
// 'pho-TO-gra-phy' → { palabra: 'photography', silabas: ['pho','to','gra','phy'], fuerte: 1, es }
export function partir([escrito, es]) {
  const silabas = escrito.split('-');
  const fuerte = silabas.findIndex(x => x === x.toUpperCase() && /[A-Z]/.test(x));
  return { palabra: silabas.join('').toLowerCase(), silabas: silabas.map(x => x.toLowerCase()), fuerte, es, escrito };
}
export const acentoDe = palabra => {
  const w = (tokens(palabra)[0] || '');
  const x = ACENTO.find(a => a[0].replace(/-/g, '').toLowerCase() === w);
  return x ? partir(x) : null;
};

// Entonación: sube (↗) en las preguntas de sí o no y en las que piden confirmar; baja (↘) en las afirmaciones,
// las órdenes y las preguntas con what, where, when, who, why, how.
export const ENTONACION = [
  { en: 'Are you ready?', sube: true }, { en: 'Where do you work?', sube: false }, { en: 'I work in sales.', sube: false },
  { en: 'Do you have a reservation?', sube: true }, { en: 'What time is it?', sube: false }, { en: 'Is this seat free?', sube: true },
  { en: 'How was your weekend?', sube: false }, { en: 'Can you help me?', sube: true }, { en: 'Please close the door.', sube: false },
  { en: 'Did you call the doctor?', sube: true }, { en: 'Why are you late?', sube: false }, { en: 'Would you like some coffee?', sube: true },
  { en: 'Who is your manager?', sube: false }, { en: 'Have you been here before?', sube: true }, { en: 'I need a room for two nights.', sube: false },
];
export const porQueEntona = x => (x.sube ? 'Sube: es una pregunta de sí o no.'
  : /\?$/.test(x.en) ? 'Baja: la pregunta empieza con what, where, when, who, why o how.' : 'Baja: es una afirmación o un pedido.');

// ------------------------------------------------------------------------------------------------
// Frases cargadas de cada sonido (el plan del día y el diccionario las usan).
// ------------------------------------------------------------------------------------------------
export const FRASES_SONIDO = {
  th: ['Thank you for thinking of me.', 'I have three things to do on Thursday.', 'The theater is on Fourth Street.', 'I think both of them are healthy.'],
  dh: ['This is the one that they want.', 'My mother and father live together.', 'Those are their clothes over there.', 'The weather is better than that.'],
  v: ['I have a very nice view.', 'We visit our relatives every November.', 'Vicky loves her new van.', 'Give me five of the vegetables.'],
  sh: ['She should share the chocolate.', 'I watch the show on the chair.', 'Shut the shop at six.', 'Each child chose a shirt.'],
  j: ['Your job is just in June.', 'Yes, you can enjoy the orange juice.', 'The judge says yes to the young man.', 'Yesterday I joined a gym.'],
  h: ['Hello, how is your house?', 'He has a happy horse.', 'Help me hold this heavy bag.', 'His hair is very short and his hat is huge.'],
  z: ['His prize is easy to use.', 'Those zoos close on Tuesdays.', 'Please choose the music because it is busy.', 'These reasons were always his.'],
  sp: ['I speak Spanish at school.', 'The station is on State Street.', 'Stop and smile for the snack.', 'My sports schedule starts in spring.'],
  ed: ['I worked and walked a lot.', 'She played and laughed all day.', 'We wanted the room we needed.', 'He asked and I answered.'],
  ii: ['Please leave the sheep on the ship.', 'I live near the beach.', 'Sit in this seat, please.', 'Did he eat the big meal?'],
  er: ['My first word was bird.', 'The nurse works on Thursday.', 'Her shirt is dirty.', 'I learned German at work.'],
  uh: ['My cousin loves the sun.', 'Come up for some money.', 'Cut the bus ticket in the hut.', 'My brother runs every Monday.'],
  ae: ['The black cat sat on the mat.', 'Have a happy family!', 'My dad has a bad back.', 'I can pack my bag.'],
  fin: ['First, I want the best hand.', 'He works at the next desk.', 'I asked for the last list.', 'She finds the old book fast.'],
};

// ------------------------------------------------------------------------------------------------
// 6. El plan del día: el sonido que más le falla (o, sin datos todavía, uno distinto cada día) con tres pasos:
// pares mínimos de ese sonido (si tiene), tres frases cargadas de él y tres palabras de acento.
// ------------------------------------------------------------------------------------------------
const diaDelAnio = iso => Math.floor(Date.parse(iso + 'T12:00:00Z') / 86400000);
export function planDelDia(p, pares = {}, hoy = '2026-01-01') {
  const debiles = flojos(p, pares);
  const n = diaDelAnio(hoy) || 0;
  const id = debiles.length ? debiles[n % Math.min(2, debiles.length)] : SONIDOS[((n % SONIDOS.length) + SONIDOS.length) % SONIDOS.length].id;
  const s = sonidoById(id);
  const frases = FRASES_SONIDO[id];
  const pasos = [];
  if (s.grupo) pasos.push({ id: 'pares', icon: '👂', titulo: 'Oír la diferencia', grupo: s.grupo });
  pasos.push({ id: 'frases', icon: '🎤', titulo: 'Decir 3 frases con ese sonido', frases: [0, 1, 2].map(i => frases[(n + i) % frases.length]) });
  pasos.push({ id: 'acento', icon: '🎯', titulo: 'Acento de 3 palabras', palabras: [0, 1, 2].map(i => ACENTO[(n * 3 + i) % ACENTO.length][0]) });
  return { sonido: id, porFallos: debiles.includes(id), pasos };
}
export function marcarPaso(p, paso, hoy) {
  const out = normalizar(p);
  if (out.dia.date !== hoy) out.dia = { date: hoy, hechos: [] };
  if (!out.dia.hechos.includes(paso)) out.dia.hechos.push(paso);
  return out;
}
export const hechosHoy = (p, hoy) => { const st = normalizar(p); return st.dia.date === hoy ? st.dia.hechos : []; };

// ------------------------------------------------------------------------------------------------
// 8. Situaciones reales: la otra persona dice su parte y usted lee la suya. Al final, la nota.
// ------------------------------------------------------------------------------------------------
const L = (ellos, en, es) => ({ ellos, en, es });
export const SITUACIONES = [
  { id: 'entrevista', icon: '💼', titulo: 'Entrevista de trabajo', lineas: [
    L('Good morning. Please, have a seat.', 'Thank you. It is nice to meet you.', 'Gracias. Mucho gusto.'),
    L('Tell me about yourself.', 'I have five years of experience in customer service.', 'Tengo cinco años de experiencia en atención al cliente.'),
    L('Why do you want this job?', 'I think this company is a good place to grow.', 'Creo que esta empresa es un buen lugar para crecer.'),
    L('What is your greatest strength?', 'I solve problems quickly and I work well with others.', 'Resuelvo problemas rápido y trabajo bien con otros.'),
    L('When can you start?', 'I can start next Monday.', 'Puedo empezar el próximo lunes.'),
    L('Do you have any questions for us?', 'Yes. What does a normal day look like here?', 'Sí. ¿Cómo es un día normal aquí?'),
  ] },
  { id: 'viaje', icon: '✈', titulo: 'Aeropuerto y viaje', lineas: [
    L('Good afternoon. Passport, please.', 'Here you are.', 'Aquí tiene.'),
    L('What is the purpose of your visit?', 'I am here on vacation for two weeks.', 'Vengo de vacaciones por dos semanas.'),
    L('Where are you staying?', 'I am staying at a hotel downtown.', 'Me quedo en un hotel en el centro.'),
    L('Do you have anything to declare?', 'No, I only have my clothes and a few gifts.', 'No, solo traigo mi ropa y unos regalos.'),
    L('Window or aisle seat?', 'A window seat, please.', 'Ventana, por favor.'),
    L('Your flight leaves from gate thirteen.', 'Thank you. Is it far from here?', 'Gracias. ¿Queda lejos de aquí?'),
  ] },
  { id: 'hotel', icon: '🏨', titulo: 'En el hotel', lineas: [
    L('Welcome. How can I help you?', 'Hi. I have a reservation under my name.', 'Hola. Tengo una reserva a mi nombre.'),
    L('How many nights are you staying?', 'Three nights, please.', 'Tres noches, por favor.'),
    L('Would you like breakfast included?', 'Yes, please. What time does it start?', 'Sí, por favor. ¿A qué hora empieza?'),
    L('Here is your key. Anything else?', 'Is there free wifi in the room?', '¿Hay wifi gratis en la habitación?'),
    L('Is everything all right with your room?', 'The shower is not working.', 'La ducha no funciona.'),
    L('We will send someone right away.', 'Thank you very much for your help.', 'Muchas gracias por su ayuda.'),
  ] },
  { id: 'medico', icon: '🩺', titulo: 'En el médico', lineas: [
    L('Hello. What seems to be the problem?', 'I have had a bad headache for three days.', 'Tengo un dolor de cabeza fuerte desde hace tres días.'),
    L('Do you have a fever?', 'Yes, I think I have a fever at night.', 'Sí, creo que tengo fiebre en la noche.'),
    L('Are you taking any medicine?', 'Only something for the pain.', 'Solo algo para el dolor.'),
    L('Are you allergic to anything?', 'I am allergic to penicillin.', 'Soy alérgico a la penicilina.'),
    L('Take this twice a day after meals.', 'Should I take it with water?', '¿Lo tomo con agua?'),
    L('Come back if you feel worse.', 'Thank you, doctor. I will.', 'Gracias, doctor. Así lo haré.'),
  ] },
  { id: 'restaurante', icon: '🍽', titulo: 'En el restaurante', lineas: [
    L('Hi there. Table for how many?', 'A table for two, please.', 'Una mesa para dos, por favor.'),
    L('Are you ready to order?', 'Yes. I would like the chicken with vegetables.', 'Sí. Quiero el pollo con verduras.'),
    L('How would you like your steak?', 'Medium, please.', 'Término medio, por favor.'),
    L('Anything to drink?', 'Just water, thanks.', 'Solo agua, gracias.'),
    L('How is everything?', 'It is delicious, thank you.', 'Está delicioso, gracias.'),
    L('Can I get you anything else?', 'Can we have the check, please?', '¿Nos trae la cuenta, por favor?'),
  ] },
  { id: 'tienda', icon: '🛒', titulo: 'En la tienda', lineas: [
    L('Can I help you find something?', 'Yes, I am looking for a black jacket.', 'Sí, busco una chaqueta negra.'),
    L('What size are you?', 'I think I am a medium.', 'Creo que soy talla mediana.'),
    L('The fitting rooms are over there.', 'Thanks. Do you have it in a larger size?', 'Gracias. ¿La tiene en una talla más grande?'),
    L('This one is on sale today.', 'Great. How much is it?', 'Genial. ¿Cuánto cuesta?'),
    L('Cash or card?', 'By card, please.', 'Con tarjeta, por favor.'),
    L('Would you like a bag?', 'No, thanks. I have my own.', 'No, gracias. Tengo la mía.'),
  ] },
  { id: 'telefono', icon: '📞', titulo: 'Por teléfono', lineas: [
    L('Good morning, how can I help you?', 'Hello, I would like to make an appointment.', 'Hola, quisiera pedir una cita.'),
    L('Can I have your name, please?', 'Sure. Let me spell it for you.', 'Claro. Se lo deletreo.'),
    L('Is Thursday at three okay?', 'Thursday is perfect, thank you.', 'El jueves está perfecto, gracias.'),
    L('Sorry, the line is bad. Can you repeat that?', 'Of course. I said Thursday at three.', 'Claro. Dije el jueves a las tres.'),
    L('What number can we call you back on?', 'You can call me on this number.', 'Puede llamarme a este número.'),
    L('Is there anything else?', 'No, that is all. Have a nice day.', 'No, eso es todo. Que tenga buen día.'),
  ] },
];
export const situacionById = id => SITUACIONES.find(s => s.id === id);

// La nota de una charla: el promedio y los sonidos que más fallaron.
export const notaDeCharla = resultados => resultadoPrueba(resultados);
export function guardarCharla(p, pct, at = Date.now()) {
  const out = normalizar(p);
  out.charlas = [...out.charlas, { at, pct }].slice(-60);
  return out;
}

// Las frases de una charla de verdad para la nota del final: las suyas (corregidas si el profesor las corrigió),
// de 3 a 14 palabras, hasta 3, las más largas primero.
export function frasesDeCharla(turns = [], n = 3) {
  const vistas = new Set();
  return turns.filter(t => !t.removed)
    .map(t => String(t.analysis?.corrected || t.text || '').trim())
    .filter(x => { const k = tokens(x).length; const key = x.toLowerCase(); if (k < 3 || k > 14 || vistas.has(key)) return false; vistas.add(key); return true; })
    .sort((a, b) => tokens(b).length - tokens(a).length).slice(0, n);
}

// Lo que se muestra en la portada.
export function resumen(p, pares = {}) {
  const st = normalizar(p);
  const ult = st.pruebas[st.pruebas.length - 1];
  const debil = flojos(st, pares)[0];
  return { pct: ult ? ult.pct : null, flojo: debil ? sonidoById(debil).label : '', acento: tasa(st.acento), entona: tasa(st.entona) };
}
// [bien, total] → porcentaje (null si todavía no hay).
export const tasa = ([b, n] = [0, 0]) => (n ? Math.round((b / n) * 100) : null);
// Suma una respuesta de entonación (¿sube o baja?).
export function registrarEntonacion(p, bien) {
  const out = normalizar(p);
  out.entona = [out.entona[0] + (bien ? 1 : 0), out.entona[1] + 1];
  return out;
}
// Suma una respuesta de acento (¿qué sílaba es la fuerte?).
export function registrarAcento(p, bien) {
  const out = normalizar(p);
  out.acento = [out.acento[0] + (bien ? 1 : 0), out.acento[1] + 1];
  return out;
}

export const GRUPOS_PARES = PAIR_GROUPS.map(g => g.id);
