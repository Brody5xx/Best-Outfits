// IA gratis de Pollinations (la misma de Best Notes), sin clave.
// Se le pregunta a la dirección nueva y a la vieja AL MISMO TIEMPO y se usa la primera que conteste.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TIPOS, estacionDelAno, NOMBRE_ESTACION } from './armario';
import { esMujer } from './estado';
import { enIngles, setTraductor } from './idioma';
const EN = '\n\nIMPORTANT: write ALL the text of your answer in natural, simple ENGLISH (for a beginner). Keep JSON keys, ids, codes and hex values exactly as specified.';
import { textoPaleta } from './perfil';
import { BASE, ACCENTS, EXTRAS, AVOID, QUIZ, WARDROBE_COLORS, COLORES, colorCercano } from './data';

// ---------- Clave gratis de Groq (IA rápida que sí puede ver fotos) ----------
const KEY_CLAVE = 'ia:groq';
let claveCache = null;
export async function leerClave() {
  if (claveCache !== null) return claveCache;
  claveCache = (await AsyncStorage.getItem(KEY_CLAVE).catch(() => '')) || '';
  return claveCache;
}
export async function guardarClave(c) {
  claveCache = (c || '').trim();
  await AsyncStorage.setItem(KEY_CLAVE, claveCache);
}
export const SIN_CLAVE = 'SIN_CLAVE';

// Modelos de Groq que ven fotos (si uno ya no existe, se prueba el siguiente)
const MODELOS_GROQ = [
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'qwen/qwen3.8-27b',
  'qwen/qwen3.6-27b',
  'meta-llama/llama-4-maverick-17b-128e-instruct',
];
let modeloBueno = null;

async function groq(content, clave) {
  const lista = modeloBueno ? [modeloBueno, ...MODELOS_GROQ.filter((m) => m !== modeloBueno)] : MODELOS_GROQ;
  let ultimo = 'La IA no contestó.';
  for (const model of lista) {
    const ctl = conTiempo(60000);
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + clave },
        body: JSON.stringify({ model, temperature: 0, seed: 7, max_tokens: 3000, messages: [{ role: 'user', content }] }),
        signal: ctl.signal,
      });
      const txt = await r.text();
      if (r.status === 401 || r.status === 403) throw Object.assign(new Error('La clave de Groq no es válida. Revísala en ⚙️.'), { fatal: true });
      if (r.status === 429) throw Object.assign(new Error('Usaste mucho la IA hoy. Espera un minuto y vuelve a intentar.'), { fatal: true });
      if (!r.ok) { ultimo = 'HTTP ' + r.status; continue; }
      const j = JSON.parse(txt);
      let out = (j?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
      if (!out) continue;
      modeloBueno = model;
      return out;
    } catch (e) {
      if (e.fatal) throw e;
      ultimo = e.message;
    } finally {
      ctl.done();
    }
  }
  throw new Error(ultimo);
}

// Todo depende de la persona (hombre/mujer y su estación)
const PALETA_F = () => [...BASE, ...ACCENTS, ...EXTRAS].map((c) => `${c.name} (${c.hex})`).join(', ');
const EVITAR_F = () => AVOID.map((c) => c.name).join(', ');
export function persona() {
  const m = esMujer();
  return { m, el: m ? 'ella' : 'él', El: m ? 'ELLA' : 'ÉL', hm: m ? 'mujer' : 'hombre', moda: m ? 'moda femenina' : 'moda masculina', trato: m ? 'femenino' : 'masculino' };
}
export function estacionIA() {
  return textoPaleta() || 'Su estación es Otoño Profundo (subtono cálido, cabello casi negro, ojos café oscuro, contraste medio-alto). ' + `Su paleta: ${PALETA_F()}. Colores a evitar cerca de la cara: ${EVITAR_F()}.`;
}
const contextoIA = () => {
  const p = persona();
  return `Eres un estilista profesional experto en colorimetría y ${p.moda}. Hablas con ${p.m ? 'una mujer principiante' : 'un hombre principiante'} en moda. ` +
    estacionIA() + ` Háblale en ${p.trato}. Responde SIEMPRE en español, en frases cortas y fáciles, sin markdown, sin asteriscos ni #.`;
};

export const MODOS = {
  prenda: {
    label: 'Una prenda',
    pedir: 'Mira la prenda de la foto. Responde con este formato exacto:\n' +
      'COLOR: (TODOS los colores de la prenda, del principal al más pequeño, con su porcentaje aproximado; corrige la luz de la foto)\n' +
      'VEREDICTO: (SÍ es de tu paleta / MÁS O MENOS / NO es de tu paleta)\n' +
      'POR QUÉ: (una o dos frases)\n' +
      'COMBÍNALA CON: (2 ideas cortas usando su paleta)\n' +
      'ZAPATOS: (qué zapatos o tenis quedan con esta prenda, con su color)',
  },
  outfit: {
    label: 'Outfit completo',
    json: true,
    pedir: 'Mira el outfit de la foto de la cabeza a los pies y revísalo prenda por prenda. ' +
      'Calcula la nota con esta regla fija (suma de puntos): prenda de arriba de su paleta 3, contraste claro/oscuro entre arriba y abajo 2, ' +
      'máximo 3 colores 2, zapatos que combinan con el resto 2, ajuste y largo correctos 1. ' +
      'Incluye SIEMPRE estas 4 partes en este orden: "Camisa / Polo", "Pantalón / Shorts", "Zapatos / Tenis", "Joyas y accesorios" ' +
      '(si no ves joyas, dilo y recomienda cuáles usar). Si lleva chaqueta encima, agrega "Chaqueta" después de la camisa. ' +
      'En "alternativa" pon el color de SU paleta que mejor iría (o el mismo si ya está bien) con su código hex. ' +
      'Responde SOLO con JSON válido, sin texto extra, con esta forma:\n' +
      '{"nota":7,"piezas":[{"parte":"Camisa / Polo","prenda":"camiseta","color":"gris carbón","hex":"#3A3A3A",' +
      '"estado":"bien|regular|cambiar","porque":"una o dos frases","recomendacion":"qué hacer, concreto",' +
      '"alternativa":"Verde oliva","alternativa_hex":"#6B6B2E","alternativa_prenda":"camiseta"}],' +
      '"resumen":"dos frases sobre el outfit como está",' +
      '"outfit_ideal":"descripción detallada del outfit completo recomendado con estas mismas prendas mejoradas: cada prenda con su color, zapatos, cinturón si aplica y joyas",' +
      '"pasos":["paso 1 concreto","paso 2","paso 3"],"estilo":"casual"}',
  },
  tienda: {
    label: '¿La compro?',
    pedir: 'Está en una tienda decidiendo si comprar esta prenda. Responde con este formato exacto:\n' +
      'VEREDICTO: (CÓMPRALA / PIÉNSALO / NO LA COMPRES)\n' +
      'POR QUÉ: (una o dos frases sobre el color y si es versátil)\n' +
      'CON TU ARMARIO: (cuántos outfits arma con ESTA prenda y la ropa que ya tiene, y 2 ejemplos usando prendas de su armario)\n' +
      'ZAPATOS: (con qué zapatos o tenis queda)',
  },
};

function conTiempo(ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  return { signal: ctrl.signal, done: () => clearTimeout(t), abort: () => ctrl.abort() };
}

async function pedir(url, body, ctl) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: ctl.signal,
  });
  const txt = await r.text();
  if (!r.ok) throw new Error('HTTP ' + r.status);
  let out = '';
  try {
    const j = JSON.parse(txt);
    out = j?.choices?.[0]?.message?.content || '';
  } catch (e) {
    out = txt;
  }
  out = (out || '').trim();
  if (!out || out.startsWith('{"error')) throw new Error('vacío');
  return out;
}

// La primera respuesta buena gana; solo falla si fallan todas
function primero(ps) {
  return new Promise((ok, mal) => {
    let fallos = 0;
    ps.forEach((p) => p.then(ok, () => { fallos += 1; if (fallos === ps.length) mal(new Error('todas fallaron')); }));
  });
}

