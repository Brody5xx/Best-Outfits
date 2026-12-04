import React, { useRef, useState } from 'react';
import { Animated, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from '../theme';
import { FadeIn, Chip, Button, OutfitCard, ColorBar, Muneco, Prenda, Text } from '../ui';
import { OUTFITS, GEN, COL } from '../data';
import Vestidor from '../Vestidor';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

// Arma un outfit que cumple las reglas: claro + oscuro, máximo 3 colores
export function makeOutfit() {
  for (let i = 0; i < 200; i++) {
    const top = pick(GEN.arriba), bot = pick(GEN.abajo), shoe = pick(GEN.zapatos);
    const colors = new Set([top[1].hex, bot[1].hex, shoe[1].hex]);
    if (colors.size > 3) continue;
    if (top[1].hex === bot[1].hex) continue;
    if (Math.abs(top[1].L - bot[1].L) < 25) continue;
    return {
      when: 'Generado para ti',
      name: `${top[1].name.split(' /')[0]} con ${bot[1].name.split(' /')[0].toLowerCase()}`,
      tip: top[1].L > bot[1].L
        ? 'Claro arriba y oscuro abajo: ilumina tu cara y se ve elegante.'
        : 'Oscuro arriba y claro abajo: un look más atrevido que te favorece por tu contraste.',
      ropa: {
        arriba: { tipo: top[2], hex: top[1].hex }, abajo: { tipo: bot[2], hex: bot[1].hex }, zapatos: { tipo: shoe[2], hex: shoe[1].hex },
        cinturon: shoe[2] === 'mocasines' ? shoe[1].hex : COL.choco.hex,
      },
      pieces: [
        { part: 'Arriba', item: `${top[0]} ${top[1].name.toLowerCase()}`, hex: top[1].hex, tipo: top[2] },
        { part: 'Abajo', item: `${bot[0]} ${bot[1].name.toLowerCase()}`, hex: bot[1].hex, tipo: bot[2] },
        { part: 'Zapatos', item: `${shoe[0]} ${shoe[1].name.toLowerCase()}`, hex: shoe[1].hex, tipo: shoe[2] },
      ],
    };
  }
  return OUTFITS.casual[0];
}

export default function Outfits() {
  const [mode, setMode] = useState('casual');
  const [gen, setGen] = useState(() => makeOutfit());
  const [n, setN] = useState(0);
  const spin = useRef(new Animated.Value(1)).current;

  const another = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.timing(spin, { toValue: 0, duration: 140, useNativeDriver: true }).start(() => {
      setGen(makeOutfit());
      setN((x) => x + 1);
      Animated.spring(spin, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 9 }).start();
    });
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <FadeIn>
        <Text style={T.label}>Ideas para vestir</Text>
        <Text style={T.h1}>Outfits</Text>
      </FadeIn>

      <FadeIn delay={60} style={{ marginTop: 16 }}><Vestidor /></FadeIn>

      <FadeIn delay={80} style={[card, { padding: 16, marginTop: 16, backgroundColor: C.panel, borderColor: C.panel }]}>
        <Text style={[T.label, { color: C.panelMuted }]}>Generador de outfits</Text>
        <Animated.View style={{ opacity: spin, transform: [{ scale: spin.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }}>
          <Text style={[T.h3, { color: C.panelText, marginTop: 4, marginBottom: 10 }]}>{gen.name}</Text>
          <ColorBar colors={gen.pieces.map((p) => p.hex)} height={16} />
          <View style={{ flexDirection: 'row', marginTop: 12, gap: 10 }}>
            <View style={{ backgroundColor: C.bg, borderRadius: 14, padding: 6 }}>
              <Muneco ropa={gen.ropa} height={200} />
            </View>
            <View style={{ flex: 1, gap: 8, justifyContent: 'center' }}>
              {gen.pieces.map((p, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ backgroundColor: C.bg, borderRadius: 10 }}><Prenda tipo={p.tipo} hex={p.hex} size={40} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: C.panelMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' }}>{p.part}</Text>
                    <Text style={{ color: C.panelText, fontSize: 14 }}>{p.item}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
          <Text style={{ color: C.panelMuted, fontSize: 13, marginTop: 10 }}>{gen.tip}</Text>
        </Animated.View>
        <Button title="✨ Otro outfit" kind="light" onPress={another} style={{ marginTop: 14 }} />
      </FadeIn>

      <View style={{ flexDirection: 'row', marginTop: 24 }}>
        <Chip label="Casual" active={mode === 'casual'} onPress={() => setMode('casual')} />
        <Chip label="Old Money" active={mode === 'oldmoney'} onPress={() => setMode('oldmoney')} />
      </View>

      {mode === 'oldmoney' ? (
        <FadeIn key="om-intro">
          <Text style={[T.body, { marginBottom: 14 }]}>
            Old Money es elegante pero tranquilo: ropa lisa, sin logos grandes, telas buenas y a tu medida. Verse "caro" sin que se note el esfuerzo.
          </Text>
        </FadeIn>
      ) : null}

      <View key={mode + n * 0}>
        {OUTFITS[mode].map((o, i) => <OutfitCard key={mode + i} o={o} delay={i * 80} />)}
      </View>
    </ScrollView>
  );
}
