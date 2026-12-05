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
  ladrillo: { name: 'Rojo ladrillo', hex: '#8B3A2B', L: 30 },
  moka: { name: 'Moka', hex: '#6F4E37', L: 33 },
  tabaco: { name: 'Tabaco', hex: '#8B5A2B', L: 40 },
  militar: { name: 'Verde militar', hex: '#4B5320', L: 30 },
  panama: { name: 'Paja', hex: '#E5DCC5', L: 86 },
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
  { item: 'Chino azul marino', tipo: 'chino', hex: COL.marino.hex, que: 'Corte recto o slim (no pegado). Tela de algodón con un poco de elástico. Que el largo toque apenas el zapato.' },
  { item: 'Jeans azul oscuro, corte recto', tipo: 'jeans', hex: COL.jean.hex, que: 'Azul oscuro parejo, sin rotos ni desgastes. Corte recto. Es tu pantalón casual de todos los días.' },
  { item: 'Camiseta lisa verde oliva', tipo: 'camiseta', hex: COL.oliva.hex, que: 'Algodón grueso (que no se transparente). Sin letras ni dibujos. La costura del hombro debe caer en tu hombro.' },
  { item: 'Camiseta lisa crema', tipo: 'camiseta', hex: COL.crema.hex, que: 'Igual que la oliva pero en crema (no blanco brillante). Va con todo.' },
  { item: 'Polo de punto crema', tipo: 'polo', hex: COL.crema.hex, que: 'Busca "knit polo" o "polo de punto": se ve tejido, como un suéter fino. No el polo deportivo de piqué.' },
  { item: 'Camisa Oxford hueso', tipo: 'oxford', hex: COL.hueso.hex, que: 'Tela Oxford (gruesita, con textura). Cuello con botones en las puntas ("button-down").' },
  { item: 'Chino camel', tipo: 'chino', hex: COL.camel.hex, que: 'El mismo corte que el chino marino. Si no encuentras camel, khaki o beige también sirve.' },
  { item: 'Mocasines café chocolate', tipo: 'mocasines', hex: COL.choco.hex, que: 'De piel o gamuza. Modelo "penny loafer" (con una tirita arriba). Se usan sin medias visibles.' },
  { item: 'Cinturón de piel café', tipo: 'cinturon', hex: COL.choco.hex, que: 'Mismo café que tus mocasines. Hebilla sencilla y pequeña, dorada o latón. Ancho de unos 3 cm.' },
  { item: 'Tenis de piel crema', tipo: 'tenis', hex: COL.crema.hex, que: 'Tenis bajos de piel lisa, sin logos grandes. Crema o blanco hueso. Límpialos seguido.' },
  { item: 'Quarter-zip verde bosque', tipo: 'quarterzip', hex: COL.bosque.hex, que: 'Suéter con cierre corto en el cuello. De lana merino o algodón. Muy Old Money.' },
  { item: 'Overshirt burgundy', tipo: 'overshirt', hex: COL.vino.hex, que: 'Camisa gruesa para usar abierta encima de una camiseta. Con dos bolsillos al pecho.' },
  { item: 'Blazer azul marino', tipo: 'blazer', hex: COL.marino.hex, que: 'Sin hombreras grandes. Que cierre sin jalar el botón. La manga termina donde empieza tu mano.' },
  { item: 'Reloj con correa de piel', tipo: 'reloj', hex: COL.choco.hex, que: 'Esfera clara y sencilla, caja dorada. Correa café. Nada grande ni deportivo.' },
  { item: 'Sport: hoodie liso verde oliva o carbón', tipo: 'hoodie', hex: COL.oliva.hex, que: 'Sin letras grandes. Algodón grueso que no se deforme. Te sirve para la calle y el gym.' },
  { item: 'Sport: joggers negros o carbón', tipo: 'joggers', hex: COL.negro.hex, que: 'Con puño en el tobillo y corte entallado (no ancho). Combinan con todos tus hoodies y camisetas.' },
  { item: 'Sport: pantalón cargo', tipo: 'cargo', hex: COL.oliva.hex, que: 'Negro, oliva o khaki. Corte recto, sin demasiados bolsillos. Perfecto para el look street.' },
  { item: 'Sport: bomber verde militar', tipo: 'bomber', hex: '#4B5320', que: 'Chaqueta corta con cierre y puños elásticos. Va encima de camisetas y hoodies.' },
  { item: 'Sport: tenis negros o carbón', tipo: 'tenis', hex: COL.carbon.hex, que: 'Para el gym y para looks oscuros. Lisos o con logo pequeño.' },
];

const p = (part, item, c, tipo) => ({ part, item, hex: c.hex, tipo });
const r = (arriba, abajo, zapatos, extra = {}) => ({ arriba, abajo, zapatos, ...extra });
const z = (tipo, c) => ({ tipo, hex: c.hex });

