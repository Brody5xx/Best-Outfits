import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from '../theme';
import { FadeIn, Chip, Button, Text } from '../ui';
import { tomarFoto, achicar } from '../fotos';
import { analizarFoto, MODOS, SIN_CLAVE } from '../ia';
import ClaveIA from '../ClaveIA';

function Pensando() {
  const dots = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];
  const colors = ['#6B6B2E', '#6D1A2A', '#B5835A'];
  useEffect(() => {
    const anims = dots.map((d, i) =>
      Animated.loop(Animated.sequence([
        Animated.delay(i * 160),
        Animated.timing(d, { toValue: 1, duration: 380, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(d, { toValue: 0, duration: 380, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.delay((2 - i) * 160),
      ])));
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, []);
  return (
    <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center', paddingVertical: 18 }}>
      {dots.map((d, i) => (
        <Animated.View key={i} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: colors[i], transform: [{ translateY: d.interpolate({ inputRange: [0, 1], outputRange: [0, -12] }) }] }} />
      ))}
    </View>
  );
}

function Resultado({ texto }) {
  const lines = texto.split('\n').filter((l) => l.trim());
  return (
    <View style={{ gap: 10 }}>
      {lines.map((l, i) => {
        const m = l.match(/^([A-ZÁÉÍÓÚÑ¿?\s]{3,25}):\s*(.*)$/);
        const malo = /NO ES|NO LA COMPRES/i.test(l);
        const bueno = /S[ÍI] ES|CÓMPRALA/i.test(l) && !malo;
        return (
          <FadeIn key={i} delay={i * 90}>
            {m ? (
              <View>
                <Text style={T.label}>{m[1].trim()}</Text>
                <Text style={[T.body, { color: bueno ? C.good : malo ? C.bad : C.ink, fontWeight: bueno || malo ? '700' : '400', fontSize: 16 }]}>{m[2]}</Text>
              </View>
            ) : (
              <Text style={T.body}>{l}</Text>
            )}
          </FadeIn>
        );
      })}
    </View>
  );
}

export default function Analizar() {
  const [modo, setModo] = useState('prenda');
  const [foto, setFoto] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [res, setRes] = useState('');
  const [err, setErr] = useState('');
  const [k, setK] = useState(0);

  const elegir = async (desde) => {
    const uri = await tomarFoto(desde);
    if (uri) { setFoto(uri); setRes(''); setErr(''); }
  };

  const analizar = async () => {
    if (!foto || cargando) return;
    setCargando(true); setRes(''); setErr('');
    try {
      const img = await achicar(foto, 640, true);
      const t = await analizarFoto(img.base64, modo);
      setRes(t);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      setErr(e.message === SIN_CLAVE ? '' : e.message || 'Algo salió mal.');
      if (e.message === SIN_CLAVE) setK((x) => x + 1);
    } finally {
      setCargando(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <FadeIn>
        <Text style={T.label}>Inteligencia artificial</Text>
        <Text style={T.h1}>¿Me queda este color?</Text>
        <Text style={[T.body, { marginTop: 8 }]}>Toma una foto de una prenda o de tu outfit y la IA te dice si va con tu paleta y cómo combinarlo.</Text>
      </FadeIn>

      <ClaveIA key={'c' + k} compacto={k === 0} />

      <FadeIn delay={80} style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 16 }}>
        {Object.keys(MODOS).map((k) => <Chip key={k} label={MODOS[k].label} active={modo === k} onPress={() => { setModo(k); setRes(''); }} />)}
      </FadeIn>

      <FadeIn delay={140} style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
        <Button title="📷 Cámara" onPress={() => elegir('camara')} style={{ flex: 1 }} />
        <Button title="🖼️ Galería" kind="light" onPress={() => elegir('galeria')} style={{ flex: 1 }} />
      </FadeIn>

      {foto ? (
        <FadeIn key={foto} style={[card, { marginTop: 18, overflow: 'hidden' }]}>
          <Image source={{ uri: foto }} style={{ width: '100%', aspectRatio: 1 }} resizeMode="cover" />
          <View style={{ padding: 16 }}>
            {cargando ? (
              <View>
                <Pensando />
                <Text style={[T.small, { textAlign: 'center' }]}>Analizando colores…</Text>
              </View>
            ) : res ? (
              <Resultado texto={res} />
            ) : (
              <Button title="✨ Analizar con IA" onPress={analizar} />
            )}
            {err ? <Text style={{ color: C.bad, marginTop: 10, fontWeight: '600' }}>{err}</Text> : null}
            {res && !cargando ? <Button title="Analizar otra vez" kind="light" onPress={analizar} style={{ marginTop: 14 }} /> : null}
            {err && !cargando ? <Button title="Intentar de nuevo" onPress={analizar} style={{ marginTop: 10 }} /> : null}
          </View>
        </FadeIn>
      ) : (
        <FadeIn delay={200} style={[card, { marginTop: 18, padding: 24, alignItems: 'center' }]}>
          <Text style={{ fontSize: 44 }}>👕</Text>
          <Text style={[T.small, { textAlign: 'center', marginTop: 8 }]}>Consejo: toma la foto con luz de día y la prenda sobre un fondo liso. Así la IA ve el color real.</Text>
        </FadeIn>
      )}
    </ScrollView>
  );
}
