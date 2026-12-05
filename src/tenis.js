// 👟 Catálogo de tenis y cómo combinarlos
import { COL } from './data';
import { revisar, luz } from './armario';

const t = (modelo, nombre, hex, hex2, extra = {}) => ({ id: (modelo + '-' + nombre).toLowerCase().replace(/[^a-z0-9]+/g, '-'), modelo, nombre, hex, hex2, ...extra });
const GOMA = '#C68E3F';
export const TENIS = [
  t('Nike Air Force 1', 'Blancos', '#FFFFFF', null),
  t('Nike Air Force 1', 'Negros', '#1A1A1A', null, { suela: '#1A1A1A' }),
  t('Nike Air Force 1', 'Wheat (trigo)', '#C68E3F', '#8B5A2B', { suela: '#E8DCC0' }),
  t('Nike SB Dunk Low', 'Panda (blanco y negro)', '#FFFFFF', '#1A1A1A'),
  t('Nike SB Dunk Low', 'Verde y blanco', '#FFFFFF', '#1E7A3C'),
  t('Nike SB Dunk Low', 'Burgundy', '#FFFFFF', '#6D1A2A'),
  t('Nike SB Dunk Low', 'Café mocha', '#EFE6D2', '#5A3A28'),
  t('Nike SB Dunk Low', 'Gris', '#FFFFFF', '#A8A8A8'),
  t('Jordan 1', 'Chicago (rojo, blanco y negro)', '#FFFFFF', '#C8102E', { alto: true }),
  t('Jordan 1', 'Mocha (café y crema)', '#EFE6D2', '#5A3A28', { alto: true }),
  t('Jordan 1', 'Bred (negro y rojo)', '#1A1A1A', '#C8102E', { alto: true }),
  t('Jordan 1', 'Verde y blanco', '#FFFFFF', '#1E7A3C', { alto: true }),
  t('Jordan 1', 'Azul royal', '#1A1A1A', '#1F3FBF', { alto: true }),
  t('Jordan 3', 'White Cement (blanco y gris)', '#FFFFFF', '#8E8E8E'),
  t('Jordan 3', 'Black Cement (negro y gris)', '#1A1A1A', '#8E8E8E'),
  t('Jordan 4', 'Military Black (blanco y negro)', '#FFFFFF', '#3A3A3A'),
  t('Jordan 4', 'Bred (negro y rojo)', '#1A1A1A', '#C8102E'),
  t('Jordan 4', 'Verde pino', '#FFFFFF', '#1F4D2B'),
  t('Jordan 4', 'Café y crema', '#C8B38A', '#4A2C1F'),
  t('Adidas Samba', 'Blanco y negro', '#FFFFFF', '#1A1A1A', { suela: GOMA }),
  t('Adidas Samba', 'Negro y blanco', '#1A1A1A', '#FFFFFF', { suela: GOMA }),
  t('Adidas Samba', 'Verde y crema', '#1F4D2B', '#EFE6D2', { suela: GOMA }),
  t('Adidas Campus 00s', 'Gris', '#8A8A8A', '#FFFFFF', { suela: '#F4EFE6' }),
  t('Adidas Campus 00s', 'Negro', '#1A1A1A', '#FFFFFF', { suela: '#F4EFE6' }),
  t('Adidas Campus 00s', 'Verde', '#1F5A3A', '#FFFFFF', { suela: '#F4EFE6' }),
  t('Adidas Campus 00s', 'Café', '#6B4A30', '#EFE6D2', { suela: '#F4EFE6' }),
  t('Amiri Skel Top Low', 'Verde y blanco', '#FFFFFF', '#2E9E4F', { suela: '#F4EFE6' }),
  t('Amiri Skel Top Low', 'Negro y blanco', '#FFFFFF', '#1A1A1A', { suela: '#F4EFE6' }),
];
export const MODELOS = [...new Set(TENIS.map((x) => x.modelo))];