export const OUTFITS = {
  casual: [
    { when: 'Día a día', name: 'Básico seguro', tip: 'Camiseta lisa, sin estampados grandes. Ni apretada ni ancha. Por fuera del pantalón.',
      ropa: r(z('camiseta', COL.oliva), z('jeans', COL.jean), z('tenis', COL.crema)),
      pieces: [p('Arriba', 'Camiseta verde oliva', COL.oliva, 'camiseta'), p('Abajo', 'Jeans azul oscuro', COL.jean, 'jeans'), p('Zapatos', 'Tenis crema', COL.crema, 'tenis')] },
    { when: 'Fin de semana', name: 'Capas relajadas', tip: 'El overshirt va abierto encima de la camiseta, como una chaqueta.',
      ropa: r(z('camiseta', COL.crema), z('chino', COL.khaki), z('tenis', COL.choco), { encima: z('overshirt', COL.terra) }),
      pieces: [p('Encima', 'Overshirt terracota', COL.terra, 'overshirt'), p('Debajo', 'Camiseta crema', COL.crema, 'camiseta'), p('Abajo', 'Chino khaki', COL.khaki, 'chino'), p('Zapatos', 'Tenis de piel café', COL.choco, 'tenis')] },
    { when: 'Salida de noche', name: 'Oscuro con color', tip: 'El burgundy rompe lo oscuro y te ilumina la cara.',
      ropa: r(z('camiseta', COL.carbon), z('pantalon', COL.negro), z('botas', COL.choco), { encima: z('overshirt', COL.vino) }),
      pieces: [p('Encima', 'Overshirt burgundy', COL.vino, 'overshirt'), p('Debajo', 'Camiseta gris carbón', COL.carbon, 'camiseta'), p('Abajo', 'Pantalón negro', COL.negro, 'pantalon'), p('Zapatos', 'Botas Chelsea chocolate', COL.choco, 'botas')] },
    { when: 'Calor', name: 'Fresco y limpio', tip: 'Shorts a mitad del muslo (ni largos ni muy cortos). Camiseta bien planchada.',
      ropa: r(z('camiseta', COL.terra), z('shorts', COL.crema), z('tenis', COL.camel)),
      pieces: [p('Arriba', 'Camiseta terracota', COL.terra, 'camiseta'), p('Abajo', 'Shorts crema', COL.crema, 'shorts'), p('Zapatos', 'Tenis de piel camel', COL.camel, 'tenis')] },
  ],
  sport: [
    { when: 'Día relajado', name: 'Athleisure limpio', tip: 'Ropa deportiva fuera del gym: lisa, de tu paleta y con tenis limpios. Nada de ropa sudada o gastada.',
      ropa: r(z('hoodie', COL.oliva), z('joggers', COL.carbon), z('tenis', COL.crema)),
      pieces: [p('Arriba', 'Hoodie verde oliva', COL.oliva, 'hoodie'), p('Abajo', 'Joggers gris carbón', COL.carbon, 'joggers'), p('Zapatos', 'Tenis crema', COL.crema, 'tenis')] },
    { when: 'Salir con amigos', name: 'Street con bomber', tip: 'Camiseta clara + bomber oscuro + cargo: el look street más fácil. La gorra es opcional.',
      ropa: r(z('camiseta', COL.crema), z('cargo', COL.negro), z('tenis', COL.crema), { encima: z('bomber', COL.militar), gorra: COL.marino.hex }),
      pieces: [p('Encima', 'Bomber verde militar', COL.militar, 'bomber'), p('Debajo', 'Camiseta crema', COL.crema, 'camiseta'), p('Abajo', 'Cargo negro', COL.negro, 'cargo'), p('Zapatos', 'Tenis crema', COL.crema, 'tenis')] },
    { when: 'Hoodie + jeans', name: 'Mezcla sport y casual', tip: 'Lo deportivo arriba y lo casual abajo (o al revés) se ve más pensado que todo deportivo.',
      ropa: r(z('hoodie', COL.vino), z('jeans', COL.jean), z('tenis', COL.crema)),
      pieces: [p('Arriba', 'Hoodie burgundy', COL.vino, 'hoodie'), p('Abajo', 'Jeans azul oscuro', COL.jean, 'jeans'), p('Zapatos', 'Tenis crema', COL.crema, 'tenis')] },
    { when: 'Gym', name: 'Para entrenar', tip: 'Para el gym también aplica tu paleta: camiseta de color oscuro o tierra, shorts negros, tenis de correr.',
      ropa: r(z('camiseta', COL.bosque), z('shorts', COL.negro), z('tenis', COL.carbon)),
      pieces: [p('Arriba', 'Camiseta verde bosque', COL.bosque, 'camiseta'), p('Abajo', 'Shorts negros', COL.negro, 'shorts'), p('Zapatos', 'Tenis de correr carbón', COL.carbon, 'tenis')] },
    { when: 'Noche street', name: 'Todo oscuro con detalle', tip: 'Negro y carbón con un solo detalle de color de tu paleta (la gorra o los tenis).',
      ropa: r(z('hoodie', COL.carbon), z('cargo', COL.negro), z('botas', COL.choco), { gorra: COL.terra.hex }),
      pieces: [p('Arriba', 'Hoodie gris carbón', COL.carbon, 'hoodie'), p('Abajo', 'Cargo negro', COL.negro, 'cargo'), p('Zapatos', 'Botas chocolate', COL.choco, 'botas'), p('Gorra', 'Terracota', COL.terra, 'gorra')] },
  ],
  verano: [
    { when: 'Playa o calor', name: 'Lino total', tip: 'Camisa de lino abierta un botón y pantalón de lino con cordón: fresco y elegante. El lino arrugado está bien.',
      ropa: r(z('lino', COL.crema), z('lino-pantalon', COL.khaki), z('alpargatas', COL.marino), { sombrero: '#E5DCC5' }),
      pieces: [p('Arriba', 'Camisa de lino crema', COL.crema, 'lino'), p('Abajo', 'Pantalón de lino beige', COL.khaki, 'lino-pantalon'), p('Zapatos', 'Alpargatas azul marino', COL.marino, 'alpargatas'), p('Sombrero', 'Panamá', COL.panama, 'sombrero')] },
    { when: 'Tarde de verano', name: 'Camisa cubana + shorts', tip: 'La camisa cubana va por fuera. Los shorts arriba de la rodilla.',
      ropa: r(z('cubana', COL.terra), z('shorts-lino', COL.crema), z('slides', COL.choco)),
      pieces: [p('Arriba', 'Camisa cubana terracota', COL.terra, 'cubana'), p('Abajo', 'Shorts de lino crema', COL.crema, 'shorts-lino'), p('Zapatos', 'Slides café', COL.choco, 'slides')] },
    { when: 'Cena con calor', name: 'Guayabera elegante', tip: 'La guayabera es elegante y fresca: perfecta para eventos con calor. Con mocasines sin medias.',
      ropa: r(z('guayabera', COL.hueso), z('lino-pantalon', COL.marino), z('mocasines', COL.camel)),
      pieces: [p('Arriba', 'Guayabera blanco hueso', COL.hueso, 'guayabera'), p('Abajo', 'Pantalón de lino marino', COL.marino, 'lino-pantalon'), p('Zapatos', 'Mocasines camel', COL.camel, 'mocasines')] },
    { when: 'Paseo', name: 'Polo + bermuda', tip: 'Polo de color de tu paleta, bermuda neutra y náuticos: verano clásico.',
      ropa: r(z('polo', COL.bosque), z('shorts', COL.khaki), z('nauticos', COL.choco), { dentro: false }),
      pieces: [p('Arriba', 'Polo verde bosque', COL.bosque, 'polo'), p('Abajo', 'Shorts chino khaki', COL.khaki, 'shorts'), p('Zapatos', 'Náuticos café', COL.choco, 'nauticos')] },
  ],
  elegante: [
    { when: 'Boda o evento', name: 'Blazer + pantalón de vestir', tip: 'Camisa de vestir por dentro, cinturón y zapatos del mismo café. Sin corbata para algo moderno.',
      ropa: r(z('vestir', COL.hueso), z('vestir-pantalon', COL.carbon), z('derby', COL.choco), { encima: z('blazer', COL.marino), cinturon: COL.choco.hex }),
      pieces: [p('Blazer', 'Azul marino', COL.marino, 'blazer'), p('Camisa', 'De vestir blanco hueso', COL.hueso, 'vestir'), p('Abajo', 'Pantalón de vestir carbón', COL.carbon, 'vestir-pantalon'), p('Zapatos', 'Zapatos de vestir café', COL.choco, 'derby')] },
    { when: 'Cena elegante', name: 'Cuello alto + blazer', tip: 'El cuello alto con blazer es elegante sin corbata. Muy de película.',
      ropa: r(z('cuello-alto', COL.choco), z('vestir-pantalon', COL.camel), z('derby', COL.choco), { encima: z('blazer', COL.carbon) }),
      pieces: [p('Encima', 'Blazer gris carbón', COL.carbon, 'blazer'), p('Arriba', 'Cuello alto chocolate', COL.choco, 'cuello-alto'), p('Abajo', 'Pantalón camel', COL.camel, 'vestir-pantalon'), p('Zapatos', 'Zapatos de vestir', COL.choco, 'derby')] },
    { when: 'Oficina', name: 'Smart casual', tip: 'Polo manga larga por dentro, pantalón plisado y mocasines: elegante pero cómodo.',
      ropa: r(z('polo-ml', COL.marino), z('plisado', COL.khaki), z('mocasines', COL.choco), { cinturon: COL.choco.hex }),
      pieces: [p('Arriba', 'Polo manga larga marino', COL.marino, 'polo-ml'), p('Abajo', 'Pantalón plisado khaki', COL.khaki, 'plisado'), p('Zapatos', 'Mocasines chocolate', COL.choco, 'mocasines')] },
    { when: 'Evento de día con calor', name: 'Blazer de lino', tip: 'El blazer de lino es más fresco y relajado: perfecto para el Caribe.',
      ropa: r(z('camiseta', COL.hueso), z('lino-pantalon', COL.crema), z('mocasines', COL.camel), { encima: z('blazer-lino', COL.oliva) }),
      pieces: [p('Encima', 'Blazer de lino oliva', COL.oliva, 'blazer-lino'), p('Arriba', 'Camiseta blanco hueso', COL.hueso, 'camiseta'), p('Abajo', 'Pantalón de lino crema', COL.crema, 'lino-pantalon'), p('Zapatos', 'Mocasines camel', COL.camel, 'mocasines')] },
  ],
  invierno: [
    { when: 'Frío elegante', name: 'Abrigo camel', tip: 'Un abrigo camel largo es la prenda más elegante de invierno. Debajo, colores oscuros.',
      ropa: r(z('cuello-alto', COL.negro), z('vestir-pantalon', COL.carbon), z('botas', COL.choco), { encima: z('abrigo', COL.camel) }),
      pieces: [p('Encima', 'Abrigo largo camel', COL.camel, 'abrigo'), p('Arriba', 'Cuello alto negro', COL.negro, 'cuello-alto'), p('Abajo', 'Pantalón carbón', COL.carbon, 'vestir-pantalon'), p('Zapatos', 'Botas Chelsea chocolate', COL.choco, 'botas')] },
    { when: 'Fin de semana con frío', name: 'Cuadros y chaleco', tip: 'Camisa de cuadros + chaleco acolchado + pana: look de montaña con tus colores tierra.',
      ropa: r(z('franela', COL.ladrillo), z('pana', COL.moka), z('chukka', COL.camel), { encima: z('chaleco-puffer', COL.bosque), beanie: COL.oliva.hex }),
      pieces: [p('Encima', 'Chaleco acolchado verde bosque', COL.bosque, 'chaleco-puffer'), p('Arriba', 'Camisa de cuadros ladrillo', COL.ladrillo, 'franela'), p('Abajo', 'Pantalón de pana moka', COL.moka, 'pana'), p('Zapatos', 'Botines chukka camel', COL.camel, 'chukka')] },
    { when: 'Noche fría', name: 'Cuero + jeans', tip: 'Chaqueta de cuero café (no negra, por tu paleta) sobre hoodie o camiseta oscura.',
      ropa: r(z('crewneck', COL.carbon), z('jeans-slim', COL.jean), z('botas', COL.choco), { encima: z('cuero', COL.choco) }),
      pieces: [p('Encima', 'Chaqueta de cuero café', COL.choco, 'cuero'), p('Arriba', 'Sudadera gris carbón', COL.carbon, 'crewneck'), p('Abajo', 'Jeans slim oscuro', COL.jean, 'jeans-slim'), p('Zapatos', 'Botas chocolate', COL.choco, 'botas')] },
    { when: 'Universidad o casual', name: 'Cárdigan', tip: 'El cárdigan abierto sobre camiseta es Old Money relajado.',
      ropa: r(z('cardigan', COL.oliva), z('chino', COL.crema), z('nauticos', COL.choco)),
      pieces: [p('Arriba', 'Cárdigan verde oliva', COL.oliva, 'cardigan'), p('Abajo', 'Chino crema', COL.crema, 'chino'), p('Zapatos', 'Náuticos café', COL.choco, 'nauticos')] },
  ],
  oldmoney: [
    { when: 'Almuerzo o cita', name: 'Polo de punto clásico', tip: 'Polo de punto por dentro del pantalón, con cinturón del mismo café que los mocasines.',
      ropa: r(z('polo', COL.crema), z('chino', COL.marino), z('mocasines', COL.choco), { cinturon: COL.choco.hex }),
      pieces: [p('Arriba', 'Polo de punto crema', COL.crema, 'polo'), p('Abajo', 'Chino azul marino', COL.marino, 'chino'), p('Cinturón', 'Piel café chocolate', COL.choco, 'cinturon'), p('Zapatos', 'Mocasines café', COL.choco, 'mocasines')] },
    { when: 'Noche fresca', name: 'Suéter sobre camisa', tip: 'Si quieres, deja ver el cuello de una camisa por debajo del quarter-zip.',
      ropa: r(z('quarterzip', COL.bosque), z('chino', COL.camel), z('mocasines', COL.choco)),
      pieces: [p('Arriba', 'Quarter-zip verde bosque', COL.bosque, 'quarterzip'), p('Abajo', 'Chino camel', COL.camel, 'chino'), p('Zapatos', 'Mocasines chocolate', COL.choco, 'mocasines')] },
    { when: 'Clima caliente', name: 'Lino de verano', tip: 'Camisa de lino manga larga arremangada, por dentro. El lino arrugado se ve elegante.',
      ropa: r(z('lino', COL.crema), z('chino', COL.khaki), z('mocasines', COL.camel), { cinturon: COL.camel.hex, metal: 'oro' }),
      pieces: [p('Arriba', 'Camisa de lino crema', COL.crema, 'lino'), p('Abajo', 'Pantalón de lino beige', COL.khaki, 'chino'), p('Zapatos', 'Mocasines camel', COL.camel, 'mocasines')] },
    { when: 'Evento formal', name: 'Blazer marino', tip: 'Blazer sin corbata, el primer botón de la camisa abierto. Cinturón y mocasines del mismo color.',
      ropa: r(z('oxford', COL.crema), z('pantalon', COL.carbon), z('mocasines', COL.vino), { encima: z('blazer', COL.marino), cinturon: COL.vino.hex }),
      pieces: [p('Blazer', 'Azul marino', COL.marino, 'blazer'), p('Camisa', 'Oxford crema', COL.crema, 'oxford'), p('Abajo', 'Pantalón gris carbón', COL.carbon, 'chino'), p('Zapatos', 'Mocasines burgundy', COL.vino, 'mocasines')] },
  ],
};

