// 🎯 Lector de color: apuntas la cámara a una prenda y lees el nombre del color (en silencio, solo texto)
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Easing, Image, Modal, PanResponder, Pressable, ScrollView, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as Haptics from 'expo-haptics';
import jpeg from 'jpeg-js';
import inflate from 'tiny-inflate';
import { C, T } from './theme';
import { FadeIn, Press, Button, Chip, Text } from './ui';
import { leer, guardar, tipoDe, nombreTipo, TIPOS } from './armario';
import { tomarFoto, achicar } from './fotos';
import { listasPaleta, dE } from './perfil';
import { luz, hsl, esNeutro } from './estiloReglas';
import { MiniFoto, K_DESEOS } from './Nuevas';

const W = Dimensions.get('window').width;
const K_CAL = 'lector:calibre';

// ---------- Nombres de colores (en español, claros y profesionales) ----------
export const NOMBRES = [
  ['Blanco', '#F7F7F5'], ['Blanco hueso', '#EFEAE0'], ['Crema', '#F1E6CC'], ['Marfil', '#F4EEDD'], ['Beige', '#D9C7A7'], ['Arena', '#CDB891'], ['Caqui', '#BCA77E'], ['Camel', '#B98B54'],
  ['Café claro', '#A37B57'], ['Café', '#6F4A2F'], ['Chocolate', '#4A2E1F'], ['Moka', '#5C4033'], ['Taupe', '#8B7D6F'], ['Gris piedra', '#9E9A91'],
  ['Gris perla', '#D4D4D2'], ['Gris claro', '#BDBDBD'], ['Gris', '#8C8C8C'], ['Gris oscuro', '#555555'], ['Carbón', '#36393D'], ['Negro', '#151515'],
  ['Azul marino', '#1F2A44'], ['Azul medianoche', '#18203A'], ['Azul rey', '#2B4EB3'], ['Azul', '#2F6FC1'], ['Azul acero', '#4E6E8E'], ['Azul cielo', '#8EC1E8'], ['Celeste', '#B9DDF2'],
  ['Azul petróleo', '#1F5C6B'], ['Azul denim', '#4A6890'], ['Azul empolvado', '#9DB3CC'], ['Turquesa', '#2BB3B1'], ['Aguamarina', '#7FD1C3'],
  ['Verde menta', '#AEE0C6'], ['Verde salvia', '#9CAF88'], ['Verde oliva', '#6B6B3A'], ['Verde militar', '#4B5320'], ['Verde bosque', '#2E4A33'], ['Verde botella', '#1F3D2B'],
  ['Verde esmeralda', '#1F8A5B'], ['Verde', '#3E9B4F'], ['Verde lima', '#A8D046'], ['Verde pistacho', '#B5C98B'],
  ['Amarillo claro', '#F6E7A1'], ['Amarillo', '#F2CC2E'], ['Mostaza', '#C9A227'], ['Dorado', '#B8913A'], ['Ocre', '#B57F2A'],
  ['Naranja', '#E8782A'], ['Durazno', '#F2B48C'], ['Salmón', '#EE9A86'], ['Coral', '#E8695A'], ['Terracota', '#B65A3C'], ['Óxido', '#9A4A2A'], ['Ladrillo', '#8F3B2B'],
  ['Rojo', '#C62828'], ['Rojo tomate', '#DA3B2E'], ['Rojo vino', '#6E1F2B'], ['Borgoña', '#5A1A26'], ['Granate', '#7A1F2E'], ['Cereza', '#A3182F'],
  ['Rosa palo', '#E3B8B4'], ['Rosa claro', '#F4C6D0'], ['Rosa', '#E88AA8'], ['Rosa viejo', '#C08A8E'], ['Fucsia', '#D02D85'], ['Magenta', '#B3246F'],
  ['Verde neón', '#9CF02C'], ['Amarillo neón', '#E6FF1E'], ['Naranja neón', '#FF5E1A'], ['Rosa neón', '#FF3FA4'],
  ['Lavanda', '#C3B4DE'], ['Lila', '#B79CCF'], ['Malva', '#A07C96'], ['Morado', '#6B3FA0'], ['Berenjena', '#4A2545'], ['Ciruela', '#6A2C55'], ['Violeta', '#7E57C2'],
];
export function nombreColor(hex) {
  let m = NOMBRES[0], d = Infinity;
  NOMBRES.forEach((n) => { const x = dE(hex, n[1]); if (x < d) { d = x; m = n; } });
  return m[0];
}
const FAM = [
  [/^(Blanco|Marfil)/, 'Blancos'], [/^(Crema|Beige|Arena|Caqui|Camel)/, 'Beiges y camel'], [/^(Café|Chocolate|Moka|Taupe)/, 'Cafés'],
  [/^(Gris|Carbón)/, 'Grises'], [/^Negro/, 'Negros'], [/^(Azul|Celeste)/, 'Azules'], [/^(Turquesa|Aguamarina)/, 'Turquesas'], [/^Verde/, 'Verdes'],
  [/^(Amarillo|Mostaza|Dorado|Ocre)/, 'Amarillos y dorados'], [/^(Naranja|Durazno|Salmón|Coral|Terracota|Óxido|Ladrillo)/, 'Naranjas y tierras'],
  [/^(Rojo|Borgoña|Granate|Cereza)/, 'Rojos'], [/^(Rosa|Fucsia|Magenta)/, 'Rosas'], [/./, 'Morados'],
];
export function describir(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const croma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
  const l = hsl(hex).l;
  const nombre = nombreColor(hex);
  const fam = FAM.find(([re]) => re.test(nombre))[1];
  const tono = l >= 0.85 ? 'muy claro' : l >= 0.65 ? 'claro' : l >= 0.38 ? 'medio' : l >= 0.18 ? 'oscuro' : 'muy oscuro';
  const sat = croma < 0.07 ? 'neutro' : croma < 0.2 ? 'apagado' : croma < 0.45 ? 'suave' : 'vivo';
  return { fam, tono, sat };
}
// ¿Cómo le queda a la persona? (según su paleta)
export function veredicto(hex) {
  const e = listasPaleta();
  const mn = (l) => (l && l.length ? Math.min(...l.map(([, h]) => dE(hex, h))) : 99);
  const dB = mn(e.mejores), dN = mn(e.neutros), dA = mn(e.evitar);
  let t;
  if (dB <= 14) t = 'paleta';
  else if (dN <= 12) t = 'neutro';
  else if (dA < Math.min(dB, dN) || Math.min(dB, dN) > 30) t = 'evitar';
  else t = 'neutro';
  const cerca = [...(e.mejores || [])].map(([n, h]) => ({ n, h, d: dE(hex, h) })).sort((a, b) => a.d - b.d)[0];
  return { t, cerca };
}
const VER = {
  paleta: ['De tu paleta', 'Te favorece cerca de la cara.'],
  neutro: ['Sirve', 'Neutro: va bien, aunque no es de tus mejores colores.'],
  evitar: ['Mejor lejos de la cara', 'Úsalo en pantalón, zapatos o accesorios.'],
};