// Saturación (0 = gris, 1 = color puro)
function satur(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  return mx === 0 ? 0 : (mx - mn) / mx;
}
const esNeutro = (hex) => satur(hex) < 0.18 || ['#efe6d2', '#c8b38a', '#c68e3f', '#5a3a28', '#4a2c1f', '#8b5a2b', '#6b4a30'].includes(hex.toLowerCase());
const esVerde = (hex) => { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return g > r + 15 && g > b; };

export function consejoTenis(tn) {
  const acento = tn.hex2 && !esNeutro(tn.hex2) ? tn.hex2 : !esNeutro(tn.hex) ? tn.hex : null;
  const oscuros = luz(tn.hex) < 30;
  if (!acento) {
    if (tn.hex2 && luz(tn.hex) > 80 && luz(tn.hex2) < 25) return { titulo: 'Blanco y negro: comodín total', texto: 'Combinan con todo. Úsalos con negro, gris carbón, jean o crema, y pon el color arriba con algo de tu paleta (oliva, vino, verde bosque, terracota).', fuerte: false };
    return { titulo: oscuros ? 'Tenis oscuros: base elegante' : 'Tenis neutros: van con todo', texto: oscuros ? 'Quedan mejor con pantalón oscuro (negro, carbón, jean oscuro) para que la pierna se vea larga. Arriba puedes usar cualquier color de tu paleta.' : 'Son los más fáciles: combínalos con cualquier color de tu paleta. Mantenlos siempre limpios, es lo que más se nota.', fuerte: false };
  }
  const verde = esVerde(acento);
  return {
    titulo: 'Tus tenis son la estrella ⭐',
    texto:
      'Tienen un color fuerte, así que TODO lo demás va en neutros: blanco hueso, crema, negro, gris carbón o jean. ' +
      'Si quieres, repite su color en UNA sola cosa pequeña (la gorra, el logo de la camiseta o las medias): eso se llama "eco" y hace que se vea pensado. ' +
      (verde ? 'Ojo: no combines ese verde con verde oliva o verde militar arriba: dos verdes distintos chocan. ' : 'No pongas otro color fuerte en el outfit: compiten entre ellos. '),
    fuerte: true,
    acento,
  };
}

const pz = (part, item, hex, tipo, extra = {}) => ({ part, item, hex, tipo, ...extra });

