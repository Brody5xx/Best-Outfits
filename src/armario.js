// Datos del armario, tallas, looks y reglas para armar outfits (compartido entre pantallas)
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AVOID, COLORES } from './data';
import { revisarDetalle, mediasPara, hsl, esNeutro } from './estiloReglas';
import { PRENDAS_MAS, ALIAS } from './prendasMas';
export { mediasPara };

export const KEY = 'armario:items';
export const KEY_TALLAS = 'armario:tallas';
export const KEY_LOOKS = 'looks:lista';

export async function leer(key, def) {
  try { const t = await AsyncStorage.getItem(key); return t ? JSON.parse(t) : def; } catch (e) { return def; }
}
export async function guardar(key, v) {
  await AsyncStorage.setItem(key, JSON.stringify(v));
}
export const leerArmario = () => leer(KEY, []);
export const guardarArmario = (l) => guardar(KEY, l);

// Qué dibujos hay en cada categoría
export const TIPOS = {
  Arriba: [['camiseta', 'Camiseta'], ['oversize', 'Camiseta oversize'], ['manga-larga', 'Camiseta manga larga'], ['henley', 'Henley (con botones)'], ['tank', 'Camiseta sin mangas'],
    ['polo', 'Polo / polo de punto'], ['polo-ml', 'Polo manga larga'], ['rugby', 'Polo rugby (rayas)'], ['oxford', 'Camisa Oxford'], ['vestir', 'Camisa de vestir'],
    ['lino', 'Camisa de lino'], ['cubana', 'Camisa cubana / resort'], ['guayabera', 'Guayabera'], ['estampada', 'Camisa estampada'], ['franela', 'Camisa de cuadros (flannel)'], ['camisa-mao', 'Camisa cuello mao'],
    ['camisa-jean', 'Camisa de mezclilla'], ['sueter', 'Suéter'], ['crewneck', 'Sudadera sin capucha'], ['cardigan', 'Cárdigan'], ['cuello-alto', 'Cuello alto (turtleneck)'],
    ['quarterzip', 'Quarter-zip'], ['chaleco-sueter', 'Chaleco de punto'], ['hoodie', 'Hoodie / sudadera'], ['zip-hoodie', 'Hoodie con cierre'],
    ['franelilla', 'Franela / camiseta interior'], ['cuello-v', 'Camiseta cuello V'], ['termica', 'Camiseta térmica'], ['waffle', 'Henley térmica (waffle)'], ['jersey', 'Camiseta deportiva / jersey'],
    ['mock-neck', 'Cuello medio (mock neck)'], ['sueter-v', 'Suéter cuello V'], ['sueter-trenzado', 'Suéter trenzado']],
  Encima: [['overshirt', 'Overshirt / sobrecamisa'], ['blazer', 'Blazer'], ['blazer-lino', 'Blazer de lino'], ['bomber', 'Bomber'], ['track', 'Chaqueta deportiva'],
    ['chaqueta-jean', 'Chaqueta de mezclilla'], ['cuero', 'Chaqueta de cuero'], ['harrington', 'Chaqueta Harrington'], ['varsity', 'Chaqueta varsity'],
    ['puffer', 'Chaqueta acolchada (puffer)'], ['chaleco-puffer', 'Chaleco acolchado'], ['abrigo', 'Abrigo largo'], ['trench', 'Gabardina (trench)'],
    ['shacket', 'Shacket (camisa-chaqueta de cuadros)'], ['utility', 'Chaqueta de campo (utility)'], ['sherpa', 'Chaqueta sherpa'], ['cortavientos', 'Cortavientos'],
    ['peacoat', 'Chaquetón (peacoat)'], ['parka', 'Parka con capucha'], ['impermeable', 'Impermeable']],
  Abajo: [['chino', 'Chino'], ['lino-pantalon', 'Pantalón de lino'], ['vestir-pantalon', 'Pantalón de vestir'], ['plisado', 'Pantalón plisado'], ['pana', 'Pantalón de pana'],
    ['jeans', 'Jeans recto'], ['jeans-slim', 'Jeans slim'], ['jeans-ancho', 'Jeans anchos (baggy)'], ['cargo', 'Cargo'], ['joggers', 'Joggers'], ['track-pantalon', 'Pantalón deportivo con franjas'],
    ['jeans-bootcut', 'Jeans bootcut'], ['carpenter', 'Pantalón carpintero'], ['pantalon-lana', 'Pantalón de lana'], ['sweatpants', 'Pantalón de chándal (sweatpants)'],
    ['shorts', 'Shorts chino'], ['shorts-lino', 'Shorts de lino'], ['shorts-jean', 'Shorts de mezclilla'], ['shorts-deporte', 'Shorts deportivos'], ['bermuda-cargo', 'Bermuda cargo']],
  Zapatos: [['tenis', 'Tenis'], ['tenis-alto', 'Tenis altos'], ['tenis-correr', 'Tenis de correr'], ['mocasines', 'Mocasines'], ['derby', 'Zapatos de vestir'], ['nauticos', 'Náuticos'],
    ['oxford-zapato', 'Zapatos Oxford'], ['monk', 'Zapatos monk'], ['tenis-retro', 'Tenis retro'], ['zuecos', 'Zuecos (clogs)'],
    ['alpargatas', 'Alpargatas'], ['chukka', 'Botines chukka'], ['botas', 'Botas Chelsea'], ['botas-trabajo', 'Botas de trabajo'], ['botas-cordones', 'Botas de cordones'], ['botas-nieve', 'Botas de nieve'], ['sandalias', 'Sandalias'], ['slides', 'Chancletas / slides']],
  Accesorio: [['reloj', 'Reloj'], ['cinturon', 'Cinturón'], ['cadena', 'Cadena'], ['pulsera', 'Pulsera'], ['anillo', 'Anillo'], ['gafas', 'Gafas'], ['gorra', 'Gorra'],
    ['sombrero', 'Sombrero'], ['beanie', 'Gorro de lana'], ['bucket', 'Gorro pescador (bucket)'], ['bufanda', 'Bufanda'], ['guantes', 'Guantes'], ['corbata', 'Corbata'], ['panuelo-bolsillo', 'Pañuelo de bolsillo'],
    ['mochila', 'Mochila'], ['bolso', 'Bolso cruzado'], ['rinonera', 'Riñonera'], ['calcetines', 'Medias']],
};
// Copia de la ropa de hombre y lista de ropa de mujer (se cambian en el mismo objeto para que todas las pantallas lo vean)
// ➕ Prendas nuevas (jeans con rotos, polar, botas de lluvia…): se agregan a cada categoría
Object.entries(PRENDAS_MAS).forEach(([cat, l]) => l.forEach(([k, n, d]) => { if (d.h && TIPOS[cat] && !TIPOS[cat].some((x) => x[0] === k)) TIPOS[cat].push([k, n]); }));
const TIPOS_HOMBRE = Object.fromEntries(Object.entries(TIPOS).map(([k, v]) => [k, [...v]]));
const TIPOS_MUJER = {
  Arriba: [['blusa', 'Blusa'], ['top', 'Top de tirantes'], ['crop', 'Crop top'], ['body', 'Body'], ['camiseta', 'Camiseta'], ['oversize', 'Camiseta oversize'], ['manga-larga', 'Camiseta manga larga'],
    ['tank', 'Camiseta sin mangas'], ['polo', 'Polo'], ['oxford', 'Camisa'], ['vestir', 'Camisa de seda / vestir'], ['lino', 'Camisa de lino'], ['estampada', 'Blusa estampada'], ['camisa-jean', 'Camisa de mezclilla'],
    ['sueter', 'Suéter'], ['sueter-v', 'Suéter cuello V'], ['sueter-trenzado', 'Suéter trenzado'], ['cardigan', 'Cárdigan'], ['cuello-alto', 'Cuello alto'], ['mock-neck', 'Cuello medio'], ['crewneck', 'Sudadera'], ['hoodie', 'Hoodie'], ['zip-hoodie', 'Hoodie con cierre'],
    ['franelilla', 'Camiseta interior'], ['cuello-v', 'Camiseta cuello V'], ['termica', 'Camiseta térmica'],
    ['vestido-corto', 'Vestido corto'], ['vestido-midi', 'Vestido midi'], ['vestido-largo', 'Vestido largo']],
  Encima: [['blazer', 'Blazer'], ['blazer-lino', 'Blazer de lino'], ['chaqueta-jean', 'Chaqueta de mezclilla'], ['cuero', 'Chaqueta de cuero'], ['bomber', 'Bomber'], ['overshirt', 'Sobrecamisa'],
    ['trench', 'Gabardina (trench)'], ['abrigo', 'Abrigo largo'], ['puffer', 'Chaqueta acolchada'], ['chaleco-puffer', 'Chaleco acolchado'], ['track', 'Chaqueta deportiva'],
    ['shacket', 'Shacket'], ['sherpa', 'Chaqueta sherpa'], ['peacoat', 'Chaquetón (peacoat)'], ['parka', 'Parka con capucha'], ['impermeable', 'Impermeable']],
  Abajo: [['jeans', 'Jeans recto'], ['jeans-slim', 'Jeans skinny / slim'], ['jeans-ancho', 'Jeans anchos (wide leg)'], ['vestir-pantalon', 'Pantalón de vestir'], ['plisado', 'Pantalón palazzo / ancho'],
    ['lino-pantalon', 'Pantalón de lino'], ['chino', 'Pantalón chino'], ['cargo', 'Cargo'], ['joggers', 'Joggers'], ['leggings', 'Leggings'], ['jeans-bootcut', 'Jeans bootcut / flare'], ['pantalon-lana', 'Pantalón de lana'], ['sweatpants', 'Pantalón de chándal'],
    ['falda-mini', 'Falda corta'], ['falda-midi', 'Falda midi'], ['falda-larga', 'Falda larga'], ['shorts', 'Shorts'], ['shorts-jean', 'Shorts de mezclilla'], ['shorts-lino', 'Shorts de lino'], ['shorts-deporte', 'Shorts deportivos']],
  Zapatos: [['tenis', 'Tenis'], ['tenis-alto', 'Tenis altos'], ['tacones', 'Tacones'], ['sandalias-tacon', 'Sandalias de tacón'], ['bailarinas', 'Bailarinas / flats'], ['mocasines', 'Mocasines'],
    ['mules', 'Mules'], ['botines', 'Botines'], ['botas-altas', 'Botas altas'], ['botas-nieve', 'Botas de nieve'], ['tenis-retro', 'Tenis retro'], ['zuecos', 'Zuecos (clogs)'], ['sandalias', 'Sandalias'], ['alpargatas', 'Alpargatas / espadrilles'], ['slides', 'Chancletas / slides']],
  Accesorio: [['cartera', 'Cartera'], ['bolso', 'Bolso cruzado'], ['collar', 'Collar'], ['aretes', 'Aretes'], ['pulsera', 'Pulsera'], ['anillo', 'Anillo'], ['reloj', 'Reloj'], ['gafas', 'Gafas'],
    ['cinturon', 'Cinturón'], ['panuelo', 'Pañuelo'], ['sombrero', 'Sombrero'], ['beanie', 'Gorro de lana'], ['bucket', 'Gorro pescador'], ['bufanda', 'Bufanda'], ['guantes', 'Guantes'], ['calcetines', 'Medias']],
};
Object.entries(PRENDAS_MAS).forEach(([cat, l]) => l.forEach(([k, n, d]) => { if (d.mu && TIPOS_MUJER[cat] && !TIPOS_MUJER[cat].some((x) => x[0] === k)) TIPOS_MUJER[cat].push([k, n]); }));
export function setGeneroTipos(genero) {
  const fuente = genero === 'mujer' ? TIPOS_MUJER : TIPOS_HOMBRE;
  Object.keys(TIPOS).forEach((k) => TIPOS[k].splice(0, TIPOS[k].length, ...fuente[k]));
}
// todos los nombres (para que una prenda guardada siempre tenga nombre)
const TODOS_NOMBRES = Object.fromEntries([...Object.values(TIPOS_HOMBRE).flat(), ...Object.values(TIPOS_MUJER).flat()].map(([k, n]) => [k, n]));
export const esVestido = (t) => (t || '').startsWith('vestido');
// Camisas que van por dentro del pantalón (con cinturón)
export const CALIENTE = ['sueter', 'quarterzip', 'hoodie', 'crewneck', 'cardigan', 'cuello-alto', 'manga-larga', 'rugby', 'franela', 'zip-hoodie', 'termica', 'waffle', 'mock-neck', 'sueter-v', 'sueter-trenzado'];
// 👕 Lo que va debajo de un suéter o cárdigan, y qué prendas lo llevan
export const CON_DEBAJO = ['sueter', 'crewneck', 'cardigan', 'quarterzip', 'hoodie', 'zip-hoodie', 'sueter-v', 'sueter-trenzado', 'chaleco-sueter', 'cuello-alto', 'mock-neck'];
export const DEBAJO_OK = ['franelilla', 'camiseta', 'termica', 'manga-larga', 'cuello-v', 'henley', 'waffle'];
export const FRESCO = ['lino', 'cubana', 'guayabera', 'estampada', 'tank', 'shorts', 'shorts-lino', 'shorts-jean', 'shorts-deporte', 'bermuda-cargo', 'lino-pantalon'];
export const POR_DENTRO = ['polo', 'polo-ml', 'oxford', 'vestir', 'lino', 'camisa-jean', 'franela', 'rugby', 'camisa-mao'];
export const nombreTipo = (t) => { for (const c of Object.keys(TIPOS)) { const x = TIPOS[c].find(([k]) => k === t); if (x) return x[1]; } return TODOS_NOMBRES[t] || t; };