function limpiar(t) {
  return t.replace(/\*\*/g, '').replace(/^#+\s*/gm, '').replace(/\n{3,}/g, '\n\n').trim();
}

async function preguntar(content) {
  if (enIngles()) content = Array.isArray(content) ? content.map((c, i) => (i === 0 && c.type === 'text' ? { ...c, text: c.text + EN } : c)) : content + EN;
  const clave = await leerClave();
  const body = { model: 'openai', seed: 7, temperature: 0, messages: [{ role: 'user', content }] };
  const ctls = [conTiempo(90000), conTiempo(90000)];
  const intentos = [
    pedir('https://gen.pollinations.ai/v1/chat/completions', body, ctls[0]),
    pedir('https://text.pollinations.ai/openai', { ...body, private: true, referrer: 'bestoutfits' }, ctls[1]),
  ];
  let errGroq = null;
  if (clave) intentos.unshift(groq(content, clave).catch((e) => { errGroq = e; throw e; }));
  try {
    return await primero(intentos);
  } catch (e) {
    if (!clave) throw new Error(SIN_CLAVE);
    throw new Error(errGroq?.fatal ? errGroq.message : 'La IA no contestó. Revisa tu internet e inténtalo otra vez.');
  } finally {
    ctls.forEach((c) => { c.done(); c.abort(); });
  }
}

export async function analizarFoto(base64, modo, extra = '') {
  const t = await preguntar([
    { type: 'text', text: contextoIA() + (extra ? '\n\n' + extra : '') + '\n\n' + MODOS[modo].pedir },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  if (MODOS[modo].json) {
    const i = t.indexOf('{'), j = t.lastIndexOf('}');
    try {
      const d = JSON.parse(t.slice(i, j + 1));
      if (Array.isArray(d.piezas) && d.piezas.length) return { json: d };
    } catch (e) {}
  }
  return limpiar(t);
}

// Para el test: mira una selfie y elige la respuesta más probable de cada pregunta
export async function analizarSelfie(base64) {
  const preguntas = QUIZ.map((q, i) => `${i + 1}. ${q.q}\n` + q.a.map((a, j) => `   ${j}) ${a.t}`).join('\n')).join('\n');
  const texto =
    `Eres un experto en colorimetría personal. Mira con atención esta foto de la cara de ${persona().m ? 'una mujer' : 'un hombre'}: ` +
    'su tono y subtono de piel, el color de sus ojos, de su cabello y de su barba, y el contraste entre ellos. ' +
    `Para cada pregunta elige el número de la opción más probable para ${persona().el} y explica` + ' por qué en una frase corta y sencilla en español, ' +
    'como si se lo explicaras a alguien que está aprendiendo (menciona lo que ves en la foto). ' +
    'Si la luz de la foto es muy fría, amarilla o oscura, tenlo en cuenta.\n\n' + preguntas +
    '\n\nResponde SOLO con JSON válido, sin nada más, con esta forma exacta:\n' +
    '{"r":[{"o":0,"por":"..."},{"o":0,"por":"..."},{"o":0,"por":"..."},{"o":0,"por":"..."},{"o":0,"por":"..."},{"o":0,"por":"..."}],"luz":"una frase sobre la calidad de la luz de la foto"}';
  const t = await preguntar([
    { type: 'text', text: texto },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  if (i < 0 || j < i) throw new Error('La IA no entendió la foto. Prueba con otra selfie con buena luz.');
  let data;
  try { data = JSON.parse(t.slice(i, j + 1)); } catch (e) { throw new Error('La IA no entendió la foto. Prueba con otra selfie con buena luz.'); }
  const r = (data.r || []).slice(0, QUIZ.length).map((x, k) => {
    const o = Math.max(0, Math.min(QUIZ[k].a.length - 1, parseInt(x.o, 10) || 0));
    return { o, por: String(x.por || '').trim() };
  });
  if (r.length < QUIZ.length) throw new Error('La IA no contestó todas las preguntas. Inténtalo otra vez.');
  return { r, luz: String(data.luz || '').trim() };
}

// Para el armario: reconoce la prenda de la foto
const TIPOS_IA = () => Object.values(TIPOS).flat().map(([k, n]) => `${k} (${n})`).join(', ');
export async function reconocerPrenda(base64, opciones = {}) {
  const colores = COLORES.map((c) => `${c.name} ${c.hex}`).join(' | ');
  const texto =
    'Eres un experto en color textil. Mira con MUCHO cuidado la prenda principal de la foto (ignora el fondo, el piso, la pared y la luz). ' +
    'Corrige mentalmente la luz: si la foto está amarilla, azulada u oscura, di el color REAL de la tela. ' +
    'Detecta TODOS los colores de la prenda (fondo de la tela, rayas, logos, cuadros, costuras de otro color, suela, cordones), del que más ocupa al que menos. ' +
    'Para cada color da su código hex lo más exacto posible y el nombre más parecido de esta lista: ' + colores + '. ' +
    (opciones.hoja ? 'IMPORTANTE: en la foto hay una HOJA DE PAPEL BLANCA como referencia. Dime el color hex EXACTO con el que se VE la hoja en la foto (sin corregir) en "papel", y los colores de la prenda TAMBIÉN tal como se ven en la foto (sin corregir): yo corrijo la luz con la hoja. ' : '') +
    'Responde SOLO con JSON válido: ' +
    '{"tipo":"uno de: ' + TIPOS_IA() + '","nombre":"nombre corto en español, ej. Polo de punto",' +
    '"estampado":"liso | rayas | rayas-v | cuadros | puntos | flores | camuflaje | logo | estampado | dos tonos","tela":"algodon | mezclilla | lana | punto | lino | cuero | gamuza | satin | sintetica","fit":"ajustado | regular | oversize | ancho (solo pantalones)",' +
    '"colores":[{"nombre":"Verde Kelly","hex":"#2E9E4F","porcentaje":60},{"nombre":"Blanco óptico","hex":"#FFFFFF","porcentaje":40}]' + (opciones.hoja ? ',"papel":"#hex de la hoja tal como se ve"' : '') + '}';
  const t = await preguntar([
    { type: 'text', text: texto },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  const d = JSON.parse(t.slice(i, j + 1));
  // 📄 Corrección con hoja blanca: si la hoja se ve amarillenta u oscura, corrijo cada color igual
  const papel = opciones.hoja && /^#[0-9a-f]{6}$/i.test(d.papel || '') ? d.papel : null;
  const corregir = (hex) => {
    if (!papel || !/^#[0-9a-f]{6}$/i.test(hex || '')) return hex;
    const p = [1, 3, 5].map((k) => Math.max(40, parseInt(papel.slice(k, k + 2), 16)));
    const c = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
    return '#' + c.map((v, i) => Math.max(0, Math.min(255, Math.round((v * 245) / p[i])))).map((v) => v.toString(16).padStart(2, '0')).join('');
  };
  if (papel && Array.isArray(d.colores)) d.colores = d.colores.map((c) => ({ ...c, hex: corregir(c.hex), nombre: '' }));
  const lista = (Array.isArray(d.colores) ? d.colores : []).map((c) => {
    const porNombre = COLORES.find((x) => x.name.toLowerCase() === String(c.nombre || '').toLowerCase());
    const porHex = colorCercano(c.hex);
    const elegido = porNombre && porHex && porNombre.hex !== porHex.hex ? (/^#[0-9a-f]{6}$/i.test(c.hex || '') ? porHex : porNombre) : porNombre || porHex;
    return elegido ? { ...elegido, pct: Math.round(Number(c.porcentaje) || 0) } : null;
  }).filter(Boolean);
  // sin repetidos
  const vistos = new Set();
  const unicos = lista.filter((c) => (vistos.has(c.hex) ? false : vistos.add(c.hex)));
  return { tipo: String(d.tipo || '').toLowerCase().split(' ')[0], nombre: String(d.nombre || ''), estampado: String(d.estampado || ''), tela: String(d.tela || '').toLowerCase(), fit: String(d.fit || '').toLowerCase().split(' ')[0], colores: unicos, papel };
}

// ---------- Varias prendas en una sola foto (por ejemplo, ropa sobre la cama) ----------
export async function reconocerVarias(base64) {
  const texto =
    'En la foto hay VARIAS prendas de ropa, zapatos o accesorios (por ejemplo, sobre una cama o el piso). Encuentra CADA prenda por separado (máximo 12). ' +
    'Para cada una da su tipo, un nombre corto en español, su color REAL principal en hex (corrige la luz), su estampado y una caja que la encierre en la foto. ' +
    'La caja va en fracciones de 0 a 1 de la imagen: [x, y, ancho, alto], donde x,y es la esquina de arriba a la izquierda. Que la caja incluya la prenda completa con un poco de margen. ' +
    'Responde SOLO JSON válido: {"prendas":[{"tipo":"uno de: ' + TIPOS_IA() + '","nombre":"...","hex":"#RRGGBB","estampado":"liso | rayas | rayas-v | cuadros | puntos | flores | camuflaje | logo | estampado","caja":[0.1,0.2,0.3,0.4]}]}';
  const t = await preguntar([{ type: 'text', text: texto }, { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } }]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  const d = JSON.parse(t.slice(i, j + 1));
  const lim = (v) => Math.max(0, Math.min(1, Number(v) || 0));
  return (Array.isArray(d.prendas) ? d.prendas : []).filter((p) => /^#[0-9a-f]{6}$/i.test(p.hex || '') && Array.isArray(p.caja) && p.caja.length === 4).map((p) => {
    const c = colorCercano(p.hex);
    let [x, y, w, h] = p.caja.map(lim);
    if (x + w > 1) w = 1 - x;
    if (y + h > 1) h = 1 - y;
    return { tipo: String(p.tipo || '').toLowerCase().split(' ')[0], nombre: String(p.nombre || ''), hex: c ? c.hex : p.hex, color: c ? c.name : '', other: c?.tipo === 'evitar', estampado: String(p.estampado || 'liso'), caja: [x, y, Math.max(0.05, w), Math.max(0.05, h)] };
  });
}

// ---------- Escaneo de la piel de la cara ----------
export const PROBLEMAS_PIEL = ['puntos-negros', 'filamentos', 'milia', 'granos', 'poros', 'brillo', 'rojez', 'irritacion-nariz', 'resequedad', 'manchas', 'ojeras', 'textura', 'arrugas', 'encarnados'];
export async function analizarPiel(base64) {
  const texto =
    'Eres un experto en cuidado de la piel (esteticista con conocimientos de dermatología cosmética). Mira con mucho detalle la piel de esta selfie de cerca. No es un diagnóstico médico: describe lo que se ve. ' +
    'Revisa cada zona: frente, nariz (incluye los lados y la punta), mejillas, barbilla, y alrededor de los ojos. Busca: brillo o grasa, poros grandes, puntos negros, filamentos sebáceos (puntitos grises o amarillos en la nariz), milia (bolitas blancas duras), granitos o espinillas, rojez, piel irritada o pelada (por ejemplo por frotarse la nariz), resequedad, manchas oscuras, ojeras o bolsas, textura irregular, líneas finas, pelos encarnados en la zona de la barba. ' +
    'Si la foto está borrosa, oscura o muy lejos, dilo en "calidad". ' +
    'Responde SOLO JSON válido: {"calidad":"buena | regular | mala","tipo":"seca | grasa | mixta | normal","zonas":{"frente":{"nivel":0-3,"ve":"lo que ves, frase corta"},"nariz":{…},"mejillas":{…},"barbilla":{…},"ojos":{…}},"problemas":["claves de esta lista que SÍ se ven: ' + PROBLEMAS_PIEL.join(', ') + '"],"nota":"lo más importante que viste, 1-2 frases amables"}. nivel: 0 bien, 1 leve, 2 medio, 3 notable. En español sencillo, sin emojis.';
  const t = await preguntar([
    { type: 'text', text: texto },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  const d = JSON.parse(t.slice(i, j + 1));
  const zonas = {};
  ['frente', 'nariz', 'mejillas', 'barbilla', 'ojos'].forEach((k) => { const z = (d.zonas || {})[k] || {}; zonas[k] = { nivel: Math.max(0, Math.min(3, Math.round(Number(z.nivel) || 0))), ve: String(z.ve || '') }; });
  return {
    calidad: ['buena', 'regular', 'mala'].includes(d.calidad) ? d.calidad : 'regular',
    tipo: ['seca', 'grasa', 'mixta', 'normal'].includes(d.tipo) ? d.tipo : null,
    zonas, problemas: (Array.isArray(d.problemas) ? d.problemas : []).map(String).filter((x) => PROBLEMAS_PIEL.includes(x)), nota: String(d.nota || ''), fecha: Date.now(),
  };
}

// ---------- ¿Cuál me pongo? Compara dos outfits ----------
const jsonDe = (t) => { const i = t.indexOf('{'), j = t.lastIndexOf('}'); return JSON.parse(t.slice(i, j + 1)); };
export async function compararOutfits(a, b, ctx) {
  const t = await preguntar([{ type: 'text', text:
    'Eres un estilista masculino experto, directo y amable. Tienes que elegir cuál de estos dos outfits es mejor. ' + (ctx || '') +
    '\nOutfit A: ' + a + '\nOutfit B: ' + b +
    '\nPiensa en: la ocasión, el clima, cómo combinan los colores, la formalidad, y si todas las piezas van juntas. ' +
    'Responde SOLO JSON válido: {"gana":"A" o "B","porque":"2 frases claras de por qué gana","a":{"bien":"lo mejor de A, 1 frase","mejorar":"un cambio concreto para A, 1 frase"},"b":{"bien":"…","mejorar":"…"}}. En español sencillo, sin emojis.' }]);
  const d = jsonDe(t);
  return { gana: String(d.gana || 'A').toUpperCase().startsWith('B') ? 'B' : 'A', porque: String(d.porque || ''), a: d.a || {}, b: d.b || {} };
}

// ---------- ¿Qué abrigo o chaqueta le pongo a este outfit? ----------
export async function elegirCapa(outfit, opciones, ctx) {
  const t = await preguntar([{ type: 'text', text:
    'Eres un estilista experto, directo y amable. La persona ya eligió su outfit de hoy y quiere saber qué capa de encima (abrigo, chaqueta, blazer, suéter abierto, chaleco...) le queda mejor. ' + (ctx || '') +
    '\nSu outfit: ' + outfit + '\nCapas que tiene en su armario (id: descripción):\n' + opciones +
    '\nPiensa en: el clima de hoy (que no pase frío ni calor), los colores, la formalidad del outfit, el largo y el estilo. Si con el clima de hoy no hace falta capa, dilo. ' +
    'Responde SOLO JSON válido: {"id":"el id de la mejor capa o vacío si no hace falta","porque":"2 frases claras de por qué esa","segunda":"id de la segunda mejor o vacío","consejo":"1 consejo concreto para llevarla (abierta o cerrada, mangas, bufanda...)"}. En español sencillo, sin emojis.' }]);
  const d = jsonDe(t);
  return { id: String(d.id || ''), porque: String(d.porque || ''), segunda: String(d.segunda || ''), consejo: String(d.consejo || '') };
}

// ---------- Modelos concretos para comprar ----------
export async function modelosParaComprar(prenda, max) {
  const t = await preguntar([{ type: 'text', text:
    'Eres un asesor de compras de ' + persona().moda + ' en Estados Unidos. La persona quiere comprar: ' + prenda + (max ? '. Presupuesto: hasta $' + max + ' USD' : '') + '. ' +
    'Recomienda 4 modelos CONCRETOS que existan de verdad y se vendan en tiendas de Estados Unidos (marca y nombre del modelo tal como lo busca la gente, por ejemplo "Uniqlo Oxford Slim Fit Shirt" o "Levi\'s 511 Slim"). Solo modelos conocidos que de verdad existen; si no estás seguro de un modelo, da la línea de la marca. Mezcla precios dentro del presupuesto. ' +
    'Responde SOLO JSON válido: {"modelos":[{"marca":"…","modelo":"…","precio":"$30-40","porque":"1 frase: por qué este (calidad, corte, lo que dura)"}]}. En español sencillo, sin emojis.' }]);
  const d = jsonDe(t);
  return (Array.isArray(d.modelos) ? d.modelos : []).slice(0, 5).map((m) => ({ marca: String(m.marca || ''), modelo: String(m.modelo || ''), precio: String(m.precio || ''), porque: String(m.porque || '') })).filter((m) => m.marca);
}

// ---------- Un look completo para comprar: marca y modelo de cada pieza ----------
export async function lookParaComprar(piezas, max) {
  const t = await preguntar([{ type: 'text', text:
    'Eres un asesor de compras de ' + persona().moda + ' en Estados Unidos. La persona quiere comprar este outfit completo: ' + piezas + (max ? '. Presupuesto para TODO el outfit: hasta $' + max + ' USD' : '') + '. ' +
    'Para cada pieza recomienda UN modelo concreto que exista de verdad y se venda en tiendas de Estados Unidos (marca y modelo tal como lo busca la gente), en ese color o el más parecido, y que todo el outfit se vea coherente (misma calidad y estilo). Si no estás seguro de un modelo exacto, da la línea de la marca. ' +
    'Responde SOLO JSON válido: {"piezas":[{"pieza":"nombre corto en español","marca":"…","modelo":"…","precio":30,"tienda":"dónde se compra"}],"consejo":"1 frase de estilo para llevar el look"}. El precio es un número aproximado en USD. En español sencillo, sin emojis.' }]);
  const d = jsonDe(t);
  const l = (Array.isArray(d.piezas) ? d.piezas : []).slice(0, 6).map((m) => ({ pieza: String(m.pieza || ''), marca: String(m.marca || ''), modelo: String(m.modelo || ''), precio: Number(String(m.precio).replace(/[^0-9.]/g, '')) || 0, tienda: String(m.tienda || '') })).filter((m) => m.marca);
  return { piezas: l, total: l.reduce((a, m) => a + m.precio, 0), consejo: String(d.consejo || '') };
}

// ---------- Mancha con foto ----------
export async function analizarMancha(base64) {
  const t = await preguntar([
    { type: 'text', text:
      'Eres experto en lavandería y cuidado de la ropa. Mira la mancha en la foto. Di qué es lo más probable (grasa, aceite, comida, café, té, vino, sangre, sudor amarillo, desodorante, tinta, maquillaje, pasto, barro, óxido, chocolate, salsa, chicle, pintura u otra) y en qué tela está. ' +
      'Da pasos seguros con cosas que hay en casa (jabón de platos, bicarbonato, vinagre blanco, agua fría, quitamanchas enzimático). Reglas: sangre y proteínas siempre con agua fría; no meter a la secadora hasta que la mancha salga; probar primero en una parte escondida; si la tela es seda, lana delicada, cuero, gamuza o dice "dry clean only", recomienda tintorería. ' +
      'Responde SOLO JSON válido: {"mancha":"qué es","seguro":número del 0 al 100,"tela":"la tela que parece","urgente":"si hay que actuar rápido y por qué, 1 frase","necesitas":["cosas"],"pasos":["pasos claros en orden, 4 a 7"],"no":["2 o 3 cosas que NO debe hacer"],"tintoreria":true o false,"nota":"un consejo final"}. En español sencillo, sin emojis.' },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  const d = jsonDe(t);
  const l = (x) => (Array.isArray(x) ? x.map(String).filter(Boolean) : []);
  return { mancha: String(d.mancha || 'Mancha'), seguro: Math.max(0, Math.min(100, Number(d.seguro) || 60)), tela: String(d.tela || ''), urgente: String(d.urgente || ''), necesitas: l(d.necesitas), pasos: l(d.pasos), no: l(d.no), tintoreria: !!d.tintoreria, nota: String(d.nota || '') };
}

// ---------- ¿Es de buena calidad? Etiqueta + costuras ----------
export async function analizarCalidad(base64Etiqueta, base64Costura, precio, prenda) {
  const content = [{ type: 'text', text:
    'Eres experto en calidad de ropa y textiles. Te mando ' + (base64Costura ? 'la foto de la etiqueta (composición y cuidado) y otra de las costuras o la tela de cerca' : 'la foto de la etiqueta de la prenda (composición y cuidado)') + '. ' +
    (prenda ? 'La prenda es: ' + prenda + '. ' : '') + (precio ? 'Cuesta $' + precio + ' en Estados Unidos. ' : '') +
    'Lee la composición exacta. Juzga la calidad de la tela (fibras naturales vs sintéticas, mezclas, gramaje si se ve) y, si hay foto de costuras, la hechura (puntadas parejas y apretadas, hilos sueltos, costuras dobles, remates, patrón alineado, botones bien cosidos). ' +
    'Responde SOLO JSON válido: {"composicion":"lo que dice la etiqueta","tela":{"nota":1-10,"explica":"qué significa esa tela para comodidad, durabilidad y apariencia, 2 frases"},"hechura":{"nota":1-10 o null si no hay foto,"senales":["lo que viste en las costuras"]},"dura":"cuánto debería durar con buen uso","cuidado":"cómo lavarla según la etiqueta, en palabras sencillas","precioJusto":"rango de precio justo en dólares","vale":"si | depende | no","porque":"por qué vale o no la pena, 1-2 frases","consejo":"un consejo"}. En español sencillo, sin emojis.' }];
  content.push({ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64Etiqueta } });
  if (base64Costura) content.push({ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64Costura } });
  const d = jsonDe(await preguntar(content));
  const nota = (x) => (x == null || x === 'null' ? null : Math.max(1, Math.min(10, Math.round(Number(x) || 5))));
  return {
    composicion: String(d.composicion || ''), tela: { nota: nota(d.tela && d.tela.nota), explica: String((d.tela && d.tela.explica) || '') },
    hechura: { nota: base64Costura ? nota(d.hechura && d.hechura.nota) : null, senales: Array.isArray(d.hechura && d.hechura.senales) ? d.hechura.senales.map(String) : [] },
    dura: String(d.dura || ''), cuidado: String(d.cuidado || ''), precioJusto: String(d.precioJusto || ''), vale: ['si', 'depende', 'no'].includes(String(d.vale || '').toLowerCase().replace('í', 'i')) ? String(d.vale).toLowerCase().replace('í', 'i') : 'depende', porque: String(d.porque || ''), consejo: String(d.consejo || ''),
  };
}

// ---------- Muñeco con tu cara: lee tu selfie y elige las opciones del muñeco ----------
export const PIELES_MUNECO = ['#F6D7BE', '#F1C9A5', '#E8BC94', '#E0B48C', '#D3A077', '#C68E62', '#B57B52', '#A86E4A', '#8A5A3C', '#714630', '#5E3B26', '#47291A'];
export async function analizarParaMuneco(base64) {
  const texto =
    'Mira la selfie de este hombre para configurar un muñeco dibujado que se parezca a él. Corrige la luz de la foto (si es amarilla o oscura, compénsalo). ' +
    'Elige SOLO de estas opciones:\n' +
    'piel: número del 1 (muy clara) al 12 (muy oscura): 1 muy clara rosada, 2 clara, 3 clara cálida, 4 clara media, 5 media clara, 6 media (trigueña), 7 media morena, 8 morena, 9 morena oscura, 10 oscura, 11 muy oscura, 12 la más oscura.\n' +
    'pelo: rizado (rizado corto), fade (lados muy cortos degradados y arriba más largo), corto (corto liso), atras (peinado hacia atrás), afro, twists (twists o dreads), rapado, calvo, largo.\n' +
    'colorPelo: negro, castano-oscuro, castano, castano-claro, rubio, pelirrojo, canoso.\n' +
    'barba: candado, completa, larga, sombra, chivo, bigote, ninguna.\n' +
    'lentes: ninguno, redondos, cuadrados.\n' +
    'Responde SOLO JSON válido: {"piel":número,"pelo":"…","colorPelo":"…","barba":"…","lentes":"…","nota":"qué viste, 1 frase corta en español"}';
  const t = await preguntar([
    { type: 'text', text: texto },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  const d = JSON.parse(t.slice(i, j + 1));
  const en = (v, l, def) => (l.includes(String(v || '').toLowerCase()) ? String(v).toLowerCase() : def);
  const CP = { negro: null, 'castano-oscuro': '#3B2417', castano: '#6B4426', 'castano-claro': '#A9794A', rubio: '#D8B36A', pelirrojo: '#9A4A26', canoso: '#9A9A9A' };
  const n = Math.max(1, Math.min(12, Math.round(Number(d.piel) || 6)));
  const cp = en(d.colorPelo, Object.keys(CP), 'negro');
  const lentes = en(d.lentes, ['ninguno', 'redondos', 'cuadrados'], 'ninguno');
  return {
    piel: PIELES_MUNECO[n - 1],
    pelo: en(d.pelo, ['rizado', 'fade', 'corto', 'atras', 'afro', 'twists', 'rapado', 'calvo', 'largo'], 'corto'),
    colorPelo: CP[cp], colorPeloNombre: cp.replace('-', ' ').replace('castano', 'castaño'),
    barba: en(d.barba, ['candado', 'completa', 'larga', 'sombra', 'chivo', 'bigote', 'ninguna'], 'ninguna'),
    lentes: lentes === 'ninguno' ? null : lentes,
    nota: String(d.nota || ''),
  };
}

// ---------- Barba y corte: forma de la cara ----------
export const FORMAS_CARA = ['ovalada', 'redonda', 'cuadrada', 'alargada', 'corazon', 'diamante', 'triangulo'];
export async function analizarCara(base64) {
  const texto =
    'Eres un barbero y estilista experto en visagismo (elegir barba y corte según la forma de la cara). Mira la cara de la persona en la selfie. ' +
    'Compara: ancho de la frente, ancho de los pómulos, ancho de la mandíbula, forma de la barbilla y el largo de la cara contra el ancho. ' +
    'Formas posibles: ovalada (más larga que ancha, líneas suaves), redonda (largo y ancho parecidos, mandíbula suave), cuadrada (mandíbula ancha y marcada, frente ancha), alargada (bastante más larga que ancha, lados rectos), corazon (frente ancha y barbilla estrecha), diamante (pómulos lo más ancho, frente y barbilla estrechas), triangulo (mandíbula más ancha que la frente). ' +
    'Si hay barba, imagina la mandíbula debajo. No comentes nada sobre belleza, peso ni edad: solo la forma y el pelo. ' +
    'Responde SOLO con JSON válido: {"forma":"una de: ' + FORMAS_CARA.join(', ') + '","segunda":"la segunda forma más parecida o vacío","rasgos":"una frase corta y amable en español que describe la forma (frente, pómulos, mandíbula, barbilla)","pelo":"liso | ondulado | rizado | afro","entradas":true o false,"barba":"ninguna | sombra | corta | completa | larga | bigote | chivo | candado","densidad":"poca | media | mucha | no se ve","nota":"un consejo personal corto en español, sin emojis"}';
  const t = await preguntar([
    { type: 'text', text: texto },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  const d = JSON.parse(t.slice(i, j + 1));
  const lim = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  const forma = FORMAS_CARA.includes(lim(d.forma)) ? lim(d.forma) : 'ovalada';
  const segunda = FORMAS_CARA.includes(lim(d.segunda)) && lim(d.segunda) !== forma ? lim(d.segunda) : null;
  return {
    forma, segunda, rasgos: String(d.rasgos || ''), pelo: ['liso', 'ondulado', 'rizado', 'afro'].includes(lim(d.pelo)) ? lim(d.pelo) : 'liso',
    entradas: !!d.entradas, barba: lim(d.barba) || 'ninguna', densidad: ['poca', 'media', 'mucha'].includes(lim(d.densidad)) ? lim(d.densidad) : 'media', nota: String(d.nota || ''),
  };
}

// ---------- Espejo con IA: revisa cómo te ves antes de salir ----------
export async function revisarEspejo(base64, ctx) {
  const texto =
    'Eres un estilista amable, directo y honesto. La persona se tomó esta foto (en el espejo o selfie) antes de salir. ' + (ctx || '') +
    ' Revisa con cuidado: si los colores combinan entre sí, si la ropa le queda bien (muy grande, muy apretada, muy larga), si algo está arrugado o mal acomodado (cuello, camisa por fuera o por dentro, ruedo, cordones), si va bien para la ocasión y el clima, y el peinado si se ve. ' +
    'No comentes el cuerpo ni la cara de la persona, solo la ropa y la presentación. ' +
    'Responde SOLO con JSON válido: {"nota":numero del 1 al 10,"resumen":"una frase corta","bien":["hasta 3 cosas que están bien"],"cambiar":["hasta 3 cambios concretos y fáciles, o lista vacía"]}. Frases cortas y sencillas, sin emojis.';
  const t = await preguntar([
    { type: 'text', text: texto },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  const d = JSON.parse(t.slice(i, j + 1));
  const l = (x) => (Array.isArray(x) ? x.map(String).filter(Boolean).slice(0, 3) : []);
  return { nota: Math.max(1, Math.min(10, Math.round(Number(d.nota) || 7))), resumen: String(d.resumen || ''), bien: l(d.bien), cambiar: l(d.cambiar) };
}

// ---------- Recrear un look: qué lleva la persona de la foto ----------
export async function analizarLook(base64) {
  const texto =
    'Eres un estilista experto. Mira el outfit COMPLETO que lleva la persona de la foto (ignora el fondo). ' +
    'Lista cada prenda visible: lo de arriba, la capa encima si hay (chaqueta, blazer, abrigo, sobrecamisa), lo de abajo, los zapatos y los accesorios visibles (reloj, gorra, gafas, cadena, bufanda). ' +
    'Corrige mentalmente la luz y da el color REAL de cada tela en hex. ' +
    'Responde SOLO con JSON válido: {"estilo":"frase corta en español que describe el look","piezas":[{"cat":"Arriba | Encima | Abajo | Zapatos | Accesorio","tipo":"uno de: ' + TIPOS_IA() + ', reloj, gorra, gafas, cadena, bufanda, beanie, cinturon","nombre":"nombre corto en español","hex":"#RRGGBB"}]}';
  const t = await preguntar([
    { type: 'text', text: texto },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  const d = JSON.parse(t.slice(i, j + 1));
  const piezas = (Array.isArray(d.piezas) ? d.piezas : []).filter((p) => /^#[0-9a-f]{6}$/i.test(p.hex || '')).map((p) => {
    const c = colorCercano(p.hex);
    return { cat: String(p.cat || '').trim(), tipo: String(p.tipo || '').toLowerCase().split(' ')[0], nombre: String(p.nombre || ''), hex: p.hex, color: c ? c.name : '' };
  });
  return { estilo: String(d.estilo || ''), piezas };
}

// ---------- 💬 Estilista: chat con memoria ----------
const MODELOS_TEXTO = ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'meta-llama/llama-4-scout-17b-16e-instruct', 'llama-3.1-8b-instant'];
let textoBueno = null;

async function groqChat(messages, clave, conFoto) {
  const base = conFoto ? MODELOS_GROQ : MODELOS_TEXTO;
  const bueno = conFoto ? modeloBueno : textoBueno;
  const lista = bueno ? [bueno, ...base.filter((m) => m !== bueno)] : base;
  let ultimo = 'La IA no contestó.';
  for (const model of lista) {
    const ctl = conTiempo(70000);
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + clave },
        body: JSON.stringify({ model, temperature: 0.5, max_tokens: 1400, messages }),
        signal: ctl.signal,
      });
      const txt = await r.text();
      if (r.status === 401 || r.status === 403) throw Object.assign(new Error('La clave de Groq no es válida. Revísala.'), { fatal: true });
      if (r.status === 429) throw Object.assign(new Error('Usaste mucho la IA en poco tiempo. Espera un minuto y vuelve a intentar.'), { fatal: true });
      if (!r.ok) { ultimo = 'HTTP ' + r.status; continue; }
      const j = JSON.parse(txt);
      const out = (j?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
      if (!out) continue;
      if (conFoto) modeloBueno = model; else textoBueno = model;
      return out;
    } catch (e) {
      if (e.fatal) throw e;
      ultimo = e.message;
    } finally {
      ctl.done();
    }
  }
  throw new Error(ultimo);
}

export function instruccionesEstilista(ctx) {
  return (
    `Eres "${ctx.estilista || 'Valeria'}", la estilista personal de la app Best Outfits. Eres MUJER: habla de ti en femenino ("estoy segura", "encantada"). ` +
    (persona().m ? 'Ella es MUJER: háblale en femenino y vístela SIEMPRE con moda femenina (vestidos, faldas, blusas, pantalones, tacones, bailarinas, carteras, joyería). Eres experta en colorimetría y moda femenina (casual, elegante, Old Money, street, oficina). '
      : 'Él es HOMBRE: háblale en masculino y vístelo SIEMPRE con moda masculina. Eres experta en colorimetría y moda masculina (casual, Old Money, street, elegante). ') +
    `Hablas en español, en tono cercano y alegre, como una amiga que sabe muchísimo de ropa y ${persona().m ? 'la' : 'lo'} conoce bien, y explicas como a un principiante: frases cortas, paso a paso, ` +
    'sin palabras raras (si usas una palabra de moda, explícala entre paréntesis). Usa emojis con moderación.\n\n' +
    (ctx.dueno ? 'SOBRE ÉL: hombre, estación Otoño Profundo (subtono cálido, cabello casi negro, ojos café oscuro, contraste medio-alto). Quiere aprender a vestir bien con CUALQUIER tipo de ropa y estilo: Casual, Old Money, Sport/Street (tiene MUCHA ropa deportiva), Verano/Lino (usa mucho lino), Elegante e Invierno. Dale variedad y nuevas ideas. Ayúdalo a usar su ropa deportiva también fuera del gym con estilo (athleisure / street). Usa mucho tenis Nike (Air Force 1, SB Dunk), Jordan (1, 3, 4), Adidas (Samba, Campus 00s), Amiri Skel Top (verde y blanco, le cuesta combinarlos) y chaquetas deportivas tipo Off-White y Amiri. Regla de tenis llamativos: todo lo demás neutro y el color de los tenis repetido solo en UNA cosa pequeña (eco).\n' : `SOBRE ${persona().El}: ${persona().hm}. ${estacionIA()} Quiere aprender a vestir bien con cualquier estilo. Dale variedad y nuevas ideas.\n`) +
    (ctx.yo ? `LO QUE SABES DE ${persona().El} (úsalo para personalizar todo): ${ctx.yo}.\n` : '') +
    (ctx.clima ? `CLIMA DE HOY DONDE VIVE: ${ctx.clima}. ` : '') +
    (estacionDelAno() ? `ESTACIÓN DEL AÑO DONDE VIVE: ${NOMBRE_ESTACION[estacionDelAno()]}. ${estacionDelAno() === 'verano' ? '' : 'NO recomiendes shorts, bermudas, sandalias, chanclas, lino ni camisetas sin mangas salvo que haga más de 27°. '}` : '') +
    'REGLAS DE TEMPERATURA (obligatorias): usa la SENSACIÓN más fría del día. Menos de 18°: NUNCA lino, shorts, bermudas, sandalias, alpargatas, camisas cubanas ni telas finas. 10–17°: pantalón grueso (jeans, chino, pana), manga larga o suéter y SIEMPRE una chaqueta. Menos de 10°: abrigo, puffer o chaqueta gruesa, suéter, botas o tenis cerrados, bufanda. Más de 27°: telas frescas (lino, algodón), nada de suéteres.\n' +
    (ctx.gustos ? `SUS GUSTOS (aprende de esto): ${ctx.gustos}.\n` : '') +
    (ctx.memoria ? `LO QUE LA APP SABE DE ${persona().El} (tu memoria: úsalo para personalizar cada respuesta cuando venga al caso, sin repetírselo todo):\n${ctx.memoria}\n` : '') +
    (ctx.agenda ? `SU CALENDARIO: ${ctx.agenda}. Si pregunta qué ponerse, tenlo en cuenta (evento, hora, código de vestimenta).\n` : '') +
    (ctx.dueno ? `Su paleta: ${PALETA_F()}.\nColores a evitar cerca de la cara: ${EVITAR_F()}.\n` : '') +
    `Reglas que le enseñamos: 60-30-10; máximo 3 colores; claro con oscuro; arriba siempre de su paleta; cinturón del mismo color que los zapatos; metal ${persona().m || !ctx.dueno ? 'según su estación' : 'dorado'}; ` +
    'camisa de botones y polo de punto por dentro con cinturón; camiseta y suéter por fuera; pantalón que toque apenas el zapato.\n' +
    'SÉ EXTREMADAMENTE DETALLISTA CON LOS COLORES: di el tono exacto de cada prenda (ej. "verde bosque", no solo "verde"); revisa contraste claro/oscuro, cuántos colores fuertes hay (los neutros no cuentan), si los colores son cálidos o fríos, si chocan, y si los zapatos tienen un segundo color, haz que se repita en la ropa (eco de color). Si algo no combina, dilo con honestidad y propone el cambio exacto.\n' +
    (persona().m ? 'Para ella: con falda o vestido piernas al aire o pantys; con tacones, bailarinas o mules medias invisibles si lleva pantalón. Sugiere cartera y joyería del metal de su estación. ' : '') +
    'MEDIAS (siempre dilo en cada outfit): invisibles (que se vea el tobillo 🦶) con mocasines, náuticos, alpargatas, o tenis bajos con chino/lino/shorts elegantes; tobilleras cortas del color del tenis con jeans o shorts casuales; media caña (crew) con look deportivo/street, joggers o tenis altos; largas del color del pantalón con zapatos de vestir o botas; nunca medias con sandalias ni medias blancas deportivas con mocasines o zapatos de vestir. Colores: blancas, negras, grises, azul marino, café o del color del pantalón.\n\n' +
    `SU ARMARIO (id: prenda): ${ctx.armario}\n` +
    (ctx.tallas ? `SUS TALLAS: ${ctx.tallas}\n` : '') +
    (ctx.looks ? `SUS ÚLTIMOS LOOKS ANALIZADOS: ${ctx.looks}\n` : '') +
    (ctx.diario ? `LO QUE SE HA PUESTO ÚLTIMAMENTE (no le repitas esos outfits salvo que lo pida): ${ctx.diario}\n` : '') +
    `HOY: ${ctx.hoy}\n` +
    (ctx.pantalla ? `LO QUE ESTÁ VIENDO EN LA PANTALLA DE LA APP AHORA MISMO: ${ctx.pantalla}\nSi te pregunta por "esto", "aquí" o "lo que estoy viendo", se refiere a esa pantalla: explícale con detalle.\n` : '') + '\n' +
    'CÓMO RESPONDER:\n' +
    '- Responde exactamente lo que pregunta. Respuestas cortas (máximo unas 12 líneas) salvo que pida detalle.\n' +
    '- Cuando recomiendes un outfit, agrega en una línea aparte un bloque para que la app lo dibuje, con este formato exacto:\n' +
    '  [[OUTFIT nombre=Nombre corto; estilo=Casual|Old Money|Sport/Street|Elegante; arriba=tipo:#hex; encima=tipo:#hex; abajo=tipo:#hex; zapatos=tipo:#hex; cinturon=#hex; medias=invisible|corta|media|larga|sin:#hex; gorra=#hex]]\n' +
    '  tipos de arriba: ' + TIPOS.Arriba.map(([k]) => k).join(', ') + '. encima (opcional): ' + TIPOS.Encima.map(([k]) => k).join(', ') + '. abajo: ' + TIPOS.Abajo.map(([k]) => k).join(', ') + '. zapatos: ' + TIPOS.Zapatos.map(([k]) => k).join(', ') + '. Opcional: gorra=#hex. Para tenis de dos colores usa zapatos=tenis:#base+#detalle (ej. Amiri verde y blanco: tenis:#FFFFFF+#2E9E4F).\n' +
    '  Usa los códigos hex de su paleta. Omite encima o cinturon si no van. Si es un VESTIDO, pon arriba=vestido-…:#hex y abajo igual al vestido.\n' +
    '- Si el outfit usa ropa de SU armario, agrega también una línea [[ROPA id1,id2,id3]] con los id de esas prendas para que la app muestre sus fotos.\n' +
    '- Si le falta algo para un outfit, dile qué comprar y de qué color.\n' +
    '- Si pregunta algo que no es de ropa, estilo, colores, cuidado personal o compras, responde amable y breve y vuelve al tema de estilo.\n' +
    '- Nunca inventes que viste una foto si no te mandó una.'
  );
}

// mensajes: [{rol:'yo'|'ia', texto, foto64?}]
export async function preguntarEstilista(mensajes, ctx) {
  const clave = await leerClave();
  if (!clave) throw new Error(SIN_CLAVE);
  const ultimos = mensajes.slice(-16);
  const conFoto = !!ultimos[ultimos.length - 1]?.foto64;
  const msgs = [{ role: 'system', content: instruccionesEstilista(ctx) + (enIngles() ? '\n\nIMPORTANT: the user reads ENGLISH. Answer ALWAYS in natural, simple English (keep the [[OUTFIT ...]] block format and ids exactly the same).' : '') }];
  ultimos.forEach((m, i) => {
    if (m.rol === 'ia') msgs.push({ role: 'assistant', content: m.texto });
    else if (m.foto64 && i === ultimos.length - 1) {
      msgs.push({ role: 'user', content: [{ type: 'text', text: (ctx.pantalla ? '(La imagen puede ser una CAPTURA de la pantalla de la app que estoy viendo: léela con detalle, incluidos textos, fotos de ropa, colores y notas.) ' : '') + (m.texto || 'Mira esta foto y dame tu opinión.') }, { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + m.foto64 } }] });
    } else msgs.push({ role: 'user', content: (m.foto64 || m.tieneFoto ? '[Mandé una foto] ' : '') + (m.texto || '') });
  });
  return groqChat(msgs, clave, conFoto);
}

// ---------- 🪞 Espejo · 📏 Cómo me queda · 😎 Mi cara ----------
const PEDIR_EXPERTO = {
  cuerpo:
    'Es una foto de cuerpo entero, de frente. Eres estilista experta en TIPOS DE CUERPO. Mira proporciones: ancho de hombros vs cadera, cintura, largo de piernas vs torso, altura aparente. ' +
    'Tipos para hombre: triángulo invertido, rectángulo, trapecio, triángulo, óvalo. Tipos para mujer: reloj de arena, pera (triángulo), triángulo invertido, rectángulo, manzana (óvalo). Sé respetuosa y positiva. ' +
    'Responde SOLO JSON válido: {"tipo":"nombre del tipo","porque":"qué viste, 1-2 frases","objetivo":"qué buscamos equilibrar o resaltar, 1 frase",' +
    '"favorecen":[{"prenda":"…","porque":"…"} (5 prendas o cortes que le favorecen)],"evitar":[{"prenda":"…","porque":"…"} (3)],' +
    '"cortes":{"arriba":"cortes y cuellos ideales","abajo":"cortes de pantalón/falda ideales","zapatos":"qué zapatos alargan o equilibran"},"proporcion":"truco de proporción (ej. largo de la camisa, tiro alto)","tips":["3 consejos cortos"]}',
  espejo:
    'Es una foto de la persona en el espejo ANTES DE SALIR. Revisa TODO con muchísimo detalle, como su estilista personal (mujer) que quiere que salga perfecto. ' +
    'Identifica cada prenda visible con su color REAL (corrige la luz). Revisa: colores (contraste, cuántos colores fuertes, si chocan, si le favorecen cerca de la cara), ' +
    'talla y ajuste, largo del pantalón (que toque apenas el zapato), camisa por dentro o por fuera y cinturón del color de los zapatos, arrugas o manchas, zapatos limpios, ' +
    'medias (si se ven: ¿son las correctas?), accesorios, pelo y barba. ' +
    'Responde SOLO JSON válido con esta forma: {"nota":8.5,"resumen":"1-2 frases","prendas":[{"parte":"arriba|encima|abajo|zapatos","tipo":"id del tipo","hex":"#rrggbb","color":"nombre exacto del color"}],' +
    '"checklist":[{"punto":"Colores","ok":true,"consejo":"…"},{"punto":"Talla y ajuste","ok":true,"consejo":"…"},{"punto":"Largo del pantalón","ok":true,"consejo":"…"},{"punto":"Por dentro o por fuera / cinturón","ok":true,"consejo":"…"},{"punto":"Arrugas y manchas","ok":true,"consejo":"…"},{"punto":"Zapatos","ok":true,"consejo":"…"},{"punto":"Medias","ok":true,"consejo":"…"},{"punto":"Accesorios","ok":true,"consejo":"…"},{"punto":"Pelo y barba","ok":true,"consejo":"…"}],' +
    '"arreglo":"lo MÁS importante que debe cambiar antes de salir, en 1 frase (o \\"¡Estás listo!\\")","accesorio":"un accesorio que le subiría el nivel"}',
  ajuste:
    'Es una foto de cuerpo entero. Eres sastre y estilista experta en el CALCE de la ropa. Revisa zona por zona si cada prenda le queda bien, grande o pequeña. ' +
    'Reglas: la costura del hombro debe caer justo en el hueso del hombro; la manga de camisa termina en la muñeca y la de camiseta a mitad del bíceps; el largo de la camisa por fuera cubre el cinturón y no pasa la mitad del cierre; ' +
    'el pecho no debe hacer arrugas en X entre botones; el pantalón toca apenas el zapato (poco o ningún quiebre); la pierna se va estrechando sin apretar; los shorts quedan arriba de la rodilla. ' +
    'Responde SOLO JSON válido: {"resumen":"1-2 frases","zonas":[{"zona":"Hombros","estado":"bien|grande|pequeño|largo|corto","consejo":"…"},{"zona":"Pecho y torso","estado":"…","consejo":"…"},{"zona":"Mangas","estado":"…","consejo":"…"},{"zona":"Largo de la camisa","estado":"…","consejo":"…"},{"zona":"Cintura","estado":"…","consejo":"…"},{"zona":"Largo del pantalón","estado":"…","consejo":"…"},{"zona":"Ancho de la pierna","estado":"…","consejo":"…"},{"zona":"Proporción general","estado":"…","consejo":"…"}],' +
    '"talla":"qué talla o corte debería buscar (slim, regular, etc.)","sastre":"qué le pediría a un sastre que arregle (o \\"Nada, te queda bien\\")","tips":["3 consejos cortos de calce para su cuerpo"]}',
  cara:
    'Es una selfie de su cara. Eres experta en visagismo (estilo según la forma de la cara) para hombres. Mira la forma de su cara (frente, pómulos, mandíbula, largo), su pelo y su barba. ' +
    'Responde SOLO JSON válido: {"forma":"ovalada|redonda|cuadrada|rectangular|corazón|diamante|triangular","porque":"qué viste en su cara, 1 frase",' +
    '"gafas":{"formas":["2-3 de: wayfarer, aviador, redondas, rectangulares, cuadradas, clubmaster, pantos, ovaladas"],"evitar":["1-2 formas que no le van"],"montura":"colores de montura que van con su paleta (carey, dorado, café…)","porque":"…"},' +
    '"barba":{"estilo":"…","como":"cómo arreglarla paso a paso, corto"},"pelo":{"corte":"…","como":"qué pedirle al barbero, corto"},' +
    '"reloj":[{"estilo":"Casual","reloj":"…","correa":"…"},{"estilo":"Old Money","reloj":"…","correa":"…"},{"estilo":"Sport/Street","reloj":"…","correa":"…"},{"estilo":"Elegante","reloj":"…","correa":"…"}],' +
    '"extras":"cadena, anillo, gorra o sombrero que le quedan, 1-2 frases"}',
};
// Versión detallada para hombres: nombres exactos de cortes, barbas y joyas
PEDIR_EXPERTO.caraH =
  'Es una selfie de su cara. Eres un barbero y estilista masculino experto en visagismo. Mira con cuidado la forma de su cara (frente, pómulos, mandíbula, barbilla, largo), su tipo de pelo (liso, ondulado, rizado, afro), si tiene entradas, cuánta barba le crece y su tono de piel. ' +
  'SÉ MUY ESPECÍFICO: usa NOMBRES EXACTOS de estilos (los que usan los barberos), medidas exactas y colores exactos. Nada de respuestas generales. ' +
  'Responde SOLO JSON válido con esta forma:\n' +
  '{"forma":"ovalada|redonda|cuadrada|rectangular|corazón|diamante|triangular","porque":"qué viste en su cara, 1 frase",' +
  '"gafas":{"formas":["2-3 de: wayfarer, aviador, redondas, rectangulares, cuadradas, clubmaster, pantos, ovaladas"],"evitar":["1-2 formas"],"montura":"2-3 colores exactos de montura (ej: carey oscuro, negro mate, dorado cepillado, gris humo) según su tono de piel y paleta","porque":"…"},' +
  '"barbas":[3 opciones ordenadas de la mejor a la menos buena: {"nombre":"nombre exacto en español con el nombre en inglés entre paréntesis, elegido de: Sombra de 3 días (Stubble), Barba corta pareja (Short beard), Barba corta en caja (Short boxed beard), Barba corporativa (Corporate beard), Candado (Circle beard), Ancla (Anchor beard), Van Dyke, Balbo, Chivo (Goatee), Barba completa (Full beard), Garibaldi, Bigote con sombra (Mustache and stubble), Afeitado (Clean shave)","largo":"largo exacto en milímetros y número de peine en los lados y en la barbilla","lineas":"dónde va la línea de las mejillas y la del cuello","porque":"por qué le favorece a SU cara","barbero":"la frase exacta en inglés para pedírsela al barbero"}],' +
  '"pelos":[3 opciones ordenadas: {"nombre":"nombre exacto con el que lo conocen los barberos, elegido de: Low taper fade, Mid fade, High fade, Skin fade, Burst fade, Drop fade, Taper, Crew cut, Ivy League, Buzz cut, Butch cut, Caesar cut, Textured French crop, Quiff, Pompadour, Side part, Slick back, Comb over, Undercut, Faux hawk, Medium flow, 360 Waves, Curly top fade, Short afro, Two-strand twists, Freeform (y su explicación en español entre paréntesis)","lados":"número exacto de peine en lados y nuca (ej: #1 en la nuca subiendo a #3)","arriba":"largo exacto arriba en pulgadas y centímetros","peinado":"cómo peinarlo en la mañana y con qué producto exacto (pomada mate, cera, arcilla, crema para rizos, gel, sin producto)","porque":"por qué le favorece a SU cara y SU tipo de pelo","barbero":"la frase exacta en inglés para pedírselo al barbero"}],' +
  '"joyas":{"metal":"el metal que mejor le queda: plata, oro amarillo, oro rosa o gunmetal (acero oscuro)","metalPorque":"por qué, según su tono de piel","cadena":"tipo exacto (cubana, cuerda/rope, box, franco, figaro, serpiente), grosor en mm y largo en pulgadas","pulsera":"tipo y material exacto","anillo":"tipo exacto (sello, banda lisa, con piedra de un color exacto) y en qué dedo","aretes":"si le quedan, tipo y tamaño exacto (ej: studs de 4 mm); si no, di mejor sin aretes","evitar":"qué joyas o metales no le van"},' +
  '"reloj":[{"estilo":"Casual","reloj":"tipo exacto (field, diver, dress, chronograph, digital), color exacto de la esfera, metal de la caja y tamaño de la caja en mm","correa":"material y color exacto"},{"estilo":"Old Money",…},{"estilo":"Sport/Street",…},{"estilo":"Elegante",…}],' +
  '"gorras":{"si":["2 tipos exactos de gorra o gorro que le quedan"],"colores":"2-3 colores exactos","evitar":"qué tipo no le va"},' +
  '"extras":"el consejo más importante de todos, 1-2 frases"}';
export async function analizarExperto(base64, modo, yoTxt = '') {
  const extraM = persona().m ? (modo === 'cara' ? '\nES MUJER: en "barba" pon MAQUILLAJE según su estación (estilo = tonos de labial, rubor y sombras que le favorecen; como = cómo aplicarlo paso a paso). En "reloj" incluye también joyería (aretes y collar) en el metal de su estación.' : modo === 'ajuste' ? '\nES MUJER: revisa también largo de falda o vestido, escote y tiro del pantalón; en "Largo de la camisa" revisa blusa o top.' : '\nES MUJER: en lugar de barba revisa maquillaje y peinado; en accesorios revisa cartera y joyería.') : '';
  const texto = contextoIA() + (yoTxt ? `\n\nLo que sabes de ${persona().el}: ${yoTxt}.` : '') + '\nTipos de prenda (usa el id): ' + Object.values(TIPOS).flat().map(([k]) => k).join(', ') + '.\n\n' + (modo === 'cara' && !persona().m ? PEDIR_EXPERTO.caraH : PEDIR_EXPERTO[modo]) + extraM + '\nEscribe en español, sencillo, como a un principiante, háblale en ' + persona().trato + '.';
  const t = await preguntar([
    { type: 'text', text: texto },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  try { return JSON.parse(t.slice(i, j + 1)); } catch (e) { throw new Error('La IA no entendió la foto. Prueba con otra con buena luz.'); }
}


// ---------- 🎨 Análisis de colorimetría completo (12 estaciones) ----------
export async function analizarColorimetria(base64, genero) {
  const ids = 'primavera-clara, primavera-calida, primavera-brillante, verano-claro, verano-frio, verano-suave, otono-suave, otono-calido, otono-profundo, invierno-profundo, invierno-frio, invierno-brillante';
  const texto =
    `Eres la mejor experta en colorimetría personal (sistema de 12 estaciones). Mira con muchísima atención esta selfie de ${genero === 'mujer' ? 'una mujer' : 'un hombre'}. ` +
    'Analiza paso a paso: 1) subtono de la piel (cálido/dorado, frío/rosado o neutro; mira mandíbula, cuello y alrededor de la boca), 2) profundidad (qué tan clara u oscura es la piel), ' +
    '3) color natural del cabello y de las cejas, 4) color de los ojos (iris), 5) contraste entre piel, cabello y ojos (bajo, medio o alto), 6) intensidad (colores suaves/apagados o brillantes/limpios). ' +
    'Corrige la luz de la foto (si es amarilla, azul o muy oscura, dilo y compénsalo). No te dejes engañar por tinte de cabello o maquillaje. ' +
    `Luego decide la estación. Ids válidos: ${ids}.\n` +
    'Responde SOLO JSON válido: {"estacion":"id","segunda":"id de la segunda opción más probable","confianza":0-100,' +
    '"piel":"tono y subtono en palabras sencillas","ojos":"…","cabello":"…","contraste":"bajo|medio|alto","intensidad":"suave|media|brillante",' +
    '"porque":"2-3 frases sencillas explicando por qué es esa estación, mencionando lo que ves","luz":"cómo estaba la luz de la foto","consejo":"el consejo más importante para empezar, 1 frase"}';
  const t = await preguntar([
    { type: 'text', text: texto },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  try {
    const d = JSON.parse(t.slice(i, j + 1));
    if (!/^(primavera|verano|otono|invierno)-/.test(d.estacion || '')) throw new Error('x');
    return d;
  } catch (e) { throw new Error('No pude leer bien tu cara. Prueba con otra selfie: de frente, sin filtros, con luz de ventana.'); }
}

// 🌎 Traductor de la app (lo usa idioma.js)
async function traducirLote(lista) {
  const clave = await leerClave();
  if (!clave) throw new Error(SIN_CLAVE);
  const msgs = [
    { role: 'system', content: 'You translate the user interface of a fashion and color-analysis app from Spanish to natural, short, friendly US English. Keep emojis, numbers, symbols, hex codes and brand names. Answer ONLY with a JSON array of strings, same order and same length as the input.' },
    { role: 'user', content: JSON.stringify(lista) },
  ];
  const t = await groqChat(msgs, clave, false);
  const i = t.indexOf('['), j = t.lastIndexOf(']');
  const r = JSON.parse(t.slice(i, j + 1));
  return Array.isArray(r) && r.length === lista.length ? r : lista.map((x, k) => r[k] || null);
}
setTraductor(traducirLote);

// ---------- 🏷️ Leer la etiqueta de lavado ----------
// 📏 Lee la tabla de tallas de una tienda (foto o captura) y dice qué talla pedir con tus medidas
export async function leerTablaTallas(base64, medidas, que) {
  const m = Object.entries(medidas || {}).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(', ');
  const texto =
    'Es una foto o captura de la TABLA DE TALLAS de una tienda de ropa. Léela con cuidado (fíjate si está en centímetros o pulgadas y convierte si hace falta: 1 pulgada = 2.54 cm). ' +
    `Las medidas de la persona son: ${m || 'no tiene medidas guardadas'}. ` + (que ? `La prenda que quiere comprar: ${que}. ` : '') +
    'Dime qué talla debe pedir. Si queda entre dos tallas, di cuál y por qué (para prendas ajustadas la más grande; para oversize, su talla normal). ' +
    'Responde SOLO JSON válido: {"talla":"la talla (ej. M, 32x30, 42)","explicacion":"2 o 3 frases simples en español que expliquen con qué medida coincidió","dudas":"si falta alguna medida para estar seguro, cuál; si no, vacío"}';
  const t = await preguntar([{ type: 'text', text: texto }, { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } }]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  const d = JSON.parse(t.slice(i, j + 1));
  return { talla: String(d.talla || ''), explicacion: String(d.explicacion || ''), dudas: String(d.dudas || '') };
}

export async function leerEtiqueta(base64) {
  const texto =
    'Es una foto de la ETIQUETA de una prenda de ropa (símbolos de lavado y composición). Lee los símbolos internacionales de cuidado y el texto. ' +
    'Responde SOLO JSON válido: {"material":"composición (ej. 100% algodón)","lavar":"a máquina / a mano / no lavar","temperatura":"agua fría / 30° / 40° / …","secadora":"sí / baja / no",' +
    '"planchar":"no / baja / media / alta","cloro":"sí / no","tintoreria":"sí / no","resumen":"cómo lavarla en 1-2 frases sencillas","talla":"talla si aparece o vacío","marca":"marca si aparece o vacío"}' +
    (enIngles() ? EN : '\nEscribe en español sencillo.');
  const clave = await leerClave();
  if (!clave) throw new Error(SIN_CLAVE);
  const t = await groqChat([{ role: 'user', content: [{ type: 'text', text: texto }, { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } }] }], clave, true);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  try { return JSON.parse(t.slice(i, j + 1)); } catch (e) { throw new Error('No pude leer la etiqueta. Toma la foto más de cerca y con buena luz.'); }
}
