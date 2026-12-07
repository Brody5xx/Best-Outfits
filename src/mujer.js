// 👗 Outfits de ejemplo para mujer (los colores se adaptan a la estación de cada persona)
import { COL } from './data';

const p = (part, item, c, tipo) => ({ part, item, hex: c.hex, tipo });
const r = (arriba, abajo, zapatos, extra = {}) => ({ arriba, abajo, zapatos, ...extra });
const z = (tipo, c) => ({ tipo, hex: c.hex });
const vestido = (tipo, c, zap, extra = {}) => ({ arriba: z(tipo, c), abajo: z(tipo, c), zapatos: zap, ...extra });

export const OUTFITS_MUJER = {
  casual: [
    { when: 'Día a día', name: 'Jeans + blusa + bailarinas', tip: 'Blusa por fuera o metida solo por delante (el "medio tuck"). Bailarinas del mismo tono que la cartera.',
      ropa: r(z('blusa', COL.crema), z('jeans', COL.jean), z('bailarinas', COL.camel)),
      pieces: [p('Arriba', 'Blusa crema', COL.crema, 'blusa'), p('Abajo', 'Jeans recto oscuro', COL.jean, 'jeans'), p('Zapatos', 'Bailarinas camel', COL.camel, 'bailarinas'), p('Cartera', 'Cartera camel', COL.camel, 'cartera')] },
    { when: 'Fin de semana', name: 'Camiseta + jeans anchos + tenis', tip: 'Camiseta lisa metida en jeans de tiro alto: alarga las piernas. Tenis blancos limpios.',
      ropa: r(z('camiseta', COL.oliva), z('jeans-ancho', COL.jean), z('tenis', COL.hueso)),
      pieces: [p('Arriba', 'Camiseta oliva', COL.oliva, 'camiseta'), p('Abajo', 'Jeans anchos', COL.jean, 'jeans-ancho'), p('Zapatos', 'Tenis blanco hueso', COL.hueso, 'tenis')] },
    { when: 'Paseo', name: 'Vestido midi + tenis', tip: 'Un vestido con tenis es cómodo y moderno. Agrega una chaqueta de mezclilla si refresca.',
      ropa: vestido('vestido-midi', COL.terra, z('tenis', COL.hueso), { encima: z('chaqueta-jean', COL.jean) }),
      pieces: [p('Vestido', 'Vestido midi terracota', COL.terra, 'vestido-midi'), p('Encima', 'Chaqueta de mezclilla', COL.jean, 'chaqueta-jean'), p('Zapatos', 'Tenis blancos', COL.hueso, 'tenis')] },
  ],
  oldmoney: [
    { when: 'Brunch o club', name: 'Suéter sobre los hombros', tip: 'Suéter de punto anudado en los hombros, pantalón claro y mocasines: elegancia sin esfuerzo.',
      ropa: r(z('oxford', COL.hueso), z('chino', COL.crema), z('mocasines', COL.choco), { cinturon: COL.choco.hex }),
      pieces: [p('Arriba', 'Camisa blanco hueso', COL.hueso, 'oxford'), p('Abajo', 'Pantalón crema', COL.crema, 'chino'), p('Zapatos', 'Mocasines chocolate', COL.choco, 'mocasines'), p('Encima', 'Suéter marino en los hombros', COL.marino, 'sueter')] },
    { when: 'Comida elegante', name: 'Falda midi + cárdigan', tip: 'Cárdigan abotonado, falda midi y bailarinas. Joyería fina, nada grande.',
      ropa: r(z('cardigan', COL.bosque), z('falda-midi', COL.camel), z('bailarinas', COL.choco)),
      pieces: [p('Arriba', 'Cárdigan verde bosque', COL.bosque, 'cardigan'), p('Abajo', 'Falda midi camel', COL.camel, 'falda-midi'), p('Zapatos', 'Bailarinas chocolate', COL.choco, 'bailarinas'), p('Joyería', 'Aretes de perla', COL.hueso, 'aretes')] },
    { when: 'Tarde de verano', name: 'Vestido de lino', tip: 'Vestido largo de lino con alpargatas y sombrero: el verano Old Money.',
      ropa: vestido('vestido-largo', COL.crema, z('alpargatas', COL.camel), { sombrero: COL.panama.hex }),
      pieces: [p('Vestido', 'Vestido largo de lino crema', COL.crema, 'vestido-largo'), p('Zapatos', 'Alpargatas camel', COL.camel, 'alpargatas'), p('Sombrero', 'Sombrero de paja', COL.panama, 'sombrero')] },
  ],
  sport: [
    { when: 'Athleisure', name: 'Leggings + sudadera oversize', tip: 'Sudadera grande con leggings y tenis: cómodo pero con intención. Cola alta y aretes pequeños.',
      ropa: r(z('crewneck', COL.carbon), z('leggings', COL.negro), z('tenis', COL.hueso), { ajuste: 'grande' }),
      pieces: [p('Arriba', 'Sudadera gris carbón', COL.carbon, 'crewneck'), p('Abajo', 'Leggings negros', COL.negro, 'leggings'), p('Zapatos', 'Tenis blancos', COL.hueso, 'tenis')] },
    { when: 'Street', name: 'Cargo + crop + bomber', tip: 'Pantalón cargo de tiro alto, top corto y bomber: look urbano equilibrado (ancho abajo, corto arriba).',
      ropa: r(z('crop', COL.crema), z('cargo', COL.oliva), z('tenis-alto', COL.hueso), { encima: z('bomber', COL.negro) }),
      pieces: [p('Encima', 'Bomber negro', COL.negro, 'bomber'), p('Arriba', 'Crop top crema', COL.crema, 'crop'), p('Abajo', 'Cargo oliva', COL.oliva, 'cargo'), p('Zapatos', 'Tenis altos blancos', COL.hueso, 'tenis-alto')] },
    { when: 'Gym con estilo', name: 'Conjunto deportivo', tip: 'Top y leggings del mismo color (conjunto) se ven más caros. Tenis limpios.',
      ropa: r(z('top', COL.bosque), z('leggings', COL.bosque), z('tenis', COL.hueso)),
      pieces: [p('Arriba', 'Top deportivo verde bosque', COL.bosque, 'top'), p('Abajo', 'Leggings verde bosque', COL.bosque, 'leggings'), p('Zapatos', 'Tenis blancos', COL.hueso, 'tenis')] },
  ],
  verano: [
    { when: 'Playa o calor', name: 'Lino total', tip: 'Camisa de lino abierta sobre top y shorts de lino. Sandalias planas.',
      ropa: r(z('lino', COL.crema), z('shorts-lino', COL.khaki), z('sandalias', COL.camel)),
      pieces: [p('Arriba', 'Camisa de lino crema', COL.crema, 'lino'), p('Abajo', 'Shorts de lino beige', COL.khaki, 'shorts-lino'), p('Zapatos', 'Sandalias camel', COL.camel, 'sandalias')] },
    { when: 'Cena con calor', name: 'Vestido midi + sandalias de tacón', tip: 'Vestido fluido y sandalias de tacón fino. Cartera pequeña y aretes dorados.',
      ropa: vestido('vestido-midi', COL.vino, z('sandalias-tacon', COL.camel)),
      pieces: [p('Vestido', 'Vestido midi vino', COL.vino, 'vestido-midi'), p('Zapatos', 'Sandalias de tacón camel', COL.camel, 'sandalias-tacon'), p('Cartera', 'Cartera pequeña', COL.camel, 'cartera')] },
    { when: 'Paseo', name: 'Falda larga + top', tip: 'Falda larga con un top sencillo y alpargatas: fresco y femenino.',
      ropa: r(z('top', COL.hueso), z('falda-larga', COL.terra), z('alpargatas', COL.camel)),
      pieces: [p('Arriba', 'Top blanco hueso', COL.hueso, 'top'), p('Abajo', 'Falda larga terracota', COL.terra, 'falda-larga'), p('Zapatos', 'Alpargatas camel', COL.camel, 'alpargatas')] },
  ],
  elegante: [
    { when: 'Boda o evento', name: 'Vestido largo', tip: 'Vestido largo de un solo color, tacones finos y joyería del metal de tu estación.',
      ropa: vestido('vestido-largo', COL.bosque, z('tacones', COL.choco)),
      pieces: [p('Vestido', 'Vestido largo verde bosque', COL.bosque, 'vestido-largo'), p('Zapatos', 'Tacones chocolate', COL.choco, 'tacones'), p('Joyería', 'Aretes dorados', COL.mostaza, 'aretes')] },
    { when: 'Oficina', name: 'Traje de pantalón', tip: 'Blazer y pantalón de vestir del mismo tono, blusa de seda y mocasines o tacones bajos.',
      ropa: r(z('vestir', COL.crema), z('vestir-pantalon', COL.marino), z('mocasines', COL.choco), { encima: z('blazer', COL.marino) }),
      pieces: [p('Encima', 'Blazer azul marino', COL.marino, 'blazer'), p('Arriba', 'Blusa de seda crema', COL.crema, 'vestir'), p('Abajo', 'Pantalón de vestir marino', COL.marino, 'vestir-pantalon'), p('Zapatos', 'Mocasines chocolate', COL.choco, 'mocasines')] },
    { when: 'Cena elegante', name: 'Falda midi + cuello alto', tip: 'Cuello alto metido en una falda midi y botines: elegante y cómodo.',
      ropa: r(z('cuello-alto', COL.negro), z('falda-midi', COL.camel), z('botines', COL.choco)),
      pieces: [p('Arriba', 'Cuello alto negro', COL.negro, 'cuello-alto'), p('Abajo', 'Falda midi camel', COL.camel, 'falda-midi'), p('Zapatos', 'Botines chocolate', COL.choco, 'botines')] },
  ],
  invierno: [
    { when: 'Frío elegante', name: 'Abrigo largo', tip: 'Abrigo largo sobre suéter y jeans, con botas altas. Bufanda en tu color.',
      ropa: r(z('sueter', COL.crema), z('jeans-slim', COL.jean), z('botas-altas', COL.choco), { encima: z('abrigo', COL.camel) }),
      pieces: [p('Encima', 'Abrigo camel', COL.camel, 'abrigo'), p('Arriba', 'Suéter crema', COL.crema, 'sueter'), p('Abajo', 'Jeans slim oscuro', COL.jean, 'jeans-slim'), p('Zapatos', 'Botas altas chocolate', COL.choco, 'botas-altas')] },
    { when: 'Día de frío', name: 'Gabardina + falda', tip: 'Gabardina, cuello alto, falda midi y botines. Pantys opacas si hace mucho frío.',
      ropa: r(z('cuello-alto', COL.vino), z('falda-midi', COL.carbon), z('botines', COL.negro), { encima: z('trench', COL.khaki) }),
      pieces: [p('Encima', 'Gabardina khaki', COL.khaki, 'trench'), p('Arriba', 'Cuello alto vino', COL.vino, 'cuello-alto'), p('Abajo', 'Falda midi gris carbón', COL.carbon, 'falda-midi'), p('Zapatos', 'Botines negros', COL.negro, 'botines')] },
    { when: 'Noche fría', name: 'Cuero + vestido', tip: 'Chaqueta de cuero sobre vestido corto con botas: rudo y femenino.',
      ropa: vestido('vestido-corto', COL.bosque, z('botas-altas', COL.negro), { encima: z('cuero', COL.negro) }),
      pieces: [p('Encima', 'Chaqueta de cuero negra', COL.negro, 'cuero'), p('Vestido', 'Vestido corto verde bosque', COL.bosque, 'vestido-corto'), p('Zapatos', 'Botas altas negras', COL.negro, 'botas-altas')] },
  ],
};