export function catDe(tipo) {
  for (const c of Object.keys(TIPOS)) if (TIPOS[c].some(([t]) => t === tipo)) return c;
  return 'Arriba';
}
export const tipoDe = (it) => it.tipo || (TIPOS[it.cat] ? TIPOS[it.cat][0][0] : 'camiseta');

// Qué tan claro es un color (0 oscuro, 100 claro)
export function luz(hex) {
  const n = parseInt((hex || '#888888').slice(1), 16);
  return Math.round(((0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255) * 100);
}
export const esEvitar = (hex) => { const h = (hex || '').toLowerCase(); return AVOID.some((a) => a.hex.toLowerCase() === h) || COLORES.some((c) => c.tipo === 'evitar' && c.hex.toLowerCase() === h); };

// ---------- Revisión de reglas (para el vestidor y "qué me pongo hoy") ----------
export function revisar(r) {
  const dentro = r.dentro ?? POR_DENTRO.includes(r.arriba?.tipo);
  return revisarDetalle({ ...r, dentro }, { esEvitar });
}

// ---------- ¿Qué me pongo hoy? ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const OCASIONES = [
  { k: 'trabajo', t: '💼 Trabajo', arriba: ['polo', 'oxford', 'quarterzip', 'sueter', 'blusa', 'vestir', 'vestido-midi', 'sueter-v', 'mock-neck', 'camisa-mao', 'cardigan'], abajo: ['chino', 'vestir-pantalon', 'plisado', 'falda-midi', 'pantalon-lana'], zapatos: ['mocasines', 'tenis', 'bailarinas', 'mules', 'tacones', 'oxford-zapato', 'monk', 'derby', 'chukka'] },
  { k: 'cita', t: '❤️ Cita', arriba: ['polo', 'oxford', 'lino', 'quarterzip', 'blusa', 'body', 'vestido-corto', 'vestido-midi', 'sueter-v', 'mock-neck', 'cuello-alto', 'sueter-trenzado'], abajo: ['chino', 'jeans', 'falda-midi', 'falda-mini', 'pantalon-lana', 'jeans-slim'], zapatos: ['mocasines', 'botas', 'sandalias-tacon', 'tacones', 'mules'] },
  { k: 'noche', t: '🌙 Salir de noche', arriba: ['camiseta', 'polo', 'oxford', 'top', 'body', 'vestido-corto', 'vestido-largo'], abajo: ['jeans', 'chino', 'falda-mini', 'jeans-slim'], zapatos: ['botas', 'mocasines', 'tenis', 'tacones', 'sandalias-tacon', 'botines'], encima: true },
  { k: 'casual', t: '😎 Casual', arriba: ['camiseta', 'polo', 'top', 'crop', 'blusa', 'henley', 'cuello-v', 'crewneck', 'sueter', 'franela', 'waffle', 'manga-larga'], abajo: ['jeans', 'shorts', 'chino', 'jeans-ancho', 'carpenter', 'jeans-bootcut'], zapatos: ['tenis', 'sandalias', 'bailarinas', 'tenis-retro', 'botas', 'chukka'] },
  { k: 'street', t: '🛹 Street', arriba: ['hoodie', 'camiseta', 'zip-hoodie', 'oversize', 'jersey', 'crewneck'], abajo: ['cargo', 'jeans', 'joggers', 'jeans-ancho', 'carpenter', 'sweatpants'], zapatos: ['tenis', 'botas', 'tenis-retro', 'tenis-alto'], encima: true },
  { k: 'gym', t: '🏋️ Gym / deporte', arriba: ['camiseta', 'hoodie', 'jersey', 'zip-hoodie'], abajo: ['joggers', 'shorts', 'sweatpants', 'shorts-deporte'], zapatos: ['tenis', 'tenis-correr'] },
  { k: 'casa', t: '🏠 Relajado', arriba: ['camiseta', 'franelilla', 'hoodie', 'crewneck', 'waffle'], abajo: ['shorts', 'jeans', 'sweatpants', 'joggers'], zapatos: ['tenis', 'slides', 'zuecos'] },
];

