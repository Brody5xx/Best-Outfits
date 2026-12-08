// 🏆 Reto de estilo semanal y 📈 progreso
import { leer, guardar, tipoDe, extrasDe, zapRopa, revisar, hoyStr, claveCombo , CON_DEBAJO, DEBAJO_OK, det } from './armario';
import { hsl, esNeutro, formalidad, nombreColor } from './estiloReglas';

// Arma el outfit (ropa) de un día del diario a partir de los ids de las prendas
export function ropaDeIds(ids, byId) {
  const p = ids.map((id) => byId[id]).filter(Boolean).map((x) => ({ ...x, tipo: tipoDe(x) }));
  const arrs = p.filter((x) => x.cat === 'Arriba');
  const a0 = arrs.find((x) => CON_DEBAJO.includes(x.tipo)) || arrs.find((x) => !DEBAJO_OK.includes(x.tipo)) || arrs[0];
  const deb = arrs.find((x) => x !== a0 && DEBAJO_OK.includes(x.tipo));
  const a = a0, b = p.find((x) => x.cat === 'Abajo') || (a && (a.tipo || '').startsWith('vestido') ? a : null), z = p.find((x) => x.cat === 'Zapatos'), e = p.find((x) => x.cat === 'Encima');
  if (!a || !b || !z) return null;
  const r = { arriba: { tipo: a.tipo, hex: a.hex, otro: a.other, extras: extrasDe(a), ...det(a) }, abajo: { tipo: b.tipo, hex: b.hex, extras: extrasDe(b), ...det(b) }, zapatos: zapRopa(z) };
  if (e) r.encima = { tipo: e.tipo, hex: e.hex, ...det(e) };
  if (deb) r.debajo = { tipo: deb.tipo, hex: deb.hex, ...det(deb) };
  return { r, piezas: p, a, b, z, e };
}

const lunesDe = (d = new Date()) => { const x = new Date(d); const dia = (x.getDay() + 6) % 7; x.setDate(x.getDate() - dia); x.setHours(12, 0, 0, 0); return x; };
const verde = (h) => !esNeutro(h) && hsl(h).h >= 65 && hsl(h).h < 170;
const calido = (h) => { const { h: x, s, l } = hsl(h); if (esNeutro(h)) return x >= 15 && x < 40 && s > 0.35 && l > 0.3 && l < 0.6; return x < 60 || x >= 340; };
const OM_ARRIBA = ['polo', 'oxford', 'polo-ml', 'lino', 'cuello-alto', 'sueter', 'cardigan', 'chaleco-sueter', 'guayabera'];
const OM_ZAP = ['mocasines', 'nauticos', 'derby', 'chukka', 'alpargatas'];

export const RETOS = [
  { id: 'verde', i: '🌿', t: 'Semana verde', d: 'Usa algo verde (oliva, bosque, militar…) 3 días esta semana.', meta: 3, prog: (c) => c.dias.filter((x) => x.piezas.some((p) => verde(p.hex) || (p.colores || []).some((k) => verde(k.hex)))).length },
  { id: 'oldmoney', i: '🎩', t: 'Old Money', d: 'Arma 2 outfits Old Money: polo, camisa o suéter con mocasines, náuticos o zapatos de cuero.', meta: 2, prog: (c) => c.dias.filter((x) => x.a && OM_ARRIBA.includes(x.a.tipo) && x.z && OM_ZAP.includes(x.z.tipo)).length },
  { id: 'sinrepetir', i: '🔀', t: 'Cero repetidos', d: 'Ponte 5 outfits diferentes esta semana.', meta: 5, prog: (c) => new Set(c.dias.map((x) => claveCombo(x.ids))).size },
  { id: 'racha', i: '🔥', t: 'Constancia', d: 'Anota tu outfit 5 días esta semana.', meta: 5, prog: (c) => c.dias.length },
  { id: 'olvidadas', i: '😴', t: 'Rescate', d: 'Usa 2 prendas que llevabas más de 3 semanas sin ponerte (o nunca).', meta: 2, prog: (c) => c.rescatadas },
  { id: 'nota9', i: '⭐', t: 'Puro 9', d: 'Ponte 3 outfits con nota de 9 o más.', meta: 3, prog: (c) => c.dias.filter((x) => x.nota >= 9).length },
  { id: 'encima', i: '🧥', t: 'Capas', d: 'Usa una chaqueta, blazer o sobrecamisa 2 veces.', meta: 2, prog: (c) => c.dias.filter((x) => x.e).length },
  { id: 'calidos', i: '🍂', t: 'Colores de otoño', d: 'Usa terracota, vino, mostaza, camel u óxido 3 días (son TUS colores).', meta: 3, prog: (c) => c.dias.filter((x) => x.piezas.some((p) => calido(p.hex))).length },
  { id: 'tono', i: '🎨', t: 'Tono sobre tono', d: 'Arma 1 outfit de una sola familia de color (por ejemplo, todo en cafés o en verdes).', meta: 1, prog: (c) => c.dias.filter((x) => x.rev && x.rev.reglas.some((r) => /tono sobre tono|monocrom|una sola familia/i.test(r.t) && r.ok)).length },
  { id: 'zapatos', i: '👞', t: 'Rota los zapatos', d: 'Usa 3 pares de zapatos diferentes esta semana.', meta: 3, prog: (c) => new Set(c.dias.map((x) => x.z?.id)).size },
  { id: 'eco', i: '👟', t: 'Eco de color', d: 'Haz 1 outfit donde el color de tus tenis se repita en tu ropa.', meta: 1, prog: (c) => c.dias.filter((x) => x.rev && x.rev.reglas.some((r) => /se repite|hace eco/i.test(r.t) && r.ok)).length },
  { id: 'elegante', i: '🤵', t: 'Día elegante', d: 'Vístete elegante 1 día: pantalón de vestir o plisado con zapatos de cuero.', meta: 1, prog: (c) => c.dias.filter((x) => x.b && formalidad(x.b.tipo) >= 4 && x.z && formalidad(x.z.tipo) >= 4).length },
];