// Prendas para el generador (nombre, tipo); el color lo pone el generador
export const GEN_MUJER = {
  casual: { arriba: [['Blusa', 'blusa'], ['Camiseta', 'camiseta'], ['Top', 'top'], ['Camisa', 'oxford'], ['Suéter', 'sueter']], abajo: [['Jeans', 'jeans'], ['Jeans anchos', 'jeans-ancho'], ['Falda midi', 'falda-midi'], ['Pantalón ancho', 'plisado']], zapatos: [['Tenis', 'tenis'], ['Bailarinas', 'bailarinas'], ['Mules', 'mules'], ['Sandalias', 'sandalias']] },
  oldmoney: { arriba: [['Camisa', 'oxford'], ['Cárdigan', 'cardigan'], ['Polo', 'polo'], ['Suéter', 'sueter']], abajo: [['Pantalón chino', 'chino'], ['Falda midi', 'falda-midi'], ['Pantalón de vestir', 'vestir-pantalon']], zapatos: [['Mocasines', 'mocasines'], ['Bailarinas', 'bailarinas']] },
  sport: { arriba: [['Sudadera', 'crewneck'], ['Hoodie', 'hoodie'], ['Top', 'top'], ['Crop top', 'crop']], abajo: [['Leggings', 'leggings'], ['Joggers', 'joggers'], ['Cargo', 'cargo']], zapatos: [['Tenis', 'tenis'], ['Tenis altos', 'tenis-alto']] },
  verano: { arriba: [['Camisa de lino', 'lino'], ['Top', 'top'], ['Blusa', 'blusa'], ['Vestido midi', 'vestido-midi']], abajo: [['Shorts de lino', 'shorts-lino'], ['Falda larga', 'falda-larga'], ['Pantalón de lino', 'lino-pantalon']], zapatos: [['Sandalias', 'sandalias'], ['Alpargatas', 'alpargatas'], ['Sandalias de tacón', 'sandalias-tacon']] },
  elegante: { arriba: [['Blusa de seda', 'vestir'], ['Cuello alto', 'cuello-alto'], ['Vestido largo', 'vestido-largo'], ['Body', 'body']], abajo: [['Pantalón de vestir', 'vestir-pantalon'], ['Falda midi', 'falda-midi'], ['Pantalón palazzo', 'plisado']], zapatos: [['Tacones', 'tacones'], ['Sandalias de tacón', 'sandalias-tacon'], ['Mules', 'mules']] },
  invierno: { arriba: [['Suéter', 'sueter'], ['Cuello alto', 'cuello-alto'], ['Cárdigan', 'cardigan']], abajo: [['Jeans slim', 'jeans-slim'], ['Falda midi', 'falda-midi'], ['Pantalón de vestir', 'vestir-pantalon']], zapatos: [['Botines', 'botines'], ['Botas altas', 'botas-altas']] },
};