// 📅 Más ocasiones (cada una se basa en una de las 7 principales y tiene sus prendas preferidas)
const F_A = ['vestir', 'oxford', 'sueter-v', 'cuello-alto', 'mock-neck', 'blusa', 'vestido-midi', 'vestido-largo'];
const F_B = ['vestir-pantalon', 'plisado', 'pantalon-lana', 'chino', 'falda-midi', 'falda-larga', 'vestido-midi', 'vestido-largo'];
const F_Z = ['oxford-zapato', 'derby', 'monk', 'mocasines', 'chukka', 'tacones', 'mules', 'bailarinas'];
const SC_A = ['oxford', 'polo', 'polo-ml', 'sueter', 'sueter-v', 'cuello-alto', 'mock-neck', 'quarterzip', 'henley', 'blusa', 'cardigan', 'vestido-midi'];
const SC_B = ['chino', 'jeans', 'jeans-slim', 'pantalon-lana', 'pana', 'falda-midi', 'vestir-pantalon'];
const SC_Z = ['mocasines', 'chukka', 'botas', 'derby', 'tenis', 'botines', 'bailarinas', 'mules'];
const CA_A = ['camiseta', 'polo', 'henley', 'crewneck', 'sueter', 'franela', 'oxford', 'cuello-v', 'blusa', 'top', 'manga-larga', 'waffle'];
const CA_B = ['jeans', 'chino', 'shorts', 'jeans-ancho', 'carpenter', 'falda-midi', 'shorts-jean'];
const CA_Z = ['tenis', 'tenis-retro', 'chukka', 'botas', 'alpargatas', 'bailarinas', 'botines'];
const SP_A = ['camiseta', 'jersey', 'hoodie', 'zip-hoodie', 'tank', 'manga-larga', 'termica', 'top'];
const SP_B = ['joggers', 'shorts-deporte', 'sweatpants', 'track-pantalon', 'leggings', 'shorts'];
export const GRUPOS_OCASION = ['Trabajo y estudio', 'Citas y pareja', 'Fiestas y eventos', 'Familia y amigos', 'Salir', 'Deporte y aire libre', 'Viajes', 'Casa y diligencias'];
export const OCASIONES_MAS = [
  // Trabajo y estudio
  { k: 'oficina', t: 'Oficina', g: 0, base: 'trabajo' },
  { k: 'entrevista', t: 'Entrevista de trabajo', g: 0, base: 'trabajo', arriba: F_A, abajo: F_B, zapatos: F_Z, encimaPref: ['blazer'], encima: true, sobrio: true },
  { k: 'reunion', t: 'Reunión importante', g: 0, base: 'trabajo', arriba: F_A, abajo: F_B, zapatos: F_Z, encimaPref: ['blazer'], encima: true },
  { k: 'presentacion', t: 'Presentación o charla', g: 0, base: 'trabajo', arriba: F_A, abajo: F_B, zapatos: F_Z, encimaPref: ['blazer'], encima: true },
  { k: 'primer-dia', t: 'Primer día de trabajo', g: 0, base: 'trabajo', arriba: SC_A, abajo: SC_B, zapatos: SC_Z, sobrio: true },
  { k: 'trabajo-campo', t: 'Trabajo de campo / obra', g: 0, base: 'casual', arriba: ['camiseta', 'polo', 'henley', 'franela', 'crewneck', 'hoodie', 'termica', 'camisa-jean'], abajo: ['jeans', 'carpenter', 'cargo'], zapatos: ['botas-trabajo', 'botas-cordones', 'botas', 'tenis'], encimaPref: ['utility', 'chaqueta-jean', 'puffer', 'parka', 'sherpa', 'shacket'] },
  { k: 'casa-trabajo', t: 'Trabajar desde casa', g: 0, base: 'casa', arriba: ['camiseta', 'polo', 'henley', 'crewneck', 'sueter', 'quarterzip', 'cuello-v'], abajo: ['joggers', 'chino', 'jeans', 'sweatpants'], zapatos: ['tenis', 'slides', 'mocasines'] },
  { k: 'videollamada', t: 'Videollamada', g: 0, base: 'trabajo', arriba: ['oxford', 'polo', 'sueter', 'quarterzip', 'cuello-alto', 'blusa', 'henley'], abajo: ['chino', 'jeans', 'joggers'], zapatos: ['tenis', 'mocasines'] },
  { k: 'clase', t: 'Clases / universidad', g: 0, base: 'casual', arriba: CA_A, abajo: CA_B, zapatos: CA_Z },
  { k: 'cita-medica', t: 'Cita médica', g: 0, base: 'casual', arriba: ['camiseta', 'polo', 'henley', 'crewneck', 'oxford', 'blusa'], abajo: ['jeans', 'chino', 'joggers'], zapatos: ['tenis', 'mocasines'] },
  // Citas y pareja
  { k: 'primera-cita', t: 'Primera cita', g: 1, base: 'cita', arriba: SC_A, abajo: SC_B, zapatos: SC_Z },
  { k: 'aniversario', t: 'Aniversario', g: 1, base: 'cita', arriba: F_A, abajo: F_B, zapatos: F_Z, encimaPref: ['blazer'] },
  { k: 'cena-romantica', t: 'Cena romántica', g: 1, base: 'cita', arriba: SC_A, abajo: SC_B, zapatos: SC_Z, encimaPref: ['blazer', 'overshirt'] },
  { k: 'cita-cafe', t: 'Cita en un café', g: 1, base: 'cita', arriba: CA_A, abajo: SC_B, zapatos: SC_Z },
  { k: 'cita-parque', t: 'Cita en el parque', g: 1, base: 'casual', arriba: CA_A, abajo: CA_B, zapatos: CA_Z },
  // Fiestas y eventos
  { k: 'boda-noche', t: 'Boda de noche', g: 2, base: 'trabajo', arriba: F_A, abajo: F_B, zapatos: F_Z, encimaPref: ['blazer'], encima: true, oscuro: true },
  { k: 'boda-dia', t: 'Boda de día', g: 2, base: 'trabajo', arriba: F_A, abajo: F_B, zapatos: F_Z, encimaPref: ['blazer', 'blazer-lino'], encima: true, claro: true },
  { k: 'boda-playa', t: 'Boda en la playa', g: 2, base: 'cita', arriba: ['lino', 'cubana', 'guayabera', 'oxford', 'blusa', 'vestido-midi', 'vestido-largo'], abajo: ['lino-pantalon', 'chino', 'falda-larga', 'vestido-midi'], zapatos: ['mocasines', 'alpargatas', 'sandalias', 'mules'], claro: true },
  { k: 'graduacion', t: 'Graduación', g: 2, base: 'trabajo', arriba: F_A, abajo: F_B, zapatos: F_Z, encimaPref: ['blazer'], encima: true },
  { k: 'bautizo', t: 'Bautizo o comunión', g: 2, base: 'trabajo', arriba: F_A, abajo: F_B, zapatos: F_Z, claro: true },
  { k: 'funeral', t: 'Funeral', g: 2, base: 'trabajo', arriba: F_A, abajo: F_B, zapatos: F_Z, encimaPref: ['blazer', 'abrigo', 'peacoat'], oscuro: true, sobrio: true },
  { k: 'iglesia', t: 'Iglesia / servicio religioso', g: 2, base: 'trabajo', arriba: SC_A, abajo: SC_B, zapatos: SC_Z, sobrio: true },
  { k: 'gala', t: 'Gala o evento elegante', g: 2, base: 'trabajo', arriba: F_A, abajo: F_B, zapatos: ['oxford-zapato', 'derby', 'tacones', 'mules'], encimaPref: ['blazer'], encima: true, oscuro: true },
  { k: 'cumple', t: 'Fiesta de cumpleaños', g: 2, base: 'noche', arriba: SC_A.concat(['camiseta', 'top']), abajo: SC_B, zapatos: SC_Z },
  { k: 'navidad', t: 'Cena de Navidad / fin de año', g: 2, base: 'cita', arriba: ['sueter', 'sueter-trenzado', 'cuello-alto', 'oxford', 'vestir', 'blusa', 'vestido-midi'], abajo: SC_B, zapatos: SC_Z, encimaPref: ['blazer'] },
  { k: 'concierto', t: 'Concierto', g: 2, base: 'street', arriba: ['camiseta', 'oversize', 'hoodie', 'top', 'crewneck', 'henley'], abajo: ['jeans', 'cargo', 'jeans-ancho', 'shorts-jean'], zapatos: ['tenis', 'tenis-alto', 'botas', 'tenis-retro'], encimaPref: ['cuero', 'chaqueta-jean', 'bomber'] },
  { k: 'teatro', t: 'Teatro u ópera', g: 2, base: 'cita', arriba: F_A, abajo: F_B, zapatos: F_Z, encimaPref: ['blazer'] },
  { k: 'festival', t: 'Festival o feria', g: 2, base: 'street', arriba: ['camiseta', 'cubana', 'estampada', 'top', 'crop', 'tank'], abajo: ['shorts', 'shorts-jean', 'jeans', 'cargo'], zapatos: ['tenis', 'tenis-retro', 'botas', 'sandalias'] },
  // Familia y amigos
  { k: 'familia', t: 'Visitar a la familia', g: 3, base: 'casual', arriba: CA_A, abajo: CA_B, zapatos: CA_Z },
  { k: 'almuerzo-familiar', t: 'Almuerzo familiar', g: 3, base: 'casual', arriba: SC_A.concat(['camiseta']), abajo: SC_B, zapatos: SC_Z },
  { k: 'brunch', t: 'Brunch', g: 3, base: 'cita', arriba: ['oxford', 'polo', 'lino', 'henley', 'blusa', 'cardigan', 'vestido-corto'], abajo: ['chino', 'jeans', 'shorts', 'falda-midi'], zapatos: ['mocasines', 'tenis', 'alpargatas', 'bailarinas'] },
  { k: 'barbacoa', t: 'Barbacoa / parrillada', g: 3, base: 'casual', arriba: ['camiseta', 'polo', 'cubana', 'henley', 'top'], abajo: ['shorts', 'jeans', 'chino'], zapatos: ['tenis', 'alpargatas', 'nauticos'] },
  { k: 'fiesta-casa', t: 'Fiesta en casa de amigos', g: 3, base: 'casual', arriba: CA_A, abajo: CA_B, zapatos: CA_Z },
  { k: 'partido-fan', t: 'Ver un partido (fan)', g: 3, base: 'street', arriba: ['jersey', 'camiseta', 'hoodie', 'crewneck'], abajo: ['jeans', 'joggers', 'shorts'], zapatos: ['tenis', 'tenis-retro'] },
  // Salir
  { k: 'discoteca', t: 'Discoteca', g: 4, base: 'noche', arriba: ['camiseta', 'polo', 'oxford', 'cubana', 'top', 'body', 'vestido-corto', 'estampada'], abajo: ['jeans', 'jeans-slim', 'chino', 'falda-mini'], zapatos: ['botas', 'tenis', 'mocasines', 'tacones', 'botines'], encimaPref: ['cuero', 'bomber'] },
  { k: 'bar', t: 'Bar con amigos', g: 4, base: 'noche', arriba: ['camiseta', 'polo', 'oxford', 'henley', 'franela', 'top', 'blusa'], abajo: ['jeans', 'chino'], zapatos: ['botas', 'tenis', 'chukka', 'botines'] },
  { k: 'cena-amigos', t: 'Cena con amigos', g: 4, base: 'cita', arriba: SC_A, abajo: SC_B, zapatos: SC_Z },
  { k: 'cine', t: 'Cine', g: 4, base: 'casual', arriba: CA_A.concat(['hoodie']), abajo: CA_B, zapatos: CA_Z },
  { k: 'museo', t: 'Museo o galería', g: 4, base: 'cita', arriba: SC_A, abajo: SC_B, zapatos: ['tenis', 'mocasines', 'chukka', 'bailarinas', 'botines'] },
  { k: 'mall', t: 'Ir de compras / mall', g: 4, base: 'casual', arriba: CA_A, abajo: CA_B, zapatos: ['tenis', 'tenis-retro', 'chukka', 'bailarinas'] },
  // Deporte y aire libre
  { k: 'correr', t: 'Correr', g: 5, base: 'gym', arriba: SP_A, abajo: ['shorts-deporte', 'joggers', 'leggings', 'shorts'], zapatos: ['tenis-correr', 'tenis'] },
  { k: 'senderismo', t: 'Senderismo / caminata', g: 5, base: 'casual', arriba: ['camiseta', 'manga-larga', 'termica', 'franela', 'crewneck', 'zip-hoodie'], abajo: ['cargo', 'jeans', 'joggers', 'shorts'], zapatos: ['botas-trabajo', 'botas-cordones', 'tenis'], encimaPref: ['cortavientos', 'impermeable', 'puffer', 'utility'] },
  { k: 'bici', t: 'Bicicleta', g: 5, base: 'gym', arriba: SP_A, abajo: ['shorts-deporte', 'joggers', 'shorts', 'leggings'], zapatos: ['tenis'] },
  { k: 'yoga', t: 'Yoga / estiramiento', g: 5, base: 'gym', arriba: ['camiseta', 'tank', 'top', 'manga-larga'], abajo: ['joggers', 'leggings', 'sweatpants', 'shorts-deporte'], zapatos: ['tenis', 'slides'] },
  { k: 'playa', t: 'Playa', g: 5, base: 'casa', arriba: ['camiseta', 'tank', 'cubana', 'lino', 'top'], abajo: ['shorts', 'shorts-lino', 'shorts-deporte'], zapatos: ['sandalias', 'slides', 'alpargatas'], claro: true },
  { k: 'piscina', t: 'Piscina', g: 5, base: 'casa', arriba: ['camiseta', 'tank', 'cubana', 'top'], abajo: ['shorts', 'shorts-deporte'], zapatos: ['slides', 'sandalias'] },
  { k: 'parque', t: 'Paseo por el parque', g: 5, base: 'casual', arriba: CA_A, abajo: CA_B, zapatos: CA_Z },
  { k: 'nieve', t: 'Jugar en la nieve', g: 5, base: 'casual', arriba: ['sueter', 'sueter-trenzado', 'crewneck', 'hoodie', 'termica', 'franela'], abajo: ['jeans', 'joggers', 'cargo', 'pantalon-lana'], zapatos: ['botas-nieve', 'botas-trabajo', 'botas'], encimaPref: ['parka', 'puffer'], encima: true },
  // Viajes
  { k: 'avion', t: 'Viaje en avión', g: 6, base: 'casual', arriba: ['camiseta', 'henley', 'crewneck', 'sueter', 'quarterzip', 'hoodie', 'cuello-v'], abajo: ['joggers', 'jeans', 'chino', 'sweatpants'], zapatos: ['tenis', 'mocasines', 'slides'], encimaPref: ['overshirt', 'bomber', 'chaqueta-jean', 'puffer'] },
  { k: 'carretera', t: 'Viaje por carretera', g: 6, base: 'casa', arriba: ['camiseta', 'henley', 'crewneck', 'hoodie'], abajo: ['joggers', 'jeans', 'shorts'], zapatos: ['tenis', 'slides'] },
  { k: 'turismo', t: 'Turismo (caminar todo el día)', g: 6, base: 'casual', arriba: CA_A, abajo: CA_B, zapatos: ['tenis', 'tenis-retro', 'alpargatas'] },
  // Casa y diligencias
  { k: 'diligencias', t: 'Diligencias / banco', g: 7, base: 'casual', arriba: CA_A, abajo: CA_B, zapatos: CA_Z },
  { k: 'super', t: 'Supermercado', g: 7, base: 'casa', arriba: ['camiseta', 'hoodie', 'crewneck', 'henley'], abajo: ['jeans', 'joggers', 'shorts'], zapatos: ['tenis', 'slides'] },
  { k: 'casa-visitas', t: 'Recibir visitas en casa', g: 7, base: 'casual', arriba: ['polo', 'henley', 'camiseta', 'sueter', 'cardigan', 'blusa'], abajo: ['chino', 'jeans'], zapatos: ['tenis', 'mocasines'] },
];
// Datos de cualquier ocasión (principal o de las demás)
export function ocasionInfo(k) {
  const p = OCASIONES.find((o) => o.k === k);
  if (p) return { ...p, base: p.k };
  const x = OCASIONES_MAS.find((o) => o.k === k);
  if (!x) return { ...OCASIONES[3], base: 'casual' };
  const b = OCASIONES.find((o) => o.k === x.base) || OCASIONES[3];
  return { ...b, ...x, arriba: x.arriba || b.arriba, abajo: x.abajo || b.abajo, zapatos: x.zapatos || b.zapatos, encima: x.encima ?? b.encima };
}
export const nombreOcasion = (k) => (ocasionInfo(k).t || '').replace(/^[^\wÁÉÍÓÚÑáéíóúñ¿]+\s*/, '');

