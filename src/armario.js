// Datos del armario, tallas, looks y reglas para armar outfits (compartido entre pantallas)
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AVOID, COLORES } from './data';
import { revisarDetalle, mediasPara } from './estiloReglas';
export { mediasPara };

export const KEY = 'armario:items';
export const KEY_TALLAS = 'armario:tallas';
export const KEY_LOOKS = 'looks:lista';

export async function leer(key, def) {
  try { const t = await AsyncStorage.getItem(key); return t ? JSON.parse(t) : def; } catch (e) { return def; }
}
export async function guardar(key, v) {
  await AsyncStorage.setItem(key, JSON.stringify(v));
}
export const leerArmario = () => leer(KEY, []);
export const guardarArmario = (l) => guardar(KEY, l);

// Qué dibujos hay en cada categoría
export const TIPOS = {
  Arriba: [['camiseta', 'Camiseta'], ['oversize', 'Camiseta oversize'], ['manga-larga', 'Camiseta manga larga'], ['henley', 'Henley (con botones)'], ['tank', 'Camiseta sin mangas'],
    ['polo', 'Polo / polo de punto'], ['polo-ml', 'Polo manga larga'], ['rugby', 'Polo rugby (rayas)'], ['oxford', 'Camisa Oxford'], ['vestir', 'Camisa de vestir'],
    ['lino', 'Camisa de lino'], ['cubana', 'Camisa cubana / resort'], ['guayabera', 'Guayabera'], ['estampada', 'Camisa estampada'], ['franela', 'Camisa de cuadros / franela'],
    ['camisa-jean', 'Camisa de mezclilla'], ['sueter', 'Suéter'], ['crewneck', 'Sudadera sin capucha'], ['cardigan', 'Cárdigan'], ['cuello-alto', 'Cuello alto (turtleneck)'],
    ['quarterzip', 'Quarter-zip'], ['chaleco-sueter', 'Chaleco de punto'], ['hoodie', 'Hoodie / sudadera']],
  Encima: [['overshirt', 'Overshirt / sobrecamisa'], ['blazer', 'Blazer'], ['blazer-lino', 'Blazer de lino'], ['bomber', 'Bomber'], ['track', 'Chaqueta deportiva'],
    ['chaqueta-jean', 'Chaqueta de mezclilla'], ['cuero', 'Chaqueta de cuero'], ['harrington', 'Chaqueta Harrington'], ['varsity', 'Chaqueta varsity'],
    ['puffer', 'Chaqueta acolchada (puffer)'], ['chaleco-puffer', 'Chaleco acolchado'], ['abrigo', 'Abrigo largo'], ['trench', 'Gabardina (trench)']],
  Abajo: [['chino', 'Chino'], ['lino-pantalon', 'Pantalón de lino'], ['vestir-pantalon', 'Pantalón de vestir'], ['plisado', 'Pantalón plisado'], ['pana', 'Pantalón de pana'],
    ['jeans', 'Jeans recto'], ['jeans-slim', 'Jeans slim'], ['jeans-ancho', 'Jeans anchos (baggy)'], ['cargo', 'Cargo'], ['joggers', 'Joggers'], ['track-pantalon', 'Pantalón deportivo con franjas'],
    ['shorts', 'Shorts chino'], ['shorts-lino', 'Shorts de lino'], ['shorts-jean', 'Shorts de mezclilla'], ['shorts-deporte', 'Shorts deportivos'], ['bermuda-cargo', 'Bermuda cargo']],
  Zapatos: [['tenis', 'Tenis'], ['tenis-alto', 'Tenis altos'], ['tenis-correr', 'Tenis de correr'], ['mocasines', 'Mocasines'], ['derby', 'Zapatos de vestir'], ['nauticos', 'Náuticos'],
    ['alpargatas', 'Alpargatas'], ['chukka', 'Botines chukka'], ['botas', 'Botas Chelsea'], ['botas-trabajo', 'Botas de trabajo'], ['sandalias', 'Sandalias'], ['slides', 'Chancletas / slides']],
  Accesorio: [['reloj', 'Reloj'], ['cinturon', 'Cinturón'], ['cadena', 'Cadena'], ['pulsera', 'Pulsera'], ['anillo', 'Anillo'], ['gafas', 'Gafas'], ['gorra', 'Gorra'],
    ['sombrero', 'Sombrero'], ['beanie', 'Gorro de lana'], ['bufanda', 'Bufanda'], ['mochila', 'Mochila'], ['bolso', 'Bolso cruzado'], ['calcetines', 'Medias']],
};
// Copia de la ropa de hombre y lista de ropa de mujer (se cambian en el mismo objeto para que todas las pantallas lo vean)
const TIPOS_HOMBRE = Object.fromEntries(Object.entries(TIPOS).map(([k, v]) => [k, [...v]]));
const TIPOS_MUJER = {
  Arriba: [['blusa', 'Blusa'], ['top', 'Top de tirantes'], ['crop', 'Crop top'], ['body', 'Body'], ['camiseta', 'Camiseta'], ['oversize', 'Camiseta oversize'], ['manga-larga', 'Camiseta manga larga'],
    ['tank', 'Camiseta sin mangas'], ['polo', 'Polo'], ['oxford', 'Camisa'], ['vestir', 'Camisa de seda / vestir'], ['lino', 'Camisa de lino'], ['estampada', 'Blusa estampada'], ['camisa-jean', 'Camisa de mezclilla'],
    ['sueter', 'Suéter'], ['cardigan', 'Cárdigan'], ['cuello-alto', 'Cuello alto'], ['crewneck', 'Sudadera'], ['hoodie', 'Hoodie'],
    ['vestido-corto', 'Vestido corto'], ['vestido-midi', 'Vestido midi'], ['vestido-largo', 'Vestido largo']],
  Encima: [['blazer', 'Blazer'], ['blazer-lino', 'Blazer de lino'], ['chaqueta-jean', 'Chaqueta de mezclilla'], ['cuero', 'Chaqueta de cuero'], ['bomber', 'Bomber'], ['overshirt', 'Sobrecamisa'],
    ['trench', 'Gabardina (trench)'], ['abrigo', 'Abrigo largo'], ['puffer', 'Chaqueta acolchada'], ['chaleco-puffer', 'Chaleco acolchado'], ['track', 'Chaqueta deportiva']],
  Abajo: [['jeans', 'Jeans recto'], ['jeans-slim', 'Jeans skinny / slim'], ['jeans-ancho', 'Jeans anchos (wide leg)'], ['vestir-pantalon', 'Pantalón de vestir'], ['plisado', 'Pantalón palazzo / ancho'],
    ['lino-pantalon', 'Pantalón de lino'], ['chino', 'Pantalón chino'], ['cargo', 'Cargo'], ['joggers', 'Joggers'], ['leggings', 'Leggings'],
    ['falda-mini', 'Falda corta'], ['falda-midi', 'Falda midi'], ['falda-larga', 'Falda larga'], ['shorts', 'Shorts'], ['shorts-jean', 'Shorts de mezclilla'], ['shorts-lino', 'Shorts de lino'], ['shorts-deporte', 'Shorts deportivos']],
  Zapatos: [['tenis', 'Tenis'], ['tenis-alto', 'Tenis altos'], ['tacones', 'Tacones'], ['sandalias-tacon', 'Sandalias de tacón'], ['bailarinas', 'Bailarinas / flats'], ['mocasines', 'Mocasines'],
    ['mules', 'Mules'], ['botines', 'Botines'], ['botas-altas', 'Botas altas'], ['sandalias', 'Sandalias'], ['alpargatas', 'Alpargatas / espadrilles'], ['slides', 'Chancletas / slides']],
  Accesorio: [['cartera', 'Cartera'], ['bolso', 'Bolso cruzado'], ['collar', 'Collar'], ['aretes', 'Aretes'], ['pulsera', 'Pulsera'], ['anillo', 'Anillo'], ['reloj', 'Reloj'], ['gafas', 'Gafas'],
    ['cinturon', 'Cinturón'], ['panuelo', 'Pañuelo'], ['sombrero', 'Sombrero'], ['bufanda', 'Bufanda'], ['calcetines', 'Medias']],
};
export function setGeneroTipos(genero) {
  const fuente = genero === 'mujer' ? TIPOS_MUJER : TIPOS_HOMBRE;
  Object.keys(TIPOS).forEach((k) => TIPOS[k].splice(0, TIPOS[k].length, ...fuente[k]));
}
// todos los nombres (para que una prenda guardada siempre tenga nombre)
const TODOS_NOMBRES = Object.fromEntries([...Object.values(TIPOS_HOMBRE).flat(), ...Object.values(TIPOS_MUJER).flat()].map(([k, n]) => [k, n]));
export const esVestido = (t) => (t || '').startsWith('vestido');
// Camisas que van por dentro del pantalón (con cinturón)
export const CALIENTE = ['sueter', 'quarterzip', 'hoodie', 'crewneck', 'cardigan', 'cuello-alto', 'manga-larga', 'rugby', 'franela'];
export const FRESCO = ['lino', 'cubana', 'guayabera', 'estampada', 'tank', 'shorts', 'shorts-lino', 'shorts-jean', 'shorts-deporte', 'bermuda-cargo', 'lino-pantalon'];
export const POR_DENTRO = ['polo', 'polo-ml', 'oxford', 'vestir', 'lino', 'camisa-jean', 'franela', 'rugby'];
export const nombreTipo = (t) => { for (const c of Object.keys(TIPOS)) { const x = TIPOS[c].find(([k]) => k === t); if (x) return x[1]; } return TODOS_NOMBRES[t] || t; };

