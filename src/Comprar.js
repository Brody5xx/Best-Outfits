// Dónde comprarlo: fotos reales, tiendas con enlace directo, comparar precios, tiendas cerca y modelos concretos con IA
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Modal, ScrollView, TextInput, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { Button, Chip, FadeIn, Press, Text, Muneco } from './ui';
import { Icono } from './Iconos';
import { TIPOS, nombreTipo, tipoDe, catDe, outfitsCon } from './armario';
import { evaluarCompra } from './Nuevas';
import { colorCercano } from './data';
import { FotoEstudio } from './Catalogo';
import { persona, modelosParaComprar } from './ia';
import { listasPaleta } from './perfil';
import { aLab } from './ColorReal';

// ---------- Para buscar en inglés (las tiendas de aquí entienden mejor en inglés) ----------
const EN = {
  camiseta: 't-shirt', oversize: 'oversized t-shirt', 'manga-larga': 'long sleeve t-shirt', henley: 'henley shirt', tank: 'tank top', polo: 'polo shirt', 'polo-ml': 'long sleeve polo', rugby: 'rugby shirt',
  oxford: 'oxford shirt', vestir: 'dress shirt', lino: 'linen shirt', cubana: 'camp collar shirt', guayabera: 'guayabera shirt', estampada: 'printed shirt', franela: 'flannel shirt', 'camisa-mao': 'band collar shirt', 'camisa-jean': 'denim shirt',
  sueter: 'sweater', crewneck: 'crewneck sweatshirt', cardigan: 'cardigan', 'cuello-alto': 'turtleneck', quarterzip: 'quarter zip sweater', 'chaleco-sueter': 'sweater vest', hoodie: 'hoodie', 'zip-hoodie': 'zip up hoodie', franelilla: 'undershirt',
  'cuello-v': 'v-neck t-shirt', termica: 'thermal base layer shirt', waffle: 'waffle knit shirt', jersey: 'jersey', 'mock-neck': 'mock neck sweater', 'sueter-v': 'v-neck sweater', 'sueter-trenzado': 'cable knit sweater',
  overshirt: 'overshirt', blazer: 'blazer', 'blazer-lino': 'linen blazer', bomber: 'bomber jacket', track: 'track jacket', 'chaqueta-jean': 'denim jacket', cuero: 'leather jacket', harrington: 'harrington jacket', varsity: 'varsity jacket',
  puffer: 'puffer jacket', 'chaleco-puffer': 'puffer vest', abrigo: 'overcoat', trench: 'trench coat', shacket: 'shirt jacket', utility: 'utility jacket', sherpa: 'sherpa jacket', cortavientos: 'windbreaker', peacoat: 'peacoat', parka: 'parka', impermeable: 'rain jacket',
  chino: 'chino pants', 'lino-pantalon': 'linen pants', 'vestir-pantalon': 'dress pants', plisado: 'pleated trousers', pana: 'corduroy pants', jeans: 'jeans', 'jeans-slim': 'slim jeans', 'jeans-ancho': 'wide leg jeans', cargo: 'cargo pants', joggers: 'joggers',
  'track-pantalon': 'track pants', 'jeans-bootcut': 'bootcut jeans', carpenter: 'carpenter pants', 'pantalon-lana': 'wool trousers', sweatpants: 'sweatpants', shorts: 'shorts', 'shorts-lino': 'linen shorts', 'shorts-jean': 'denim shorts', 'shorts-deporte': 'athletic shorts', 'bermuda-cargo': 'cargo shorts',
  tenis: 'sneakers', 'tenis-alto': 'high top sneakers', 'tenis-correr': 'running shoes', mocasines: 'loafers', derby: 'derby shoes', nauticos: 'boat shoes', 'oxford-zapato': 'oxford shoes', monk: 'monk strap shoes', 'tenis-retro': 'retro sneakers', zuecos: 'clogs', alpargatas: 'espadrilles',
  chukka: 'chukka boots', botas: 'boots', 'botas-trabajo': 'work boots', 'botas-cordones': 'lace up boots', 'botas-nieve': 'snow boots', sandalias: 'sandals', slides: 'slides',
  reloj: 'watch', cinturon: 'belt', cadena: 'chain necklace', pulsera: 'bracelet', anillo: 'ring', gafas: 'sunglasses', gorra: 'baseball cap', sombrero: 'hat', beanie: 'beanie', bucket: 'bucket hat', bufanda: 'scarf', guantes: 'gloves', corbata: 'tie', 'panuelo-bolsillo': 'pocket square', mochila: 'backpack', bolso: 'bag', rinonera: 'belt bag', calcetines: 'socks',
};
const COL_EN = [['black', '#111111'], ['charcoal', '#3C3C3C'], ['gray', '#8A8A8A'], ['light gray', '#C8C8C8'], ['white', '#F7F7F5'], ['cream', '#EFE9DC'], ['cream', '#E9DFC8'], ['beige', '#D7C4A0'], ['khaki', '#B9A27A'], ['camel', '#B98B57'], ['tan', '#C49A6C'], ['brown', '#6B4426'], ['dark brown', '#3E2A1C'], ['rust', '#A3471F'],
  ['navy', '#1F2A44'], ['blue', '#2F5AA8'], ['light blue', '#A9C1DE'], ['sky blue', '#8EC5EA'], ['denim blue', '#3B5B8C'], ['teal', '#2A7A7A'], ['green', '#2E7D4F'], ['olive', '#6B6E3F'], ['sage green', '#9CAF88'], ['forest green', '#24452F'], ['mint', '#A8DCC0'],
  ['burgundy', '#6D1A2A'], ['red', '#C62828'], ['pink', '#F2A7B8'], ['dusty pink', '#C99AA0'], ['purple', '#6A3D8F'], ['lavender', '#B9A6D6'], ['mustard', '#C9A23A'], ['yellow', '#F2D04B'], ['orange', '#E8762C'], ['coral', '#F07D6A']]
  .map(([n, h]) => [n, aLab(...[1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)))]);