// 🌡️ Qué tanto abriga cada prenda (0 = nada, 7 = muchísimo)
export const ABRIGO = {
  tank: 0, top: 0, crop: 0, cubana: 1, guayabera: 1, lino: 1, estampada: 1, 'vestido-corto': 1,
  camiseta: 2, oversize: 2, polo: 2, henley: 2, body: 2, 'vestido-midi': 2,
  oxford: 3, vestir: 3, 'camisa-jean': 3, 'polo-ml': 3, 'manga-larga': 3, blusa: 2, 'vestido-largo': 3,
  franela: 4, rugby: 4, crewneck: 5, sueter: 6, cardigan: 5, hoodie: 6, quarterzip: 5, 'cuello-alto': 6, 'chaleco-sueter': 4,
  shorts: 0, 'shorts-lino': 0, 'shorts-jean': 0, 'shorts-deporte': 0, 'bermuda-cargo': 0, 'falda-mini': 0, 'lino-pantalon': 1,
  'falda-midi': 2, 'falda-larga': 2, chino: 3, plisado: 3, 'vestir-pantalon': 3, leggings: 3, jeans: 4, 'jeans-slim': 4, 'jeans-ancho': 4, joggers: 4, 'track-pantalon': 3, cargo: 4, pana: 5,
  sandalias: 0, slides: 0, alpargatas: 0, 'sandalias-tacon': 0, mules: 1, nauticos: 1, mocasines: 1, bailarinas: 1, tacones: 1,
  tenis: 2, 'tenis-correr': 2, 'tenis-alto': 3, derby: 3, chukka: 3, botas: 4, botines: 4, 'botas-trabajo': 4, 'botas-altas': 4,
  franelilla: 1, 'cuello-v': 2, jersey: 2, termica: 4, waffle: 4, 'camisa-mao': 3, 'mock-neck': 5, 'sueter-v': 5, 'sueter-trenzado': 7, 'zip-hoodie': 6,
  'jeans-bootcut': 4, carpenter: 4, 'pantalon-lana': 5, sweatpants: 4, 'oxford-zapato': 3, monk: 3, 'tenis-retro': 2, zuecos: 2, 'botas-cordones': 4, 'botas-nieve': 6,
  shacket: 4, utility: 3, sherpa: 5, cortavientos: 3, peacoat: 7, parka: 8, impermeable: 4,
  overshirt: 2, 'blazer-lino': 2, blazer: 3, 'chaqueta-jean': 3, harrington: 3, track: 3, bomber: 4, varsity: 4, cuero: 4, trench: 4, 'chaleco-puffer': 4, puffer: 7, abrigo: 7,
};
export const abrigo = (t) => ABRIGO[t] ?? 2;
// Prendas que NO se sugieren con frío (sensación de menos de 18°)
export const NO_FRIO = ['shorts', 'shorts-lino', 'shorts-jean', 'shorts-deporte', 'bermuda-cargo', 'lino-pantalon', 'falda-mini', 'lino', 'cubana', 'guayabera', 'tank', 'top', 'crop', 'sandalias', 'slides', 'alpargatas', 'sandalias-tacon', 'vestido-corto', 'blazer-lino'];
// sens = la sensación térmica más fría del día mientras estás fuera (7 am – 10 pm)
// Estación del año según dónde estás (hemisferio norte o sur). Cerca del ecuador no hay estaciones marcadas.
let LAT = null;
export const setLatitud = (la) => { if (typeof la === 'number' && !isNaN(la)) LAT = la; };
export function estacionDelAno(fecha = new Date(), lat = LAT) {
  if (lat == null || Math.abs(lat) < 23.5) return null;
  let m = fecha.getMonth();
  if (lat < 0) m = (m + 6) % 12;
  return [11, 0, 1].includes(m) ? 'invierno' : [2, 3, 4].includes(m) ? 'primavera' : [5, 6, 7].includes(m) ? 'verano' : 'otono';
}
export const NOMBRE_ESTACION = { invierno: 'invierno', primavera: 'primavera', verano: 'verano', otono: 'otoño' };
export function climaTemp(sens) {
  if (sens == null) return null;
  if (sens >= 27) return { k: 'calor', t: 'Hace calor', meta: [3, 7], capa: false, fuerte: false };
  if (sens >= 21) return { k: 'templado', t: 'Clima agradable', meta: [5, 10], capa: false, fuerte: false };
  if (sens >= 16) return { k: 'fresco', t: 'Fresco', meta: [8, 12], capa: true, fuerte: false };
  if (sens >= 10) return { k: 'frio', t: 'Hace frío', meta: [11, 15], capa: true, fuerte: false };
  if (sens >= 4) return { k: 'muyfrio', t: 'Mucho frío', meta: [14, 19], capa: true, fuerte: true };
  return { k: 'helado', t: 'Frío extremo', meta: [17, 24], capa: true, fuerte: true };
}
export function climaDe(t) {
  if (t == null) return { k: 'templado', t: 'Templado' };
  if (t >= 28) return { k: 'calor', t: 'Hace calor' };
  if (t >= 20) return { k: 'templado', t: 'Clima agradable' };
  return { k: 'frio', t: 'Hace fresco' };
}

export const extrasDe = (it) => (it.colores || []).slice(1).filter((c) => (c.pct || 30) >= 20).map((c) => c.hex);
// Zapatos con su segundo color (ej. tenis verde y blanco)
// Estampado, tela y cómo le queda la prenda (para el muñeco y las reglas)
export const det = (it) => (it ? { est: it.estampado && it.estampado !== 'liso' ? it.estampado : undefined, tela: it.tela || undefined, fit: it.fit || undefined, largoP: it.largoP || undefined } : {});
export const zapRopa = (z) => ({ tipo: z.tipo, hex: z.hex, hex2: z.hex2 || extrasDe(z)[0], alto: z.alto, suela: z.suela, extras: extrasDe(z), ...det(z) });
export function claveCombo(ids) { return [...ids].sort().join(','); }
// Cuántas veces y cuándo se usó cada combinación (arriba+abajo+zapatos)
export function memoriaCombos(diario = []) {
  const m = {};
  const hoy = Date.now();
  diario.forEach((d) => {
    const k = claveCombo(d.ids);
    const dias = Math.round((hoy - new Date(d.fecha + 'T12:00:00').getTime()) / 86400000);
    if (!m[k]) m[k] = { veces: 0, ultimo: d.fecha, dias, ids: d.ids };
    m[k].veces += 1;
    if (dias < m[k].dias) { m[k].dias = dias; m[k].ultimo = d.fecha; }
  });
  return m;
}
export function usoDe(ids, diario) {
  const m = memoriaCombos(diario);
  // busca combinaciones que contengan las mismas prendas principales
  const k = claveCombo(ids);
  return m[k] || Object.values(m).find((x) => ids.every((id) => x.ids.includes(id))) || null;
}