export function catDe(tipo) {
  for (const c of Object.keys(TIPOS)) if (TIPOS[c].some(([t]) => t === tipo)) return c;
  return 'Arriba';
}
export const tipoDe = (it) => it.tipo || (TIPOS[it.cat] ? TIPOS[it.cat][0][0] : 'camiseta');

// Qué tan claro es un color (0 oscuro, 100 claro)
export function luz(hex) {
  const n = parseInt((hex || '#888888').slice(1), 16);
  return Math.round(((0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255) * 100);
}
export const esEvitar = (hex) => { const h = (hex || '').toLowerCase(); return AVOID.some((a) => a.hex.toLowerCase() === h) || COLORES.some((c) => c.tipo === 'evitar' && c.hex.toLowerCase() === h); };

// ---------- Revisión de reglas (para el vestidor y "qué me pongo hoy") ----------
export function revisar(r) {
  const dentro = r.dentro ?? POR_DENTRO.includes(r.arriba?.tipo);
  return revisarDetalle({ ...r, dentro }, { esEvitar });
}

// ---------- ¿Qué me pongo hoy? ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const OCASIONES = [
  { k: 'trabajo', t: '💼 Trabajo', arriba: ['polo', 'oxford', 'quarterzip', 'sueter', 'blusa', 'vestir', 'vestido-midi'], abajo: ['chino', 'vestir-pantalon', 'plisado', 'falda-midi'], zapatos: ['mocasines', 'tenis', 'bailarinas', 'mules', 'tacones'] },
  { k: 'cita', t: '❤️ Cita', arriba: ['polo', 'oxford', 'lino', 'quarterzip', 'blusa', 'body', 'vestido-corto', 'vestido-midi'], abajo: ['chino', 'jeans', 'falda-midi', 'falda-mini'], zapatos: ['mocasines', 'botas', 'sandalias-tacon', 'tacones', 'mules'] },
  { k: 'noche', t: '🌙 Salir de noche', arriba: ['camiseta', 'polo', 'oxford', 'top', 'body', 'vestido-corto', 'vestido-largo'], abajo: ['jeans', 'chino', 'falda-mini', 'jeans-slim'], zapatos: ['botas', 'mocasines', 'tenis', 'tacones', 'sandalias-tacon', 'botines'], encima: true },
  { k: 'casual', t: '😎 Casual', arriba: ['camiseta', 'polo', 'top', 'crop', 'blusa'], abajo: ['jeans', 'shorts', 'chino', 'jeans-ancho'], zapatos: ['tenis', 'sandalias', 'bailarinas'] },
  { k: 'street', t: '🛹 Street', arriba: ['hoodie', 'camiseta'], abajo: ['cargo', 'jeans', 'joggers'], zapatos: ['tenis', 'botas'], encima: true },
  { k: 'gym', t: '🏋️ Gym / deporte', arriba: ['camiseta', 'hoodie'], abajo: ['joggers', 'shorts'], zapatos: ['tenis'] },
  { k: 'casa', t: '🏠 Relajado', arriba: ['camiseta'], abajo: ['shorts', 'jeans'], zapatos: ['tenis'] },
];