// Para el generador de outfits: [nombre, color, dibujo]
export const GEN_SPORT = {
  arriba: [['Hoodie', COL.oliva, 'hoodie'], ['Hoodie', COL.carbon, 'hoodie'], ['Hoodie', COL.vino, 'hoodie'], ['Camiseta', COL.crema, 'camiseta'], ['Camiseta', COL.negro, 'camiseta'], ['Camiseta', COL.oliva, 'camiseta'], ['Hoodie', COL.crema, 'hoodie']],
  abajo: [['Joggers', COL.negro, 'joggers'], ['Joggers', COL.carbon, 'joggers'], ['Cargo', COL.negro, 'cargo'], ['Cargo', COL.oliva, 'cargo'], ['Jeans', COL.jean, 'jeans'], ['Cargo', COL.khaki, 'cargo']],
  zapatos: [['Tenis', COL.crema, 'tenis'], ['Tenis', COL.negro, 'tenis'], ['Tenis', COL.carbon, 'tenis'], ['Botas', COL.choco, 'botas']],
};
export const GEN_OLDMONEY = {
  arriba: [['Polo de punto', COL.crema, 'polo'], ['Polo de punto', COL.bosque, 'polo'], ['Camisa Oxford', COL.hueso, 'oxford'], ['Quarter-zip', COL.bosque, 'quarterzip'], ['Suéter', COL.camel, 'sueter'], ['Camisa de lino', COL.crema, 'lino'], ['Polo', COL.vino, 'polo']],
  abajo: [['Chino', COL.marino, 'chino'], ['Chino', COL.camel, 'chino'], ['Chino', COL.khaki, 'chino'], ['Pantalón', COL.carbon, 'pantalon'], ['Pantalón de lino', COL.crema, 'chino']],
  zapatos: [['Mocasines', COL.choco, 'mocasines'], ['Mocasines', COL.vino, 'mocasines'], ['Mocasines', COL.camel, 'mocasines']],
};
export const GEN_VERANO = {
  arriba: [['Camisa de lino', COL.crema, 'lino'], ['Camisa cubana', COL.terra, 'cubana'], ['Guayabera', COL.hueso, 'guayabera'], ['Camisa estampada', COL.teal, 'estampada'], ['Polo', COL.bosque, 'polo'], ['Camiseta', COL.oliva, 'camiseta'], ['Camisa de lino', COL.oliva, 'lino']],
  abajo: [['Pantalón de lino', COL.khaki, 'lino-pantalon'], ['Pantalón de lino', COL.crema, 'lino-pantalon'], ['Shorts de lino', COL.crema, 'shorts-lino'], ['Shorts chino', COL.khaki, 'shorts'], ['Shorts de lino', COL.marino, 'shorts-lino']],
  zapatos: [['Alpargatas', COL.marino, 'alpargatas'], ['Mocasines', COL.camel, 'mocasines'], ['Náuticos', COL.choco, 'nauticos'], ['Slides', COL.choco, 'slides'], ['Sandalias', COL.camel, 'sandalias']],
};
export const GEN_ELEGANTE = {
  arriba: [['Camisa de vestir', COL.hueso, 'vestir'], ['Cuello alto', COL.choco, 'cuello-alto'], ['Polo manga larga', COL.marino, 'polo-ml'], ['Camisa Oxford', COL.crema, 'oxford'], ['Cuello alto', COL.negro, 'cuello-alto']],
  abajo: [['Pantalón de vestir', COL.carbon, 'vestir-pantalon'], ['Pantalón plisado', COL.khaki, 'plisado'], ['Pantalón de vestir', COL.marino, 'vestir-pantalon'], ['Pantalón plisado', COL.camel, 'plisado']],
  zapatos: [['Zapatos de vestir', COL.choco, 'derby'], ['Mocasines', COL.vino, 'mocasines'], ['Botines chukka', COL.camel, 'chukka']],
};
export const GEN_INVIERNO = {
  arriba: [['Cuello alto', COL.negro, 'cuello-alto'], ['Suéter', COL.camel, 'sueter'], ['Camisa de cuadros', COL.ladrillo, 'franela'], ['Cárdigan', COL.oliva, 'cardigan'], ['Sudadera', COL.carbon, 'crewneck'], ['Polo rugby', COL.marino, 'rugby']],
  abajo: [['Pantalón de pana', COL.moka, 'pana'], ['Jeans slim', COL.jean, 'jeans-slim'], ['Pantalón de vestir', COL.carbon, 'vestir-pantalon'], ['Chino', COL.crema, 'chino']],
  zapatos: [['Botas Chelsea', COL.choco, 'botas'], ['Botines chukka', COL.camel, 'chukka'], ['Botas de trabajo', COL.tabaco, 'botas-trabajo']],
};
export const GEN = {
  arriba: [
    ['Camiseta', COL.oliva, 'camiseta'], ['Camiseta', COL.crema, 'camiseta'], ['Camiseta', COL.terra, 'camiseta'], ['Polo de punto', COL.crema, 'polo'],
    ['Polo de punto', COL.bosque, 'polo'], ['Polo', COL.vino, 'polo'], ['Camisa Oxford', COL.hueso, 'oxford'], ['Suéter', COL.camel, 'sueter'],
    ['Quarter-zip', COL.bosque, 'quarterzip'], ['Suéter', COL.vino, 'sueter'], ['Camisa de lino', COL.crema, 'lino'], ['Polo', COL.teal, 'polo'],
  ],
  abajo: [
    ['Chino', COL.marino, 'chino'], ['Jeans', COL.jean, 'jeans'], ['Chino', COL.camel, 'chino'], ['Chino', COL.khaki, 'chino'],
    ['Pantalón', COL.carbon, 'pantalon'], ['Pantalón de lino', COL.crema, 'chino'], ['Chino', COL.oliva, 'chino'],
  ],
  zapatos: [
    ['Mocasines', COL.choco, 'mocasines'], ['Tenis de piel', COL.crema, 'tenis'], ['Botas Chelsea', COL.choco, 'botas'], ['Mocasines', COL.vino, 'mocasines'], ['Tenis de piel', COL.camel, 'tenis'],
  ],
};