// 🗂️ Estado de cada prenda: disponible, en lavandería, prestada o guardada por temporada
export const ESTADOS = [['disponible', '✅ Disponible'], ['lavanderia', '🧺 En lavandería'], ['prestada', '🤝 Prestada'], ['guardada', '📦 Guardada (temporada)'], ['arreglar', '🪡 Para arreglar'], ['salir', '📤 Para donar o vender']];
export const disponibles = (items) => items.filter((x) => !x.estado || x.estado === 'disponible');
// 🦺 Para armar outfits: la ropa de trabajo (uniforme) solo sale cuando el outfit es para trabajar
export const paraVestir = (items, conTrabajo = false) => disponibles(items).filter((x) => conTrabajo || !x.trabajo);

// 👍👎 Lo que te gusta: cada voto suma o resta a las prendas y a la combinación de tipos
export const KEY_GUSTOS = 'gustos:votos';
let GUSTOS = [];
export const setGustos = (l) => { GUSTOS = Array.isArray(l) ? l : []; };
export const getGustos = () => GUSTOS;
export async function votarOutfit(ids, tipos, voto) {
  const l = await leer(KEY_GUSTOS, []);
  const clave = [...ids].sort().join('|');
  const n = [{ clave, ids, tipos, voto, fecha: Date.now() }, ...l.filter((x) => x.clave !== clave)].slice(0, 300);
  await guardar(KEY_GUSTOS, n);
  GUSTOS = n;
  return n;
}
export function votoDe(ids) { const c = [...ids].sort().join('|'); return GUSTOS.find((x) => x.clave === c)?.voto || 0; }
export function gustoBonus(ids, tipos) {
  if (!GUSTOS.length) return 0;
  let b = 0;
  const c = [...ids].sort().join('|');
  const tk = tipos.join('+');
  GUSTOS.forEach((g) => {
    if (g.clave === c) b += 6 * g.voto;
    else {
      const comunes = g.ids.filter((x) => ids.includes(x)).length;
      b += g.voto * comunes * 0.8;
      if ((g.tipos || []).join('+') === tk) b += g.voto * 0.6;
    }
  });
  return Math.max(-8, Math.min(8, b));
}
export function resumenGustos(items) {
  const byId = Object.fromEntries(items.map((x) => [x.id, x]));
  const desc = (g) => g.ids.map((id) => byId[id]).filter(Boolean).map((x) => x.nombre || x.color).join(' + ');
  const si = GUSTOS.filter((g) => g.voto > 0).slice(0, 6).map(desc).filter(Boolean);
  const no = GUSTOS.filter((g) => g.voto < 0).slice(0, 6).map(desc).filter(Boolean);
  return [si.length ? `outfits que le ENCANTARON: ${si.join('; ')}` : '', no.length ? `outfits que NO le gustaron: ${no.join('; ')}` : ''].filter(Boolean).join('. ');
}