export function climaDe(t) {
  if (t == null) return { k: 'templado', t: 'Templado' };
  if (t >= 28) return { k: 'calor', t: 'Hace calor' };
  if (t >= 20) return { k: 'templado', t: 'Clima agradable' };
  return { k: 'frio', t: 'Hace fresco' };
}

export const extrasDe = (it) => (it.colores || []).slice(1).filter((c) => (c.pct || 30) >= 20).map((c) => c.hex);
// Zapatos con su segundo color (ej. tenis verde y blanco)
export const zapRopa = (z) => ({ tipo: z.tipo, hex: z.hex, hex2: z.hex2 || extrasDe(z)[0], alto: z.alto, suela: z.suela, extras: extrasDe(z) });
export function claveCombo(ids) { return [...ids].sort().join(','); }
// Cuántas veces y cuándo se usó cada combinación (arriba+abajo+zapatos)
export function memoriaCombos(diario = []) {
  const m = {};
  const hoy = Date.now();
  diario.forEach((d) => {
    const k = claveCombo(d.ids);
    const dias = Math.round((hoy - new Date(d.fecha + 'T12:00:00').getTime()) / 86400000);
    if (!m[k]) m[k] = { veces: 0, ultimo: d.fecha, dias, ids: d.ids };
    m[k].veces += 1;
    if (dias < m[k].dias) { m[k].dias = dias; m[k].ultimo = d.fecha; }
  });
  return m;
}
export function usoDe(ids, diario) {
  const m = memoriaCombos(diario);
  // busca combinaciones que contengan las mismas prendas principales
  const k = claveCombo(ids);
  return m[k] || Object.values(m).find((x) => ids.every((id) => x.ids.includes(id))) || null;
}

