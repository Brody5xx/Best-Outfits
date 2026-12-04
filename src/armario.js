// Datos del armario, tallas, looks y reglas para armar outfits (compartido entre pantallas)
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AVOID } from './data';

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
  Arriba: [['camiseta', 'Camiseta'], ['polo', 'Polo'], ['oxford', 'Camisa'], ['lino', 'Camisa de lino'], ['sueter', 'Suéter'], ['quarterzip', 'Quarter-zip']],
  Encima: [['overshirt', 'Overshirt / chaqueta'], ['blazer', 'Blazer']],
  Abajo: [['chino', 'Chino / pantalón'], ['jeans', 'Jeans'], ['shorts', 'Shorts']],
  Zapatos: [['tenis', 'Tenis'], ['mocasines', 'Mocasines'], ['botas', 'Botas']],
  Accesorio: [['reloj', 'Reloj'], ['cinturon', 'Cinturón'], ['cadena', 'Cadena'], ['gafas', 'Gafas']],
};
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
const EVITAR = AVOID.map((a) => a.hex.toLowerCase());
export const esEvitar = (hex) => EVITAR.includes((hex || '').toLowerCase());

// ---------- Revisión de reglas (para el vestidor y "qué me pongo hoy") ----------
export function revisar(r) {
  const top = r.encima || r.arriba;
  const colores = new Set([r.arriba?.hex, r.encima?.hex, r.abajo?.hex, r.zapatos?.hex].filter(Boolean).map((h) => h.toLowerCase()));
  const dentro = ['polo', 'oxford', 'lino'].includes(r.arriba?.tipo);
  const reglas = [
    { ok: !esEvitar(r.arriba?.hex) && !r.arriba?.otro, pts: 3, t: 'Arriba, un color de tu paleta', mal: 'El color de arriba no es de tu paleta: te apaga la cara.' },
    { ok: Math.abs(luz(top?.hex) - luz(r.abajo?.hex)) >= 22, pts: 2, t: 'Claro con oscuro', mal: 'Arriba y abajo se parecen mucho en lo claro u oscuro.' },
    { ok: colores.size <= 3, pts: 2, t: `Máximo 3 colores (llevas ${colores.size})`, mal: `Llevas ${colores.size} colores: quita uno.` },
    {
      ok: dentro ? !!r.cinturon && r.cinturon.toLowerCase() === (r.zapatos?.hex || '').toLowerCase() || (!!r.cinturon && Math.abs(luz(r.cinturon) - luz(r.zapatos?.hex)) < 12) : true,
      pts: 2,
      t: dentro ? 'Cinturón igual a los zapatos' : 'Zapatos (sin cinturón a la vista)',
      mal: r.cinturon ? 'El cinturón y los zapatos no son del mismo color.' : 'Con la camisa por dentro, ponte un cinturón del color de los zapatos.',
    },
    { ok: !(r.abajo?.tipo === 'shorts' && r.zapatos?.tipo === 'botas'), pts: 1, t: 'Zapatos que van con el pantalón', mal: 'Botas con shorts no combinan.' },
  ];
  const nota = reglas.reduce((s, x) => s + (x.ok ? x.pts : 0), 0);
  return { reglas, nota };
}

// ---------- ¿Qué me pongo hoy? ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const OCASIONES = [
  { k: 'trabajo', t: '💼 Trabajo', arriba: ['polo', 'oxford', 'quarterzip', 'sueter'], abajo: ['chino'], zapatos: ['mocasines', 'tenis'] },
  { k: 'cita', t: '❤️ Cita', arriba: ['polo', 'oxford', 'lino', 'quarterzip'], abajo: ['chino', 'jeans'], zapatos: ['mocasines', 'botas'] },
  { k: 'noche', t: '🌙 Salir de noche', arriba: ['camiseta', 'polo', 'oxford'], abajo: ['jeans', 'chino'], zapatos: ['botas', 'mocasines', 'tenis'], encima: true },
  { k: 'casual', t: '😎 Casual', arriba: ['camiseta', 'polo'], abajo: ['jeans', 'shorts', 'chino'], zapatos: ['tenis'] },
  { k: 'casa', t: '🏠 Relajado', arriba: ['camiseta'], abajo: ['shorts', 'jeans'], zapatos: ['tenis'] },
];

