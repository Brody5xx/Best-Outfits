// Todos los colores y textos de la app. L = qué tan claro es el color (0 oscuro, 100 claro).

export const COL = {
  crema: { name: 'Crema / hueso', hex: '#EFE6D2', L: 92 },
  camel: { name: 'Camel', hex: '#B5835A', L: 60 },
  choco: { name: 'Café chocolate', hex: '#4A2C1F', L: 22 },
  marino: { name: 'Azul marino', hex: '#1B2A4A', L: 18 },
  oliva: { name: 'Verde oliva', hex: '#6B6B2E', L: 43 },
  bosque: { name: 'Verde bosque', hex: '#1F4D2B', L: 29 },
  vino: { name: 'Burgundy / vino', hex: '#6D1A2A', L: 24 },
  terra: { name: 'Terracota', hex: '#B5502E', L: 48 },
  khaki: { name: 'Khaki / beige', hex: '#C8B38A', L: 73 },
  carbon: { name: 'Gris carbón', hex: '#3A3A3A', L: 24 },
  mostaza: { name: 'Mostaza', hex: '#B8860B', L: 58 },
  teal: { name: 'Teal profundo', hex: '#1F5A5A', L: 34 },
  jean: { name: 'Jean oscuro', hex: '#2E3F5C', L: 26 },
  negro: { name: 'Negro', hex: '#1A1A1A', L: 8 },
  hueso: { name: 'Blanco hueso', hex: '#F4EFE6', L: 95 },
};

export const SEASON = {
  name: 'Otoño Profundo',
  intro:
    'Tu piel tiene base dorada/oliva, tu cabello es casi negro y tus ojos café oscuro. Te quedan mejor los colores cálidos, profundos y apagados: tierra, bosque y vino.',
  tags: ['Cálido-neutro', 'Profundo', 'Contraste medio-alto', 'Metal dorado'],
};

export const BASE = [
  { ...COL.crema, use: 'Polos, camisas, pantalones de lino, tenis.', tip: 'Tu reemplazo del blanco puro: más elegante y no te apaga.' },
  { ...COL.camel, use: 'Suéteres, chinos, abrigos, chaquetas.', tip: 'El color estrella del Old Money. Va con marino y crema.' },
  { ...COL.choco, use: 'Mocasines, botas, cinturones, suéteres.', tip: 'Tu "negro" elegante. Úsalo en zapatos y cinturón.' },
  { ...COL.marino, use: 'Blazers, chinos, polos, jeans oscuros.', tip: 'El neutro más fácil: va con todos tus colores.' },
];

export const ACCENTS = [
  { ...COL.oliva, use: 'Camisetas, overshirts, chinos, chaquetas.', tip: 'Casual y masculino. Perfecto con jeans oscuros.' },
  { ...COL.bosque, use: 'Suéteres, quarter-zips, polos de punto.', tip: 'Muy Old Money. Combínalo con camel o crema.' },
  { ...COL.vino, use: 'Suéteres, polos, overshirts, mocasines.', tip: 'Elegante de noche. Genial con marino y negro.' },
  { ...COL.terra, use: 'Camisetas, camisas casuales, polos.', tip: 'Ideal para el calor. Combina con crema y khaki.' },
];

export const EXTRAS = [
  { ...COL.khaki, use: 'Chinos y pantalones de lino.', tip: 'Alternativa clara al camel.' },
  { ...COL.carbon, use: 'Pantalones, camisetas, suéteres.', tip: 'Mejor que el negro total cerca de la cara.' },
  { ...COL.mostaza, use: 'Suéteres o detalles.', tip: 'Úsalo en poca cantidad, como acento.' },
  { ...COL.teal, use: 'Polos y camisas.', tip: 'El azul-verde que sí te favorece.' },
];

