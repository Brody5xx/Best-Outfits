// IA gratis de Pollinations (la misma de Best Notes), sin clave.
// Se le pregunta a la dirección nueva y a la vieja AL MISMO TIEMPO y se usa la primera que conteste.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE, ACCENTS, EXTRAS, AVOID, QUIZ, WARDROBE_COLORS } from './data';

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
        body: JSON.stringify({ model, temperature: 0, seed: 7, max_tokens: 1600, messages: [{ role: 'user', content }] }),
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

const PALETA = [...BASE, ...ACCENTS, ...EXTRAS].map((c) => `${c.name} (${c.hex})`).join(', ');
const EVITAR = AVOID.map((c) => c.name).join(', ');

const CONTEXTO =
  `Eres un estilista profesional experto en colorimetría. Hablas con un hombre principiante en moda. ` +
  `Su estación es Otoño Profundo (subtono cálido, cabello casi negro, ojos café oscuro, contraste medio-alto). ` +
  `Su paleta: ${PALETA}. Colores a evitar cerca de la cara: ${EVITAR}. ` +
  `Le gusta vestir casual y un poco Old Money. Responde SIEMPRE en español, en frases cortas y fáciles, sin markdown, sin asteriscos ni #.`;

export const MODOS = {
  prenda: {
    label: 'Una prenda',
    pedir: 'Mira la prenda de la foto. Responde con este formato exacto:\n' +
      'COLOR: (nombre del color que ves)\n' +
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
    { type: 'text', text: CONTEXTO + (extra ? '\n\n' + extra : '') + '\n\n' + MODOS[modo].pedir },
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
    'Eres un experto en colorimetría personal. Mira con atención esta foto de la cara de un hombre: ' +
    'su tono y subtono de piel, el color de sus ojos, de su cabello y de su barba, y el contraste entre ellos. ' +
    'Para cada pregunta elige el número de la opción más probable para él y explica por qué en una frase corta y sencilla en español, ' +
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
const TIPOS_IA = 'camiseta, polo, oxford (camisa de botones), lino (camisa de lino), sueter, quarterzip, overshirt (chaqueta/camisa gruesa), blazer, chino (pantalón largo), jeans, shorts, tenis, mocasines, botas, reloj, cinturon, cadena, gafas';
export async function reconocerPrenda(base64) {
  const colores = WARDROBE_COLORS.filter((c) => !c.other).map((c) => c.name).join(' | ');
  const texto =
    'Mira la prenda principal de la foto. Responde SOLO con JSON válido: ' +
    '{"tipo":"uno de: ' + TIPOS_IA + '","color":"el más parecido de esta lista exacta: ' + colores + ' | Otro","nombre":"nombre corto en español, por ejemplo Polo de punto"}';
  const t = await preguntar([
    { type: 'text', text: texto },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  const d = JSON.parse(t.slice(i, j + 1));
  return { tipo: String(d.tipo || '').toLowerCase().split(' ')[0], color: String(d.color || ''), nombre: String(d.nombre || '') };
}
