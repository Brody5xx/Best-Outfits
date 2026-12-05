// Dibujos de la ropa y del muñeco, hechos con formas sencillas.
// Cada dibujo es una lista de figuras: [tipo, propiedades]. Se pintan con react-native-svg.

export function sombra(hex, k = 0.28) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * (1 - k));
  const g = Math.round(((n >> 8) & 255) * (1 - k));
  const b = Math.round((n & 255) * (1 - k));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
const claro = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150;
};
const borde = (hex) => (claro(hex) ? sombra(hex, 0.35) : sombra(hex, 0.45));
const P = (d, fill, extra = {}) => ['path', { d, fill, stroke: borde(fill === 'none' ? '#888888' : fill), strokeWidth: 1.6, strokeLinejoin: 'round', ...extra }];
const L = (d, color, w = 1.4, extra = {}) => ['path', { d, fill: 'none', stroke: color, strokeWidth: w, strokeLinecap: 'round', ...extra }];
const O = (cx, cy, r, fill, extra = {}) => ['circle', { cx, cy, r, fill, ...extra }];
const R = (x, y, width, height, fill, extra = {}) => ['rect', { x, y, width, height, fill, ...extra }];

// Aclara un color (para los brillos)
export function luzColor(hex, k = 0.18) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.round(v + (255 - v) * k);
  return '#' + ((1 << 24) + (f((n >> 16) & 255) << 16) + (f((n >> 8) & 255) << 8) + f(n & 255)).toString(16).slice(1);
}