// 🗂️ Estado de cada prenda: disponible, en lavandería, prestada o guardada por temporada
export const ESTADOS = [['disponible', '✅ Disponible'], ['lavanderia', '🧺 En lavandería'], ['prestada', '🤝 Prestada'], ['guardada', '📦 Guardada (temporada)']];
export const disponibles = (items) => items.filter((x) => !x.estado || x.estado === 'disponible');

// 👍👎 Lo que te gusta: cada voto suma o resta a las prendas y a la combinación de tipos
export const KEY_GUSTOS = 'gustos:votos';
let GUSTOS = [];
export const setGustos = (l) => { GUSTOS = Array.isArray(l) ? l : []; };
export const getGustos = () => GUSTOS;
export async function votarOutfit(ids, tipos, voto) {
  const l = await leer(KEY_GUSTOS, []);
  const clave = [...ids].sort().join('|');
  const n = [{ clave, ids, tipos, voto, fecha: Date.now() }, ...l.filter((x) => x.clave !== clave)].slice(0, 300);
  await guardar(KEY_GUSTOS, n);
  GUSTOS = n;
  return n;
}
export function votoDe(ids) { const c = [...ids].sort().join('|'); return GUSTOS.find((x) => x.clave === c)?.voto || 0; }
export function gustoBonus(ids, tipos) {
  if (!GUSTOS.length) return 0;
  let b = 0;
  const c = [...ids].sort().join('|');
  const tk = tipos.join('+');
  GUSTOS.forEach((g) => {
    if (g.clave === c) b += 6 * g.voto;
    else {
      const comunes = g.ids.filter((x) => ids.includes(x)).length;
      b += g.voto * comunes * 0.8;
      if ((g.tipos || []).join('+') === tk) b += g.voto * 0.6;
    }
  });
  return Math.max(-8, Math.min(8, b));
}
export function resumenGustos(items) {
  const byId = Object.fromEntries(items.map((x) => [x.id, x]));
  const desc = (g) => g.ids.map((id) => byId[id]).filter(Boolean).map((x) => x.nombre || x.color).join(' + ');
  const si = GUSTOS.filter((g) => g.voto > 0).slice(0, 6).map(desc).filter(Boolean);
  const no = GUSTOS.filter((g) => g.voto < 0).slice(0, 6).map(desc).filter(Boolean);
  return [si.length ? `outfits que le ENCANTARON: ${si.join('; ')}` : '', no.length ? `outfits que NO le gustaron: ${no.join('; ')}` : ''].filter(Boolean).join('. ');
}

