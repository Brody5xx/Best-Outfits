// 🛍️ ¿Qué me falta? · 😴 Prendas olvidadas · 🧺 Cuidado y lavado
import { COL } from './data';
import { leer, guardar, tipoDe, nombreTipo, extrasDe, zapRopa, revisar, outfitsCon, hoyStr, disponibles, esVestido, det, baseDe } from './armario';
import { luz, esNeutro, hsl } from './estiloReglas';

// ---------- 🛍️ ¿Qué me falta comprar? ----------
const CANDIDATOS = {
  Arriba: { tipos: ['camiseta', 'polo', 'oxford', 'lino', 'cubana', 'henley', 'sueter', 'polo-ml'], colores: ['crema', 'hueso', 'marino', 'oliva', 'bosque', 'camel', 'terra', 'vino', 'choco', 'mostaza', 'teal'] },
  Abajo: { tipos: ['chino', 'jeans-slim', 'lino-pantalon', 'shorts', 'vestir-pantalon', 'joggers'], colores: ['khaki', 'crema', 'marino', 'choco', 'oliva', 'carbon', 'jean', 'camel'] },
  Zapatos: { tipos: ['tenis', 'mocasines', 'botas', 'nauticos', 'derby'], colores: ['hueso', 'choco', 'camel', 'negro', 'marino'] },
};
const BASICO = { Arriba: { tipo: 'camiseta', hex: COL.crema.hex }, Abajo: { tipo: 'chino', hex: COL.khaki.hex }, Zapatos: { tipo: 'tenis', hex: '#F7F7F2' } };
const mismaPrenda = (a, b) => a.tipo === b.tipo && Math.abs(luz(a.hex) - luz(b.hex)) < 12 && (esNeutro(a.hex) || Math.abs(hsl(a.hex).h - hsl(b.hex).h) < 25);
const ropaDe = (a, b, z) => ({ arriba: { tipo: a.tipo, hex: a.hex, otro: a.other, extras: a.colores ? extrasDe(a) : [] }, abajo: { tipo: b.tipo, hex: b.hex, extras: b.colores ? extrasDe(b) : [] }, zapatos: z.colores || z.hex2 ? zapRopa(z) : { tipo: z.tipo, hex: z.hex } });

export function queMeFalta(items) {
  const it = items.map((x) => ({ ...x, tipo: tipoDe(x) }));
  const g = { Arriba: it.filter((x) => x.cat === 'Arriba'), Abajo: it.filter((x) => x.cat === 'Abajo'), Zapatos: it.filter((x) => x.cat === 'Zapatos') };
  const base = (c) => (g[c].length ? g[c] : [{ ...BASICO[c], id: 'basico-' + c, virtual: true }]);
  const out = [];
  Object.entries(CANDIDATOS).forEach(([cat, { tipos, colores }]) => {
    tipos.forEach((tipo) => colores.forEach((ck) => {
      if (cat === 'Abajo' && tipo.startsWith('jeans') !== (ck === 'jean')) return;
      if (cat === 'Zapatos' && tipo !== 'tenis' && ['hueso', 'marino'].includes(ck)) return;
      const nuevo = { id: 'nuevo', cat, tipo, hex: COL[ck].hex, virtual: true };
      if (g[cat].some((x) => mismaPrenda(x, nuevo))) return;
      const A = cat === 'Arriba' ? [nuevo] : base('Arriba');
      const B = cat === 'Abajo' ? [nuevo] : base('Abajo');
      const Z = cat === 'Zapatos' ? [nuevo] : base('Zapatos');
      let n = 0, mejor = null, puntos = 0;
      A.forEach((a) => B.forEach((b) => Z.forEach((z) => {
        const r = ropaDe(a, b, z);
        const v = revisar(r);
        if (v.nota >= 8.5) { n += 1; puntos += v.nota - 7; if (!mejor || v.nota > mejor.rev.nota) { r.medias = v.medias; mejor = { ropa: r, rev: v, piezas: [a, b, z] }; } }
      })));
      // variedad: premia un tipo o un color que todavía no tienes en esa categoría
      const tipoNuevo = !g[cat].some((x) => x.tipo === tipo) ? 3 : 0;
      const colorRepetido = g[cat].some((x) => Math.abs(luz(x.hex) - luz(nuevo.hex)) < 12 && (esNeutro(x.hex) === esNeutro(nuevo.hex))) ? -3 : 1.5;
      const valor = puntos + tipoNuevo + colorRepetido;
      if (n) out.push({ valor, cat, tipo, hex: COL[ck].hex, color: COL[ck].name, nombre: `${nombreTipo(tipo)} ${COL[ck].name.toLowerCase()}`, nuevos: n, mejor, faltaCat: !g[cat].length });
    }));
  });
  out.sort((a, b) => (b.faltaCat - a.faltaCat) || (b.valor - a.valor));
  const porTipo = {}, porCat = {}, porColor = {}, elegidos = [];
  for (const x of out) {
    if (elegidos.length >= 9) break;
    if (porTipo[x.tipo] || (porCat[x.cat] || 0) >= 4 || (porColor[x.hex] || 0) >= 2) continue;
    porTipo[x.tipo] = 1; porCat[x.cat] = (porCat[x.cat] || 0) + 1; porColor[x.hex] = (porColor[x.hex] || 0) + 1;
    elegidos.push(x);
  }
  return elegidos;
}

