import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text as RNText, View, StyleSheet } from 'react-native';
import { DegradadoNaranja } from './Liquido';
import Svg, { Path, Circle, Rect, Ellipse, Defs, LinearGradient, Stop, ClipPath, G } from 'react-native-svg';
import { prenda, muneco, getPerfilMuneco } from './dibujos';
import { verImagen } from './Visor';
import { mediasPara } from './estiloReglas';
import { t, tHijos, useIdioma } from './idioma';
import { C, T, card } from './theme';

// Todo el texto se puede seleccionar y copiar (mantén presionado)
// 🔠 Tamaño de letra de toda la app
let ESC = 1;
const subsEsc = new Set();
export function setEscalaLetra(e) { ESC = Number(e) || 1; subsEsc.forEach((f) => f()); }
export const escalaLetra = () => ESC;
function useEscala() { const [, s] = useState(0); useEffect(() => { const f = () => s((x) => x + 1); subsEsc.add(f); return () => { subsEsc.delete(f); }; }, []); return ESC; }
function escalar(style, base = 14) {
  if (ESC === 1) return style;
  const f = StyleSheet.flatten(style) || {};
  return [style, { fontSize: Math.round((f.fontSize || base) * ESC * 10) / 10, ...(f.lineHeight ? { lineHeight: f.lineHeight * ESC } : {}) }];
}
export function Text(props) {
  useIdioma();
  useEscala();
  return <RNText selectable {...props} style={escalar(props.style)}>{tHijos(props.children)}</RNText>;
}

const FIG = { path: Path, circle: Circle, rect: Rect, ellipse: Ellipse };
function Figura([t, p], i) {
  if (t === 'clip') {
    return (
      <G key={i}>
        <Defs><ClipPath id={p.id}><Path d={p.d} /></ClipPath></Defs>
        <G clipPath={`url(#${p.id})`}>{p.items.map(Figura)}</G>
      </G>
    );
  }
  const F = FIG[t];
  if (!F) return null;
  const { plano, ...q } = p;
  return <F key={i} {...q} />;
}
function Figuras({ list }) {
  const defs = list.filter(([t]) => t === 'lg');
  return (
    <>
      {defs.length ? (
        <Defs>
          {defs.map(([, g]) => (
            <LinearGradient key={g.id} id={g.id} x1="0" y1="0" x2="1" y2="0.35">
              <Stop offset="0" stopColor={g.c1} />
              <Stop offset="0.45" stopColor={g.c2} />
              <Stop offset="1" stopColor={g.c3} />
            </LinearGradient>
          ))}
        </Defs>
      ) : null}
      {list.map(Figura)}
    </>
  );
}

// Dibujo de una prenda suelta
export function Prenda({ tipo, hex, hex2, alto, suela, size = 64 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Figuras list={prenda(tipo, hex, hex2, { alto, suela })} />
    </Svg>
  );
}