// ---------- Lecciones: aprende a vestirte paso a paso ----------
const ROSA = { name: 'Rosa bebé', hex: '#F6C9D6' };
const CENIZA = { name: 'Gris ceniza', hex: '#C9CCD1' };
export const LECCIONES = [
  {
    titulo: 'Las 3 partes de un outfit',
    nino: 'Un outfit es como un sándwich: pan de arriba, relleno y pan de abajo. Tu ropa tiene 3 partes: lo de ARRIBA (camisa), lo de ABAJO (pantalón) y los ZAPATOS.',
    ejemplos: [{ ok: true, texto: 'Arriba: polo crema · Abajo: chino marino · Zapatos: mocasines café', ropa: r(z('polo', COL.crema), z('chino', COL.marino), z('mocasines', COL.choco), { cinturon: COL.choco.hex }) }],
    pasos: ['Primero elige el pantalón: uno neutro (marino, jean, camel, khaki).', 'Después la camisa: un color de tu paleta.', 'Al final los zapatos: café, crema o el mismo tono que el cinturón.'],
  },
  {
    titulo: 'Claro con oscuro',
    nino: 'Tu cabello es oscuro y tu piel es media. Por eso te ves mejor cuando mezclas un color CLARO con uno OSCURO, como una galleta de chocolate con crema en el medio.',
    ejemplos: [
      { ok: true, texto: 'Polo crema (claro) + chino marino (oscuro). Se ve limpio y elegante.', ropa: r(z('polo', COL.crema), z('chino', COL.marino), z('mocasines', COL.choco), { cinturon: COL.choco.hex }) },
      { ok: false, texto: 'Gris ceniza + khaki: los dos claritos y apagados. Te ves cansado.', ropa: r(z('camiseta', CENIZA), z('chino', COL.khaki), z('tenis', COL.crema)) },
    ],
    pasos: ['Si la camisa es clara, el pantalón oscuro.', 'Si la camisa es oscura, el pantalón más claro.', 'Lo más fácil: crema arriba y marino abajo.'],
  },
  {
    titulo: 'Arriba, siempre de tu paleta',
    nino: 'La camisa está pegada a tu cara, como un marco alrededor de una foto. Si el marco es de un color que no te va, tu cara se ve pálida.',
    ejemplos: [
      { ok: true, texto: 'Camiseta terracota: le da luz a tu piel.', ropa: r(z('camiseta', COL.terra), z('jeans', COL.jean), z('tenis', COL.crema)) },
      { ok: false, texto: 'Camiseta rosa bebé: es fría y clarita, te apaga.', ropa: r(z('camiseta', ROSA), z('jeans', COL.jean), z('tenis', COL.crema)) },
    ],
    pasos: ['Para la camisa usa: crema, oliva, verde bosque, vino, terracota, camel o marino.', 'Si te encanta una camisa que no es de tu paleta, ponte encima una chaqueta de tu paleta.'],
  },
  {
    titulo: 'Cinturón y zapatos: iguales',
    nino: 'El cinturón y los zapatos son como hermanos gemelos: siempre del mismo color. Café con café, negro con negro.',
    ejemplos: [
      { ok: true, texto: 'Cinturón café + mocasines café.', ropa: r(z('oxford', COL.hueso), z('chino', COL.camel), z('mocasines', COL.choco), { cinturon: COL.choco.hex }) },
      { ok: false, texto: 'Cinturón negro + mocasines café: no combinan.', ropa: r(z('oxford', COL.hueso), z('chino', COL.camel), z('mocasines', COL.choco), { cinturon: COL.negro.hex }) },
    ],
    pasos: ['Antes de salir, mira tu cinturón y tus zapatos.', 'Si no son del mismo color, cambia uno de los dos.', 'Con tenis puedes no usar cinturón, o usar uno café.'],
  },
  {
    titulo: 'Máximo 3 colores',
    nino: 'Si mezclas muchos colores de plastilina, sale un color feo. Con la ropa pasa igual: cuenta los colores que llevas. Si son más de 3, quita uno.',
    ejemplos: [
      { ok: true, texto: '3 colores: oliva, jean y crema.', ropa: r(z('camiseta', COL.oliva), z('jeans', COL.jean), z('tenis', COL.crema)) },
      { ok: false, texto: '5 colores: mostaza, vino, teal, camel y crema. Demasiado.', ropa: r(z('camiseta', COL.mostaza), z('chino', COL.teal), z('tenis', COL.crema), { encima: z('overshirt', COL.vino), }) },
    ],
    pasos: ['Cuenta: camisa, chaqueta, pantalón y zapatos.', 'Los neutros (crema, café, marino) cuentan poco: úsalos de base.', 'Usa solo 1 color fuerte por outfit.'],
  },
  {
    titulo: 'El largo del pantalón',
    nino: 'El pantalón debe tocar apenas el zapato, como si le diera un besito. Si se arruga mucho abajo, está muy largo.',
    ejemplos: [
      { ok: true, texto: 'Toca el zapato sin arrugarse.', ropa: r(z('polo', COL.crema), z('chino', COL.marino), z('mocasines', COL.choco), { cinturon: COL.choco.hex }) },
      { ok: false, texto: 'Muy largo: se arruga encima del zapato.', ropa: r(z('polo', COL.crema), z('chino', COL.marino), z('mocasines', COL.choco), { cinturon: COL.choco.hex, largo: 'largo' }) },
    ],
    pasos: ['Párate derecho frente al espejo con los zapatos puestos.', 'Si el pantalón hace "acordeón" abajo, llévalo a una costurera para cortarlo.', 'Es barato y cambia todo.'],
  },
  {
    titulo: '¿Por dentro o por fuera?',
    nino: 'Las camisas con botones y los polos de punto van POR DENTRO del pantalón (con cinturón). Las camisetas y los suéteres van POR FUERA.',
    ejemplos: [
      { ok: true, texto: 'Camisa Oxford por dentro, con cinturón.', ropa: r(z('oxford', COL.hueso), z('chino', COL.marino), z('mocasines', COL.choco), { cinturon: COL.choco.hex }) },
      { ok: false, texto: 'Camisa Oxford por fuera con chinos: se ve desordenado.', ropa: r(z('oxford', COL.hueso), z('chino', COL.marino), z('mocasines', COL.choco), { dentro: false }) },
    ],
    pasos: ['Camisa de botones o polo de punto → por dentro + cinturón.', 'Camiseta, suéter o quarter-zip → por fuera.', 'La camiseta por fuera debe llegar a mitad del bolsillo del pantalón, no más abajo.'],
  },
  {
    titulo: 'La chaqueta abierta (capas)',
    nino: 'Una capa es ponerte algo encima, como el pan de un perro caliente. Un overshirt o un blazer abierto hace que un outfit sencillo se vea más pensado.',
    ejemplos: [
      { ok: true, texto: 'Overshirt terracota abierto sobre camiseta crema.', ropa: r(z('camiseta', COL.crema), z('chino', COL.khaki), z('tenis', COL.choco), { encima: z('overshirt', COL.terra) }) },
      { ok: true, texto: 'Blazer marino abierto sobre camisa crema (Old Money).', ropa: r(z('oxford', COL.crema), z('pantalon', COL.carbon), z('mocasines', COL.vino), { encima: z('blazer', COL.marino), cinturon: COL.vino.hex }) },
    ],
    pasos: ['La capa de encima, más oscura que la camiseta de abajo.', 'Ábrela: no la abotones.', 'El blazer debe tapar tu cinturón y un poquito más.'],
  },
  {
    titulo: 'Sport / Street con estilo',
    nino: 'La ropa deportiva es como el uniforme de un equipo: en la cancha está perfecta, pero en la calle hay que mezclarla bien para que no parezca que vas saliendo del gym.',
    ejemplos: [
      { ok: true, texto: 'Hoodie oliva + joggers carbón + tenis crema limpios.', ropa: r(z('hoodie', COL.oliva), z('joggers', COL.carbon), z('tenis', COL.crema)) },
      { ok: false, texto: 'Hoodie gris ceniza + shorts de gym + chancletas: se ve desarreglado.', ropa: r(z('hoodie', CENIZA), z('shorts', CENIZA), z('tenis', CENIZA)) },
    ],
    pasos: ['Usa ropa deportiva lisa o con un logo pequeño. Un solo logo grande por outfit.', 'Colores de tu paleta también en sport: oliva, carbón, negro, crema, vino, verde bosque.', 'Joggers con el puño en el tobillo y los tenis limpios. Nunca joggers con mocasines.', 'Mezcla: hoodie con jeans o cargo; camiseta con joggers y una bomber encima.', 'La ropa del gym (sudada, gastada) se queda en el gym.'],
  },
  {
    titulo: 'Old Money en 4 pasos',
    nino: 'Old Money es vestirse como alguien elegante y tranquilo: nada brilla, nada grita, todo es liso y te queda bien.',
    ejemplos: [{ ok: true, texto: 'Polo de punto, chino, cinturón y mocasines del mismo café, reloj sencillo.', ropa: r(z('polo', COL.bosque), z('chino', COL.camel), z('mocasines', COL.choco), { cinturon: COL.choco.hex, metal: 'oro' }) }],
    pasos: ['1. Ropa lisa: sin logos grandes ni letras.', '2. Telas buenas: algodón, lino, lana, punto.', '3. Colores tranquilos: crema, camel, marino, verde bosque.', '4. Que te quede a tu medida (ni apretado ni ancho).'],
  },
];