// ---------- 😴 Prendas olvidadas ----------
const diasEntre = (f) => Math.floor((Date.now() - new Date(f + 'T12:00:00').getTime()) / 86400000);
export function ultimoUso(id, diario) {
  const e = diario.find((x) => x.ids.includes(id)); // el diario va del más nuevo al más viejo
  return e ? diasEntre(e.fecha) : null;
}
export function olvidadas(items, diario, minDias = 21) {
  return items
    .filter((x) => ['Arriba', 'Abajo', 'Zapatos', 'Encima'].includes(x.cat))
    .map((x) => {
      const d = ultimoUso(x.id, diario);
      const creado = Number(String(x.id).replace(/\D/g, '').slice(0, 13));
      const diasEnArmario = creado > 1e12 ? Math.floor((Date.now() - creado) / 86400000) : 999;
      return { it: x, dias: d, nunca: d === null, diasEnArmario };
    })
    .filter((x) => (x.nunca ? x.diasEnArmario >= 7 : x.dias >= minDias))
    .sort((a, b) => (b.nunca - a.nunca) || ((b.dias || 0) - (a.dias || 0)))
    .slice(0, 12)
    .map((x) => ({ ...x, outfit: outfitsCon(x.it, items)[0] || null }));
}

// ---------- 🧺 Lavado ----------
export const KEY_LAVADO = 'lavado:ultimo';
const LIMITE = {
  ligero: 1, cuelloAlto: 2, sueter: 4, jeans: 6, pantalon: 3, deporte: 1, short: 2, chaqueta: 10, blazer: 8, abrigo: 12, tenis: 6, zapato: 10,
};
export function grupoDe(t0) {
  const t = baseDe(t0);
  if (['lino', 'lino-pantalon', 'shorts-lino', 'blazer-lino'].includes(t)) return 'lino';
  if (['oxford', 'vestir', 'camisa-jean', 'franela', 'guayabera', 'cubana', 'estampada', 'overshirt', 'camisa-mao', 'shacket'].includes(t)) return 'camisa';
  if (['camiseta', 'oversize', 'tank', 'manga-larga', 'henley', 'polo', 'polo-ml', 'rugby', 'franelilla', 'cuello-v', 'jersey', 'termica', 'waffle'].includes(t)) return 'camiseta';
  if (['sueter', 'cardigan', 'crewneck', 'hoodie', 'quarterzip', 'chaleco-sueter', 'cuello-alto', 'zip-hoodie', 'mock-neck', 'sueter-v', 'sueter-trenzado'].includes(t)) return 'sueter';
  if (t.startsWith('jeans') || t === 'shorts-jean' || t === 'chaqueta-jean') return 'jeans';
  if (['chino', 'pana', 'plisado', 'vestir-pantalon', 'cargo', 'shorts', 'bermuda-cargo', 'pantalon', 'pantalon-lana', 'carpenter'].includes(t)) return 'pantalon';
  if (['joggers', 'track-pantalon', 'shorts-deporte', 'track', 'sweatpants', 'cortavientos'].includes(t)) return 'deporte';
  if (t === 'cuero') return 'cuero';
  if (['puffer', 'chaleco-puffer'].includes(t)) return 'puffer';
  if (['blazer', 'abrigo', 'trench', 'bomber', 'harrington', 'varsity', 'peacoat', 'parka', 'impermeable', 'utility', 'sherpa'].includes(t)) return 'chaqueta';
  if (t.startsWith('tenis')) return 'tenis';
  if (['mocasines', 'derby', 'botas', 'chukka', 'botas-trabajo', 'nauticos', 'oxford-zapato', 'monk', 'botas-cordones', 'botas-nieve', 'zuecos'].includes(t)) return 'zapato';
  if (['sandalias', 'slides', 'alpargatas'].includes(t)) return 'sandalia';
  return 'otro';
}
function limiteDe(t) {
  const g = grupoDe(t);
  if (g === 'camiseta' || g === 'camisa') return t === 'overshirt' ? 4 : LIMITE.ligero;
  if (g === 'lino') return t === 'blazer-lino' ? 6 : t === 'lino-pantalon' ? 3 : 1;
  if (g === 'sueter') return t === 'cuello-alto' ? LIMITE.cuelloAlto : LIMITE.sueter;
  if (g === 'jeans') return LIMITE.jeans;
  if (g === 'pantalon') return t.startsWith('shorts') || t === 'bermuda-cargo' ? LIMITE.short : LIMITE.pantalon;
  if (g === 'deporte') return t === 'track' ? 4 : LIMITE.deporte;
  if (g === 'chaqueta' || g === 'cuero' || g === 'puffer') return t === 'blazer' ? LIMITE.blazer : t === 'abrigo' ? LIMITE.abrigo : LIMITE.chaqueta;
  if (g === 'tenis') return LIMITE.tenis;
  if (g === 'zapato' || g === 'sandalia') return LIMITE.zapato;
  return null;
}
export const esZapato = (t) => ['tenis', 'zapato', 'sandalia'].includes(grupoDe(t));