// ---------- Leer el color del centro de la foto ----------
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const T64 = (() => { const t = new Uint8Array(128); for (let i = 0; i < 64; i++) t[B64.charCodeAt(i)] = i; return t; })();
export function deBase64(s) {
  s = s.replace(/[^A-Za-z0-9+/]/g, '');
  const n = Math.floor((s.length * 3) / 4), out = new Uint8Array(n);
  let o = 0;
  for (let i = 0; i < s.length; i += 4) {
    const a = T64[s.charCodeAt(i)], b = T64[s.charCodeAt(i + 1)], c = T64[s.charCodeAt(i + 2)] || 0, d = T64[s.charCodeAt(i + 3)] || 0;
    const v = (a << 18) | (b << 12) | (c << 6) | d;
    if (o < n) out[o++] = (v >> 16) & 255;
    if (o < n && i + 2 < s.length) out[o++] = (v >> 8) & 255;
    if (o < n && i + 3 < s.length) out[o++] = v & 255;
  }
  return out;
}
const mediana = (l) => { const a = [...l].sort((x, y) => x - y); return a[a.length >> 1]; };
const hex2 = (r, g, b) => '#' + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('').toUpperCase();
export function analizarPixeles(data) {
  const R = [], G = [], Bl = [];
  for (let i = 0; i < data.length; i += 4) { R.push(data[i]); G.push(data[i + 1]); Bl.push(data[i + 2]); }
  const r = mediana(R), g = mediana(G), b = mediana(Bl);
  const lum = (x, y, z) => 0.299 * x + 0.587 * y + 0.114 * z;
  const L = R.map((_, i) => lum(R[i], G[i], Bl[i]));
  const m = L.reduce((s, x) => s + x, 0) / L.length;
  const sd = Math.sqrt(L.reduce((s, x) => s + (x - m) ** 2, 0) / L.length);
  return { r, g, b, sd, lum: lum(r, g, b) };
}
// Lector de PNG pequeño (plan B si el JPEG falla): 8 bits, RGB o RGBA
export function leerPNG(b) {
  const u32 = (o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
  let o = 8, w = 0, h = 0, tipo = 6, prof = 8;
  const idat = [];
  while (o < b.length) {
    const len = u32(o), t = String.fromCharCode(b[o + 4], b[o + 5], b[o + 6], b[o + 7]);
    if (t === 'IHDR') { w = u32(o + 8); h = u32(o + 12); prof = b[o + 16]; tipo = b[o + 17]; }
    else if (t === 'IDAT') idat.push(b.subarray(o + 8, o + 8 + len));
    else if (t === 'IEND') break;
    o += 12 + len;
  }
  if (prof !== 8 || (tipo !== 2 && tipo !== 6)) throw new Error('png tipo ' + tipo + '/' + prof);
  const tot = idat.reduce((x, y) => x + y.length, 0), z = new Uint8Array(tot);
  let k = 0; idat.forEach((x) => { z.set(x, k); k += x.length; });
  const bpp = tipo === 6 ? 4 : 3, fila = w * bpp;
  const raw = new Uint8Array(h * (fila + 1));
  inflate(z.subarray(2), raw);
  const px = new Uint8Array(w * h * bpp);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (fila + 1)], src = y * (fila + 1) + 1, dst = y * fila;
    for (let x = 0; x < fila; x++) {
      const a = x >= bpp ? px[dst + x - bpp] : 0, up = y ? px[dst - fila + x] : 0, c = x >= bpp && y ? px[dst - fila + x - bpp] : 0;
      let v = raw[src + x];
      if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1;
      else if (f === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
      px[dst + x] = v & 255;
    }
  }
  if (bpp === 4) { px.w = w; px.h = h; return px; }
  const r = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) { r[i * 4] = px[i * 3]; r[i * 4 + 1] = px[i * 3 + 1]; r[i * 4 + 2] = px[i * 3 + 2]; r[i * 4 + 3] = 255; }
  r.w = w; r.h = h;
  return r;
}