export function queMePongo(itemsTodos, ocasionK0, climaK0, evitar = {}, diario = [], extra = {}) {
  const ocX = ocasionInfo(ocasionK0);
  const ocasionK = ocX.base;
  const tc = climaTemp(extra.temp);
  const est = extra.estacion !== undefined ? extra.estacion : estacionDelAno(extra.fecha || new Date());
  const climaK = tc ? (tc.k === 'calor' ? 'calor' : tc.k === 'templado' ? 'templado' : 'frio') : est === 'invierno' ? 'frio' : est === 'verano' && !climaK0 ? 'calor' : climaK0;
  // En invierno nada de shorts, sandalias ni lino (salvo un día de mucho calor); en otoño y primavera solo si hace calor de verdad
  const fueraTemporada = (est === 'invierno' && !(extra.temp >= 27)) || ((est === 'otono' || est === 'primavera') && !(extra.temp >= 25));
  const frioDuro = (tc ? extra.temp < 18 : climaK0 === 'frio') || fueraTemporada;
  let items = paraVestir(itemsTodos, !!extra.trabajo);
  // con frío: fuera lino, shorts, sandalias… (si queda ropa suficiente sin ellas)
  if (frioDuro) {
    const sin = items.filter((x) => !NO_FRIO.includes(tipoDe(x)));
    const hay = (c) => sin.some((x) => x.cat === c);
    if (hay('Arriba') && (hay('Abajo') || sin.some((x) => esVestido(tipoDe(x)))) && hay('Zapatos')) items = sin.concat(items.filter((x) => x.cat === 'Encima' && !sin.includes(x)));
  }
  const memo = memoriaCombos(diario);
  const oc = ocX;
  const it = items.map((x) => ({ ...x, tipo: tipoDe(x) }));
  // 🦺 Ropa de trabajo: si la pides, las piezas principales salen de tu uniforme; las capas (térmica, abrigo) pueden venir del resto
  const prefT = (l) => { if (!extra.trabajo) return l; const w = l.filter((x) => x.trabajo); return w.length ? w : l; };
  const arribaTodo = it.filter((x) => x.cat === 'Arriba');
  const arriba = prefT(arribaTodo);
  const encimasTodo = it.filter((x) => x.cat === 'Encima');
  const necesita = extra.temp == null ? 0 : extra.temp < -3 ? 7 : extra.temp < 8 ? 5 : 0;
  const trabE = encimasTodo.filter((x) => x.trabajo);
  const alcanza = trabE.some((x) => abrigo(x.tipo) >= necesita);
  const encimas = extra.trabajo && trabE.length ? encimasTodo.filter((x) => x.trabajo || (!alcanza && abrigo(x.tipo) >= necesita && necesita > 0) || ((extra.lluvia || extra.nieve) && !trabE.some((t) => ['impermeable', 'parka', 'anorak', 'chaqueta-encerada'].includes(t.tipo)) && ['impermeable', 'parka', 'trench', 'anorak'].includes(baseDe(x.tipo)))) : encimasTodo;
  const abajos = prefT(it.filter((x) => x.cat === 'Abajo'));
  const zapatos = prefT(it.filter((x) => x.cat === 'Zapatos'));
  const cintos = it.filter((x) => x.tipo === 'cinturon');
  if (!arriba.length || (!abajos.length && !arriba.some((x) => esVestido(x.tipo))) || !zapatos.length) return null;
  const ops = [];
  // ⚡ Velocidad: con muchas prendas, primero elijo las mejores candidatas de cada tipo y solo combino esas
  const pre = (x, lista) => {
    let s = Math.random() * 3 + (lista.includes(x.tipo) ? 4 : 0) - 3 * (evitar[x.id] || 0);
    if (climaK === 'calor' && CALIENTE.includes(x.tipo)) s -= 8;
    if (climaK === 'frio' && NO_FRIO.includes(x.tipo)) s -= 6;
    if (tc) s -= Math.max(0, abrigo(x.tipo) - tc.meta[1]) + (tc.k === 'calor' ? 0 : Math.max(0, 2 - abrigo(x.tipo)) * 0.5);
    if (ocasionK === 'gym' && x.cat === 'Zapatos' && !x.tipo.startsWith('tenis')) s -= 8;
    if (extra.nieve && x.cat === 'Zapatos' && /^bot|chukka/.test(x.tipo)) s += 5;
    return s;
  };
  const mejores = (l, lista, k) => (l.length <= k ? l : l.map((x) => ({ x, s: pre(x, lista) })).sort((p, q) => q.s - p.s).slice(0, k).map((p) => p.x));
  const arribaC = mejores(arriba, oc.arriba, 14);
  const abajosC = mejores(abajos, oc.abajo, 12);
  const zapatosC = mejores(zapatos, oc.zapatos, 9);
  const memoL = Object.values(memo);
  // un vestido es arriba y abajo a la vez
  const abajosDe = (a) => (esVestido(a.tipo) ? [a] : abajosC);
  arribaC.forEach((a) => abajosDe(a).forEach((b) => zapatosC.forEach((z) => {
    let s = Math.random() * 3;
    if (oc.arriba.includes(a.tipo)) s += 4;
    if (oc.abajo.includes(b.tipo)) s += 3;
    if (oc.zapatos.includes(z.tipo)) s += 3;
    if (climaK === 'calor') { if (CALIENTE.includes(a.tipo)) s -= 8; if (FRESCO.includes(b.tipo) || FRESCO.includes(a.tipo)) s += 2; if (['pana', 'jeans-ancho'].includes(b.tipo)) s -= 3; }
    if (climaK === 'frio') { if (CALIENTE.includes(a.tipo)) s += 3; if (b.tipo.startsWith('shorts') || b.tipo === 'bermuda-cargo' || ['tank', 'cubana'].includes(a.tipo)) s -= 6; }
    if (ocasionK === 'trabajo' && (b.tipo.startsWith('shorts') || ['joggers', 'cargo', 'track-pantalon', 'bermuda-cargo', 'jeans-ancho'].includes(b.tipo) || ['tank', 'oversize', 'estampada'].includes(a.tipo))) s -= 8;
    if (ocasionK === 'trabajo' && ['vestir', 'oxford', 'polo-ml', 'cuello-alto'].includes(a.tipo)) s += 2;
    if (ocasionK === 'trabajo' && ['vestir-pantalon', 'plisado', 'lino-pantalon'].includes(b.tipo)) s += 2;
    if (ocasionK === 'cita' && ['cubana', 'lino', 'cuello-alto', 'polo-ml'].includes(a.tipo)) s += 2;
    if (ocasionK === 'gym' && !['camiseta', 'tank', 'hoodie', 'oversize'].includes(a.tipo)) s -= 6;
    if (['street', 'casual'].includes(ocasionK) && ['oversize', 'jeans-ancho', 'cargo'].includes(a.tipo + b.tipo)) s += 1;
    if (['trabajo', 'cita'].includes(ocasionK) && ['hoodie', 'zip-hoodie', 'jersey', 'franelilla'].includes(a.tipo)) s -= 6;
    if (a.tipo === 'franelilla' && !['casa', 'gym'].includes(ocasionK)) s -= 4;
    if (['trabajo', 'cita', 'noche'].includes(ocasionK) && ['sweatpants', 'joggers'].includes(b.tipo)) s -= 8;
    if (['botas-nieve'].includes(z.tipo) && !(extra.temp != null && extra.temp < 2) && !extra.nieve) s -= 6;
    if (ocX.oscuro) s += (luz(a.hex) < 45 || esNeutro(a.hex) ? 0 : -2) + (luz(b.hex) < 40 ? 2 : -2) + (luz(z.hex) < 35 ? 1 : 0);
    if (ocX.claro) s += (luz(a.hex) > 70 ? 2 : 0) + (luz(b.hex) > 55 ? 1 : 0);
    if (ocX.sobrio) { if (a.estampado && !['liso'].includes(a.estampado)) s -= 4; if (!esNeutro(a.hex) && hsl(a.hex).s > 0.55) s -= 2; }
    // 🎨 Dos estampados juntos chocan; holgado arriba + ancho abajo se ve descuidado
    const conEst = (x) => x.estampado && !['liso', 'logo'].includes(x.estampado);
    if (conEst(a) && conEst(b) && a !== b) s -= 6;
    if (a.fit === 'oversize' && (b.fit === 'ancho' || ['jeans-ancho', 'plisado', 'cargo'].includes(b.tipo))) s -= 3;
    if ((extra.lluvia || extra.nieve) && z.tela === 'gamuza') s -= 4;
    // ❄️ Nieve: botas sí; tenis, mocasines y gamuza no
    if (extra.nieve) { if (z.tipo === 'botas-nieve') s += 8; else if (['botas', 'botas-trabajo', 'botas-cordones', 'chukka', 'botines', 'botas-altas'].includes(z.tipo)) s += 4; else s -= 7; if (z.tipo.startsWith('tenis') && luz(z.hex) > 75) s -= 3; }
    if (ocasionK === 'gym' && !['joggers', 'shorts-deporte', 'shorts', 'track-pantalon'].includes(b.tipo)) s -= 8;
    if (ocasionK === 'gym' && !z.tipo.startsWith('tenis')) s -= 8;
    if (['joggers'].includes(b.tipo) && z.tipo === 'mocasines') s -= 6;
    if (b.tipo === 'shorts' && z.tipo === 'botas') s -= 8;
    if (z.tipo === 'sandalias') { if (climaK === 'calor' && ['casual', 'casa'].includes(ocasionK)) s += 3; else if (['trabajo', 'cita', 'noche', 'gym'].includes(ocasionK)) s -= 9; else s -= 2; if (['chino', 'pantalon', 'jeans', 'cargo'].includes(b.tipo)) s -= 2; }
    if (tc) {
      const base = abrigo(a.tipo) + (b === a ? 0 : abrigo(b.tipo)) + abrigo(z.tipo);
      const capaMax = tc.capa && encimas.length ? Math.max(...encimas.map((e) => abrigo(e.tipo))) : 0;
      const [mn, mx] = tc.meta;
      s -= 1.6 * Math.max(0, mn - (base + capaMax)) + 1.6 * Math.max(0, base - mx);
      if (tc.fuerte && abrigo(a.tipo) >= 4) s += 3;
      if ((tc.fuerte || tc.k === 'frio') && abrigo(z.tipo) >= 3) s += 2;
      if (tc.k === 'calor' && abrigo(z.tipo) >= 4) s -= 4;
      if (tc.k === 'calor' && abrigo(a.tipo) >= 4) s -= 6;
    }
    if (extra.lluvia) { if (['sandalias', 'slides', 'alpargatas', 'sandalias-tacon', 'mules'].includes(z.tipo)) s -= 6; if (z.tipo.startsWith('tenis') && luz(z.hex) > 80) s -= 3; if (['lino', 'lino-pantalon'].includes(a.tipo + '') && luz(a.hex) > 80) s -= 2; if (['botas', 'botines', 'chukka', 'botas-trabajo'].includes(z.tipo)) s += 2; }
    const usado = memoL.find((x) => x.ids.includes(a.id) && x.ids.includes(b.id) && x.ids.includes(z.id));
    if (usado) s -= usado.dias <= 7 ? 15 : usado.dias <= 30 ? 6 : 2 * Math.min(usado.veces, 3);
    const r = { arriba: { tipo: a.tipo, hex: a.hex, otro: a.other, extras: extrasDe(a), ...det(a) }, abajo: { tipo: b.tipo, hex: b.hex, extras: extrasDe(b), ...det(b) }, zapatos: zapRopa(z) };
    const c = POR_DENTRO.includes(a.tipo) ? cintos.find((x) => Math.abs(luz(x.hex) - luz(z.hex)) < 12) : null;
    if (c) r.cinturon = c.hex;
    s += revisar(r).nota;
    s += gustoBonus([a.id, b.id, z.id], [a.tipo, b.tipo, z.tipo]);
    s -= 3 * ((evitar[a.id] || 0) + (evitar[b.id] || 0) * 0.5 + (evitar[z.id] || 0) * 0.3);
    ops.push({ s, a, b, z, c, r });
  })));
  if (!ops.length) return null;
  ops.sort((x, y) => y.s - x.s);
  const o = pick(ops.filter((x) => x.s >= ops[0].s - 1.5));
  const piezas = [o.a, o.b, o.z].filter((x, i, l) => l.findIndex((y) => y.id === x.id) === i);
  // 👕 Debajo del suéter o cárdigan: una franela, camiseta o térmica (si no hace calor)
  let debajo = null;
  if ((CON_DEBAJO.includes(o.a.tipo) && !(extra.temp >= 24)) || (extra.trabajo && extra.temp != null && extra.temp < 10 && !DEBAJO_OK.includes(o.a.tipo))) {
    const cands = arribaTodo.filter((x) => DEBAJO_OK.includes(x.tipo) && x.id !== o.a.id);
    if (cands.length) {
      const muyFrio = extra.temp != null && extra.temp < 8;
      const visible = ['cardigan', 'sueter-v', 'chaleco-sueter', 'quarterzip', 'zip-hoodie'].includes(o.a.tipo);
      const nota = (x) => revisar({ ...o.r, arriba: { tipo: x.tipo, hex: x.hex }, abajo: o.r.abajo, zapatos: o.r.zapatos }).nota;
      const pts = (x) => (muyFrio && ['termica', 'waffle'].includes(x.tipo) ? 6 : 0) + (x.tipo === 'franelilla' ? 3 : 0) + (esNeutro(x.hex) ? 3 : 0) + (visible ? nota(x) / 2 - (x.other ? 4 : 0) : 0) - (evitar[x.id] || 0) * 2;
      debajo = cands.map((x) => ({ x, p: pts(x) })).sort((a, b) => b.p - a.p)[0].x;
      piezas.splice(1, 0, debajo);
      o.r.debajo = { tipo: debajo.tipo, hex: debajo.hex, ...det(debajo) };
    }
  }
  let encima = null;
  const baseO = abrigo(o.a.tipo) + (o.b === o.a ? 0 : abrigo(o.b.tipo)) + abrigo(o.z.tipo) + (debajo ? Math.min(2, abrigo(debajo.tipo)) : 0);
  if (encimas.length && (oc.encima || climaK === 'frio' || extra.capa || extra.lluvia || extra.nieve || tc?.capa) && (climaK !== 'calor' || extra.capa)) {
    const pref = extra.nieve ? encimas.filter((e) => ['parka', 'puffer', 'abrigo', 'peacoat', 'impermeable'].includes(e.tipo)) : ocX.encimaPref && !extra.lluvia ? encimas.filter((e) => ocX.encimaPref.includes(e.tipo)) : extra.lluvia ? encimas.filter((e) => ['trench', 'puffer', 'cuero', 'bomber', 'abrigo', 'track', 'harrington', 'impermeable', 'parka', 'cortavientos'].includes(e.tipo)) : [];
    // con temperatura: la chaqueta que deja el abrigo total más cerca de lo ideal
    const meta = tc ? (tc.meta[0] + tc.meta[1]) / 2 : null;
    const prueba = (l) => l.map((e) => ({ e, n: revisar({ ...o.r, encima: { tipo: e.tipo, hex: e.hex } }).nota - (meta != null ? Math.abs(baseO + abrigo(e.tipo) - meta) * 0.9 : 0) - (tc?.fuerte && abrigo(e.tipo) < 4 ? 6 : 0) })).sort((x, y) => y.n - x.n)[0]?.e;
    // la chaqueta tiene que ir con la ocasión: blazer solo en lo arreglado; en deporte, solo chaquetas deportivas o de abrigo
    const DEPORTE_E = ['track', 'cortavientos', 'zip-hoodie', ...(extra.lluvia ? ['impermeable'] : []), ...(extra.temp != null && extra.temp < 5 ? ['puffer', 'chaleco-puffer', 'parka'] : [])];
    const BLAZER = ['blazer', 'blazer-lino'];
    let encimasOk = ocasionK === 'gym' ? encimas.filter((e) => DEPORTE_E.includes(e.tipo)) : ['casual', 'street', 'casa'].includes(ocasionK) && !(ocX.encimaPref || []).some((t) => BLAZER.includes(t)) ? encimas.filter((e) => !BLAZER.includes(e.tipo)) : encimas;
    if (!encimasOk.length) encimasOk = ocasionK === 'gym' ? [] : encimas;
    const prefOk = pref.filter((e) => encimasOk.includes(e));
    encima = encimasOk.length ? prueba(prefOk.length && (!tc?.fuerte || prefOk.some((e) => abrigo(e.tipo) >= 4)) ? prefOk : encimasOk) || null : null;
    if (encima && tc && !extra.lluvia && !extra.nieve && !(ocX.encimaPref || []).includes(encima.tipo) && baseO + abrigo(encima.tipo) > tc.meta[1] + 3) encima = null; // demasiado abrigo para este clima
    if (encima) { piezas.unshift(encima); o.r.encima = { tipo: encima.tipo, hex: encima.hex, ...det(encima) }; }
  }
  if (o.c) piezas.push(o.c);
  const rev = revisar(o.r);
  o.r.medias = rev.medias;
  // 🌡️ Explicación del abrigo según la temperatura
  let temp = null;
  if (tc) {
    const total = baseO + (encima ? abrigo(encima.tipo) : 0);
    const [mn, mx] = tc.meta;
    const avisos = [];
    if (total < mn) avisos.push(tc.capa && !encimas.length ? 'No tienes chaquetas en tu armario: agrega una para días así.' : 'Te puede dar frío: ponte una camiseta térmica o un suéter debajo.');
    if (total > mx) avisos.push('Puede darte calor: quítate la capa cuando suba la temperatura.');
    if (tc.fuerte && !(encima && abrigo(encima.tipo) >= 4)) avisos.push('Con tanto frío lo ideal es un abrigo, puffer o chaqueta gruesa.');
    if (extra.temp < 10) avisos.push('🧣 Bufanda, gorro y medias gruesas te van a ayudar.');
    temp = { sens: extra.temp, texto: tc.t, total, meta: tc.meta, ok: total >= mn && total <= mx + 2, avisos };
  }
  const accesorios = elegirAccesorios(it.filter((x) => x.cat === 'Accesorio'), o, encima, ocasionK, climaK, extra);
  accesorios.forEach((x) => { piezas.push(x.it); const bt = baseDe(x.it.tipo); if (['gorra', 'beanie', 'sombrero', 'bufanda', 'guantes', 'corbata'].includes(bt)) o.r[bt] = x.it.hex; });
  const conE = (x) => x && x.estampado && !['liso', 'logo'].includes(x.estampado);
  const avisos = [];
  if (o.c && o.z && (ZAP_CUERO.includes(baseDe(o.z.tipo)) || o.z.tela === 'cuero')) { const cc = compararCuero(o.c, o.z, 'Cinturón y zapatos'); if (cc.n === 'mal') avisos.push(cc.t); }
  else if (!o.c && o.z && POR_DENTRO.includes(o.a.tipo) && (ZAP_CUERO.includes(baseDe(o.z.tipo)) || o.z.tela === 'cuero') && it.some((x) => x.tipo === 'cinturon')) avisos.push(`Ninguno de tus cinturones combina con estos zapatos: lo ideal es un cinturón ${tonoCuero(o.z.hex) === 'negro' ? 'negro' : 'café'} como ellos.`);
  if (conE(o.a) && conE(o.b) && o.a !== o.b) avisos.push('Llevas dos estampados juntos: si puedes, cambia uno por algo liso.');
  if (conE(encima) && conE(o.a)) avisos.push('La chaqueta y la camisa tienen estampado: mejor ábrela o usa una camisa lisa.');
  if (o.a.fit === 'oversize' && (o.b.fit === 'ancho' || ['jeans-ancho', 'plisado', 'cargo'].includes(o.b.tipo))) avisos.push('Arriba holgado y abajo ancho queda muy suelto: mejor que uno de los dos sea ajustado.');
  if ((extra.lluvia || extra.nieve) && o.z.tela === 'gamuza') avisos.push('Tus zapatos son de gamuza: con agua se manchan.');
  return { piezas, ropa: o.r, rev, temp, accesorios, avisos, estacion: est, fueraTemporada, nieve: !!extra.nieve, capas: debajo || encima ? [debajo && { it: debajo, capa: 'Debajo' }, { it: o.a, capa: encima ? 'En medio' : 'Encima' }, encima && { it: encima, capa: 'Afuera' }].filter(Boolean) : null };
}