// Muñeco vestido con un outfit
// 🧍 El muñeco: respira, parpadea, gira al cambiar de ropa y se voltea al tocarlo
const AEllipse = Animated.createAnimatedComponent(Ellipse);
const ESTATURA = { bajo: [1.04, 0.965], alto: [0.965, 1.03] };
export function Muneco({ ropa, height = 220, vivo, girable }) {
  const grande = vivo ?? height >= 170;
  const puedeGirar = girable ?? height >= 170;
  const [vista, setVista] = useState('frente');
  const [mostrada, setMostrada] = useState(ropa);
  const giro = useRef(new Animated.Value(0)).current;
  const resp = useRef(new Animated.Value(0)).current;
  const parp = useRef(new Animated.Value(0)).current;
  const clave = JSON.stringify([ropa?.arriba, ropa?.abajo, ropa?.zapatos, ropa?.encima, ropa?.debajo, ropa?.gorra, ropa?.beanie]);
  const primero = useRef(true);
  const ropaRef = useRef(ropa); ropaRef.current = ropa;
  const voltear = (despues) => {
    Animated.timing(giro, { toValue: 1, duration: 170, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => {
      despues();
      giro.setValue(-1);
      Animated.spring(giro, { toValue: 0, useNativeDriver: true, speed: 13, bounciness: 7 }).start();
    });
  };
  useEffect(() => {
    if (primero.current) { primero.current = false; setMostrada(ropa); return; }
    voltear(() => setMostrada(ropaRef.current));
  }, [clave]);
  useEffect(() => {
    if (!grande) return;
    const a = Animated.loop(Animated.sequence([
      Animated.timing(resp, { toValue: 1, duration: 1900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(resp, { toValue: 0, duration: 1900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    a.start();
    return () => a.stop();
  }, [grande]);
  useEffect(() => {
    if (!grande) return;
    let sigue = true, h;
    const ciclo = () => { h = setTimeout(() => { if (!sigue) return; Animated.sequence([Animated.timing(parp, { toValue: 1, duration: 70, useNativeDriver: false }), Animated.timing(parp, { toValue: 0, duration: 120, useNativeDriver: false })]).start(ciclo); }, 2400 + Math.random() * 3200); };
    ciclo();
    return () => { sigue = false; clearTimeout(h); };
  }, [grande]);
  const r = mostrada || ropa;
  const pm = r?._perfil || getPerfilMuneco();
  const [sx, sy] = ESTATURA[pm.estatura] || [1, 1];
  const piel = r?.piel || pm.piel || '#C68E62';
  const tocar = () => voltear(() => setVista((v) => (v === 'frente' ? 'espalda' : 'frente')));
  const contenido = (
    <Animated.View style={{ transform: [{ perspective: 600 }, { rotateY: giro.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-90deg', '0deg', '90deg'] }) }, { translateY: resp.interpolate({ inputRange: [0, 1], outputRange: [0, -height * 0.0035] }) }, { scaleY: resp.interpolate({ inputRange: [0, 1], outputRange: [1, 1.006] }) }] }}>
      <Svg width={(height * 120) / 260} height={height} viewBox="0 0 120 260">
        <G transform={`translate(${60 * (1 - sx)} ${247 * (1 - sy)}) scale(${sx} ${sy})`}>
          <Figuras list={muneco(vista === 'espalda' ? { ...r, _vista: 'espalda' } : r)} />
          {grande && vista === 'frente' ? (
            <>
              <AEllipse cx={54} cy={28.6} rx={2.9} ry={parp.interpolate({ inputRange: [0, 1], outputRange: [0.01, 2] })} fill={piel} opacity={parp} />
              <AEllipse cx={66} cy={28.6} rx={2.9} ry={parp.interpolate({ inputRange: [0, 1], outputRange: [0.01, 2] })} fill={piel} opacity={parp} />
            </>
          ) : null}
        </G>
      </Svg>
    </Animated.View>
  );
  if (!puedeGirar) return contenido;
  return <Pressable onPress={tocar} accessibilityLabel="Girar el muñeco">{contenido}</Pressable>;
}

// La nota sube contando (0 → 9.6)
export function NotaAnimada({ nota, style, sufijo = '/10', prefijo = '' }) {
  const v = useRef(new Animated.Value(0)).current;
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = v.addListener(({ value }) => setN(Math.round(value * 10) / 10));
    v.setValue(0);
    Animated.timing(v, { toValue: Number(nota) || 0, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => v.removeListener(id);
  }, [nota]);
  return <Text style={style}>{prefijo}{n}{sufijo}</Text>;
}

// Barra de progreso que se llena con animación
export function Barra({ valor = 0, color, alto = 10, fondo }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: Math.max(0, Math.min(1, valor)), duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [valor]);
  return (
    <View style={{ height: alto, borderRadius: alto / 2, backgroundColor: fondo || C.chip, overflow: 'hidden' }}>
      <Animated.View style={{ height: alto, borderRadius: alto / 2, backgroundColor: color || C.accent, width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
    </View>
  );
}

// Aparece suave desde abajo (con retraso para efecto en cascada)
export function FadeIn({ delay = 0, from = 18, style, children }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

// Botón/tarjeta que se encoge un poquito al tocar
// Estas propiedades de tamaño/posición van en el contenedor de afuera (si no, el botón se encoge y el texto no se ve)
const AFUERA = ['flex', 'flexGrow', 'flexShrink', 'flexBasis', 'alignSelf', 'width', 'minWidth', 'maxWidth', 'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight', 'marginHorizontal', 'marginVertical', 'position', 'top', 'left', 'right', 'bottom', 'zIndex'];
export function Press({ onPress, onLongPress, style, children, disabled }) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (x) => Animated.spring(s, { toValue: x, useNativeDriver: true, speed: 40, bounciness: 8 }).start();
  const plano = StyleSheet.flatten(style) || {};
  const afuera = {}, adentro = {};
  Object.keys(plano).forEach((k) => { (AFUERA.includes(k) ? afuera : adentro)[k] = plano[k]; });
  if (afuera.width != null || afuera.flex != null || afuera.alignSelf === 'stretch') adentro.alignSelf = 'stretch';
  if (afuera.flex != null) adentro.flexGrow = 1;
  return (
    <Pressable onPress={onPress} onLongPress={onLongPress} disabled={disabled} onPressIn={() => to(0.96)} onPressOut={() => to(1)} style={afuera}>
      <Animated.View style={[adentro, { transform: [{ scale: s }] }, disabled && { opacity: 0.5 }]}>{children}</Animated.View>
    </Pressable>
  );
}

// Sin emojis en los botones (se ve más profesional)
export const sinEmoji = (x) => (typeof x === 'string' ? x.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}\u{2300}-\u{23FF}\u{25A0}-\u{25FF}\u{3030}\u{303D}]/gu, '').replace(/\s{2,}/g, ' ').trim() : x);
export function Button({ title, onPress, kind = 'dark', style, disabled, emoji }) {
  useEscala();
  const dark = kind === 'dark';
  return (
    <Press onPress={onPress} disabled={disabled} style={[styles.btn, dark ? { backgroundColor: C.accent, shadowColor: C.accent, shadowOpacity: 0.45, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 4 } : { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, shadowColor: C.sombra, shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 1 }, style]}>
      {dark && !(StyleSheet.flatten(style) || {}).backgroundColor ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 999, overflow: 'hidden' }]}><DegradadoNaranja /></View> : null}
      <RNText style={escalar([styles.btnText, { color: dark ? '#FFFFFF' : C.ink }])}>{emoji ? t(title) : sinEmoji(t(title))}</RNText>
    </Press>
  );
}

export function Chip({ label, active, onPress, dot }) {
  useEscala();
  return (
    <Press onPress={onPress} style={[styles.chip, active ? { backgroundColor: C.accent, borderColor: C.accent } : { backgroundColor: C.card, borderColor: C.line }]}>
      {dot ? <View style={[styles.dot, { backgroundColor: dot, borderColor: C.line }]} /> : null}
      <RNText style={escalar([styles.chipText, { color: active ? '#FFFFFF' : C.ink }])}>{sinEmoji(t(label))}</RNText>
    </Press>
  );
}

export function Section({ title, sub, children, delay = 0 }) {
  return (
    <FadeIn delay={delay} style={{ marginTop: 28 }}>
      <Text style={T.h2}>{title}</Text>
      {sub ? <Text style={[T.body, { marginTop: 6 }]}>{sub}</Text> : null}
      <View style={{ marginTop: 14 }}>{children}</View>
    </FadeIn>
  );
}

// Barra de colores de un outfit
export function ColorBar({ colors, height = 12 }) {
  return (
    <View style={{ flexDirection: 'row', height, borderRadius: height / 2, overflow: 'hidden', borderWidth: 1, borderColor: C.line }}>
      {colors.map((c, i) => <View key={i} style={{ flex: 1, backgroundColor: c }} />)}
    </View>
  );
}

export function OutfitCard({ o, delay = 0 }) {
  const md = o.ropa ? o.ropa.medias || mediasPara(o.ropa) : null;
  return (
    <FadeIn delay={delay} style={[card, { padding: 16, marginBottom: 14 }]}>
      <Text style={T.label}>{o.when}</Text>
      <Text style={[T.h3, { marginTop: 2, marginBottom: 10 }]}>{o.name}</Text>
      <ColorBar colors={o.pieces.map((x) => x.hex)} />
      <View style={{ flexDirection: 'row', marginTop: 12, gap: 10 }}>
        {o.ropa ? (
          <View style={{ backgroundColor: C.bg, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' }}>
            <Muneco ropa={{ ...o.ropa, medias: md }} height={210} />
          </View>
        ) : null}
        <View style={{ flex: 1, gap: 6, justifyContent: 'center' }}>
          {o.pieces.map((x, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {x.tipo ? <Pressable onPress={() => verImagen({ tipo: x.tipo, hex: x.hex, hex2: x.hex2, alto: x.alto, suela: x.suela }, x.item, x.part)}><Prenda tipo={x.tipo} hex={x.hex} hex2={x.hex2} alto={x.alto} suela={x.suela} size={40} /></Pressable> : <View style={{ width: 40, height: 28, borderRadius: 8, backgroundColor: x.hex, borderWidth: 1, borderColor: C.line }} />}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, color: C.muted, fontWeight: '700', textTransform: 'uppercase' }}>{x.part}</Text>
                <Text style={{ fontSize: 14, color: C.ink }}>{x.item}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
      <MediasLinea m={md} />
      {o.tip ? <Text style={[T.small, { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.chip }]}>{o.tip}</Text> : null}
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: 999, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  btnDark: { backgroundColor: C.ink },
  btnLight: { backgroundColor: C.chip },
  btnText: { fontSize: 15, fontWeight: '700' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: C.chip, borderWidth: 1, borderColor: 'transparent', marginRight: 8, marginBottom: 8 },
  chipOn: { backgroundColor: C.ink },
  chipText: { fontSize: 14, color: C.ink, fontWeight: '600' },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: C.line },
});

// Lista detallada de lo que está bien (✓), regular (~) y mal (✕) en un outfit
export function Reglas({ rev, max = 99, soloMal = false }) {
  if (!rev) return null;
  const l = rev.reglas.filter((r) => !soloMal || !r.ok).slice(0, max);
  return (
    <View style={{ marginTop: 4 }}>
      {l.map((r, i) => (
        <Text key={i} style={{ fontSize: 12, lineHeight: 17, marginBottom: 2, color: r.ok ? C.good : r.medio ? C.warn : C.bad }}>
          {r.ok ? '✓ ' + r.t : (r.medio ? '~ ' : '✕ ') + r.mal}
        </Text>
      ))}
    </View>
  );
}

// 🧦 Qué medias ponerse
export function MediasLinea({ m, corto = false }) {
  if (!m) return null;
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 6, backgroundColor: C.chip, borderRadius: 10, padding: 6 }}>
      {m.largo === 'sin' ? <Text style={{ fontSize: 22 }}>🦶</Text> : <Prenda tipo="calcetines" hex={m.hex} size={30} />}
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: C.ink }}>🧦 {m.titulo}</Text>
        {!corto ? <Text style={{ fontSize: 11, color: C.muted, lineHeight: 15 }}>{m.porque}</Text> : null}
      </View>
    </View>
  );
}
