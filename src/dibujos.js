import { ALIAS } from './prendasMas';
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
const luz = (hex) => { const n = parseInt(hex.slice(1), 16); return ((0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255) * 100; };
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
export function resetPerfilMuneco() { PERFIL = { piel: '#C68E62', pelo: 'rizado', barba: 'candado', cuerpo: 'normal' }; }
export const getPerfilMuneco = () => PERFIL;
const PELO = '#1E1611';
let ESPALDA = false;
const SUELA = '#F2EEE6';

// ------------------------------------------------------------ Prendas sueltas (caja 100 x 100)
export function prenda(tipo, hex, hex2, extra = {}) {
  return realismo(prendaBase(tipo, hex, hex2, extra), { cx: 50, cy: 95, rx: 34, ry: 3.5 });
}
function prendaBase(tipo, hex, hex2, extra = {}) {
  const s0 = borde(hex);
  switch (tipo) {
    case 'paraguas': return [P('M14 50 Q50 6 86 50 Q77 44 68 50 Q59 44 50 50 Q41 44 32 50 Q23 44 14 50 Z', hex), L('M50 16 L50 84 Q50 92 43 90', '#3A2A20', 3)];
    case 'pajarita': return [P('M20 36 L46 46 L46 56 L20 66 Z', hex), P('M80 36 L54 46 L54 56 L80 66 Z', hex), R(44, 43, 12, 16, sombra(hex, 0.2), { rx: 3 })];
    case 'aretes': return [L('M34 30 L34 40 M66 30 L66 40', '#B8BCC2', 2), ['circle', { cx: 34, cy: 52, r: 11, fill: 'none', stroke: hex, strokeWidth: 3.5 }], ['circle', { cx: 66, cy: 52, r: 11, fill: 'none', stroke: hex, strokeWidth: 3.5 }]];
    case 'billetera': return [R(18, 32, 64, 42, hex, { rx: 5, stroke: s0, strokeWidth: 1.4 }), L('M18 46 L82 46', sombra(hex, 0.3), 1.4), R(60, 40, 22, 14, sombra(hex, 0.12), { rx: 4, stroke: s0, strokeWidth: 1 }), O(70, 47, 2, '#C9A24A')];
    case 'gafas-ver': return [['circle', { cx: 32, cy: 50, r: 14, fill: '#E9F1F6', stroke: hex, strokeWidth: 3.5 }], ['circle', { cx: 68, cy: 50, r: 14, fill: '#E9F1F6', stroke: hex, strokeWidth: 3.5 }], L('M46 48 Q50 44 54 48 M18 48 L8 44 M82 48 L92 44', hex, 3)];
    case 'orejeras': return [L('M24 54 Q24 14 50 14 Q76 14 76 54', sombra(hex, 0.3), 4), ['ellipse', { cx: 24, cy: 60, rx: 12, ry: 15, fill: hex, stroke: s0, strokeWidth: 1.2 }], ['ellipse', { cx: 76, cy: 60, rx: 12, ry: 15, fill: hex, stroke: s0, strokeWidth: 1.2 }]];
    case 'boina': return [P('M16 56 Q20 30 50 28 Q82 30 86 50 L94 56 Q70 62 16 60 Z', hex), L('M20 58 Q60 54 92 56', sombra(hex, 0.3), 1.4)];
    default: break;
  }
  if (ALIAS[tipo]) return [...prendaBase(ALIAS[tipo].b, hex, hex2, extra), ...detalleIcono(ALIAS[tipo].ic, hex, ALIAS[tipo].cat)];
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
    // ---------- más camisetas, camisas y suéteres ----------
    case 'oversize':
      return [P('M24 18 L40 12 Q50 20 60 12 L76 18 L95 40 L83 52 L75 46 L76 95 L24 95 L25 46 L17 52 L5 40 Z', hex), L('M40 12 Q50 22 60 12', s, 2), L('M33 60 Q36 75 33 90 M67 60 Q64 75 67 90', s, 0.8)];
    case 'manga-larga':
      return [P('M30 16 L42 12 Q50 18 58 12 L70 16 L85 28 L90 84 L80 86 L72 42 L72 90 L28 90 L28 42 L20 86 L10 84 L15 28 Z', hex), L('M42 12 Q50 20 58 12', s, 2)];
    case 'henley':
      return [...prendaBase('camiseta', hex), L('M50 18 L50 38', s, 1.4), O(50, 24, 1.5, s), O(50, 30, 1.5, s), O(50, 36, 1.5, s)];
    case 'tank':
      return [P('M34 10 Q36 30 44 30 Q50 32 56 30 Q64 30 66 10 L72 13 Q66 40 71 92 L29 92 Q34 40 28 13 Z', hex), L('M36 12 Q50 34 64 12', s, 1)];
    case 'polo-ml':
      return [P('M30 16 L42 12 L58 12 L70 16 L85 28 L90 84 L80 86 L72 42 L72 90 L28 90 L28 42 L20 86 L10 84 L15 28 Z', hex),
        P('M42 12 L50 24 L40 27 L37 15 Z', hex), P('M58 12 L50 24 L60 27 L63 15 Z', hex), L('M50 24 L50 40', s, 1.6), O(50, 30, 1.5, s), O(50, 36, 1.5, s)];
    case 'rugby': {
      const c2 = hex2 || (claro(hex) ? sombra(hex, 0.45) : luzColor(hex, 0.6));
      return [...prendaBase('polo-ml', hex), ...[34, 50, 66, 80].map((y) => R(28, y, 44, 7, c2)), P('M42 12 L50 24 L40 27 L37 15 Z', '#F4EFE6'), P('M58 12 L50 24 L60 27 L63 15 Z', '#F4EFE6')];
    }
    case 'cubana':
      return [P('M30 16 L42 12 L58 12 L70 16 L87 30 L80 48 L72 42 L72 92 L28 92 L28 42 L20 48 L13 30 Z', hex),
        P('M42 12 L50 30 L35 24 L37 14 Z', hex), P('M58 12 L50 30 L65 24 L63 14 Z', hex), L('M50 30 L50 92', s, 1.2), O(50, 42, 1.4, s), O(50, 56, 1.4, s), O(50, 70, 1.4, s), O(50, 84, 1.4, s)];
    case 'guayabera':
      return [...prendaBase('cubana', hex), L('M36 28 L36 90 M40 28 L40 90 M60 28 L60 90 M64 28 L64 90', s, 0.8), R(31, 38, 11, 10, 'none', { stroke: s, strokeWidth: 1 }), R(58, 38, 11, 10, 'none', { stroke: s, strokeWidth: 1 }), R(31, 66, 11, 12, 'none', { stroke: s, strokeWidth: 1 }), R(58, 66, 11, 12, 'none', { stroke: s, strokeWidth: 1 })];
    case 'estampada': {
      const c2 = hex2 || (claro(hex) ? sombra(hex, 0.45) : luzColor(hex, 0.55));
      return [...prendaBase('cubana', hex), ...[[34, 36], [44, 46], [62, 38], [36, 62], [58, 58], [66, 74], [40, 80], [56, 84]].map(([x, y]) => ['path', { d: `M${x} ${y} q3 -5 6 0 q-3 5 -6 0 Z`, fill: c2 }])];
    }
    case 'franela': {
      const c2 = hex2 || (claro(hex) ? sombra(hex, 0.4) : luzColor(hex, 0.45));
      return [...prendaBase('oxford', hex), ...[34, 42, 58, 66].map((x) => L(`M${x} 26 L${x} 92`, c2, 1.6, { opacity: 0.7 })), ...[36, 50, 64, 78].map((y) => L(`M28 ${y} L72 ${y}`, c2, 1.6, { opacity: 0.7 }))];
    }
    case 'camisa-jean':
      return [...prendaBase('oxford', hex), R(32, 30, 12, 11, 'none', { stroke: '#C9A86B', strokeWidth: 1, strokeDasharray: '2 1.5' }), R(56, 30, 12, 11, 'none', { stroke: '#C9A86B', strokeWidth: 1, strokeDasharray: '2 1.5' }), L('M30 26 L70 26', '#C9A86B', 1, { strokeDasharray: '2 1.5' })];
    case 'vestir':
      return [...prendaBase('oxford', hex), L('M50 22 L50 92', s, 1.6)];
    case 'cardigan':
      return [...prendaBase('sueter', hex), P('M42 12 L50 46 L58 12 Z', '#EFE6D2'), L('M50 46 L50 88', s, 1.4), O(52, 54, 1.6, s), O(52, 64, 1.6, s), O(52, 74, 1.6, s)];
    case 'cuello-alto':
      return [...prendaBase('sueter', hex), R(40, 2, 20, 14, hex, { rx: 3, stroke: s, strokeWidth: 1.4 }), L('M41 6 L59 6 M41 10 L59 10', s, 0.8)];
    case 'crewneck':
      return prendaBase('sueter', hex);
    case 'chaleco-sueter':
      return [P('M32 12 L42 12 L50 36 L58 12 L68 12 L72 28 L72 90 L28 90 L28 28 Z', hex), R(28, 84, 44, 6, sombra(hex, 0.15), { stroke: s, strokeWidth: 1 }), L('M42 12 L50 36 L58 12', s, 2)];
    // ---------- chaquetas y abrigos ----------
    case 'chaqueta-jean':
      return [...prendaBase('overshirt', hex), L('M13 28 L28 18 M87 28 L72 18 M26 60 L74 60', '#C9A86B', 1, { strokeDasharray: '2 1.5' })];
    case 'cuero':
      return [P('M28 16 L42 10 L58 10 L72 16 L87 28 L91 84 L80 86 L74 42 L74 88 L26 88 L26 42 L20 86 L9 84 L13 28 Z', hex), P('M42 10 L34 26 L46 30 Z', sombra(hex, 0.1)), P('M58 10 L66 26 L54 30 Z', sombra(hex, 0.1)), L('M46 30 L58 88', '#C0C0C0', 1.8), L('M30 50 L40 52 M60 52 L70 50', '#C0C0C0', 1.4)];
    case 'harrington':
      return [...prendaBase('bomber', hex), P('M40 8 L50 16 L36 20 Z', hex), P('M60 8 L50 16 L64 20 Z', hex)];
    case 'varsity': {
      const c2 = hex2 || '#F4EFE6';
      return [...prendaBase('bomber', hex), P('M13 28 L28 18 L26 42 L20 82 L9 80 Z', c2), P('M87 28 L72 18 L74 42 L80 82 L91 80 Z', c2), L('M30 30 L40 30', c2, 3)];
    }
    case 'puffer':
      return [...prendaBase('bomber', hex), ...[28, 42, 56, 70].map((y) => L(`M26 ${y} L74 ${y} M12 ${y + 4} L24 ${y + 2} M76 ${y + 2} L88 ${y + 4}`, sombra(hex, 0.3), 1.4))];
    case 'chaleco-puffer':
      return [P('M32 12 L42 10 L58 10 L68 12 L74 26 L74 88 L26 88 L26 26 Z', hex), L('M50 12 L50 88', '#C0C0C0', 1.6), ...[28, 42, 56, 70].map((y) => L(`M27 ${y} L73 ${y}`, sombra(hex, 0.3), 1.4))];
    case 'abrigo':
    case 'trench': {
      const out = [P('M28 12 L42 8 L58 8 L72 12 L86 24 L90 78 L80 80 L74 38 L76 98 L24 98 L26 38 L20 80 L10 78 L14 24 Z', hex), P('M42 8 L36 26 L46 30 L50 48 Z', sombra(hex, 0.08)), P('M58 8 L64 26 L54 30 L50 48 Z', sombra(hex, 0.08)), O(46, 58, 1.8, s), O(46, 72, 1.8, s)];
      if (tipo === 'trench') out.push(R(25, 54, 50, 6, sombra(hex, 0.12), { stroke: s, strokeWidth: 1 }), O(54, 58, 1.8, s), O(54, 72, 1.8, s));
      return out;
    }
    case 'blazer-lino':
      return [...prendaBase('blazer', hex), L('M32 60 Q35 70 33 80 M68 62 Q65 72 67 82', s, 0.8)];
    // ---------- pantalones y shorts ----------
    case 'lino-pantalon':
      return [P('M27 8 L73 8 L80 94 L56 94 L50 34 L44 94 L20 94 Z', hex), R(27, 8, 46, 7, sombra(hex, 0.08), { stroke: s, strokeWidth: 1 }), L('M48 14 L46 24 M52 14 L54 24', '#EFE6D2', 1.4), L('M34 30 Q36 50 33 70 M66 30 Q64 50 67 70', s, 0.7)];
    case 'vestir-pantalon':
      return [...prendaBase('chino', hex), L('M36 18 L34 94 M64 18 L66 94', luzColor(hex, 0.3), 1.4)];
    case 'plisado':
      return [P('M26 8 L74 8 L80 94 L56 94 L50 34 L44 94 L20 94 Z', hex), R(26, 8, 48, 7, sombra(hex, 0.1), { stroke: s, strokeWidth: 1.2 }), L('M38 15 L37 34 M42 15 L41 30 M62 15 L63 34 M58 15 L59 30', s, 1)];
    case 'jeans-slim':
      return [P('M30 8 L70 8 L70 94 L55 94 L50 34 L45 94 L30 94 Z', hex), R(30, 8, 40, 7, sombra(hex, 0.1), { stroke: '#C9A86B', strokeWidth: 1 }), L('M32 16 Q37 24 42 17 M68 16 Q63 24 58 17', '#C9A86B', 1.1, { strokeDasharray: '2 2' })];
    case 'jeans-ancho':
      return [P('M26 8 L74 8 L84 94 L56 94 L50 34 L44 94 L16 94 Z', hex), R(26, 8, 48, 7, sombra(hex, 0.1), { stroke: '#C9A86B', strokeWidth: 1 }), L('M28 16 Q35 24 41 17 M72 16 Q65 24 59 17 M18 90 L44 90 M56 90 L82 90', '#C9A86B', 1.1, { strokeDasharray: '2 2' })];
    case 'track-pantalon':
      return [...prendaBase('joggers', hex), L('M28 16 L27 84 M72 16 L73 84', hex2 || '#F4EFE6', 2.4), L('M31 16 L30 84 M69 16 L70 84', hex2 || '#F4EFE6', 1.2)];
    case 'pana':
      return [...prendaBase('chino', hex), ...[30, 34, 38, 42, 46, 54, 58, 62, 66, 70].map((x) => L(`M${x} 16 L${x + (x < 50 ? -2 : 2)} 92`, sombra(hex, 0.18), 0.9))];
    case 'shorts-lino':
      return [...prendaBase('shorts', hex), L('M48 28 L46 38 M52 28 L54 38', '#EFE6D2', 1.4)];
    case 'shorts-jean':
      return [...prendaBase('shorts', hex), L('M22 66 L44 68 M56 68 L78 66', '#C9A86B', 1, { strokeDasharray: '2 2' }), L('M26 70 L28 74 M74 70 L72 74', '#F4EFE6', 1.2)];
    case 'shorts-deporte':
      return [P('M26 22 L74 22 L80 66 L56 68 L50 44 L44 68 L20 66 Z', hex), R(26, 22, 48, 8, sombra(hex, 0.15), { rx: 2 }), L('M47 30 L45 40 M53 30 L55 40', '#EFE6D2', 1.4), L('M24 30 L21 64 M76 30 L79 64', hex2 || '#F4EFE6', 2)];
    case 'bermuda-cargo':
      return [P('M26 20 L74 20 L80 80 L56 82 L50 46 L44 82 L20 80 Z', hex), R(26, 20, 48, 7, sombra(hex, 0.1), { stroke: s, strokeWidth: 1.2 }), R(17, 48, 12, 16, hex, { stroke: s, strokeWidth: 1.3, rx: 2 }), R(71, 48, 12, 16, hex, { stroke: s, strokeWidth: 1.3, rx: 2 })];
    // ---------- zapatos ----------
    case 'tenis-alto':
      return prendaBase('tenis', hex, hex2, { ...extra, alto: true });
    case 'tenis-correr':
      return [P('M12 58 Q14 40 32 40 L54 44 Q78 48 88 58 L88 66 L12 66 Z', hex), R(10, 64, 80, 12, extra.suela || '#F4EFE6', { rx: 5, stroke: '#CFC6B6', strokeWidth: 1.2 }), L('M20 70 L86 70', '#CFC6B6', 1), L('M38 46 L44 54 M44 45 L50 53 M50 46 L56 54', borde(hex), 1.6), ['path', { d: 'M30 60 Q50 48 74 52', fill: 'none', stroke: hex2 || sombra(hex, 0.3), strokeWidth: 3 }]];
    case 'derby':
      return [P('M8 62 Q10 52 26 50 L62 50 Q82 52 92 62 Q94 68 88 70 L12 70 Q6 68 8 62 Z', hex), R(8, 69, 86, 4, sombra(hex, 0.45), { rx: 2 }), L('M40 52 L56 52 M42 56 L56 56', borde(hex), 1.3), L('M10 62 Q50 58 90 62', luzColor(hex, 0.25), 0.8)];
    case 'chukka':
      return [P('M22 30 L50 30 L52 54 Q76 54 88 62 Q92 70 86 72 L16 72 Q14 50 22 30 Z', hex), R(14, 70, 78, 7, '#E5DCC5', { rx: 3 }), O(46, 38, 1.4, borde(hex)), O(47, 46, 1.4, borde(hex)), L('M44 38 L52 36 M45 46 L53 44', borde(hex), 1.2)];
    case 'botas-trabajo':
      return [P('M22 16 L50 16 L52 52 Q76 52 88 60 Q92 68 86 72 L16 72 Q14 44 22 16 Z', hex), R(14, 70, 78, 8, '#3B2418', { rx: 3 }), ...[22, 30, 38, 46].map((y) => L(`M40 ${y} L52 ${y - 2}`, borde(hex), 1.4)), L('M14 74 L92 74', '#5A4636', 2, { strokeDasharray: '4 3' })];
    case 'nauticos':
      return [...prendaBase('mocasines', hex), R(10, 70, 80, 6, '#F4EFE6', { rx: 3, stroke: '#CFC6B6', strokeWidth: 1 }), L('M14 58 Q50 46 86 60', '#C9A06A', 1.6), O(66, 52, 1.4, '#C9A06A')];
    case 'alpargatas':
      return [P('M12 62 Q14 48 32 48 L56 50 Q78 52 88 62 L88 66 L12 66 Z', hex), R(10, 64, 82, 10, '#C9A06A', { rx: 4 }), ...[16, 24, 32, 40, 48, 56, 64, 72, 80].map((x) => L(`M${x} 65 L${x + 3} 73`, '#8B6A3E', 1))];
    case 'slides':
      return [['path', { d: 'M10 66 Q10 58 20 58 L82 58 Q92 58 92 66 L92 70 L10 70 Z', fill: '#2B2B2B' }], R(8, 69, 86, 5, '#1A1A1A', { rx: 2 }), ['path', { d: 'M30 58 Q36 36 56 36 Q74 36 76 58 Z', fill: hex, stroke: borde(hex), strokeWidth: 1.4 }]];
    // ---------- accesorios ----------
    case 'pulsera':
      return [['ellipse', { cx: 50, cy: 50, rx: 30, ry: 12, fill: 'none', stroke: hex, strokeWidth: 6 }], ...[24, 36, 50, 64, 76].map((x) => O(x, x === 50 ? 62 : 58, 4, hex))];
    case 'anillo':
      return [O(50, 54, 20, 'none', { stroke: hex, strokeWidth: 7 }), R(42, 26, 16, 10, sombra(hex, 0.1), { rx: 3 })];
    case 'sombrero':
      return [['ellipse', { cx: 50, cy: 66, rx: 44, ry: 10, fill: hex, stroke: borde(hex), strokeWidth: 1.2 }], P('M28 64 Q28 30 50 30 Q72 30 72 64 Z', hex), R(28, 56, 44, 6, '#2B1E16')];
    case 'beanie':
      return [P('M20 70 Q20 22 50 22 Q80 22 80 70 Z', hex), R(18, 62, 64, 12, sombra(hex, 0.12), { rx: 3 }), ...[28, 36, 44, 52, 60, 68].map((x) => L(`M${x} 64 L${x} 72`, sombra(hex, 0.3), 1))];
    case 'bufanda':
      return [P('M20 20 Q50 34 80 20 L80 32 Q50 46 20 32 Z', hex), P('M62 34 L74 34 L76 90 L60 90 Z', hex), ...[64, 68, 72].map((x) => L(`M${x} 90 L${x} 96`, hex, 1.6))];
    case 'mochila':
      return [P('M26 26 Q26 14 50 14 Q74 14 74 26 L76 90 L24 90 Z', hex), R(32, 54, 36, 26, sombra(hex, 0.12), { rx: 5, stroke: borde(hex), strokeWidth: 1 }), L('M40 14 Q50 2 60 14', borde(hex), 3)];
    case 'bolso':
      return [L('M20 10 L50 50 L80 10', sombra(hex, 0.2), 3), P('M26 44 L74 44 L76 84 L24 84 Z', hex), L('M26 56 L74 56', borde(hex), 1.2), R(46, 52, 8, 8, ORO, { rx: 2 })];
    // ---------- prendas nuevas ----------
    case 'franelilla':
      return [...prendaBase('camiseta', hex), L('M36 50 L36 84 M44 50 L44 84 M56 50 L56 84 M64 50 L64 84', s, 0.5, { opacity: 0.6 })];
    case 'cuello-v':
      return [P('M30 18 L42 13 L50 30 L58 13 L70 18 L88 33 L79 44 L70 38 L70 88 L30 88 L30 38 L21 44 L12 33 Z', hex), L('M42 13 L50 30 L58 13', s, 2)];
    case 'jersey':
      return [...prendaBase('camiseta', hex), L('M31 40 L31 87 M69 40 L69 87', claro(hex) ? sombra(hex, 0.45) : '#F4EFE6', 2.4), L('M44 50 L56 50', s, 1)];
    case 'termica':
      return [...prendaBase('manga-larga', hex), ...[30, 40, 50, 60, 70, 80].map((y) => L(`M29 ${y} L71 ${y}`, sombra(hex, 0.15), 0.6)), ...[36, 44, 52, 60, 68].map((x) => L(`M${x} 18 L${x} 88`, sombra(hex, 0.15), 0.6))];
    case 'waffle':
      return [...prendaBase('termica', hex), L('M50 18 L50 36', s, 1.4), O(50, 24, 1.4, s), O(50, 30, 1.4, s)];
    case 'mock-neck':
      return [...prendaBase('sueter', hex), R(41, 6, 18, 9, hex, { rx: 3, stroke: s, strokeWidth: 1.4 })];
    case 'sueter-v':
      return [...prendaBase('sueter', hex), P('M42 12 L50 30 L58 12 Z', '#EFE6D2'), L('M42 12 L50 30 L58 12', s, 2.4)];
    case 'sueter-trenzado':
      return [...prendaBase('sueter', hex), L('M40 22 Q37 30 40 38 Q43 46 40 54 Q37 62 40 70 Q43 78 40 82 M60 22 Q63 30 60 38 Q57 46 60 54 Q63 62 60 70 Q57 78 60 82 M50 24 Q47 32 50 40 Q53 48 50 56 Q47 64 50 72 Q53 80 50 84', sombra(hex, 0.3), 1.4)];
    case 'zip-hoodie':
      return [...prendaBase('hoodie', hex), L('M50 20 L50 88', '#B8BCC2', 2)];
    case 'camisa-mao':
      return [P('M30 16 L42 12 L58 12 L70 16 L85 28 L90 82 L80 84 L72 42 L72 92 L28 92 L28 42 L20 84 L10 82 L15 28 Z', hex), R(41, 8, 18, 6, hex, { rx: 2, stroke: s, strokeWidth: 1.3 }), L('M50 14 L50 92', s, 1.3), O(50, 30, 1.4, s), O(50, 44, 1.4, s), O(50, 58, 1.4, s), O(50, 72, 1.4, s)];
    case 'shacket':
      return [...prendaBase('franela', hex), R(31, 34, 13, 13, 'none', { stroke: s, strokeWidth: 1.3 }), R(56, 34, 13, 13, 'none', { stroke: s, strokeWidth: 1.3 })];
    case 'utility':
      return [...prendaBase('overshirt', hex), R(31, 58, 13, 14, hex, { stroke: s, strokeWidth: 1.3 }), R(56, 58, 13, 14, hex, { stroke: s, strokeWidth: 1.3 })];
    case 'sherpa':
      return [...prendaBase('overshirt', hex), P('M42 12 L50 22 L36 30 L32 16 Z', '#EFE8DA'), P('M58 12 L50 22 L64 30 L68 16 Z', '#EFE8DA')];
    case 'parka':
      return [...prendaBase('abrigo', hex), P('M36 14 Q36 0 50 0 Q64 0 64 14 L58 10 Q50 6 42 10 Z', sombra(hex, 0.08)), R(26, 60, 12, 12, 'none', { stroke: s, strokeWidth: 1.2 }), R(62, 60, 12, 12, 'none', { stroke: s, strokeWidth: 1.2 })];
    case 'impermeable':
      return [...prendaBase('abrigo', hex), P('M36 14 Q36 0 50 0 Q64 0 64 14 L58 10 Q50 6 42 10 Z', sombra(hex, 0.08)), L('M50 10 L50 98', '#B8BCC2', 1.6)];
    case 'peacoat':
      return [...prendaBase('abrigo', hex), O(42, 50, 2, s), O(58, 50, 2, s), O(42, 64, 2, s), O(58, 64, 2, s), O(42, 78, 2, s), O(58, 78, 2, s)];
    case 'cortavientos':
      return [...prendaBase('bomber', hex), L('M50 12 L50 88', '#B8BCC2', 1.6), L('M14 40 L26 36 M74 36 L86 40', luzColor(hex, 0.4), 2.2)];
    case 'pantalon-lana':
      return [...prendaBase('chino', hex), L('M36 22 L34 92 M64 22 L66 92', luzColor(hex, 0.3), 1)];
    case 'sweatpants':
      return [...prendaBase('joggers', hex), L('M46 10 L45 20 M54 10 L55 20', '#EFE6D2', 1.4)];
    case 'jeans-bootcut':
      return [P('M28 8 L72 8 L75 70 L80 94 L56 94 L50 34 L44 94 L20 94 L25 70 Z', hex), R(28, 8, 44, 7, sombra(hex, 0.1), { stroke: s, strokeWidth: 1.2 }), L('M21 90 L44 90 M56 90 L79 90', '#C9A86B', 1, { strokeDasharray: '2 2' })];
    case 'carpenter':
      return [...prendaBase('jeans', hex), R(66, 40, 6, 22, 'none', { stroke: s, strokeWidth: 1.2 }), L('M30 30 L38 30', s, 2)];
    case 'oxford-zapato':
      return [...prendaBase('derby', hex), L('M44 52 L56 52 M45 56 L55 56', s, 1)];
    case 'monk':
      return [...prendaBase('derby', hex), R(46, 50, 14, 4, sombra(hex, 0.2), { rx: 1 }), R(56, 49.5, 4, 5, 'none', { stroke: '#C0C0C0', strokeWidth: 1.2 })];
    case 'botas-nieve':
      return [...prendaBase('botas-trabajo', hex), R(30, 22, 40, 9, '#EFE8DA', { rx: 4 })];
    case 'botas-cordones':
      return [...prendaBase('botas-trabajo', hex), L('M44 34 L56 34 M44 42 L56 42 M44 50 L56 50', '#EFE6D2', 1)];
    case 'tenis-retro':
      return [...prendaBase('tenis', hex, hex2 || '#1F2A44'), L('M34 60 Q48 50 62 58', hex2 || '#1F2A44', 2.4)];
    case 'zuecos':
      return [P('M14 66 Q16 46 40 44 L70 44 Q86 46 88 66 L88 74 L14 74 Z', hex), R(12, 72, 78, 6, sombra(hex, 0.3), { rx: 3 }), O(30, 56, 2, s), O(42, 54, 2, s), O(54, 54, 2, s)];
    case 'guantes':
      return [P('M30 90 L30 56 Q28 40 32 34 L32 22 Q36 18 38 22 L38 32 L40 18 Q44 14 46 18 L46 32 L48 20 Q52 16 54 20 L54 34 L56 26 Q60 22 62 26 L62 48 Q70 44 72 50 Q66 60 64 66 L64 90 Z', hex), R(30, 82, 34, 8, sombra(hex, 0.15), { rx: 2 })];
    case 'corbata':
      return [P('M44 10 L56 10 L54 20 L46 20 Z', hex), P('M46 20 L54 20 L60 76 L50 90 L40 76 Z', hex), L('M47 34 L57 30 M45 50 L58 46 M44 66 L59 62', sombra(hex, 0.25), 1.2)];
    case 'panuelo-bolsillo':
      return [R(24, 46, 52, 40, sombra('#7A6A5A', 0.1), { rx: 3 }), P('M30 46 L40 22 L50 40 L60 18 L70 46 Z', hex)];
    case 'bucket':
      return [P('M30 52 Q30 24 50 24 Q70 24 70 52 Z', hex), P('M14 62 Q18 52 30 52 L70 52 Q82 52 86 62 Q50 70 14 62 Z', hex), L('M30 52 L70 52', s, 1.2)];
    case 'rinonera':
      return [L('M6 46 Q50 30 94 46', s, 3), P('M26 46 Q26 36 36 36 L64 36 Q74 36 74 46 L74 64 Q74 72 64 72 L36 72 Q26 72 26 64 Z', hex), L('M30 48 L70 48', '#B8BCC2', 1.6)];
    case 'calcetines':
      return [P('M28 10 L46 10 L46 58 Q46 70 60 72 L70 72 Q78 74 78 82 Q78 90 70 90 L46 90 Q28 90 28 70 Z', hex), R(28, 10, 18, 8, sombra(hex, 0.15)), R(28, 30, 18, 4, hex2 || luzColor(hex, 0.5))];
    // ---------- 👗 ropa de mujer ----------
    case 'blusa':
      return [P('M30 16 L42 12 Q50 22 58 12 L70 16 L86 30 L84 52 L74 50 L72 44 L74 90 Q50 96 26 90 L28 44 L26 50 L16 52 L14 30 Z', hex), L('M42 12 Q50 24 58 12', s, 1.6), L('M44 18 Q50 28 56 18', s, 1), ...[40, 52, 64].map((y) => L(`M30 ${y} Q50 ${y + 4} 70 ${y}`, sombra(hex, 0.12), 0.8))];
    case 'top':
      return [P('M34 22 L40 10 L42 10 L40 24 Q50 30 60 24 L58 10 L60 10 L66 22 Q72 40 70 88 L30 88 Q28 40 34 22 Z', hex), L('M40 24 Q50 30 60 24', s, 1.4)];
    case 'crop':
      return [P('M30 22 L42 16 Q50 24 58 16 L70 22 L86 36 L78 46 L70 40 L70 66 L30 66 L30 40 L22 46 L14 36 Z', hex), L('M42 16 Q50 26 58 16', s, 1.8), L('M30 62 L70 62', s, 1)];
    case 'body':
      return [P('M30 14 L42 10 Q50 18 58 10 L70 14 L84 28 L76 36 L68 32 L68 72 Q60 86 50 88 Q40 86 32 72 L32 32 L24 36 L16 28 Z', hex), L('M42 10 Q50 20 58 10', s, 1.6)];
    case 'vestido-corto':
    case 'vestido-midi':
    case 'vestido-largo': {
      const fin = tipo === 'vestido-corto' ? 70 : tipo === 'vestido-midi' ? 84 : 96;
      return [P(`M36 10 L42 6 Q50 14 58 6 L64 10 L66 34 Q64 40 62 42 L${80 + (fin - 70) * 0.4} ${fin} Q50 ${fin + 4} ${20 - (fin - 70) * 0.4} ${fin} L38 42 Q36 40 34 34 Z`, hex), L('M42 6 Q50 16 58 6', s, 1.4), L('M37 40 Q50 44 63 40', s, 1.6), L(`M44 46 L40 ${fin - 2} M56 46 L60 ${fin - 2}`, sombra(hex, 0.15), 0.9)];
    }
    case 'falda-mini':
    case 'falda-midi':
    case 'falda-larga': {
      const fin = tipo === 'falda-mini' ? 62 : tipo === 'falda-midi' ? 80 : 94;
      return [P(`M30 16 L70 16 L${78 + (fin - 62) * 0.3} ${fin} Q50 ${fin + 4} ${22 - (fin - 62) * 0.3} ${fin} Z`, hex), R(30, 14, 40, 7, sombra(hex, 0.1), { stroke: s, strokeWidth: 1.2 }), L(`M40 22 L36 ${fin - 2} M50 22 L50 ${fin} M60 22 L64 ${fin - 2}`, sombra(hex, 0.15), 0.9)];
    }
    case 'leggings':
      return [P('M34 8 L66 8 L64 94 L54 94 L50 26 L46 94 L36 94 Z', hex), R(34, 8, 32, 5, sombra(hex, 0.12))];
    case 'tacones':
      return [P('M12 60 Q14 50 26 50 Q46 50 62 58 L86 66 Q90 70 86 72 L56 72 Q40 64 24 66 L22 72 L14 72 Z', hex), R(18, 66, 6, 22, sombra(hex, 0.2), { rx: 1 }), L('M30 52 Q44 50 58 58', luzColor(hex, 0.3), 1.2)];
    case 'sandalias-tacon':
      return [L('M22 66 Q44 58 62 62 L86 70', sombra(hex, 0.2), 4), L('M40 52 L44 66 M54 54 L56 64 M68 60 L70 68', hex, 4), O(30, 52, 6, 'none', { stroke: hex, strokeWidth: 3 }), R(18, 66, 6, 22, sombra(hex, 0.2), { rx: 1 }), L('M24 70 L88 72', sombra(hex, 0.3), 3)];
    case 'bailarinas':
      return [P('M10 62 Q12 50 30 50 Q36 58 56 58 Q80 56 90 64 Q92 72 84 72 L14 72 Q10 70 10 62 Z', hex), L('M30 50 Q40 60 56 58', s, 1.4), ['ellipse', { cx: 60, cy: 58, rx: 5, ry: 3, fill: sombra(hex, 0.15) }], R(10, 70, 82, 4, sombra(hex, 0.35), { rx: 2 })];
    case 'botas-altas':
      return [P('M24 4 L50 4 L52 54 Q76 54 88 62 Q92 70 86 72 L16 72 Q14 40 24 4 Z', hex), R(14, 70, 78, 6, sombra(hex, 0.35), { rx: 3 }), R(16, 72, 8, 14, sombra(hex, 0.35)), L('M46 6 L48 50', luzColor(hex, 0.25), 1.2)];
    case 'mules':
      return [P('M16 60 Q18 46 40 46 L60 48 Q70 50 72 62 L72 70 L16 70 Z', hex), R(14, 68, 78, 5, sombra(hex, 0.3), { rx: 2 }), R(78, 66, 10, 14, sombra(hex, 0.2), { rx: 2 })];
    case 'cartera':
      return [L('M34 34 Q50 6 66 34', sombra(hex, 0.25), 4), P('M18 34 L82 34 L86 86 Q50 92 14 86 Z', hex), P('M18 34 L82 34 L76 54 Q50 60 24 54 Z', sombra(hex, 0.08)), R(46, 50, 8, 8, ORO, { rx: 2 })];
    case 'collar':
      return [L('M18 18 Q50 80 82 18', ORO, 2.4), O(50, 62, 6, hex === '#FFFFFF' ? ORO : hex, { stroke: ORO, strokeWidth: 1.5 })];
    case 'aretes':
      return [L('M34 18 L34 34 M66 18 L66 34', ORO, 2), O(34, 44, 10, 'none', { stroke: ORO, strokeWidth: 3 }), O(66, 44, 10, 'none', { stroke: ORO, strokeWidth: 3 }), O(34, 56, 4, hex), O(66, 56, 4, hex)];
    case 'panuelo':
      return [P('M14 30 L86 30 L50 86 Z', hex), L('M24 36 L76 36 M34 50 L66 50 M42 64 L58 64', luzColor(hex, 0.4), 1.2)];
    default:
      return [R(20, 20, 60, 60, hex, { rx: 10 })];
  }
}