// 👞 Cuero que combina: cinturón, zapatos y correa del reloj
export const ZAP_CUERO = ['mocasines', 'derby', 'oxford-zapato', 'monk', 'chukka', 'botas', 'botas-cordones', 'nauticos', 'botines'];
export function tonoCuero(hex) {
  if (!hex) return 'otro';
  const x = hsl(hex), l = luz(hex);
  if (l < 16 || (x.s < 0.14 && x.l < 0.28)) return 'negro';
  if (x.h >= 8 && x.h <= 52 && x.l < 0.72) return x.l < 0.3 ? 'cafe-oscuro' : x.l < 0.48 ? 'cafe' : 'cafe-claro';
  if (x.s < 0.14) return x.l > 0.75 ? 'blanco' : 'gris';
  return 'otro';
}
const NOMBRE_TONO = { negro: 'negro', 'cafe-oscuro': 'café oscuro', cafe: 'café', 'cafe-claro': 'café claro', blanco: 'blanco', gris: 'gris', otro: 'de color' };
export const esMetal = (h) => { const x = hsl(h); return x.s < 0.18 || (x.h >= 38 && x.h <= 55 && x.s > 0.35 && x.l > 0.4); };
export function compararCuero(a, b, que) {
  // a y b: { hex, nombre }
  const ta = tonoCuero(a.hex), tb = tonoCuero(b.hex);
  const ok = (t) => ({ n: 'bien', t });
  if (ta === 'negro' && tb === 'negro') return ok(`${que}: los dos negros, combinan perfecto.`);
  const cafe = (t) => t.startsWith('cafe');
  if (cafe(ta) && cafe(tb)) {
    const d = Math.abs(luz(a.hex) - luz(b.hex));
    return d < 18 ? ok(`${que}: los dos son cafés parecidos, combinan perfecto.`) : { n: 'medio', t: `${que}: los dos son cafés pero muy diferentes (${NOMBRE_TONO[ta]} y ${NOMBRE_TONO[tb]}). Se ve mejor si son de un tono parecido.` };
  }
  if ((ta === 'negro' && cafe(tb)) || (tb === 'negro' && cafe(ta))) return { n: 'mal', t: `${que}: uno es negro y el otro café. Es la regla más importante del cuero: negro con negro, café con café.` };
  return { n: 'medio', t: `${que}: son ${NOMBRE_TONO[ta]} y ${NOMBRE_TONO[tb]}. No chocan, pero lo clásico es que sean del mismo tono.` };
}
export function revisarCuero({ cinturon, zapatos, reloj }) {
  const out = [];
  const zCuero = zapatos && (ZAP_CUERO.includes(baseDe(zapatos.tipo)) || zapatos.tela === 'cuero');
  if (cinturon && zapatos) {
    if (zCuero) out.push(compararCuero(cinturon, zapatos, 'Cinturón y zapatos'));
    else out.push({ n: 'bien', t: 'Con tenis o zapatos casuales no hace falta que el cinturón combine con los zapatos. Solo que no choque con tu ropa.' });
  }
  if (reloj) {
    if (esMetal(reloj.hex)) out.push({ n: 'bien', t: 'El reloj es de metal: va con cualquier cinturón y zapatos.' });
    else if (zapatos && zCuero) out.push(compararCuero(reloj, zapatos, 'Correa del reloj y zapatos'));
    else if (cinturon) out.push(compararCuero(reloj, cinturon, 'Correa del reloj y cinturón'));
  }
  return out;
}

// ⌚ Accesorios: cuál va con el outfit y por qué
const metal = (h) => { const x = hsl(h); return x.s < 0.18 || (x.h >= 38 && x.h <= 55 && x.s > 0.35 && x.l > 0.4); };
function parecido(a, b) {
  if (!a || !b) return false;
  if (esNeutro(a) && esNeutro(b)) return Math.abs(luz(a) - luz(b)) < 14;
  const x = hsl(a), y = hsl(b);
  const dh = Math.min(Math.abs(x.h - y.h), 360 - Math.abs(x.h - y.h));
  return dh < 25 && Math.abs(luz(a) - luz(b)) < 20;
}
export function elegirAccesorios(accs, o, encima, ocasionK, climaK, extra = {}) {
  if (!accs.length) return [];
  const out = [];
  const zap = o.z.hex, cinto = o.c?.hex;
  const ropaHex = [o.a.hex, o.b.hex, zap, encima?.hex].filter(Boolean);
  const formal = ['trabajo', 'cita'].includes(ocasionK);
  const frio = extra.temp != null ? extra.temp < 13 : climaK === 'frio';
  const mejor = (lista, puntos) => lista.map((x) => ({ x, p: puntos(x) })).sort((a, b) => b.p - a.p)[0];
  const de = (t) => accs.filter((x) => (Array.isArray(t) ? t : [t]).includes(baseDe(x.tipo)));
  // Reloj: la correa de cuero va con los zapatos (y el cinturón); el metal va con todo
  const relojes = de('reloj');
  if (relojes.length && ocasionK !== 'gym') {
    const m = mejor(relojes, (x) => (parecido(x.hex, zap) || parecido(x.hex, cinto) ? 6 : 0) + (metal(x.hex) ? (formal ? 5 : 4) : 0) - Math.abs(luz(x.hex) - luz(zap)) / 20);
    out.push({ it: m.x, por: parecido(m.x.hex, zap) ? 'Su correa combina con tus zapatos.' : metal(m.x.hex) ? 'Es de metal: va con todo.' : 'Es el reloj que mejor va con este outfit.' });
  }
  // Gorra / sombrero / gorro: solo en planes relajados (o gorro con frío)
  if (frio) {
    const g = extra.temp != null && extra.temp >= 10 ? [] : de('beanie');
    if (g.length) { const m = mejor(g, (x) => (ropaHex.some((h) => parecido(x.hex, h)) ? 5 : 0) + (esNeutro(x.hex) ? 3 : 0) - (x.other ? 3 : 0)); out.push({ it: m.x, por: 'Hace frío: el gorro te mantiene caliente.' }); }
  } else if (['casual', 'street', 'gym', 'relajado', 'casa'].includes(ocasionK)) {
    const g = de(climaK === 'calor' && ocasionK === 'casual' ? ['sombrero', 'gorra'] : ['gorra']);
    const m = g.length ? mejor(g, (x) => (ropaHex.some((h) => parecido(x.hex, h)) ? 5 : 0) + (esNeutro(x.hex) ? 2 : 0) - (x.other ? 4 : 0)) : null;
    if (m && m.p >= 2) out.push({ it: m.x, por: ropaHex.some((h) => parecido(m.x.hex, h)) ? 'Repite un color de tu outfit: se ve pensado.' : 'Color neutro: no compite con tu ropa.' });
  }
  // Bufanda con frío (cerca de la cara: mejor de tu paleta)
  if (frio && !(extra.temp != null && extra.temp >= 8)) {
    const b = de('bufanda');
    if (b.length) { const m = mejor(b, (x) => (x.other ? -5 : 3) + (ropaHex.some((h) => parecido(x.hex, h)) ? 3 : 0)); out.push({ it: m.x, por: m.x.other ? 'Abriga, pero su color no es de tu paleta: úsala abierta.' : 'Abriga y su color te favorece cerca de la cara.' }); }
  }
  // Guantes con mucho frío
  if (extra.temp != null ? extra.temp < 6 : frio) {
    const g = de('guantes');
    if (g.length) { const m = mejor(g, (x) => (esNeutro(x.hex) ? 3 : 0) + (ropaHex.some((h) => parecido(x.hex, h)) ? 3 : 0)); out.push({ it: m.x, por: 'Con este frío las manos se enfrían primero: guantes.' }); }
  }
  // Cadena: para salir, cita o street (no en el trabajo ni el gym)
  if (['noche', 'cita', 'street'].includes(ocasionK)) {
    const c = de(['cadena', 'pulsera']);
    if (c.length) { const m = mejor(c, (x) => (metal(x.hex) ? 4 : 0) + (relojes.length && out[0] && parecido(x.hex, out[0].it.hex) ? 3 : 0)); out.push({ it: m.x, por: 'Un detalle de metal le da brillo al outfit.' }); }
  }
  // Gafas de sol: con calor o planes de día
  if (!frio && ['casual', 'street', 'relajado'].includes(ocasionK)) {
    const g = de('gafas');
    if (g.length) out.push({ it: g[0], por: 'Para el sol: completan el look.' });
  }
  return out;
}