export function colorIngles(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return '';
  const p = aLab(...[1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)));
  let m = '', d = Infinity;
  COL_EN.forEach(([n, q]) => { const v = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (v < d) { d = v; m = n; } });
  return m;
}
// Traducción por el NOMBRE del color (más exacta que adivinar por el tono)
const NOMBRES_EN = [
  ['azul marino', 'navy'], ['azul rey', 'royal blue'], ['azul cielo', 'sky blue'], ['azul cobalto', 'cobalt blue'], ['azul denim', 'denim blue'], ['jean oscuro', 'dark denim'], ['azul hielo', 'ice blue'],
  ['azul acero', 'steel blue'], ['azul pizarra', 'slate blue'], ['azul petroleo', 'teal blue'], ['azul noche', 'midnight blue'], ['azul electrico', 'electric blue'], ['azul polvo', 'powder blue'],
  ['azul turquesa', 'turquoise'], ['azul grisaceo', 'blue gray'], ['azul medio', 'medium blue'], ['periwinkle', 'periwinkle'], ['aqua', 'aqua'], ['turquesa', 'turquoise'], ['verde azulado', 'teal'], ['teal', 'teal'], ['azul', 'blue'],
  ['verde menta', 'mint green'], ['menta', 'mint green'], ['verde salvia', 'sage green'], ['verde oliva', 'olive green'], ['verde bosque', 'forest green'], ['verde pino', 'pine green'], ['verde militar', 'army green'],
  ['verde musgo', 'moss green'], ['esmeralda', 'emerald green'], ['verde jade', 'jade green'], ['verde lima', 'lime green'], ['verde manzana', 'apple green'], ['verde hierba', 'kelly green'], ['verde agua', 'seafoam green'],
  ['verde eucalipto', 'eucalyptus green'], ['verde grisaceo', 'sage green'], ['verde', 'green'],
  ['cafe chocolate', 'chocolate brown'], ['cafe espresso', 'espresso brown'], ['cafe leche', 'light brown'], ['cafe dorado', 'tan'], ['cafe rosado', 'rose brown'], ['cafe', 'brown'], ['moka', 'mocha brown'], ['tabaco', 'tobacco brown'],
  ['camel', 'camel'], ['khaki', 'khaki'], ['caqui', 'khaki'], ['beige', 'beige'], ['marfil', 'ivory'], ['crema', 'cream'], ['hueso', 'cream'], ['blanco roto', 'cream'], ['blanco suave', 'soft white'], ['blanco calido', 'warm white'], ['blanco', 'white'],
  ['negro', 'black'], ['gris carbon', 'charcoal'], ['gris perla', 'pearl gray'], ['gris piedra', 'stone gray'], ['gris pizarra', 'slate gray'], ['gris', 'gray'], ['taupe', 'taupe'], ['champan', 'champagne'], ['arena', 'sand'], ['avena', 'oatmeal'],
  ['lino', 'natural linen'], ['paja', 'straw'], ['terracota', 'terracotta'], ['oxido', 'rust'], ['ocre', 'ochre'], ['mostaza', 'mustard'], ['dorado', 'tan'], ['amarillo', 'yellow'], ['mandarina', 'orange'], ['calabaza', 'pumpkin orange'], ['naranja', 'orange'],
  ['durazno', 'peach'], ['coral', 'coral'], ['salmon', 'salmon'], ['tomate', 'tomato red'], ['rojo ladrillo', 'brick red'], ['rojo cereza', 'cherry red'], ['rojo', 'red'], ['vino', 'burgundy'], ['burgundy', 'burgundy'],
  ['ciruela', 'plum'], ['uva', 'plum'], ['frambuesa', 'raspberry'], ['magenta', 'magenta'], ['fucsia', 'fuchsia'], ['rosa palo', 'dusty pink'], ['rosa viejo', 'dusty rose'], ['rosa empolvado', 'dusty pink'], ['rosa bebe', 'baby pink'], ['rosa', 'pink'],
  ['lavanda', 'lavender'], ['lila', 'lilac'], ['malva', 'mauve'], ['violeta', 'violet'], ['morado', 'violet'],
];
const sinAcento = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// palabras de color que también son marcas de ropa: nunca se usan solas
const MARCAS = [[/\bpurple\b/g, 'violet'], [/\boff[ -]?white\b/g, 'cream'], [/\bsupreme\b/g, 'red'], [/\bchampion\b/g, '']];
export function colorEnIngles(hex, joya) {
  let nombre = '';
  try { const cc = colorCercano(hex); nombre = cc ? cc.name : ''; } catch (e) {}
  const n = sinAcento(nombre);
  let en = '';
  for (const [es, e] of NOMBRES_EN) if (n.includes(es)) { en = e; break; }
  if (!en) en = colorIngles(hex);
  if (en && !/^(light|dark)/.test(en)) { if (/\bclaro\b/.test(n)) en = 'light ' + en; else if (/\b(oscuro|profundo)\b/.test(n)) en = 'dark ' + en; }
  if (joya && /tan|camel|yellow|mustard/.test(en)) en = 'gold';
  MARCAS.forEach(([r, b]) => { en = en.replace(r, b); });
  return en.trim();
}
export function seguroMarcas(q) { let t = ' ' + String(q || '').toLowerCase() + ' '; MARCAS.forEach(([r, b]) => { t = t.replace(r, b); }); return t.replace(/\s+/g, ' ').trim(); }