// ✨ Realismo: cada pieza de color se pinta con un degradado (luz a la izquierda, sombra a la derecha)
// como si la tela tuviera volumen, y se agrega una sombra suave debajo.
function realismo(lista, sombraAbajo) {
  const usados = new Map();
  const out = lista.map(([t, p]) => {
    if (!p || typeof p.fill !== 'string' || !/^#[0-9a-f]{6}$/i.test(p.fill) || p.plano) return [t, p];
    const id = 'g' + p.fill.slice(1).toLowerCase();
    usados.set(id, p.fill);
    return [t, { ...p, fill: `url(#${id})` }];
  });
  const defs = [...usados].map(([id, hex]) => ['lg', { id, c1: luzColor(hex, 0.16), c2: hex, c3: sombra(hex, 0.2) }]);
  const base = sombraAbajo ? [['ellipse', { ...sombraAbajo, fill: '#000000', opacity: 0.13, plano: true }]] : [];
  return [...defs, ...base, ...out];
}

const ORO = '#C9A24A';
const PIEL = '#C68E62';
// 🧍 Cómo es el muñeco (se cambia en Ajustes)
let PERFIL = { piel: '#C68E62', pelo: 'rizado', barba: 'candado', cuerpo: 'normal' };
export function setPerfilMuneco(p) { PERFIL = { ...PERFIL, ...(p || {}) }; }
export const getPerfilMuneco = () => PERFIL;
const PELO = '#1E1611';
const SUELA = '#F2EEE6';

// ------------------------------------------------------------ Prendas sueltas (caja 100 x 100)
export function prenda(tipo, hex, hex2, extra = {}) {
  return realismo(prendaBase(tipo, hex, hex2, extra), { cx: 50, cy: 95, rx: 34, ry: 3.5 });
}
function prendaBase(tipo, hex, hex2, extra = {}) {
  const s = borde(hex);
  switch (tipo) {
    case 'camiseta':
      return [
        P('M30 18 L42 13 Q50 20 58 13 L70 18 L88 33 L79 44 L70 38 L70 88 L30 88 L30 38 L21 44 L12 33 Z', hex),
        L('M42 13 Q50 22 58 13', s, 2),
      ];
    case 'polo':
      return [
        P('M30 18 L42 13 L58 13 L70 18 L88 33 L79 44 L70 38 L70 88 L30 88 L30 38 L21 44 L12 33 Z', hex),
        P('M42 13 L50 24 L40 27 L37 16 Z', hex), P('M58 13 L50 24 L60 27 L63 16 Z', hex),
        L('M50 24 L50 40', s, 1.6), O(50, 30, 1.6, s), O(50, 36, 1.6, s),
        L('M30 84 L70 84', s, 1.2),
      ];
    case 'oxford':
    case 'camisa':
      return [
        P('M30 16 L42 12 L58 12 L70 16 L85 28 L90 82 L80 84 L72 42 L72 92 L28 92 L28 42 L20 84 L10 82 L15 28 Z', hex),
        P('M42 12 L50 22 L39 26 L37 14 Z', hex), P('M58 12 L50 22 L61 26 L63 14 Z', hex),
        L('M50 22 L50 92', s, 1.3), O(50, 32, 1.4, s), O(50, 44, 1.4, s), O(50, 56, 1.4, s), O(50, 68, 1.4, s), O(50, 80, 1.4, s),
        L('M10 78 L20 80 M80 80 L90 78', s, 1.4),
      ];
    case 'lino':
      return [
        P('M30 16 L42 12 L58 12 L70 16 L85 28 L86 58 L76 60 L72 42 L72 92 L28 92 L28 42 L24 60 L14 58 L15 28 Z', hex),
        P('M42 12 L50 22 L39 26 L37 14 Z', hex), P('M58 12 L50 22 L61 26 L63 14 Z', hex),
        L('M14 52 L25 54 M75 54 L86 52', s, 1.6), L('M50 22 L50 92', s, 1.2),
        L('M33 50 Q36 54 34 60 M64 70 Q67 74 65 80', s, 0.9),
      ];
    case 'sueter':
      return [
        P('M30 16 L42 12 Q50 18 58 12 L70 16 L85 28 L90 84 L80 86 L72 42 L72 88 L28 88 L28 42 L20 86 L10 84 L15 28 Z', hex),
        L('M42 12 Q50 20 58 12', s, 3), R(28, 82, 44, 7, sombra(hex, 0.12), { stroke: s, strokeWidth: 1.4 }),
        L('M10 80 L20 82 M80 82 L90 80', s, 3),
      ];
    case 'quarterzip':
      return [
        P('M30 18 L41 12 L59 12 L70 18 L85 30 L90 84 L80 86 L72 44 L72 88 L28 88 L28 44 L20 86 L10 84 L15 30 Z', hex),
        P('M41 6 L59 6 L59 14 L41 14 Z', hex), L('M50 6 L50 40', ORO, 2), O(50, 40, 2.2, ORO),
        R(28, 82, 44, 7, sombra(hex, 0.12), { stroke: s, strokeWidth: 1.4 }), L('M10 80 L20 82 M80 82 L90 80', s, 3),
      ];
    case 'overshirt':
      return [
        P('M28 16 L42 12 L58 12 L72 16 L87 28 L91 84 L80 86 L74 42 L74 92 L26 92 L26 42 L20 86 L9 84 L13 28 Z', hex),
        P('M42 12 L50 22 L38 27 L36 14 Z', hex), P('M58 12 L50 22 L62 27 L64 14 Z', hex),
        L('M50 22 L50 92', s, 1.4), R(31, 34, 13, 13, hex, { stroke: s, strokeWidth: 1.3 }), R(56, 34, 13, 13, hex, { stroke: s, strokeWidth: 1.3 }),
        O(50, 34, 1.8, s), O(50, 50, 1.8, s), O(50, 66, 1.8, s), O(50, 82, 1.8, s),
      ];
    case 'blazer':
      return [
        P('M28 16 L42 12 L58 12 L72 16 L87 28 L91 84 L80 86 L74 42 L74 92 L26 92 L26 42 L20 86 L9 84 L13 28 Z', hex),
        P('M42 12 L50 50 L58 12 Z', '#EFE6D2'),
        P('M42 12 L36 30 L44 34 L50 50 Z', hex), P('M58 12 L64 30 L56 34 L50 50 Z', hex),
        L('M50 50 L50 92', s, 1.3), O(53, 60, 1.8, s), O(53, 72, 1.8, s), L('M60 74 L70 74', s, 1.6),
      ];
    case 'chino':
    case 'pantalon':
    case 'lino-pantalon':
      return [
        P('M28 8 L72 8 L77 94 L56 94 L50 34 L44 94 L23 94 Z', hex),
        R(28, 8, 44, 7, sombra(hex, 0.1), { stroke: s, strokeWidth: 1.2 }),
        L('M30 16 Q36 22 40 18 M70 16 Q64 22 60 18', s, 1.2), L('M36 22 L34 92 M64 22 L66 92', s, 0.8, { strokeDasharray: '0' }),
      ];
    case 'jeans':
      return [
        P('M28 8 L72 8 L77 94 L56 94 L50 34 L44 94 L23 94 Z', hex),
        R(28, 8, 44, 7, sombra(hex, 0.1), { stroke: '#C9A86B', strokeWidth: 1 }),
        L('M30 16 Q36 24 41 17 M70 16 Q64 24 59 17 M50 15 L50 32', '#C9A86B', 1.1, { strokeDasharray: '2 2' }),
        L('M25 90 L44 90 M56 90 L75 90', '#C9A86B', 1, { strokeDasharray: '2 2' }),
      ];
    case 'shorts':
      return [
        P('M26 22 L74 22 L80 70 L56 72 L50 46 L44 72 L20 70 Z', hex),
        R(26, 22, 48, 7, sombra(hex, 0.1), { stroke: s, strokeWidth: 1.2 }),
        L('M29 30 Q35 36 40 31 M71 30 Q65 36 60 31', s, 1.2),
      ];
    case 'mocasines':
      return [
        P('M12 62 Q14 48 32 48 L56 50 Q78 52 88 62 Q92 70 84 72 L16 72 Q10 70 12 62 Z', hex),
        R(10, 70, 80, 6, sombra(hex, 0.35), { rx: 3 }),
        L('M48 52 Q62 52 72 58', borde(hex), 2), R(52, 54, 12, 4, sombra(hex, 0.15), { rx: 2, stroke: borde(hex), strokeWidth: 1 }),
      ];
    case 'tenis': {
      const suela = extra.suela || SUELA;
      const out = [
        extra.alto ? P('M14 64 L14 22 Q14 18 20 18 L40 20 L44 44 Q76 50 88 60 L88 68 L12 68 Z', hex) : P('M12 60 Q12 42 30 42 L52 46 Q76 50 88 60 L88 68 L12 68 Z', hex),
      ];
      if (hex2) {
        out.push(['path', { d: extra.alto ? 'M14 64 L14 30 L30 32 L28 66 Z' : 'M12 64 Q12 46 24 44 L26 66 Z', fill: hex2, stroke: borde(hex2), strokeWidth: 1 }]);
        out.push(['path', { d: 'M30 63 Q52 50 80 55 Q60 59 32 67 Z', fill: hex2, stroke: borde(hex2), strokeWidth: 1 }]);
        out.push(['path', { d: 'M72 52 Q84 54 88 60 L88 66 L74 66 Z', fill: hex2, stroke: borde(hex2), strokeWidth: 1 }]);
      }
      out.push(R(10, 66, 80, 10, suela, { rx: 4, stroke: borde(suela), strokeWidth: 1.2 }));
      out.push(L('M40 48 L46 56 M46 47 L52 55 M52 48 L58 56', hex2 && claro(hex) ? sombra(hex, 0.35) : borde(hex), 1.6));
      return out;
    }
    case 'sandalias':
      return [
        ['path', { d: 'M10 66 Q10 58 20 58 L82 58 Q92 58 92 66 L92 70 L10 70 Z', fill: '#C9A06A', stroke: '#8B6A3E', strokeWidth: 1.2 }],
        R(8, 69, 86, 6, '#5A4636', { rx: 3 }),
        ['path', { d: 'M24 58 Q30 40 44 40 Q52 40 54 58 Z', fill: hex, stroke: borde(hex), strokeWidth: 1.4 }],
        ['path', { d: 'M52 58 Q58 42 70 42 Q78 42 80 58 Z', fill: hex, stroke: borde(hex), strokeWidth: 1.4 }],
        R(40, 44, 6, 8, 'none', { stroke: '#C0C0C0', strokeWidth: 1.8, rx: 1 }), R(66, 46, 6, 8, 'none', { stroke: '#C0C0C0', strokeWidth: 1.8, rx: 1 }),
      ];
    case 'track':
      return [
        P('M28 16 L42 10 L58 10 L72 16 L87 28 L91 84 L80 86 L74 42 L74 90 L26 90 L26 42 L20 86 L9 84 L13 28 Z', hex),
        P('M42 6 L58 6 L58 14 L42 14 Z', hex), L('M50 6 L50 90', '#D9D9D9', 1.6),
        L('M14 32 L10 80 M17 32 L13 80 M86 32 L90 80 M83 32 L87 80', hex2 || '#EFE6D2', 2),
      ];
    case 'botas':
      return [
        P('M24 20 L50 20 L52 54 Q74 54 86 62 Q90 70 84 72 L18 72 Q16 46 24 20 Z', hex),
        R(16, 70, 74, 6, sombra(hex, 0.4), { rx: 3 }),
        P('M30 22 L46 22 L46 48 L30 48 Z', sombra(hex, 0.25)), L('M38 14 L38 22', borde(hex), 3),
      ];
    case 'cinturon':
      return [
        R(6, 42, 88, 14, hex, { rx: 3, stroke: borde(hex), strokeWidth: 1.4 }),
        R(64, 38, 18, 22, 'none', { rx: 3, stroke: ORO, strokeWidth: 3.5 }), L('M68 49 L80 49', ORO, 2.5),
        O(30, 49, 1.6, sombra(hex, 0.5)), O(40, 49, 1.6, sombra(hex, 0.5)), O(50, 49, 1.6, sombra(hex, 0.5)),
      ];
    case 'reloj':
      return [
        R(40, 6, 20, 88, hex, { rx: 6, stroke: borde(hex), strokeWidth: 1.4 }),
        O(50, 50, 20, ORO), O(50, 50, 16, '#F6F0E2'), L('M50 50 L50 40 M50 50 L57 54', '#2B1E16', 1.8),
      ];
    case 'cadena': {
      const out = [];
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI * (0.1 + 0.8 * (i / 14));
        out.push(['ellipse', { cx: 50 - 38 * Math.cos(a), cy: 22 + 48 * Math.sin(a), rx: 4, ry: 2.6, fill: 'none', stroke: ORO, strokeWidth: 2 }]);
      }
      return out;
    }
    case 'gafas':
      return [
        R(12, 38, 32, 24, '#4A2C1F', { rx: 10, stroke: '#2B1E16', strokeWidth: 2 }),
        R(56, 38, 32, 24, '#4A2C1F', { rx: 10, stroke: '#2B1E16', strokeWidth: 2 }),
        L('M44 46 Q50 42 56 46', '#2B1E16', 3), L('M12 44 L4 40 M88 44 L96 40', '#2B1E16', 3),
        O(22, 46, 2, '#8B5A2B'), O(70, 52, 2.5, '#8B5A2B'), O(34, 56, 2, '#8B5A2B'),
      ];
    case 'hoodie':
      return [
        P('M36 12 Q50 2 64 12 L66 22 L34 22 Z', sombra(hex, 0.12)),
        P('M30 18 L40 14 Q50 26 60 14 L70 18 L85 30 L90 84 L80 86 L72 44 L72 90 L28 90 L28 44 L20 86 L10 84 L15 30 Z', hex),
        L('M44 22 L42 40 M56 22 L58 40', s, 1.4), O(42, 41, 1.6, s), O(58, 41, 1.6, s),
        P('M36 60 L64 60 L68 80 L32 80 Z', sombra(hex, 0.08)),
        R(28, 84, 44, 6, sombra(hex, 0.15), { stroke: s, strokeWidth: 1.2 }), L('M10 80 L20 82 M80 82 L90 80', s, 3),
      ];
    case 'bomber':
      return [
        P('M28 16 L42 12 L58 12 L72 16 L87 28 L91 82 L80 84 L74 42 L74 88 L26 88 L26 42 L20 84 L9 82 L13 28 Z', hex),
        R(40, 8, 20, 7, sombra(hex, 0.25), { rx: 3 }), L('M50 14 L50 86', ORO, 1.8),
        R(26, 82, 48, 7, sombra(hex, 0.25), { stroke: s, strokeWidth: 1 }), L('M9 78 L20 80 M80 80 L91 78', sombra(hex, 0.25), 4),
        L('M32 40 L40 40 M60 40 L68 40', s, 1.6),
      ];
    case 'joggers':
      return [
        P('M28 8 L72 8 L74 84 L58 86 L50 34 L42 86 L26 84 Z', hex),
        R(28, 8, 44, 8, sombra(hex, 0.15), { stroke: s, strokeWidth: 1.2 }), L('M46 16 L44 26 M54 16 L56 26', '#EFE6D2', 1.6),
        R(26, 84, 17, 7, sombra(hex, 0.2), { rx: 2 }), R(57, 84, 17, 7, sombra(hex, 0.2), { rx: 2 }),
        L('M28 30 L28 70 M72 30 L72 70', sombra(hex, 0.25), 2),
      ];
    case 'cargo':
      return [
        P('M28 8 L72 8 L77 94 L56 94 L50 34 L44 94 L23 94 Z', hex),
        R(28, 8, 44, 7, sombra(hex, 0.1), { stroke: s, strokeWidth: 1.2 }),
        R(22, 44, 12, 16, hex, { stroke: s, strokeWidth: 1.3, rx: 2 }), R(66, 44, 12, 16, hex, { stroke: s, strokeWidth: 1.3, rx: 2 }),
        L('M22 48 L34 48 M66 48 L78 48', s, 1.2),
      ];
    case 'gorra':
      return [
        P('M22 60 Q22 28 50 28 Q78 28 78 60 Z', hex),
        P('M70 58 Q92 58 94 66 L66 66 Z', sombra(hex, 0.15)), O(50, 29, 3, sombra(hex, 0.3)),
        L('M50 30 L50 60 M36 34 Q40 46 38 60 M64 34 Q60 46 62 60', s, 1),
      ];
    default:
      return [R(20, 20, 60, 60, hex, { rx: 10 })];
  }
}

