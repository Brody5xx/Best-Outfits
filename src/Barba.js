// 🧔 Barba y corte de pelo según la forma de tu cara (visagismo)
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Easing, Image, Modal, ScrollView, View } from 'react-native';
import Svg, { Path, Ellipse, Line, G, Circle, Rect, Text as SvgText } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Text } from './ui';
import { leer, guardar } from './armario';
import { tomarFoto, achicar } from './fotos';
import { analizarCara, leerClave } from './ia';
import { getPerfilMuneco, setPerfilMuneco } from './dibujos';
import AsyncStorage from '@react-native-async-storage/async-storage';

const W = Dimensions.get('window').width;
const K_BARBA = 'barba:resultado';

// ---------- Las 7 formas de cara ----------
export const FORMAS = {
  ovalada: { n: 'Ovalada', g: { L: 150, fw: 96, cw: 104, jw: 82, ch: 38 }, desc: 'Un poco más larga que ancha, con la frente apenas más ancha que la mandíbula y líneas suaves.', meta: 'Es la forma más equilibrada: casi todo te queda bien. Solo evita tapar la cara con pelo largo hacia adelante o una barba muy larga que la alargue.',
    barbas: ['sombra', 'corta', 'candado'], cortes: ['fade-quiff', 'lados-medianos', 'crew'], rizos: ['rizos-fade', 'afro-corto', 'twists'],
    evitar: ['Flequillo largo y pesado que tape la frente.', 'Barba muy larga y en punta: alarga la cara de más.'] },
  redonda: { n: 'Redonda', g: { L: 120, fw: 102, cw: 122, jw: 104, ch: 64 }, desc: 'El largo y el ancho son parecidos, con mejillas llenas y la mandíbula suave, sin ángulos marcados.', meta: 'La idea es alargar la cara y crear ángulos: volumen arriba, lados cortos y la barba un poco más larga en la barbilla que en los lados.',
    barbas: ['lados-cortos', 'candado', 'chivo'], cortes: ['fade-quiff', 'pompadour', 'lados-medianos'], rizos: ['rizos-fade', 'twists', 'afro-corto'],
    evitar: ['Barba redonda y llena en los lados: redondea más la cara.', 'Flequillo recto o pelo largo a los lados.', 'Corte rapado parejo (sin volumen arriba).'] },
  cuadrada: { n: 'Cuadrada', g: { L: 136, fw: 110, cw: 112, jw: 112, ch: 74 }, desc: 'Mandíbula ancha y marcada, frente ancha y lados casi rectos. Es una forma muy masculina.', meta: 'Tienes una mandíbula fuerte: puedes lucirla con una barba corta pareja o suavizarla con la barbilla un poco redondeada.',
    barbas: ['sombra', 'redondeada', 'corta'], cortes: ['textura', 'crew', 'buzz'], rizos: ['rizos-fade', 'afro-corto', 'twists'],
    evitar: ['Barba muy cuadrada en la mandíbula: exagera los ángulos.', 'Corte muy plano y pegado arriba.'] },
  alargada: { n: 'Alargada', g: { L: 178, fw: 90, cw: 94, jw: 86, ch: 46 }, desc: 'Bastante más larga que ancha, con la frente, los pómulos y la mandíbula de ancho parecido.', meta: 'La idea es dar ancho y no más largo: barba más llena en los lados, lados del pelo no tan cortos y poco volumen arriba.',
    barbas: ['completa', 'bigote', 'corta'], cortes: ['fade-bajo', 'textura', 'lados-medianos'], rizos: ['afro-corto', 'rizos-fade', 'twists'],
    evitar: ['Barba larga en punta: alarga todavía más.', 'Pompadour alto o fade muy alto.'] },
  corazon: { n: 'Corazón', g: { L: 146, fw: 118, cw: 108, jw: 76, ch: 24 }, desc: 'La frente es lo más ancho y la cara se va estrechando hasta una barbilla fina.', meta: 'La idea es dar ancho abajo: una barba llena en la barbilla y la mandíbula equilibra la frente ancha.',
    barbas: ['ancha', 'completa', 'corta'], cortes: ['fade-bajo', 'lados-medianos', 'textura'], rizos: ['afro-corto', 'rizos-fade', 'twists'],
    evitar: ['Barba en punta o solo chivo: hace la barbilla más fina.', 'Mucho volumen arriba.'] },
  diamante: { n: 'Diamante', g: { L: 150, fw: 80, cw: 124, jw: 78, ch: 26 }, desc: 'Los pómulos son lo más ancho; la frente y la barbilla son más estrechas.', meta: 'La idea es dar ancho en la frente y en la barbilla: flequillo o textura hacia adelante y una barba que llene la barbilla.',
    barbas: ['ancha', 'candado', 'completa'], cortes: ['textura', 'fade-bajo', 'lados-medianos'], rizos: ['afro-corto', 'twists', 'rizos-fade'],
    evitar: ['Lados muy rapados: hacen ver los pómulos más anchos.', 'Volumen muy alto arriba.'] },
  triangulo: { n: 'Triángulo', g: { L: 140, fw: 84, cw: 104, jw: 120, ch: 66 }, desc: 'La mandíbula es más ancha que la frente.', meta: 'La idea es dar volumen arriba y suavizar la mandíbula: pelo con textura y altura, barba corta y más corta en los lados.',
    barbas: ['sombra', 'lados-cortos', 'candado'], cortes: ['pompadour', 'fade-quiff', 'textura'], rizos: ['rizos-fade', 'twists', 'afro-corto'],
    evitar: ['Barba ancha y llena en la mandíbula.', 'Lados rapados con la parte de arriba corta: ensancha abajo.'] },
};
export const ORDEN_FORMAS = ['ovalada', 'redonda', 'cuadrada', 'alargada', 'corazon', 'diamante', 'triangulo'];