export function resumenArmario(items) {
  if (!items.length) return 'Todavía no tiene ropa guardada.';
  const por = {};
  const EST = { lavanderia: ' (EN LAVANDERÍA, no sugerir)', prestada: ' (PRESTADA, no sugerir)', guardada: ' (GUARDADA por temporada, no sugerir)', arreglar: ' (PARA ARREGLAR, no sugerir)', salir: ' (PARA DONAR O VENDER, no sugerir)' };
  items.forEach((x) => { (por[x.cat] = por[x.cat] || []).push(`${x.nombre || tipoDe(x)} ${x.color || ''}`.trim() + (EST[x.estado] || '')); });
  return Object.keys(por).map((c) => `${c}: ${por[c].join(', ')}`).join('. ');
}

// ---------- Diario: "Lo usé hoy" ----------
export const KEY_DIARIO = 'diario:usos';
export const hoyStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export async function registrarUso(ids, lugar) {
  const l = await leer(KEY_DIARIO, []);
  const h = hoyStr();
  const n = [{ fecha: h, ids, ...(lugar ? { lugar } : {}) }, ...l.filter((x) => x.fecha !== h)].slice(0, 400);
  await guardar(KEY_DIARIO, n);
  return { lista: n, racha: racha(n) };
}
export function racha(lista) {
  const fechas = new Set(lista.map((x) => x.fecha));
  let r = 0;
  const d = new Date();
  if (!fechas.has(hoyStr(d))) d.setDate(d.getDate() - 1);
  while (fechas.has(hoyStr(d))) { r += 1; d.setDate(d.getDate() - 1); }
  return r;
}
export function estadisticas(items, lista) {
  const usos = {};
  lista.forEach((x) => x.ids.forEach((id) => { usos[id] = (usos[id] || 0) + 1; }));
  const conUso = items.map((it) => ({ ...it, usos: usos[it.id] || 0 }));
  const mas = conUso.filter((x) => x.usos).sort((a, b) => b.usos - a.usos).slice(0, 3);
  const nunca = conUso.filter((x) => !x.usos);
  // ¿Repitió el mismo outfit en los últimos 7 días?
  const ult = lista.slice(0, 7).map((x) => [...x.ids].sort().join(','));
  const repetido = ult.length > 1 && ult.slice(1).includes(ult[0]);
  return { mas, nunca, repetido, dias: lista.length, racha: racha(lista) };
}

// ---------- Outfits con esta prenda ----------
export function outfitsCon(item, items) {
  const it = paraVestir(items).map((x) => ({ ...x, tipo: tipoDe(x) }));
  const el = { ...item, tipo: tipoDe(item) };
  const arr = el.cat === 'Arriba' ? [el] : it.filter((x) => x.cat === 'Arriba');
  const abs = el.cat === 'Abajo' ? [el] : it.filter((x) => x.cat === 'Abajo');
  const zps = el.cat === 'Zapatos' ? [el] : it.filter((x) => x.cat === 'Zapatos');
  const enc = el.cat === 'Encima' ? el : null;
  const cintos = it.filter((x) => x.tipo === 'cinturon');
  const out = [];
  const absDe = (a) => (esVestido(a.tipo) ? [a] : el.cat === 'Abajo' ? abs : abs);
  arr.forEach((a) => (esVestido(a.tipo) && el.cat === 'Abajo' ? [] : absDe(a)).forEach((b) => zps.forEach((z) => {
    const r = { arriba: { tipo: a.tipo, hex: a.hex, otro: a.other, extras: extrasDe(a), ...det(a) }, abajo: { tipo: b.tipo, hex: b.hex, extras: extrasDe(b), ...det(b) }, zapatos: zapRopa(z) };
    if (enc) r.encima = { tipo: enc.tipo, hex: enc.hex, ...det(enc) };
    const c = POR_DENTRO.includes(a.tipo) ? cintos.find((x) => Math.abs(luz(x.hex) - luz(z.hex)) < 14) : null;
    if (c) r.cinturon = c.hex;
    const rev = revisar(r);
    r.medias = rev.medias;
    out.push({ piezas: [enc, a, b, z, c].filter(Boolean).filter((x, i, l) => l.findIndex((y) => y.id === x.id) === i), ropa: r, rev });
  })));
  return out.sort((x, y) => y.rev.nota - x.rev.nota).slice(0, 10);
}

// ---------- Semana ----------
export function planSemana(items, dias, diario = []) {
  const usados = {};
  return dias.map((d) => {
    const finde = d.dow === 0 || d.dow === 6;
    const o = queMePongo(items, finde ? 'casual' : 'trabajo', climaDe(d.max).k, usados, diario, { temp: d.sens ?? null, lluvia: !!d.lluvia });
    if (o) o.piezas.forEach((p) => { usados[p.id] = (usados[p.id] || 0) + 1; });
    return { ...d, o };
  });
}

// ---------- Maleta ----------
export function maleta(items, dias, climaK) {
  const it = paraVestir(items).map((x) => ({ ...x, tipo: tipoDe(x) })).filter((x) => {
    if (climaK === 'calor') return !['sueter', 'quarterzip', 'botas'].includes(x.tipo) && x.cat !== 'Encima' || x.tipo === 'overshirt';
    if (climaK === 'frio') return !NO_FRIO.includes(x.tipo);
    return true;
  });
  const A = it.filter((x) => x.cat === 'Arriba'), B = it.filter((x) => x.cat === 'Abajo'), Z = it.filter((x) => x.cat === 'Zapatos');
  if (!A.length || !B.length || !Z.length) return null;
  const pts = {};
  A.forEach((a) => B.forEach((b) => Z.forEach((z) => {
    const r = { arriba: { tipo: a.tipo, hex: a.hex, otro: a.other, extras: extrasDe(a), ...det(a) }, abajo: { tipo: b.tipo, hex: b.hex, extras: extrasDe(b), ...det(b) }, zapatos: { tipo: z.tipo, hex: z.hex } };
    if (POR_DENTRO.includes(a.tipo)) r.cinturon = z.hex;
    if (revisar(r).nota >= 8) [a, b, z].forEach((x) => { pts[x.id] = (pts[x.id] || 0) + 1; });
  })));
  const top = (l, n) => [...l].sort((x, y) => (pts[y.id] || 0) - (pts[x.id] || 0)).slice(0, n);
  const sel = {
    Arriba: top(A, Math.min(6, Math.max(2, Math.ceil(dias * 0.7)))),
    Abajo: top(B, Math.min(3, Math.max(1, Math.ceil(dias / 3)))),
    Zapatos: top(Z, Math.min(2, Z.length)),
    Encima: climaK === 'calor' ? [] : top(it.filter((x) => x.cat === 'Encima'), 1),
    Accesorio: it.filter((x) => x.cat === 'Accesorio').slice(0, 3),
  };
  let combos = 0;
  sel.Arriba.forEach((a) => sel.Abajo.forEach((b) => sel.Zapatos.forEach((z) => {
    const r = { arriba: { tipo: a.tipo, hex: a.hex, otro: a.other, extras: extrasDe(a), ...det(a) }, abajo: { tipo: b.tipo, hex: b.hex, extras: extrasDe(b), ...det(b) }, zapatos: { tipo: z.tipo, hex: z.hex } };
    if (POR_DENTRO.includes(a.tipo)) r.cinturon = z.hex;
    if (revisar(r).nota >= 7) combos += 1;
  })));
  const total = Object.values(sel).reduce((s2, l) => s2 + l.length, 0);
  return { sel, combos, total };
}

// ➕ Las prendas nuevas heredan las reglas de su prenda base (clima, ocasiones, abrigo, por dentro…)
export const baseDe = (t) => (ALIAS[t] ? ALIAS[t].b : t);
(function heredar() {
  const listas = [CALIENTE, NO_FRIO, FRESCO, POR_DENTRO, CON_DEBAJO, DEBAJO_OK];
  const ocs = [...OCASIONES, ...OCASIONES_MAS];
  Object.entries(ALIAS).forEach(([t, d]) => {
    const b = d.b;
    listas.forEach((l) => { if (l.includes(b) && !l.includes(t)) l.push(t); });
    if (ABRIGO[t] == null) ABRIGO[t] = d.a != null ? d.a : ABRIGO[b] != null ? ABRIGO[b] : 2;
    if (d.sinOc) return;
    ocs.forEach((o) => ['arriba', 'abajo', 'zapatos'].forEach((k) => { if (o[k] && o[k].includes(b) && !o[k].includes(t)) o[k].push(t); }));
  });
})();
