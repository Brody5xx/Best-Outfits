// 🎨 Las 12 estaciones de colorimetría. La app se adapta a la estación de cada persona.
// mejores = te favorecen · neutros = tu base · evitar = lejos de la cara
export const ESTACIONES = {
  'primavera-clara': {
    nombre: 'Primavera Clara', familia: 'Primavera', temp: 'cálido-neutro', valor: 'claro', croma: 'medio', metal: 'oro claro o rosado',
    intro: 'Piel clara con subtono dorado suave, cabello rubio, castaño claro o miel y ojos claros. Te favorecen los colores claros, cálidos y luminosos.',
    mejores: [['Durazno', '#FFC8A2'], ['Coral claro', '#F88379'], ['Salmón', '#FA9A85'], ['Amarillo mantequilla', '#F6E3A1'], ['Verde menta cálido', '#A8D5BA'], ['Verde manzana suave', '#B5D99C'], ['Aqua', '#7FD1C7'], ['Azul cielo cálido', '#87BFE3'], ['Periwinkle', '#9FA8DA'], ['Lila cálido', '#C3A6D8'], ['Rosa claro cálido', '#F7B6B0'], ['Turquesa claro', '#5CC8C2'], ['Camel claro', '#D2B48C'], ['Verde salvia claro', '#B2C8A0']],
    neutros: [['Marfil', '#FFF8E7'], ['Crema', '#F3E5C8'], ['Beige claro', '#E8D5B5'], ['Camel claro', '#D2B48C'], ['Gris cálido claro', '#C8C0B4'], ['Azul marino suave', '#3E5C86'], ['Café leche', '#A67B5B']],
    evitar: [['Negro', '#111111', 'Es muy duro para tus rasgos suaves: te apaga.', 'Azul marino suave'], ['Vino oscuro', '#5A1220', 'Muy profundo para tu luz.', 'Coral claro'], ['Café chocolate', '#3B2418', 'Te pesa en la cara.', 'Camel claro'], ['Gris carbón', '#3A3A3A', 'Te quita luz.', 'Gris cálido claro'], ['Fucsia', '#FF00A8', 'Demasiado intenso y frío.', 'Rosa claro cálido']],
  },
  'primavera-calida': {
    nombre: 'Primavera Cálida', familia: 'Primavera', temp: 'cálido', valor: 'medio', croma: 'medio-brillante', metal: 'dorado',
    intro: 'Piel con subtono dorado o melocotón, cabello castaño dorado, pelirrojo o rubio cálido y ojos verdes, miel o avellana. Te favorecen los colores cálidos y alegres.',
    mejores: [['Coral', '#FF7F50'], ['Naranja mandarina', '#F28500'], ['Amarillo dorado', '#F5C242'], ['Verde manzana', '#8DB600'], ['Verde hierba', '#5DA130'], ['Turquesa cálido', '#30B5A6'], ['Aqua', '#4FC1B0'], ['Durazno', '#FFB07C'], ['Rojo tomate', '#E2442F'], ['Camel', '#C19A6B'], ['Dorado', '#D4A537'], ['Verde oliva claro', '#9A9A4A'], ['Azul turquesa', '#1CA3A3'], ['Terracota clara', '#D2734D']],
    neutros: [['Marfil', '#FFF8E7'], ['Crema', '#F0E2C2'], ['Camel', '#C19A6B'], ['Khaki', '#C8B38A'], ['Café dorado', '#8B5A2B'], ['Azul marino cálido', '#2C3E66'], ['Gris cálido', '#A79E8F']],
    evitar: [['Negro', '#111111', 'Te endurece las facciones.', 'Café dorado'], ['Blanco óptico', '#FFFFFF', 'Muy frío y brillante para tu piel.', 'Marfil'], ['Gris frío', '#9EA3AA', 'Te ves pálido o cansado.', 'Gris cálido'], ['Fucsia', '#FF00A8', 'Es frío: choca con tu dorado.', 'Coral'], ['Azul hielo', '#D6E8F5', 'Te apaga.', 'Aqua']],
  },
  'primavera-brillante': {
    nombre: 'Primavera Brillante', familia: 'Primavera', temp: 'cálido-neutro', valor: 'medio', croma: 'brillante', metal: 'dorado brillante',
    intro: 'Alto contraste y mirada brillante: ojos claros e intensos o muy oscuros con piel cálida luminosa. Te favorecen los colores vivos, limpios y cálidos.',
    mejores: [['Rojo amapola', '#E8352B'], ['Coral intenso', '#FF5A47'], ['Naranja vivo', '#FF7F11'], ['Amarillo sol', '#FFD300'], ['Verde esmeralda cálido', '#00A86B'], ['Verde lima suave', '#7FC241'], ['Turquesa', '#1FC2C2'], ['Azul rey cálido', '#1E5AC8'], ['Fucsia cálido', '#E8417A'], ['Violeta', '#7B4FC4'], ['Aqua', '#2EC4B6'], ['Rosa sandía', '#F25C70'], ['Azul cobalto', '#1F4FBF'], ['Verde jade', '#00A877']],
    neutros: [['Blanco cálido', '#FBF7EE'], ['Crema', '#F3E5C8'], ['Camel', '#C19A6B'], ['Azul marino', '#1B2A4A'], ['Gris carbón cálido', '#45403A'], ['Café chocolate', '#4A2C1F']],
    evitar: [['Colores empolvados', '#B8A9A6', 'Te apagan: necesitas brillo.', 'Coral intenso'], ['Beige grisáceo', '#BDB5A6', 'Se pierde en tu piel.', 'Crema'], ['Mostaza apagada', '#A08A3C', 'Muy opaco para ti.', 'Amarillo sol'], ['Gris medio', '#8A8A8A', 'Te quita vida.', 'Azul marino'], ['Malva', '#B784A7', 'Demasiado suave y frío.', 'Fucsia cálido']],
  },
  'verano-claro': {
    nombre: 'Verano Claro', familia: 'Verano', temp: 'frío-neutro', valor: 'claro', croma: 'suave', metal: 'plateado u oro blanco',
    intro: 'Piel clara con subtono rosado, cabello rubio ceniza o castaño claro y ojos azules, grises o verdes claros. Te favorecen los colores claros, fríos y suaves.',
    mejores: [['Azul cielo', '#A9CCE8'], ['Azul polvo', '#9DB4CF'], ['Rosa claro', '#F4C2C2'], ['Rosa empolvado', '#E8B4C0'], ['Lavanda', '#B9A7E0'], ['Lila', '#C8A2C8'], ['Menta', '#B8E6D0'], ['Verde agua', '#98D8C8'], ['Periwinkle', '#AFB9E8'], ['Frambuesa suave', '#D46A8C'], ['Azul medio', '#6E8FC2'], ['Malva claro', '#D4B5CF'], ['Turquesa suave', '#7CC8D0'], ['Gris azulado claro', '#B8C5D6']],
    neutros: [['Blanco suave', '#F7F7F5'], ['Gris perla', '#DCDCE0'], ['Gris medio azulado', '#9AA5B1'], ['Azul marino suave', '#3E5277'], ['Taupe rosado', '#B5A3A0'], ['Beige rosado', '#E3D3C8']],
    evitar: [['Negro', '#111111', 'Muy duro para tus rasgos delicados.', 'Azul marino suave'], ['Naranja', '#FF8C00', 'Cálido e intenso: choca con tu piel rosada.', 'Rosa claro'], ['Mostaza', '#B8860B', 'Te pone amarillento.', 'Lavanda'], ['Café chocolate', '#4A2C1F', 'Te pesa en la cara.', 'Taupe rosado'], ['Verde oliva', '#6B6B2E', 'Te apaga.', 'Menta']],
  },
  'verano-frio': {
    nombre: 'Verano Frío', familia: 'Verano', temp: 'frío', valor: 'medio', croma: 'suave', metal: 'plateado',
    intro: 'Piel con subtono rosado o azulado, cabello castaño ceniza y ojos grises, azules o café grisáceo. Te favorecen los colores fríos de intensidad media.',
    mejores: [['Azul acero', '#4A6A8A'], ['Azul medio', '#5B7DB1'], ['Azul pizarra', '#6A7FA0'], ['Rosa frambuesa', '#C72C6C'], ['Rosa frío', '#D98BA8'], ['Ciruela suave', '#8E4585'], ['Lavanda', '#9F8FC9'], ['Verde azulado', '#4A8C8C'], ['Verde pino suave', '#3E6B5A'], ['Uva', '#6C4F8C'], ['Rojo frío', '#B3123B'], ['Teal frío', '#3C7A89'], ['Malva', '#B784A7'], ['Azul denim', '#5878A8']],
    neutros: [['Blanco suave', '#F5F5F3'], ['Gris claro', '#C9CCD1'], ['Gris pizarra', '#6E7681'], ['Gris carbón azulado', '#3D434B'], ['Azul marino', '#1F2D4D'], ['Taupe frío', '#8E8580']],
    evitar: [['Naranja', '#FF8C00', 'Es cálido: te pone cetrino.', 'Rosa frambuesa'], ['Mostaza', '#B8860B', 'Te pone amarillo.', 'Lavanda'], ['Camel', '#B5835A', 'Cálido: choca con tu subtono.', 'Taupe frío'], ['Verde oliva', '#6B6B2E', 'Te apaga.', 'Verde azulado'], ['Terracota', '#B5502E', 'Demasiado cálido.', 'Rojo frío']],
  },
  'verano-suave': {
    nombre: 'Verano Suave', familia: 'Verano', temp: 'frío-neutro', valor: 'medio', croma: 'apagado', metal: 'plata mate o peltre',
    intro: 'Rasgos suaves y difuminados: cabello castaño medio ceniza, ojos grisáceos o avellana apagados y piel neutra-fría. Te favorecen los colores empolvados y grisáceos.',
    mejores: [['Rosa viejo', '#C08081'], ['Malva', '#B784A7'], ['Azul grisáceo', '#8A9BA8'], ['Azul polvo', '#8FA7C1'], ['Verde salvia', '#8A9A6E'], ['Verde eucalipto', '#7E9C8E'], ['Ciruela empolvada', '#8C6A80'], ['Lavanda grisácea', '#A59BBE'], ['Teal suave', '#5F8A8B'], ['Frambuesa apagada', '#A8576F'], ['Azul pizarra', '#6A7FA0'], ['Vino suave', '#7E4A5A'], ['Rosa empolvado', '#D8A7B1'], ['Verde grisáceo', '#8C9C8A']],
    neutros: [['Blanco roto', '#EFEDE8'], ['Gris piedra', '#B4AFA8'], ['Taupe', '#8B7D6B'], ['Gris carbón suave', '#55545A'], ['Azul marino grisáceo', '#3A4A63'], ['Café rosado', '#8A6E66']],
    evitar: [['Negro', '#111111', 'Muy fuerte para tus rasgos suaves.', 'Gris carbón suave'], ['Blanco óptico', '#FFFFFF', 'Demasiado brillante.', 'Blanco roto'], ['Naranja', '#FF8C00', 'Muy cálido y vivo.', 'Rosa viejo'], ['Fucsia', '#FF00A8', 'Demasiado intenso.', 'Frambuesa apagada'], ['Amarillo limón', '#F4E04D', 'Muy brillante.', 'Verde salvia']],
  },
  'otono-suave': {
    nombre: 'Otoño Suave', familia: 'Otoño', temp: 'cálido-neutro', valor: 'medio', croma: 'apagado', metal: 'oro mate o bronce',
    intro: 'Rasgos suaves y cálidos: cabello castaño medio o rubio oscuro, ojos avellana o verde grisáceo y piel neutra-cálida. Te favorecen los colores tierra suaves y apagados.',
    mejores: [['Verde salvia', '#8A9A6E'], ['Verde oliva suave', '#7D7D4E'], ['Camel', '#B5835A'], ['Terracota suave', '#B8735A'], ['Rosa palo cálido', '#C9968A'], ['Mostaza suave', '#B89B4E'], ['Teal apagado', '#4F7A74'], ['Azul petróleo suave', '#4E6E7A'], ['Verde musgo', '#5E6B3A'], ['Salmón apagado', '#D49A85'], ['Ciruela cálida', '#7A4A55'], ['Caqui', '#A39271'], ['Coral apagado', '#CC7F6B'], ['Verde jade apagado', '#6E9A86']],
    neutros: [['Crema', '#EFE6D2'], ['Beige', '#D9C7A7'], ['Taupe cálido', '#9A8673'], ['Café medio', '#7A5A44'], ['Gris cálido', '#8E8579'], ['Azul marino suave', '#36465E']],
    evitar: [['Negro', '#111111', 'Muy fuerte para tus rasgos suaves.', 'Café medio'], ['Blanco óptico', '#FFFFFF', 'Te lava la cara.', 'Crema'], ['Fucsia', '#FF00A8', 'Muy intenso y frío.', 'Coral apagado'], ['Azul eléctrico', '#1F51FF', 'Demasiado brillante.', 'Teal apagado'], ['Rosa bebé', '#F6C9D6', 'Frío y claro: te apaga.', 'Rosa palo cálido']],
  },
  'otono-calido': {
    nombre: 'Otoño Cálido', familia: 'Otoño', temp: 'cálido', valor: 'medio', croma: 'medio', metal: 'dorado',
    intro: 'Piel dorada o melocotón, cabello castaño cálido, cobrizo o pelirrojo y ojos café cálido, miel o verdes. Te favorecen los colores tierra, especiados y dorados.',
    mejores: [['Terracota', '#B5502E'], ['Óxido', '#A0432A'], ['Calabaza', '#C2621E'], ['Mostaza', '#B8860B'], ['Ocre', '#C08A2E'], ['Verde oliva', '#6B6B2E'], ['Verde musgo', '#5E6B3A'], ['Camel', '#B5835A'], ['Teal', '#1F6E6E'], ['Rojo ladrillo', '#8B3A2B'], ['Dorado', '#C9A24A'], ['Coral cálido', '#E07A5F'], ['Verde bosque cálido', '#2E5A2E'], ['Tomate', '#C1440E']],
    neutros: [['Crema', '#EFE6D2'], ['Khaki', '#C8B38A'], ['Camel', '#B5835A'], ['Café chocolate', '#4A2C1F'], ['Tabaco', '#8B5A2B'], ['Verde oliva oscuro', '#3B3C1E']],
    evitar: [['Negro', '#111111', 'Muy frío y duro.', 'Café chocolate'], ['Blanco óptico', '#FFFFFF', 'Te lava la cara.', 'Crema'], ['Gris frío', '#9EA3AA', 'Te ves cansado.', 'Khaki'], ['Rosa bebé', '#F6C9D6', 'Frío y claro.', 'Coral cálido'], ['Azul hielo', '#D6E8F5', 'Te apaga.', 'Teal']],
  },
  'otono-profundo': {
    nombre: 'Otoño Profundo', familia: 'Otoño', temp: 'cálido-neutro', valor: 'oscuro', croma: 'medio', metal: 'dorado',
    intro: 'Piel con base dorada u oliva, cabello casi negro y ojos café oscuro. Te favorecen los colores cálidos, profundos y apagados: tierra, bosque y vino.',
    original: true,
  },
  'invierno-profundo': {
    nombre: 'Invierno Profundo', familia: 'Invierno', temp: 'frío-neutro', valor: 'oscuro', croma: 'brillante', metal: 'plateado',
    intro: 'Cabello negro o castaño muy oscuro, ojos oscuros e intensos y alto contraste con la piel. Te favorecen los colores oscuros, fríos e intensos.',
    mejores: [['Negro', '#111111'], ['Blanco puro', '#FFFFFF'], ['Azul rey', '#1F3FBF'], ['Esmeralda', '#0B6E4F'], ['Rojo frío', '#B3123B'], ['Vino frío', '#5E1026'], ['Morado profundo', '#4B2A6B'], ['Azul noche', '#141C33'], ['Fucsia', '#C2007A'], ['Verde pino', '#01404A'], ['Azul cobalto', '#0047AB'], ['Ciruela', '#5B2A4A'], ['Teal oscuro', '#0F4C5C'], ['Rojo cereza', '#B2002A']],
    neutros: [['Blanco puro', '#FFFFFF'], ['Negro', '#111111'], ['Gris carbón', '#333333'], ['Azul marino', '#14213D'], ['Gris medio frío', '#7A7F87'], ['Café espresso frío', '#2E2220']],
    evitar: [['Beige', '#D9C7A7', 'Te apaga: necesitas contraste.', 'Blanco puro'], ['Camel', '#B5835A', 'Cálido y suave: te pone cetrino.', 'Gris carbón'], ['Naranja', '#FF8C00', 'Muy cálido.', 'Rojo frío'], ['Mostaza', '#B8860B', 'Te pone amarillento.', 'Esmeralda'], ['Durazno', '#FFCBA4', 'Muy claro y cálido.', 'Fucsia']],
  },
  'invierno-frio': {
    nombre: 'Invierno Frío', familia: 'Invierno', temp: 'frío', valor: 'medio-oscuro', croma: 'brillante', metal: 'plateado',
    intro: 'Piel con subtono rosado o azulado, cabello oscuro o castaño ceniza y ojos azules, grises o café frío. Te favorecen los colores fríos, limpios e intensos.',
    mejores: [['Azul rey', '#2A4BD7'], ['Azul hielo', '#D6E8F5'], ['Rosa hielo', '#F4D7E5'], ['Fucsia', '#E0218A'], ['Magenta', '#C2007A'], ['Rojo frambuesa', '#C72C6C'], ['Esmeralda', '#009B77'], ['Verde pino', '#01796F'], ['Morado', '#6A2C91'], ['Lavanda fría', '#B4A6E0'], ['Turquesa frío', '#00A3AD'], ['Rojo azulado', '#C0143C'], ['Azul cobalto', '#0047AB'], ['Ciruela', '#6E2C5E']],
    neutros: [['Blanco puro', '#FFFFFF'], ['Gris perla', '#DCDCE0'], ['Gris carbón', '#36393F'], ['Negro', '#111111'], ['Azul marino', '#1B2A4A'], ['Gris pizarra', '#5D6670']],
    evitar: [['Naranja', '#FF8C00', 'Muy cálido para ti.', 'Rojo azulado'], ['Camel', '#B5835A', 'Te pone cetrino.', 'Gris pizarra'], ['Mostaza', '#B8860B', 'Te pone amarillo.', 'Azul rey'], ['Café dorado', '#8B5A2B', 'Cálido: choca con tu piel.', 'Gris carbón'], ['Verde oliva', '#6B6B2E', 'Te apaga.', 'Esmeralda']],
  },
  'invierno-brillante': {
    nombre: 'Invierno Brillante', familia: 'Invierno', temp: 'frío-neutro', valor: 'medio', croma: 'muy brillante', metal: 'plateado brillante',
    intro: 'Contraste muy alto y mirada brillante: ojos claros intensos o muy oscuros, cabello oscuro y piel clara o media. Te favorecen los colores puros, vivos y fríos.',
    mejores: [['Rojo puro', '#D10000'], ['Fucsia', '#FF1493'], ['Azul eléctrico', '#1F51FF'], ['Azul rey', '#2A4BD7'], ['Verde esmeralda brillante', '#00A86B'], ['Turquesa', '#00CED1'], ['Morado vivo', '#8A2BE2'], ['Amarillo limón', '#FFF44F'], ['Rosa chicle', '#F06AB0'], ['Verde menta vivo', '#3EB489'], ['Azul cobalto', '#0047AB'], ['Rojo cereza', '#B2002A'], ['Blanco puro', '#FFFFFF'], ['Negro', '#111111']],
    neutros: [['Blanco puro', '#FFFFFF'], ['Negro', '#111111'], ['Gris carbón', '#333333'], ['Azul marino', '#14213D'], ['Gris claro frío', '#D3D6DB']],
    evitar: [['Colores empolvados', '#B8A9A6', 'Te apagan: necesitas brillo.', 'Fucsia'], ['Beige', '#D9C7A7', 'Se pierde en tu piel.', 'Blanco puro'], ['Café medio', '#7A5A44', 'Muy opaco y cálido.', 'Gris carbón'], ['Mostaza', '#B8860B', 'Apagado y cálido.', 'Amarillo limón'], ['Verde oliva', '#6B6B2E', 'Te apaga.', 'Esmeralda brillante']],
  },
};

export const LISTA_ESTACIONES = Object.entries(ESTACIONES).map(([id, e]) => ({ id, ...e }));
export const FAMILIA_A_ESTACION = { otono: 'otono-profundo', primavera: 'primavera-calida', verano: 'verano-frio', invierno: 'invierno-profundo' };