// ---------- Estilos de barba ----------
export const BARBAS = {
  sombra: { n: 'Sombra (barba de 3 días)', por: 'Marca la mandíbula sin agregar volumen. Se ve limpia y masculina.', en: 'Trim my beard to a #2 guard all over, about 3 to 5 millimeters. Clean up the neckline and the cheek line.', es: 'Recorte parejo con el peine número 2 (3 a 5 mm). Limpiar la línea del cuello y de las mejillas.', cuidado: 'Recórtala cada 2 o 3 días con la máquina en el número 2. Afeita debajo de la línea del cuello.', m: 'sombra' },
  corta: { n: 'Barba corta pareja', por: 'Da forma a la cara sin exagerar. Fácil de mantener y va con todo.', en: 'Short full beard, #3 or #4 guard all over. Keep it even and clean up the neckline about one finger above the Adam\'s apple.', es: 'Barba corta pareja con el número 3 o 4. Línea del cuello un dedo arriba de la manzana de Adán.', cuidado: 'Recorte cada semana. Usa aceite para barba para que no pique.', m: 'completa' },
  'lados-cortos': { n: 'Lados cortos y más larga en la barbilla', por: 'Los lados cortos afinan la cara y la barbilla más larga la alarga y le da un ángulo.', en: 'Short boxed beard: tight on the sides with a #2, a little longer on the chin. Keep a sharp cheek line.', es: 'Barba con los lados en el número 2 y un poco más larga en la barbilla. Línea de las mejillas marcada.', cuidado: 'Recorta los lados cada semana y deja crecer la barbilla. Peina hacia abajo.', m: 'completa' },
  completa: { n: 'Barba completa', por: 'Llena los lados de la cara y le da ancho.', en: 'Full beard, medium length. Shape it, keep it fuller on the sides and do not let the chin get too long.', es: 'Barba completa de largo medio, más llena en los lados, sin dejar que la barbilla crezca mucho.', cuidado: 'Lávala con champú suave 2 o 3 veces por semana, aceite todos los días y recorte de forma cada 2 semanas.', m: 'completa' },
  redondeada: { n: 'Barba con la barbilla redondeada', por: 'Suaviza los ángulos de una mandíbula cuadrada.', en: 'Medium beard with a rounded chin. Soften the corners at the jaw, do not square it off.', es: 'Barba mediana con la barbilla redondeada; suavizar las esquinas de la mandíbula.', cuidado: 'Recorte de forma cada 2 semanas, siempre redondeando la barbilla.', m: 'completa' },
  ancha: { n: 'Barba llena en la barbilla', por: 'Da ancho abajo y equilibra una frente ancha o una barbilla fina.', en: 'Full beard with more volume on the chin and jaw. Do not taper it into a point.', es: 'Barba completa con más volumen en la barbilla y la mandíbula, sin dejarla en punta.', cuidado: 'Deja crecer la barbilla y la mandíbula; recorta solo para emparejar.', m: 'completa' },
  candado: { n: 'Candado', por: 'Llama la atención al centro de la cara y la alarga. Se ve arreglado.', en: 'Circle beard: a goatee connected to the mustache. Shave the cheeks clean and keep it short and neat.', es: 'Candado: chivo unido al bigote, mejillas afeitadas, corto y prolijo.', cuidado: 'Afeita las mejillas cada 2 días para que el candado se vea limpio.', m: 'candado' },
  chivo: { n: 'Chivo', por: 'Alarga la barbilla y da un ángulo a una cara redonda.', en: 'Goatee on the chin only, short and neat. Shave the rest clean.', es: 'Solo chivo en la barbilla, corto y prolijo; el resto afeitado.', cuidado: 'Afeita el resto cada 2 días y recorta el chivo cada semana.', m: 'chivo' },
  bigote: { n: 'Bigote con sombra', por: 'El bigote corta el largo de la cara y la hace ver más equilibrada.', en: 'Mustache with light stubble on the rest of the face, #1 guard.', es: 'Bigote con sombra ligera en el resto (número 1).', cuidado: 'Recorta el bigote para que no pase del labio.', m: 'bigote' },
};
// ---------- Estilos de corte ----------
export const CORTES = {
  'fade-quiff': { n: 'Fade con volumen arriba (quiff)', por: 'Los lados cortos y el volumen arriba alargan la cara.', en: 'High fade on the sides. Leave about 3 inches on top with texture, styled up and back.', es: 'Degradado alto en los lados; arriba unos 7 cm con textura, peinado hacia arriba y atrás.', cuidado: 'Fade cada 2 o 3 semanas. Peina con secador hacia arriba y un poco de cera mate.', m: 'fade' },
  pompadour: { n: 'Pompadour', por: 'Mucha altura arriba: alarga la cara y equilibra una mandíbula ancha.', en: 'Pompadour: short tapered sides, about 4 inches on top, swept up and back with volume.', es: 'Pompadour: lados cortos, arriba unos 10 cm peinados hacia arriba y atrás con volumen.', cuidado: 'Secador hacia arriba y pomada con brillo. Recorte cada 3 o 4 semanas.', m: 'atras' },
  crew: { n: 'Crew cut (corto clásico)', por: 'Corto, limpio y fácil. Deja lucir la forma de la cara.', en: 'Classic crew cut: #2 on the sides, about 1 inch on top, a little longer at the front.', es: 'Corte clásico: número 2 en los lados, arriba unos 2 o 3 cm, un poco más largo adelante.', cuidado: 'Recorte cada 3 o 4 semanas. Casi no necesita peinado.', m: 'corto' },
  buzz: { n: 'Rapado parejo (buzz)', por: 'Marca la forma de la cabeza y de la mandíbula. Cero mantenimiento.', en: 'Buzz cut, #2 or #3 all over, with a clean line up.', es: 'Rapado parejo con el número 2 o 3, con los bordes bien marcados.', cuidado: 'Pásate la máquina cada 1 o 2 semanas.', m: 'rapado' },
  textura: { n: 'Corte con textura hacia adelante', por: 'El pelo hacia adelante acorta la frente y da ancho arriba.', en: 'Textured crop: low fade on the sides, about 2 inches on top cut with texture and pushed forward.', es: 'Degradado bajo en los lados; arriba unos 5 cm con textura, peinado hacia adelante.', cuidado: 'Un poco de polvo o cera mate con los dedos. Recorte cada 3 semanas.', m: 'corto' },
  'lados-medianos': { n: 'Lados medianos con raya al lado', por: 'Clásico y elegante: equilibra la cara sin exagerar nada.', en: 'Scissor cut or #4 on the sides, about 3 inches on top with a side part.', es: 'Lados con tijera o número 4, arriba unos 7 cm con raya al lado.', cuidado: 'Peina con un poco de crema o pomada suave. Recorte cada 4 semanas.', m: 'corto' },
  'fade-bajo': { n: 'Fade bajo con flequillo', por: 'Lados no tan cortos y pelo hacia adelante: da ancho y acorta el largo.', en: 'Low taper fade. Keep length on top and let it fall forward a little.', es: 'Degradado bajo; arriba con largo, cayendo un poco hacia adelante.', cuidado: 'Recorte cada 3 semanas. Seca con los dedos hacia adelante.', m: 'fade' },
  'rizos-fade': { n: 'Rizos arriba con fade', por: 'Tus rizos dan volumen arriba y el fade limpia los lados.', en: 'Taper or drop fade on the sides. Keep the curls on top about 2 to 3 inches and shape them.', es: 'Degradado en los lados; arriba los rizos de 5 a 7 cm, con forma.', cuidado: 'Crema para rizos con el pelo húmedo, sin peinar en seco. Fade cada 2 o 3 semanas.', m: 'rizado' },
  'afro-corto': { n: 'Afro corto con forma', por: 'Forma redondeada y pareja que da ancho y equilibrio.', en: 'Short afro, shaped and even all around, with a clean line up and a light taper on the neck.', es: 'Afro corto parejo con forma redondeada, bordes marcados y un poco degradado en la nuca.', cuidado: 'Hidrata con aceite o crema y usa peine afro. Forma cada 3 o 4 semanas.', m: 'afro' },
  twists: { n: 'Twists con fade', por: 'Dan altura y textura arriba; los lados cortos alargan la cara.', en: 'Two-strand twists on top, about 3 inches, with a taper fade on the sides.', es: 'Twists arriba de unos 7 cm con degradado en los lados.', cuidado: 'Rehaz los twists cada 1 o 2 semanas y duerme con gorro de satín.', m: 'twists' },
};