export function consultaDe(p) {
  const t = p.tipo || (p.cat ? tipoDe(p) : '');
  const quien = persona().m ? "women's" : "men's";
  const prenda = EN[t] || p.nombre || nombreTipo(t) || '';
  // ojo: algunas palabras de color también son marcas (Off-White, Supreme...): nunca se usan
  const col = colorEnIngles(p.hex, /^(reloj|cadena|pulsera|anillo|cinturon)$/.test(t));
  return [quien, col, prenda].filter(Boolean).join(' ');
}

const q = (s) => encodeURIComponent(seguroMarcas(s));
const qr = (s) => encodeURIComponent(String(s || '').trim()); // tal cual (cuando sí buscas una marca)
// Tiendas con buscador directo
const TIENDAS = [
  { n: 'Uniqlo', g: 'Buen precio', d: 'Básicos de muy buena calidad que duran', u: (s) => `https://www.uniqlo.com/us/en/search?q=${q(s)}` },
  { n: 'Old Navy', g: 'Buen precio', d: 'Lo más barato para básicos', u: (s) => `https://oldnavy.gap.com/browse/search.do?searchText=${q(s)}` },
  { n: 'H&M', g: 'Buen precio', d: 'Moda actual a buen precio', u: (s) => `https://www2.hm.com/en_us/search-results.html?q=${q(s)}` },
  { n: 'Target', g: 'Buen precio', d: 'Goodfellow y básicos; puedes recoger en tienda', u: (s) => `https://www.target.com/s?searchTerm=${q(s)}` },
  { n: 'Amazon', g: 'Buen precio', d: 'Mucho de todo; revisa bien las reseñas con fotos', u: (s) => `https://www.amazon.com/s?k=${q(s)}` },
  { n: 'Walmart', g: 'Buen precio', d: 'Lo más económico', u: (s) => `https://www.walmart.com/search?q=${q(s)}` },
  { n: 'Gap', g: 'Precio medio', d: 'Clásicos americanos: jeans, chinos, sudaderas', u: (s) => `https://www.gap.com/browse/search.do?searchText=${q(s)}` },
  { n: 'Zara', g: 'Precio medio', d: 'Lo más de moda, cortes modernos', u: (s) => `https://www.zara.com/us/en/search?searchTerm=${q(s)}` },
  { n: "Levi's", g: 'Precio medio', d: 'Los jeans clásicos', u: (s) => `https://www.levi.com/US/en_US/search/${q(s)}` },
  { n: 'J.Crew', g: 'Precio medio', d: 'Estilo clásico y Old Money', u: (s) => `https://www.jcrew.com/r/search/?N=0&Nloc=en&Ntrm=${q(s)}` },
  { n: 'Banana Republic', g: 'Precio medio', d: 'Elegante para trabajo y salidas', u: (s) => `https://bananarepublic.gap.com/browse/search.do?searchText=${q(s)}` },
  { n: "Macy's", g: 'Precio medio', d: 'Muchas marcas y rebajas seguido', u: (s) => `https://www.macys.com/shop/featured/${q(s).replace(/%20/g, '-')}` },
  { n: 'Nordstrom Rack', g: 'Marcas con descuento', d: 'Marcas buenas mucho más baratas', u: (s) => `https://www.nordstromrack.com/sr?keyword=${q(s)}` },
  { n: "Kohl's", g: 'Marcas con descuento', d: 'Rebajas y cupones casi siempre', u: (s) => `https://www.kohls.com/search.jsp?search=${q(s)}` },
  { n: 'Ralph Lauren', g: 'Más caro', d: 'El clásico del estilo Old Money', u: (s) => `https://www.ralphlauren.com/search?q=${q(s)}` },
  { n: 'Nike', g: 'Deporte', d: 'Tenis y ropa deportiva', u: (s) => `https://www.nike.com/w?q=${q(s)}`, sport: true },
  { n: 'Adidas', g: 'Deporte', d: 'Tenis y ropa deportiva', u: (s) => `https://www.adidas.com/us/search?q=${q(s)}`, sport: true },
  { n: 'ThredUp', g: 'Segunda mano', d: 'Ropa usada en buen estado, muy barata', u: (s) => `https://www.thredup.com/search?search_text=${q(s)}` },
  { n: 'eBay', g: 'Segunda mano', d: 'Nuevo y usado; compara precios', u: (s) => `https://www.ebay.com/sch/i.html?_nkw=${q(s)}` },
];
const GRUPOS_T = ['Buen precio', 'Precio medio', 'Marcas con descuento', 'Más caro', 'Deporte', 'Segunda mano'];
const DEPORTE = /tenis|track|joggers|sweat|shorts-deporte|hoodie|tank|correr/;