export const AVOID = [
  { name: 'Rosa bebé', hex: '#F6C9D6', why: 'Es frío y clarito: te hace ver pálido.', swap: 'Terracota' },
  { name: 'Lila claro', hex: '#D8C8EC', why: 'Choca con tu base dorada.', swap: 'Burgundy' },
  { name: 'Gris ceniza', hex: '#C9CCD1', why: 'Te quita color, te ves cansado.', swap: 'Camel o gris carbón' },
  { name: 'Neón', hex: '#E6FF2E', why: 'Opaca tu cara; solo se ve la ropa.', swap: 'Mostaza' },
  { name: 'Blanco óptico', hex: '#FFFFFF', why: 'Muy brillante, te "lava" la cara.', swap: 'Crema / hueso' },
];

export const TERMS = [
  { word: 'Subtono', text: 'El color "debajo" de tu piel. El tuyo es cálido/dorado: por eso te van los colores tierra.' },
  { word: 'Neutro', text: 'Color tranquilo que combina con todo: crema, camel, café, azul marino.' },
  { word: 'Acento', text: 'Color con más personalidad que le da vida al outfit: oliva, vino, verde bosque.' },
  { word: 'Contraste', text: 'Diferencia entre claro y oscuro. Con cabello oscuro y piel media, mezcla un claro con un oscuro.' },
  { word: 'Old Money', text: 'Estilo elegante y discreto: ropa lisa, sin logos, telas naturales y a tu medida.' },
];

export const RULES = [
  { title: 'Regla 60-30-10', text: '60% un color base, 30% otro color, 10% un detalle (zapatos, cinturón, reloj).' },
  { title: 'Máximo 3 colores', text: 'Si un outfit tiene más de 3 colores, quita uno. Menos es más elegante.' },
  { title: 'Lo de arriba manda', text: 'La prenda cerca de tu cara siempre de tu paleta. Abajo puedes ser más flexible.' },
  { title: 'Claro + oscuro', text: 'Mezcla un tono claro con uno oscuro: crema con marino, camel con chocolate.' },
  { title: 'Cinturón = zapatos', text: 'Cinturón y zapatos del mismo color: café con café, negro con negro.' },
  { title: 'Metal dorado', text: 'Reloj, cadena y hebillas en dorado o latón. Te iluminan más que el plateado.' },
];

export const ACCESSORIES = [
  { title: 'Reloj', text: 'Esfera sencilla, caja dorada o de acero, correa de piel café. Nada muy grande.' },
  { title: 'Cadena', text: 'En Old Money: fina y dorada. La cubana gruesa, para lo casual/urbano.' },
  { title: 'Gafas de sol', text: 'Montura carey (café con manchas) o café oscuro.' },
  { title: 'Telas que se ven caras', text: 'Algodón, lino, lana merino y punto. Evita el poliéster brillante.' },
  { title: 'Ajuste', text: 'Lo más importante: que te quede a tu medida. Un sastre arregla el largo del pantalón.' },
  { title: 'Logos', text: 'Old Money = sin logos grandes. Si lleva marca, que sea pequeña.' },
];

export const SHOP = [
  { item: 'Chino azul marino', hex: COL.marino.hex },
  { item: 'Jeans azul oscuro, corte recto', hex: COL.jean.hex },
  { item: '2 camisetas lisas: crema y oliva', hex: COL.oliva.hex },
  { item: 'Polo de punto crema', hex: COL.crema.hex },
  { item: 'Camisa Oxford hueso', hex: COL.hueso.hex },
  { item: 'Chino camel o khaki', hex: COL.camel.hex },
  { item: 'Mocasines café chocolate', hex: COL.choco.hex },
  { item: 'Cinturón de piel café', hex: COL.choco.hex },
  { item: 'Tenis de piel crema, sin logo grande', hex: COL.crema.hex },
  { item: 'Suéter o quarter-zip verde bosque', hex: COL.bosque.hex },
  { item: 'Overshirt burgundy o terracota', hex: COL.vino.hex },
  { item: 'Blazer azul marino', hex: COL.marino.hex },
];

const p = (part, item, c) => ({ part, item, hex: c.hex });