export function estadoLavado(items, diario, lavado) {
  return items.map((x) => {
    const t = tipoDe(x);
    const lim = limiteDe(t);
    if (!lim) return null;
    const desde = lavado[x.id] || '0000';
    const usos = diario.filter((e) => e.fecha > desde && e.ids.includes(x.id)).length;
    return { it: x, usos, lim, toca: usos >= lim, zapato: esZapato(t) };
  }).filter(Boolean);
}
export const leerLavado = () => leer(KEY_LAVADO, {});
export async function marcarLavado(ids) {
  const l = await leerLavado();
  ids.forEach((id) => { l[id] = hoyStr(); });
  await guardar(KEY_LAVADO, l);
  return l;
}

export const CUIDADO_GRUPO = {
  lino: '🌿 Lino: agua fría, ciclo delicado o a mano, sin secadora. Plancha cuando aún está un poco húmedo. Un poco arrugado es normal y elegante.',
  camisa: '👔 Camisa: desabotona todo, lava al revés en agua fría, cuélgala en gancho apenas termine. Plancha: cuello, puños, mangas y por último el cuerpo.',
  camiseta: '👕 Camiseta/polo: al revés, agua fría, secadora en bajo o al aire (se encogen). Dóblalas, no las cuelgues: se estiran los hombros.',
  sueter: '🧶 Suéter: a mano o ciclo lana en frío. Sécalo acostado sobre una toalla (colgado se deforma). Quita las bolitas con un quita-pelusas.',
  jeans: '👖 Jeans: lávalos poco (cada 5-6 usos), al revés y en frío. Así no pierden el color.',
  pantalon: '👖 Pantalón: al revés en frío. Plancha con un paño encima para que no brille, y cuélgalo del ruedo.',
  deporte: '🏃 Deportiva: agua fría y SIN suavizante (tapa la tela que respira). Sécala al aire.',
  cuero: '🧥 Cuero: no se lava. Paño húmedo y crema para cuero cada pocos meses. Guárdala en gancho ancho.',
  puffer: '🧥 Puffer: ciclo delicado, y en la secadora (temperatura baja) mete 2-3 pelotas de tenis para que el relleno no se apelotone.',
  chaqueta: '🧥 Chaqueta/blazer: casi nunca se lava. Cepíllala, airéala y llévala a la tintorería 1-2 veces por temporada.',
  tenis: '👟 Tenis: cepillo suave con agua tibia y jabón; la suela con esponja mágica; cordones aparte en agua con jabón. Seca a la sombra con papel adentro.',
  zapato: '👞 Zapatos de cuero: cepilla el polvo, crema del mismo color y lustra con un paño. Hormas de cedro para que no se doblen. Gamuza: cepillo de gamuza, nunca agua.',
  sandalia: '🩴 Sandalias: agua con jabón y cepillo; sécalas al aire.',
};
export const cuidadoDe = (it) => (it.etiqueta?.resumen ? '🏷️ ' + it.etiqueta.resumen : CUIDADO_GRUPO[grupoDe(tipoDe(it))] || null);