// ------------------------------------------------------------ El muñeco vestido (caja 120 x 260)
// ropa: { arriba:{tipo,hex}, encima:{tipo,hex}|null, abajo:{tipo,hex}, zapatos:{tipo,hex}, cinturon:hex|null,
//         dentro:true/false (camisa por dentro), largo:'bien'|'largo'|'corto', piel, metal:'oro'|'plata'|null }
const MANGA_LARGA = ['oxford', 'camisa', 'sueter', 'quarterzip', 'overshirt', 'blazer', 'hoodie'];

export function muneco(ropa) {
  ESPALDA = !!(ropa && ropa._vista === 'espalda');
  if (ropa && ropa._perfil) {
    // muñeco de OTRA persona (por ejemplo al combinar outfits entre perfiles)
    const antes = PERFIL;
    PERFIL = { piel: '#C68E62', pelo: 'rizado', barba: 'candado', cuerpo: 'normal', ...ropa._perfil };
    try { return realismo(munecoBase(ropa), { cx: 60, cy: 247, rx: 34, ry: 5 }); } finally { PERFIL = antes; }
  }
  return realismo(munecoBase(ropa), { cx: 60, cy: 247, rx: 34, ry: 5 });
}
// Cada prenda nueva se dibuja en el muñeco a partir de una base + detalles
const BASE_MUNECO = {
  oversize: ['camiseta', { oversize: true }], 'manga-larga': ['sueter', { sinBanda: true }], henley: ['camiseta', { henley: true }],
  tank: ['camiseta', { sinMangas: true }], 'polo-ml': ['polo', { mangaLarga: true }], rugby: ['polo', { mangaLarga: true, rayas: true }],
  cubana: ['lino', { corta: true, fuera: true }], guayabera: ['lino', { corta: true, fuera: true, pliegues: true }], estampada: ['lino', { corta: true, fuera: true, puntos: true }],
  franela: ['oxford', { cuadros: true }], 'camisa-jean': ['oxford', {}], vestir: ['oxford', {}], cardigan: ['sueter', { cardigan: true }],
  'cuello-alto': ['sueter', { cuelloAlto: true }], crewneck: ['sueter', {}], 'chaleco-sueter': ['sueter', { sinMangas: true }],
  'chaqueta-jean': ['overshirt', {}], cuero: ['bomber', { cuero: true }], harrington: ['bomber', {}], varsity: ['bomber', { mangasColor: true }],
  puffer: ['bomber', { acolchado: true }], 'chaleco-puffer': ['bomber', { sinMangas: true, acolchado: true }], abrigo: ['overshirt', { largoAbrigo: 196 }],
  trench: ['overshirt', { largoAbrigo: 196, cinturonAbrigo: true }], 'blazer-lino': ['blazer', {}],
  'lino-pantalon': ['chino', { ancho: 3, cordon: true }], 'vestir-pantalon': ['chino', { raya: true }], plisado: ['chino', { ancho: 4, pliegues: true }],
  pantalon: ['chino', {}], 'jeans-slim': ['jeans', { ancho: -2 }], 'jeans-ancho': ['jeans', { ancho: 6 }], 'track-pantalon': ['joggers', { franja: true }],
  pana: ['chino', { pana: true }], 'shorts-lino': ['shorts', { cordon: true }], 'shorts-jean': ['shorts', { costura: true }], 'shorts-deporte': ['shorts', { franja: true }],
  'bermuda-cargo': ['shorts', { bermuda: true, bolsillos: true }],
  'tenis-alto': ['tenis', { alto: true }], 'tenis-correr': ['tenis', {}], derby: ['mocasines', {}], chukka: ['botas', {}], 'botas-trabajo': ['botas', {}],
  nauticos: ['mocasines', { suelaBlanca: true }], alpargatas: ['mocasines', { yute: true }], slides: ['sandalias', {}],
  blusa: ['camiseta', { blusa: true, fuera: true }], top: ['camiseta', { sinMangas: true, tirantes: true }], crop: ['camiseta', { crop: true, fuera: true }], body: ['camiseta', {}],
  franelilla: ['camiseta', {}], termica: ['sueter', { sinBanda: true, waffle: true }], 'cuello-v': ['camiseta', { cuelloV: true }], 'mock-neck': ['sueter', { cuelloAlto: true, mock: true }],
  waffle: ['sueter', { sinBanda: true, henleyML: true, waffle: true }], 'sueter-v': ['sueter', { cuelloV: true }], 'sueter-trenzado': ['sueter', { trenzas: true }], 'zip-hoodie': ['hoodie', { cierre: true }],
  'camisa-mao': ['oxford', { mao: true }], jersey: ['camiseta', { franjaLado: true }],
  shacket: ['overshirt', { cuadros: true }], parka: ['overshirt', { largoAbrigo: 182, capucha: true }], peacoat: ['overshirt', { largoAbrigo: 168, botonesDobles: true }], cortavientos: ['track', {}],
  sherpa: ['overshirt', { sherpa: true }], utility: ['overshirt', {}], impermeable: ['overshirt', { largoAbrigo: 176, capucha: true }],
  'pantalon-lana': ['chino', { raya: true }], sweatpants: ['joggers', {}], 'jeans-bootcut': ['jeans', { ancho: 3 }], carpenter: ['jeans', { ancho: 3 }],
  'oxford-zapato': ['mocasines', {}], monk: ['mocasines', {}], 'botas-nieve': ['botas', {}], 'botas-cordones': ['botas', {}], 'tenis-retro': ['tenis', {}], zuecos: ['mocasines', {}],
  leggings: ['jeans', { ancho: -3, liso: true }], botines: ['botas', {}], 'botas-altas': ['botas', { altas: true }], mules: ['mocasines', {}], bailarinas: ['mocasines', { plano: true }],
};
// Cuerpo de la prenda (con cintura) y mangas con caída, como ropa de verdad
function torsoD(dx, manga, h2, sinMangas) {
  const k = Math.max(dx, 0) * 1.2;
  const mid = (68 + h2) / 2;
  const m2 = (60 + manga) / 2;
  const w = PERFIL.cuerpo === 'atletico' ? 3.2 : 0;
  const body = `M40 52 Q60 47 80 52 Q${82 + dx} 58 ${83 + dx} 68 Q${81.6 + dx - w} ${mid} ${82 + dx - w * 0.6} ${h2} L${38 - dx + w * 0.6} ${h2} Q${38.4 - dx + w} ${mid} ${37 - dx} 68 Q${38 - dx} 58 40 52 Z`;
  const mangas = !sinMangas && manga > 68 ? [
    `M79 52 L${95 + dx} ${60 + k} Q${97.6 + dx} ${m2} ${96.2 + dx} ${manga} L${84.4 + dx} ${manga} Q${85.2 + dx} ${(68 + manga) / 2} ${83 + dx} 68 Z`,
    `M41 52 L${25 - dx} ${60 + k} Q${22.4 - dx} ${m2} ${23.8 - dx} ${manga} L${35.6 - dx} ${manga} Q${34.8 - dx} ${(68 + manga) / 2} ${37 - dx} 68 Z`,
  ] : [];
  return { body, mangas };
}
function torso(hex, st, dx, manga, h2, sinMangas) {
  const { body, mangas } = torsoD(dx, manga, h2, sinMangas);
  const out = [['path', { d: body, fill: hex, stroke: st, strokeWidth: 1.5, strokeLinejoin: 'round' }]];
  if (mangas.length) {
    mangas.forEach((d) => out.push(['path', { d, fill: hex, stroke: st, strokeWidth: 1.4, strokeLinejoin: 'round' }]));
  } else if (sinMangas) {
    out.push(L(`M${83 + dx} 66 Q${80 + dx} 62 79 54 M${37 - dx} 66 Q${40 - dx} 62 41 54`, st, 1.2));
  }
  return out;
}
// ➕ Detalles en el dibujo de las prendas nuevas
function detalleIcono(ic, hex, cat) {
  if (!ic) return [];
  const s = borde(hex), cl = luzColor(hex, 0.45), os = sombra(hex, 0.3), bl = '#F4F1EA';
  switch (ic) {
    case 'rotos': return [L('M30 36 L36 35 L33 37 L39 36 M28 46 L35 45 L31 47 L37 46 M62 40 L69 39 L65 41 L71 40 M64 62 L71 61 L67 63 L72 62 M31 66 L37 65 L34 67 L38 66', bl, 1.4)];
    case 'desgaste': return [['ellipse', { cx: 36, cy: 42, rx: 6, ry: 13, fill: cl, opacity: 0.45 }], ['ellipse', { cx: 64, cy: 42, rx: 6, ry: 13, fill: cl, opacity: 0.45 }]];
    case 'parches': return [...detalleIcono('rotos', hex), R(60, 46, 11, 14, os, { rx: 2, stroke: s, strokeWidth: 0.8, strokeDasharray: '1.5 1.2' })];
    case 'grafica': return [R(40, 38, 20, 16, cl, { rx: 2 }), L('M44 46 L56 46 M46 50 L54 50', s, 1.2)];
    case 'bolsillo': return [R(56, 30, 10, 11, 'none', { stroke: s, strokeWidth: 1.2, rx: 1 })];
    case 'rayas': return [30, 40, 50, 60, 70, 80].map((y) => L(`M28 ${y} L72 ${y}`, cl, 2.2));
    case 'rayasv': return [34, 40, 46, 52, 58, 64].map((x) => L(`M${x} 20 L${x} 90`, cl, 1.2));
    case 'cuadros': return [...[34, 44, 54, 64].map((x) => L(`M${x} 20 L${x} 90`, cl, 1.6)), ...[32, 44, 56, 68, 80].map((y) => L(`M28 ${y} L72 ${y}`, cl, 1.6))];
    case 'franjas': return [L('M30 30 L30 88 M70 30 L70 88', cl, 2.4)];
    case 'punto': return [36, 42, 48, 54, 60, 66].map((x) => L(`M${x} 24 L${x} 86`, os, 0.8));
    case 'pana': return [32, 36, 40, 44, 48, 52, 56, 60, 64, 68].map((x) => L(`M${x} 22 L${x} 90`, os, 0.7));
    case 'polar': return Array.from({ length: 22 }, (_, i) => O(32 + (i * 13) % 38, 26 + (i * 17) % 60, 1.2, cl));
    case 'cierre': return [L('M50 14 L50 32', '#B8BCC2', 2)];
    case 'cierreLado': return [L('M44 18 L56 34 L56 90', '#B8BCC2', 1.8)];
    case 'botones': return [O(50, 40, 1.6, s), O(50, 52, 1.6, s), O(50, 64, 1.6, s)];
    case 'botones2': return [O(44, 50, 1.6, s), O(56, 50, 1.6, s), O(44, 62, 1.6, s), O(56, 62, 1.6, s)];
    case 'gamuza': return Array.from({ length: 26 }, (_, i) => O(30 + (i * 11) % 40, 24 + (i * 19) % 62, 0.8, cl, { opacity: 0.6 }));
    case 'borrego': return [P('M40 12 L50 22 L34 32 L30 16 Z', '#EFE8DA'), P('M60 12 L50 22 L66 32 L70 16 Z', '#EFE8DA'), R(16, 82, 18, 5, '#EFE8DA', { rx: 2 }), R(66, 82, 18, 5, '#EFE8DA', { rx: 2 })];
    case 'capucha': return [P('M38 14 Q38 2 50 2 Q62 2 62 14 L56 11 Q50 8 44 11 Z', sombra(hex, 0.08))];
    case 'bolsillos2': return [R(32, 30, 11, 11, 'none', { stroke: s, strokeWidth: 1.2 }), R(57, 30, 11, 11, 'none', { stroke: s, strokeWidth: 1.2 })];
    case 'bolsillosLado': return [R(22, 50, 10, 14, 'none', { stroke: s, strokeWidth: 1.2, rx: 1 }), R(68, 50, 10, 14, 'none', { stroke: s, strokeWidth: 1.2, rx: 1 })];
    case 'rodillera': return [R(26, 56, 14, 12, os, { rx: 2 }), R(60, 56, 14, 12, os, { rx: 2 })];
    case 'acolchado': return [40, 56, 72].map((y) => L(`M22 ${y} L78 ${y}`, os, 1));
    case 'brillo': return [L('M34 20 Q36 50 34 86', '#FFFFFF', 1.6, { opacity: 0.35 })];
    case 'reflectivo': return [R(24, 50, 52, 5, '#C9CED6'), R(24, 66, 52, 5, '#C9CED6')];
    case 'volante': return [L('M30 22 Q36 26 42 22 Q48 26 54 22 Q60 26 66 22 Q70 25 72 22', s, 1.2)];
    case 'lazo': return [P('M44 16 L50 22 L44 28 Z', os), P('M56 16 L50 22 L56 28 Z', os), L('M50 22 L46 40 M50 22 L54 40', os, 1.2)];
    case 'fino': return [L('M30 30 L70 30', cl, 0.6)];
    case 'picados': return [24, 30, 36, 42].map((x) => O(x, 54, 0.9, s));
    case 'pliegues': return [36, 44, 52, 60, 68].map((x) => L(`M${x} 20 L${x + (x - 50) * 0.3} 90`, os, 0.9));
    default: return [];
  }
}