// ---------- Dibujo de la cara ----------
const crPath = (pts) => {
  // Curva suave que pasa por todos los puntos (cerrada)
  const n = pts.length; let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
};
const crAbierto = (pts) => {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};
export function geo(forma) {
  const g = (FORMAS[forma] || FORMAS.ovalada).g;
  const y0 = 60 + (170 - g.L) * 0.45, yB = y0 + g.L;
  const yF = y0 + g.L * 0.2, yC = y0 + g.L * 0.46, yJ = y0 + g.L * 0.76, yO = y0 + g.L * 0.43, yM = y0 + g.L * 0.79, yN = y0 + g.L * 0.62;
  const X = (w) => w / 2;
  const cara = [[100, y0], [100 + X(g.fw), yF], [100 + X(g.cw), yC], [100 + X(g.jw), yJ], [100 + X(g.ch), yB - 7], [100, yB], [100 - X(g.ch), yB - 7], [100 - X(g.jw), yJ], [100 - X(g.cw), yC], [100 - X(g.fw), yF]];
  return { g, y0, yB, yF, yC, yJ, yO, yM, yN, cara };
}
// Contorno de la barba: lados + mandíbula + barbilla, con extra de volumen
function barbaPath(q, { lados = 0, barbilla = 0, abajo = 0, mejilla = 0.5 } = {}) {
  const { g, yC, yJ, yB, yM, yO } = q;
  const yS = yO + 15, xS = g.cw / 2 - 3;
  const ext = [[100 + xS, yS], [100 + g.cw / 2 + lados * 0.5, yC + 6], [100 + g.jw / 2 + lados, yJ], [100 + g.ch / 2 + barbilla, yB - 4 + abajo * 0.6], [100, yB + abajo], [100 - g.ch / 2 - barbilla, yB - 4 + abajo * 0.6], [100 - g.jw / 2 - lados, yJ], [100 - g.cw / 2 - lados * 0.5, yC + 6], [100 - xS, yS]];
  const xm = g.cw * 0.18 + 10;
  const int = [[100 - xS + 8, yS], [100 - g.cw * mejilla * 0.5, yC + 4], [100 - xm, yM - 10], [100 - 13, yM - 13], [100, yM - 14], [100 + 13, yM - 13], [100 + xm, yM - 10], [100 + g.cw * mejilla * 0.5, yC + 4], [100 + xS - 8, yS]];
  return crAbierto(ext) + ' L' + crAbierto(int).slice(1) + ' Z';
}
function Barba({ q, k, color }) {
  const { yM, yB, g } = q;
  const bigote = <Path d={`M${100 - 16} ${yM - 6} Q100 ${yM - 15} ${100 + 16} ${yM - 6} Q${100 + 8} ${yM - 9} 100 ${yM - 8} Q${100 - 8} ${yM - 9} ${100 - 16} ${yM - 6}Z`} fill={color} />;
  const chivo = (ancho, largo) => <Path d={`M${100 - ancho} ${yM + 6} Q100 ${yM + 3} ${100 + ancho} ${yM + 6} Q${100 + ancho + 2} ${yB - 4 + largo} 100 ${yB + largo} Q${100 - ancho - 2} ${yB - 4 + largo} ${100 - ancho} ${yM + 6}Z`} fill={color} />;
  switch (k) {
    case 'sombra': return <G opacity={0.38}><Path d={barbaPath(q, { mejilla: 0.55 })} fill={color} />{bigote}</G>;
    case 'corta': return <G><Path d={barbaPath(q, { lados: 1, abajo: 3 })} fill={color} opacity={0.88} />{bigote}</G>;
    case 'lados-cortos': return <G><Path d={barbaPath(q, { lados: -2, barbilla: 2, abajo: 13 })} fill={color} opacity={0.9} />{bigote}</G>;
    case 'completa': return <G><Path d={barbaPath(q, { lados: 4, barbilla: 5, abajo: 9, mejilla: 0.45 })} fill={color} />{bigote}</G>;
    case 'redondeada': return <G><Path d={barbaPath(q, { lados: 3, barbilla: 10, abajo: 9 })} fill={color} />{bigote}</G>;
    case 'ancha': return <G><Path d={barbaPath(q, { lados: 5, barbilla: 12, abajo: 10, mejilla: 0.45 })} fill={color} />{bigote}</G>;
    case 'candado': return <G>{bigote}<Path d={`M${100 - 16} ${yM - 6} L${100 - 15} ${yM + 6}`} stroke={color} strokeWidth={5} strokeLinecap="round" /><Path d={`M${100 + 16} ${yM - 6} L${100 + 15} ${yM + 6}`} stroke={color} strokeWidth={5} strokeLinecap="round" />{chivo(16, 3)}</G>;
    case 'chivo': return <G><G opacity={0.15}><Path d={barbaPath(q)} fill={color} /></G>{chivo(Math.min(12, g.ch / 2 - 2), 6)}</G>;
    case 'bigote': return <G><G opacity={0.22}><Path d={barbaPath(q)} fill={color} /></G><Path d={`M${100 - 19} ${yM - 4} Q100 ${yM - 18} ${100 + 19} ${yM - 4} Q${100 + 9} ${yM - 9} 100 ${yM - 8} Q${100 - 9} ${yM - 9} ${100 - 19} ${yM - 4}Z`} fill={color} /></G>;
    default: return null;
  }
}
function Pelo({ q, k, color, entradas }) {
  const { g, y0, yF, yO } = q;
  const rx = g.fw / 2 + 3;
  const fr = entradas ? 7 : 0;
  // Casco de pelo: cúpula (arco) + línea del nacimiento del pelo
  const cap = (o, lado = 8, linea = -8) => {
    const R = rx + o * 0.3, yb = yF + lado, ry = yb - (y0 - o);
    return `M${(100 - R).toFixed(1)} ${yb} A${R.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${(100 + R).toFixed(1)} ${yb} L${100 + rx - 2} ${yb - 2} L${100 + rx - 3} ${yF + 2} Q100 ${yF + linea + fr} ${100 - rx + 3} ${yF + 2} L${100 - rx + 2} ${yb - 2}Z`;
  };
  const enArco = (o, n, a0 = 200, a1 = 340) => {
    const R = rx + o * 0.3, yb = yF + 4, ry = yb - (y0 - o);
    return Array.from({ length: n }).map((_, i) => { const a = ((a0 + (i * (a1 - a0)) / (n - 1)) * Math.PI) / 180; return [100 + R * Math.cos(a), yb + ry * Math.sin(a)]; });
  };
  const lados = (op) => (
    <G opacity={op}>
      <Path d={`M${100 - rx - 1} ${yF} Q${100 - rx - 2} ${yO - 8} ${100 - rx + 2} ${yO - 2} L${100 - rx + 7} ${yO - 4} L${100 - rx + 6} ${yF}Z`} fill={color} />
      <Path d={`M${100 + rx + 1} ${yF} Q${100 + rx + 2} ${yO - 8} ${100 + rx - 2} ${yO - 2} L${100 + rx - 7} ${yO - 4} L${100 + rx - 6} ${yF}Z`} fill={color} />
    </G>
  );
  const brillo = (d) => <Path d={d} stroke="#ffffff" strokeOpacity={0.16} strokeWidth={2.2} fill="none" strokeLinecap="round" />;
  switch (k) {
    case 'buzz': return <G opacity={0.72}>{lados(0.8)}<Path d={cap(3, 10, -4)} fill={color} /></G>;
    case 'crew': return <G>{lados(0.6)}<Path d={cap(8, 8, -6)} fill={color} /><Path d={`M${100 - 26} ${yF - 4 + fr} Q100 ${yF + 2 + fr} ${100 + 26} ${yF - 6 + fr}`} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none" /></G>;
    case 'fade-quiff': return (
      <G>{lados(0.3)}<Path d={cap(5, 4, -8)} fill={color} opacity={0.75} />
        <Path d={`M${100 - rx + 5} ${yF - 2} C${100 - rx + 2} ${y0 - 16} ${100 - 6} ${y0 - 30} ${100 + 18} ${y0 - 28} C${100 + rx} ${y0 - 26} ${100 + rx + 2} ${y0 - 6} ${100 + rx - 5} ${yF - 2} Q100 ${yF - 10 + fr} ${100 - rx + 5} ${yF - 2}Z`} fill={color} />
        {brillo(`M${100 - 14} ${y0 - 16} Q${100 + 4} ${y0 - 28} ${100 + 26} ${y0 - 22}`)}
      </G>
    );
    case 'pompadour': return (
      <G>{lados(0.45)}<Path d={cap(6, 4, -8)} fill={color} />
        <Path d={`M${100 - rx + 3} ${yF - 2} C${100 - rx - 4} ${y0 - 26} ${100 - 14} ${y0 - 42} ${100 + 12} ${y0 - 40} C${100 + rx + 6} ${y0 - 38} ${100 + rx + 6} ${y0 - 8} ${100 + rx - 3} ${yF - 2} Q100 ${yF - 10 + fr} ${100 - rx + 3} ${yF - 2}Z`} fill={color} />
        {brillo(`M${100 - 22} ${y0 - 22} Q${100 - 2} ${y0 - 38} ${100 + 26} ${y0 - 32}`)}
      </G>
    );
    case 'textura': return (
      <G>{lados(0.45)}<Path d={cap(12, 6, -6)} fill={color} />
        <Path d={`M${100 - rx + 4} ${yF - 2} L${100 - 30} ${yF + 7 + fr} L${100 - 22} ${yF} L${100 - 12} ${yF + 9 + fr} L${100 - 2} ${yF} L${100 + 9} ${yF + 8 + fr} L${100 + 18} ${yF} L${100 + 28} ${yF + 6 + fr} L${100 + rx - 4} ${yF - 2}Z`} fill={color} />
      </G>
    );
    case 'lados-medianos': return (
      <G>{lados(0.9)}<Path d={cap(12, 14, -8)} fill={color} />
        <Path d={`M${100 - 16} ${y0 - 9} Q${100 - 17} ${y0 + 6} ${100 - 18} ${yF - 6}`} stroke="#000" strokeOpacity={0.28} strokeWidth={1.6} fill="none" />
        {brillo(`M${100 - 12} ${y0 - 6} C${100 + 8} ${y0 - 12} ${100 + 30} ${y0 - 4} ${100 + rx - 4} ${yF - 6}`)}
      </G>
    );
    case 'fade-bajo': return (
      <G>{lados(0.7)}<Path d={cap(12, 8, -6)} fill={color} />
        <Path d={`M${100 - rx + 6} ${yF - 4} C${100 - 22} ${yF + 12 + fr} ${100 + 18} ${yF + 6 + fr} ${100 + rx - 6} ${yF - 6}Z`} fill={color} />
      </G>
    );
    case 'rizos-fade': return <G>{lados(0.3)}<Path d={cap(8, 2, -6)} fill={color} />{enArco(12, 11).map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={8.5} fill={color} />)}{enArco(4, 7, 220, 320).map(([x, y], i) => <Circle key={'b' + i} cx={x} cy={y} r={8} fill={color} />)}</G>;
    case 'afro-corto': return <G><Path d={cap(20, 16, -8)} fill={color} />{enArco(20, 14, 185, 355).map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={6} fill={color} />)}</G>;
    case 'twists': return <G>{lados(0.3)}<Path d={cap(5, 2, -6)} fill={color} />{enArco(2, 9, 205, 335).map(([x, y], i) => { const h = 16 + Math.sin(((i / 8) * Math.PI)) * 12; return <Path key={i} d={`M${x} ${y + 4} Q${x - 4} ${y - h / 2} ${x + 1} ${y - h}`} stroke={color} strokeWidth={6.5} strokeLinecap="round" fill="none" />; })}</G>;
    default: return <Path d={cap(6, 8, -6)} fill={color} />;
  }
}
// 👓 Monturas
export const GAFAS = {
  rectangular: { n: 'Rectangulares', d: 'Más anchas que altas, con esquinas marcadas.' },
  cuadrada: { n: 'Cuadradas', d: 'Casi igual de altas que de anchas, con esquinas.' },
  redonda: { n: 'Redondas', d: 'Círculos: suavizan las caras con ángulos.' },
  ovalada: { n: 'Ovaladas', d: 'Redondeadas pero más anchas que altas.' },
  aviador: { n: 'Aviador', d: 'Forma de gota, con puente doble.' },
  wayfarer: { n: 'Wayfarer', d: 'Clásicas de pasta, más anchas arriba que abajo.' },
  browline: { n: 'Browline (clubmaster)', d: 'Gruesas arriba como una ceja y finas abajo.' },
};
function Gafas({ q, k, sol }) {
  const { g, yO } = q;
  const ex = g.cw * 0.2, mx = 100 + g.cw / 2 - 1;
  const marco = '#1B1B1B', vidrio = sol ? '#232A31' : '#CFE3F0', op = sol ? 0.88 : 0.3;
  const lente = (cx) => {
    switch (k) {
      case 'rectangular': return { d: `M${cx - 15} ${yO - 8} h30 a3 3 0 0 1 3 3 v10 a3 3 0 0 1 -3 3 h-30 a3 3 0 0 1 -3 -3 v-10 a3 3 0 0 1 3 -3Z`, w: 17 };
      case 'cuadrada': return { d: `M${cx - 13} ${yO - 11} h26 a4 4 0 0 1 4 4 v16 a4 4 0 0 1 -4 4 h-26 a4 4 0 0 1 -4 -4 v-16 a4 4 0 0 1 4 -4Z`, w: 16 };
      case 'redonda': return { d: `M${cx - 13} ${yO} a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0Z`, w: 13 };
      case 'ovalada': return { d: `M${cx - 15} ${yO} a15 10.5 0 1 0 30 0 a15 10.5 0 1 0 -30 0Z`, w: 15 };
      case 'aviador': { const s = cx < 100 ? -1 : 1; return { d: `M${cx - 15 * s} ${yO - 9} L${cx + 15 * s} ${yO - 10} Q${cx + 17 * s} ${yO + 6} ${cx + 4 * s} ${yO + 13} Q${cx - 12 * s} ${yO + 16} ${cx - 15 * s} ${yO + 2}Z`, w: 16 }; }
      case 'wayfarer': { const s = cx < 100 ? -1 : 1; return { d: `M${cx - 15 * s} ${yO - 9} L${cx + 17 * s} ${yO - 11} L${cx + 14 * s} ${yO + 9} Q${cx} ${yO + 12} ${cx - 13 * s} ${yO + 8}Z`, w: 17 }; }
      case 'browline': return { d: `M${cx - 14} ${yO - 4} a14 11 0 0 0 28 0 Z`, w: 15, brow: `M${cx - 16} ${yO - 10} Q${cx} ${yO - 14} ${cx + 16} ${yO - 10} L${cx + 16} ${yO - 4} L${cx - 16} ${yO - 4}Z` };
      default: return { d: '', w: 14 };
    }
  };
  const L = lente(100 - ex), R = lente(100 + ex);
  const grosor = k === 'wayfarer' || k === 'cuadrada' ? 3.2 : k === 'aviador' || k === 'browline' ? 1.6 : 2.2;
  return (
    <G>
      <Path d={`M${100 - ex - L.w} ${yO - 4} L${100 - mx + 100 + 1} ${yO - 6}`} stroke={marco} strokeWidth={2} />
      <Path d={`M${100 + ex + R.w} ${yO - 4} L${mx - 1} ${yO - 6}`} stroke={marco} strokeWidth={2} />
      {[L, R].map((x, i) => <Path key={i} d={x.d} fill={vidrio} fillOpacity={op} stroke={marco} strokeWidth={grosor} strokeLinejoin="round" />)}
      {L.brow ? <G><Path d={L.brow} fill={marco} /><Path d={R.brow} fill={marco} /></G> : null}
      <Path d={`M${100 - ex + L.w - 2} ${yO - 4} Q100 ${yO - 9} ${100 + ex - R.w + 2} ${yO - 4}`} stroke={marco} strokeWidth={2.2} fill="none" />
      {k === 'aviador' ? <Path d={`M${100 - ex + 12} ${yO - 10} L${100 + ex - 12} ${yO - 10}`} stroke={marco} strokeWidth={1.4} /> : null}
      {sol ? <G opacity={0.35}><Path d={`M${100 - ex - 8} ${yO - 4} l6 -4`} stroke="#fff" strokeWidth={2} strokeLinecap="round" /><Path d={`M${100 + ex - 8} ${yO - 4} l6 -4`} stroke="#fff" strokeWidth={2} strokeLinecap="round" /></G> : null}
    </G>
  );
}
// 🧢 Gorras y gorros
export const GORROS = {
  gorra: { n: 'Gorra de béisbol (visera curva)', como: 'Recta, con la visera hacia adelante y un poco hacia abajo. Ajústala atrás para que no apriete ni quede flotando.' },
  plana: { n: 'Gorra de visera plana (snapback)', como: 'Recta y alta, sin bajarla hasta las cejas. La visera derecha, no de lado.' },
  'beanie-doblado': { n: 'Beanie doblado', como: 'Dobla el borde dos veces y póntelo a dos dedos arriba de las cejas. Con mucho frío, que tape las orejas.' },
  'beanie-caida': { n: 'Beanie con caída (slouchy)', como: 'Déjalo un poco suelto atrás, con el borde arriba de las cejas.' },
  bucket: { n: 'Gorro pescador (bucket)', como: 'Recto, dejando ver un poco la frente. Es para lo casual y el calor.' },
  fedora: { n: 'Sombrero (fedora)', como: 'Un poco hacia atrás se ve relajado; derecho, más formal. Quítatelo en lugares cerrados.' },
};
function Gorro({ q, k }) {
  const { g, y0, yF } = q;
  const rx = g.fw / 2 + 5;
  const sombra = (c) => oscurecer(c, 0.72);
  switch (k) {
    case 'gorra': { const c = '#2D3E50'; return <G><Path d={`M${100 - rx} ${yF + 2} C${100 - rx} ${y0 - 22} ${100 + rx} ${y0 - 22} ${100 + rx} ${yF + 2}Z`} fill={c} /><Path d={`M100 ${y0 - 14} L100 ${yF}`} stroke={sombra(c)} strokeWidth={1.2} /><Path d={`M${100 - rx * 0.55} ${y0 - 8} Q${100 - rx * 0.4} ${yF - 6} ${100 - rx * 0.45} ${yF + 1}`} stroke={sombra(c)} strokeWidth={1} fill="none" /><Path d={`M${100 + rx * 0.55} ${y0 - 8} Q${100 + rx * 0.4} ${yF - 6} ${100 + rx * 0.45} ${yF + 1}`} stroke={sombra(c)} strokeWidth={1} fill="none" /><Circle cx={100} cy={y0 - 15} r={2.5} fill={sombra(c)} /><Path d={`M${100 - rx + 4} ${yF + 1} Q100 ${yF + 22} ${100 + rx - 4} ${yF + 1} Q100 ${yF + 9} ${100 - rx + 4} ${yF + 1}Z`} fill={sombra(c)} /></G>; }
    case 'plana': { const c = '#1E1E22'; return <G><Path d={`M${100 - rx} ${yF + 2} L${100 - rx + 2} ${y0 - 6} Q100 ${y0 - 26} ${100 + rx - 2} ${y0 - 6} L${100 + rx} ${yF + 2}Z`} fill={c} /><Path d={`M100 ${y0 - 16} L100 ${yF}`} stroke="#000" strokeOpacity={0.4} strokeWidth={1.2} /><Rect x={100 - rx - 4} y={yF} width={rx * 2 + 8} height={7} rx={2} fill="#0E0E10" /><Rect x={100 - 9} y={y0 - 2} width={18} height={8} rx={1.5} fill="#C9A227" opacity={0.9} /></G>; }
    case 'beanie-doblado': { const c = '#3B3E45'; return <G><Path d={`M${100 - rx - 1} ${yF + 8} C${100 - rx - 1} ${y0 - 20} ${100 + rx + 1} ${y0 - 20} ${100 + rx + 1} ${yF + 8}Z`} fill={c} /><Rect x={100 - rx - 3} y={yF - 4} width={rx * 2 + 6} height={14} rx={4} fill={sombra(c)} />{Array.from({ length: 11 }).map((_, i) => <Line key={i} x1={100 - rx + 2 + i * ((rx * 2 - 4) / 10)} y1={yF - 2} x2={100 - rx + 2 + i * ((rx * 2 - 4) / 10)} y2={yF + 8} stroke={c} strokeWidth={1.2} />)}</G>; }
    case 'beanie-caida': { const c = '#6B5446'; return <G><Path d={`M${100 - rx - 1} ${yF + 6} C${100 - rx - 4} ${y0 - 26} ${100 + rx * 0.6} ${y0 - 40} ${100 + rx + 10} ${y0 - 14} C${100 + rx + 12} ${y0 - 4} ${100 + rx + 2} ${yF - 6} ${100 + rx + 1} ${yF + 6}Z`} fill={c} /><Rect x={100 - rx - 2} y={yF - 1} width={rx * 2 + 4} height={8} rx={3} fill={sombra(c)} /></G>; }
    case 'bucket': { const c = '#B9A57E'; return <G><Path d={`M${100 - rx + 2} ${yF + 2} C${100 - rx + 2} ${y0 - 16} ${100 + rx - 2} ${y0 - 16} ${100 + rx - 2} ${yF + 2}Z`} fill={c} /><Path d={`M${100 - rx + 1} ${yF - 2} L${100 + rx - 1} ${yF - 2} L${100 + rx + 16} ${yF + 16} Q100 ${yF + 22} ${100 - rx - 16} ${yF + 16}Z`} fill={sombra(c)} />{[0, 1, 2].map((i) => <Path key={i} d={`M${100 - rx - 6 - i * 4} ${yF + 6 + i * 4} Q100 ${yF + 11 + i * 4} ${100 + rx + 6 + i * 4} ${yF + 6 + i * 4}`} stroke={c} strokeWidth={0.9} fill="none" />)}</G>; }
    case 'fedora': { const c = '#5B4636'; return <G><Ellipse cx={100} cy={yF + 1} rx={rx + 26} ry={7} fill={sombra(c)} /><Path d={`M${100 - rx + 3} ${yF} L${100 - rx + 6} ${y0 - 14} Q${100 - 14} ${y0 - 26} 100 ${y0 - 18} Q${100 + 14} ${y0 - 26} ${100 + rx - 6} ${y0 - 14} L${100 + rx - 3} ${yF}Z`} fill={c} /><Rect x={100 - rx + 3} y={yF - 9} width={rx * 2 - 6} height={7} fill="#2B211A" /></G>; }
    default: return null;
  }
}
// ↓ Dirección del pelo de la barba (para afeitarse)
function Flechas({ q, pulso }) {
  const { g, yC, yJ, yM, yB } = q;
  const o = 3 * pulso;
  const f = (x, y1, y2, k) => <G key={k}><Line x1={x} y1={y1 + o} x2={x} y2={y2 + o} stroke={C.accent} strokeWidth={2.6} strokeLinecap="round" /><Path d={`M${x - 4} ${y2 - 5 + o} L${x} ${y2 + o} L${x + 4} ${y2 - 5 + o}`} stroke={C.accent} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></G>;
  const up = (x, y1, y2, k) => <G key={k}><Line x1={x} y1={y1 - o} x2={x} y2={y2 - o} stroke="#2E7BC4" strokeWidth={2.6} strokeLinecap="round" /><Path d={`M${x - 4} ${y2 + 5 - o} L${x} ${y2 - o} L${x + 4} ${y2 + 5 - o}`} stroke="#2E7BC4" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></G>;
  return <G>{f(100 - g.cw * 0.33, yC + 4, yJ - 4, 'a')}{f(100 + g.cw * 0.33, yC + 4, yJ - 4, 'b')}{f(100, yM + 6, yB - 6, 'c')}{up(100 - 16, 232, yB + 14, 'd')}{up(100 + 16, 232, yB + 14, 'e')}</G>;
}
// Línea del cuello de la barba: un dedo arriba de la manzana de Adán
function LineaCuello({ q }) {
  const { g, yB, yJ } = q;
  return (
    <G>
      <Path d={`M${100 - g.jw / 2 + 4} ${yJ + 10} Q100 ${yB + 20} ${100 + g.jw / 2 - 4} ${yJ + 10}`} stroke="#FFFFFF" strokeWidth={2.6} strokeDasharray="5 4" fill="none" />
</G>
  );
}