// Paso a paso, para saber exactamente dónde falla si algo sale mal.
// fx, fy = punto a leer (0 a 1). Hago la foto cuadrada (240×240): el punto sigue en su lugar sin importar cómo esté girada.
export async function leerPunto(uri, fx = 0.5, fy = 0.5, conLupa = true) {
  let paso = 'recortar';
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  try {
    const ctx = ImageManipulator.manipulate(uri);
    ctx.resize({ width: 240, height: 240 });
    ctx.crop({ originX: cl(Math.round(fx * 240 - 12), 0, 216), originY: cl(Math.round(fy * 240 - 12), 0, 216), width: 24, height: 24 });
    ctx.resize({ width: 12, height: 12 });
    paso = 'procesar';
    const ref = await ctx.renderAsync();
    paso = 'guardar';
    const img = await ref.saveAsync({ format: SaveFormat.JPEG, compress: 1, base64: true });
    if (!img || !img.base64) throw new Error('sin datos');
    paso = 'leer';
    let datos;
    try {
      const dec = (jpeg && jpeg.decode) || (jpeg && jpeg.default && jpeg.default.decode);
      datos = dec(deBase64(img.base64), { useTArray: true, formatAsRGBA: true, tolerantDecoding: true, maxMemoryUsageInMB: 16 }).data;
    } catch (e1) {
      // Plan B: la misma imagen en PNG
      paso = 'leer png';
      const png = await ref.saveAsync({ format: SaveFormat.PNG, base64: true });
      datos = leerPNG(deBase64(png.base64));
    }
    paso = 'calcular';
    const p = analizarPixeles(datos);
    // 🔍 Lupa: el pedacito exacto que se leyó, en grande
    if (conLupa) {
      try {
        const l = ImageManipulator.manipulate(uri);
        l.resize({ width: 600, height: 600 });
        l.crop({ originX: cl(Math.round(fx * 600 - 60), 0, 480), originY: cl(Math.round(fy * 600 - 60), 0, 480), width: 120, height: 120 });
        l.resize({ width: 240, height: 240 });
        const lr = await (await l.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.85 });
        p.lupa = lr.uri;
      } catch (e) {}
    }
    return p;
  } catch (e) {
    const er = new Error(paso + ': ' + (e && e.message ? e.message : String(e)));
    er.paso = paso;
    throw er;
  }
}

// ---------- ¿Combinan estos dos colores? ----------
const difH = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
export function combinan(a, b) {
  const x = hsl(a), y = hsl(b), na = esNeutro(a), nb = esNeutro(b);
  const dl = Math.abs(luz(a) - luz(b));
  const igual = dE(a, b) < 8;
  const vivo = (z) => z.s > 0.55 && z.l > 0.25 && z.l < 0.75;
  if (igual) return { n: 'medio', p: 1, t: 'Son casi el mismo color', por: 'Juntos se ve como si intentaras igualarlos. Si es a propósito (todo de un color), funciona; si no, busca más diferencia de claro y oscuro.' };
  if (na && nb) return dl < 10
    ? { n: 'medio', p: 1, t: 'Pueden funcionar', por: 'Los dos son neutros, pero muy parecidos de claro y oscuro. Se ven mejor con más contraste (uno claro y otro oscuro).' }
    : { n: 'bien', p: 3, t: 'Combinan muy bien', por: 'Dos neutros con buen contraste: combinación clásica y segura.' };
  if (na || nb) return { n: 'bien', p: dl >= 15 ? 3 : 2, t: 'Combinan muy bien', por: `El ${na ? 'primero' : 'segundo'} es un neutro: deja que el otro color sea el protagonista.` + (dl < 15 ? ' Con un poco más de contraste se verían todavía mejor.' : '') };
  const d = difH(x.h, y.h);
  if (d < 25) return dl >= 18
    ? { n: 'bien', p: 3, t: 'Combinan muy bien', por: 'Tono sobre tono: el mismo color en claro y oscuro. Se ve elegante y pensado.' }
    : { n: 'medio', p: 1, t: 'Pueden funcionar', por: 'Son del mismo color y muy parecidos: parece un intento de igualar. Mejor que uno sea más claro u oscuro.' };
  if (d < 60) return { n: 'bien', p: 2, t: 'Combinan bien', por: 'Son colores vecinos (análogos): se ven armoniosos y tranquilos.' };
  if (d >= 150) return vivo(x) && vivo(y)
    ? { n: 'mal', p: 0, t: 'Mejor no', por: 'Son colores opuestos y los dos muy fuertes: chocan. Funciona si uno es más apagado o más oscuro.' }
    : { n: 'bien', p: 2, t: 'Combinan bien', por: 'Colores opuestos con uno suave: contraste bonito que llama la atención sin exagerar.' };
  if (vivo(x) && vivo(y)) return { n: 'mal', p: 0, t: 'Mejor no', por: 'Dos colores fuertes que compiten entre sí. Usa uno de los dos con un neutro.' };
  return { n: 'medio', p: 1, t: 'Pueden funcionar', por: 'No es una combinación clásica. Funciona mejor con un neutro en medio (blanco, gris, beige o marino).' };
}
const COLV = { bien: C.good, medio: C.accent, mal: C.bad };