export const OUTFITS = {
  casual: [
    { when: 'Día a día', name: 'Básico seguro', tip: 'Camiseta lisa, sin estampados grandes. Ni apretada ni ancha.', pieces: [
      p('Arriba', 'Camiseta verde oliva', COL.oliva), p('Abajo', 'Jeans azul oscuro', COL.jean), p('Zapatos', 'Tenis crema', COL.crema) ] },
    { when: 'Fin de semana', name: 'Capas relajadas', tip: 'El overshirt abierto encima de la camiseta da estilo sin esfuerzo.', pieces: [
      p('Encima', 'Overshirt terracota', COL.terra), p('Debajo', 'Camiseta crema', COL.crema), p('Abajo', 'Chino khaki', COL.khaki), p('Zapatos', 'Tenis de piel café', COL.choco) ] },
    { when: 'Salida de noche', name: 'Oscuro con color', tip: 'El burgundy rompe lo oscuro y te ilumina la cara.', pieces: [
      p('Encima', 'Overshirt burgundy', COL.vino), p('Debajo', 'Camiseta gris carbón', COL.carbon), p('Abajo', 'Pantalón negro', COL.negro), p('Zapatos', 'Botas Chelsea chocolate', COL.choco) ] },
    { when: 'Calor', name: 'Fresco y limpio', tip: 'Shorts a mitad del muslo, camiseta bien planchada.', pieces: [
      p('Arriba', 'Camiseta terracota', COL.terra), p('Abajo', 'Shorts crema', COL.crema), p('Zapatos', 'Tenis de piel café', COL.camel) ] },
  ],
  oldmoney: [
    { when: 'Almuerzo o cita', name: 'Polo de punto clásico', tip: 'Polo de punto (tejido), no deportivo. Por dentro del pantalón.', pieces: [
      p('Arriba', 'Polo de punto crema', COL.crema), p('Abajo', 'Chino azul marino', COL.marino), p('Cinturón', 'Piel café chocolate', COL.choco), p('Zapatos', 'Mocasines café', COL.choco) ] },
    { when: 'Noche fresca', name: 'Suéter sobre camisa', tip: 'Deja ver el cuello de la camisa por encima del suéter.', pieces: [
      p('Encima', 'Quarter-zip verde bosque', COL.bosque), p('Debajo', 'Camisa Oxford hueso', COL.hueso), p('Abajo', 'Chino camel', COL.camel), p('Zapatos', 'Mocasines chocolate', COL.choco) ] },
    { when: 'Clima caliente', name: 'Lino de verano', tip: 'Camisa de lino manga larga arremangada. El lino arrugado es elegante.', pieces: [
      p('Arriba', 'Camisa de lino crema', COL.crema), p('Abajo', 'Pantalón de lino beige', COL.khaki), p('Zapatos', 'Mocasines o alpargatas café', COL.camel) ] },
    { when: 'Evento formal', name: 'Blazer marino', tip: 'Blazer sin corbata, primer botón de la camisa abierto.', pieces: [
      p('Blazer', 'Azul marino', COL.marino), p('Camisa', 'Crema / hueso', COL.crema), p('Abajo', 'Pantalón gris carbón', COL.carbon), p('Zapatos', 'Mocasines burgundy', COL.vino) ] },
  ],
};

// Para el generador de outfits
export const GEN = {
  arriba: [
    ['Camiseta', COL.oliva], ['Camiseta', COL.crema], ['Camiseta', COL.terra], ['Polo de punto', COL.crema],
    ['Polo de punto', COL.bosque], ['Polo', COL.vino], ['Camisa Oxford', COL.hueso], ['Suéter', COL.camel],
    ['Quarter-zip', COL.bosque], ['Suéter', COL.vino], ['Camisa de lino', COL.crema], ['Polo', COL.teal],
  ],
  abajo: [
    ['Chino', COL.marino], ['Jeans', COL.jean], ['Chino', COL.camel], ['Chino', COL.khaki],
    ['Pantalón', COL.carbon], ['Pantalón de lino', COL.crema], ['Chino', COL.oliva],
  ],
  zapatos: [
    ['Mocasines', COL.choco], ['Tenis de piel', COL.crema], ['Botas Chelsea', COL.choco], ['Mocasines', COL.vino], ['Tenis de piel', COL.camel],
  ],
};