// ---------- Test de colorimetría ----------
export const QUIZ = [
  { q: '¿De qué color se ven las venas de tu muñeca con luz de día?', truco: 'Ponte junto a una ventana, voltea la mano y mira las venitas de la muñeca. Si parecen verdes, eres cálido. Si parecen azules o moradas, eres frío.', a: [
    { t: 'Verdes o verde-oliva', w: 2 }, { t: 'Azules o moradas', c: 2 }, { t: 'Una mezcla, no sé', w: 0 } ] },
  { q: '¿Qué te pasa con el sol?', truco: 'Piensa en la última vez que estuviste en la playa o al sol sin protector: ¿te pusiste dorado/moreno o rojo como camarón?', a: [
    { t: 'Me bronceo fácil, casi no me quemo', w: 1, d: 1 }, { t: 'Me quemo y me pongo rojo', c: 1, l: 1 }, { t: 'Me pasan las dos cosas', w: 0 } ] },
  { q: '¿Cuál es tu color natural de cabello?', truco: 'El color con el que naciste y que te crece en la raíz, no el teñido.', a: [
    { t: 'Negro', d: 2 }, { t: 'Castaño oscuro', d: 1, w: 1 }, { t: 'Castaño claro o rubio', l: 2 }, { t: 'Pelirrojo', w: 2 } ] },
  { q: '¿De qué color son tus ojos?', truco: 'Mírate en el espejo con luz de día, muy de cerca.', a: [
    { t: 'Café oscuro o negro', d: 2 }, { t: 'Miel o avellana', w: 1 }, { t: 'Verdes', w: 1, l: 1 }, { t: 'Azules o grises', c: 1, l: 1 } ] },
  { q: '¿Qué metal te ilumina más la cara?', truco: 'Ponte algo dorado (una cadena, un anillo o hasta papel de aluminio dorado) cerca de la cara y luego algo plateado. Con el que tu piel se vea más sana y con más luz, ese es.', a: [
    { t: 'Dorado', w: 2 }, { t: 'Plateado', c: 2 }, { t: 'Los dos me quedan igual', w: 0 } ] },
  { q: 'Cerca de tu cara, ¿qué te queda mejor?', truco: 'Pon una camiseta blanca pura debajo de tu cara y luego una crema. Con la que tu piel se vea más pareja, sin ojeras marcadas, esa es.', a: [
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

// Todos los colores para elegir (vestidor y armario). tipo: paleta = te favorece, neutro = sirve, evitar = no cerca de la cara
const cc = (grupo, tipo, lista) => lista.map(([name, hex]) => ({ name, hex, grupo, tipo, L: luzHex(hex) }));
function luzHex(hex) {
  const n = parseInt(hex.slice(1), 16);
  return Math.round(((0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255) * 100);
}
// p = de tu paleta (te favorece), n = sirve, e = evitar cerca de la cara (círculo rojo)
const FAMILIAS = [
  ['Blancos y cremas', [['Blanco óptico', '#FFFFFF', 'e'], ['Blanco hueso', '#F4EFE6', 'p'], ['Marfil', '#F3EBD8', 'p'], ['Crema', '#EFE6D2', 'p'], ['Lino natural', '#E5DCC5', 'p'], ['Avena', '#D8CBB0', 'p'], ['Champán', '#E8D8B5', 'n'], ['Beige', '#D9C7A7', 'p'], ['Arena', '#C2B280', 'p'], ['Khaki', '#C8B38A', 'p']]],
  ['Cafés', [['Camel', '#B5835A', 'p'], ['Caramelo', '#A8693A', 'p'], ['Canela', '#A0522D', 'p'], ['Avellana', '#8E6B4A', 'p'], ['Tabaco', '#8B5A2B', 'p'], ['Coñac', '#9A4E1C', 'p'], ['Moka', '#6F4E37', 'p'], ['Castaño', '#6B3A2A', 'p'], ['Café chocolate', '#4A2C1F', 'p'], ['Café espresso', '#3B2418', 'p'], ['Taupe', '#8B7D6B', 'n'], ['Gris pardo', '#8B8378', 'n']]],
  ['Grises y negro', [['Gris carbón', '#3A3A3A', 'p'], ['Grafito', '#4A4A4A', 'n'], ['Gris medio', '#7A7A7A', 'n'], ['Negro', '#1A1A1A', 'n'], ['Gris claro', '#BDBDBD', 'e'], ['Gris ceniza', '#C9CCD1', 'e'], ['Gris perla', '#DCDCE0', 'e'], ['Gris azulado', '#8A9BA8', 'e'], ['Plateado', '#C0C0C0', 'e']]],
  ['Verdes', [['Verde oliva', '#6B6B2E', 'p'], ['Verde caqui', '#8A8A50', 'p'], ['Verde musgo', '#5E6B3A', 'p'], ['Verde militar', '#4B5320', 'p'], ['Verde aceituna oscuro', '#3B3C1E', 'p'], ['Verde bosque', '#1F4D2B', 'p'], ['Verde botella', '#0F3D2E', 'p'], ['Teal profundo', '#1F5A5A', 'p'], ['Verde petróleo', '#1E4D5C', 'p'], ['Verde salvia', '#8A9A6E', 'n'], ['Verde esmeralda', '#009B77', 'n'], ['Verde Kelly', '#2E9E4F', 'e'], ['Verde jade', '#00A86B', 'e'], ['Verde manzana', '#8DB600', 'e'], ['Verde lima', '#9ACD32', 'e'], ['Verde pistacho', '#93C572', 'e'], ['Verde menta', '#B8E6D0', 'e'], ['Verde agua', '#7FD1B9', 'e'], ['Verde neón', '#39FF14', 'e']]],
  ['Azules', [['Azul marino', '#1B2A4A', 'p'], ['Azul noche', '#141C33', 'p'], ['Jean oscuro', '#2E3F5C', 'p'], ['Azul índigo', '#2E3A6E', 'n'], ['Azul pizarra', '#4A5D73', 'n'], ['Azul rey', '#1F3FBF', 'n'], ['Azul acero', '#4A6A8A', 'n'], ['Jean claro', '#7E9CC0', 'n'], ['Azul cobalto', '#0047AB', 'e'], ['Azul eléctrico', '#1F51FF', 'e'], ['Turquesa', '#30D5C8', 'e'], ['Celeste', '#87CEEB', 'e'], ['Azul cielo', '#A9CCE8', 'e'], ['Azul bebé', '#BFD7ED', 'e'], ['Azul hielo', '#D6E8F5', 'e']]],
  ['Rojos y vinos', [['Burgundy', '#6D1A2A', 'p'], ['Vino tinto', '#5A1220', 'p'], ['Granate', '#7B1E2B', 'p'], ['Rojo ladrillo', '#8B3A2B', 'p'], ['Óxido', '#A0432A', 'p'], ['Terracota', '#B5502E', 'p'], ['Rojo tomate', '#C1440E', 'p'], ['Carmesí', '#A0001C', 'n'], ['Rojo cereza', '#B2002A', 'n'], ['Coral', '#FF7F50', 'n'], ['Rojo puro', '#D10000', 'e'], ['Rojo escarlata', '#FF2400', 'e'], ['Rojo frambuesa', '#C72C6C', 'e'], ['Salmón', '#FA8072', 'e']]],
  ['Rosas', [['Rosa viejo', '#C08081', 'n'], ['Rosa palo', '#E8B8B0', 'e'], ['Rosa salmón', '#F4A38C', 'e'], ['Rosa bebé', '#F6C9D6', 'e'], ['Rosa chicle', '#F06AB0', 'e'], ['Fucsia', '#FF00A8', 'e'], ['Magenta', '#C2007A', 'e'], ['Rosa neón', '#FF2E9A', 'e']]],
  ['Morados', [['Berenjena', '#4B2A3A', 'p'], ['Ciruela', '#5B2A4A', 'n'], ['Uva', '#5D3A6E', 'n'], ['Morado', '#6A2C91', 'e'], ['Violeta', '#8F00FF', 'e'], ['Malva', '#B784A7', 'e'], ['Lavanda', '#B9A7E0', 'e'], ['Lila claro', '#D8C8EC', 'e']]],
  ['Amarillos, naranjas y dorados', [['Mostaza', '#B8860B', 'p'], ['Ocre', '#C08A2E', 'p'], ['Miel', '#C99A3B', 'p'], ['Ámbar', '#C77B12', 'p'], ['Dorado', '#C9A24A', 'p'], ['Dorado viejo', '#A67C2E', 'p'], ['Bronce', '#8C6A3B', 'p'], ['Calabaza', '#C2621E', 'p'], ['Naranja quemado', '#CC5500', 'p'], ['Mandarina', '#F28500', 'n'], ['Naranja', '#FF8C00', 'n'], ['Durazno', '#FFCBA4', 'e'], ['Amarillo canario', '#FFEF00', 'e'], ['Amarillo limón', '#F4E04D', 'e'], ['Amarillo pastel', '#FFF1A8', 'e'], ['Amarillo neón', '#E6FF2E', 'e'], ['Naranja fosforescente', '#FF6A13', 'e']]],
];
const TIPOS_LETRA = { p: 'paleta', n: 'neutro', e: 'evitar' };
export const COLORES = FAMILIAS.flatMap(([fam, lista]) => lista.map(([name, hex, t]) => ({
  name, hex, tipo: TIPOS_LETRA[t], familia: fam, L: luzHex(hex),
  grupo: t === 'e' ? 'Evitar cerca de la cara · ' + fam : fam,
})));
// El color de la lista más parecido a un código (para que la IA sea precisa)
export function colorCercano(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return null;
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  let mejor = null, dmin = Infinity;
  COLORES.forEach((c) => {
    const m = parseInt(c.hex.slice(1), 16);
    const r2 = (m >> 16) & 255, g2 = (m >> 8) & 255, b2 = m & 255;
    const rm = (r + r2) / 2;
    const d = (2 + rm / 256) * (r - r2) ** 2 + 4 * (g - g2) ** 2 + (2 + (255 - rm) / 256) * (b - b2) ** 2;
    if (d < dmin) { dmin = d; mejor = c; }
  });
  return mejor;
}

export const GRUPOS_COLOR = [...new Set([...COLORES.filter((c) => c.tipo !== 'evitar'), ...COLORES.filter((c) => c.tipo === 'evitar')].map((c) => c.grupo))];
export const colorPorHex = (hex) => COLORES.find((c) => c.hex.toLowerCase() === (hex || '').toLowerCase());
export const TIPO_COLOR = {
  paleta: '✓ De tu paleta: te favorece',
  neutro: '~ Sirve, pero no es de los mejores para ti',
  evitar: '⚠️ Evítalo cerca de la cara (en pantalón o zapatos sí puedes)',
};

export const WARDROBE_COLORS = [...COLORES.map((c) => ({ ...c, other: c.tipo === 'evitar' })), { name: 'Otro (fuera de paleta)', hex: '#B9B2A6', L: 70, other: true, grupo: 'Otro', tipo: 'evitar' }];


// ---------- Guía de ajuste: cómo te debe quedar cada prenda ----------
const cam = (extra = {}) => ({ arriba: { tipo: 'camiseta', hex: COL.oliva.hex }, abajo: { tipo: 'jeans', hex: COL.jean.hex }, zapatos: { tipo: 'tenis', hex: COL.crema.hex }, ...extra });
const cami = (extra = {}) => ({ arriba: { tipo: 'oxford', hex: COL.crema.hex }, abajo: { tipo: 'chino', hex: COL.marino.hex }, zapatos: { tipo: 'mocasines', hex: COL.choco.hex }, cinturon: COL.choco.hex, ...extra });
export const AJUSTE = [
  {
    prenda: 'Camiseta', tipo: 'camiseta',
    ejemplos: [{ ok: true, texto: 'A tu medida', ropa: cam() }, { ok: false, texto: 'Muy grande', ropa: cam({ ajuste: 'grande' }) }, { ok: false, texto: 'Muy apretada', ropa: cam({ ajuste: 'apretado' }) }],
    puntos: ['La costura del hombro cae justo en la punta de tu hombro.', 'La manga llega a la mitad de tu brazo (bíceps).', 'El largo tapa el cinturón y llega a mitad del bolsillo del pantalón.', 'No se pegan las líneas del pecho ni de la barriga (si se marcan, es muy chica).'],
  },
  {
    prenda: 'Camisa de botones', tipo: 'oxford',
    ejemplos: [{ ok: true, texto: 'Manga correcta', ropa: cami() }, { ok: false, texto: 'Manga muy larga', ropa: cami({ mangaLarga: true }) }],
    puntos: ['El puño (final de la manga) llega donde empieza tu mano.', 'Cerrada, entra un dedo entre el cuello y tu cuello.', 'Los botones del pecho no se abren ni hacen "ojitos".', 'Va por dentro del pantalón, con cinturón.'],
  },
  {
    prenda: 'Pantalón / chino', tipo: 'chino',
    ejemplos: [{ ok: true, texto: 'Toca el zapato', ropa: cami() }, { ok: false, texto: 'Muy largo', ropa: cami({ largo: 'largo' }) }],
    puntos: ['La cintura queda firme sin cinturón, pero sin apretar.', 'El largo toca apenas el zapato: sin "acordeón" abajo.', 'Corte recto o slim (ni pegado como leggings ni ancho como saco).', 'Un sastre o costurera lo arregla barato.'],
  },
  {
    prenda: 'Shorts', tipo: 'shorts',
    ejemplos: [{ ok: true, texto: 'Arriba de la rodilla', ropa: cam({ abajo: { tipo: 'shorts', hex: COL.khaki.hex } }) }, { ok: false, texto: 'Debajo de la rodilla', ropa: cam({ abajo: { tipo: 'shorts', hex: COL.khaki.hex }, largo: 'largo' }) }],
    puntos: ['Terminan 3 a 5 dedos ARRIBA de la rodilla.', 'Los que pasan la rodilla te hacen ver más bajito.', 'De tela (chino o lino) se ven más elegantes que los deportivos.'],
  },
  {
    prenda: 'Blazer', tipo: 'blazer',
    ejemplos: [{ ok: true, texto: 'Blazer a tu medida', ropa: cami({ encima: { tipo: 'blazer', hex: COL.marino.hex } }) }],
    puntos: ['El hombro del blazer termina donde termina tu hombro (sin hueco ni arruga).', 'Cerrado con un botón, no hace una "X" de arrugas.', 'La manga deja ver un poquito (1 cm) del puño de la camisa.', 'El largo tapa tu trasero (más o menos).'],
  },
  {
    prenda: 'Zapatos', tipo: 'mocasines',
    ejemplos: [],
    puntos: ['Entre la punta del zapato y tu dedo gordo cabe un dedo de espacio.', 'El talón no se sale al caminar.', 'Los mocasines de piel se estiran un poco con el uso: cómpralos justos.'],
  },
];

// ---------- Cuidado de la ropa ----------
export const CUIDADO = [
  { t: 'Algodón (camisetas, polos, chinos)', i: '👕', pasos: ['Lava con agua fría y voltea la ropa al revés: el color dura más.', 'Seca a la sombra o en secadora suave: el sol fuerte decolora.', 'Las camisetas, dobladas. Las camisas, en gancho.'] },
  { t: 'Lino', i: '🌿', pasos: ['Lava a mano o en ciclo delicado, agua fría.', 'Cuélgalo húmedo y estíralo con las manos: plancha menos.', 'Que se arrugue un poco es normal y se ve elegante.'] },
  { t: 'Punto y suéteres (lana, merino)', i: '🧶', pasos: ['Lava a mano con agua fría y poco jabón, sin retorcer.', 'Sécalos ACOSTADOS sobre una toalla: colgados se estiran.', 'Guárdalos doblados, nunca en gancho.'] },
  { t: 'Jeans', i: '👖', pasos: ['Lávalos poco (cada 5–10 usos) y al revés.', 'Agua fría para que no pierdan el color oscuro.', 'Nunca en secadora caliente: encogen.'] },
  { t: 'Zapatos de piel (mocasines, botas)', i: '👞', pasos: ['Limpia el polvo con un paño seco después de usarlos.', 'Una vez al mes: crema para piel del mismo color.', 'Guárdalos con hormas o papel adentro para que no se deformen.'] },
  { t: 'Tenis de piel blancos/crema', i: '👟', pasos: ['Límpialos seguido con un paño húmedo y un poco de jabón.', 'La suela, con un cepillo de dientes viejo.', 'Lava los cordones aparte o cámbialos: se ven como nuevos.'] },
  { t: 'Planchar fácil', i: '♨️', pasos: ['Plancha la camisa en este orden: cuello, puños, mangas, espalda y frente.', 'El algodón y el lino, un poco húmedos: se planchan más rápido.', 'Sin plancha: cuelga la camisa en el baño mientras te duchas, el vapor quita arrugas.'] },
];