// Fondo de armario para mujer: [tipo, nombre, qué buscar, color: n0..n5 = neutro, a0..a7 = color de tu paleta]
export const SHOP_MUJER_BASE = [
  ['jeans', 'Jeans recto oscuro', 'Tiro alto, azul oscuro parejo, sin rotos. Que el largo toque el tobillo.', 'jean'],
  ['camiseta', 'Camiseta lisa', 'Algodón grueso que no se transparente. Cuello redondo o en V.', 'n0'],
  ['blusa', 'Blusa fluida', 'Tela que caiga suave (viscosa o seda). Es tu pieza para verte arreglada sin esfuerzo.', 'a0'],
  ['oxford', 'Camisa clásica', 'Algodón con un poco de estructura. Úsala abierta, anudada o metida.', 'n0'],
  ['vestir-pantalon', 'Pantalón de vestir', 'Tiro alto y pierna recta o ancha. Te sirve para la oficina y para salir.', 'n3'],
  ['falda-midi', 'Falda midi', 'Que llegue debajo de la rodilla. Plisada o lisa, en un neutro tuyo.', 'n1'],
  ['vestido-midi', 'Vestido midi', 'Un vestido liso de tu paleta: con tenis de día, con tacones de noche.', 'a1'],
  ['sueter', 'Suéter de punto fino', 'Lana merino o algodón. Va con jeans, faldas y pantalón de vestir.', 'a2'],
  ['cardigan', 'Cárdigan', 'Corto y abotonado: se usa abierto o cerrado como blusa.', 'n1'],
  ['blazer', 'Blazer', 'Hombros a tu medida y que cierre sin jalar. Sube el nivel de cualquier outfit.', 'n3'],
  ['trench', 'Gabardina', 'La chaqueta más elegante para entretiempo y lluvia.', 'n2'],
  ['tenis', 'Tenis blancos de piel', 'Lisos, sin logos grandes. Límpialos seguido.', 'blanco'],
  ['bailarinas', 'Bailarinas o mocasines', 'Cómodos y elegantes para todos los días.', 'n4'],
  ['tacones', 'Tacones medios', 'De 5 a 7 cm, cómodos. En un neutro de tu paleta o color piel (alargan la pierna).', 'n4'],
  ['botines', 'Botines', 'Tacón bajo o medio. Con jeans, faldas y vestidos.', 'n4'],
  ['cartera', 'Cartera estructurada', 'Mediana, sin logos grandes, del mismo tono que tus zapatos.', 'n4'],
  ['aretes', 'Aretes sencillos', 'En el metal de tu estación. Pequeños para el día, más grandes para la noche.', 'metal'],
  ['leggings', 'Leggings negros o carbón', 'Tela gruesa que no transparente. Para el gym y looks athleisure.', 'oscuro'],
  ['crewneck', 'Sudadera lisa', 'Sin letras grandes. Para el día relajado y el look deportivo.', 'a3'],
];