export const GUIA = [
  ['👟 Tenis blancos como nuevos', '1) Quita los cordones. 2) Mezcla 1 cucharada de bicarbonato + 1 de jabón líquido + un poco de agua tibia. 3) Frota con cepillo de dientes viejo. 4) La suela, con esponja mágica (borrador). 5) Cordones en agua con jabón o cloro suave. 6) Seca a la sombra con papel adentro (el sol pone amarillo el blanco).'],
  ['🟨 Manchas amarillas de sudor', 'Mezcla bicarbonato + agua oxigenada + un chorrito de jabón de platos. Úntalo, espera 30 minutos, frota y lava en frío. No uses cloro: pone más amarilla la mancha.'],
  ['⬜ Manchas blancas de desodorante', 'Frota con otra parte de la misma prenda o con unas medias de nylon. Para prevenir: deja secar el desodorante 2 minutos antes de vestirte.'],
  ['🍳 Grasa o aceite', 'Echa jabón de platos directo en la mancha, frota suave, espera 10 minutos y lava. Si es reciente, primero un poco de maicena para absorber.'],
  ['🍷 Vino o salsa', 'Agua fría de inmediato (el agua caliente la fija). Sal o bicarbonato encima, luego jabón y lava en frío. Nunca frotes fuerte: aprietas la mancha.'],
  ['☕ Café', 'Agua fría por el revés de la tela, luego un poco de vinagre blanco con jabón. Lava normal.'],
  ['👔 Planchar una camisa en 5 pasos', '1) Cuello (de las puntas al centro). 2) Puños. 3) Mangas. 4) Hombros y espalda. 5) Los dos frentes. Mejor si la camisa está un poco húmeda.'],
  ['🗄️ Doblar o colgar', 'Cuelga: camisas, blazers, chaquetas, pantalones de vestir y lino. Dobla: camisetas, polos, suéteres (se estiran en gancho), jeans y ropa deportiva.'],
  ['🧼 Que la ropa oscura no se destiña', 'Lava al revés, en frío, con colores parecidos, y sécala a la sombra. Una taza de vinagre blanco en el primer lavado fija el color.'],
  ['👞 Gamuza y cuero', 'Gamuza: cepillo especial y borrador de gamuza, nada de agua. Cuero: paño húmedo, crema del color y lustrar. Ponles protector impermeable cuando son nuevos.'],
];