const oscurecer = (h, f) => { const n = parseInt(h.slice(1), 16); const c = (x) => Math.max(0, Math.round(x * f)).toString(16).padStart(2, '0'); return '#' + c((n >> 16) & 255) + c((n >> 8) & 255) + c(n & 255); };
export function Cara({ forma = 'ovalada', barba, corte, size = 160, entradas, medidas = 0, fondo, gafas, sol, gorro, flechas, cuello }) {
  const q = geo(forma);
  const pm = getPerfilMuneco() || {};
  const piel = pm.piel || '#C68E62', pelo = pm.colorPelo || '#1E1611';
  const sombra = oscurecer(piel, 0.82);
  const { g, y0, yB, yF, yC, yJ, yO, yM, yN } = q;
  const ex = g.cw * 0.2;
  const L = (v, a, b) => Math.max(0, Math.min(1, v * 4 - a));
  return (
    <Svg width={size} height={size * 1.2} viewBox="0 0 200 240">
      {fondo ? <Circle cx={100} cy={128} r={98} fill={fondo} /> : null}
      <Rect x={100 - g.jw * 0.27} y={yJ - 10} width={g.jw * 0.54} height={240 - yJ + 10} fill={sombra} />
      <Path d={`M${100 - g.jw * 0.27 - 30} 240 Q100 ${yB + 18} ${100 + g.jw * 0.27 + 30} 240Z`} fill="#3A4656" />
      <Ellipse cx={100 - g.cw / 2 - 1} cy={yO + 6} rx={7} ry={13} fill={sombra} />
      <Ellipse cx={100 + g.cw / 2 + 1} cy={yO + 6} rx={7} ry={13} fill={sombra} />
      <Path d={crPath(q.cara)} fill={piel} />
      <Path d={`M${100 - ex - 11} ${yO - 11} Q${100 - ex} ${yO - 15} ${100 - ex + 10} ${yO - 11}`} stroke={pelo} strokeWidth={3} strokeLinecap="round" fill="none" />
      <Path d={`M${100 + ex - 10} ${yO - 11} Q${100 + ex} ${yO - 15} ${100 + ex + 11} ${yO - 11}`} stroke={pelo} strokeWidth={3} strokeLinecap="round" fill="none" />
      <Ellipse cx={100 - ex} cy={yO} rx={5.5} ry={3.6} fill="#fff" /><Circle cx={100 - ex} cy={yO} r={2.6} fill="#2B1D14" />
      <Ellipse cx={100 + ex} cy={yO} rx={5.5} ry={3.6} fill="#fff" /><Circle cx={100 + ex} cy={yO} r={2.6} fill="#2B1D14" />
      <Path d={`M98 ${yO + 6} L95 ${yN} Q100 ${yN + 4} 105 ${yN}`} stroke={sombra} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <Barba q={q} k={barba} color={pelo} />
      <Path d={`M${100 - 11} ${yM - 2} Q100 ${yM + 4} ${100 + 11} ${yM - 2}`} stroke={oscurecer(piel, 0.6)} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <Pelo q={q} k={corte} color={pelo} entradas={entradas} />
      {gafas ? <Gafas q={q} k={gafas} sol={sol} /> : null}
      {gorro ? <Gorro q={q} k={gorro} /> : null}
      {flechas ? <Flechas q={q} pulso={flechas} /> : null}
      {cuello ? <LineaCuello q={q} /> : null}
      {medidas > 0 ? (
        <G>
          {[[yF, g.fw, 'Frente'], [yC, g.cw, 'Pómulos'], [yJ, g.jw, 'Mandíbula']].map(([y, w, n], i) => {
            const p = L(medidas, i, 0);
            return p > 0 ? <G key={n} opacity={p}><Line x1={100 - (w / 2) * p} y1={y} x2={100 + (w / 2) * p} y2={y} stroke={C.accent} strokeWidth={2.4} strokeLinecap="round" /><SvgText x={197} y={y - 4} fill={C.accent} fontSize={11} fontWeight="700" textAnchor="end">{n}</SvgText></G> : null;
          })}
          {L(medidas, 3, 0) > 0 ? <G opacity={L(medidas, 3, 0)}><Line x1={28} y1={y0} x2={28} y2={y0 + (yB - y0) * L(medidas, 3, 0)} stroke={C.accent} strokeWidth={2.4} strokeLinecap="round" /><SvgText x={4} y={y0 - 6} fill={C.accent} fontSize={11} fontWeight="700">Largo</SvgText></G> : null}
        </G>
      ) : null}
    </Svg>
  );
}
// Cara con las medidas que se dibujan solas
function CaraMedida({ forma, size }) {
  const a = useRef(new Animated.Value(0)).current;
  const [v, setV] = useState(0);
  useEffect(() => {
    a.setValue(0);
    const id = a.addListener(({ value }) => setV(value));
    Animated.timing(a, { toValue: 1, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
    return () => a.removeListener(id);
  }, [forma]);
  return <Cara forma={forma} barba="ninguna" corte="buzz" size={size} medidas={Math.max(0.001, v)} />;
}

// ---------- Recomendaciones según la cara y el pelo ----------
export function recomendar({ forma, pelo = 'liso', densidad = 'media', entradas = false }) {
  const F = FORMAS[forma] || FORMAS.ovalada;
  let barbas = [...F.barbas];
  if (densidad === 'poca') barbas = [...barbas.filter((b) => ['sombra', 'candado', 'chivo', 'bigote'].includes(b)), 'sombra', 'candado', 'chivo'].filter((x, i, l) => l.indexOf(x) === i).slice(0, 3);
  let cortes = ['rizado', 'afro'].includes(pelo) ? [...F.rizos] : [...F.cortes];
  if (pelo === 'ondulado' && !cortes.includes('textura')) cortes = [cortes[0], 'textura', cortes[1]];
  const notas = [];
  if (entradas) {
    cortes = cortes.map((c) => (c === 'pompadour' || c === 'lados-medianos' ? 'textura' : c)).filter((x, i, l) => l.indexOf(x) === i);
    if (cortes.length < 3) cortes.push('buzz', 'crew');
    cortes = cortes.filter((x, i, l) => l.indexOf(x) === i).slice(0, 3);
    notas.push('Con entradas, lo mejor es el pelo hacia adelante o corto parejo. Evita peinarte hacia atrás: deja las entradas a la vista.');
  }
  if (densidad === 'poca') notas.push('Si tu barba crece con huecos, los estilos cortos (sombra, candado) se ven más parejos. Si quieres barba completa, déjala crecer 4 a 6 semanas sin recortar antes de decidir.');
  if (pelo === 'rizado' || pelo === 'afro') notas.push('Para pelo rizado o afro, pídele al barbero que corte en seco o con el rizo natural, para ver bien el largo final.');
  return { barbas: barbas.map((k) => ({ k, ...BARBAS[k] })), cortes: cortes.map((k) => ({ k, ...CORTES[k] })), evitar: F.evitar, notas };
}

// ---------- Ponerle el estilo al muñeco ----------
async function alMuneco(cambios) {
  let a = {};
  try { a = JSON.parse((await AsyncStorage.getItem('ajustes')) || '{}'); } catch (e) {}
  const p = { ...(a.perfil || getPerfilMuneco() || {}), ...cambios };
  await AsyncStorage.setItem('ajustes', JSON.stringify({ ...a, perfil: p }));
  setPerfilMuneco(p);
}

// ---------- Tarjeta de un estilo (barba o corte) ----------
function Estilo({ x, tipo, forma, otro, entradas, i }) {
  const [hecho, setHecho] = useState(false);
  const [es, setEs] = useState(false);
  return (
    <FadeIn delay={i * 90} style={[card, { width: W * 0.78, padding: 14, marginRight: 12 }]}>
      <View style={{ alignItems: 'center' }}>
        <Cara forma={forma} barba={tipo === 'barba' ? x.k : otro} corte={tipo === 'corte' ? x.k : otro} entradas={entradas} size={150} fondo={C.chip} />
      </View>
      {i === 0 ? <Text style={{ color: C.good, fontWeight: '800', fontSize: 12, marginTop: 6 }}>LA MEJOR PARA TI</Text> : null}
      <Text style={[T.h3, { marginTop: i === 0 ? 2 : 6 }]}>{x.n}</Text>
      <Text style={[T.body, { marginTop: 4 }]}>{x.por}</Text>
      <Text style={[T.label, { marginTop: 10 }]}>Qué decirle al barbero</Text>
      <View style={{ backgroundColor: C.bg, borderRadius: 10, padding: 10, marginTop: 4, borderWidth: 1, borderColor: C.line }}>
        <Text selectable style={{ color: C.ink, fontSize: 14 }}>{es ? x.es : x.en}</Text>
        <Press onPress={() => setEs(!es)}><Text selectable={false} style={{ color: C.accent, fontWeight: '700', fontSize: 12, marginTop: 6 }}>{es ? 'Ver en inglés' : 'Ver en español'}</Text></Press>
      </View>
      <Text style={[T.label, { marginTop: 10 }]}>Cómo mantenerlo</Text>
      <Text style={[T.small, { marginTop: 2 }]}>{x.cuidado}</Text>
      <Button title={hecho ? 'Listo: tu muñeco ya lo tiene' : 'Ponérselo a mi muñeco'} kind="light" disabled={hecho} onPress={async () => { await alMuneco(tipo === 'barba' ? { barba: x.m } : { pelo: x.m }); setHecho(true); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }} style={{ marginTop: 10 }} />
    </FadeIn>
  );
}

// ---------- Escaneo animado sobre la selfie ----------
const PASOS_ANALISIS = ['Midiendo tu frente…', 'Midiendo tus pómulos…', 'Midiendo tu mandíbula…', 'Viendo el largo de tu cara…', 'Revisando tu tipo de pelo…', 'Eligiendo tus estilos…'];
function Escaneando({ uri }) {
  const a = useRef(new Animated.Value(0)).current;
  const [p, setP] = useState(0);
  const lado = W - 80;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.timing(a, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true })]));
    l.start();
    const id = setInterval(() => setP((x) => Math.min(PASOS_ANALISIS.length - 1, x + 1)), 1400);
    return () => { l.stop(); clearInterval(id); };
  }, []);
  return (
    <View style={{ alignItems: 'center', marginTop: 16 }}>
      <View style={{ width: lado, height: lado * 1.2, borderRadius: 20, overflow: 'hidden', backgroundColor: '#000' }}>
        <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        <Animated.View style={{ position: 'absolute', left: 0, right: 0, height: 3, backgroundColor: C.accent, shadowColor: C.accent, shadowOpacity: 1, shadowRadius: 10, elevation: 6, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [10, lado * 1.2 - 12] }) }] }} />
        {[[0.18, 0.12], [0.82, 0.12], [0.18, 0.88], [0.82, 0.88]].map(([x, y], i) => <View key={i} style={{ position: 'absolute', left: lado * x - 14, top: lado * 1.2 * y - 14, width: 28, height: 28, borderColor: '#fff', borderTopWidth: y < 0.5 ? 3 : 0, borderBottomWidth: y > 0.5 ? 3 : 0, borderLeftWidth: x < 0.5 ? 3 : 0, borderRightWidth: x > 0.5 ? 3 : 0 }} />)}
      </View>
      <FadeIn key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}><ActivityIndicator color={C.accent} /><Text style={T.body}>{PASOS_ANALISIS[p]}</Text></FadeIn>
    </View>
  );
}