export async function abrirWeb(url) {
  Haptics.selectionAsync().catch(() => {});
  try { await WebBrowser.openBrowserAsync(url, { toolbarColor: C.card, controlsColor: C.accent, showTitle: true, enableBarCollapsing: true }); }
  catch (e) { Linking.openURL(url).catch(() => {}); }
}
export const fotosReales = (s, marca) => `https://www.google.com/search?tbm=isch&q=${marca ? qr(s) : q(s)}`;
export const compararPrecios = (s, max, marca) => `https://www.google.com/search?tbm=shop&q=${marca ? qr(s) : q(s)}${max ? `&tbs=mr:1,price:1,ppr_max:${max}` : ''}`;

function Fila({ titulo, sub, onPress, icono = 'compras', destacado }) {
  return (
    <Press onPress={onPress} style={[card, { padding: 14, marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 12 }, destacado ? { borderColor: C.accent, borderWidth: 1.5 } : null]}>
      <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: destacado ? C.tip : C.chip, alignItems: 'center', justifyContent: 'center' }}><Icono nombre={icono} color={destacado ? C.accent : C.ink} size={19} /></View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '700', color: C.ink, fontSize: 15 }}>{titulo}</Text>
        {sub ? <Text style={T.small}>{sub}</Text> : null}
      </View>
      <Text selectable={false} style={{ color: C.muted, fontSize: 20 }}>›</Text>
    </Press>
  );
}

