// Motor de colores y medias: revisa cada outfit con mucho detalle
import { colorCercano } from './data';
import { getEstado, esMujer } from './estado';
import { ESTACIONES } from './estaciones';

// ---------- Herramientas de color ----------
export function hsl(hex) {
  const n = parseInt((hex || '#888888').slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return { h, s, l };
}
export function luz(hex) {
  const n = parseInt((hex || '#888888').slice(1), 16);
  return Math.round(((0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255) * 100);
}
const difH = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
export const nombreColor = (hex) => (colorCercano(hex)?.name || 'ese color').toLowerCase();
export const tipoColor = (hex) => colorCercano(hex)?.tipo || 'neutro';

// Neutros: blancos, cremas, grises, negro, cafés, beige, khaki, azul marino y mezclilla
export function esNeutro(hex) {
  const { h, s, l } = hsl(hex);
  if (s < 0.16 || l < 0.12 || l > 0.9) return true;
  if (h >= 18 && h <= 52 && (s < 0.55 || l < 0.42)) return true; // cafés, camel, beige, khaki
  if (h >= 200 && h <= 235 && l < 0.32) return true; // marino
  if (h >= 205 && h <= 225 && s < 0.45) return true; // mezclilla
  return false;
}
export function temperatura(hex) {
  if (esNeutro(hex)) return 'neutro';
  const { h } = hsl(hex);
  if (h < 75 || h >= 330) return 'calido';
  if (h >= 165 && h < 300) return 'frio';
  return 'neutro'; // verdes oliva / morados: de transición
}
const fuerte = (hex) => { const { s, l } = hsl(hex); return s > 0.55 && l > 0.25 && l < 0.75; };
const parecidos = (a, b) => {
  if (esNeutro(a) && esNeutro(b)) return Math.abs(luz(a) - luz(b)) < 10;
  const x = hsl(a), y = hsl(b);
  return difH(x.h, y.h) < 22 && Math.abs(x.l - y.l) < 0.22;
};
// misma familia de color (ej. verde oliva y verde bosque)
const region = (hex) => { const { h } = hsl(hex); return h < 15 || h >= 345 ? 'rojo' : h < 40 ? 'naranja' : h < 65 ? 'amarillo' : h < 170 ? 'verde' : h < 260 ? 'azul' : 'morado'; };
const familia = (a, b) => !esNeutro(a) && !esNeutro(b) && (region(a) === region(b) || difH(hsl(a).h, hsl(b).h) < 35);

// Qué tan formal es cada prenda (1 deporte … 5 traje)
const FORMAL = {
  tank: 1, 'shorts-deporte': 1, slides: 1, joggers: 1, 'track-pantalon': 1, hoodie: 1, 'tenis-correr': 1, sandalias: 1, track: 1,
  camiseta: 2, oversize: 2, 'manga-larga': 2, shorts: 2, 'shorts-jean': 2, 'shorts-lino': 2, 'bermuda-cargo': 2, cargo: 2, 'jeans-ancho': 2, tenis: 2, 'tenis-alto': 2, estampada: 2, crewneck: 2, varsity: 2, puffer: 2,
  polo: 3, henley: 3, rugby: 3, cubana: 3, franela: 3, 'camisa-jean': 3, jeans: 3, 'jeans-slim': 3, chino: 3, 'lino-pantalon': 3, nauticos: 3, alpargatas: 3, 'botas-trabajo': 3,
  overshirt: 3, bomber: 3, 'chaqueta-jean': 3, cuero: 3, harrington: 3, 'chaleco-puffer': 3, quarterzip: 3, sueter: 3, cardigan: 3, 'chaleco-sueter': 3, pana: 3, lino: 3,
  oxford: 4, 'polo-ml': 4, guayabera: 4, 'cuello-alto': 4, plisado: 4, mocasines: 4, chukka: 4, botas: 4, 'blazer-lino': 4, abrigo: 4, trench: 4,
  vestir: 5, 'vestir-pantalon': 5, derby: 5, blazer: 5,
  blusa: 4, top: 2, crop: 2, body: 3, 'vestido-corto': 3, 'vestido-midi': 4, 'vestido-largo': 4, 'falda-mini': 3, 'falda-midi': 4, 'falda-larga': 3, leggings: 1,
  tacones: 5, 'sandalias-tacon': 5, bailarinas: 4, mules: 4, botines: 4, 'botas-altas': 4,
};
export const formalidad = (t) => FORMAL[t] || 3;
export const esShorts = (t) => (t || '').startsWith('shorts') || t === 'bermuda-cargo';

// ---------- 🧦 Medias ----------
// largo: sin | invisible | corta | media | larga
export function mediasPara(r) {
  const z = r.zapatos?.tipo || 'tenis';
  const b = r.abajo?.tipo || 'chino';
  const piernas = (r.arriba?.tipo || '').startsWith('vestido') || b.startsWith('falda');
  if (['tacones', 'sandalias-tacon', 'mules', 'bailarinas'].includes(z) || (esMujer() && piernas)) {
    if (['botines', 'botas-altas'].includes(z)) return { largo: 'sin', titulo: 'Medias pantys (opcional)', porque: 'Con falda o vestido y botas: piernas al aire o medias pantys opacas del color de las botas si hace frío.' };
    if (piernas) return { largo: 'sin', titulo: z === 'sandalias-tacon' ? 'Sin medias' : 'Sin medias (o pantys color piel)', porque: z === 'sandalias-tacon' ? 'Con sandalias nunca medias. Pedicura lista 💅.' : 'Con falda o vestido: piernas al aire, o pantys transparentes color piel para la oficina o el frío.' };
    return { largo: 'invisible', hex: '#D9C7A7', color: 'color piel', titulo: 'Medias invisibles (tipo "no show")', porque: 'Con pantalón y tacones, bailarinas o mules: que no se vean. Si es sandalia, sin medias.' };
  }
  const zl = luz(r.zapatos?.hex);
  const bhex = r.abajo?.hex || '#1B2A4A';
  const blanca = '#F4F1EA', negra = '#1F1F1F', gris = '#8A8A8A';
  const delPantalon = { hex: bhex, color: nombreColor(bhex) };
  if (['sandalias', 'slides'].includes(z)) return { largo: 'sin', titulo: 'Sin medias', porque: 'Con sandalias o chancletas nunca medias: pies limpios y uñas cortas.' };
  if (['alpargatas', 'nauticos'].includes(z)) return { largo: 'invisible', hex: '#D9C7A7', color: 'color piel / beige', titulo: 'Medias invisibles', porque: 'Que se vea la piel del tobillo 🦶. Los náuticos y alpargatas se usan "sin medias" (las invisibles no se ven).' };
  if (z === 'mocasines') {
    if (['vestir-pantalon', 'pana'].includes(b) || r.frio) return { largo: 'larga', ...delPantalon, titulo: `Medias largas ${delPantalon.color}`, porque: 'Con pantalón de vestir, las medias del mismo color del pantalón: alargan la pierna. Al sentarte no se ve la piel.' };
    return { largo: 'invisible', hex: '#D9C7A7', color: 'color piel / beige', titulo: 'Medias invisibles', porque: 'Con mocasines y chino o lino: tobillo al aire 🦶 (muy Old Money). Nunca medias blancas con mocasines.' };
  }
  if (['derby', 'chukka', 'botas', 'botas-trabajo'].includes(z)) {
    if (z === 'botas-trabajo' || (b.startsWith('jeans') && z !== 'derby')) return { largo: 'media', hex: zl < 40 ? '#3A3A3A' : gris, color: zl < 40 ? 'gris carbón' : 'gris', titulo: 'Medias de media caña grises o carbón', porque: 'Con botas, medias que suban más que la bota y de un color oscuro tranquilo (gris o carbón). Nunca blancas deportivas.' };
    return { largo: 'larga', ...delPantalon, titulo: `Medias largas ${delPantalon.color}`, porque: 'Con zapatos de vestir o botas, la media va del color del pantalón (o un tono más oscuro). Si dudas: azul marino, carbón o café.' };
  }
  // Tenis
  const colorTenis = zl > 75 ? { hex: blanca, color: 'blancas' } : zl < 30 ? { hex: negra, color: 'negras' } : { hex: gris, color: 'grises' };
  if (z === 'tenis-alto') return { largo: 'media', ...colorTenis, titulo: `Medias de media caña ${colorTenis.color}`, porque: 'Con tenis altos, media que asome un poco por encima del tenis, del mismo tono del tenis.' };
  if (['shorts-deporte'].includes(b) || ['joggers', 'track-pantalon'].includes(b)) return { largo: 'media', ...colorTenis, titulo: `Medias de media caña ${colorTenis.color} (deportivas)`, porque: 'Look sport/street: medias tipo "crew" que se vean, del color del tenis.' };
  if (esShorts(b)) {
    const oldMoney = ['polo', 'oxford', 'lino', 'cubana', 'guayabera', 'polo-ml'].includes(r.arriba?.tipo);
    if (oldMoney) return { largo: 'invisible', hex: '#D9C7A7', color: 'color piel', titulo: 'Medias invisibles', porque: 'Shorts + polo o camisa + tenis = look limpio: tobillo al aire 🦶. Las medias largas aquí se ven deportivas.' };
    return { largo: 'corta', ...colorTenis, titulo: `Medias tobilleras ${colorTenis.color}`, porque: 'Con shorts y camiseta: medias cortas del color del tenis. Si quieres look street, súbelas a media caña blancas.' };
  }
  if (['chino', 'lino-pantalon', 'plisado'].includes(b) || r.tobillo) return { largo: 'invisible', hex: '#D9C7A7', color: 'color piel', titulo: 'Medias invisibles', porque: 'Pantalón chino o de lino con tenis bajos: que se vea un poquito el tobillo 🦶, se ve más moderno.' };
  if (['cargo', 'jeans-ancho'].includes(b)) return { largo: 'media', ...colorTenis, titulo: `Medias de media caña ${colorTenis.color}`, porque: 'Con pantalón ancho o cargo, medias crew del color del tenis (si se ven al caminar, que combinen).' };
  return { largo: 'corta', ...colorTenis, titulo: `Medias tobilleras ${colorTenis.color}`, porque: 'Con jeans y tenis, medias cortas del color del tenis. Casi no se ven.' };
}

// ---------- Revisión detallada de un outfit ----------
// devuelve { reglas:[{ok, medio, pts, gana, t, mal}], nota (0-10 con decimal), resumen, medias }
export function revisarDetalle(r, { esEvitar }) {
  const reglas = [];
  const add = (pts, gana, t, mal) => reglas.push({ pts, gana, ok: gana >= pts * 0.8, medio: gana > 0 && gana < pts * 0.8, t, mal: mal || t });
  const arriba = r.arriba?.hex, encima = r.encima?.hex, abajo = r.abajo?.hex, zap = r.zapatos?.hex;
  const zap2 = r.zapatos?.hex2 || (r.zapatos?.extras || [])[0];
  const cara = encima || arriba;

  // 1) Cerca de la cara (3 pts)
  const tc = (h) => (esEvitar(h) ? 'evitar' : tipoColor(h));
  const tArriba = tc(arriba), tEncima = encima ? tc(encima) : null;
  const detalleMalo = (r.arriba?.extras || []).find((h) => tc(h) === 'evitar');
  let g1 = tArriba === 'paleta' ? 3 : tArriba === 'neutro' ? 2 : 0;
  if (encima && tEncima === 'evitar') g1 = Math.min(g1, 1);
  if (r.arriba?.otro) g1 = Math.min(g1, 0.5);
  if (detalleMalo) g1 -= 1;
  g1 = Math.max(0, g1);
  add(3, g1,
    tArriba === 'paleta' ? `Arriba ${nombreColor(arriba)}: de tu paleta, te ilumina la cara` : `Arriba ${nombreColor(arriba)}: sirve`,
    tArriba === 'evitar' || r.arriba?.otro ? `El ${nombreColor(arriba)} cerca de la cara te apaga: úsalo abajo o en zapatos` : detalleMalo ? `La prenda de arriba tiene ${nombreColor(detalleMalo)}, que no te favorece cerca de la cara` : tEncima === 'evitar' ? `La chaqueta ${nombreColor(encima)} queda cerca de tu cara y no te favorece` : `Arriba ${nombreColor(arriba)} sirve, pero un color de tu paleta te luciría más`);

  // 2) Contraste claro / oscuro (2 pts)
  const dl = Math.abs(luz(cara) - luz(abajo));
  const tono = parecidos(cara, abajo) || (difH(hsl(cara).h, hsl(abajo).h) < 20 && dl >= 8);
  const esVest = (r.arriba?.tipo || '').startsWith('vestido');
  const mono = !esVest && dl < 18 && esNeutro(cara) && esNeutro(abajo);
  const zapContrasta = Math.abs(luz(zap) - luz(abajo)) >= 30;
  const dz = Math.abs(luz(zap) - luz(arriba));
  const g2 = esVest ? (dz >= 25 || zap2 ? 2 : dz >= 12 ? 1.6 : 1.2) : dl >= 30 ? 2 : dl >= 18 ? 1.5 : mono && zapContrasta ? 1.7 : mono ? 1.2 : tono && dl >= 8 ? 1.6 : dl >= 10 ? 0.8 : 0.3;
  if (esVest) add(2, g2, 'Vestido de una pieza: los zapatos y accesorios dan el contraste', `Vestido y zapatos casi del mismo tono (${nombreColor(arriba)}): unos zapatos más claros u oscuros lo harían resaltar`);
  else add(2, g2,
    dl >= 30 ? 'Buen contraste: claro con oscuro, se ve definido' : mono ? 'Look de un solo tono (monocromático) con zapatos que contrastan: muy elegante' : tono && dl < 18 ? 'Tono sobre tono: mismo color en dos intensidades, se ve elegante' : 'Contraste medio: está bien',
    mono ? `Todo del mismo tono (${nombreColor(cara)} y ${nombreColor(abajo)}): funciona, pero ponte zapatos o cinturón que contrasten para que no se vea plano` : dl < 10 ? `Arriba (${nombreColor(cara)}) y abajo (${nombreColor(abajo)}) son casi igual de claros: parece pijama. Pon uno más oscuro` : `Poco contraste entre ${nombreColor(cara)} y ${nombreColor(abajo)}: uno más claro u oscuro se vería mejor`);

  // 3) Cuántos colores (2 pts) — los neutros no cuentan
  const todos = [arriba, encima, abajo, zap, zap2, ...(r.arriba?.extras || []), ...(r.abajo?.extras || [])].filter(Boolean);
  const acentos = [];
  todos.filter((h) => !esNeutro(h)).forEach((h) => { if (!acentos.some((a) => parecidos(a, h) || familia(a, h))) acentos.push(h); });
  const tonosDe = (a) => [...new Set(todos.filter((h) => !esNeutro(h) && (parecidos(a, h) || familia(a, h))).map(nombreColor))];
  const fuertes = acentos.filter(fuerte);
  const g3 = acentos.length <= 1 ? 2 : acentos.length === 2 ? (fuertes.length >= 2 ? 0.8 : 1.6) : acentos.length === 3 ? 0.6 : 0;
  add(2, g3,
    acentos.length === 0 ? 'Todo neutros: elegante y seguro' : acentos.length === 1 ? (tonosDe(acentos[0]).length > 1 ? `Una sola familia de color (${tonosDe(acentos[0]).join(' + ')}) y lo demás neutro: tono sobre tono, perfecto` : `Un solo color protagonista (${nombreColor(acentos[0])}) y lo demás neutro: perfecto`) : `Dos colores con personalidad: ${acentos.map(nombreColor).join(' y ')}`,
    acentos.length >= 3 ? `Muchos colores fuertes (${acentos.map(nombreColor).join(', ')}): deja solo uno y lo demás neutro` : `${acentos.map(nombreColor).join(' y ')} son dos colores fuertes que compiten: cambia uno por un neutro (crema, café, marino)`);

  // 4) Armonía y temperatura (1.5 pts)
  let g4 = 1.5, mal4 = '';
  const temps = new Set(acentos.map(temperatura).filter((x) => x !== 'neutro'));
  if (acentos.length >= 2) {
    for (let i = 0; i < acentos.length; i++) for (let j = i + 1; j < acentos.length; j++) {
      const d = difH(hsl(acentos[i]).h, hsl(acentos[j]).h);
      const analogos = d <= 40, complem = d >= 150;
      if (!analogos && !complem) { g4 = Math.min(g4, 0.4); mal4 = `${nombreColor(acentos[i])} y ${nombreColor(acentos[j])} chocan entre sí`; }
      else if (complem && fuerte(acentos[i]) && fuerte(acentos[j])) { g4 = Math.min(g4, 0.7); mal4 = `${nombreColor(acentos[i])} y ${nombreColor(acentos[j])} son opuestos y los dos muy fuertes: apaga uno`; }
    }
  }
  const est = ESTACIONES[getEstado().estacion] || {};
  const fria = /frío/.test(est.temp || '');
  if (temps.size > 1) { g4 = Math.min(g4, 0.6); mal4 = mal4 || `Mezclas colores cálidos con fríos: a ti te van mejor los ${fria ? 'fríos' : 'cálidos'}`; }
  // un acento de temperatura contraria a tu estación cerca de la cara
  if (acentos.length && temps.size === 1 && !temps.has(fria ? 'frio' : 'calido') && arriba && !esNeutro(arriba) && temperatura(arriba) !== 'neutro') { g4 = Math.min(g4, 1); mal4 = mal4 || `El color de arriba es ${fria ? 'cálido' : 'frío'} y tu estación (${est.nombre || ''}) es ${fria ? 'fría' : 'cálida'}: úsalo mejor abajo`; }
  add(1.5, g4, acentos.length >= 2 ? 'Los colores se llevan bien entre sí' : temps.has(fria ? 'frio' : 'calido') ? `Colores ${fria ? 'fríos' : 'cálidos'}, como tu estación` : 'Colores tranquilos', mal4);

  // 5) Zapatos (1.5 pts): ecos de color y que vayan con el pantalón
  let g5 = 1.5, t5 = 'Zapatos que van con el resto', mal5 = '';
  if (zap2 && !esNeutro(zap2)) {
    const eco = [arriba, encima, abajo, ...(r.arriba?.extras || []), ...(r.abajo?.extras || [])].filter(Boolean).find((h) => familia(h, zap2));
    if (eco) t5 = parecidos(eco, zap2) ? `El ${nombreColor(zap2)} de los zapatos se repite igualito en tu ropa: ¡eso amarra el outfit!` : `El ${nombreColor(zap2)} de los zapatos hace eco con el ${nombreColor(eco)} de tu ropa (misma familia): queda muy bien`;
    else if (acentos.length <= 1) t5 = `Los zapatos son el único color (${nombreColor(zap2)}): bien, que ellos sean los protagonistas`;
    else { g5 = 0.5; mal5 = `El ${nombreColor(zap2)} de los zapatos no se repite y compite con ${acentos.filter((a) => !parecidos(a, zap2)).map(nombreColor).join(' y ')}: mejor ropa neutra o algo ${nombreColor(zap2)}`; }
  } else if (zap && !esNeutro(zap) && fuerte(zap)) {
    const eco = [arriba, encima].filter(Boolean).find((h) => difH(hsl(h).h, hsl(zap).h) < 28);
    if (eco) t5 = `Los zapatos ${nombreColor(zap)} hacen eco con lo de arriba`;
    else if (acentos.length > 1) { g5 = 0.7; mal5 = `Los zapatos ${nombreColor(zap)} son muy llamativos para este outfit`; }
  }
  const zt = r.zapatos?.tipo, bt = r.abajo?.tipo;
  if (['derby', 'mocasines', 'botas', 'chukka'].includes(zt) && luz(zap) - luz(abajo) > 35 && luz(abajo) < 35) { g5 = Math.min(g5, 0.7); mal5 = 'Zapatos formales mucho más claros que un pantalón oscuro: mejor zapatos oscuros'; }
  if (esShorts(bt) && ['botas', 'botas-trabajo', 'derby', 'chukka'].includes(zt)) { g5 = 0; mal5 = 'Botas o zapatos de vestir con shorts no combinan'; }
  add(1.5, g5, t5, mal5);

  // 6) Cinturón (1 pt)
  const dentro = r.dentro;
  if (dentro && !['tenis', 'tenis-alto', 'tenis-correr'].includes(zt)) {
    const ok = r.cinturon && Math.abs(luz(r.cinturon) - luz(zap)) < 14;
    add(1, ok ? 1 : 0.3, 'Cinturón del mismo color que los zapatos', r.cinturon ? 'El cinturón y los zapatos no son del mismo tono' : 'Camisa por dentro: ponte cinturón del color de los zapatos');
  } else add(1, 1, dentro ? 'Con tenis: cinturón sencillo café o negro' : 'Por fuera: no hace falta cinturón');

  // 7) Estilo coherente (1 pt)
  const fs = [r.arriba?.tipo, r.encima?.tipo, bt, zt].filter(Boolean).map(formalidad);
  let rango = Math.max(...fs) - Math.min(...fs);
  if (zt === 'tenis' && luz(zap) > 75) rango = Math.max(0, rango - 1); // tenis blancos van con casi todo
  const g7 = rango <= 2 ? 1 : rango === 3 ? 0.5 : 0;
  add(1, g7, 'Todas las prendas tienen el mismo nivel de elegancia', 'Mezclas una prenda muy deportiva con una muy formal: cambia una para que estén al mismo nivel');

  const max = reglas.reduce((s, x) => s + x.pts, 0);
  const gana = reglas.reduce((s, x) => s + x.gana, 0);
  const nota = Math.round((gana / max) * 100) / 10;
  const medias = mediasPara(r);
  return { reglas, nota, medias, acentos };
}