export function climaDe(t) {
  if (t == null) return { k: 'templado', t: 'Templado' };
  if (t >= 28) return { k: 'calor', t: 'Hace calor' };
  if (t >= 20) return { k: 'templado', t: 'Clima agradable' };
  return { k: 'frio', t: 'Hace fresco' };
}

export function queMePongo(items, ocasionK, climaK) {
  const oc = OCASIONES.find((o) => o.k === ocasionK) || OCASIONES[3];
  const it = items.map((x) => ({ ...x, tipo: tipoDe(x) }));
  const arriba = it.filter((x) => x.cat === 'Arriba');
  const encimas = it.filter((x) => x.cat === 'Encima');
  const abajos = it.filter((x) => x.cat === 'Abajo');
  const zapatos = it.filter((x) => x.cat === 'Zapatos');
  const cintos = it.filter((x) => x.tipo === 'cinturon');
  if (!arriba.length || !abajos.length || !zapatos.length) return null;
  const ops = [];
  arriba.forEach((a) => abajos.forEach((b) => zapatos.forEach((z) => {
    let s = Math.random() * 3;
    if (oc.arriba.includes(a.tipo)) s += 4;
    if (oc.abajo.includes(b.tipo)) s += 3;
    if (oc.zapatos.includes(z.tipo)) s += 3;
    if (climaK === 'calor') { if (['sueter', 'quarterzip'].includes(a.tipo)) s -= 8; if (b.tipo === 'shorts' || a.tipo === 'lino') s += 2; }
    if (climaK === 'frio') { if (['sueter', 'quarterzip'].includes(a.tipo)) s += 3; if (b.tipo === 'shorts') s -= 6; }
    if (ocasionK === 'trabajo' && b.tipo === 'shorts') s -= 8;
    if (b.tipo === 'shorts' && z.tipo === 'botas') s -= 8;
    const r = { arriba: { tipo: a.tipo, hex: a.hex, otro: a.other }, abajo: { tipo: b.tipo, hex: b.hex }, zapatos: { tipo: z.tipo, hex: z.hex } };
    const c = ['polo', 'oxford', 'lino'].includes(a.tipo) ? cintos.find((x) => Math.abs(luz(x.hex) - luz(z.hex)) < 12) : null;
    if (c) r.cinturon = c.hex;
    s += revisar(r).nota;
    ops.push({ s, a, b, z, c, r });
  })));
  ops.sort((x, y) => y.s - x.s);
  const o = pick(ops.filter((x) => x.s >= ops[0].s - 1.5));
  const piezas = [o.a, o.b, o.z];
  let encima = null;
  if (encimas.length && (oc.encima || climaK === 'frio') && climaK !== 'calor') {
    encima = encimas.find((e) => new Set([o.a.hex, o.b.hex, o.z.hex, e.hex]).size <= 3) || null;
    if (encima) { piezas.unshift(encima); o.r.encima = { tipo: encima.tipo, hex: encima.hex }; }
  }
  if (o.c) piezas.push(o.c);
  return { piezas, ropa: o.r, rev: revisar(o.r) };
}

export function resumenArmario(items) {
  if (!items.length) return 'Todavía no tiene ropa guardada.';
  const por = {};
  items.forEach((x) => { (por[x.cat] = por[x.cat] || []).push(`${x.nombre || tipoDe(x)} ${x.color || ''}`.trim()); });
  return Object.keys(por).map((c) => `${c}: ${por[c].join(', ')}`).join('. ');
}