// prenda = { nombre, tipo, hex } (o una prenda del armario)
export function DondeComprar({ visible, onClose, prenda }) {
  const [texto, setTexto] = useState('');
  const [max, setMax] = useState(null);
  const [ia, setIa] = useState(null);
  const [pensando, setPensando] = useState(false);
  useEffect(() => { if (visible && prenda) { setTexto(consultaDe(prenda)); setIa(null); setMax(null); } }, [visible, prenda]);
  if (!prenda) return null;
  const t = prenda.tipo || '';
  const sport = DEPORTE.test(t);
  const titulo = prenda.nombre || nombreTipo(t);
  const pedirIA = async () => {
    setPensando(true); setIa(null);
    try { setIa({ l: await modelosParaComprar(`${titulo}${prenda.hex ? ' (color ' + (colorEnIngles(prenda.hex) || prenda.hex) + ')' : ''}`, max) }); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }
    catch (e) { setIa({ error: e.message || 'La IA no contestó.' }); }
    setPensando(false);
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 }}>
          {prenda.hex ? <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: prenda.hex, borderWidth: 2, borderColor: C.line }} /> : null}
          <View style={{ flex: 1 }}>
            <Text style={T.h1}>Dónde comprarlo</Text>
            <Text style={T.body}>{titulo}</Text>
          </View>
        </FadeIn>
        <FadeIn delay={60}>
          <Text style={[T.label, { marginTop: 16 }]}>Lo que voy a buscar (puedes cambiarlo)</Text>
          <TextInput value={texto} onChangeText={setTexto} style={{ marginTop: 6, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 12, fontSize: 15, color: C.ink }} />
          <Text style={[T.small, { marginTop: 4 }]}>Va en inglés porque así las tiendas de aquí lo encuentran mejor.</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
            {[[null, 'Cualquier precio'], [25, 'Hasta $25'], [50, 'Hasta $50'], [100, 'Hasta $100'], [200, 'Hasta $200']].map(([v, n]) => <Chip key={n} label={n} active={max === v} onPress={() => setMax(v)} />)}
          </View>
        </FadeIn>

        <FadeIn delay={120}>
          <Fila destacado icono="camara" titulo="Ver fotos reales" sub="Fotos de verdad de cómo se ve esta prenda" onPress={() => abrirWeb(fotosReales(texto))} />
          <Fila destacado icono="presupuesto" titulo="Comparar precios en todas las tiendas" sub={max ? `Solo hasta $${max}, con foto, precio y tienda` : 'Con foto, precio y tienda de cada una'} onPress={() => abrirWeb(compararPrecios(texto, max))} />
          <Fila icono="tienda" titulo="Tiendas cerca de ti" sub="Abre el mapa con tiendas de ropa cercanas" onPress={() => abrirWeb(`https://www.google.com/maps/search/?api=1&query=${q((persona().m ? "women's" : "men's") + ' clothing store')}`)} />
        </FadeIn>

        <FadeIn delay={180} style={[card, { padding: 14, marginTop: 16 }]}>
          <Text style={T.h3}>Modelos exactos con IA</Text>
          <Text style={[T.small, { marginTop: 4 }]}>Te dice marcas y modelos que existen{max ? ` hasta $${max}` : ''}, con su precio aproximado. Revisa el precio real en la tienda.</Text>
          {pensando ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}><ActivityIndicator color={C.accent} /><Text style={T.small}>Buscando modelos…</Text></View> : null}
          {ia && ia.error ? <Text style={[T.small, { color: C.bad, marginTop: 10 }]}>{ia.error}</Text> : null}
          {ia && ia.l ? ia.l.map((m, i) => (
            <FadeIn key={i} delay={i * 90} style={{ marginTop: 12, paddingTop: 12, borderTopWidth: i ? 1 : 0, borderColor: C.line }}>
              <Text style={{ fontWeight: '700', color: C.ink, fontSize: 15 }}>{m.marca} {m.modelo}</Text>
              {m.precio ? <Text style={{ color: C.accent, fontWeight: '700', marginTop: 2 }}>Aprox. {m.precio}</Text> : null}
              {m.porque ? <Text style={[T.small, { marginTop: 2 }]}>{m.porque}</Text> : null}
              <View style={{ flexDirection: 'row', gap: 16, marginTop: 6 }}>
                <Press onPress={() => abrirWeb(fotosReales(`${m.marca} ${m.modelo}`, true))}><Text selectable={false} style={{ color: C.accent, fontWeight: '700', fontSize: 13 }}>Fotos reales</Text></Press>
                <Press onPress={() => abrirWeb(compararPrecios(`${m.marca} ${m.modelo}`, null, true))}><Text selectable={false} style={{ color: C.accent, fontWeight: '700', fontSize: 13 }}>Dónde venden</Text></Press>
              </View>
            </FadeIn>
          )) : null}
          {!pensando ? <Button title={ia ? 'Buscar otros modelos' : 'Sugerir modelos'} kind={ia ? 'light' : 'dark'} onPress={pedirIA} style={{ marginTop: 12 }} /> : null}
        </FadeIn>

        {GRUPOS_T.filter((g) => g !== 'Deporte' || sport).map((g, gi) => (
          <FadeIn key={g} delay={240 + gi * 60}>
            <Text style={[T.label, { marginTop: 20 }]}>{g}</Text>
            {TIENDAS.filter((x) => x.g === g).map((x) => <Fila key={x.n} icono="tienda" titulo={x.n} sub={x.d} onPress={() => abrirWeb(x.u(texto))} />)}
          </FadeIn>
        ))}
        <Text style={[T.small, { marginTop: 16 }]}>Los enlaces abren la tienda dentro de la app. Para volver, toca la X de arriba.</Text>
      </ScrollView>
    </Modal>
  );
}

