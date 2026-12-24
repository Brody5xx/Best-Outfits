// Estilo "liquid": fondo plateado, gota naranja que cambia la luz, bolita de entrada, botón naranja y el interruptor sol/luna
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Stop, Rect, Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C, oscuro } from './theme';
import { Icono } from './Iconos';

const { width: SW, height: SH } = Dimensions.get('window');

// ---------- Fondo plateado con brillo suave ----------
export function FondoLiquido() {
  const a = oscuro ? ['#18181B', '#0E0E10'] : ['#EFEFF3', '#D8D8DF'];
  return (
    <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <LinearGradient id="fl" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={a[0]} />
          <Stop offset="0.55" stopColor={oscuro ? '#141417' : '#E4E4EA'} />
          <Stop offset="1" stopColor={a[1]} />
        </LinearGradient>
        <RadialGradient id="fg" cx="85%" cy="100%" rx="70%" ry="45%">
          <Stop offset="0" stopColor="#F5813F" stopOpacity={oscuro ? 0.22 : 0.16} />
          <Stop offset="1" stopColor="#F5813F" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#fl)" />
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#fg)" />
    </Svg>
  );
}

// ---------- Bolita naranja brillante (como en el video) ----------
export function Esfera({ size }) {
  return (
    <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id="es" cx="38%" cy="32%" rx="70%" ry="70%">
          <Stop offset="0" stopColor="#FFC49A" />
          <Stop offset="0.45" stopColor="#F7914F" />
          <Stop offset="1" stopColor="#E2581C" />
        </RadialGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#es)" />
      <Circle cx={size * 0.34} cy={size * 0.27} r={size * 0.09} fill="#FFFFFF" opacity={0.75} />
      <Circle cx={size * 0.7} cy={size * 0.72} r={size * 0.035} fill="#FFFFFF" opacity={0.35} />
    </Svg>
  );
}

// Fondo naranja con degradado (para botones y la pestaña activa)
export function DegradadoNaranja({ r = 999, suave }) {
  return (
    <Svg pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: r }]} width="100%" height="100%">
      <Defs>
        <LinearGradient id={suave ? 'dns' : 'dn'} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={suave ? '#FDD3B4' : '#FBAE7A'} />
          <Stop offset="1" stopColor={suave ? '#FBB689' : '#F0702E'} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" rx={r === 999 ? 400 : r} fill={`url(#${suave ? 'dns' : 'dn'})`} />
    </Svg>
  );
}

// ---------- Gota que cambia claro/oscuro ----------
let lanzar = null;
export function cambiarLuz(aplicar, desde) { if (lanzar) lanzar(aplicar, desde); else aplicar(); }

export function GotaLuz() {
  const [on, setOn] = useState(null);
  const esc = useRef(new Animated.Value(0)).current;
  const op = useRef(new Animated.Value(1)).current;
  const bam = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    lanzar = (aplicar, desde) => {
      const p = desde || { x: SW - 60, y: 120 };
      setOn(p);
      esc.setValue(0); op.setValue(1); bam.setValue(0);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      Animated.parallel([
        Animated.timing(esc, { toValue: 1, duration: 520, easing: Easing.bezier(0.6, 0, 0.3, 1), useNativeDriver: true }),
        Animated.timing(bam, { toValue: 1, duration: 520, easing: Easing.linear, useNativeDriver: true }),
      ]).start(() => {
        aplicar();
        setTimeout(() => Animated.timing(op, { toValue: 0, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(() => setOn(null)), 90);
      });
    };
    return () => { lanzar = null; };
  }, []);
  if (!on) return null;
  const R = Math.hypot(SW, SH) * 1.1;
  const base = 60;
  const k = R / (base / 2);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: on.x - base / 2, top: on.y - base / 2, width: base, height: base, zIndex: 999, elevation: 30, opacity: op,
      transform: [{ scale: esc.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0.2, 1.2, k] }) },
        { scaleX: bam.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 1], outputRange: [1, 1.18, 0.9, 1.05, 1] }) },
        { scaleY: bam.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 1], outputRange: [1, 0.86, 1.1, 0.97, 1] }) }] }}>
      <Esfera size={base} />
    </Animated.View>
  );
}

// ---------- Entrada: cae la bolita naranja y se derrite en la app ----------
export function Entrada() {
  const [on, setOn] = useState(true);
  const y = useRef(new Animated.Value(-SH * 0.4)).current;
  const esc = useRef(new Animated.Value(1)).current;
  const op = useRef(new Animated.Value(1)).current;
  const fondo = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.spring(y, { toValue: 0, useNativeDriver: true, speed: 9, bounciness: 12 }),
      Animated.parallel([
        Animated.timing(esc, { toValue: 30, duration: 520, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(op, { toValue: 0, duration: 520, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.timing(fondo, { toValue: 0, duration: 520, delay: 120, useNativeDriver: true }),
      ]),
    ]).start(() => setOn(false));
  }, []);
  if (!on) return null;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 998, elevation: 29, alignItems: 'center', justifyContent: 'center' }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: C.bg, opacity: fondo }]} />
      <Animated.View style={{ opacity: op, transform: [{ translateY: y }, { scale: esc }] }}><Esfera size={96} /></Animated.View>
    </Animated.View>
  );
}

// ---------- Interruptor sol / luna ----------
export function InterruptorLuz({ onTema }) {
  const x = useRef(new Animated.Value(oscuro ? 1 : 0)).current;
  const yo = useRef(null);
  const tocar = (o) => {
    if (o === oscuro) return;
    Animated.spring(x, { toValue: o ? 1 : 0, useNativeDriver: true, speed: 18, bounciness: 10 }).start();
    const hacer = () => onTema && onTema(o);
    if (yo.current && yo.current.measureInWindow) yo.current.measureInWindow((px, py, w, h) => cambiarLuz(hacer, { x: px + (o ? w * 0.75 : w * 0.25), y: py + h / 2 }));
    else cambiarLuz(hacer);
  };
  return (
    <View ref={yo} collapsable={false} style={{ flexDirection: 'row', backgroundColor: C.chip, borderRadius: 999, padding: 3, borderWidth: 1, borderColor: C.line }}>
      <Animated.View style={{ position: 'absolute', left: 3, top: 3, width: 30, height: 30, borderRadius: 15, overflow: 'hidden', transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, 30] }) }] }}>
        <DegradadoNaranja />
      </Animated.View>
      {[[false, 'sol'], [true, 'luna']].map(([o, ic]) => (
        <Pressable key={ic} onPress={() => tocar(o)} hitSlop={4} style={{ width: 30, height: 30, alignItems: 'center', justifyContent: 'center' }}>
          <Icono nombre={ic} color={o === oscuro ? '#FFFFFF' : C.muted} size={16} />
        </Pressable>
      ))}
    </View>
  );
}
