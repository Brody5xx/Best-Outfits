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

const ORO = '#C9A24A';
const PIEL = '#C68E62';
const PELO = '#1E1611';
const SUELA = '#F2EEE6';

// ------------------------------------------------------------ Prendas sueltas (caja 100 x 100)
export function prenda(tipo, hex) {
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
    case 'tenis':
      return [
        P('M12 60 Q12 42 30 42 L52 46 Q76 50 88 60 L88 68 L12 68 Z', hex),
        R(10, 66, 80, 10, SUELA, { rx: 4, stroke: '#CFC6B6', strokeWidth: 1.2 }),
        L('M40 48 L46 56 M46 47 L52 55 M52 48 L58 56', borde(hex), 1.6),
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
    default:
      return [R(20, 20, 60, 60, hex, { rx: 10 })];
  }
}

// ------------------------------------------------------------ El muñeco vestido (caja 120 x 260)
// ropa: { arriba:{tipo,hex}, encima:{tipo,hex}|null, abajo:{tipo,hex}, zapatos:{tipo,hex}, cinturon:hex|null,
//         dentro:true/false (camisa por dentro), largo:'bien'|'largo'|'corto', piel, metal:'oro'|'plata'|null }
const MANGA_LARGA = ['oxford', 'camisa', 'sueter', 'quarterzip', 'overshirt', 'blazer'];