// ---------- Buscar ropa para comprar (eliges qué y de qué color) ----------
export function BuscarRopa({ visible, onClose, onBuscar, items = [] }) {
  const [cat, setCat] = useState('Arriba');
  const [tipo, setTipo] = useState(null);
  const [hex, setHex] = useState(null);
  const pal = useMemo(() => { try { const l = listasPaleta(); return [...l.mejores.slice(0, 14), ...l.neutros.slice(0, 8)]; } catch (e) { return []; } }, [visible]);
  useEffect(() => { if (visible) { setTipo(null); setHex(null); } }, [visible]);
  // ¿Cuánto me sirve con lo que ya tengo?
  const ev = useMemo(() => {
    if (!tipo || !hex) return null;
    try {
      const cc = colorCercano(hex);
      const nueva = { id: 'nueva-compra', cat: catDe(tipo), tipo, hex, other: cc ? cc.tipo === 'evitar' : false, nombre: nombreTipo(tipo) };
      const e = evaluarCompra(nueva, items);
      const os = nueva.cat === 'Encima' || nueva.cat === 'Accesorio' ? [] : outfitsCon(nueva, [nueva, ...items]).filter((o) => o.rev.nota >= 7);
      return { ...e, os, nueva };
    } catch (er) { return null; }
  }, [tipo, hex, items]);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>Comprar ropa</Text></FadeIn>
        <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>Elige qué quieres y de qué color, y te llevo a las tiendas con fotos reales y precios.</Text></FadeIn>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 }}>{Object.keys(TIPOS).map((c) => <Chip key={c} label={c} active={cat === c} onPress={() => { setCat(c); setTipo(null); }} />)}</View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{TIPOS[cat].map(([k, n]) => <Chip key={k} label={n} active={tipo === k} onPress={() => setTipo(k)} />)}</View>
        <Text style={[T.label, { marginTop: 14 }]}>Color (los de tu paleta primero)</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
          <Press onPress={() => setHex(null)} style={{ height: 36, paddingHorizontal: 12, borderRadius: 18, borderWidth: 2, borderColor: hex == null ? C.accent : C.line, justifyContent: 'center' }}><Text selectable={false} style={{ fontSize: 12.5, color: C.ink }}>Cualquiera</Text></Press>
          {pal.map(([n, h]) => <Press key={n + h} onPress={() => setHex(h)} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: h, borderWidth: hex === h ? 3 : 1, borderColor: hex === h ? C.accent : C.line }} />)}
        </View>
        {tipo && !hex ? <Text style={[T.small, { marginTop: 12 }]}>Elige un color y te digo cuántos outfits nuevos te da con tu armario.</Text> : null}
        {ev ? (
          <FadeIn key={tipo + hex} style={[card, { padding: 14, marginTop: 16, borderColor: ev.color, borderWidth: 1.5 }]}>
            <Text style={T.h3}>{ev.nueva.cat === 'Encima' ? `Va encima de ${ev.n} de tus partes de arriba` : !ev.os.length ? 'Casi no combina con tu armario' : `Te da ${ev.os.length >= 10 ? 'más de 10' : ev.os.length} ${ev.os.length === 1 ? 'outfit' : 'outfits'} con tu armario${ev.n ? ` (${ev.n >= 10 ? '10+' : ev.n} muy ${ev.n === 1 ? 'bueno' : 'buenos'})` : ''}`}</Text>
            <Text style={[T.body, { marginTop: 4, color: ev.color }]}>{ev.veredicto}</Text>
            {ev.parecidas.length ? <Text style={[T.small, { marginTop: 4 }]}>Ya tienes: {ev.parecidas.map((x) => x.nombre || nombreTipo(tipoDe(x))).join(', ')}.</Text> : null}
            {ev.os.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10, marginHorizontal: -4 }}>
                {ev.os.slice(0, 5).map((o, i) => (
                  <View key={i} style={{ alignItems: 'center', marginHorizontal: 4, padding: 6, borderRadius: 16, backgroundColor: C.chip }}>
                    <Muneco ropa={o.ropa} height={130} />
                    <View style={{ flexDirection: 'row', gap: 3, marginTop: 4 }}>{o.piezas.filter((p) => p.id !== 'nueva-compra').slice(0, 3).map((p) => <FotoEstudio key={p.id} it={p} w={30} h={34} r={7} />)}</View>
                    <Text style={{ fontSize: 11.5, color: C.ink, fontWeight: '700', marginTop: 3 }}>{o.rev.nota}/10</Text>
                  </View>
                ))}
              </ScrollView>
            ) : null}
          </FadeIn>
        ) : null}
        <Button title="Buscar en las tiendas" onPress={() => tipo && onBuscar({ tipo, hex, nombre: nombreTipo(tipo) })} disabled={!tipo} style={{ marginTop: 20 }} />
        {!tipo ? <Text style={[T.small, { marginTop: 6 }]}>Elige primero qué prenda buscas.</Text> : null}
      </ScrollView>
    </Modal>
  );
}