// ---------- Retícula animada en el centro ----------
function Reticula({ leyendo }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.timing(a, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true })]));
    l.start(); return () => l.stop();
  }, []);
  const s = a.interpolate({ inputRange: [0, 1], outputRange: [1, leyendo ? 1.18 : 1.08] });
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ width: 74, height: 74, borderRadius: 37, borderWidth: 2.5, borderColor: '#FFFFFF', transform: [{ scale: s }], shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 4, elevation: 2 }} />
      <View style={{ position: 'absolute', width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF' }} />
      {[[-1, 0], [1, 0], [0, -1], [0, 1]].map(([x, y]) => <View key={x + ':' + y} style={{ position: 'absolute', width: x ? 14 : 2, height: y ? 14 : 2, backgroundColor: '#FFFFFF', transform: [{ translateX: x * 52 }, { translateY: y * 52 }] }} />)}
    </View>
  );
}

// Botón grande para escanear (con animación al tocar)
function BotonEscanear({ leyendo, titulo, onPress }) {
  const a = useRef(new Animated.Value(1)).current;
  const toque = () => { if (leyendo) return; Animated.sequence([Animated.timing(a, { toValue: 0.9, duration: 90, useNativeDriver: true }), Animated.spring(a, { toValue: 1, friction: 4, useNativeDriver: true })]).start(); onPress(); };
  return (
    <Pressable onPress={toque} style={{ marginTop: 14 }}>
      <Animated.View style={{ width: 84, height: 84, borderRadius: 42, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', transform: [{ scale: a }] }}>
        <View style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
          {leyendo ? <ActivityIndicator color="#111" /> : <Text selectable={false} style={{ color: '#111', fontWeight: '800', fontSize: 12 }}>{titulo}</Text>}
        </View>
      </Animated.View>
    </Pressable>
  );
}

const H = Dimensions.get('window').height;
const ZOOMS = [[0, '1×'], [0.12, '2×'], [0.33, '4×']];
// Botoncito redondo de la cámara (linterna, zoom…)
function Pildora({ on, label, onPress, style }) {
  return (
    <Press onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress(); }} style={[{ backgroundColor: on ? 'rgba(255,255,255,0.94)' : 'rgba(0,0,0,0.55)', borderRadius: 999, paddingVertical: 8, paddingHorizontal: 12 }, style]}>
      <Text selectable={false} style={{ color: on ? '#111' : '#fff', fontWeight: '700', fontSize: 13 }}>{label}</Text>
    </Press>
  );
}
// Marca animada donde tocaste la foto
function Marca({ x, y }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { a.setValue(0); Animated.spring(a, { toValue: 1, friction: 5, useNativeDriver: true }).start(); }, [x, y]);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 30, borderWidth: 3, borderColor: '#fff', transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1.8, 1] }) }], opacity: a, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.6, shadowRadius: 4, elevation: 3 }}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' }} />
    </Animated.View>
  );
}
// Dos círculos que se juntan: A y B
function Pareja({ a, b, n }) {
  const m = useRef(new Animated.Value(0)).current;
  useEffect(() => { m.setValue(0); Animated.spring(m, { toValue: 1, friction: 6, useNativeDriver: true }).start(); }, [a, b]);
  return (
    <View style={{ height: 92, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}>
      <Animated.View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: a, borderWidth: 3, borderColor: C.card, transform: [{ translateX: m.interpolate({ inputRange: [0, 1], outputRange: [-40, 12] }) }] }} />
      <Animated.View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: b, borderWidth: 3, borderColor: C.card, transform: [{ translateX: m.interpolate({ inputRange: [0, 1], outputRange: [40, -12] }) }] }} />
      <Animated.View style={{ position: 'absolute', bottom: 0, width: 26, height: 26, borderRadius: 13, backgroundColor: COLV[n], alignItems: 'center', justifyContent: 'center', opacity: m, transform: [{ scale: m }] }}>
        <Text selectable={false} style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>{n === 'bien' ? '✓' : n === 'mal' ? '×' : '~'}</Text>
      </Animated.View>
    </View>
  );
}
const TIPOS_DESEO = [['Arriba', 'camiseta', 'Camiseta'], ['Arriba', 'oxford', 'Camisa'], ['Arriba', 'polo', 'Polo'], ['Arriba', 'sueter', 'Suéter'], ['Arriba', 'hoodie', 'Hoodie'], ['Encima', 'bomber', 'Chaqueta'], ['Encima', 'blazer', 'Blazer'], ['Abajo', 'chino', 'Pantalón'], ['Abajo', 'jeans', 'Jeans'], ['Zapatos', 'tenis', 'Tenis'], ['Accesorio', 'gorra', 'Gorra']];