// 🎨 Estampados y telas: se dibujan dentro de la prenda (recortados a su forma)
let CLIPN = 0;
function azar(semilla) { let x = semilla % 2147483647 || 7; return () => ((x = (x * 16807) % 2147483647) / 2147483647); }
export function patron(d, hex, est, tela, box) {
  if (!est && !tela) return [];
  const [x1, y1, x2, y2] = box;
  const it = [];
  const claro = luz(hex) > 55;
  const c = claro ? sombra(hex, 0.38) : luzColor(hex, 0.42);
  const c2 = claro ? sombra(hex, 0.2) : luzColor(hex, 0.24);
  const rnd = azar(parseInt(hex.slice(1), 16) + (est || '').length * 97 + (tela || '').length * 13);
  if (est === 'rayas') for (let y = y1 + 3; y < y2; y += 6) it.push(R(x1, y, x2 - x1, 2.2, c, { plano: true }));
  if (est === 'rayas-v') for (let x = x1 + 2; x < x2; x += 5) it.push(R(x, y1, 1.4, y2 - y1, c, { plano: true }));
  if (est === 'cuadros') {
    for (let x = x1 + 2; x < x2; x += 9) it.push(R(x, y1, 3, y2 - y1, c, { opacity: 0.5, plano: true }));
    for (let y = y1 + 2; y < y2; y += 9) it.push(R(x1, y, x2 - x1, 3, c, { opacity: 0.5, plano: true }));
    for (let x = x1 + 6.5; x < x2; x += 9) it.push(R(x, y1, 0.6, y2 - y1, c2, { plano: true }));
  }
  if (est === 'puntos') for (let y = y1 + 3, f = 0; y < y2; y += 6, f++) for (let x = x1 + (f % 2 ? 5 : 2); x < x2; x += 6) it.push(O(x, y, 1, c, { plano: true }));
  if (est === 'flores') for (let y = y1 + 6, f = 0; y < y2; y += 12, f++) for (let x = x1 + (f % 2 ? 9 : 3); x < x2; x += 12) {
    [0, 72, 144, 216, 288].forEach((g) => it.push(O(x + 2.2 * Math.cos((g * Math.PI) / 180), y + 2.2 * Math.sin((g * Math.PI) / 180), 1.6, c, { plano: true })));
    it.push(O(x, y, 1, claro ? '#E8C25A' : '#F3E2A0', { plano: true }));
  }
  if (est === 'camuflaje') {
    const tonos = [sombra(hex, 0.3), luzColor(hex, 0.22), sombra(hex, 0.55)];
    for (let i = 0; i < 26; i++) { const x = x1 + rnd() * (x2 - x1), y = y1 + rnd() * (y2 - y1); it.push(['ellipse', { cx: x, cy: y, rx: 3 + rnd() * 5, ry: 2 + rnd() * 3.5, fill: tonos[i % 3], opacity: 0.85, plano: true }]); }
  }
  if (tela === 'mezclilla') for (let x = x1 - (y2 - y1); x < x2; x += 2.6) it.push(L(`M${x} ${y2} L${x + (y2 - y1)} ${y1}`, c2, 0.4, { opacity: 0.35 }));
  if (tela === 'punto') for (let x = x1 + 1; x < x2; x += 2.4) it.push(L(`M${x} ${y1} L${x} ${y2}`, c2, 0.5, { opacity: 0.35 }));
  if (tela === 'lana') for (let i = 0; i < 90; i++) it.push(O(x1 + rnd() * (x2 - x1), y1 + rnd() * (y2 - y1), 0.45, rnd() > 0.5 ? c2 : luzColor(hex, 0.3), { opacity: 0.55, plano: true }));
  if (tela === 'gamuza') for (let i = 0; i < 70; i++) it.push(O(x1 + rnd() * (x2 - x1), y1 + rnd() * (y2 - y1), 0.6, luzColor(hex, 0.18), { opacity: 0.4, plano: true }));
  if (tela === 'lino') for (let i = 0; i < 28; i++) { const x = x1 + rnd() * (x2 - x1), y = y1 + rnd() * (y2 - y1); it.push(L(`M${x} ${y} L${x + 3 + rnd() * 6} ${y + 0.3}`, c2, 0.5, { opacity: 0.45 })); }
  if (tela === 'cuero') it.push(L(`M${x1 + 4} ${y1 + 6} Q${x1 + 7} ${(y1 + y2) / 2} ${x1 + 5} ${y2 - 4}`, '#FFFFFF', 1.6, { opacity: 0.22 }), L(`M${x2 - 6} ${y1 + 8} Q${x2 - 9} ${(y1 + y2) / 2} ${x2 - 7} ${y2 - 6}`, '#FFFFFF', 1.2, { opacity: 0.16 }));
  if (tela === 'satin') it.push(['path', { d: `M${x1} ${y1 + 10} L${x1 + 14} ${y1} L${x1 + 24} ${y1} L${x1} ${y1 + 26} Z`, fill: '#FFFFFF', opacity: 0.18, plano: true }]);
  if (!it.length) return [];
  return [['clip', { id: 'cl' + (CLIPN++ % 100000), d, items: it }]];
}
function normal(p) {
  if (p && ALIAS[p.tipo]) { const d = ALIAS[p.tipo]; const r = normal({ ...p, tipo: d.b }); return { ...r, ...(d.m || {}), ...p, tipo: r.tipo, original: p.tipo, ancho: (r.ancho || 0) + ((d.m && d.m.ancho) || 0) }; }
  if (!p || !BASE_MUNECO[p.tipo]) return p;
  const [tipo, flags] = BASE_MUNECO[p.tipo];
  return { ...flags, ...p, tipo, original: p.tipo };
}
function normalizar(ropa) {
  const r = { ...ropa, arriba: normal(ropa.arriba), abajo: normal(ropa.abajo), zapatos: normal(ropa.zapatos), encima: normal(ropa.encima), debajo: normal(ropa.debajo) };
  if (r.arriba?.oversize && !r.ajuste) r.ajuste = 'grande';
  if (r.arriba?.fit === 'oversize' && !r.ajuste) r.ajuste = 'grande';
  if (r.arriba?.fit === 'ajustado' && !r.ajuste) r.ajuste = 'apretado';
  if (r.abajo?.largoP && !r.largo) r.largo = r.abajo.largoP === 'tobillo' ? 'corto' : r.abajo.largoP === 'apilado' ? 'largo' : undefined;
  if (r.abajo?.fit) r.abajo = { ...r.abajo, ancho: (r.abajo.ancho || 0) + (r.abajo.fit === 'ancho' ? 4 : r.abajo.fit === 'ajustado' ? -2.5 : 0) };
  if (r.arriba?.mangaLarga) r.mangaLargaPolo = true;
  if (r.arriba?.fuera && r.dentro == null) r.dentro = false;
  return r;
}

