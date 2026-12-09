// 👤 Perfil de la persona: género + estación de colorimetría. Adapta TODA la app.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORES, BASE, ACCENTS, EXTRAS, AVOID, SEASON, GRUPOS_COLOR, WARDROBE_COLORS, SEASONS, TERMS, RULES, ACCESSORIES, SHOP, COL } from './data';
import { SHOP_MUJER_BASE } from './mujer';
import { nombreTipo } from './armario';
import { nombreColor } from './estiloReglas';
import { ESTACIONES } from './estaciones';
import { setGeneroTipos } from './armario';
import { setPerfilMuneco } from './dibujos';
import { setEstado, getEstado } from './estado';

const K = 'perfil:base';
export const KEY_PERFIL = K;

// ---------- copia de lo original (Otoño Profundo) ----------
const ORIG = {
  colores: COLORES.map((c) => ({ tipo: c.tipo, grupo: c.grupo })),
  base: BASE.map((x) => ({ ...x })), accents: ACCENTS.map((x) => ({ ...x })), extras: EXTRAS.map((x) => ({ ...x })),
  avoid: AVOID.map((x) => ({ ...x })), season: { ...SEASON }, grupos: [...GRUPOS_COLOR],
  terms: TERMS.map((x) => ({ ...x })), rules: RULES.map((x) => ({ ...x })), acc: ACCESSORIES.map((x) => ({ ...x })), shop: SHOP.map((x) => ({ ...x })),
};

