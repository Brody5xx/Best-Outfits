// Color REAL de la prenda: se mide con los píxeles de la foto (no lo adivina la IA)
import React, { useRef, useState } from 'react';
import { Animated, Image, Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C } from './theme';
import { Text } from './ui';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { leerPNG, deBase64 } from './LectorColor';
import { colorCercano } from './data';

// ---------- Matemática de color (Lab, que se parece a cómo ve el ojo) ----------
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const delin = (c) => { const v = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; return Math.max(0, Math.min(255, Math.round(v * 255))); };
const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
const fi = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
export function aLab(r, g, b) {
  const R = lin(r), G = lin(g), B = lin(b);
  const x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + G * 0.7152 + B * 0.0722, z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}
export function deLab([L, a, b]) {
  const y = (L + 16) / 116, x = a / 500 + y, z = y - b / 200;
  const X = fi(x) * 0.95047, Y = fi(y), Z = fi(z) * 1.08883;
  const R = X * 3.2406 + Y * -1.5372 + Z * -0.4986, G = X * -0.9689 + Y * 1.8758 + Z * 0.0415, B = X * 0.0557 + Y * -0.204 + Z * 1.057;
  return '#' + [R, G, B].map((c) => delin(c).toString(16).padStart(2, '0')).join('').toUpperCase();
}
const dE = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

// Agrupa los píxeles en los colores principales (k-means, siempre con el mismo resultado)
export function coloresDePixeles(px, w, h, conAlfa) {
  const lab = [];
  const cx = w / 2, cy = h / 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (conAlfa) { if (px[i + 3] < 200) continue; }
    else { const dx = (x - cx) / (w * 0.32), dy = (y - cy) / (h * 0.38); if (dx * dx + dy * dy > 1) continue; } // sin fondo quitado: solo el centro
    lab.push(aLab(px[i], px[i + 1], px[i + 2]));
  }
  if (lab.length < 30) return [];
  // centros iniciales: el más oscuro, el más claro y repartidos por luz
  const orden = lab.map((p, i) => [p[0], i]).sort((a, b) => a[0] - b[0]);
  const K = Math.min(5, Math.max(2, Math.round(lab.length / 120)));
  let cen = Array.from({ length: K }, (_, k) => lab[orden[Math.round((k / (K - 1)) * (orden.length - 1))][1]].slice());
  let asig = new Array(lab.length).fill(0);
  for (let it = 0; it < 10; it++) {
    lab.forEach((p, i) => { let m = 0, d = Infinity; cen.forEach((c, k) => { const v = dE(p, c); if (v < d) { d = v; m = k; } }); asig[i] = m; });
    cen = cen.map((c, k) => { const g = lab.filter((_, i) => asig[i] === k); if (!g.length) return c; return [0, 1, 2].map((j) => g.reduce((s, p) => s + p[j], 0) / g.length); });
  }
  let grupos = cen.map((c, k) => ({ c, pts: lab.filter((_, i) => asig[i] === k) })).filter((g) => g.pts.length);
  // une colores casi iguales (la misma tela con sombra)
  let unido = true;
  while (unido) {
    unido = false;
    for (let a = 0; a < grupos.length && !unido; a++) for (let b = a + 1; b < grupos.length && !unido; b++) {
      const A = grupos[a], B = grupos[b];
      const cromaA = Math.hypot(A.c[1], A.c[2]), cromaB = Math.hypot(B.c[1], B.c[2]);
      const mismoTono = Math.hypot(A.c[1] - B.c[1], A.c[2] - B.c[2]) < 9 + Math.min(cromaA, cromaB) * 0.15;
      if (dE(A.c, B.c) < 13 || (mismoTono && Math.abs(A.c[0] - B.c[0]) < 22)) {
        const pts = A.pts.concat(B.pts);
        grupos.splice(b, 1);
        grupos[a] = { c: [0, 1, 2].map((j) => pts.reduce((s, p) => s + p[j], 0) / pts.length), pts };
        unido = true;
      }
    }
  }
  const total = lab.length;
  return grupos.map((g) => {
    // color de la tela con luz normal: quito las sombras fuertes y los brillos
    const Ls = g.pts.map((p) => p[0]).sort((x, y) => x - y);
    const lo = Ls[Math.floor(Ls.length * 0.3)], hi = Ls[Math.floor(Ls.length * 0.9)];
    const sel = g.pts.filter((p) => p[0] >= lo && p[0] <= hi);
    const m = (sel.length ? sel : g.pts);
    const c = [0, 1, 2].map((j) => m.reduce((s, p) => s + p[j], 0) / m.length);
    return { hex: deLab(c), pct: Math.round((g.pts.length / total) * 100) };
  }).filter((x) => x.pct >= 6).sort((a, b) => b.pct - a.pct).slice(0, 4);
}