// ---------- Desfile de formas en la portada ----------
function Desfile() {
  const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI((x) => (x + 1) % ORDEN_FORMAS.length), 1600); return () => clearInterval(id); }, []);
  const f = ORDEN_FORMAS[i];
  const r = recomendar({ forma: f });
  return (
    <FadeIn key={f} style={{ alignItems: 'center' }}>
      <Cara forma={f} barba={r.barbas[0].k} corte={r.cortes[0].k} size={170} fondo={C.chip} />
      <Text style={[T.small, { marginTop: 4 }]}>Cara {FORMAS[f].n.toLowerCase()}: {r.barbas[0].n.toLowerCase()} y {r.cortes[0].n.toLowerCase()}</Text>
    </FadeIn>
  );
}

// ---------- Pantalla principal ----------
export function BarbaCorte({ visible, onClose, inicial }) {
  const [paso, setPaso] = useState(inicial ? 'resultado' : 'inicio'); // inicio | analizando | resultado | elegir
  const [uri, setUri] = useState(null);
  const [r, setR] = useState(inicial || null); // { forma, segunda, rasgos, pelo, entradas, densidad, nota }
  const [error, setError] = useState('');
  useEffect(() => {
    if (!visible) return;
    setError('');
    leer(K_BARBA, null).then((g) => { if (g && g.forma) { setR(g); setPaso('resultado'); } else setPaso('inicio'); });
  }, [visible]);
  const poner = (n) => { setR(n); guardar(K_BARBA, n).catch(() => {}); };
  const rec = useMemo(() => (r ? recomendar(r) : null), [r]);

  const foto = async (desde) => {
    setError('');
    if (!(await leerClave())) { setError('Para analizar la foto, conecta la IA en la pestaña IA. Mientras tanto puedes elegir tu forma de cara tú mismo.'); return; }
    const u = await tomarFoto(desde);
    if (!u) return;
    setUri(u); setPaso('analizando');
    try {
      const img = await achicar(u, 800, true);
      const d = await analizarCara(img.base64);
      poner({ ...d, fecha: Date.now() }); setPaso('resultado');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) { setError('No pude analizar la foto. Tómala de frente, con buena luz y sin gorra ni lentes oscuros.'); setPaso('inicio'); }
  };

  const F = r ? FORMAS[r.forma] : null;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>Barba y corte</Text></FadeIn>

        {paso === 'inicio' ? (
          <>
            <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>Cada forma de cara tiene barbas y cortes que la hacen ver mejor. Tómate una selfie y la IA mide tu cara y te dice qué te favorece, con dibujos y lo que tienes que decirle al barbero.</Text></FadeIn>
            <FadeIn delay={120} style={[card, { padding: 16, marginTop: 14, alignItems: 'center' }]}><Desfile /></FadeIn>
            <FadeIn delay={180} style={[card, { padding: 14, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}>
              <Text style={T.h3}>Para una buena foto</Text>
              {['De frente, mirando a la cámara, con la cara relajada.', 'Con buena luz de frente (una ventana delante de ti).', 'Sin gorra, sin lentes oscuros y con el pelo fuera de la frente si puedes.'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>{i + 1}.  {t}</Text>)}
            </FadeIn>
            <Button title="Tomarme una selfie" onPress={() => foto('selfie')} style={{ marginTop: 14 }} />
            <Button title="Elegir una foto" kind="light" onPress={() => foto('galeria')} style={{ marginTop: 8 }} />
            <Button title="Elegir mi forma de cara yo mismo" kind="light" onPress={() => setPaso('elegir')} style={{ marginTop: 8 }} />
            {error ? <Text style={[T.body, { color: C.bad, marginTop: 12 }]}>{error}</Text> : null}
          </>
        ) : null}

        {paso === 'analizando' && uri ? <Escaneando uri={uri} /> : null}

        {paso === 'elegir' ? (
          <>
            <FadeIn style={[card, { padding: 14, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}>
              <Text style={T.h3}>¿Cómo saber tu forma?</Text>
              {['Ponte frente al espejo con el pelo hacia atrás.', 'Fíjate qué es más ancho: la frente, los pómulos o la mandíbula.', 'Mira si tu cara es mucho más larga que ancha, o casi igual.', 'Mira la barbilla: ¿es fina, redondeada o cuadrada?', 'Elige abajo la que más se parezca.'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>{i + 1}.  {t}</Text>)}
            </FadeIn>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 8 }}>
              {ORDEN_FORMAS.map((f, i) => (
                <FadeIn key={f} delay={i * 50} style={{ width: (W - 52) / 2, marginTop: 10 }}>
                  <Press onPress={() => { Haptics.selectionAsync().catch(() => {}); poner({ forma: f, segunda: null, rasgos: '', pelo: (r && r.pelo) || 'liso', entradas: !!(r && r.entradas), densidad: (r && r.densidad) || 'media', nota: '', manual: true, fecha: Date.now() }); setPaso('resultado'); }} style={[card, { padding: 10, alignItems: 'center' }]}>
                    <Cara forma={f} barba="ninguna" corte="buzz" size={110} />
                    <Text style={[T.h3, { marginTop: 4 }]}>{FORMAS[f].n}</Text>
                    <Text style={[T.small, { textAlign: 'center' }]} numberOfLines={3}>{FORMAS[f].desc}</Text>
                  </Press>
                </FadeIn>
              ))}
            </View>
          </>
        ) : null}

        {paso === 'resultado' && r && F && rec ? (
          <>
            <FadeIn key={r.forma} delay={60} style={[card, { padding: 16, marginTop: 12 }]}>
              <Text style={T.small}>Tu cara es</Text>
              <Text style={{ fontSize: 30, fontWeight: '800', color: C.ink }}>{F.n}</Text>
              <View style={{ alignItems: 'center', marginTop: 6 }}><CaraMedida forma={r.forma} size={190} /></View>
              <Text style={[T.body, { marginTop: 8 }]}>{r.rasgos || F.desc}</Text>
              {r.segunda ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 8 }}>
                  <Text style={T.small}>También se parece a: </Text>
                  <Chip label={FORMAS[r.segunda].n} onPress={() => poner({ ...r, forma: r.segunda, segunda: r.forma })} />
                </View>
              ) : null}
              <View style={{ marginTop: 10, padding: 12, borderRadius: 12, backgroundColor: C.tip, borderWidth: 1, borderColor: C.tipLine }}>
                <Text style={{ color: C.ink, fontWeight: '700' }}>La idea para tu cara</Text>
                <Text style={[T.body, { marginTop: 2 }]}>{F.meta}</Text>
              </View>
            </FadeIn>

            <FadeIn delay={120} style={[card, { padding: 14, marginTop: 12 }]}>
              <Text style={T.h3}>Tu pelo y tu barba</Text>
              <Text style={T.small}>Corrige si algo no es así: las recomendaciones cambian.</Text>
              <Text style={[T.label, { marginTop: 8 }]}>Tipo de pelo</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{[['liso', 'Liso'], ['ondulado', 'Ondulado'], ['rizado', 'Rizado'], ['afro', 'Afro']].map(([k, n]) => <Chip key={k} label={n} active={r.pelo === k} onPress={() => poner({ ...r, pelo: k })} />)}</View>
              <Text style={[T.label, { marginTop: 6 }]}>Tu barba crece</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{[['poca', 'Poca o con huecos'], ['media', 'Normal'], ['mucha', 'Mucha y tupida']].map(([k, n]) => <Chip key={k} label={n} active={r.densidad === k} onPress={() => poner({ ...r, densidad: k })} />)}</View>
              <Text style={[T.label, { marginTop: 6 }]}>Entradas</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{[[false, 'No tengo'], [true, 'Sí tengo']].map(([k, n]) => <Chip key={n} label={n} active={!!r.entradas === k} onPress={() => poner({ ...r, entradas: k })} />)}</View>
            </FadeIn>

            <FadeIn delay={180} style={[card, { padding: 16, marginTop: 12, alignItems: 'center' }]}>
              <Text style={[T.h3, { alignSelf: 'flex-start' }]}>Tu mejor combinación</Text>
              <FadeIn key={rec.barbas[0].k + rec.cortes[0].k + r.forma}><Cara forma={r.forma} barba={rec.barbas[0].k} corte={rec.cortes[0].k} entradas={r.entradas} size={200} fondo={C.chip} /></FadeIn>
              <Text style={[T.body, { marginTop: 6, textAlign: 'center', fontWeight: '700' }]}>{rec.barbas[0].n} + {rec.cortes[0].n}</Text>
            </FadeIn>

            <Text style={[T.h2, { marginTop: 20 }]}>Barbas que te favorecen</Text>
            <Text style={T.small}>Desliza para ver las 3.</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }} snapToInterval={W * 0.78 + 12} decelerationRate="fast">
              {rec.barbas.map((x, i) => <Estilo key={x.k + r.forma} x={x} i={i} tipo="barba" forma={r.forma} otro={rec.cortes[0].k} entradas={r.entradas} />)}
            </ScrollView>

            <Text style={[T.h2, { marginTop: 20 }]}>Cortes que te favorecen</Text>
            <Text style={T.small}>Desliza para ver los 3.</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }} snapToInterval={W * 0.78 + 12} decelerationRate="fast">
              {rec.cortes.map((x, i) => <Estilo key={x.k + r.forma + r.pelo} x={x} i={i} tipo="corte" forma={r.forma} otro={rec.barbas[0].k} entradas={r.entradas} />)}
            </ScrollView>

            <FadeIn delay={120} style={[card, { padding: 14, marginTop: 16 }]}>
              <Text style={[T.h3, { color: C.bad }]}>Mejor evita</Text>
              {rec.evitar.map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>×  {t}</Text>)}
            </FadeIn>
            {rec.notas.length || r.nota ? (
              <FadeIn delay={160} style={[card, { padding: 14, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}>
                <Text style={T.h3}>Para ti</Text>
                {r.nota ? <Text style={[T.body, { marginTop: 4 }]}>{r.nota}</Text> : null}
                {rec.notas.map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>{t}</Text>)}
              </FadeIn>
            ) : null}
            <FadeIn delay={200} style={[card, { padding: 14, marginTop: 12 }]}>
              <Text style={T.h3}>En la barbería</Text>
              {['Lleva una foto del estilo y enséñasela al barbero antes de empezar.', 'Di los números del peine (por ejemplo "a #2 on the sides"): es la forma más clara de pedir el largo.', 'Si no estás seguro, pide que corte un poco menos: siempre se puede cortar más después.', 'Pide que te marquen la línea del cuello y de las mejillas de la barba: es lo que más cambia cómo se ve.'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>{i + 1}.  {t}</Text>)}
            </FadeIn>
            <Button title="Tomarme otra selfie" kind="light" onPress={() => setPaso('inicio')} style={{ marginTop: 14 }} />
            <Button title="Cambiar mi forma de cara" kind="light" onPress={() => setPaso('elegir')} style={{ marginTop: 8 }} />
          </>
        ) : null}
      </ScrollView>
    </Modal>
  );
}