// ------------------------------------------------------------ El muñeco vestido (caja 120 x 260)
// ropa: { arriba:{tipo,hex}, encima:{tipo,hex}|null, abajo:{tipo,hex}, zapatos:{tipo,hex}, cinturon:hex|null,
//         dentro:true/false (camisa por dentro), largo:'bien'|'largo'|'corto', piel, metal:'oro'|'plata'|null }
const MANGA_LARGA = ['oxford', 'camisa', 'sueter', 'quarterzip', 'overshirt', 'blazer', 'hoodie'];

export function muneco(ropa) {
  return realismo(munecoBase(ropa), { cx: 60, cy: 247, rx: 34, ry: 5 });
}
function munecoBase(ropa) {
  const piel = ropa.piel || PERFIL.piel || PIEL;
  const a = ropa.arriba || { tipo: 'camiseta', hex: '#EFE6D2' };
  const ab = ropa.abajo || { tipo: 'chino', hex: '#1B2A4A' };
  const z = ropa.zapatos || { tipo: 'tenis', hex: '#EFE6D2' };
  const dentro = ropa.dentro ?? ['polo', 'oxford', 'camisa', 'lino'].includes(a.tipo);
  const cintura = 136;
  const hem = dentro ? cintura : 150;
  const fin = ab.tipo === 'shorts' ? (ropa.largo === 'largo' ? 206 : 182) : ropa.largo === 'largo' ? 241 : ropa.largo === 'corto' ? 222 : 233;
  const out = [];

  // piernas y brazos (piel)
  out.push(R(41, 150, 16, 86, piel, { rx: 6 }), R(63, 150, 16, 86, piel, { rx: 6 }));
  out.push(R(23, 58, 14, 84, piel, { rx: 7 }), R(83, 58, 14, 84, piel, { rx: 7 }));
  out.push(O(30, 146, 7, piel), O(90, 146, 7, piel));

  // zapatos
  const zs = borde(z.hex);
  if (z.tipo === 'sandalias') {
    out.push(['path', { d: 'M41 232 L57 232 L58 242 L32 242 Q31 235 41 232 Z', fill: piel }]);
    out.push(['path', { d: 'M63 232 L79 232 Q89 235 88 242 L62 242 Z', fill: piel }]);
    out.push(R(30, 241, 30, 4, '#C9A06A', { rx: 2 }), R(60, 241, 30, 4, '#C9A06A', { rx: 2 }));
    out.push(R(34, 234, 22, 4, z.hex, { rx: 1.5 }), R(36, 238, 20, 3, z.hex, { rx: 1.5 }), R(64, 234, 22, 4, z.hex, { rx: 1.5 }), R(64, 238, 20, 3, z.hex, { rx: 1.5 }));
  } else if (z.tipo === 'tenis' && z.alto) {
    out.push(['path', { d: 'M40 222 L57 222 L58 242 L30 242 Q30 234 40 230 Z', fill: z.hex, stroke: zs, strokeWidth: 1.4 }]);
    out.push(['path', { d: 'M63 222 L80 222 L80 230 Q90 234 90 242 L62 242 Z', fill: z.hex, stroke: zs, strokeWidth: 1.4 }]);
  } else if (z.tipo === 'botas') {
    out.push(['path', { d: 'M40 224 L57 224 L58 240 L33 240 Q31 232 40 224 Z', fill: z.hex, stroke: zs, strokeWidth: 1.4 }]);
    out.push(['path', { d: 'M63 224 L80 224 Q89 232 87 240 L62 240 Z', fill: z.hex, stroke: zs, strokeWidth: 1.4 }]);
  } else {
    out.push(['path', { d: 'M41 232 L57 232 L58 242 L30 242 Q30 234 41 232 Z', fill: z.hex, stroke: zs, strokeWidth: 1.4 }]);
    out.push(['path', { d: 'M63 232 L79 232 Q90 234 90 242 L62 242 Z', fill: z.hex, stroke: zs, strokeWidth: 1.4 }]);
  }
  if (z.tipo === 'tenis' && z.hex2) {
    out.push(L('M33 239 Q44 234 56 236 M64 236 Q76 234 87 239', z.hex2, 2.6));
    out.push(R(53, z.alto ? 224 : 233, 5, 8, z.hex2, { rx: 1 }), R(62, z.alto ? 224 : 233, 5, 8, z.hex2, { rx: 1 }));
  }
  if (z.tipo === 'tenis') { const su = z.suela || SUELA; out.push(R(29, 241, 30, 5, su, { rx: 2, stroke: borde(su), strokeWidth: 1 }), R(61, 241, 30, 5, su, { rx: 2, stroke: borde(su), strokeWidth: 1 })); }
  else if (z.tipo !== 'sandalias') out.push(R(29, 241, 30, 4, sombra(z.hex, 0.4), { rx: 2 }), R(61, 241, 30, 4, sombra(z.hex, 0.4), { rx: 2 }));

  // pantalón
  const ps = borde(ab.hex);
  out.push(['path', { d: `M39 ${cintura} L81 ${cintura} L82 ${fin} L62 ${fin} L60 158 L58 ${fin} L38 ${fin} Z`, fill: ab.hex, stroke: ps, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
  if (ropa.largo === 'largo') out.push(L(`M38 ${fin - 8} Q48 ${fin - 3} 58 ${fin - 8} M62 ${fin - 8} Q72 ${fin - 3} 82 ${fin - 8} M38 ${fin - 15} Q48 ${fin - 11} 58 ${fin - 15} M62 ${fin - 15} Q72 ${fin - 11} 82 ${fin - 15}`, ps, 1.2));
  if (ab.tipo === 'jeans') out.push(L(`M40 ${fin - 3} L57 ${fin - 3} M63 ${fin - 3} L80 ${fin - 3}`, '#C9A86B', 1, { strokeDasharray: '2 2' }));
  if (ab.tipo === 'joggers') out.push(R(39, fin - 7, 19, 7, sombra(ab.hex, 0.2), { rx: 2 }), R(62, fin - 7, 20, 7, sombra(ab.hex, 0.2), { rx: 2 }), L(`M39 ${cintura + 10} L38 ${fin - 10} M81 ${cintura + 10} L82 ${fin - 10}`, sombra(ab.hex, 0.3), 2));
  if (ab.tipo === 'cargo') out.push(R(33, 172, 9, 14, ab.hex, { stroke: ps, strokeWidth: 1.2, rx: 2 }), R(78, 172, 9, 14, ab.hex, { stroke: ps, strokeWidth: 1.2, rx: 2 }));
  out.push(L(`M49 ${cintura + 18} L48 ${fin - 2} M71 ${cintura + 18} L72 ${fin - 2}`, ps, 0.7));

  // cuello y cabeza
  out.push(R(53, 40, 14, 14, piel));
  const robusto = PERFIL.cuerpo === 'robusto';
  if (robusto) out.push(['ellipse', { cx: 60, cy: 29, rx: 17.5, ry: 16.5, fill: piel }]);
  else out.push(O(60, 28, 16, piel));
  const pelo = PERFIL.pelo;
  if (pelo === 'rapado') out.push(['path', { d: 'M44.5 25 Q45 11 60 11 Q75 11 75.5 25 Q72 17 60 17 Q48 17 44.5 25 Z', fill: PELO, opacity: 0.55, plano: true }]);
  else if (pelo === 'largo') out.push(['path', { d: 'M42 40 Q40 8 60 8 Q80 8 78 40 L74 40 Q74 20 60 19 Q46 20 46 40 Z', fill: PELO, plano: true }]);
  else {
    out.push(['path', { d: 'M44 27 Q44 9 60 9 Q76 9 76 27 Q72 17 60 18 Q48 17 44 27 Z', fill: PELO, plano: true }]);
    if (pelo === 'rizado') [46, 51, 56, 61, 66, 71, 74].forEach((x, i) => out.push(O(x, i % 2 ? 11.5 : 13, 3.3, PELO, { plano: true })));
    if (pelo === 'fade') out.push(['path', { d: 'M44 27 Q44 22 46 19 L46 27 Z M76 27 Q76 22 74 19 L74 27 Z', fill: PELO, opacity: 0.4, plano: true }]);
  }
  out.push(O(54, 29, 1.6, '#2B1E16'), O(66, 29, 1.6, '#2B1E16'), L('M56 36 Q60 38.5 64 36', '#7A4A35', 1.4));
  const barba = PERFIL.barba;
  if (barba === 'candado') {
    out.push(['path', { d: 'M54 34.3 Q60 32.6 66 34.3 L65.5 35.4 Q60 34 54.5 35.4 Z', fill: PELO, opacity: 0.85, plano: true }]);
    out.push(['path', { d: 'M53.5 36.5 Q54 42.5 60 43.6 Q66 42.5 66.5 36.5 Q64.5 40.5 60 40.8 Q55.5 40.5 53.5 36.5 Z', fill: PELO, opacity: 0.85, plano: true }]);
  } else if (barba === 'completa' || barba === 'sombra') {
    out.push(['path', { d: 'M44.5 29 Q45 43 60 44.8 Q75 43 75.5 29 Q73 38 66 39.5 Q60 41 54 39.5 Q47 38 44.5 29 Z', fill: PELO, opacity: barba === 'sombra' ? 0.3 : 0.88, plano: true }]);
    out.push(['path', { d: 'M54 34.3 Q60 32.6 66 34.3 L65.5 35.4 Q60 34 54.5 35.4 Z', fill: PELO, opacity: barba === 'sombra' ? 0.35 : 0.88, plano: true }]);
  }

  if (ropa.gorra) {
    out.push(['path', { d: 'M43 22 Q43 6 60 6 Q77 6 77 22 Z', fill: ropa.gorra, stroke: borde(ropa.gorra), strokeWidth: 1.2 }]);
    out.push(['path', { d: 'M60 20 L84 20 Q86 24 82 25 L60 24 Z', fill: sombra(ropa.gorra, 0.15) }]);
  }

  // camisa / camiseta
  const largaA = MANGA_LARGA.includes(a.tipo);
  const manga = largaA ? (ropa.mangaLarga ? 156 : 140) : a.tipo === 'lino' ? 112 : ropa.ajuste === 'grande' ? 100 : 84;
  const as = borde(a.hex);
  const dx = (ropa.ajuste === 'grande' ? 8 : ropa.ajuste === 'apretado' ? -3 : 0) + (PERFIL.cuerpo === 'robusto' ? 4 : PERFIL.cuerpo === 'delgado' ? -2 : 0);
  const h2 = ropa.ajuste === 'grande' && !dentro ? hem + 16 : hem;
  out.push(['path', { d: `M40 52 Q60 47 80 52 L${95 + dx} ${60 + Math.max(dx, 0) * 1.2} L${97 + dx} ${manga} L${83 + dx} ${manga} L${82 + dx} ${h2} L${38 - dx} ${h2} L${37 - dx} ${manga} L${23 - dx} ${manga} L${25 - dx} ${60 + Math.max(dx, 0) * 1.2} Z`, fill: a.hex, stroke: as, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
  if (ropa.ajuste === 'apretado') out.push(L('M44 70 L50 76 M76 70 L70 76 M46 100 L54 104 M74 100 L66 104', as, 1.2));
  if (ropa.ajuste === 'grande') out.push(L(`M44 ${h2 - 30} Q50 ${h2 - 20} 46 ${h2 - 8} M76 ${h2 - 30} Q70 ${h2 - 20} 74 ${h2 - 8}`, as, 1));
  if (a.tipo === 'lino') out.push(L(`M23 ${manga - 6} L37 ${manga - 6} M83 ${manga - 6} L97 ${manga - 6}`, as, 1.5));
  if (a.tipo === 'sueter' || a.tipo === 'quarterzip' || a.tipo === 'hoodie') out.push(R(38, h2 - 6, 44, 6, sombra(a.hex, 0.12), { stroke: as, strokeWidth: 1 }));
  if (a.tipo === 'hoodie') out.push(['path', { d: 'M46 104 L74 104 L77 124 L43 124 Z', fill: sombra(a.hex, 0.06), stroke: as, strokeWidth: 1 }]);
  if (['polo', 'oxford', 'camisa', 'lino', 'overshirt'].includes(a.tipo)) {
    out.push(['path', { d: 'M52 50 L60 60 L50 63 L48 52 Z', fill: a.hex, stroke: as, strokeWidth: 1.3 }]);
    out.push(['path', { d: 'M68 50 L60 60 L70 63 L72 52 Z', fill: a.hex, stroke: as, strokeWidth: 1.3 }]);
    out.push(L(`M60 60 L60 ${a.tipo === 'polo' ? 76 : hem}`, as, 1.1));
  } else if (a.tipo === 'hoodie') {
    out.push(['path', { d: 'M46 52 Q46 40 60 40 Q74 40 74 52 Q66 60 60 60 Q54 60 46 52 Z', fill: sombra(a.hex, 0.12), stroke: as, strokeWidth: 1.3 }]);
    out.push(['path', { d: 'M52 51 Q60 58 68 51 Z', fill: piel }], L('M56 58 L55 74 M64 58 L65 74', '#EFE6D2', 1.4));
  } else if (a.tipo === 'quarterzip') {
    out.push(R(51, 44, 18, 9, a.hex, { stroke: as, strokeWidth: 1.3 }), L('M60 46 L60 74', ORO, 1.8));
  } else {
    out.push(['path', { d: 'M52 50 Q60 57 68 50 Z', fill: piel }], L('M52 50 Q60 58 68 50', as, 1.8));
  }

  // cinturón (solo si va por dentro)
  if (dentro && ropa.cinturon) {
    out.push(R(38, cintura - 3, 44, 6, ropa.cinturon, { stroke: borde(ropa.cinturon), strokeWidth: 1 }));
    out.push(R(56, cintura - 4, 8, 8, 'none', { stroke: ORO, strokeWidth: 1.8, rx: 1 }));
  }

  // chaqueta abierta encima
  if (ropa.encima) {
    const e = ropa.encima, es = borde(e.hex);
    const largo = e.tipo === 'blazer' ? 156 : e.tipo === 'bomber' || e.tipo === 'track' ? 142 : 152;
    out.push(['path', { d: `M40 51 L56 58 L54 ${largo} L36 ${largo} L36 140 L22 140 L24 60 Z`, fill: e.hex, stroke: es, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
    out.push(['path', { d: `M80 51 L64 58 L66 ${largo} L84 ${largo} L84 140 L98 140 L96 60 Z`, fill: e.hex, stroke: es, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
    if (e.tipo === 'blazer') out.push(L('M46 54 L52 78 L56 70 M74 54 L68 78 L64 70', es, 1.4), O(55, 110, 1.8, es));
    else if (e.tipo === 'track') out.push(L('M25 66 L24 136 M28 66 L27 136 M95 66 L96 136 M92 66 L93 136', e.hex2 || '#EFE6D2', 1.6), L('M54 58 L54 150', '#D9D9D9', 1.2));
    else if (e.tipo === 'bomber') out.push(R(36, largo - 6, 18, 6, sombra(e.hex, 0.25)), R(66, largo - 6, 18, 6, sombra(e.hex, 0.25)), R(22, 134, 14, 6, sombra(e.hex, 0.25)), R(84, 134, 14, 6, sombra(e.hex, 0.25)), L('M54 60 L54 150', ORO, 1.2));
    else out.push(R(41, 76, 10, 10, 'none', { stroke: es, strokeWidth: 1.2 }), R(69, 76, 10, 10, 'none', { stroke: es, strokeWidth: 1.2 }));
  }

  // metal (cadena)
  if (ropa.metal) out.push(L('M52 52 Q60 66 68 52', ropa.metal === 'oro' ? ORO : '#B8BCC2', 2.2));
  return out;
}

// Atajos para crear piezas
export const pz = (tipo, hex) => ({ tipo, hex });