export function queMePongo(itemsTodos, ocasionK, climaK, evitar = {}, diario = [], extra = {}) {
  const items = disponibles(itemsTodos);
  const memo = memoriaCombos(diario);
  const oc = OCASIONES.find((o) => o.k === ocasionK) || OCASIONES[3];
  const it = items.map((x) => ({ ...x, tipo: tipoDe(x) }));
  const arriba = it.filter((x) => x.cat === 'Arriba');
  const encimas = it.filter((x) => x.cat === 'Encima');
  const abajos = it.filter((x) => x.cat === 'Abajo');
  const zapatos = it.filter((x) => x.cat === 'Zapatos');
  const cintos = it.filter((x) => x.tipo === 'cinturon');
  if (!arriba.length || (!abajos.length && !arriba.some((x) => esVestido(x.tipo))) || !zapatos.length) return null;
  const ops = [];
  // un vestido es arriba y abajo a la vez
  const abajosDe = (a) => (esVestido(a.tipo) ? [a] : abajos);
  arriba.forEach((a) => abajosDe(a).forEach((b) => zapatos.forEach((z) => {
    let s = Math.random() * 3;
    if (oc.arriba.includes(a.tipo)) s += 4;
    if (oc.abajo.includes(b.tipo)) s += 3;
    if (oc.zapatos.includes(z.tipo)) s += 3;
    if (climaK === 'calor') { if (CALIENTE.includes(a.tipo)) s -= 8; if (FRESCO.includes(b.tipo) || FRESCO.includes(a.tipo)) s += 2; if (['pana', 'jeans-ancho'].includes(b.tipo)) s -= 3; }
    if (climaK === 'frio') { if (CALIENTE.includes(a.tipo)) s += 3; if (b.tipo.startsWith('shorts') || b.tipo === 'bermuda-cargo' || ['tank', 'cubana'].includes(a.tipo)) s -= 6; }
    if (ocasionK === 'trabajo' && (b.tipo.startsWith('shorts') || ['joggers', 'cargo', 'track-pantalon', 'bermuda-cargo', 'jeans-ancho'].includes(b.tipo) || ['tank', 'oversize', 'estampada'].includes(a.tipo))) s -= 8;
    if (ocasionK === 'trabajo' && ['vestir', 'oxford', 'polo-ml', 'cuello-alto'].includes(a.tipo)) s += 2;
    if (ocasionK === 'trabajo' && ['vestir-pantalon', 'plisado', 'lino-pantalon'].includes(b.tipo)) s += 2;
    if (ocasionK === 'cita' && ['cubana', 'lino', 'cuello-alto', 'polo-ml'].includes(a.tipo)) s += 2;
    if (ocasionK === 'gym' && !['camiseta', 'tank', 'hoodie', 'oversize'].includes(a.tipo)) s -= 6;
    if (['street', 'casual'].includes(ocasionK) && ['oversize', 'jeans-ancho', 'cargo'].includes(a.tipo + b.tipo)) s += 1;
    if (['trabajo', 'cita'].includes(ocasionK) && a.tipo === 'hoodie') s -= 6;
    if (ocasionK === 'gym' && !['joggers', 'shorts-deporte', 'shorts', 'track-pantalon'].includes(b.tipo)) s -= 8;
    if (ocasionK === 'gym' && z.tipo !== 'tenis') s -= 8;
    if (['joggers'].includes(b.tipo) && z.tipo === 'mocasines') s -= 6;
    if (b.tipo === 'shorts' && z.tipo === 'botas') s -= 8;
    if (z.tipo === 'sandalias') { if (climaK === 'calor' && ['casual', 'casa'].includes(ocasionK)) s += 3; else if (['trabajo', 'cita', 'noche', 'gym'].includes(ocasionK)) s -= 9; else s -= 2; if (['chino', 'pantalon', 'jeans', 'cargo'].includes(b.tipo)) s -= 2; }
    if (extra.lluvia) { if (['sandalias', 'slides', 'alpargatas', 'sandalias-tacon', 'mules'].includes(z.tipo)) s -= 6; if (z.tipo.startsWith('tenis') && luz(z.hex) > 80) s -= 3; if (['lino', 'lino-pantalon'].includes(a.tipo + '') && luz(a.hex) > 80) s -= 2; if (['botas', 'botines', 'chukka', 'botas-trabajo'].includes(z.tipo)) s += 2; }
    const usado = Object.values(memo).find((x) => [a.id, b.id, z.id].every((id) => x.ids.includes(id)));
    if (usado) s -= usado.dias <= 7 ? 15 : usado.dias <= 30 ? 6 : 2 * Math.min(usado.veces, 3);
    const r = { arriba: { tipo: a.tipo, hex: a.hex, otro: a.other, extras: extrasDe(a) }, abajo: { tipo: b.tipo, hex: b.hex, extras: extrasDe(b) }, zapatos: zapRopa(z) };
    const c = POR_DENTRO.includes(a.tipo) ? cintos.find((x) => Math.abs(luz(x.hex) - luz(z.hex)) < 12) : null;
    if (c) r.cinturon = c.hex;
    s += revisar(r).nota;
    s += gustoBonus([a.id, b.id, z.id], [a.tipo, b.tipo, z.tipo]);
    s -= 3 * ((evitar[a.id] || 0) + (evitar[b.id] || 0) * 0.5 + (evitar[z.id] || 0) * 0.3);
    ops.push({ s, a, b, z, c, r });
  })));
  ops.sort((x, y) => y.s - x.s);
  const o = pick(ops.filter((x) => x.s >= ops[0].s - 1.5));
  const piezas = [o.a, o.b, o.z].filter((x, i, l) => l.findIndex((y) => y.id === x.id) === i);
  let encima = null;
  if (encimas.length && (oc.encima || climaK === 'frio' || extra.capa || extra.lluvia) && (climaK !== 'calor' || extra.capa)) {
    const pref = extra.lluvia ? encimas.filter((e) => ['trench', 'puffer', 'cuero', 'bomber', 'abrigo', 'track', 'harrington'].includes(e.tipo)) : [];
    const prueba = (l) => l.map((e) => ({ e, n: revisar({ ...o.r, encima: { tipo: e.tipo, hex: e.hex } }).nota })).sort((x, y) => y.n - x.n)[0]?.e;
    encima = prueba(pref) || prueba(encimas) || null;
    if (encima) { piezas.unshift(encima); o.r.encima = { tipo: encima.tipo, hex: encima.hex }; }
  }
  if (o.c) piezas.push(o.c);
  const rev = revisar(o.r);
  o.r.medias = rev.medias;
  return { piezas, ropa: o.r, rev };
}