// Mide los colores de una foto. Con fondo quitado (PNG) usa solo la prenda.
export async function coloresDeFoto(uri) {
  const png = String(uri || '').toLowerCase().endsWith('.png');
  const ctx = ImageManipulator.manipulate(uri);
  ctx.resize({ width: 64 });
  const ref = await ctx.renderAsync();
  const img = await ref.saveAsync({ format: SaveFormat.PNG, base64: true });
  const px = leerPNG(deBase64(img.base64));
  const lista = coloresDePixeles(px, px.w, px.h, png);
  return lista.map((x) => { const n = colorCercano(x.hex); return n ? { ...n, pct: x.pct, medido: x.hex } : null; })
    .filter(Boolean).filter((c, i, l) => l.findIndex((y) => y.hex === c.hex) === i);
}

// Color exacto donde tocaste la foto (fx, fy de 0 a 1)
export async function colorEnPunto(uri, fx, fy) {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const ctx = ImageManipulator.manipulate(uri);
  ctx.resize({ width: 240, height: 240 });
  ctx.crop({ originX: cl(Math.round(fx * 240 - 8), 0, 224), originY: cl(Math.round(fy * 240 - 8), 0, 224), width: 16, height: 16 });
  const ref = await ctx.renderAsync();
  const img = await ref.saveAsync({ format: SaveFormat.PNG, base64: true });
  const px = leerPNG(deBase64(img.base64));
  const lab = [];
  for (let i = 0; i < px.length; i += 4) if (px[i + 3] >= 200) lab.push(aLab(px[i], px[i + 1], px[i + 2]));
  if (lab.length < 20) return null; // tocó el fondo transparente
  lab.sort((a, b) => a[0] - b[0]);
  const m = lab.slice(Math.floor(lab.length * 0.2), Math.ceil(lab.length * 0.85));
  const c = [0, 1, 2].map((j) => m.reduce((s, p) => s + p[j], 0) / m.length);
  const hex = deLab(c);
  const n = colorCercano(hex);
  return n ? { ...n, medido: hex } : null;
}

// ---------- Foto donde tocas la tela para elegir el color exacto ----------

export function FotoGotero({ uri, contain, onColor }) {
  const [caja, setCaja] = useState(0);
  const [marca, setMarca] = useState(null);
  const [leyendo, setLeyendo] = useState(false);
  const esc = useRef(new Animated.Value(0)).current;
  const tam = useRef(null);
  const tocar = async (e) => {
    if (!caja || leyendo) return;
    const { locationX: x, locationY: y } = e.nativeEvent;
    let fx = x / caja, fy = y / caja;
    if (contain) {
      if (!tam.current) tam.current = await new Promise((r) => Image.getSize(uri, (w, h) => r({ w, h }), () => r({ w: 1, h: 1 })));
      const { w, h } = tam.current; const k = Math.min(caja / w, caja / h); const dw = w * k, dh = h * k;
      fx = (x - (caja - dw) / 2) / dw; fy = (y - (caja - dh) / 2) / dh;
      if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return;
    }
    setMarca({ x, y, hex: null }); esc.setValue(0);
    Animated.spring(esc, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 10 }).start();
    setLeyendo(true);
    try {
      const c = await colorEnPunto(uri, fx, fy);
      if (c) { setMarca({ x, y, hex: c.medido, nombre: c.name }); onColor(c); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }
      else setMarca({ x, y, hex: null, nombre: 'Toca encima de la tela' });
    } catch (er) { setMarca({ x, y, hex: null, nombre: 'No pude leer ese punto' }); }
    setLeyendo(false);
  };
  return (
    <View onLayout={(e) => setCaja(e.nativeEvent.layout.width)}>
      <Pressable onPress={tocar}>
        <Image source={{ uri }} resizeMode={contain ? 'contain' : 'cover'} style={{ width: '100%', aspectRatio: 1, borderRadius: 22, backgroundColor: contain ? C.chip : undefined }} />
        {marca ? (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: marca.x - 22, top: marca.y - 22, width: 44, height: 44, borderRadius: 22, borderWidth: 3, borderColor: '#FFFFFF', backgroundColor: marca.hex || 'transparent', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 6, elevation: 6, transform: [{ scale: esc }] }} />
        ) : null}
        {marca && marca.nombre ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: 10, bottom: 10, backgroundColor: 'rgba(28,28,33,0.78)', borderRadius: 999, paddingVertical: 5, paddingHorizontal: 12 }}>
            <Text selectable={false} style={{ color: '#FFFFFF', fontSize: 12.5, fontWeight: '600' }}>{marca.hex ? 'Color: ' + marca.nombre : marca.nombre}</Text>
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}
