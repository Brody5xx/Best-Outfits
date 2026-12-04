// IA gratis de Pollinations (la misma de Best Notes), sin clave.
// Se le pregunta a la dirección nueva y a la vieja AL MISMO TIEMPO y se usa la primera que conteste.
import { BASE, ACCENTS, EXTRAS, AVOID } from './data';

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
      'COMBÍNALA CON: (2 ideas cortas usando su paleta, incluyendo zapatos)',
  },
  outfit: {
    label: 'Outfit completo',
    pedir: 'Mira el outfit de la foto. Responde con este formato exacto:\n' +
      'NOTA: (del 1 al 10)\n' +
      'LO QUE FUNCIONA: (una o dos frases)\n' +
      'LO QUE CAMBIARÍA: (una o dos frases, con un color concreto de su paleta)\n' +
      'ESTILO: (casual, Old Money u otro)',
  },
  tienda: {
    label: '¿La compro?',
    pedir: 'Está en una tienda decidiendo si comprar esta prenda. Responde con este formato exacto:\n' +
      'VEREDICTO: (CÓMPRALA / PIÉNSALO / NO LA COMPRES)\n' +
      'POR QUÉ: (una o dos frases sobre el color y si es versátil)\n' +
      'OUTFITS: (cuántos outfits puede armar con su fondo de armario y 2 ejemplos cortos)',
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

export async function analizarFoto(base64, modo) {
  const content = [
    { type: 'text', text: CONTEXTO + '\n\n' + MODOS[modo].pedir },
    { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64 } },
  ];
  const seed = Math.floor(Math.random() * 1000000);
  const body = { model: 'openai', seed, messages: [{ role: 'user', content }] };
  const ctls = [conTiempo(90000), conTiempo(90000)];
  const intentos = [
    pedir('https://gen.pollinations.ai/v1/chat/completions', body, ctls[0]),
    pedir('https://text.pollinations.ai/openai', { ...body, private: true, referrer: 'bestoutfits' }, ctls[1]),
  ];
  try {
    const t = await primero(intentos);
    return limpiar(t);
  } catch (e) {
    throw new Error('La IA no contestó. Revisa tu internet e inténtalo otra vez.');
  } finally {
    ctls.forEach((c) => { c.done(); c.abort(); });
  }
}