export function LectorColor({ visible, onClose, items = [] }) {
  const [perm, pedir] = useCameraPermissions();
  const cam = useRef(null);
  const [listo, setListo] = useState(false);
  const [res, setRes] = useState(null);
  const [leyendo, setLeyendo] = useState(false);
  const [aviso, setAviso] = useState('');
  const [cal, setCal] = useState(null);
  const [modoCal, setModoCal] = useState(false);
  const [luzOn, setLuzOn] = useState(false);
  const [hist, setHist] = useState([]);
  const [zoom, setZoom] = useState(0);
  const [modo, setModo] = useState('camara');
  const [foto, setFoto] = useState(null);
  const [punto, setPunto] = useState(null);
  const [caja, setCaja] = useState({ w: 1, h: 1 });
  const [tab, setTab] = useState('color');
  const [pareja, setPareja] = useState(null);
  const [verArm, setVerArm] = useState(false);
  const [deseo, setDeseo] = useState(0); // 0 nada, 1 eligiendo, 2 guardado
  const [mini, setMini] = useState(false);
  const ocupado = useRef(false);
  const fallos = useRef(0);
  const zoomR = useRef(0);
  const panel = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (visible) {
      setRes(null); setAviso(''); setModoCal(false); setListo(false); setLuzOn(false); setZoom(0); zoomR.current = 0; setModo('camara'); setFoto(null); setPunto(null); setTab('color'); setPareja(null); setMini(false);
      leer(K_CAL, null).then(setCal);
      if (perm && !perm.granted && perm.canAskAgain) pedir();
    }
  }, [visible]);
  useEffect(() => { Animated.spring(panel, { toValue: res ? 1 : 0, friction: 7, useNativeDriver: true }).start(); }, [!!res]);
  const ponerZoom = (z) => { zoomR.current = z; setZoom(z); };

  // 🤏 Pellizcar para hacer zoom
  const pinch = useRef({ d0: 0, z0: 0 });
  const dist = (t) => Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY);
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: (e) => e.nativeEvent.touches.length === 2,
    onMoveShouldSetPanResponder: (e) => e.nativeEvent.touches.length === 2,
    onPanResponderGrant: (e) => { const t = e.nativeEvent.touches; if (t.length === 2) pinch.current = { d0: dist(t), z0: zoomR.current }; },
    onPanResponderMove: (e) => {
      const t = e.nativeEvent.touches;
      if (t.length !== 2) return;
      if (!pinch.current.d0) pinch.current = { d0: dist(t), z0: zoomR.current };
      ponerZoom(Math.max(0, Math.min(0.7, pinch.current.z0 + (dist(t) - pinch.current.d0) / 550)));
    },
    onPanResponderRelease: () => { pinch.current = { d0: 0, z0: 0 }; },
  }), []);

  // Convierte la lectura en el resultado que se muestra
  const mostrar = (p, conCal) => {
    if (conCal && cal) p = { ...p, r: p.r * cal.r, g: p.g * cal.g, b: p.b * cal.b };
    const hex = hex2(p.r, p.g, p.b);
    const nombre = nombreColor(hex);
    setAviso(p.lum < 22 ? (modo === 'camara' ? (luzOn ? 'Todavía hay poca luz: acércate un poco más a la tela.' : 'Hay poca luz: enciende la linterna y escanea otra vez.') : 'Esa parte de la foto está muy oscura: el color puede no ser exacto.') : p.sd > 38 ? (modo === 'camara' ? 'Esa parte tiene varios colores o mucha textura. Acércate más o usa el zoom.' : 'Esa parte tiene varios colores. Toca justo encima de la tela.') : '');
    const v = veredicto(hex);
    const parecida = items.filter((x) => x.hex).map((x) => ({ x, d: dE(x.hex, hex) })).filter((o) => o.d < 10).sort((a, b) => a.d - b.d)[0];
    const nuevo = { hex, nombre, ...describir(hex), v, parecida: parecida ? parecida.x : null, lupa: p.lupa, id: Date.now() };
    if (res && !pareja) setPareja({ hex: res.hex, nombre: res.nombre });
    setRes(nuevo); setDeseo(0); setVerArm(false); setMini(false);
    setHist((h) => [{ hex, nombre, t: v.t }, ...h.filter((x) => x.hex !== hex)].slice(0, 10));
    Haptics.selectionAsync().catch(() => {});
  };
  const fallo = (e) => {
    fallos.current += 1;
    setAviso('No pude leer el color. Intenta otra vez.' + (fallos.current >= 2 ? '\nDetalle: ' + String(e && e.message ? e.message : e).slice(0, 120) : ''));
  };

  const leerAhora = async () => {
    if (ocupado.current || !cam.current || !listo) return;
    ocupado.current = true; setLeyendo(true);
    try {
      let f;
      try { f = await cam.current.takePictureAsync({ quality: 0.4, shutterSound: false }); } catch (e) { throw new Error('cámara: ' + (e && e.message ? e.message : e)); }
      if (!f || !f.uri) throw new Error('cámara: sin foto');
      const p = await leerPunto(f.uri, 0.5, 0.5, !modoCal);
      fallos.current = 0;
      if (modoCal) {
        const m = (p.r + p.g + p.b) / 3;
        if (m < 90) setAviso('Para calibrar, apunta a algo blanco (una hoja de papel) con buena luz.');
        else {
          const c = { r: m / p.r, g: m / p.g, b: m / p.b };
          await guardar(K_CAL, c); setCal(c); setModoCal(false); setAviso('Calibrado con la luz de este lugar. Ahora los colores salen más exactos.');
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        }
      } else mostrar(p, true);
    } catch (e) { fallo(e); }
    ocupado.current = false; setLeyendo(false);
  };

  // 🖼️ Escanear desde una foto de la galería
  const elegirFoto = async () => {
    const u = await tomarFoto('galeria');
    if (!u) return;
    try {
      const a = await achicar(u, 1200);
      setFoto({ uri: a.uri, w: a.width, h: a.height }); setPunto(null); setRes(null); setModo('foto'); setLuzOn(false); setModoCal(false);
      setAviso('');
    } catch (e) { setAviso('No pude abrir esa foto.'); }
  };
  const tocarFoto = async (e) => {
    if (!foto || ocupado.current) return;
    const { locationX: x, locationY: y } = e.nativeEvent;
    const k = Math.min(caja.w / foto.w, caja.h / foto.h), dw = foto.w * k, dh = foto.h * k;
    const ox = (caja.w - dw) / 2, oy = (caja.h - dh) / 2;
    const fx = (x - ox) / dw, fy = (y - oy) / dh;
    if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return;
    setPunto({ x, y });
    ocupado.current = true; setLeyendo(true);
    try { mostrar(await leerPunto(foto.uri, fx, fy), false); fallos.current = 0; } catch (er) { fallo(er); }
    ocupado.current = false; setLeyendo(false);
  };

  // 🎨 Combina con: colores de tu paleta y prendas de tu armario
  const combina = useMemo(() => {
    if (!res) return null;
    const pal = listasPaleta();
    const eval_ = (l) => l.map(([n, h]) => ({ n, h, c: combinan(res.hex, h) })).filter((o) => o.c.n === 'bien' && dE(o.h, res.hex) >= 8).sort((a, b) => b.c.p - a.c.p);
    const neu = eval_(pal.neutros).slice(0, 4), col = eval_(pal.mejores).slice(0, 4);
    const ropa = items.filter((x) => x.hex && (!x.estado || x.estado === 'disponible') && dE(x.hex, res.hex) >= 10)
      .map((x) => ({ x, c: combinan(res.hex, x.hex) })).filter((o) => o.c.n === 'bien').sort((a, b) => b.c.p - a.c.p);
    const porCat = {}; const prendas = [];
    ropa.forEach((o) => { porCat[o.x.cat] = (porCat[o.x.cat] || 0) + 1; if (porCat[o.x.cat] <= 3 && prendas.length < 9) prendas.push(o.x); });
    return { colores: [...neu, ...col], prendas, total: ropa.length };
  }, [res, items]);
  const comp = res && pareja ? combinan(res.hex, pareja.hex) : null;
  const tiposOk = useMemo(() => { const t = new Set(Object.values(TIPOS).flat().map(([k]) => k)); return TIPOS_DESEO.filter(([, k]) => t.has(k)); }, [visible]);
  const aDeseos = async ([cat, tipo, n]) => {
    const l = await leer(K_DESEOS, []);
    await guardar(K_DESEOS, [{ id: 'd' + Date.now().toString(36), cat, tipo, nombre: `${n} ${res.nombre.toLowerCase()}`, hex: res.hex, color: res.nombre, other: res.v.t === 'evitar', colores: [], precio: '', fecha: Date.now() }, ...l]);
    setDeseo(2); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  const vc = res ? (res.v.t === 'paleta' ? C.good : res.v.t === 'evitar' ? C.bad : C.accent) : C.accent;
  const enCam = modo === 'camara';

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        {enCam ? (perm && perm.granted ? (
          <View style={{ flex: 1 }} {...pan.panHandlers}>
            <CameraView ref={cam} style={{ flex: 1 }} facing="back" zoom={zoom} enableTorch={luzOn} animateShutter={false} onCameraReady={() => setListo(true)} />
            <Reticula leyendo={leyendo} />
          </View>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }}>
            <Text style={{ color: '#fff', fontSize: 16, textAlign: 'center' }}>Necesito permiso para usar la cámara y leer los colores.</Text>
            <Button title="Dar permiso" onPress={pedir} style={{ marginTop: 16 }} />
            <Button title="Usar una foto de la galería" kind="light" onPress={elegirFoto} style={{ marginTop: 10 }} />
          </View>
        )) : (
          <Pressable style={{ flex: 1 }} onLayout={(e) => setCaja({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} onPress={tocarFoto}>
            {foto ? <Image source={{ uri: foto.uri }} style={{ width: '100%', height: '100%' }} resizeMode="contain" /> : null}
            {punto ? <Marca x={punto.x} y={punto.y} /> : null}
          </Pressable>
        )}
        {/* Barra de arriba */}
        <View style={{ position: 'absolute', top: 44, left: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Pildora label="← Salir" onPress={onClose} />
          <View style={{ flex: 1 }} />
          {enCam ? <Pildora on={luzOn} label="Linterna" onPress={() => setLuzOn(!luzOn)} /> : null}
          {enCam ? <Pildora on={modoCal} label={cal ? 'Calibrado' : 'Calibrar'} onPress={() => { setModoCal(!modoCal); setRes(null); setAviso(modoCal ? '' : 'Apunta a algo blanco (una hoja de papel) y presiona Calibrar.'); }} /> : null}
          <Pildora label={enCam ? 'Foto' : 'Cámara'} onPress={() => { if (enCam) elegirFoto(); else { setModo('camara'); setRes(null); setPunto(null); setListo(false); setAviso(''); } }} />
        </View>
        {aviso ? <FadeIn key={aviso} style={{ position: 'absolute', top: 96, left: 16, right: 16, backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 12, padding: 10 }}><Text style={{ color: '#fff', fontSize: 13, textAlign: 'center' }}>{aviso}</Text></FadeIn> : null}
        {/* Zoom */}
        {enCam && perm && perm.granted && !(res && !mini) ? (
          <View style={{ position: 'absolute', right: 14, top: H * 0.36, gap: 8 }}>
            {ZOOMS.map(([z, n]) => {
              const on = Math.abs(zoom - z) < 0.05;
              return <Press key={n} onPress={() => { Haptics.selectionAsync().catch(() => {}); ponerZoom(z); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: on ? 'rgba(255,255,255,0.94)' : 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ color: on ? '#111' : '#fff', fontWeight: '800', fontSize: 13 }}>{n}</Text></Press>;
            })}
          </View>
        ) : null}
        {/* Antes del primer resultado */}
        {!res ? (
          <View style={{ position: 'absolute', bottom: 36, left: 20, right: 20, alignItems: 'center' }}>
            {enCam ? (perm && perm.granted ? (!listo ? <ActivityIndicator color="#fff" /> : (
              <>
                <Text style={{ color: '#fff', fontSize: 14, textAlign: 'center', backgroundColor: 'rgba(0,0,0,0.55)', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, overflow: 'hidden' }}>{modoCal ? 'Pon algo blanco (una hoja) dentro del círculo' : 'Pon la tela dentro del círculo. Pellizca para acercar.'}</Text>
                <BotonEscanear leyendo={leyendo} titulo={modoCal ? 'Calibrar' : 'Escanear'} onPress={leerAhora} />
              </>
            )) : null) : (
              <>
                {leyendo ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontSize: 14, textAlign: 'center', backgroundColor: 'rgba(0,0,0,0.55)', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, overflow: 'hidden' }}>Toca la prenda en la foto</Text>}
                <Pildora label="Elegir otra foto" onPress={elegirFoto} style={{ marginTop: 10 }} />
              </>
            )}
          </View>
        ) : null}
        {/* Panel del resultado */}
        {res ? (
          <Animated.View style={{ position: 'absolute', left: 10, right: 10, bottom: 18, backgroundColor: C.card, borderRadius: 22, paddingHorizontal: 16, paddingBottom: 14, transform: [{ translateY: panel.interpolate({ inputRange: [0, 1], outputRange: [300, 0] }) }], opacity: panel, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 }}>
            <Press onPress={() => setMini(!mini)} style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 6 }}>
              <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: C.line }} />
            </Press>
            {/* Encabezado: muestra + lupa + nombre */}
            <Press onPress={() => mini && setMini(false)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: mini ? 40 : 58, height: mini ? 40 : 58, borderRadius: 14, backgroundColor: res.hex, borderWidth: 1, borderColor: C.line }} />
              {res.lupa && !mini ? (
                <View style={{ alignItems: 'center' }}>
                  <Image source={{ uri: res.lupa }} style={{ width: 58, height: 58, borderRadius: 29, borderWidth: 2, borderColor: C.line, backgroundColor: C.chip }} />
                  <Text style={{ fontSize: 9, color: C.muted, marginTop: 1 }}>Lo que leí</Text>
                </View>
              ) : null}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: mini ? 18 : 22, fontWeight: '800', color: C.ink }} numberOfLines={1}>{res.nombre}</Text>
                <Text style={T.small} numberOfLines={1}>{mini ? VER[res.v.t][0] : `${res.fam} · ${res.tono} · ${res.sat}`}</Text>
                {!mini ? <Text style={[T.small, { color: C.muted }]}>{res.hex}</Text> : null}
              </View>
            </Press>
            {!mini ? (
              <>
                <View style={{ flexDirection: 'row', marginTop: 10 }}>
                  {[['color', 'Color'], ['combina', 'Combina con'], ['comparar', '¿Combinan?']].map(([k, n]) => <Chip key={k} label={n} active={tab === k} onPress={() => { Haptics.selectionAsync().catch(() => {}); setTab(k); setVerArm(false); }} />)}
                </View>
                <ScrollView style={{ maxHeight: H * 0.3 }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
                  {tab === 'color' ? (
                    <FadeIn key={'c' + res.id}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, padding: 10, borderRadius: 12, borderWidth: 1.5, borderColor: vc }}>
                        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: vc }} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: vc, fontWeight: '800' }}>{VER[res.v.t][0]}</Text>
                          <Text style={T.small}>{VER[res.v.t][1]}</Text>
                        </View>
                      </View>
                      {res.v.t !== 'paleta' && res.v.cerca ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
                          <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: res.v.cerca.h, borderWidth: 1, borderColor: C.line }} />
                          <Text style={[T.small, { flex: 1 }]}>Tu versión ideal de este color: <Text style={{ fontWeight: '700', color: C.ink }}>{res.v.cerca.n}</Text></Text>
                        </View>
                      ) : null}
                      {res.parecida ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
                          <MiniFoto it={res.parecida} w={34} h={40} />
                          <Text style={[T.small, { flex: 1 }]}>Ya tienes algo de este color: <Text style={{ fontWeight: '700', color: C.ink }}>{res.parecida.nombre || nombreTipo(tipoDe(res.parecida))}</Text></Text>
                        </View>
                      ) : null}
                      {deseo === 0 ? <Button title="Guardar en lista de deseos" kind="light" onPress={() => setDeseo(1)} style={{ marginTop: 10 }} /> : null}
                      {deseo === 1 ? (
                        <FadeIn style={{ marginTop: 10 }}>
                          <Text style={T.label}>¿Qué prenda es?</Text>
                          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 }}>{tiposOk.map((t) => <Chip key={t[1]} label={t[2]} onPress={() => aDeseos(t)} />)}</View>
                        </FadeIn>
                      ) : null}
                      {deseo === 2 ? <FadeIn><Text style={[T.body, { marginTop: 10, color: C.good, fontWeight: '700' }]}>Guardado en tu lista de deseos (en Compras).</Text></FadeIn> : null}
                    </FadeIn>
                  ) : null}
                  {tab === 'combina' && combina ? (
                    <FadeIn key={'k' + res.id}>
                      <Text style={[T.label, { marginTop: 8 }]}>Colores que van con {res.nombre.toLowerCase()}</Text>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                        {combina.colores.map((o, i) => (
                          <FadeIn key={o.h + i} delay={i * 45} style={{ width: 62, alignItems: 'center' }}>
                            <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: o.h, borderWidth: 1, borderColor: C.line }} />
                            <Text numberOfLines={2} style={{ fontSize: 10, color: C.ink, textAlign: 'center', marginTop: 2 }}>{o.n}</Text>
                          </FadeIn>
                        ))}
                      </View>
                      <Text style={[T.label, { marginTop: 12 }]}>{combina.prendas.length ? `Tu ropa que combina (${combina.total})` : 'Tu ropa que combina'}</Text>
                      {combina.prendas.length ? (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
                          {combina.prendas.map((x, i) => (
                            <FadeIn key={x.id} delay={i * 50} style={{ width: 70, marginRight: 8 }}>
                              <MiniFoto it={x} w={70} h={80} />
                              <Text numberOfLines={1} style={{ fontSize: 10, color: C.ink, marginTop: 2 }}>{x.nombre || nombreTipo(tipoDe(x))}</Text>
                            </FadeIn>
                          ))}
                        </ScrollView>
                      ) : <Text style={T.small}>No encontré prendas en tu armario que combinen bien con este color. Puede ser buena compra si completa algo que te falta.</Text>}
                    </FadeIn>
                  ) : null}
                  {tab === 'comparar' ? (
                    <FadeIn key={'p' + res.id}>
                      {pareja && comp ? (
                        <>
                          <Pareja a={res.hex} b={pareja.hex} n={comp.n} />
                          <Text style={{ textAlign: 'center', fontSize: 12, color: C.muted }}>{res.nombre}  +  {pareja.nombre}</Text>
                          <View style={{ marginTop: 8, padding: 10, borderRadius: 12, borderWidth: 1.5, borderColor: COLV[comp.n] }}>
                            <Text style={{ color: COLV[comp.n], fontWeight: '800', fontSize: 16 }}>{comp.t}</Text>
                            <Text style={[T.small, { marginTop: 2 }]}>{comp.por}</Text>
                          </View>
                        </>
                      ) : <Text style={[T.small, { marginTop: 8 }]}>Elige con qué comparar este color: otro color que escaneaste o una prenda de tu armario.</Text>}
                      {hist.length > 1 ? <Text style={[T.label, { marginTop: 10 }]}>Colores que escaneaste</Text> : null}
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
                        {hist.filter((x) => x.hex !== res.hex).map((x) => {
                          const on = pareja && pareja.hex === x.hex;
                          return (
                            <Press key={x.hex} onPress={() => { Haptics.selectionAsync().catch(() => {}); setPareja({ hex: x.hex, nombre: x.nombre }); }} style={{ alignItems: 'center', width: 62, marginRight: 4 }}>
                              <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: x.hex, borderWidth: on ? 3 : 1, borderColor: on ? C.ink : C.line }} />
                              <Text numberOfLines={2} style={{ fontSize: 10, color: C.ink, textAlign: 'center', marginTop: 2, fontWeight: on ? '800' : '400' }}>{x.nombre}</Text>
                            </Press>
                          );
                        })}
                      </ScrollView>
                      <Button title={verArm ? 'Ocultar mi armario' : 'Comparar con algo de mi armario'} kind="light" onPress={() => setVerArm(!verArm)} style={{ marginTop: 8 }} />
                      {verArm ? (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                          {items.filter((x) => x.hex).slice(0, 80).map((x) => (
                            <Press key={x.id} onPress={() => { Haptics.selectionAsync().catch(() => {}); setPareja({ hex: x.hex, nombre: x.nombre || nombreTipo(tipoDe(x)) }); setVerArm(false); }} style={{ width: 62, marginRight: 6 }}>
                              <MiniFoto it={x} w={62} h={70} />
                              <Text numberOfLines={1} style={{ fontSize: 10, color: C.ink, marginTop: 2 }}>{x.nombre || nombreTipo(tipoDe(x))}</Text>
                            </Press>
                          ))}
                        </ScrollView>
                      ) : null}
                    </FadeIn>
                  ) : null}
                </ScrollView>
                {enCam ? <Button title={leyendo ? 'Escaneando…' : 'Escanear otro color'} onPress={leerAhora} disabled={leyendo} style={{ marginTop: 10 }} />
                  : <Text style={[T.small, { marginTop: 10, textAlign: 'center' }]}>Toca otra parte de la foto para leer otro color.</Text>}
              </>
            ) : null}
          </Animated.View>
        ) : null}
      </View>
    </Modal>
  );
}