export function muneco(ropa) {
  const piel = ropa.piel || PIEL;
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
  if (z.tipo === 'botas') {
    out.push(['path', { d: 'M40 224 L57 224 L58 240 L33 240 Q31 232 40 224 Z', fill: z.hex, stroke: zs, strokeWidth: 1.4 }]);
    out.push(['path', { d: 'M63 224 L80 224 Q89 232 87 240 L62 240 Z', fill: z.hex, stroke: zs, strokeWidth: 1.4 }]);
  } else {
    out.push(['path', { d: 'M41 232 L57 232 L58 242 L30 242 Q30 234 41 232 Z', fill: z.hex, stroke: zs, strokeWidth: 1.4 }]);
    out.push(['path', { d: 'M63 232 L79 232 Q90 234 90 242 L62 242 Z', fill: z.hex, stroke: zs, strokeWidth: 1.4 }]);
  }
  if (z.tipo === 'tenis') out.push(R(29, 241, 30, 5, SUELA, { rx: 2, stroke: '#CFC6B6', strokeWidth: 1 }), R(61, 241, 30, 5, SUELA, { rx: 2, stroke: '#CFC6B6', strokeWidth: 1 }));
  else out.push(R(29, 241, 30, 4, sombra(z.hex, 0.4), { rx: 2 }), R(61, 241, 30, 4, sombra(z.hex, 0.4), { rx: 2 }));

  // pantalón
  const ps = borde(ab.hex);
  out.push(['path', { d: `M39 ${cintura} L81 ${cintura} L82 ${fin} L62 ${fin} L60 158 L58 ${fin} L38 ${fin} Z`, fill: ab.hex, stroke: ps, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
  if (ropa.largo === 'largo') out.push(L(`M38 ${fin - 8} Q48 ${fin - 3} 58 ${fin - 8} M62 ${fin - 8} Q72 ${fin - 3} 82 ${fin - 8} M38 ${fin - 15} Q48 ${fin - 11} 58 ${fin - 15} M62 ${fin - 15} Q72 ${fin - 11} 82 ${fin - 15}`, ps, 1.2));
  if (ab.tipo === 'jeans') out.push(L(`M40 ${fin - 3} L57 ${fin - 3} M63 ${fin - 3} L80 ${fin - 3}`, '#C9A86B', 1, { strokeDasharray: '2 2' }));
  out.push(L(`M49 ${cintura + 18} L48 ${fin - 2} M71 ${cintura + 18} L72 ${fin - 2}`, ps, 0.7));

  // cuello y cabeza
  out.push(R(53, 40, 14, 14, piel));
  out.push(O(60, 28, 16, piel));
  out.push(['path', { d: 'M44 27 Q44 9 60 9 Q76 9 76 27 Q72 17 60 18 Q48 17 44 27 Z', fill: PELO }]);
  out.push(O(54, 29, 1.6, '#2B1E16'), O(66, 29, 1.6, '#2B1E16'), L('M56 36 Q60 38.5 64 36', '#7A4A35', 1.4));

  // camisa / camiseta
  const largaA = MANGA_LARGA.includes(a.tipo);
  const manga = largaA ? (ropa.mangaLarga ? 156 : 140) : a.tipo === 'lino' ? 112 : ropa.ajuste === 'grande' ? 100 : 84;
  const as = borde(a.hex);
  const dx = ropa.ajuste === 'grande' ? 8 : ropa.ajuste === 'apretado' ? -3 : 0;
  const h2 = ropa.ajuste === 'grande' && !dentro ? hem + 16 : hem;
  out.push(['path', { d: `M40 52 Q60 47 80 52 L${95 + dx} ${60 + Math.max(dx, 0) * 1.2} L${97 + dx} ${manga} L${83 + dx} ${manga} L${82 + dx} ${h2} L${38 - dx} ${h2} L${37 - dx} ${manga} L${23 - dx} ${manga} L${25 - dx} ${60 + Math.max(dx, 0) * 1.2} Z`, fill: a.hex, stroke: as, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
  if (ropa.ajuste === 'apretado') out.push(L('M44 70 L50 76 M76 70 L70 76 M46 100 L54 104 M74 100 L66 104', as, 1.2));
  if (ropa.ajuste === 'grande') out.push(L(`M44 ${h2 - 30} Q50 ${h2 - 20} 46 ${h2 - 8} M76 ${h2 - 30} Q70 ${h2 - 20} 74 ${h2 - 8}`, as, 1));
  if (a.tipo === 'lino') out.push(L(`M23 ${manga - 6} L37 ${manga - 6} M83 ${manga - 6} L97 ${manga - 6}`, as, 1.5));
  if (a.tipo === 'sueter' || a.tipo === 'quarterzip') out.push(R(38, hem - 6, 44, 6, sombra(a.hex, 0.12), { stroke: as, strokeWidth: 1 }));
  if (['polo', 'oxford', 'camisa', 'lino', 'overshirt'].includes(a.tipo)) {
    out.push(['path', { d: 'M52 50 L60 60 L50 63 L48 52 Z', fill: a.hex, stroke: as, strokeWidth: 1.3 }]);
    out.push(['path', { d: 'M68 50 L60 60 L70 63 L72 52 Z', fill: a.hex, stroke: as, strokeWidth: 1.3 }]);
    out.push(L(`M60 60 L60 ${a.tipo === 'polo' ? 76 : hem}`, as, 1.1));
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
    const largo = e.tipo === 'blazer' ? 156 : 152;
    out.push(['path', { d: `M40 51 L56 58 L54 ${largo} L36 ${largo} L36 140 L22 140 L24 60 Z`, fill: e.hex, stroke: es, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
    out.push(['path', { d: `M80 51 L64 58 L66 ${largo} L84 ${largo} L84 140 L98 140 L96 60 Z`, fill: e.hex, stroke: es, strokeWidth: 1.5, strokeLinejoin: 'round' }]);
    if (e.tipo === 'blazer') out.push(L('M46 54 L52 78 L56 70 M74 54 L68 78 L64 70', es, 1.4), O(55, 110, 1.8, es));
    else out.push(R(41, 76, 10, 10, 'none', { stroke: es, strokeWidth: 1.2 }), R(69, 76, 10, 10, 'none', { stroke: es, strokeWidth: 1.2 }));
  }

  // metal (cadena)
  if (ropa.metal) out.push(L('M52 52 Q60 66 68 52', ropa.metal === 'oro' ? ORO : '#B8BCC2', 2.2));
  return out;
}

// Atajos para crear piezas
export const pz = (tipo, hex) => ({ tipo, hex });
