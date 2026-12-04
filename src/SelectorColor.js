import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T } from './theme';
import { Press, Text } from './ui';
import { COLORES, GRUPOS_COLOR, TIPO_COLOR, WARDROBE_COLORS } from './data';

// Muestra el nombre del color elegido (con animación)
export function NombreColor({ color }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    a.setValue(0);
    Animated.spring(a, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 8 }).start();
  }, [color?.hex, color?.name]);
  if (!color) return null;
  const tipo = color.tipo || 'paleta';
  const col = tipo === 'evitar' ? C.bad : tipo === 'neutro' ? C.warn : C.good;
  return (
    <Animated.View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, marginTop: 10, backgroundColor: tipo === 'evitar' ? C.badBg : tipo === 'neutro' ? C.warnBg : C.okBg, opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: color.hex, borderWidth: 1, borderColor: C.line }} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 17, fontWeight: '700', color: C.ink }}>{color.name}</Text>
        <Text style={{ fontSize: 13, color: col, fontWeight: '600' }}>{TIPO_COLOR[tipo] || ''}</Text>
      </View>
    </Animated.View>
  );
}

// Selector de colores por grupos. Los de "evitar" tienen círculo rojo, pero se pueden elegir.
export function SelectorColor({ valor, onChange, conOtro, tam = 38 }) {
  const lista = conOtro ? WARDROBE_COLORS : COLORES;
  const grupos = conOtro ? [...GRUPOS_COLOR, 'Otro'] : GRUPOS_COLOR;
  const elegir = (c) => { Haptics.selectionAsync().catch(() => {}); onChange(c); };
  return (
    <View>
      {grupos.map((g) => (
        <View key={g} style={{ marginTop: 10 }}>
          <Text style={[T.label, { marginBottom: 6, color: g.startsWith('Evitar') ? C.bad : C.muted }]}>{g.startsWith('Evitar') ? '⚠️ ' + g : g}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {lista.filter((c) => c.grupo === g).map((c) => {
              const sel = valor && valor.toLowerCase() === c.hex.toLowerCase();
              const evitar = c.tipo === 'evitar';
              return (
                <Press key={c.name} onPress={() => elegir(c)} style={{ width: tam + 8, height: tam + 8, borderRadius: (tam + 8) / 2, alignItems: 'center', justifyContent: 'center', borderWidth: sel ? 3 : 0, borderColor: C.ink }}>
                  <View style={{ width: tam, height: tam, borderRadius: tam / 2, backgroundColor: c.hex, borderWidth: evitar ? 3 : 1, borderColor: evitar ? '#D32F2F' : C.line, alignItems: 'center', justifyContent: 'center' }}>
                    {c.grupo === 'Otro' ? <Text selectable={false} style={{ fontWeight: '700', color: C.ink }}>?</Text> : null}
                    {sel ? <Text selectable={false} style={{ fontWeight: '700', fontSize: 14, color: c.L > 60 ? '#2B1E16' : '#FFFFFF' }}>✓</Text> : null}
                  </View>
                </Press>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}