export function resumenArmario(items) {
  if (!items.length) return 'Todavía no tiene ropa guardada.';
  const por = {};
  const EST = { lavanderia: ' (EN LAVANDERÍA, no sugerir)', prestada: ' (PRESTADA, no sugerir)', guardada: ' (GUARDADA por temporada, no sugerir)' };
  items.forEach((x) => { (por[x.cat] = por[x.cat] || []).push(`${x.nombre || tipoDe(x)} ${x.color || ''}`.trim() + (EST[x.estado] || '')); });
  return Object.keys(por).map((c) => `${c}: ${por[c].join(', ')}`).join('. ');
}

// ---------- Diario: "Lo usé hoy" ----------
export const KEY_DIARIO = 'diario:usos';
export const hoyStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export async function registrarUso(ids) {
  const l = await leer(KEY_DIARIO, []);
  const h = hoyStr();
  const n = [{ fecha: h, ids }, ...l.filter((x) => x.fecha !== h)].slice(0, 400);
  await guardar(KEY_DIARIO, n);
  return { lista: n, racha: racha(n) };
}
export function racha(lista) {
  const fechas = new Set(lista.map((x) => x.fecha));
  let r = 0;
  const d = new Date();
  if (!fechas.has(hoyStr(d))) d.setDate(d.getDate() - 1);
  while (fechas.has(hoyStr(d))) { r += 1; d.setDate(d.getDate() - 1); }
  return r;
}
export function estadisticas(items, lista) {
  const usos = {};
  lista.forEach((x) => x.ids.forEach((id) => { usos[id] = (usos[id] || 0) + 1; }));
  const conUso = items.map((it) => ({ ...it, usos: usos[it.id] || 0 }));
  const mas = conUso.filter((x) => x.usos).sort((a, b) => b.usos - a.usos).slice(0, 3);
  const nunca = conUso.filter((x) => !x.usos);
  // ¿Repitió el mismo outfit en los últimos 7 días?
  const ult = lista.slice(0, 7).map((x) => [...x.ids].sort().join(','));
  const repetido = ult.length > 1 && ult.slice(1).includes(ult[0]);
  return { mas, nunca, repetido, dias: lista.length, racha: racha(lista) };
}