// Arma varios outfits alrededor de unos tenis
export function combinarTenis(tn) {
  const c = consejoTenis(tn);
  const zap = { tipo: 'tenis', hex: tn.hex, hex2: tn.hex2, alto: tn.alto, suela: tn.suela };
  const zPieza = pz('Tenis', `${tn.modelo} ${tn.nombre}`, tn.hex, 'tenis', { hex2: tn.hex2, alto: tn.alto, suela: tn.suela });
  const oscuros = luz(tn.hex) < 30;
  const out = [];
  const add = (o) => {
    const rev = revisar(o.ropa);
    out.push({ ...o, rev });
  };

  add({
    when: 'Limpio y claro', name: 'Blanco hueso + jean',
    tip: 'La forma más segura: camiseta clara y jeans oscuros. Los tenis resaltan sin esfuerzo.',
    ropa: { arriba: { tipo: 'camiseta', hex: COL.hueso.hex }, abajo: { tipo: 'jeans', hex: COL.jean.hex }, zapatos: zap },
    pieces: [pz('Arriba', 'Camiseta blanco hueso', COL.hueso.hex, 'camiseta'), pz('Abajo', 'Jeans azul oscuro', COL.jean.hex, 'jeans'), zPieza],
  });
  add({
    when: 'Todo oscuro', name: oscuros ? 'Hoodie carbón + cargo negro' : 'Negro total y tenis que resaltan',
    tip: oscuros ? 'Look oscuro de pies a cabeza: se ve fuerte y moderno. Agrega un detalle claro (gorra o camiseta debajo).' : 'Negro arriba y abajo: tus tenis claros se vuelven el centro de atención.',
    ropa: { arriba: { tipo: 'hoodie', hex: oscuros ? COL.carbon.hex : COL.negro.hex }, abajo: { tipo: oscuros ? 'cargo' : 'joggers', hex: COL.negro.hex }, zapatos: zap, gorra: oscuros ? COL.crema.hex : undefined },
    pieces: [pz('Arriba', oscuros ? 'Hoodie gris carbón' : 'Hoodie negro', oscuros ? COL.carbon.hex : COL.negro.hex, 'hoodie'), pz('Abajo', oscuros ? 'Cargo negro' : 'Joggers negros', COL.negro.hex, oscuros ? 'cargo' : 'joggers'), zPieza],
  });
  if (c.fuerte) {
    add({
      when: 'Con eco de color', name: 'Neutro + gorra del color de tus tenis',
      tip: 'El color de los tenis se repite SOLO en la gorra. Todo lo demás, neutro.',
      ropa: { arriba: { tipo: 'camiseta', hex: COL.crema.hex }, abajo: { tipo: 'cargo', hex: COL.negro.hex }, zapatos: zap, gorra: c.acento },
      pieces: [pz('Gorra', 'Del mismo color que los tenis', c.acento, 'gorra'), pz('Arriba', 'Camiseta crema', COL.crema.hex, 'camiseta'), pz('Abajo', 'Cargo negro', COL.negro.hex, 'cargo'), zPieza],
    });
  } else {
    add({
      when: 'Con color de tu paleta', name: 'Hoodie oliva + joggers carbón',
      tip: 'Como tus tenis son neutros, el color lo pones arriba con algo de tu paleta.',
      ropa: { arriba: { tipo: 'hoodie', hex: COL.oliva.hex }, abajo: { tipo: 'joggers', hex: COL.carbon.hex }, zapatos: zap },
      pieces: [pz('Arriba', 'Hoodie verde oliva', COL.oliva.hex, 'hoodie'), pz('Abajo', 'Joggers gris carbón', COL.carbon.hex, 'joggers'), zPieza],
    });
  }
  add({
    when: 'Street con chaqueta', name: 'Chaqueta deportiva negra',
    tip: 'Una chaqueta deportiva negra (tipo Off-White o Amiri) sobre camiseta clara y cargo: street de los buenos.',
    ropa: { arriba: { tipo: 'camiseta', hex: COL.hueso.hex }, encima: { tipo: 'track', hex: COL.negro.hex }, abajo: { tipo: 'cargo', hex: oscuros ? COL.khaki.hex : COL.negro.hex }, zapatos: zap },
    pieces: [pz('Encima', 'Chaqueta deportiva negra', COL.negro.hex, 'track'), pz('Debajo', 'Camiseta blanco hueso', COL.hueso.hex, 'camiseta'), pz('Abajo', oscuros ? 'Cargo khaki' : 'Cargo negro', oscuros ? COL.khaki.hex : COL.negro.hex, 'cargo'), zPieza],
  });
  add({
    when: 'Casual más arreglado', name: 'Polo + chino',
    tip: tn.alto ? 'Con bota alta (Jordan 1) usa el chino un poquito más corto o con el ruedo doblado para que se vea el tenis.' : 'Tenis bajos + polo + chino: casual elegante para salir.',
    ropa: { arriba: { tipo: 'polo', hex: c.fuerte ? COL.hueso.hex : COL.crema.hex }, abajo: { tipo: 'chino', hex: oscuros ? COL.khaki.hex : COL.marino.hex }, zapatos: zap, cinturon: oscuros ? COL.negro.hex : COL.choco.hex },
    pieces: [pz('Arriba', 'Polo crema', COL.crema.hex, 'polo'), pz('Abajo', oscuros ? 'Chino khaki' : 'Chino azul marino', oscuros ? COL.khaki.hex : COL.marino.hex, 'chino'), zPieza],
  });
  return { consejo: c, outfits: out };
}

export function outfitSportAlAzar() {
  const tn = TENIS[Math.floor(Math.random() * TENIS.length)];
  const { outfits } = combinarTenis(tn);
  const o = outfits[Math.floor(Math.random() * outfits.length)];
  return { ...o, when: `Con ${tn.modelo} ${tn.nombre}`, tenis: tn };
}