// ======================= 👓 Gafas y 🧢 gorras según tu cara =======================
const GAFAS_FORMA = {
  ovalada: { si: ['wayfarer', 'aviador', 'rectangular'], por: 'Tu cara es equilibrada: casi todas las monturas te quedan. Las que tienen ángulos le dan más carácter.', no: ['redonda', 'Monturas muy grandes o muy pequeñas: rompen el equilibrio de tu cara.'] },
  redonda: { si: ['rectangular', 'wayfarer', 'cuadrada'], por: 'Las líneas rectas y las esquinas contrastan con tu cara redonda y la hacen ver más definida.', no: ['redonda', 'Las redondas repiten la forma de tu cara y la redondean más.'] },
  cuadrada: { si: ['redonda', 'ovalada', 'aviador'], por: 'Las formas redondeadas suavizan una mandíbula marcada.', no: ['cuadrada', 'Las cuadradas y muy angulosas exageran los ángulos de tu cara.'] },
  alargada: { si: ['cuadrada', 'aviador', 'wayfarer'], por: 'Las monturas altas y anchas cortan el largo de la cara y le dan ancho.', no: ['rectangular', 'Las rectangulares estrechas alargan todavía más la cara.'] },
  corazon: { si: ['aviador', 'ovalada', 'redonda'], por: 'Las que son más anchas abajo, o ligeras, equilibran una frente ancha y una barbilla fina.', no: ['browline', 'Las gruesas o decoradas arriba ensanchan más la frente.'] },
  diamante: { si: ['browline', 'ovalada', 'redonda'], por: 'Las que marcan la parte de arriba dan ancho a la frente y suavizan los pómulos.', no: ['rectangular', 'Las estrechas y pequeñas hacen ver los pómulos más anchos.'] },
  triangulo: { si: ['browline', 'aviador', 'wayfarer'], por: 'Las que son más anchas o marcadas arriba equilibran una mandíbula ancha.', no: ['redonda', 'Las pequeñas y redondas dejan la mandíbula como lo más ancho.'] },
};
const GORROS_FORMA = {
  ovalada: { si: ['gorra', 'beanie-doblado', 'fedora'], por: 'Casi todo te queda bien: elige según tu estilo.', no: [null, 'Solo evita gorros muy grandes que te tapen la cara.'] },
  redonda: { si: ['plana', 'fedora', 'beanie-caida'], por: 'Necesitas altura arriba para alargar la cara: gorras altas y gorros con caída.', no: ['beanie-doblado', 'Los gorros pegados y redondos redondean más la cara.'] },
  cuadrada: { si: ['beanie-caida', 'gorra', 'fedora'], por: 'Las formas suaves y redondeadas suavizan una mandíbula marcada.', no: ['plana', 'Las gorras planas y cuadradas suman más ángulos.'] },
  alargada: { si: ['bucket', 'beanie-doblado', 'gorra'], por: 'Los gorros bajos que tapan parte de la frente acortan la cara.', no: ['fedora', 'Las copas altas alargan todavía más la cara.'] },
  corazon: { si: ['gorra', 'beanie-doblado', 'bucket'], por: 'Los gorros que tapan un poco la frente ancha la equilibran con la barbilla.', no: ['beanie-caida', 'Mucho volumen arriba ensancha más la frente.'] },
  diamante: { si: ['gorra', 'beanie-doblado', 'fedora'], por: 'Dar ancho arriba equilibra los pómulos.', no: ['beanie-caida', 'Los gorros altos hacen ver más los pómulos.'] },
  triangulo: { si: ['plana', 'beanie-caida', 'fedora'], por: 'El volumen arriba equilibra una mandíbula ancha.', no: ['bucket', 'Los gorros bajos que caen a los lados dejan la mandíbula como lo más ancho.'] },
};
function Tarjeta({ children, i, ancho = 0.7 }) {
  return <FadeIn delay={i * 90} style={[card, { width: W * ancho, padding: 14, marginRight: 12 }]}>{children}</FadeIn>;
}
export function GafasGorras({ visible, onClose, onAbrirBarba, inicial }) {
  const [r, setR] = useState(inicial || null);
  const [tab, setTab] = useState((inicial && inicial._tab) || 'gafas');
  const [sol, setSol] = useState(false);
  const [elegir, setElegir] = useState(false);
  useEffect(() => { if (visible) { setElegir(false); leer(K_BARBA, null).then((g) => { setR(g && g.forma ? g : null); }); } }, [visible]);
  const forma = r && r.forma;
  const rec = forma ? recomendar(r) : null;
  const barba = rec ? rec.barbas[0].k : 'sombra', corte = rec ? rec.cortes[0].k : 'crew';
  const G_ = forma ? GAFAS_FORMA[forma] : null, H_ = forma ? GORROS_FORMA[forma] : null;
  const poner = (f) => { const n = { ...(r || { pelo: 'liso', densidad: 'media', entradas: false }), forma: f, segunda: null, manual: true, fecha: Date.now() }; setR(n); guardar(K_BARBA, n).catch(() => {}); setElegir(false); Haptics.selectionAsync().catch(() => {}); };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>Gafas y gorras</Text></FadeIn>
        {!forma || elegir ? (
          <>
            <Text style={[T.body, { marginTop: 6 }]}>Para saber qué te favorece necesito la forma de tu cara. Hazte el análisis con una selfie en "Barba y corte", o elige tu forma aquí.</Text>
            {onAbrirBarba ? <Button title="Ir a Barba y corte" onPress={onAbrirBarba} style={{ marginTop: 12 }} /> : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 6 }}>
              {ORDEN_FORMAS.map((f, i) => (
                <FadeIn key={f} delay={i * 50} style={{ width: (W - 52) / 2, marginTop: 10 }}>
                  <Press onPress={() => poner(f)} style={[card, { padding: 10, alignItems: 'center', borderWidth: forma === f ? 2 : 1, borderColor: forma === f ? C.ink : C.line }]}>
                    <Cara forma={f} barba="ninguna" corte="buzz" size={100} />
                    <Text style={[T.h3, { marginTop: 4 }]}>{FORMAS[f].n}</Text>
                  </Press>
                </FadeIn>
              ))}
            </View>
          </>
        ) : (
          <>
            <Press onPress={() => setElegir(true)}><Text style={[T.body, { marginTop: 6 }]}>Para tu cara <Text style={{ fontWeight: '800' }}>{FORMAS[forma].n.toLowerCase()}</Text>. <Text style={{ color: C.accent, fontWeight: '700' }}>Cambiar</Text></Text></Press>
            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              <Chip label="Gafas" active={tab === 'gafas'} onPress={() => setTab('gafas')} />
              <Chip label="Gorras y gorros" active={tab === 'gorros'} onPress={() => setTab('gorros')} />
            </View>
            {tab === 'gafas' ? (
              <FadeIn key={'g' + forma}>
                <View style={{ flexDirection: 'row', marginTop: 6 }}>
                  <Chip label="Lentes de ver" active={!sol} onPress={() => setSol(false)} />
                  <Chip label="Gafas de sol" active={sol} onPress={() => setSol(true)} />
                </View>
                <View style={[card, { padding: 12, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={T.body}>{G_.por}</Text></View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }} snapToInterval={W * 0.7 + 12} decelerationRate="fast">
                  {G_.si.map((k, i) => (
                    <Tarjeta key={k + sol} i={i}>
                      <View style={{ alignItems: 'center' }}><Cara forma={forma} barba={barba} corte={corte} gafas={k} sol={sol} size={150} fondo={C.chip} entradas={r.entradas} /></View>
                      {i === 0 ? <Text style={{ color: C.good, fontWeight: '800', fontSize: 12, marginTop: 6 }}>LA MEJOR PARA TI</Text> : null}
                      <Text style={[T.h3, { marginTop: 2 }]}>{GAFAS[k].n}</Text>
                      <Text style={[T.small, { marginTop: 2 }]}>{GAFAS[k].d}</Text>
                    </Tarjeta>
                  ))}
                </ScrollView>
                <FadeIn delay={200} style={[card, { padding: 14, marginTop: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }]}>
                  <View style={{ opacity: 0.6 }}><Cara forma={forma} barba={barba} corte={corte} gafas={G_.no[0]} sol={sol} size={80} /></View>
                  <View style={{ flex: 1 }}><Text style={[T.h3, { color: C.bad }]}>Mejor evita: {GAFAS[G_.no[0]].n.toLowerCase()}</Text><Text style={[T.small, { marginTop: 2 }]}>{G_.no[1]}</Text></View>
                </FadeIn>
                <FadeIn delay={240} style={[card, { padding: 14, marginTop: 12 }]}>
                  <Text style={T.h3}>{sol ? 'Para elegir gafas de sol' : 'Para elegir lentes'}</Text>
                  {(sol ? ['Que tengan protección UV 400 (lo dice la etiqueta): unas oscuras sin UV dañan más los ojos.', 'Lentes polarizados quitan los reflejos: buenos para manejar y en la nieve.', 'Negro y carey (café) van con todo. Los colores, para lo casual.', 'Que la parte de arriba quede cerca de la línea de tus cejas.'] : ['Tus cejas deben verse un poco por encima de la montura.', 'El ancho de la montura, igual al ancho de tu cara a la altura de los ojos.', 'Tus ojos, en el centro de cada lente.', 'Que no se te caigan al mirar hacia abajo ni te aprieten detrás de las orejas.']).map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
                </FadeIn>
              </FadeIn>
            ) : (
              <FadeIn key={'h' + forma}>
                <View style={[card, { padding: 12, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={T.body}>{H_.por}</Text></View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }} snapToInterval={W * 0.7 + 12} decelerationRate="fast">
                  {H_.si.map((k, i) => (
                    <Tarjeta key={k} i={i}>
                      <View style={{ alignItems: 'center' }}><Cara forma={forma} barba={barba} corte="crew" gorro={k} size={150} fondo={C.chip} /></View>
                      {i === 0 ? <Text style={{ color: C.good, fontWeight: '800', fontSize: 12, marginTop: 6 }}>LA MEJOR PARA TI</Text> : null}
                      <Text style={[T.h3, { marginTop: 2 }]}>{GORROS[k].n}</Text>
                      <Text style={[T.label, { marginTop: 8 }]}>Cómo ponértela</Text>
                      <Text style={[T.small, { marginTop: 2 }]}>{GORROS[k].como}</Text>
                    </Tarjeta>
                  ))}
                </ScrollView>
                <FadeIn delay={200} style={[card, { padding: 14, marginTop: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }]}>
                  {H_.no[0] ? <View style={{ opacity: 0.6 }}><Cara forma={forma} barba={barba} corte="crew" gorro={H_.no[0]} size={80} /></View> : null}
                  <View style={{ flex: 1 }}><Text style={[T.h3, { color: C.bad }]}>{H_.no[0] ? 'Mejor evita: ' + GORROS[H_.no[0]].n.split(' (')[0].toLowerCase() : 'Mejor evita'}</Text><Text style={[T.small, { marginTop: 2 }]}>{H_.no[1]}</Text></View>
                </FadeIn>
                <FadeIn delay={240} style={[card, { padding: 14, marginTop: 12 }]}>
                  <Text style={T.h3}>Bueno saber</Text>
                  {['La gorra es para lo casual: no la uses con blazer ni en una entrevista.', 'Quítate la gorra o el sombrero en la mesa, en la iglesia y en lugares formales.', 'El color del gorro, mejor neutro (negro, gris, marino, café) o que repita un color de tu outfit.', 'En frío fuerte, el beanie debe tapar las orejas: por ahí se pierde mucho calor.'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
                </FadeIn>
              </FadeIn>
            )}
          </>
        )}
      </ScrollView>
    </Modal>
  );
}
