// Armario Inteligente: el armario como catálogo de tienda, Outfit de hoy, Por colores y Maleta
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Image, Modal, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, serif, oscuro, card } from './theme';
import { FondoLiquido } from './Liquido';
import { FadeIn, Press, Text, Prenda } from './ui';
import { leer, tipoDe, nombreTipo, paraVestir, queMePongo, revisar, extrasDe, det, zapRopa, KEY_DIARIO, nombreOcasion } from './armario';
import { hsl } from './estiloReglas';
import { miniDe } from './fotos';

const W = Dimensions.get('window').width;

// Colores del catálogo (claros y limpios, como una tienda; en modo oscuro usa los del tema)
const P = () => ({ bg: 'transparent', papel: C.card, foto: oscuro ? '#26262B' : '#EEEEF2', ink: C.ink, gris: C.muted, linea: C.line, boton: C.accent, botonT: '#FFFFFF' });

const Etiqueta = ({ children, style }) => <Text style={[{ fontSize: 12.5, color: P().gris, fontWeight: '500' }, style]}>{children}</Text>;
const Titulo = ({ children, style }) => <Text style={[{ fontFamily: serif, fontSize: 30, color: P().ink, fontWeight: '600', letterSpacing: -0.6 }, style]}>{children}</Text>;

// ---------- Foto de estudio: la prenda sin fondo, centrada, con aire alrededor y sombra suave ----------
export function FotoEstudio({ it, w, h, r = 16, fondo }) {
  const p = P();
  const png = (it.uri || '').toLowerCase().endsWith('.png');
  const bg = fondo || p.foto;
  if (it.uri && !png) return <Image fadeDuration={150} source={{ uri: it.mini && w <= 140 ? miniDe(it.uri) : it.uri }} resizeMode="cover" style={{ width: w, height: h, borderRadius: r, backgroundColor: bg }} />;
  const pad = Math.round(Math.min(w, h) * 0.1);
  return (
    <View style={{ width: w, height: h, borderRadius: r, backgroundColor: bg, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
      {[1, 0.72, 0.45].map((k, n) => (
        <View key={n} style={{ position: 'absolute', bottom: pad * 0.55 - (h * 0.045 * k) / 2, left: w / 2 - w * 0.36 * k, width: w * 0.72 * k, height: Math.max(5, h * 0.09 * k), borderRadius: 999, backgroundColor: '#000', opacity: oscuro ? 0.16 : 0.05 }} />
      ))}
      {it.uri
        ? <Image fadeDuration={150} source={{ uri: it.mini && w <= 140 ? miniDe(it.uri) : it.uri }} resizeMode="contain" style={{ width: w - pad * 2, height: h - pad * 2.2 }} />
        : <Prenda tipo={tipoDe(it)} hex={it.hex} hex2={it.hex2} alto={it.alto} suela={it.suela} size={Math.min(w, h) * 0.72} />}
    </View>
  );
}

// ---------- Familias de color ----------
export function familia(hex) {
  const { h, s, l } = hsl(hex || '#888888');
  if (l < 0.13) return 'negro';
  if (s < 0.12 || (l > 0.9 && s < 0.3)) return l > 0.8 ? 'blanco' : 'gris';
  if (h >= 195 && h < 250) return l < 0.33 ? 'marino' : 'azul';
  if (h >= 18 && h < 52 && l > 0.68) return 'crema';
  if (h >= 12 && h < 48) return 'tierra';
  if (h >= 48 && h < 72) return s < 0.45 ? 'verde' : 'mostaza';
  if (h >= 72 && h < 195) return 'verde';
  if (h >= 330 || h < 12) return l < 0.42 ? 'burdeos' : 'rojo';
  return 'morado';
}
const NOMBRE_FAM = { negro: 'negro', gris: 'gris', blanco: 'blanco', marino: 'azul marino', azul: 'azul', crema: 'crema', tierra: 'tierra', verde: 'verde', mostaza: 'mostaza', burdeos: 'burdeos', rojo: 'rojo', morado: 'morado' };
const NEUTROS = ['negro', 'gris', 'blanco', 'marino', 'crema'];

export const GRUPOS = [
  { k: 'tierra', tipoC: 'overshirt', n: 'Tierra y caramelo', core: ['tierra'], ok: ['tierra', 'crema', 'blanco', 'azul', 'negro', 'marino'], dots: ['#8B5A33', '#C79A6B', '#1E1E1E'], falta: 'una prenda café, caramelo o camel' },
  { k: 'verde', tipoC: 'overshirt', n: 'Verde salvia y crudo', core: ['verde'], ok: ['verde', 'crema', 'blanco', 'tierra', 'gris'], dots: ['#7C8C6E', '#E9E1CF', '#B9A88C'], falta: 'una prenda verde (salvia u oliva)' },
  { k: 'marino', tipoC: 'sueter', n: 'Azul marino y blanco', core: ['marino'], ok: ['marino', 'blanco', 'gris', 'azul', 'crema', 'negro'], dots: ['#1F2A44', '#FFFFFF', '#8FA6C4'], falta: 'una prenda azul marino' },
  { k: 'mono', tipoC: 'camiseta', n: 'Negro y gris', core: ['negro', 'gris'], ok: ['negro', 'gris', 'blanco'], dots: ['#1E1E1E', '#7A7A7A', '#D9D9D9'], falta: 'más prendas negras o grises' },
  { k: 'crema', tipoC: 'chino', n: 'Beige y crema', core: ['crema'], ok: ['crema', 'blanco', 'tierra', 'gris', 'azul'], dots: ['#E8DCC4', '#C8B89A', '#FFFFFF'], falta: 'una prenda beige o crema' },
  { k: 'burdeos', tipoC: 'sueter', n: 'Burdeos y gris', core: ['burdeos', 'rojo'], ok: ['burdeos', 'rojo', 'gris', 'negro', 'marino', 'blanco', 'crema'], dots: ['#6D1A2A', '#8C8C8C', '#1F2A44'], falta: 'una prenda burdeos o vino' },
  { k: 'azul', tipoC: 'oxford', n: 'Azul claro y caqui', core: ['azul'], ok: ['azul', 'crema', 'blanco', 'tierra', 'marino'], dots: ['#9DB7D5', '#C9B48E', '#FFFFFF'], falta: 'una prenda azul claro' },
];

const r1 = (x) => ({ tipo: x.tipo || tipoDe(x), hex: x.hex, extras: extrasDe(x), ...det(x) });
// Arma el mejor outfit de un grupo de colores. semilla cambia el resultado ("Otra").
export function outfitDeGrupo(items, g, semilla = 0, frio = true, usados = {}) {
  const ok = (x) => g.ok.includes(familia(x.hex));
  const es = (x) => g.core.includes(familia(x.hex));
  const disp = paraVestir(items).filter(ok);
  const A = disp.filter((x) => x.cat === 'Arriba' && !(x.tipo || '').startsWith('vestido')).slice(0, 10);
  const B = disp.filter((x) => x.cat === 'Abajo').slice(0, 8);
  const Z = disp.filter((x) => x.cat === 'Zapatos').slice(0, 6);
  const E = disp.filter((x) => x.cat === 'Encima');
  if (!A.length || !B.length || !Z.length) return null;
  let rnd = semilla * 9301 + 49297;
  const azar = () => { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
  const ops = [];
  A.forEach((a) => B.forEach((b) => Z.forEach((z) => {
    const n = [a, b, z].filter(es).length;
    if (!n && !E.some(es)) return;
    if (a.id === b.id) return;
    let nota = 6;
    try { nota = revisar({ arriba: r1(a), abajo: r1(b), zapatos: zapRopa(z) }).nota; } catch (e) {}
    ops.push({ a, b, z, n, s: nota + Math.min(n, 2) * 1.5 - ((usados[a.id] || 0) + (usados[b.id] || 0) + (usados[z.id] || 0) * 0.5) * 1.2 + (semilla ? azar() * 3 : 0) });
  })));
  if (!ops.length) return null;
  ops.sort((x, y) => y.s - x.s);
  const o = ops[0];
  let e = null;
  if (E.length && frio) {
    // primero una chaqueta del color del grupo, después una neutra, y solo al final otra
    const nivel = (x) => (es(x) ? 0 : NEUTROS.includes(familia(x.hex)) ? 1 : 2) + (usados[x.id] || 0) * 0.6;
    const lista = (o.n ? E : E.filter(es)).slice().sort((x, y) => nivel(x) - nivel(y));
    const mejor = lista.length ? nivel(lista[0]) : 0;
    const top = lista.filter((x) => nivel(x) <= mejor + 0.01);
    e = top.length ? top[Math.floor((semilla ? azar() : 0) * top.length)] : null;
  }
  if (!o.n && !(e && es(e))) return null;
  return { piezas: [e, o.a, o.b, o.z].filter(Boolean), nota: o.s };
}

// ---------- Por qué funciona (explicación como de estilista) ----------
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const cieloDe = (code) => (code == null ? '' : code === 0 ? 'Despejado' : code <= 2 ? 'Poco nublado' : code === 3 ? 'Nublado' : code <= 48 ? 'Niebla' : code <= 67 || (code >= 80 && code <= 82) ? 'Lluvia' : code <= 77 || code === 85 || code === 86 ? 'Nieve' : 'Tormenta');
const nombreP = (x) => (x.nombre || nombreTipo(tipoDe(x))).toLowerCase();

export function porQueFunciona(piezas, temp) {
  const ropa = piezas.filter((x) => x.cat !== 'Accesorio');
  if (!ropa.length) return '';
  const fams = ropa.map((x) => familia(x.hex));
  const color = [...new Set(fams.filter((f) => !NEUTROS.includes(f)))];
  const frases = [];
  const arriba = ropa.find((x) => x.cat === 'Encima') || ropa.find((x) => x.cat === 'Arriba');
  const abajo = ropa.find((x) => x.cat === 'Abajo');
  if (arriba && abajo) {
    const la = hsl(arriba.hex).l, lb = hsl(abajo.hex).l;
    if (la - lb > 0.3) frases.push('Arriba claro y abajo oscuro: es el contraste que más estiliza y nunca falla.');
    else if (lb - la > 0.3) frases.push('La parte oscura arriba y la clara abajo hacen un contraste moderno y con carácter.');
    else frases.push('Arriba y abajo tienen una intensidad parecida: el conjunto se ve tranquilo y elegante.');
  }
  if (color.includes('tierra')) frases.push('Los tonos tierra son un clásico de otoño e invierno y se ven cálidos y caros.');
  if (color.length === 0) frases.push('Todo en colores neutros: lo más fácil de combinar y lo que más se ve en las marcas de lujo.');
  else if (color.length === 1) frases.push(`Un solo color protagonista (${NOMBRE_FAM[color[0]]}) y lo demás neutro: así no se ve recargado.`);
  else if (color.length === 2) frases.push(`Dos colores que se llevan bien (${NOMBRE_FAM[color[0]]} y ${NOMBRE_FAM[color[1]]}) con neutros alrededor.`);
  else frases.push('Tiene varios colores: dejar los zapatos neutros ayuda a que todo se vea ordenado.');
  const zap = ropa.find((x) => x.cat === 'Zapatos');
  if (zap && ropa.some((x) => x !== zap && familia(x.hex) === familia(zap.hex))) frases.push(`Los zapatos repiten un color del outfit y lo cierran bien.`);
  const enc = ropa.find((x) => x.cat === 'Encima');
  if (temp && temp.sens != null && enc) frases.push(`Con ${temp.sens}° afuera, ${nombreP(enc).startsWith('abrigo') ? 'el' : 'la'} ${nombreP(enc)} te abriga sin que te sobre.`);
  return frases.slice(0, 3).join(' ');
}

// ---------- Pantalla ----------
const PESTANAS = [['armario', 'Armario'], ['hoy', 'Outfit de hoy'], ['colores', 'Por colores'], ['maleta', 'Maleta']];
const SECCIONES = [['Encima', 'Abrigos y chaquetas'], ['Arriba', 'Partes de arriba'], ['Abajo', 'Pantalones y faldas'], ['Zapatos', 'Zapatos'], ['Accesorio', 'Accesorios']];
const OCAS = ['casual', 'trabajo', 'cita', 'noche', 'street'];

export function Catalogo({ visible, onClose, items, onVer, onUso, onMaleta, onLimpiar, viejas = 0, lote, onComprar }) {
  const p = P();
  const [tab, setTab] = useState('armario');
  const [anchoT, setAnchoT] = useState({});
  const raya = useRef(new Animated.Value(0)).current;
  const rayaW = useRef(new Animated.Value(60)).current;
  const scroll = useRef(null);
  useEffect(() => { if (visible) setTab('armario'); }, [visible]);
  useEffect(() => {
    const m = anchoT[tab];
    if (!m) return;
    Animated.parallel([
      Animated.timing(raya, { toValue: m.x, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(rayaW, { toValue: m.w, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
  }, [tab, anchoT]);
  const ir = (k) => {
    Haptics.selectionAsync().catch(() => {});
    if (k === 'maleta') { onMaleta && onMaleta(); return; }
    setTab(k);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <FondoLiquido />
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 44, paddingHorizontal: 14, paddingBottom: 10 }}>
          <Press onPress={onClose} style={{ width: 40, height: 32, justifyContent: 'center' }}><Text selectable={false} style={{ fontSize: 26, color: p.ink, lineHeight: 30 }}>×</Text></Press>
          <Text selectable={false} style={{ flex: 1, textAlign: 'center', fontFamily: serif, fontSize: 17, color: p.ink }}>Armario Inteligente</Text>
          <View style={{ width: 40 }} />
        </View>
        <ScrollView ref={scroll} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 50 }}>
          <View style={{ flexDirection: 'row', gap: 18, marginTop: 14, marginBottom: 4 }}>
            {PESTANAS.map(([k, t]) => (
              <Press key={k} onPress={() => ir(k)}>
                <View onLayout={(e) => { const { x, width } = e.nativeEvent.layout; setAnchoT((a) => (a[k]?.x === x && a[k]?.w === width ? a : { ...a, [k]: { x, w: width } })); }}>
                  <Text selectable={false} style={{ fontSize: 13, color: tab === k ? p.ink : p.gris, fontWeight: tab === k ? '700' : '400', paddingVertical: 6 }}>{t}</Text>
                </View>
              </Press>
            ))}
          </View>
          <Animated.View style={{ height: 3, borderRadius: 2, backgroundColor: C.accent, width: rayaW, transform: [{ translateX: raya }] }} />
          {tab === 'armario' ? <VistaArmario items={items} onVer={onVer} viejas={viejas} lote={lote} onLimpiar={onLimpiar} />
            : tab === 'hoy' ? <VistaHoy items={items} onUso={onUso} onVer={onVer} />
              : <VistaColores items={items} onUso={onUso} onVer={onVer} onComprar={onComprar} />}
        </ScrollView>
      </View>
    </Modal>
  );
}

function Cuadricula({ lista, onVer, cols = 3 }) {
  const p = P();
  const cw = (W - 40 - (cols - 1) * 10) / cols;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {lista.map((it, i) => (
        <FadeIn key={it.id} delay={Math.min(i, 12) * 35}>
          <Press onPress={() => onVer && onVer(it)} style={{ width: cw }}>
            <View style={{ opacity: it.estado && it.estado !== 'disponible' ? 0.45 : 1 }}><FotoEstudio it={it} w={cw} h={cw * 1.12} /></View>
            <Text selectable={false} style={{ fontSize: 11.5, color: p.ink, marginTop: 5 }} numberOfLines={1}>{it.nombre || nombreTipo(tipoDe(it))}</Text>
          </Press>
        </FadeIn>
      ))}
    </View>
  );
}

function VistaArmario({ items, onVer, viejas, lote, onLimpiar }) {
  const p = P();
  const combos = useMemo(() => {
    const d = paraVestir(items); const n = (c) => d.filter((x) => x.cat === c).length;
    return n('Arriba') * n('Abajo') * Math.max(1, n('Zapatos'));
  }, [items]);
  return (
    <View>
      <FadeIn style={{ marginTop: 22 }}>
        <Titulo>Tu armario</Titulo>
        <Etiqueta style={{ marginTop: 4 }}>{items.length} prendas · {combos.toLocaleString('es')} combinaciones posibles</Etiqueta>
      </FadeIn>
      {viejas > 0 ? (
        <FadeIn delay={60} style={{ marginTop: 16, ...card, padding: 14 }}>
          {lote ? (
            <>
              <Text style={{ color: p.ink, fontSize: 13 }}>Preparando fotos de estudio… {lote.hechas} de {lote.total}</Text>
              <View style={{ height: 3, backgroundColor: p.linea, marginTop: 8, borderRadius: 2 }}><View style={{ height: 3, width: `${Math.round((lote.hechas / Math.max(1, lote.total)) * 100)}%`, backgroundColor: p.ink, borderRadius: 2 }} /></View>
            </>
          ) : (
            <>
              <Text style={{ color: p.ink, fontSize: 14, fontFamily: serif }}>{viejas} {viejas === 1 ? 'foto todavía tiene' : 'fotos todavía tienen'} fondo</Text>
              <Text style={{ color: p.gris, fontSize: 12.5, marginTop: 3 }}>Las dejo como foto de catálogo: sin fondo, centradas y con sombra suave. Se hace en tu teléfono, sin internet.</Text>
              <Press onPress={onLimpiar} style={{ alignSelf: 'flex-start', marginTop: 10, backgroundColor: p.boton, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 16 }}><Text selectable={false} style={{ color: p.botonT, fontSize: 13, fontWeight: '600' }}>Hacer fotos de catálogo</Text></Press>
            </>
          )}
        </FadeIn>
      ) : null}
      {!items.length ? <Text style={{ color: p.gris, marginTop: 20 }}>Tu armario está vacío. Agrega ropa desde la pestaña Armario y aquí la verás como un catálogo.</Text> : null}
      {SECCIONES.map(([c, n], si) => {
        const l = items.filter((x) => x.cat === c && !x.trabajo);
        if (!l.length) return null;
        return (
          <View key={c} style={{ marginTop: 26 }}>
            <FadeIn delay={si * 50} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 }}>
              <Text style={{ fontFamily: serif, fontSize: 19, color: p.ink }}>{n}</Text>
              <Text style={{ fontSize: 10, color: p.gris, marginLeft: 4, marginTop: 1 }}>{l.length}</Text>
            </FadeIn>
            <Cuadricula lista={l} onVer={onVer} />
          </View>
        );
      })}
      {items.some((x) => x.trabajo) ? (
        <View style={{ marginTop: 26 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 }}>
            <Text style={{ fontFamily: serif, fontSize: 19, color: p.ink }}>Ropa de trabajo</Text>
            <Text style={{ fontSize: 10, color: p.gris, marginLeft: 4, marginTop: 1 }}>{items.filter((x) => x.trabajo).length}</Text>
          </View>
          <Text style={{ fontSize: 12, color: p.gris, marginBottom: 10 }}>Solo se usa en los outfits para ir a trabajar.</Text>
          <Cuadricula lista={items.filter((x) => x.trabajo)} onVer={onVer} />
        </View>
      ) : null}
    </View>
  );
}

function Collage({ piezas, onVer }) {
  const p = P();
  const ropa = piezas.filter((x) => x.cat !== 'Accesorio').slice(0, 4);
  const acc = piezas.filter((x) => x.cat === 'Accesorio');
  const ancho = W - 40 - 24;
  const cw = (ancho - 10) / 2;
  const izq = ropa.filter((_, i) => i % 2 === 0), der = ropa.filter((_, i) => i % 2 === 1);
  const total = cw * 1.98 + 10;
  const alto = (ci, n, i) => (n === 1 ? total : (ci === 0) === (i === 0) ? cw * 1.12 : cw * 0.86);
  return (
    <View style={{ ...card, padding: 12 }}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[izq, der].map((col, ci) => (
          <View key={ci} style={{ gap: 10 }}>
            {col.map((it, i) => (
              <FadeIn key={it.id} delay={(ci + i * 2) * 70} from={10}>
                <Press onPress={() => onVer && onVer(it)}><FotoEstudio it={it} w={cw} h={alto(ci, col.length, i)} fondo={p.papel} /></Press>
              </FadeIn>
            ))}
          </View>
        ))}
      </View>
      {acc.length ? (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          {acc.slice(0, 4).map((it) => <Press key={it.id} onPress={() => onVer && onVer(it)}><FotoEstudio it={it} w={56} h={56} /></Press>)}
        </View>
      ) : null}
    </View>
  );
}

function BotonP({ t, onPress, lleno, gira }) {
  const p = P();
  const g = useRef(new Animated.Value(0)).current;
  const toca = () => {
    if (gira) { g.setValue(0); Animated.timing(g, { toValue: 1, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }
    onPress && onPress();
  };
  return (
    <Press onPress={toca} style={{ backgroundColor: lleno ? p.boton : 'transparent', borderWidth: 1, borderColor: p.boton, borderRadius: 999, paddingVertical: 9, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Text selectable={false} style={{ color: lleno ? p.botonT : p.ink, fontSize: 13, fontWeight: '600' }}>{t}</Text>
      {gira ? <Animated.Text style={{ color: lleno ? p.botonT : p.ink, fontSize: 14, transform: [{ rotate: g.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>↻</Animated.Text> : null}
    </Press>
  );
}

function VistaHoy({ items, onUso, onVer }) {
  const p = P();
  const [clima, setClima] = useState(null);
  const [diario, setDiario] = useState([]);
  const [oc, setOc] = useState('casual');
  const [vistos, setVistos] = useState({});
  const [vez, setVez] = useState(0);
  const [puesto, setPuesto] = useState(false);
  useEffect(() => { leer('clima:ultimo', null).then((c) => setClima(c && Date.now() - c.fecha < 12 * 3600000 ? c : null)); leer(KEY_DIARIO, []).then(setDiario); }, []);
  const o = useMemo(() => {
    try { return queMePongo(items, oc, null, vistos, diario, clima ? { temp: clima.sens ?? clima.temp, lluvia: !!clima.lluvia, nieve: !!clima.nieve } : {}); } catch (e) { return null; }
  }, [items, oc, vez, clima, diario]);
  const hoy = new Date();
  const fecha = `${DIAS[hoy.getDay()]} ${hoy.getDate()} de ${MESES[hoy.getMonth()]}`;
  const tiempo = clima ? ` · ${clima.temp}° ${cieloDe(clima.code).toLowerCase()}` : '';
  const otro = () => {
    if (!o) return;
    const n = { ...vistos }; o.piezas.forEach((x) => { n[x.id] = (n[x.id] || 0) + 1.5; });
    setVistos(n); setVez((v) => v + 1); setPuesto(false);
  };
  return (
    <View>
      <FadeIn style={{ marginTop: 22 }}>
        <Titulo>Outfit de hoy</Titulo>
        <Etiqueta style={{ marginTop: 4 }}>{fecha}{tiempo}</Etiqueta>
      </FadeIn>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {OCAS.map((k) => (
          <Press key={k} onPress={() => { setOc(k); setVistos({}); setPuesto(false); Haptics.selectionAsync().catch(() => {}); }} style={{ borderRadius: 999, borderWidth: 1, borderColor: oc === k ? p.boton : p.linea, backgroundColor: oc === k ? p.boton : p.papel, paddingVertical: 6, paddingHorizontal: 14 }}>
            <Text selectable={false} style={{ fontSize: 12.5, color: oc === k ? p.botonT : p.ink }}>{nombreOcasion(k)}</Text>
          </Press>
        ))}
      </ScrollView>
      {!o || !o.piezas?.length ? (
        <Text style={{ color: p.gris, marginTop: 20 }}>Para armarte un outfit necesito al menos una prenda de arriba, una de abajo y unos zapatos en tu armario.</Text>
      ) : (
        <View key={vez}>
          <FadeIn style={{ marginTop: 14 }}><Collage piezas={o.piezas} onVer={onVer} /></FadeIn>
          <FadeIn delay={260} style={{ marginTop: 20 }}>
            <Text style={{ fontFamily: serif, fontSize: 18, color: p.ink }}>Por qué funciona</Text>
            <Text style={{ color: p.gris, fontSize: 13.5, lineHeight: 20, marginTop: 6 }}>{porQueFunciona(o.piezas, o.temp)}</Text>
            {o.temp?.avisos?.[0] ? <Text style={{ color: p.ink, fontSize: 12.5, lineHeight: 18, marginTop: 8 }}>{o.temp.avisos[0].replace(/^[^\wÁÉÍÓÚÑáéíóúñ¿]+\s*/, '')}</Text> : null}
            {!clima ? <Text style={{ color: p.gris, fontSize: 12, marginTop: 8 }}>Abre "Hoy" en la pestaña Armario una vez para que tenga en cuenta el clima.</Text> : null}
          </FadeIn>
          <FadeIn delay={340} style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <BotonP t="Otro outfit" lleno gira onPress={otro} />
            <BotonP t={puesto ? 'Anotado' : 'Me lo pongo'} onPress={() => { if (puesto) return; setPuesto(true); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); onUso && onUso(o.piezas.map((x) => x.id)); }} />
          </FadeIn>
        </View>
      )}
    </View>
  );
}

function VistaColores({ items, onUso, onVer, onComprar }) {
  const p = P();
  const [semillas, setSemillas] = useState({});
  const [puestos, setPuestos] = useState({});
  const [clima, setClima] = useState(null);
  useEffect(() => { leer('clima:ultimo', null).then(setClima); }, []);
  const frio = !clima || (clima.sens ?? clima.temp) < 22;
  const res = useMemo(() => {
    const usados = {}; const vistos = new Set();
    return GRUPOS.map((g) => {
      const o = outfitDeGrupo(items, g, semillas[g.k] || 0, frio, usados);
      if (!o) return { g, o: null };
      const clave = o.piezas.map((x) => x.id).sort().join(',');
      if (vistos.has(clave)) return { g, o: null, repetido: true };
      vistos.add(clave); o.piezas.forEach((x) => { usados[x.id] = (usados[x.id] || 0) + 1; });
      return { g, o };
    });
  }, [items, semillas, frio]);
  const hay = res.filter((x) => x.o), faltan = res.filter((x) => !x.o && !x.repetido);
  const tw = (W - 40 - 24 - 24) / 4;
  return (
    <View>
      <FadeIn style={{ marginTop: 22 }}>
        <Titulo>Por colores</Titulo>
        <Etiqueta style={{ marginTop: 4 }}>Combinaciones como las haría un estilista</Etiqueta>
      </FadeIn>
      {!hay.length ? <Text style={{ color: p.gris, marginTop: 20 }}>Agrega más ropa con colores distintos (arriba, abajo y zapatos) y aquí te armo combinaciones por familias de color.</Text> : null}
      {hay.map(({ g, o }, i) => (
        <FadeIn key={g.k + (semillas[g.k] || 0)} delay={i * 80} style={{ marginTop: 16, ...card, padding: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ flex: 1, fontFamily: serif, fontSize: 15.5, color: p.ink }}>{g.n}</Text>
            {g.dots.map((d, k) => <View key={k} style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: d, marginLeft: 4, borderWidth: 1, borderColor: p.linea }} />)}
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            {o.piezas.slice(0, 4).map((it) => <Press key={it.id} onPress={() => onVer && onVer(it)}><FotoEstudio it={it} w={tw} h={tw * 1.15} /></Press>)}
          </View>
          <View style={{ flexDirection: 'row', gap: 18, marginTop: 10 }}>
            <Press onPress={() => { Haptics.selectionAsync().catch(() => {}); setSemillas((s) => ({ ...s, [g.k]: (s[g.k] || 0) + 1 })); }}><Text selectable={false} style={{ fontSize: 12.5, color: p.ink, fontWeight: '600' }}>Otra combinación</Text></Press>
            <Press onPress={() => { if (puestos[g.k]) return; setPuestos((x) => ({ ...x, [g.k]: true })); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); onUso && onUso(o.piezas.map((x) => x.id)); }}><Text selectable={false} style={{ fontSize: 12.5, color: p.gris }}>{puestos[g.k] ? 'Anotado' : 'Me lo pongo'}</Text></Press>
          </View>
        </FadeIn>
      ))}
      {faltan.length && hay.length ? (
        <FadeIn delay={hay.length * 80 + 80} style={{ marginTop: 26 }}>
          <Etiqueta>Para tener más combinaciones</Etiqueta>
          {faltan.slice(0, 4).map(({ g }) => (
            <Press key={g.k} onPress={() => onComprar && onComprar({ nombre: g.n, tipo: g.tipoC, hex: g.dots[0] })} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
              {g.dots.map((d, k) => <View key={k} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: d, marginRight: 3, borderWidth: 1, borderColor: p.linea }} />)}
              <Text style={{ flex: 1, marginLeft: 6, fontSize: 12.5, color: p.gris }}><Text style={{ color: p.ink, fontSize: 12.5 }}>{g.n}:</Text> te falta {g.falta}.</Text>
              {onComprar ? <Text selectable={false} style={{ color: C.accent, fontWeight: '700', fontSize: 12.5, marginLeft: 6 }}>Comprar</Text> : null}
            </Press>
          ))}
        </FadeIn>
      ) : null}
    </View>
  );
}