// ---------- 📦 Armario cápsula: pocas prendas, muchísimos outfits ----------
export function capsula(itemsTodos, meta = { Arriba: 6, Abajo: 4, Zapatos: 3, Encima: 2 }) {
  const it = disponibles(itemsTodos).map((x) => ({ ...x, tipo: tipoDe(x) }));
  const A = it.filter((x) => x.cat === 'Arriba'), B = it.filter((x) => x.cat === 'Abajo'), Z = it.filter((x) => x.cat === 'Zapatos'), E = it.filter((x) => x.cat === 'Encima');
  if (!A.length || !Z.length || (!B.length && !A.some((x) => esVestido(x.tipo)))) return null;
  // todas las combinaciones buenas (nota 8.5 o más)
  const buenas = [];
  A.forEach((a) => (esVestido(a.tipo) ? [a] : B).forEach((b) => Z.forEach((z) => {
    const r = { arriba: { tipo: a.tipo, hex: a.hex, otro: a.other, extras: extrasDe(a) }, abajo: { tipo: b.tipo, hex: b.hex, extras: extrasDe(b) }, zapatos: zapRopa(z) };
    const v = revisar(r);
    if (v.nota >= 8.5) { r.medias = v.medias; buenas.push({ a: a.id, b: b.id, z: z.id, nota: v.nota, ropa: r, piezas: [a, b, z].filter((x, i, l) => l.findIndex((y) => y.id === x.id) === i) }); }
  })));
  const elegidos = new Set();
  const cuenta = (set) => buenas.filter((o) => set.has(o.a) && set.has(o.b) && set.has(o.z)).length;
  // empieza con la mejor combinación y va sumando la prenda que más outfits nuevos da
  const mejor = [...buenas].sort((x, y) => y.nota - x.nota)[0];
  if (mejor) [mejor.a, mejor.b, mejor.z].forEach((id) => elegidos.add(id));
  const porCat = (c) => it.filter((x) => x.cat === c && elegidos.has(x.id)).length;
  let seguir = true;
  while (seguir) {
    seguir = false;
    let top = null, topN = -1;
    [...A, ...B, ...Z].forEach((x) => {
      if (elegidos.has(x.id) || porCat(x.cat) >= (meta[x.cat] || 0)) return;
      const n = cuenta(new Set([...elegidos, x.id]));
      if (n > topN) { topN = n; top = x; }
    });
    if (top) { elegidos.add(top.id); seguir = true; }
  }
  // capas: las que mejor combinan con lo elegido
  const capas = E.map((e) => ({ e, n: buenas.filter((o) => elegidos.has(o.a) && elegidos.has(o.b) && elegidos.has(o.z)).slice(0, 15).reduce((s, o) => s + revisar({ ...o.ropa, encima: { tipo: e.tipo, hex: e.hex } }).nota, 0) })).sort((x, y) => y.n - x.n).slice(0, meta.Encima || 0).map((x) => x.e);
  capas.forEach((e) => elegidos.add(e.id));
  const outfits = buenas.filter((o) => elegidos.has(o.a) && elegidos.has(o.b) && elegidos.has(o.z)).sort((x, y) => y.nota - x.nota);
  const prendas = it.filter((x) => elegidos.has(x.id));
  return { prendas, outfits, conCapas: outfits.length * (1 + capas.length) };
}

// ---------- 💵 Cuánto vale tu armario ----------
export function valorArmario(items, diario) {
  const usos = {};
  diario.forEach((d) => d.ids.forEach((id) => { usos[id] = (usos[id] || 0) + 1; }));
  const con = items.filter((x) => Number(x.precio) > 0).map((x) => ({ it: x, precio: Number(x.precio), usos: usos[x.id] || 0, porUso: Number(x.precio) / Math.max(1, usos[x.id] || 0) }));
  const total = con.reduce((s, x) => s + x.precio, 0);
  return { total, con: con.sort((a, b) => a.porUso - b.porUso), sinPrecio: items.length - con.length };
}