// ---------- color: distancia "como la ve el ojo" (Lab) ----------
function lab(hex) {
  const n = parseInt(hex.slice(1), 16);
  let r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  [r, g, b] = [r, g, b].map((v) => (v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92));
  let x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, y = r * 0.2126 + g * 0.7152 + b * 0.0722, z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  [x, y, z] = [x, y, z].map((v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116));
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export function dE(a, b) { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
const minD = (hex, lista) => Math.min(...lista.map(([, h]) => dE(hex, h)));
const cercano = (hex, lista) => lista.reduce((m, x) => (dE(hex, x[1]) < dE(hex, m[1]) ? x : m), lista[0]);

export const estacionActual = () => ESTACIONES[getEstado().estacion] || ESTACIONES['otono-profundo'];
export const esOriginal = () => !!estacionActual().original;
// Listas [nombre, hex] de la paleta actual (también para la paleta original, que vive en COLORES)
export function listasPaleta() {
  const e = estacionActual();
  if (e.mejores && e.neutros) return { mejores: e.mejores, neutros: e.neutros, evitar: e.evitar || [] };
  const de = (t) => COLORES.filter((c) => c.tipo === t).map((c) => [c.name, c.hex]);
  return { mejores: de('paleta'), neutros: de('neutro'), evitar: de('evitar') };
}

function clasificar(e) {
  COLORES.forEach((c) => {
    const dB = minD(c.hex, e.mejores), dN = minD(c.hex, e.neutros), dA = minD(c.hex, e.evitar.map(([n, h]) => [n, h]));
    let t;
    if (dB <= 14) t = 'paleta';
    else if (dN <= 12) t = 'neutro';
    else if (dA < Math.min(dB, dN) || Math.min(dB, dN) > 30) t = 'evitar';
    else t = 'neutro';
    c.tipo = t;
    c.grupo = t === 'evitar' ? 'Evitar cerca de la cara · ' + c.familia : c.familia;
  });
}

const reemplazar = (arr, nuevo) => arr.splice(0, arr.length, ...nuevo);

export function aplicarPerfil(p) {
  const genero = p?.genero === 'mujer' ? 'mujer' : 'hombre';
  const estacion = ESTACIONES[p?.estacion] ? p.estacion : 'otono-profundo';
  setEstado({ genero, estacion });
  setGeneroTipos(genero);
  setPerfilMuneco({ genero, ...(genero === 'mujer' && !p?.munecoListo ? { pelo: 'largo', barba: 'ninguna' } : {}) });
  const e = ESTACIONES[estacion];
  if (e.original) {
    COLORES.forEach((c, i) => Object.assign(c, ORIG.colores[i]));
    reemplazar(BASE, ORIG.base.map((x) => ({ ...x }))); reemplazar(ACCENTS, ORIG.accents.map((x) => ({ ...x }))); reemplazar(EXTRAS, ORIG.extras.map((x) => ({ ...x })));
    reemplazar(AVOID, ORIG.avoid.map((x) => ({ ...x })));
    Object.assign(SEASON, ORIG.season);
  } else {
    clasificar(e);
    const mk = (n, h, use, tip) => ({ name: n, hex: h, use, tip, L: Math.round(lab(h)[0]) });
    const neutros = e.neutros.slice(0, 4).map(([n, h]) => mk(n, h, genero === 'mujer' ? 'Pantalones, faldas, abrigos, zapatos y carteras.' : 'Pantalones, chaquetas, zapatos y básicos.', 'Neutro de tu paleta: combina con todo.'));
    const acc = e.mejores.slice(0, 4).map(([n, h]) => mk(n, h, genero === 'mujer' ? 'Blusas, vestidos, suéteres y detalles.' : 'Camisas, polos, suéteres y detalles.', 'Te ilumina la cara: úsalo arriba.'));
    const ext = e.mejores.slice(4, 8).map(([n, h]) => mk(n, h, 'Para dar variedad a tus outfits.', 'También es de tu paleta.'));
    reemplazar(BASE, neutros); reemplazar(ACCENTS, acc); reemplazar(EXTRAS, ext);
    reemplazar(AVOID, e.evitar.map(([name, hex, why, swap]) => ({ name, hex, why, swap })));
    Object.assign(SEASON, { name: e.nombre, intro: e.intro, tags: [e.temp[0].toUpperCase() + e.temp.slice(1), e.valor[0].toUpperCase() + e.valor.slice(1), 'Intensidad ' + e.croma, 'Metal ' + e.metal] });
  }
  textosDe(e, genero);
  reemplazar(GRUPOS_COLOR, [...new Set([...COLORES.filter((c) => c.tipo !== 'evitar'), ...COLORES.filter((c) => c.tipo === 'evitar')].map((c) => c.grupo))]);
  const otro = WARDROBE_COLORS[WARDROBE_COLORS.length - 1];
  reemplazar(WARDROBE_COLORS, [...COLORES.map((c) => ({ ...c, other: c.tipo === 'evitar' })), otro]);
  if (SEASONS) SEASONS.mia = { name: e.nombre, desc: e.intro, colors: (e.mejores || []).slice(0, 6).map(([, h]) => h) };
}

// Textos de la pestaña Paleta según la persona
const ACC_MUJER = [
  { title: 'Cartera', text: 'Estructurada y sin logos grandes, del mismo tono que tus zapatos.' },
  { title: 'Joyería', text: 'En el metal de tu estación. Fina para el día; un solo accesorio grande para la noche.' },
  { title: 'Gafas de sol', text: 'Elige la montura según tu estación: carey o dorado si eres cálida, negro o plateado si eres fría.' },
  { title: 'Telas que se ven caras', text: 'Algodón, lino, seda, lana merino y punto. Evita el poliéster brillante.' },
  { title: 'Ajuste', text: 'Lo más importante: que te quede a tu medida. Una costurera arregla largos y cinturas.' },
  { title: 'Maquillaje', text: 'Labial y rubor en tonos de tu paleta: así todo se ve armonioso.' },
];
function textosDe(e, genero) {
  const m = genero === 'mujer';
  const orig = e.original && !m;
  reemplazar(TERMS, ORIG.terms.map((x) => ({ ...x })));
  reemplazar(RULES, ORIG.rules.map((x) => ({ ...x })));
  reemplazar(ACCESSORIES, m ? ACC_MUJER.map((x) => ({ ...x })) : ORIG.acc.map((x) => ({ ...x })));
  if (!e.original) {
    const fria = /frío/.test(e.temp);
    TERMS[0] = { word: 'Subtono', text: `El color "debajo" de tu piel. El tuyo es ${e.temp}: por eso te van los colores ${fria ? 'fríos (con base azul)' : 'cálidos (con base amarilla)'}.` };
    TERMS[1] = { word: 'Neutro', text: `Color tranquilo que combina con todo. Los tuyos: ${e.neutros.slice(0, 4).map(([n]) => n.toLowerCase()).join(', ')}.` };
    TERMS[2] = { word: 'Acento', text: `Color con personalidad que le da vida al outfit: ${e.mejores.slice(0, 3).map(([n]) => n.toLowerCase()).join(', ')}.` };
    TERMS[3] = { word: 'Contraste', text: `Diferencia entre claro y oscuro. Tu estación es de valor ${e.valor} e intensidad ${e.croma}: ${/claro/.test(e.valor) ? 'prefiere combinaciones suaves, sin negro fuerte' : /oscuro/.test(e.valor) ? 'puedes usar contrastes fuertes' : 'combina claros y oscuros con moderación'}.` };
    RULES.forEach((r, i) => { if (/Metal/.test(r.title)) RULES[i] = { title: 'Metal ' + e.metal, text: `Reloj, joyas y hebillas en ${e.metal}: te iluminan más.` }; if (/Claro \+ oscuro/.test(r.title)) RULES[i] = { title: 'Claro + oscuro', text: `Mezcla un tono claro con uno oscuro de tu paleta: ${e.neutros[0][0].toLowerCase()} con ${e.neutros[e.neutros.length > 4 ? 4 : e.neutros.length - 1][0].toLowerCase()}.` }; });
  }
  if (orig) { reemplazar(SHOP, ORIG.shop.map((x) => ({ ...x }))); return; }
  const ne = e.original ? [COL.crema, COL.camel, COL.khaki, COL.marino, COL.choco, COL.carbon].map((c) => [c.name, c.hex]) : e.neutros;
  const me = e.original ? [COL.oliva, COL.bosque, COL.vino, COL.terra, COL.mostaza, COL.teal].map((c) => [c.name, c.hex]) : e.mejores;
  const colorDe = (k) => {
    if (k === 'jean') return COL.jean.hex;
    if (k === 'blanco') return ne.find(([, h]) => lab(h)[0] > 88)?.[1] || '#F7F7F2';
    if (k === 'metal') return /plat|blanco|peltre/.test(e.metal) ? '#C0C0C0' : '#C9A24A';
    if (k === 'oscuro') return [...ne].sort((a, b) => lab(a[1])[0] - lab(b[1])[0])[0][1];
    const i = parseInt(k.slice(1), 10);
    return k[0] === 'n' ? ne[i % ne.length][1] : me[i % me.length][1];
  };
  if (m) reemplazar(SHOP, SHOP_MUJER_BASE.map(([tipo, item, que, k]) => { const hex = colorDe(k); return { item: `${item} ${['jean', 'metal'].includes(k) ? '' : nombreColor(hex)}`.trim(), tipo, hex, que }; }));
  else reemplazar(SHOP, ORIG.shop.map((x) => { const hex = adaptarHex(x.hex); const que = x.que.split('. ').filter((t) => !/crema|camel|marino|oliva|bosque|burgundy|chocolate|khaki|beige|carb[oó]n|negro|café|verde|azul/i.test(t)).join('. '); return { ...x, hex, item: `${x.item.startsWith('Sport:') ? 'Sport: ' : ''}${nombreTipo(x.tipo)} ${nombreColor(hex)}`, que: que || 'Busca este básico en un color de tu paleta.' }; }));
}

// Para estaciones que no son Otoño Profundo: cambia un color de los ejemplos por el más parecido de TU paleta
export function adaptarHex(hex) {
  if (!hex || esOriginal()) return hex;
  const e = estacionActual();
  // el color más parecido entre los que te favorecen y tus neutros
  return cercano(hex, [...e.mejores, ...e.neutros])[1];
}

// Lista de nombres de la paleta para la IA
export function textoPaleta() {
  const e = estacionActual();
  if (e.original) return null;
  return `Su estación es ${e.nombre} (${e.temp}, ${e.valor}, intensidad ${e.croma}, metal ${e.metal}). ${e.intro} ` +
    `COLORES QUE LE FAVORECEN (cerca de la cara): ${e.mejores.map(([n, h]) => `${n} ${h}`).join(', ')}. ` +
    `NEUTROS: ${e.neutros.map(([n, h]) => `${n} ${h}`).join(', ')}. EVITAR CERCA DE LA CARA: ${e.evitar.map(([n, h]) => `${n} ${h}`).join(', ')}.`;
}

export async function leerPerfil() {
  try { const t = await AsyncStorage.getItem(K); return t ? JSON.parse(t) : null; } catch (e) { return null; }
}
export async function guardarPerfil(p) {
  const n = { ...(await leerPerfil()), ...p };
  await AsyncStorage.setItem(K, JSON.stringify(n));
  aplicarPerfil(n);
  return n;
}
// Si ya usaba la app antes (tiene ropa o ya hizo cosas), es el dueño original: hombre, Otoño Profundo
export async function perfilInicial() {
  let p = await leerPerfil();
  if (!p) {
    const keys = await AsyncStorage.getAllKeys().catch(() => []);
    const viejo = keys.some((k) => ['armario:items', 'yo:perfil', 'logros:cont', 'ajustes'].includes(k));
    if (viejo) { p = { genero: 'hombre', estacion: 'otono-profundo', listo: true, dueno: true }; await AsyncStorage.setItem(K, JSON.stringify(p)); }
  }
  if (p) aplicarPerfil(p);
  return p;
}

// Cambia los colores de un outfit de ejemplo a la paleta de la persona (y renombra las prendas)
const PALABRAS_COLOR = /crema|hueso|camel|chocolate|marino|oliva|bosque|vino|burgundy|terracota|khaki|beige|carb[oó]n|mostaza|teal|negro|ladrillo|moka|tabaco|militar|paja|caf[eé]|verde|azul|gris|blanc/i;
export function adaptarOutfit(o, nombreTipo, nombreColor) {
  if (!o || esOriginal()) return o;
  const mapa = {};
  const ad = (h) => { if (!h) return h; if (!mapa[h]) mapa[h] = adaptarHex(h); return mapa[h]; };
  const parte = (x) => (x ? { ...x, hex: ad(x.hex), hex2: x.hex2 ? ad(x.hex2) : x.hex2 } : x);
  const ropa = o.ropa ? { ...o.ropa, arriba: parte(o.ropa.arriba), abajo: parte(o.ropa.abajo), zapatos: parte(o.ropa.zapatos), encima: parte(o.ropa.encima), cinturon: ad(o.ropa.cinturon), sombrero: ad(o.ropa.sombrero), beanie: ad(o.ropa.beanie), gorra: ad(o.ropa.gorra) } : o.ropa;
  const pieces = (o.pieces || []).map((x) => { const h = ad(x.hex); const n = nombreColor(h); return { ...x, hex: h, item: `${nombreTipo(x.tipo)} ${n}` }; });
  const name = PALABRAS_COLOR.test(o.name || '') ? pieces.slice(0, 2).map((x) => x.item).join(' + ') : o.name;
  const tip = PALABRAS_COLOR.test(o.tip || '') ? 'Colores adaptados a tu estación: claro con oscuro y lo de arriba de tu paleta.' : o.tip;
  return { ...o, ropa, pieces, name, tip };
}
