import React, { useRef, useState } from 'react';
import { Animated, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from '../theme';
import { FadeIn, Press, Button, Muneco, Prenda, Text } from '../ui';
import { LECCIONES, COL } from '../data';

function Ejemplo({ e, delay, solo }) {
  return (
    <FadeIn delay={delay} style={[card, { flex: 1, padding: 10, alignItems: 'center', borderColor: e.ok ? '#9FB89F' : '#D9A3A3', backgroundColor: e.ok ? '#F4F8F1' : '#FBF1EF' }]}>
      <View style={{ position: 'absolute', top: 8, right: 8, width: 30, height: 30, borderRadius: 15, backgroundColor: e.ok ? C.good : C.bad, alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
        <Text selectable={false} style={{ color: C.white, fontWeight: '700', fontSize: 16 }}>{e.ok ? '✓' : '✕'}</Text>
      </View>
      <Muneco ropa={e.ropa} height={solo ? 280 : 230} />
      <Text style={{ fontSize: 13, color: C.ink, textAlign: 'center', marginTop: 6, fontWeight: '600' }}>{e.ok ? 'Así sí' : 'Así no'}</Text>
      <Text style={[T.small, { textAlign: 'center', marginTop: 2 }]}>{e.texto}</Text>
    </FadeIn>
  );
}

// Dibujo con etiquetas para la lección 1
function Partes() {
  const etiquetas = [
    { t: 'ARRIBA', s: 'camisa, polo, camiseta', top: 70 },
    { t: 'ABAJO', s: 'pantalón, jeans, shorts', top: 170 },
    { t: 'ZAPATOS', s: 'mocasines, tenis, botas', top: 250 },
  ];
  return (
    <FadeIn style={[card, { flexDirection: 'row', padding: 12, alignItems: 'flex-start' }]}>
      <Muneco ropa={LECCIONES[0].ejemplos[0].ropa} height={290} />
      <View style={{ flex: 1, height: 290 }}>
        {etiquetas.map((e) => (
          <View key={e.t} style={{ position: 'absolute', top: e.top - 20, left: 0, right: 0, flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 18, height: 2, backgroundColor: C.accent }} />
            <View style={{ marginLeft: 6, flex: 1 }}>
              <Text style={{ fontWeight: '700', color: C.accent, fontSize: 15 }}>{e.t}</Text>
              <Text style={T.small}>{e.s}</Text>
            </View>
          </View>
        ))}
      </View>
    </FadeIn>
  );
}

export default function Aprende() {
  const [i, setI] = useState(0);
  const anim = useRef(new Animated.Value(1)).current;
  const scroll = useRef(null);
  const L = LECCIONES[i];

  const ir = (n) => {
    if (n < 0 || n >= LECCIONES.length) return;
    Haptics.selectionAsync().catch(() => {});
    Animated.timing(anim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      setI(n);
      scroll.current?.scrollTo({ y: 0, animated: false });
      Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 6 }).start();
    });
  };

  return (
    <ScrollView ref={scroll} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <FadeIn>
        <Text style={T.label}>Aprende a vestirte</Text>
        <Text style={T.h1}>Clase {i + 1} de {LECCIONES.length}</Text>
      </FadeIn>

      <View style={{ flexDirection: 'row', gap: 5, marginTop: 12 }}>
        {LECCIONES.map((_, k) => (
          <Press key={k} onPress={() => ir(k)} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: k <= i ? C.accent : C.chip }}><View /></Press>
        ))}
      </View>

      <Animated.View style={{ opacity: anim, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}>
        <Text style={[T.h2, { marginTop: 18 }]}>{L.titulo}</Text>
        <View style={[card, { padding: 14, marginTop: 10, backgroundColor: '#FFF7E6', borderColor: '#EED9B0', flexDirection: 'row', gap: 10 }]}>
          <Text style={{ fontSize: 24 }}>💡</Text>
          <Text style={[T.body, { flex: 1, color: C.ink }]}>{L.nino}</Text>
        </View>

        <View style={{ marginTop: 14 }}>
          {i === 0 ? (
            <Partes />
          ) : (
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {L.ejemplos.map((e, k) => <Ejemplo key={i + '-' + k} e={e} delay={k * 120} solo={L.ejemplos.length === 1} />)}
            </View>
          )}
        </View>

        <Text style={[T.h3, { marginTop: 20 }]}>Paso a paso</Text>
        {L.pasos.map((p, k) => (
          <FadeIn key={i + 'p' + k} delay={200 + k * 80} style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
              <Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 13 }}>{k + 1}</Text>
            </View>
            <Text style={[T.body, { flex: 1, color: C.ink }]}>{p.replace(/^\d\.\s*/, '')}</Text>
          </FadeIn>
        ))}
      </Animated.View>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
        <Button title="← Anterior" kind="light" onPress={() => ir(i - 1)} disabled={i === 0} style={{ flex: 1 }} />
        <Button title={i === LECCIONES.length - 1 ? '¡Terminaste! 🎉' : 'Siguiente →'} onPress={() => ir(i === LECCIONES.length - 1 ? 0 : i + 1)} style={{ flex: 1 }} />
      </View>

      <FadeIn delay={300} style={[card, { padding: 16, marginTop: 24 }]}>
        <Text style={T.h3}>Tu ropa, prenda por prenda</Text>
        <Text style={[T.small, { marginTop: 4 }]}>Así se llaman y así se ven las prendas de las que hablamos.</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
          {[
            ['camiseta', COL.oliva, 'Camiseta'], ['polo', COL.crema, 'Polo de punto'], ['oxford', COL.hueso, 'Camisa Oxford'], ['lino', COL.crema, 'Camisa de lino'],
            ['sueter', COL.camel, 'Suéter'], ['quarterzip', COL.bosque, 'Quarter-zip'], ['overshirt', COL.vino, 'Overshirt'], ['blazer', COL.marino, 'Blazer'],
            ['chino', COL.marino, 'Chino'], ['jeans', COL.jean, 'Jeans'], ['shorts', COL.crema, 'Shorts'], ['mocasines', COL.choco, 'Mocasines'],
            ['tenis', COL.crema, 'Tenis de piel'], ['botas', COL.choco, 'Botas Chelsea'], ['cinturon', COL.choco, 'Cinturón'], ['reloj', COL.choco, 'Reloj'],
          ].map(([t, c, n]) => (
            <View key={n} style={{ width: '25%', alignItems: 'center', marginBottom: 10 }}>
              <Prenda tipo={t} hex={c.hex} size={62} />
              <Text style={{ fontSize: 11, color: C.ink, textAlign: 'center' }}>{n}</Text>
            </View>
          ))}
        </View>
      </FadeIn>
    </ScrollView>
  );
}