export function retoDeLaSemana(d = new Date()) {
  const n = Math.floor(lunesDe(d).getTime() / (7 * 86400000));
  return RETOS[((n % RETOS.length) + RETOS.length) % RETOS.length];
}

export function progresoReto(items, diario, d = new Date()) {
  const reto = retoDeLaSemana(d);
  const desde = hoyStr(lunesDe(d));
  const byId = Object.fromEntries(items.map((x) => [x.id, x]));
  const semana = diario.filter((x) => x.fecha >= desde);
  const antes = diario.filter((x) => x.fecha < desde);
  const dias = semana.map((x) => {
    const o = ropaDeIds(x.ids, byId);
    const piezas = x.ids.map((id) => byId[id]).filter(Boolean).map((p) => ({ ...p, tipo: tipoDe(p) }));
    const rev = o ? revisar(o.r) : null;
    return { ids: x.ids, fecha: x.fecha, piezas, a: o?.a, b: o?.b, z: o?.z, e: o?.e, rev, nota: rev ? rev.nota : 0 };
  });
  // prendas rescatadas: usadas esta semana y antes de la semana llevaban 21+ días sin usarse
  const lunes = lunesDe(d).getTime();
  const usadas = new Set(semana.flatMap((x) => x.ids));
  let rescatadas = 0;
  usadas.forEach((id) => {
    const ult = antes.find((x) => x.ids.includes(id));
    if (!ult || (lunes - new Date(ult.fecha + 'T12:00:00').getTime()) / 86400000 >= 21) rescatadas += 1;
  });
  const v = Math.min(reto.meta, reto.prog({ dias, rescatadas }));
  return { reto, valor: v, listo: v >= reto.meta, semana: desde };
}

export async function marcarRetoCumplido(semana) {
  const l = await leer('retos:cumplidos', []);
  if (l.includes(semana)) return false;
  await guardar('retos:cumplidos', [...l, semana]);
  return true;
}

// ---------- 📈 Progreso ----------
export function progreso(items, diario) {
  const byId = Object.fromEntries(items.map((x) => [x.id, x]));
  const dias = diario.map((x) => {
    const o = ropaDeIds(x.ids, byId);
    const rev = o ? revisar(o.r) : null;
    return { ...x, o, nota: rev ? rev.nota : null };
  });
  // nota promedio por semana (últimas 8 semanas)
  const semanas = [];
  for (let k = 7; k >= 0; k--) {
    const l = lunesDe(); l.setDate(l.getDate() - k * 7);
    const ini = hoyStr(l); const f = new Date(l); f.setDate(f.getDate() + 6); const fin = hoyStr(f);
    const ds = dias.filter((x) => x.fecha >= ini && x.fecha <= fin && x.nota != null);
    semanas.push({ etiqueta: `${l.getDate()}/${l.getMonth() + 1}`, nota: ds.length ? Math.round((ds.reduce((s, x) => s + x.nota, 0) / ds.length) * 10) / 10 : null, n: ds.length });
  }
  // colores más usados
  const cuenta = {};
  diario.forEach((x) => x.ids.forEach((id) => { const it = byId[id]; if (it && it.hex) { const nm = nombreColor(it.hex); const k = nm; cuenta[k] = cuenta[k] || { nombre: nm.charAt(0).toUpperCase() + nm.slice(1), hex: it.hex, n: 0 }; cuenta[k].n += 1; } }));
  const colores = Object.values(cuenta).sort((a, b) => b.n - a.n).slice(0, 8);
  // estilos (por qué tan formal fue cada outfit)
  const estilos = { 'Sport/Street': 0, Casual: 0, 'Smart / Old Money': 0, Elegante: 0 };
  dias.forEach((x) => {
    if (!x.o) return;
    const f = [x.o.a, x.o.b, x.o.z].map((p) => formalidad(p.tipo));
    const m = f.reduce((s, y) => s + y, 0) / f.length;
    estilos[m < 1.8 ? 'Sport/Street' : m < 2.9 ? 'Casual' : m < 3.9 ? 'Smart / Old Money' : 'Elegante'] += 1;
  });
  // prendas más usadas
  const usos = {};
  diario.forEach((x) => x.ids.forEach((id) => { usos[id] = (usos[id] || 0) + 1; }));
  const top = Object.entries(usos).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ it: byId[id], n })).filter((x) => x.it);
  const conNota = dias.filter((x) => x.nota != null);
  const promedio = conNota.length ? Math.round((conNota.reduce((s, x) => s + x.nota, 0) / conNota.length) * 10) / 10 : null;
  const sinUsar = items.filter((x) => ['Arriba', 'Abajo', 'Zapatos', 'Encima'].includes(x.cat) && !usos[x.id]).length;
  return { semanas, colores, estilos, top, promedio, total: diario.length, sinUsar };
}