// ---------- 🔎 Buscar en tu armario ----------
const FAMILIAS_COLOR = {
  verde: [65, 170], azul: [170, 260], morado: [260, 330], rosa: [320, 350], rojo: [345, 15], vino: [330, 360], naranja: [15, 40], amarillo: [40, 65], mostaza: [35, 55], terracota: [5, 30],
};
const sinAcento = (t) => (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export function buscarPrendas(items, q) {
  const pal = sinAcento(q).replace(/[¿?¡!,.]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !['tengo', 'algo', 'mis', 'los', 'las', 'que', 'para', 'con', 'una', 'uno', 'del', 'hay', 'cual', 'cuales'].includes(w));
  if (!pal.length) return items;
  return items.filter((x) => {
    const t = tipoDe(x);
    const texto = sinAcento([x.nombre, x.color, nombreTipo(t), t, x.cat, x.estado, (x.colores || []).map((c) => c.name).join(' '), x.etiqueta?.material].filter(Boolean).join(' '));
    return pal.every((w) => {
      const raiz = w.replace(/(es|s)$/, '');
      if (texto.includes(raiz)) return true;
      if (/^(frio|invierno|abrig)/.test(w)) return x.cat === 'Encima' || ['sueter', 'cardigan', 'hoodie', 'crewneck', 'cuello-alto', 'botas', 'botines', 'pana'].includes(t);
      if (/^(calor|verano|fresc|playa)/.test(w)) return ['lino', 'lino-pantalon', 'shorts', 'shorts-lino', 'cubana', 'guayabera', 'sandalias', 'alpargatas', 'camiseta', 'tank'].includes(t);
      if (/^(chaquet|abrigo|capa)/.test(w)) return x.cat === 'Encima';
      if (/^(pantal)/.test(w)) return x.cat === 'Abajo';
      if (/^(zapat|calzad)/.test(w)) return x.cat === 'Zapatos';
      if (/^(camis|polo|arriba)/.test(w)) return x.cat === 'Arriba';
      const fam = Object.entries(FAMILIAS_COLOR).find(([k]) => raiz.startsWith(k.slice(0, 4)));
      if (fam && x.hex) { const { h, s } = hsl(x.hex); const [a, b] = fam[1]; return s > 0.15 && (a < b ? h >= a && h < b : h >= a || h < b); }
      if (/^(blanc|crema|hueso)/.test(w)) return x.hex && luz(x.hex) > 82;
      if (/^(negr|oscur)/.test(w)) return x.hex && luz(x.hex) < 22;
      if (/^(gris)/.test(w)) return x.hex && hsl(x.hex).s < 0.12 && luz(x.hex) > 22 && luz(x.hex) < 82;
      if (/^(cafe|marron|chocolate)/.test(w)) return x.hex && hsl(x.hex).h >= 15 && hsl(x.hex).h < 45 && luz(x.hex) < 45;
      return false;
    });
  });
}

// ---------- 🃏 Prendas comodín: las que combinan con casi todo ----------
// Prendas comodín: las que forman más outfits buenos. Con muchas prendas uso una muestra (rápido aunque tengas cientos).
export function comodines(items) {
  const d = disponibles(items).map((x) => ({ ...x, tipo: tipoDe(x) }));
  const A = d.filter((x) => x.cat === 'Arriba'), B = d.filter((x) => x.cat === 'Abajo'), Z = d.filter((x) => x.cat === 'Zapatos');
  const vest = A.filter((x) => esVestido(x.tipo)), normales = A.filter((x) => !esVestido(x.tipo));
  const cuenta = {}, vistos = {};
  const r1 = (a, b, z) => {
    const r = { arriba: { tipo: a.tipo, hex: a.hex, otro: a.other, extras: extrasDe(a), ...det(a) }, abajo: { tipo: b.tipo, hex: b.hex, extras: extrasDe(b), ...det(b) }, zapatos: zapRopa(z) };
    const nota = revisar(r).nota;
    [a, b, z].forEach((x) => { vistos[x.id] = (vistos[x.id] || 0) + 1; if (nota >= 8.5) cuenta[x.id] = (cuenta[x.id] || 0) + 1; });
  };
  const total = normales.length * B.length * Z.length + vest.length * Z.length;
  const MAX = 6000;
  if (total <= MAX) {
    normales.forEach((a) => B.forEach((b) => Z.forEach((z) => r1(a, b, z))));
    vest.forEach((v) => Z.forEach((z) => r1(v, v, z)));
  } else {
    let x = 12345;
    const azar = (n) => { x = (x * 16807) % 2147483647; return Math.floor((x / 2147483647) * n); };
    for (let i = 0; i < MAX; i++) {
      if (vest.length && azar(normales.length * B.length + vest.length) < vest.length) { const v = vest[azar(vest.length)]; r1(v, v, Z[azar(Z.length)]); }
      else if (normales.length && B.length) r1(normales[azar(normales.length)], B[azar(B.length)], Z[azar(Z.length)]);
    }
  }
  // n = cuántos outfits buenos (hasta 10, como "Outfits con esta prenda")
  return d.filter((x) => ['Arriba', 'Abajo', 'Zapatos', 'Encima'].includes(x.cat)).map((it) => {
    const v = vistos[it.id] || 0, c = cuenta[it.id] || 0;
    const posibles = it.cat === 'Arriba' ? (esVestido(it.tipo) ? Z.length : B.length * Z.length) : it.cat === 'Abajo' ? normales.length * Z.length : it.cat === 'Zapatos' ? normales.length * B.length + vest.length : 0;
    const n = v ? Math.min(10, Math.round((c / v) * posibles)) : 0;
    return { it, n, total: posibles };
  }).sort((a, b) => b.n - a.n);
}
