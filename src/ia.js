// IA gratis de Pollinations (la misma de Best Notes), sin clave.
// Se le pregunta a la dirección nueva y a la vieja AL MISMO TIEMPO y se usa la primera que conteste.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TIPOS } from './armario';
import { esMujer } from './estado';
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
export async function reconocerPrenda(base64) {
  const colores = COLORES.map((c) => `${c.name} ${c.hex}`).join(' | ');
  const texto =
    'Eres un experto en color textil. Mira con MUCHO cuidado la prenda principal de la foto (ignora el fondo, el piso, la pared y la luz). ' +
    'Corrige mentalmente la luz: si la foto está amarilla, azulada u oscura, di el color REAL de la tela. ' +
    'Detecta TODOS los colores de la prenda (fondo de la tela, rayas, logos, cuadros, costuras de otro color, suela, cordones), del que más ocupa al que menos. ' +
    'Para cada color da su código hex lo más exacto posible y el nombre más parecido de esta lista: ' + colores + '. ' +
    'Responde SOLO con JSON válido: ' +
    '{"tipo":"uno de: ' + TIPOS_IA() + '","nombre":"nombre corto en español, ej. Polo de punto",' +
    '"estampado":"liso | rayas | cuadros | logo | estampado | dos tonos",' +
    '"colores":[{"nombre":"Verde Kelly","hex":"#2E9E4F","porcentaje":60},{"nombre":"Blanco óptico","hex":"#FFFFFF","porcentaje":40}]}';
  const t = await preguntar([
    { type: 'text', text: texto },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ]);
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  const d = JSON.parse(t.slice(i, j + 1));
  const lista = (Array.isArray(d.colores) ? d.colores : []).map((c) => {
    const porNombre = COLORES.find((x) => x.name.toLowerCase() === String(c.nombre || '').toLowerCase());
    const porHex = colorCercano(c.hex);
    const elegido = porNombre && porHex && porNombre.hex !== porHex.hex ? (/^#[0-9a-f]{6}$/i.test(c.hex || '') ? porHex : porNombre) : porNombre || porHex;
    return elegido ? { ...elegido, pct: Math.round(Number(c.porcentaje) || 0) } : null;
  }).filter(Boolean);
  // sin repetidos
  const vistos = new Set();
  const unicos = lista.filter((c) => (vistos.has(c.hex) ? false : vistos.add(c.hex)));
  return { tipo: String(d.tipo || '').toLowerCase().split(' ')[0], nombre: String(d.nombre || ''), estampado: String(d.estampado || ''), colores: unicos };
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
  const msgs = [{ role: 'system', content: instruccionesEstilista(ctx) }];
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
    '"gafas":{"formas":["2-3 de: wayfarer, aviador, redondas, rectangulares, cuadradas, clubmaster, pantos, ovaladas"],"evitar":["1-2 formas que no le van"],"montura":"colores de montura que van con su paleta otoño profundo (carey, dorado, café…)","porque":"…"},' +
    '"barba":{"estilo":"…","como":"cómo arreglarla paso a paso, corto"},"pelo":{"corte":"…","como":"qué pedirle al barbero, corto"},' +
    '"reloj":[{"estilo":"Casual","reloj":"…","correa":"…"},{"estilo":"Old Money","reloj":"…","correa":"…"},{"estilo":"Sport/Street","reloj":"…","correa":"…"},{"estilo":"Elegante","reloj":"…","correa":"…"}],' +
    '"extras":"cadena, anillo, gorra o sombrero que le quedan, 1-2 frases"}',
};
export async function analizarExperto(base64, modo, yoTxt = '') {
  const extraM = persona().m ? (modo === 'cara' ? '\nES MUJER: en "barba" pon MAQUILLAJE según su estación (estilo = tonos de labial, rubor y sombras que le favorecen; como = cómo aplicarlo paso a paso). En "reloj" incluye también joyería (aretes y collar) en el metal de su estación.' : modo === 'ajuste' ? '\nES MUJER: revisa también largo de falda o vestido, escote y tiro del pantalón; en "Largo de la camisa" revisa blusa o top.' : '\nES MUJER: en lugar de barba revisa maquillaje y peinado; en accesorios revisa cartera y joyería.') : '';
  const texto = contextoIA() + (yoTxt ? `\n\nLo que sabes de ${persona().el}: ${yoTxt}.` : '') + '\nTipos de prenda (usa el id): ' + Object.values(TIPOS).flat().map(([k]) => k).join(', ') + '.\n\n' + PEDIR_EXPERTO[modo] + extraM + '\nEscribe en español, sencillo, como a un principiante, háblale en ' + persona().trato + '.';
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
