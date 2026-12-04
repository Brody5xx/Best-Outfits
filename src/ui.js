import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View, StyleSheet } from 'react-native';
import { C, T, card } from './theme';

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
export function Press({ onPress, onLongPress, style, children, disabled }) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (x) => Animated.spring(s, { toValue: x, useNativeDriver: true, speed: 40, bounciness: 8 }).start();
  return (
    <Pressable onPress={onPress} onLongPress={onLongPress} disabled={disabled} onPressIn={() => to(0.96)} onPressOut={() => to(1)}>
      <Animated.View style={[style, { transform: [{ scale: s }] }, disabled && { opacity: 0.5 }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Button({ title, onPress, kind = 'dark', style, disabled }) {
  const dark = kind === 'dark';
  return (
    <Press onPress={onPress} disabled={disabled} style={[styles.btn, dark ? styles.btnDark : styles.btnLight, style]}>
      <Text style={[styles.btnText, { color: dark ? C.bg : C.ink }]}>{title}</Text>
    </Press>
  );
}

export function Chip({ label, active, onPress, dot }) {
  return (
    <Press onPress={onPress} style={[styles.chip, active && styles.chipOn]}>
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <Text style={[styles.chipText, active && { color: C.bg }]}>{label}</Text>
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
  return (
    <FadeIn delay={delay} style={[card, { padding: 16, marginBottom: 14 }]}>
      <Text style={T.label}>{o.when}</Text>
      <Text style={[T.h3, { marginTop: 2, marginBottom: 10 }]}>{o.name}</Text>
      <ColorBar colors={o.pieces.map((x) => x.hex)} />
      <View style={{ marginTop: 12, gap: 8 }}>
        {o.pieces.map((x, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 42, height: 30, borderRadius: 8, backgroundColor: x.hex, borderWidth: 1, borderColor: C.line }} />
            <Text style={{ fontSize: 14, color: C.ink, flex: 1 }}><Text style={{ fontWeight: '700' }}>{x.part}: </Text>{x.item}</Text>
          </View>
        ))}
      </View>
      {o.tip ? <Text style={[T.small, { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.chip }]}>{o.tip}</Text> : null}
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  btnDark: { backgroundColor: C.ink },
  btnLight: { backgroundColor: C.chip },
  btnText: { fontSize: 15, fontWeight: '700' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: C.chip, marginRight: 8, marginBottom: 8 },
  chipOn: { backgroundColor: C.ink },
  chipText: { fontSize: 14, color: C.ink, fontWeight: '600' },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: C.line },
});