// ---------- Outfits con esta prenda ----------
export function outfitsCon(item, items) {
  const it = disponibles(items).map((x) => ({ ...x, tipo: tipoDe(x) }));
  const el = { ...item, tipo: tipoDe(item) };
  const arr = el.cat === 'Arriba' ? [el] : it.filter((x) => x.cat === 'Arriba');
  const abs = el.cat === 'Abajo' ? [el] : it.filter((x) => x.cat === 'Abajo');
  const zps = el.cat === 'Zapatos' ? [el] : it.filter((x) => x.cat === 'Zapatos');
  const enc = el.cat === 'Encima' ? el : null;
  const cintos = it.filter((x) => x.tipo === 'cinturon');
  const out = [];
  const absDe = (a) => (esVestido(a.tipo) ? [a] : el.cat === 'Abajo' ? abs : abs);
  arr.forEach((a) => (esVestido(a.tipo) && el.cat === 'Abajo' ? [] : absDe(a)).forEach((b) => zps.forEach((z) => {
    const r = { arriba: { tipo: a.tipo, hex: a.hex, otro: a.other, extras: extrasDe(a) }, abajo: { tipo: b.tipo, hex: b.hex, extras: extrasDe(b) }, zapatos: zapRopa(z) };
    if (enc) r.encima = { tipo: enc.tipo, hex: enc.hex };
    const c = POR_DENTRO.includes(a.tipo) ? cintos.find((x) => Math.abs(luz(x.hex) - luz(z.hex)) < 14) : null;
    if (c) r.cinturon = c.hex;
    const rev = revisar(r);
    r.medias = rev.medias;
    out.push({ piezas: [enc, a, b, z, c].filter(Boolean).filter((x, i, l) => l.findIndex((y) => y.id === x.id) === i), ropa: r, rev });
  })));
  return out.sort((x, y) => y.rev.nota - x.rev.nota).slice(0, 10);
}

