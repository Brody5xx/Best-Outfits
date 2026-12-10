// 🎯 Lector de color: apuntas la cámara a una prenda y lees el nombre del color (en silencio, solo texto)
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Easing, Modal, Pressable, ScrollView, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as Haptics from 'expo-haptics';
import jpeg from 'jpeg-js';
import inflate from 'tiny-inflate';
import { C, T } from './theme';
import { FadeIn, Press, Button, Text } from './ui';
import { leer, guardar, tipoDe, nombreTipo } from './armario';
import { listasPaleta, dE } from './perfil';
import { luz, hsl } from './estiloReglas';
import { MiniFoto } from './Nuevas';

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
  if (bpp === 4) return px;
  const r = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) { r[i * 4] = px[i * 3]; r[i * 4 + 1] = px[i * 3 + 1]; r[i * 4 + 2] = px[i * 3 + 2]; r[i * 4 + 3] = 255; }
  return r;
}

// Paso a paso, para saber exactamente dónde falla si algo sale mal
async function leerCentro(uri) {
  let paso = 'recortar';
  try {
    // Lo hago cuadrado (240×240): el centro sigue siendo el centro, sin importar cómo esté girada la foto
    const ctx = ImageManipulator.manipulate(uri);
    ctx.resize({ width: 240, height: 240 });
    ctx.crop({ originX: 108, originY: 108, width: 24, height: 24 });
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
    return analizarPixeles(datos);
  } catch (e) {
    const er = new Error(paso + ': ' + (e && e.message ? e.message : String(e)));
    er.paso = paso;
    throw er;
  }
}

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
  const ocupado = useRef(false);
  const fallos = useRef(0);
  const ultimo = useRef('');
  const panel = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (visible) { setRes(null); setAviso(''); setModoCal(false); setListo(false); setLuzOn(false); leer(K_CAL, null).then(setCal); if (perm && !perm.granted && perm.canAskAgain) pedir(); } }, [visible]);
  useEffect(() => { Animated.spring(panel, { toValue: res ? 1 : 0, friction: 7, useNativeDriver: true }).start(); }, [!!res]);

  const leerAhora = async (manual) => {
    if (ocupado.current || !cam.current || !listo) return;
    ocupado.current = true; setLeyendo(true);
    try {
      let f;
      try { f = await cam.current.takePictureAsync({ quality: 0.4, shutterSound: false }); } catch (e) { throw new Error('cámara: ' + (e && e.message ? e.message : e)); }
      if (!f || !f.uri) throw new Error('cámara: sin foto');
      let p = await leerCentro(f.uri);
      fallos.current = 0;
      if (modoCal) {
        const m = (p.r + p.g + p.b) / 3;
        if (m < 90) { setAviso('Para calibrar, apunta a algo blanco (una hoja de papel) con buena luz.'); }
        else {
          const c = { r: m / p.r, g: m / p.g, b: m / p.b };
          await guardar(K_CAL, c); setCal(c); setModoCal(false); setAviso('Calibrado con la luz de esta tienda. Ahora los colores salen más exactos.');
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        }
      } else {
        if (cal) p = { ...p, r: p.r * cal.r, g: p.g * cal.g, b: p.b * cal.b };
        const hex = hex2(p.r, p.g, p.b);
        const nombre = nombreColor(hex);
        setAviso(p.lum < 22 ? (luzOn ? 'Todavía hay poca luz: acércate un poco más a la tela.' : 'Hay poca luz: enciende la linterna (arriba) y escanea otra vez.') : p.sd > 38 ? 'Esa parte tiene varios colores o mucha textura. Acércate más a la tela.' : '');
        if (manual || nombre !== ultimo.current) {
          ultimo.current = nombre;
          const v = veredicto(hex);
          const parecida = items.filter((x) => x.hex).map((x) => ({ x, d: dE(x.hex, hex) })).filter((o) => o.d < 10).sort((a, b) => a.d - b.d)[0];
          setRes({ hex, nombre, ...describir(hex), v, parecida: parecida ? parecida.x : null });
          Haptics.selectionAsync().catch(() => {});
        }
      }
    } catch (e) {
      fallos.current += 1;
      setAviso('No pude leer el color. Intenta otra vez.' + (fallos.current >= 2 ? '\nDetalle: ' + String(e && e.message ? e.message : e).slice(0, 120) : ''));
    }
    ocupado.current = false; setLeyendo(false);
  };

  const guardarLectura = () => { if (!res) return; Haptics.selectionAsync().catch(() => {}); setHist([{ hex: res.hex, nombre: res.nombre, t: res.v.t }, ...hist.filter((x) => x.hex !== res.hex)].slice(0, 8)); };
  const vc = res ? (res.v.t === 'paleta' ? C.good : res.v.t === 'evitar' ? C.bad : C.accent) : C.accent;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        {perm && perm.granted ? (
          <View style={{ flex: 1 }}>
            <CameraView ref={cam} style={{ flex: 1 }} facing="back" enableTorch={luzOn} animateShutter={false} onCameraReady={() => setListo(true)} />
            <Reticula leyendo={leyendo} />
          </View>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }}>
            <Text style={{ color: '#fff', fontSize: 16, textAlign: 'center' }}>Necesito permiso para usar la cámara y leer los colores.</Text>
            <Button title="Dar permiso" onPress={pedir} style={{ marginTop: 16 }} />
          </View>
        )}
        {/* Barra de arriba */}
        <View style={{ position: 'absolute', top: 44, left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Press onPress={onClose} style={{ backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 }}><Text selectable={false} style={{ color: '#fff', fontWeight: '700' }}>← Salir</Text></Press>
          <View style={{ flex: 1 }} />
          <Press onPress={() => { Haptics.selectionAsync().catch(() => {}); setLuzOn(!luzOn); }} style={{ backgroundColor: luzOn ? 'rgba(255,255,255,0.92)' : 'rgba(0,0,0,0.55)', borderRadius: 999, paddingVertical: 8, paddingHorizontal: 12 }}><Text selectable={false} style={{ color: luzOn ? '#111' : '#fff', fontWeight: '700', fontSize: 13 }}>{luzOn ? 'Linterna encendida' : 'Linterna'}</Text></Press>
          <Press onPress={() => { setModoCal(!modoCal); setRes(null); setAviso(modoCal ? '' : 'Apunta a algo blanco (una hoja de papel) y toca Calibrar.'); }} style={{ backgroundColor: modoCal ? 'rgba(255,255,255,0.92)' : 'rgba(0,0,0,0.55)', borderRadius: 999, paddingVertical: 8, paddingHorizontal: 12 }}><Text selectable={false} style={{ color: modoCal ? '#111' : '#fff', fontWeight: '700', fontSize: 13 }}>{cal ? 'Calibrado' : 'Calibrar'}</Text></Press>
        </View>
        {aviso ? <View pointerEvents="none" style={{ position: 'absolute', top: 96, left: 16, right: 16, backgroundColor: 'rgba(0,0,0,0.65)', borderRadius: 12, padding: 10 }}><Text style={{ color: '#fff', fontSize: 13, textAlign: 'center' }}>{aviso}</Text></View> : null}
        {!res && perm && perm.granted ? (
          <View style={{ position: 'absolute', bottom: 36, left: 20, right: 20, alignItems: 'center' }}>
            {!listo ? <ActivityIndicator color="#fff" /> : (
              <>
                <Text style={{ color: '#fff', fontSize: 14, textAlign: 'center', backgroundColor: 'rgba(0,0,0,0.55)', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, overflow: 'hidden' }}>{modoCal ? 'Pon algo blanco (una hoja) dentro del círculo' : 'Pon la tela dentro del círculo'}</Text>
                <BotonEscanear leyendo={leyendo} titulo={modoCal ? 'Calibrar' : 'Escanear'} onPress={() => leerAhora(true)} />
              </>
            )}
          </View>
        ) : null}
        {/* Panel del resultado */}
        {res ? (
          <Animated.View style={{ position: 'absolute', left: 12, right: 12, bottom: 24, backgroundColor: C.card, borderRadius: 22, padding: 16, transform: [{ translateY: panel.interpolate({ inputRange: [0, 1], outputRange: [260, 0] }) }], opacity: panel, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <View style={{ width: 62, height: 62, borderRadius: 16, backgroundColor: res.hex, borderWidth: 1, borderColor: C.line }} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 24, fontWeight: '800', color: C.ink }} numberOfLines={1}>{res.nombre}</Text>
                <Text style={T.small}>{res.fam} · {res.tono} · {res.sat}</Text>
                <Text style={[T.small, { color: C.muted }]}>{res.hex}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, padding: 10, borderRadius: 12, borderWidth: 1.5, borderColor: vc }}>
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
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <Button title={leyendo ? 'Escaneando…' : 'Escanear'} onPress={() => leerAhora(true)} disabled={leyendo} style={{ flex: 1 }} />
              <Button title="Comparar" kind="light" onPress={guardarLectura} style={{ flex: 1 }} />
            </View>
            {hist.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
                {hist.map((x, i) => (
                  <FadeIn key={x.hex} delay={i * 40} style={{ alignItems: 'center', width: 64, marginRight: 6 }}>
                    <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: x.hex, borderWidth: 2.5, borderColor: x.t === 'paleta' ? C.good : x.t === 'evitar' ? C.bad : C.line }} />
                    <Text numberOfLines={2} style={{ fontSize: 10, color: C.ink, textAlign: 'center', marginTop: 2 }}>{x.nombre}</Text>
                  </FadeIn>
                ))}
              </ScrollView>
            ) : null}
          </Animated.View>
        ) : null}
      </View>
    </Modal>
  );
}