// ---------- Test de colorimetría ----------
export const QUIZ = [
  { q: '¿De qué color se ven las venas de tu muñeca con luz de día?', a: [
    { t: 'Verdes o verde-oliva', w: 2 }, { t: 'Azules o moradas', c: 2 }, { t: 'Una mezcla, no sé', w: 0 } ] },
  { q: '¿Qué te pasa con el sol?', a: [
    { t: 'Me bronceo fácil, casi no me quemo', w: 1, d: 1 }, { t: 'Me quemo y me pongo rojo', c: 1, l: 1 }, { t: 'Me pasan las dos cosas', w: 0 } ] },
  { q: '¿Cuál es tu color natural de cabello?', a: [
    { t: 'Negro', d: 2 }, { t: 'Castaño oscuro', d: 1, w: 1 }, { t: 'Castaño claro o rubio', l: 2 }, { t: 'Pelirrojo', w: 2 } ] },
  { q: '¿De qué color son tus ojos?', a: [
    { t: 'Café oscuro o negro', d: 2 }, { t: 'Miel o avellana', w: 1 }, { t: 'Verdes', w: 1, l: 1 }, { t: 'Azules o grises', c: 1, l: 1 } ] },
  { q: '¿Qué metal te ilumina más la cara?', a: [
    { t: 'Dorado', w: 2 }, { t: 'Plateado', c: 2 }, { t: 'Los dos me quedan igual', w: 0 } ] },
  { q: 'Cerca de tu cara, ¿qué te queda mejor?', a: [
    { t: 'Crema / hueso', w: 1 }, { t: 'Blanco puro', c: 1 }, { t: 'No veo diferencia', w: 0 } ] },
];

export const SEASONS = {
  otono: { name: 'Otoño Profundo', desc: 'Cálido y profundo. Colores tierra, bosque y vino. Metal dorado.', colors: ['#6B6B2E', '#1F4D2B', '#6D1A2A', '#B5835A', '#B5502E', '#4A2C1F'] },
  primavera: { name: 'Primavera', desc: 'Cálido y claro. Colores frescos y luminosos: coral, durazno, verde manzana. Metal dorado.', colors: ['#F28C6B', '#F5C26B', '#8CC084', '#F3E1C7', '#4FB3A9', '#D9A066'] },
  verano: { name: 'Verano', desc: 'Frío y suave. Colores empolvados: azul cielo, rosa viejo, gris azulado. Metal plateado.', colors: ['#9DB4CF', '#C9A9B6', '#8E9AAF', '#B8C5D6', '#7A8B99', '#D7C9D9'] },
  invierno: { name: 'Invierno Profundo', desc: 'Frío e intenso. Negro, blanco puro, azul rey, esmeralda, rojo frío. Metal plateado.', colors: ['#111111', '#FFFFFF', '#1F3FBF', '#0B6E4F', '#B3123B', '#4B2A6B'] },
};

export function quizResult(answers) {
  let w = 0, c = 0, d = 0, l = 0;
  answers.forEach((a) => { w += a.w || 0; c += a.c || 0; d += a.d || 0; l += a.l || 0; });
  const warm = w >= c;
  const deep = d >= l;
  if (warm) return deep ? 'otono' : 'primavera';
  return deep ? 'invierno' : 'verano';
}

export const CATS = ['Arriba', 'Encima', 'Abajo', 'Zapatos', 'Accesorio'];

export const WARDROBE_COLORS = [
  COL.crema, COL.hueso, COL.khaki, COL.camel, COL.choco, COL.marino, COL.jean, COL.oliva,
  COL.bosque, COL.vino, COL.terra, COL.mostaza, COL.teal, COL.carbon, COL.negro,
  { name: 'Otro (fuera de paleta)', hex: '#C9CCD1', L: 75, other: true },
];