function munecoBase(ropa0) {
  const ropa = normalizar(ropa0);
  const piel = ropa.piel || PERFIL.piel || PIEL;
  const a = ropa.arriba || { tipo: 'camiseta', hex: '#EFE6D2' };
  const ab = ropa.abajo || { tipo: 'chino', hex: '#1B2A4A' };
  const z = ropa.zapatos || { tipo: 'tenis', hex: '#EFE6D2' };
  const vestido = (a.tipo || '').startsWith('vestido');
  const falda = (ab.tipo || '').startsWith('falda');
  const dentro = vestido ? false : ropa.dentro ?? ['polo', 'oxford', 'camisa', 'lino'].includes(a.tipo);
  const cintura = 136;
  const hem = dentro ? cintura : 150;
  const fin = ab.tipo === 'shorts' ? (ropa.largo === 'largo' || ab.bermuda ? 206 : 182) : ropa.largo === 'largo' ? 241 : ropa.largo === 'corto' ? 222 : 233;
  const out = [];

  // piernas y brazos (piel)
  // piernas con forma: muslo, rodilla, pantorrilla y tobillo
  out.push(['path', { d: 'M40.5 146 L57.5 146 Q57.5 175 56 196 Q57.5 210 55.5 222 L55 236 L44.5 236 Q43 222 42.5 212 Q40 198 41.5 190 Q39.5 168 40.5 146 Z', fill: piel }]);
  out.push(['path', { d: 'M62.5 146 L79.5 146 Q80.5 168 78.5 190 Q80 198 77.5 212 Q77 222 75.5 236 L65 236 L64.5 222 Q62.5 210 64 196 Q62.5 175 62.5 146 Z', fill: piel }]);
  out.push(L('M45 191 Q49 193 53 191 M67 191 Q71 193 75 191', sombra(piel, 0.18), 0.8));
  // brazos: hombro, codo y muñeca
  out.push(['path', { d: 'M25.5 62 Q23.6 74 24.4 98 Q24 120 25.6 139 L34.5 139 Q36 120 35.5 100 Q36.4 76 35.5 62 Z', fill: piel }]);
  out.push(['path', { d: 'M94.5 62 Q96.4 74 95.6 98 Q96 120 94.4 139 L85.5 139 Q84 120 84.5 100 Q83.6 76 84.5 62 Z', fill: piel }]);
  // manos con pulgar y dedos
  out.push(['path', { d: 'M24.5 138 Q22.5 146 24.5 153 Q27.5 158.5 31.5 156.5 Q34.5 154 35 147 L35 138 Z', fill: piel }], L('M34.6 142 Q37.6 145 35.8 150.5', sombra(piel, 0.25), 1.3), L('M27 154.5 L27.5 150 M30 156 L30.3 151', sombra(piel, 0.2), 0.7));
  out.push(['path', { d: 'M95.5 138 Q97.5 146 95.5 153 Q92.5 158.5 88.5 156.5 Q85.5 154 85 147 L85 138 Z', fill: piel }], L('M85.4 142 Q82.4 145 84.2 150.5', sombra(piel, 0.25), 1.3), L('M93 154.5 L92.5 150 M90 156 L89.7 151', sombra(piel, 0.2), 0.7));

  // 🧦 medias (se ven con shorts; con pantalón largo las tapa)
  const md = ropa.medias;
  if (md && ['corta', 'media', 'larga'].includes(md.largo) && z.tipo !== 'sandalias') {
    const alto = md.largo === 'corta' ? 7 : md.largo === 'media' ? 18 : 26;
    const top = 233 - alto;
    out.push(R(43, top, 13, alto + 1, md.hex, { rx: 3, stroke: borde(md.hex), strokeWidth: 0.8 }), R(64.5, top, 13, alto + 1, md.hex, { rx: 3, stroke: borde(md.hex), strokeWidth: 0.8 }));
    if (md.largo !== 'corta') out.push(L(`M42 ${top + 3} L56 ${top + 3} M64 ${top + 3} L78 ${top + 3}`, sombra(md.hex, 0.25), 1.2));
  }

  // zapatos
  const zs = borde(z.hex);
  const tacon = ['tacones', 'sandalias-tacon'].includes(z.tipo);
  if (tacon) {
    if (z.tipo === 'sandalias-tacon') {
      out.push(['path', { d: 'M41 232 L57 232 L58 240 L34 241 Q33 235 41 232 Z', fill: piel }], ['path', { d: 'M63 232 L79 232 Q87 235 86 241 L62 240 Z', fill: piel }]);
      out.push(R(36, 236, 21, 3, z.hex, { rx: 1.5 }), R(63, 236, 21, 3, z.hex, { rx: 1.5 }), R(42, 230, 14, 2.5, z.hex, { rx: 1 }), R(64, 230, 14, 2.5, z.hex, { rx: 1 }));
    } else {
      out.push(['path', { d: 'M42 233 L57 232 L58 241 L33 241 Q32 237 42 233 Z', fill: z.hex, stroke: zs, strokeWidth: 1.3 }]);
      out.push(['path', { d: 'M63 232 L78 233 Q88 237 87 241 L62 241 Z', fill: z.hex, stroke: zs, strokeWidth: 1.3 }]);
    }
    out.push(R(33, 240, 26, 2.5, sombra(z.hex, 0.3), { rx: 1 }), R(61, 240, 26, 2.5, sombra(z.hex, 0.3), { rx: 1 }), R(54, 240, 3.5, 7, sombra(z.hex, 0.25)), R(63, 240, 3.5, 7, sombra(z.hex, 0.25)));
  } else if (z.tipo === 'botas' && z.altas) {
    out.push(['path', { d: 'M40 192 L57 192 L58 240 L33 240 Q31 232 40 226 Z', fill: z.hex, stroke: zs, strokeWidth: 1.4 }]);
    out.push(['path', { d: 'M63 192 L80 192 L80 226 Q89 232 87 240 L62 240 Z', fill: z.hex, stroke: zs, strokeWidth: 1.4 }]);
  } else if (z.tipo === 'sandalias') {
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
  if ((z.tela === 'cuero' || (!z.tela && ['mocasines', 'derby', 'botas'].includes(z.tipo))) && z.tela !== 'gamuza') out.push(L('M33.5 237.5 Q37 235.2 41.5 235 M86.5 237.5 Q83 235.2 78.5 235', '#FFFFFF', 1.1, { opacity: 0.38 }));
  if (z.tipo === 'tenis' && !z.alto) out.push(L('M45 234.5 L53 233.6 M44 237 L53.5 236 M75 234.5 L67 233.6 M76 237 L66.5 236', z.hex2 || sombra(z.hex, 0.3), 0.9));
  if (z.tipo === 'mocasines' && !z.plano) out.push(L('M40 236.5 Q47 233.5 55 235.5 M65 235.5 Q73 233.5 80 236.5', sombra(z.hex, 0.35), 1));
  if (z.tipo === 'botas') out.push(L('M44 226 L54 226 M66 226 L76 226', sombra(z.hex, 0.3), 1), L('M33 238 Q36 236 40 236 M87 238 Q84 236 80 236', luzColor(z.hex, 0.25), 0.8));
  if (z.tipo === 'tenis') { const su = z.suela || SUELA; out.push(R(29, 241, 30, 5, su, { rx: 2, stroke: borde(su), strokeWidth: 1 }), R(61, 241, 30, 5, su, { rx: 2, stroke: borde(su), strokeWidth: 1 })); }
  else if (z.tipo !== 'sandalias' && !tacon) { const sc = z.yute ? '#C9A06A' : z.suelaBlanca ? '#F4EFE6' : sombra(z.hex, 0.4); out.push(R(29, 241, 30, 4, sc, { rx: 2 }), R(61, 241, 30, 4, sc, { rx: 2 })); }

  if (!vestido && !falda) {
  // pantalón
  const ps = borde(ab.hex);
  const aw = ab.ancho || 0;
  out.push(['path', { d: `M39 ${cintura} L81 ${cintura} Q83.5 ${cintura + 26} ${82 + aw} ${fin} L62 ${fin} L60.5 160 Q60 157 59.5 160 L58 ${fin} L${38 - aw} ${fin} Q36.5 ${cintura + 26} 39 ${cintura} Z`, fill: ab.hex, stroke: ps, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
  out.push(...patron(`M39 ${cintura} L81 ${cintura} Q83.5 ${cintura + 26} ${82 + aw} ${fin} L62 ${fin} L60.5 160 Q60 157 59.5 160 L58 ${fin} L${38 - aw} ${fin} Q36.5 ${cintura + 26} 39 ${cintura} Z`, ab.hex, ab.est, ab.tela || (ab.tipo === 'jeans' ? 'mezclilla' : undefined), [30, cintura, 90, fin]));
  if (ab.desgastado || ab.rotos) out.push(['ellipse', { cx: 48, cy: cintura + 26, rx: 5, ry: 13, fill: luzColor(ab.hex, 0.35), opacity: 0.55, plano: true }], ['ellipse', { cx: 72, cy: cintura + 26, rx: 5, ry: 13, fill: luzColor(ab.hex, 0.35), opacity: 0.55, plano: true }]);
  if (ab.rotos) { const bl = '#F4F1EA'; out.push(L(`M44 ${cintura + 18} L51 ${cintura + 17} L47 ${cintura + 19.5} L53 ${cintura + 18.5} M45 ${cintura + 28} L52 ${cintura + 27} M68 ${cintura + 22} L75 ${cintura + 21} L71 ${cintura + 23.5} L77 ${cintura + 22.5}${fin > 200 ? ' M45 189 L53 188 L49 191 L55 190 M67 193 L75 192 L71 195 L77 194' : ''}`, bl, 1.3)); }
  if (ab.parches && fin > 200) out.push(R(66, cintura + 34, 9, 11, sombra(ab.hex, 0.25), { rx: 2, stroke: sombra(ab.hex, 0.45), strokeWidth: 0.7, strokeDasharray: '1.2 1' }));
  if (ropa.ruedo && fin > 200) out.push(R(39 - aw, fin - 7, 20 + aw, 7, luzColor(ab.hex, 0.12), { stroke: ps, strokeWidth: 1, rx: 1 }), R(61, fin - 7, 21 + aw, 7, luzColor(ab.hex, 0.12), { stroke: ps, strokeWidth: 1, rx: 1 }));
  // bragueta, bolsillos y arrugas en la rodilla y el ruedo (de espalda: bolsillos de atrás)
  if (ESPALDA) out.push(R(44, cintura + 6, 11, 12, 'none', { stroke: ps, strokeWidth: 0.9, rx: 1.5 }), R(65, cintura + 6, 11, 12, 'none', { stroke: ps, strokeWidth: 0.9, rx: 1.5 }));
  else out.push(L(`M60 ${cintura + 2} L60 ${cintura + 16}`, ps, 0.9), L(`M42.5 ${cintura + 2} Q46.5 ${cintura + 8} 41.2 ${cintura + 15} M77.5 ${cintura + 2} Q73.5 ${cintura + 8} 78.8 ${cintura + 15}`, ps, 0.9));
  if (fin > 200) out.push(L(`M43 191 Q48 194 54 191.5 M66 191.5 Q72 194 77 191`, sombra(ab.hex, 0.28), 0.9), L(`M44 ${fin - 6} Q49 ${fin - 9.5} 55 ${fin - 6} M65 ${fin - 6} Q71 ${fin - 9.5} 76 ${fin - 6}`, sombra(ab.hex, 0.22), 0.8));
  if (ab.cordon) out.push(L(`M57 ${cintura + 2} L55 ${cintura + 14} M63 ${cintura + 2} L65 ${cintura + 14}`, '#EFE6D2', 1.3));
  if (ab.pliegues) out.push(L(`M46 ${cintura + 2} L47 ${cintura + 18} M74 ${cintura + 2} L73 ${cintura + 18}`, ps, 1));
  if (ab.raya) out.push(L(`M48 ${cintura + 6} L47 ${fin} M72 ${cintura + 6} L73 ${fin}`, luzColor(ab.hex, 0.25), 1));
  if (ab.pana) { for (let x = 42; x <= 78; x += 4) if (x < 57 || x > 63) out.push(L(`M${x} ${cintura + 4} L${x + (x < 60 ? -0.5 : 0.5)} ${fin - 2}`, sombra(ab.hex, 0.15), 0.6)); }
  if (ab.franja) out.push(L(`M39 ${cintura + 4} L${38 - aw} ${fin - 2} M81 ${cintura + 4} L${82 + aw} ${fin - 2}`, '#F4EFE6', 2));
  if (ab.costura) out.push(L(`M40 ${fin - 3} L57 ${fin - 3} M63 ${fin - 3} L80 ${fin - 3}`, '#C9A86B', 1, { strokeDasharray: '2 2' }));
  if (ab.bolsillos) out.push(R(33, 168, 9, 13, ab.hex, { stroke: ps, strokeWidth: 1.2, rx: 2 }), R(78, 168, 9, 13, ab.hex, { stroke: ps, strokeWidth: 1.2, rx: 2 }));
  if (ropa.largo === 'largo') out.push(L(`M38 ${fin - 8} Q48 ${fin - 3} 58 ${fin - 8} M62 ${fin - 8} Q72 ${fin - 3} 82 ${fin - 8} M38 ${fin - 15} Q48 ${fin - 11} 58 ${fin - 15} M62 ${fin - 15} Q72 ${fin - 11} 82 ${fin - 15}`, ps, 1.2));
  if (ab.tipo === 'jeans') out.push(L(`M40 ${fin - 3} L57 ${fin - 3} M63 ${fin - 3} L80 ${fin - 3}`, '#C9A86B', 1, { strokeDasharray: '2 2' }));
  if (ab.tipo === 'joggers') out.push(R(39, fin - 7, 19, 7, sombra(ab.hex, 0.2), { rx: 2 }), R(62, fin - 7, 20, 7, sombra(ab.hex, 0.2), { rx: 2 }), L(`M39 ${cintura + 10} L38 ${fin - 10} M81 ${cintura + 10} L82 ${fin - 10}`, sombra(ab.hex, 0.3), 2));
  if (ab.tipo === 'cargo') out.push(R(33, 172, 9, 14, ab.hex, { stroke: ps, strokeWidth: 1.2, rx: 2 }), R(78, 172, 9, 14, ab.hex, { stroke: ps, strokeWidth: 1.2, rx: 2 }));
  out.push(L(`M49 ${cintura + 18} L48 ${fin - 2} M71 ${cintura + 18} L72 ${fin - 2}`, ps, 0.7));

  }
  // falda
  if (falda) {
    const ff = ab.tipo === 'falda-mini' ? 170 : ab.tipo === 'falda-midi' ? 204 : 236;
    const ext = (ff - 170) * 0.18;
    const fs = borde(ab.hex);
    out.push(['path', { d: `M39 ${cintura} L81 ${cintura} L${86 + ext} ${ff} Q60 ${ff + 3} ${34 - ext} ${ff} Z`, fill: ab.hex, stroke: fs, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
    out.push(L(`M48 ${cintura + 6} L${44 - ext / 2} ${ff - 2} M60 ${cintura + 6} L60 ${ff} M72 ${cintura + 6} L${76 + ext / 2} ${ff - 2}`, sombra(ab.hex, 0.15), 0.9));
  }
  // cuello y cabeza
  // cuello con sombra de la mandíbula
  out.push(['path', { d: 'M53.5 38 L66.5 38 L67.5 50 Q60 54 52.5 50 Z', fill: piel }], ['path', { d: 'M53.5 41 Q60 47 66.5 41 L66.8 44.5 Q60 49 53.2 44.5 Z', fill: sombra(piel, 0.2), plano: true }]);
  const robusto = PERFIL.cuerpo === 'robusto';
  const ex = robusto ? 1.6 : 0;
  // orejas y cara con mandíbula
  out.push(['ellipse', { cx: 43.6 - ex, cy: 29.5, rx: 2.7, ry: 4.3, fill: piel }], ['ellipse', { cx: 76.4 + ex, cy: 29.5, rx: 2.7, ry: 4.3, fill: piel }]);
  out.push(L(`M${43.4 - ex} 27.5 Q${42.4 - ex} 29.5 ${43.6 - ex} 31.6 M${76.6 + ex} 27.5 Q${77.6 + ex} 29.5 ${76.4 + ex} 31.6`, sombra(piel, 0.3), 0.8));
  out.push(['path', { d: `M${44 - ex} 27 Q${44 - ex} 10 60 10 Q${76 + ex} 10 ${76 + ex} 27 Q${76 + ex} 37 ${69 + ex / 2} 42 Q64.5 45.6 60 45.6 Q55.5 45.6 ${51 - ex / 2} 42 Q${44 - ex} 37 ${44 - ex} 27 Z`, fill: piel }]);
  const PC = PERFIL.colorPelo || PELO;
  const pelo = PERFIL.pelo;
  const mujer = PERFIL.genero === 'mujer';
  if (mujer) {
    const pc = PC;
    if (pelo === 'recogido') {
      out.push(['path', { d: 'M44 28 Q43 10 60 10 Q77 10 76 28 Q72 16 60 17 Q48 16 44 28 Z', fill: pc, plano: true }], O(60, 7, 7, pc, { plano: true }));
    } else if (pelo === 'bob') {
      out.push(['path', { d: 'M41 44 Q38 8 60 8 Q82 8 79 44 L73 44 Q74 22 60 19 Q50 20 46 30 L47 44 Z', fill: pc, plano: true }]);
    } else {
      // largo (liso, ondulado o rizado) detrás de la cabeza
      out.unshift(['path', { d: 'M40 30 Q38 8 60 8 Q82 8 80 30 L84 76 Q72 82 60 80 Q48 82 36 76 Z', fill: pc, plano: true }]);
      out.push(['path', { d: 'M43 34 Q42 9 60 9 Q78 9 77 34 Q74 18 62 17 Q54 22 46 22 Q44 27 43 34 Z', fill: pc, plano: true }]);
      if (pelo === 'rizado' || pelo === 'ondulado') [40, 80].forEach((x) => [40, 52, 64].forEach((y) => out.push(O(x + (x < 60 ? -1 : 1), y, pelo === 'rizado' ? 4.2 : 3, pc, { plano: true }))));
    }
  } else if (pelo === 'calvo') out.push(['ellipse', { cx: 55, cy: 15, rx: 5, ry: 2.2, fill: '#FFFFFF', opacity: 0.18, plano: true }]);
  else if (pelo === 'rapado') out.push(['path', { d: 'M44.5 25 Q45 11 60 11 Q75 11 75.5 25 Q72 17 60 17 Q48 17 44.5 25 Z', fill: PC, opacity: 0.55, plano: true }]);
  else if (pelo === 'afro') { out.push(['path', { d: 'M40 30 Q34 2 60 1 Q86 2 80 30 Q77 17 60 17 Q43 17 40 30 Z', fill: PC, plano: true }]); [[44, 8], [52, 3.5], [60, 2], [68, 3.5], [76, 8], [40, 18], [80, 18]].forEach(([x, y]) => out.push(O(x, y, 5, PC, { plano: true }))); }
  else if (pelo === 'twists') { out.push(['path', { d: 'M44 27 Q44 9 60 9 Q76 9 76 27 Q72 17 60 18 Q48 17 44 27 Z', fill: PC, plano: true }]); [46, 50, 54, 58, 62, 66, 70, 74].forEach((x, i) => out.push(L(`M${x} ${10 + (i % 2)} Q${x + (x < 60 ? -2 : 2)} ${16} ${x + (x < 60 ? -3 : 3)} ${x < 50 || x > 70 ? 30 : 15}`, PC, 3.2))); }
  else if (pelo === 'atras') out.push(['path', { d: 'M44 26 Q43 8 60 8 Q77 8 76 26 Q73 15 60 14.5 Q47 15 44 26 Z', fill: PC, plano: true }], L('M50 10.5 Q60 9 70 10.5 M48 13 Q60 11.5 72 13', luzColor(PC, 0.25), 0.6));
  else if (pelo === 'largo') out.push(['path', { d: 'M42 40 Q40 8 60 8 Q80 8 78 40 L74 40 Q74 20 60 19 Q46 20 46 40 Z', fill: PC, plano: true }]);
  else {
    out.push(['path', { d: 'M44 27 Q44 9 60 9 Q76 9 76 27 Q72 17 60 18 Q48 17 44 27 Z', fill: PC, plano: true }]);
    if (pelo === 'rizado') [46, 51, 56, 61, 66, 71, 74].forEach((x, i) => out.push(O(x, i % 2 ? 11.5 : 13, 3.3, PC, { plano: true })));
    if (pelo === 'fade') out.push(['path', { d: 'M44 27 Q44 22 46 19 L46 27 Z M76 27 Q76 22 74 19 L74 27 Z', fill: PC, opacity: 0.4, plano: true }]);
  }
  if (ESPALDA) {
    // de espalda: el pelo cubre la nuca (si hay pelo)
    if (!['calvo'].includes(pelo)) out.push(['path', { d: 'M44 27 Q44 9 60 9 Q76 9 76 27 Q76 37 70 41 Q60 44 50 41 Q44 37 44 27 Z', fill: mujer ? PC : PC, opacity: pelo === 'rapado' ? 0.55 : 1, plano: true }]);
    if (mujer && !['bob', 'recogido'].includes(pelo)) out.push(['path', { d: 'M40 30 Q38 8 60 8 Q82 8 80 30 L84 76 Q72 82 60 80 Q48 82 36 76 Z', fill: PC, plano: true }]);
  } else {
  // ojos (blanco, iris y brillo), cejas, nariz y boca
  out.push(['ellipse', { cx: 54, cy: 29, rx: 2.5, ry: 1.55, fill: '#FAF6F0', plano: true }], ['ellipse', { cx: 66, cy: 29, rx: 2.5, ry: 1.55, fill: '#FAF6F0', plano: true }]);
  out.push(O(54.3, 29, 1.2, '#3A2618', { plano: true }), O(66.3, 29, 1.2, '#3A2618', { plano: true }), O(54.75, 28.55, 0.38, '#FFFFFF', { plano: true }), O(66.75, 28.55, 0.38, '#FFFFFF', { plano: true }));
  out.push(L('M51.5 27.9 Q54 26.9 56.5 27.9 M63.5 27.9 Q66 26.9 68.5 27.9', sombra(piel, 0.3), 0.6));
  out.push(L(mujer ? 'M51 25.4 Q54 24 57 25.2 M63 25.2 Q66 24 69 25.4' : 'M50.6 25.6 Q54 23.8 57.5 25 M62.5 25 Q66 23.8 69.4 25.6', mujer ? PERFIL.colorPelo || PC : PC, mujer ? 0.9 : 1.5));
  out.push(L('M60 29.5 Q58.4 33.4 59 34.3 Q60.3 35 61.7 34.1', sombra(piel, 0.32), 1));
  out.push(L('M56.4 37.8 Q60 39.9 63.6 37.8', mujer ? '#A0453F' : sombra(piel, 0.45), mujer ? 1.9 : 1.3), L('M57.8 40.2 Q60 41 62.2 40.2', sombra(piel, 0.15), 0.6));
  if (mujer) out.push(L('M51.5 27 L52.5 25.8 M68.5 27 L67.5 25.8', '#2B1E16', 0.9));
  const barba = mujer ? 'ninguna' : PERFIL.barba;
  if (barba === 'candado') {
    out.push(['path', { d: 'M54 34.3 Q60 32.6 66 34.3 L65.5 35.4 Q60 34 54.5 35.4 Z', fill: PC, opacity: 0.85, plano: true }]);
    out.push(['path', { d: 'M53.5 36.5 Q54 42.5 60 43.6 Q66 42.5 66.5 36.5 Q64.5 40.5 60 40.8 Q55.5 40.5 53.5 36.5 Z', fill: PC, opacity: 0.85, plano: true }]);
  } else if (barba === 'bigote') {
    out.push(['path', { d: 'M54 34.3 Q60 32.4 66 34.3 L65.6 36 Q60 34.6 54.4 36 Z', fill: PC, opacity: 0.9, plano: true }]);
  } else if (barba === 'chivo') {
    out.push(['path', { d: 'M56 39.5 Q56 44.5 60 45 Q64 44.5 64 39.5 Q62 41.2 60 41.2 Q58 41.2 56 39.5 Z', fill: PC, opacity: 0.88, plano: true }]);
  } else if (barba === 'larga') {
    out.push(['path', { d: 'M44.5 29 Q45 46 60 52 Q75 46 75.5 29 Q73 38 66 39.5 Q60 41 54 39.5 Q47 38 44.5 29 Z', fill: PC, opacity: 0.92, plano: true }], ['path', { d: 'M54 34.3 Q60 32.6 66 34.3 L65.5 35.4 Q60 34 54.5 35.4 Z', fill: PC, opacity: 0.9, plano: true }]);
  } else if (barba === 'completa' || barba === 'sombra') {
    out.push(['path', { d: 'M44.5 29 Q45 43 60 44.8 Q75 43 75.5 29 Q73 38 66 39.5 Q60 41 54 39.5 Q47 38 44.5 29 Z', fill: PC, opacity: barba === 'sombra' ? 0.3 : 0.88, plano: true }]);
    out.push(['path', { d: 'M54 34.3 Q60 32.6 66 34.3 L65.5 35.4 Q60 34 54.5 35.4 Z', fill: PC, opacity: barba === 'sombra' ? 0.35 : 0.88, plano: true }]);
  }
  if (PERFIL.lentes === 'redondos' || PERFIL.lentes === 'cuadrados') {
    const mar = PERFIL.colorLentes || '#2B1E16';
    if (PERFIL.lentes === 'redondos') out.push(['circle', { cx: 54, cy: 29.2, r: 3.6, fill: 'none', stroke: mar, strokeWidth: 0.9, plano: true }], ['circle', { cx: 66, cy: 29.2, r: 3.6, fill: 'none', stroke: mar, strokeWidth: 0.9, plano: true }]);
    else out.push(R(49.8, 26.4, 8.4, 5.8, 'none', { stroke: mar, strokeWidth: 0.9, rx: 1.2, plano: true }), R(61.8, 26.4, 8.4, 5.8, 'none', { stroke: mar, strokeWidth: 0.9, rx: 1.2, plano: true }));
    out.push(L('M57.6 28.8 Q60 27.8 62.4 28.8 M45 28.4 L50.4 28 M75 28.4 L69.6 28', mar, 0.8));
  }
  }

  if (ropa.sombrero) {
    out.push(['ellipse', { cx: 60, cy: 17, rx: 26, ry: 4.5, fill: ropa.sombrero, stroke: borde(ropa.sombrero), strokeWidth: 1 }]);
    out.push(['path', { d: 'M46 17 Q46 3 60 3 Q74 3 74 17 Z', fill: ropa.sombrero, stroke: borde(ropa.sombrero), strokeWidth: 1 }], R(46, 13, 28, 3.5, '#2B1E16', { plano: true }));
  }
  if (ropa.beanie) out.push(['path', { d: 'M43 24 Q43 4 60 4 Q77 4 77 24 Z', fill: ropa.beanie, stroke: borde(ropa.beanie), strokeWidth: 1 }], R(43, 19, 34, 6, sombra(ropa.beanie, 0.1), { rx: 2 }));
  if (ropa.gorra) {
    out.push(['path', { d: 'M43 22 Q43 6 60 6 Q77 6 77 22 Z', fill: ropa.gorra, stroke: borde(ropa.gorra), strokeWidth: 1.2 }]);
    out.push(['path', { d: 'M60 20 L84 20 Q86 24 82 25 L60 24 Z', fill: sombra(ropa.gorra, 0.15) }]);
  }

  // vestido
  if (vestido) {
    const vf = a.tipo === 'vestido-corto' ? 172 : a.tipo === 'vestido-midi' ? 206 : 236;
    const ext = (vf - 172) * 0.2;
    const vs = borde(a.hex);
    out.push(['path', { d: `M42 52 Q60 47 78 52 L88 60 L86 76 L80 74 L79 104 Q78 118 82 124 L${90 + ext} ${vf} Q60 ${vf + 4} ${30 - ext} ${vf} L38 124 Q42 118 41 104 L40 74 L34 76 L32 60 Z`, fill: a.hex, stroke: vs, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
    out.push(['path', { d: 'M52 50 Q60 60 68 50 Z', fill: piel }], L('M52 50 Q60 60 68 50', vs, 1.6), L('M40 118 Q60 124 80 118', vs, 1.4));
    out.push(L(`M50 126 L${46 - ext / 2} ${vf - 2} M70 126 L${74 + ext / 2} ${vf - 2}`, sombra(a.hex, 0.15), 0.9));
  }
  let TOR = null;
  if (!vestido) {
  // camisa / camiseta
  const largaA = (MANGA_LARGA.includes(a.tipo) || a.mangaLarga) && !a.corta;
  const manga = a.sinMangas ? 60 : largaA && ropa.arremangada ? 108 : largaA ? (ropa.mangaLarga ? 156 : 140) : a.tipo === 'lino' && !a.corta ? 112 : ropa.ajuste === 'grande' ? 100 : 84;
  const as = borde(a.hex);
  const dx = (ropa.ajuste === 'grande' ? 8 : ropa.ajuste === 'apretado' ? -3 : 0) + (PERFIL.cuerpo === 'robusto' ? 4 : PERFIL.cuerpo === 'delgado' ? -2 : PERFIL.cuerpo === 'atletico' ? 3 : 0);
  const h2 = a.crop ? 120 : ropa.ajuste === 'grande' && !dentro ? hem + 16 : hem;
  TOR = { dx, manga, h2, as };
  // 👕 lo que va debajo (camiseta, franela o térmica): se asoma por el cuello, el ruedo y las mangas
  const deb = ropa.debajo;
  if (deb && deb.hex) {
    const mD = ['termica', 'manga-larga', 'waffle'].includes(deb.original || deb.tipo) || deb.sinBanda ? Math.max(manga, 142) : Math.min(84, manga > 60 ? manga : 84);
    out.push(...torso(deb.hex, borde(deb.hex), dx, mD, (a.crop ? 120 : h2) + 4, false));
  }
  out.push(...torso(a.hex, as, dx, manga, h2, !!a.sinMangas));
  { const td = torsoD(dx, manga, h2, !!a.sinMangas); out.push(...patron([td.body, ...td.mangas].join(' '), a.hex, a.est, a.tela, [20 - dx, 46, 100 + dx, Math.max(h2, manga) + 2])); }
  if (a.grafica && !ESPALDA) out.push(R(51, 70, 18, 15, luz(a.hex) > 55 ? sombra(a.hex, 0.35) : luzColor(a.hex, 0.4), { rx: 2, plano: true }), L('M54 76 L66 76 M55.5 80 L64.5 80', luz(a.hex) > 55 ? luzColor(a.hex, 0.3) : sombra(a.hex, 0.3), 1.2));
  if (manga > 110 && !a.sinMangas) out.push(L(`M${86 + dx} 100 Q${90.5 + dx} 103 ${95.5 + dx} 99 M${34 - dx} 100 Q${29.5 - dx} 103 ${24.5 - dx} 99`, sombra(a.hex, 0.22), 0.9));
  if (ropa.arremangada && largaA) out.push(R(84 + dx, manga - 7, 12.6, 7, sombra(a.hex, 0.07), { rx: 2, stroke: as, strokeWidth: 1 }), R(23.4 - dx, manga - 7, 12.6, 7, sombra(a.hex, 0.07), { rx: 2, stroke: as, strokeWidth: 1 }), L(`M${84.5 + dx} ${manga - 3.5} L${96.5 + dx} ${manga - 3.5} M${23.6 - dx} ${manga - 3.5} L${35.6 - dx} ${manga - 3.5}`, sombra(a.hex, 0.2), 0.7));
  if (!a.sinMangas) out.push(L(`M${79 + dx} 64 Q${75.5 + dx} 69 ${77 + dx} 76 M${41 - dx} 64 Q${44.5 - dx} 69 ${43 - dx} 76`, sombra(a.hex, 0.2), 0.8));
  if (ropa.ajuste === 'apretado') out.push(L('M44 70 L50 76 M76 70 L70 76 M46 100 L54 104 M74 100 L66 104', as, 1.2));
  if (ropa.ajuste === 'grande') out.push(L(`M44 ${h2 - 30} Q50 ${h2 - 20} 46 ${h2 - 8} M76 ${h2 - 30} Q70 ${h2 - 20} 74 ${h2 - 8}`, as, 1));
  if (a.tipo === 'lino') out.push(L(`M23 ${manga - 6} L37 ${manga - 6} M83 ${manga - 6} L97 ${manga - 6}`, as, 1.5));
  if ((a.tipo === 'sueter' && !a.sinBanda) || a.tipo === 'quarterzip' || a.tipo === 'hoodie') out.push(R(38, h2 - 6, 44, 6, sombra(a.hex, 0.12), { stroke: as, strokeWidth: 1 }));
  const c2 = a.hex2 || (luz(a.hex) > 60 ? sombra(a.hex, 0.35) : luzColor(a.hex, 0.55));
  if (a.rayas) [68, 84, 100, 116].forEach((y) => { if (y < h2 - 4) out.push(R(38 - dx, y, 44 + dx * 2, 7, c2, { plano: true, opacity: 0.9 })); });
  if (a.cuadros) { [44, 52, 68, 76].forEach((x) => out.push(L(`M${x} 56 L${x} ${h2}`, c2, 1.2, { opacity: 0.7 }))); [72, 90, 108, 126].forEach((y) => { if (y < h2) out.push(L(`M${38 - dx} ${y} L${82 + dx} ${y}`, c2, 1.2, { opacity: 0.7 })); }); }
  if (a.puntos) [[46, 70], [70, 74], [52, 92], [66, 98], [46, 114], [72, 120], [58, 128]].forEach(([x, y]) => { if (y < h2) out.push(O(x, y, 2.2, c2, { plano: true })); });
  if (a.pliegues) out.push(L(`M45 62 L45 ${h2 - 2} M49 62 L49 ${h2 - 2} M71 62 L71 ${h2 - 2} M75 62 L75 ${h2 - 2}`, as, 0.9));
  if (a.henley) out.push(L('M60 51 L60 72', as, 1.1), O(60, 58, 1.2, as), O(60, 65, 1.2, as));
  if (a.tipo === 'hoodie') out.push(['path', { d: 'M46 104 L74 104 L77 124 L43 124 Z', fill: sombra(a.hex, 0.06), stroke: as, strokeWidth: 1 }]);
  if (a.mao) {
    out.push(['path', { d: 'M52 50 Q60 55 68 50 Z', fill: piel }], R(52, 46.5, 16, 4.5, a.hex, { stroke: as, strokeWidth: 1.2, rx: 2 }), L(`M60 51 L60 ${hem}`, as, 1.1));
  } else if (['polo', 'oxford', 'camisa', 'lino', 'overshirt'].includes(a.tipo)) {
    out.push(['path', { d: 'M52 50 L60 60 L50 63 L48 52 Z', fill: a.hex, stroke: as, strokeWidth: 1.3 }]);
    out.push(['path', { d: 'M68 50 L60 60 L70 63 L72 52 Z', fill: a.hex, stroke: as, strokeWidth: 1.3 }]);
    out.push(L(`M60 60 L60 ${a.tipo === 'polo' ? 76 : hem}`, as, 1.1));
  } else if (a.tipo === 'hoodie') {
    out.push(['path', { d: 'M46 52 Q46 40 60 40 Q74 40 74 52 Q66 60 60 60 Q54 60 46 52 Z', fill: sombra(a.hex, 0.12), stroke: as, strokeWidth: 1.3 }]);
    out.push(['path', { d: 'M52 51 Q60 58 68 51 Z', fill: deb ? deb.hex : piel }], L('M56 58 L55 74 M64 58 L65 74', '#EFE6D2', 1.4));
    if (a.cierre) out.push(L(`M60 58 L60 ${h2 - 6}`, '#B8BCC2', 1.6));
  } else if (a.cardigan) {
    out.push(['path', { d: 'M50 50 L60 86 L70 50 Z', fill: deb ? deb.hex : '#EFE6D2', stroke: as, strokeWidth: 1.2 }]);
    [92, 104, 116, 128].forEach((y) => { if (y < h2 - 6) out.push(O(61, y, 1.4, as)); });
    out.push(L(`M60 86 L60 ${h2}`, as, 1.1));
  } else if (a.cuelloAlto) {
    if (a.mock) out.push(R(52, 44, 16, 9, a.hex, { stroke: as, strokeWidth: 1.2, rx: 3 }), L('M53 48 L67 48', as, 0.7));
    else out.push(R(51, 40, 18, 13, a.hex, { stroke: as, strokeWidth: 1.2, rx: 3 }), L('M52 44 L68 44 M52 48 L68 48', as, 0.7));
  } else if (a.tipo === 'quarterzip') {
    out.push(R(51, 44, 18, 9, a.hex, { stroke: as, strokeWidth: 1.3 }), L('M60 46 L60 74', ORO, 1.8));
  } else {
    if (a.cuelloV) out.push(['path', { d: 'M51.5 50 L60 63 L68.5 50 Z', fill: deb ? deb.hex : piel }], ...(deb ? [['path', { d: 'M54.5 50.2 Q60 55 65.5 50.2 Z', fill: piel }]] : []), L('M51.5 50 L60 63 L68.5 50', as, 1.8));
    else out.push(['path', { d: 'M52 50 Q60 57 68 50 Z', fill: deb ? deb.hex : piel }], ...(deb ? [['path', { d: 'M54.5 50.3 Q60 54.6 65.5 50.3 Z', fill: piel }]] : []), L('M52 50 Q60 58 68 50', as, 1.8));
    if (a.trenzas) out.push(L(`M50 60 Q48 66 50 72 Q52 78 50 84 Q48 90 50 96 Q52 102 50 108 M70 60 Q72 66 70 72 Q68 78 70 84 Q72 90 70 96 Q68 102 70 108 M60 64 Q58 70 60 76 Q62 82 60 88 Q58 94 60 100 Q62 106 60 112`, sombra(a.hex, 0.25), 1.1));
    if (a.waffle) { for (let y = 60; y < h2 - 4; y += 5) out.push(L(`M${39 - dx} ${y} L${81 + dx} ${y}`, sombra(a.hex, 0.12), 0.5)); for (let x = 42; x < 80; x += 5) out.push(L(`M${x} 56 L${x} ${h2 - 2}`, sombra(a.hex, 0.12), 0.5)); }
    if (a.henleyML) out.push(L('M60 51 L60 70', as, 1.1), O(60, 57, 1.1, as), O(60, 64, 1.1, as));
    if (a.franjaLado) out.push(L(`M${39 - dx} 60 L${38.5 - dx} ${h2 - 1} M${81 + dx} 60 L${81.5 + dx} ${h2 - 1}`, luz(a.hex) > 60 ? sombra(a.hex, 0.4) : '#F4EFE6', 2));
  }

  }
  if (a.crop && !vestido) out.push(R(39, 120, 42, cintura - 120, piel, { plano: true }));
  // de espalda: la camisa por detrás (sin botones ni cuello de adelante)
  if (ESPALDA && TOR) {
    const { dx, manga, h2, as } = TOR;
    const hb = dentro ? Math.min(h2, cintura + 2) : h2;
    out.push(...torso(a.hex, as, dx, manga, hb, !!a.sinMangas));
    { const td = torsoD(dx, manga, hb, !!a.sinMangas); out.push(...patron([td.body, ...td.mangas].join(' '), a.hex, a.est, a.tela, [20 - dx, 46, 100 + dx, Math.max(hb, manga) + 2])); }
    out.push(['path', { d: 'M50 50.5 Q60 46.5 70 50.5 L70 54 Q60 50 50 54 Z', fill: sombra(a.hex, 0.08), stroke: as, strokeWidth: 1 }]);
    if (['polo', 'oxford', 'camisa', 'lino', 'overshirt'].includes(a.tipo) && !a.mao) out.push(L('M42 62 Q60 66 78 62', sombra(a.hex, 0.25), 0.9));
  }
  // 👔 Corbata (sale del cuello de la camisa)
  if (ropa.corbata && !ESPALDA && !vestido) {
    const k = ropa.corbata, ks = borde(k);
    out.push(['path', { d: 'M57.6 54 L62.4 54 L61.4 58.5 L58.6 58.5 Z', fill: k, stroke: ks, strokeWidth: 0.8 }]);
    out.push(['path', { d: 'M58.6 58.5 L61.4 58.5 L64 98 L60 104 L56 98 Z', fill: k, stroke: ks, strokeWidth: 0.9 }]);
    out.push(L('M58.5 66 L63 64 M57.7 76 L63.4 74 M57.2 86 L63.7 84', sombra(k, 0.22), 0.7));
  }
  // cinturón (solo si va por dentro)
  if (dentro && ropa.cinturon) {
    out.push(R(38, cintura - 3, 44, 6, ropa.cinturon, { stroke: borde(ropa.cinturon), strokeWidth: 1 }));
    out.push(R(56, cintura - 4, 8, 8, 'none', { stroke: ORO, strokeWidth: 1.8, rx: 1 }));
  }

  // chaqueta abierta encima
  if (ropa.encima) {
    const e = ropa.encima, es = borde(e.hex);
    const largo = e.largoAbrigo || (e.tipo === 'blazer' ? 156 : e.tipo === 'bomber' || e.tipo === 'track' ? 142 : 152);
    if (e.sinMangas) {
      out.push(['path', { d: `M40 51 L56 58 L54 ${largo} L36 ${largo} L36 66 Z`, fill: e.hex, stroke: es, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
      out.push(['path', { d: `M80 51 L64 58 L66 ${largo} L84 ${largo} L84 66 Z`, fill: e.hex, stroke: es, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
    } else {
      out.push(['path', { d: `M40 51 L56 58 L54 ${largo} L36 ${largo} L36 140 L22 140 L24 60 Z`, fill: e.hex, stroke: es, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
      out.push(['path', { d: `M80 51 L64 58 L66 ${largo} L84 ${largo} L84 140 L98 140 L96 60 Z`, fill: e.hex, stroke: es, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
      if (e.mangasColor) out.push(['path', { d: 'M24 62 L36 66 L36 140 L22 140 Z', fill: e.hex2 || '#F4EFE6', stroke: es, strokeWidth: 1 }], ['path', { d: 'M96 62 L84 66 L84 140 L98 140 Z', fill: e.hex2 || '#F4EFE6', stroke: es, strokeWidth: 1 }]);
    }
    if (e.capucha) out.push(['path', { d: 'M42 52 Q38 42 48 41 L55 56 Z', fill: sombra(e.hex, 0.1), stroke: es, strokeWidth: 1 }], ['path', { d: 'M78 52 Q82 42 72 41 L65 56 Z', fill: sombra(e.hex, 0.1), stroke: es, strokeWidth: 1 }]);
    if (e.botonesDobles) [88, 104, 120].forEach((y) => out.push(O(49, y, 1.6, es), O(71, y, 1.6, es)));
    if (e.sherpa) out.push(['path', { d: 'M44 51 L56 58 L52 66 L42 58 Z M76 51 L64 58 L68 66 L78 58 Z', fill: '#EFE8DA', stroke: '#D8CDB8', strokeWidth: 1 }]);
    if (e.cuadros) { const c2 = luz(e.hex) > 60 ? sombra(e.hex, 0.35) : luzColor(e.hex, 0.45); [42, 50, 70, 78].forEach((x) => out.push(L(`M${x} 58 L${x} ${largo - 2}`, c2, 1.1, { opacity: 0.7 }))); [74, 92, 110, 128].forEach((y) => { if (y < largo) out.push(L(`M37 ${y} L54 ${y} M66 ${y} L83 ${y}`, c2, 1.1, { opacity: 0.7 })); }); }
    if (e.acolchado) [74, 92, 110, 128].forEach((y) => { if (y < largo) out.push(L(`M37 ${y} L54 ${y} M66 ${y} L83 ${y}`, sombra(e.hex, 0.3), 1.1)); });
    if (e.cuero) out.push(L('M46 54 L54 72 M74 54 L66 72', es, 1.6), L('M56 66 L54 140', '#C0C0C0', 1.3));
    if (e.cinturonAbrigo) out.push(R(36, 132, 18, 6, sombra(e.hex, 0.15), { stroke: es, strokeWidth: 0.8 }), R(66, 132, 18, 6, sombra(e.hex, 0.15), { stroke: es, strokeWidth: 0.8 }));
    if (e.largoAbrigo) out.push(L('M46 54 L52 80 M74 54 L68 80', es, 1.4), O(51, 100, 1.6, es), O(51, 116, 1.6, es));
    if (e.tipo === 'blazer') out.push(L('M46 54 L52 78 L56 70 M74 54 L68 78 L64 70', es, 1.4), O(55, 110, 1.8, es));
    else if (e.tipo === 'track') out.push(L('M25 66 L24 136 M28 66 L27 136 M95 66 L96 136 M92 66 L93 136', e.hex2 || '#EFE6D2', 1.6), L('M54 58 L54 150', '#D9D9D9', 1.2));
    else if (e.tipo === 'bomber' && !e.sinMangas && !e.cuero) out.push(R(36, largo - 6, 18, 6, sombra(e.hex, 0.25)), R(66, largo - 6, 18, 6, sombra(e.hex, 0.25)), R(22, 134, 14, 6, sombra(e.hex, 0.25)), R(84, 134, 14, 6, sombra(e.hex, 0.25)), L('M54 60 L54 150', ORO, 1.2));
    else if (!e.largoAbrigo && !e.sinMangas) out.push(R(41, 76, 10, 10, 'none', { stroke: es, strokeWidth: 1.2 }), R(69, 76, 10, 10, 'none', { stroke: es, strokeWidth: 1.2 }));
    if (e.reflectivo) out.push(R(36, 92, 48, 4.5, '#C9CED6', { plano: true }), R(36, 108, 48, 4.5, '#C9CED6', { plano: true }));
    if (ESPALDA) out.push(['path', { d: `M41 51 Q60 47 79 51 L${e.sinMangas ? 84 : 84} 66 L84 ${largo} L36 ${largo} L36 66 Z`, fill: e.hex, stroke: es, strokeWidth: 1.5, strokeLinejoin: 'round' }], L(`M60 52 L60 ${largo}`, sombra(e.hex, 0.25), 1), ...(e.capucha ? [['path', { d: 'M48 50 Q47 40 60 39 Q73 40 72 50 L66 62 Q60 66 54 62 Z', fill: sombra(e.hex, 0.06), stroke: es, strokeWidth: 1.2 }]] : []));
  }
  // 🧣 Bufanda y 🧤 guantes (encima de todo)
  if (ropa.guantes) {
    const g = ropa.guantes, gs = borde(g);
    out.push(['path', { d: 'M24.5 140 Q22.5 147 24.5 153.5 Q27.5 159 31.5 157 Q34.6 154.5 35.2 147 L35.2 140 Z', fill: g, stroke: gs, strokeWidth: 0.9 }], ['path', { d: 'M34.4 142.5 Q38 145.5 36 151 L34.5 149.5 Z', fill: g, stroke: gs, strokeWidth: 0.8 }]);
    out.push(['path', { d: 'M95.5 140 Q97.5 147 95.5 153.5 Q92.5 159 88.5 157 Q85.4 154.5 84.8 147 L84.8 140 Z', fill: g, stroke: gs, strokeWidth: 0.9 }], ['path', { d: 'M85.6 142.5 Q82 145.5 84 151 L85.5 149.5 Z', fill: g, stroke: gs, strokeWidth: 0.8 }]);
    out.push(L('M25 142.5 L35 142.5 M85 142.5 L95 142.5', sombra(g, 0.3), 1.2));
  }
  if (ropa.bufanda) {
    const b = ropa.bufanda, bs = borde(b);
    if (ESPALDA) out.push(['path', { d: 'M48 47 Q60 53 72 47 L73 54 Q60 60 47 54 Z', fill: b, stroke: bs, strokeWidth: 1 }]);
    else {
      out.push(['path', { d: 'M48.5 45.5 Q60 53.5 71.5 45.5 L73 53 Q60 61.5 47 53 Z', fill: b, stroke: bs, strokeWidth: 1.1 }]);
      out.push(['path', { d: 'M62 54 L68.5 53 L70 84 L63 85 Z', fill: b, stroke: bs, strokeWidth: 1 }], L('M63.4 85 L63 88.5 M65.2 84.8 L65 88.3 M67 84.6 L67 88 M68.8 84.3 L69 87.8', bs, 0.8));
      out.push(L('M50 49.5 Q60 55.5 70 49.5', sombra(b, 0.25), 0.8));
    }
  }


  // metal (cadena)
  if (ropa.metal) out.push(L('M52 52 Q60 66 68 52', ropa.metal === 'oro' ? ORO : '#B8BCC2', 2.2));
  return out;
}

// Atajos para crear piezas
export const pz = (tipo, hex) => ({ tipo, hex });