// ---------- Semana ----------
export function planSemana(items, dias, diario = []) {
  const usados = {};
  return dias.map((d) => {
    const finde = d.dow === 0 || d.dow === 6;
    const o = queMePongo(items, finde ? 'casual' : 'trabajo', climaDe(d.max).k, usados, diario);
    if (o) o.piezas.forEach((p) => { usados[p.id] = (usados[p.id] || 0) + 1; });
    return { ...d, o };
  });
}

// ---------- Maleta ----------
export function maleta(items, dias, climaK) {
  const it = disponibles(items).map((x) => ({ ...x, tipo: tipoDe(x) })).filter((x) => {
    if (climaK === 'calor') return !['sueter', 'quarterzip', 'botas'].includes(x.tipo) && x.cat !== 'Encima' || x.tipo === 'overshirt';
    if (climaK === 'frio') return x.tipo !== 'shorts';
    return true;
  });
  const A = it.filter((x) => x.cat === 'Arriba'), B = it.filter((x) => x.cat === 'Abajo'), Z = it.filter((x) => x.cat === 'Zapatos');
  if (!A.length || !B.length || !Z.length) return null;
  const pts = {};
  A.forEach((a) => B.forEach((b) => Z.forEach((z) => {
    const r = { arriba: { tipo: a.tipo, hex: a.hex, otro: a.other, extras: extrasDe(a) }, abajo: { tipo: b.tipo, hex: b.hex, extras: extrasDe(b) }, zapatos: { tipo: z.tipo, hex: z.hex } };
    if (POR_DENTRO.includes(a.tipo)) r.cinturon = z.hex;
    if (revisar(r).nota >= 8) [a, b, z].forEach((x) => { pts[x.id] = (pts[x.id] || 0) + 1; });
  })));
  const top = (l, n) => [...l].sort((x, y) => (pts[y.id] || 0) - (pts[x.id] || 0)).slice(0, n);
  const sel = {
    Arriba: top(A, Math.min(6, Math.max(2, Math.ceil(dias * 0.7)))),
    Abajo: top(B, Math.min(3, Math.max(1, Math.ceil(dias / 3)))),
    Zapatos: top(Z, Math.min(2, Z.length)),
    Encima: climaK === 'calor' ? [] : top(it.filter((x) => x.cat === 'Encima'), 1),
    Accesorio: it.filter((x) => x.cat === 'Accesorio').slice(0, 3),
  };
  let combos = 0;
  sel.Arriba.forEach((a) => sel.Abajo.forEach((b) => sel.Zapatos.forEach((z) => {
    const r = { arriba: { tipo: a.tipo, hex: a.hex, otro: a.other, extras: extrasDe(a) }, abajo: { tipo: b.tipo, hex: b.hex, extras: extrasDe(b) }, zapatos: { tipo: z.tipo, hex: z.hex } };
    if (POR_DENTRO.includes(a.tipo)) r.cinturon = z.hex;
    if (revisar(r).nota >= 7) combos += 1;
  })));
  const total = Object.values(sel).reduce((s2, l) => s2 + l.length, 0);
  return { sel, combos, total };
}
