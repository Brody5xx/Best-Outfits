// 🪞 Probador de colores: pone una "tela" de color debajo de tu cara, como hacen los asesores de imagen
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, Modal, ScrollView, View } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Text } from './ui';
import { tomarFoto } from './fotos';
import { COLORES, TIPO_COLOR } from './data';
import { sombra, luzColor } from './dibujos';
import { setPantalla } from './contexto';

const K = 'probador:foto';
const W = Dimensions.get('window').width - 40;

function Tela({ hex, alto, ancho, y, id }) {
  // forma de camiseta con cuello redondo que cubre la parte de abajo de la foto
  const w = 100, cx = 50, cuello = 9 * ancho, hombro = 22 * ancho;
  const d = `M0 ${100} L0 ${y + 18} Q${cx - hombro - 10} ${y + 6} ${cx - cuello - 6} ${y} Q${cx} ${y + 13} ${cx + cuello + 6} ${y} Q${cx + hombro + 10} ${y + 6} ${w} ${y + 18} L${w} 100 Z`;
  return (
    <Svg width={W} height={alto} viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0 }}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0.3">
          <Stop offset="0" stopColor={luzColor(hex, 0.14)} />
          <Stop offset="0.5" stopColor={hex} />
          <Stop offset="1" stopColor={sombra(hex, 0.18)} />
        </LinearGradient>
      </Defs>
      <Path d={d} fill={`url(#${id})`} stroke={sombra(hex, 0.35)} strokeWidth={0.4} />
    </Svg>
  );
}

function Vista({ foto, color, y, ancho, alto, id, titulo }) {
  return (
    <View style={{ flex: 1 }}>
      <View style={{ width: '100%', height: alto, borderRadius: 14, overflow: 'hidden', backgroundColor: C.chip }}>
        <Image source={{ uri: foto }} style={{ width: '100%', height: alto }} resizeMode="cover" />
        {color ? <Tela hex={color.hex} alto={alto} ancho={ancho} y={y} id={id} /> : null}
      </View>
      {color ? (
        <View style={{ marginTop: 6 }}>
          {titulo ? <Text style={T.label}>{titulo}</Text> : null}
          <Text style={{ fontWeight: '700', color: C.ink }}>{color.name}</Text>
          <Text style={{ fontSize: 12, color: color.tipo === 'evitar' ? C.bad : color.tipo === 'neutro' ? C.warn : C.good }}>{TIPO_COLOR[color.tipo]}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function Probador({ visible, onClose }) {
  const [foto, setFoto] = useState(null);
  const [a, setA] = useState(null);
  const [b, setB] = useState(null);
  const [comparar, setComparar] = useState(false);
  const [lado, setLado] = useState('a');
  const [y, setY] = useState(62);
  const [ancho, setAncho] = useState(1);
  const pop = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible) return;
    AsyncStorage.getItem(K).then((u) => u && setFoto(u)).catch(() => {});
    const crema = COLORES.find((c) => c.name === 'Crema');
    setA(crema); setB(COLORES.find((c) => c.name === 'Gris ceniza'));
  }, [visible]);
  useEffect(() => {
    if (visible && a) setPantalla('Paleta › Probador de colores', comparar ? `Comparando ${a.name} (${a.tipo}) vs ${b?.name} (${b?.tipo}) debajo de su cara` : `Probando ${a.name} (${a.tipo}) debajo de su cara`, foto);
  }, [a, b, comparar, visible]);

  const nuevaFoto = async (desde) => {
    const u = await tomarFoto(desde);
    if (u) { setFoto(u); AsyncStorage.setItem(K, u).catch(() => {}); }
  };
  const elegir = (c) => {
    Haptics.selectionAsync().catch(() => {});
    pop.setValue(0.96);
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 8 }).start();
    if (comparar && lado === 'b') setB(c); else setA(c);
  };

  const alto = comparar ? W * 0.8 : W * 1.15;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 46, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 12 }]}>🪞 Pruébate los colores</Text>
        <Text style={T.body}>Así lo hacen los asesores de imagen: ponen telas de colores debajo de tu cara. Mira cuál te ilumina la piel y cuál te hace ver cansado.</Text>
        {!foto ? (
          <FadeIn style={[card, { padding: 18, marginTop: 14, alignItems: 'center' }]}>
            <Text style={{ fontSize: 44 }}>🤳</Text>
            <Text style={[T.body, { textAlign: 'center', marginTop: 6 }]}>Tómate una selfie de frente, con luz de día y fondo claro. Que se vea tu cara y el cuello.</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, alignSelf: 'stretch' }}>
              <Button title="🤳 Selfie" onPress={() => nuevaFoto('selfie')} style={{ flex: 1 }} />
              <Button title="🖼️ Galería" kind="light" onPress={() => nuevaFoto('galeria')} style={{ flex: 1 }} />
            </View>
          </FadeIn>
        ) : (
          <>
            <View style={{ flexDirection: 'row', marginTop: 12, flexWrap: 'wrap' }}>
              <Chip label="Un color" active={!comparar} onPress={() => setComparar(false)} />
              <Chip label="⚖️ Comparar 2" active={comparar} onPress={() => { setComparar(true); setLado('b'); }} />
            </View>
            <Animated.View style={{ flexDirection: 'row', gap: 10, transform: [{ scale: pop }] }}>
              <Vista foto={foto} color={a} y={y} ancho={ancho} alto={alto} id="ta" titulo={comparar ? 'A' : ''} />
              {comparar ? <Vista foto={foto} color={b} y={y} ancho={ancho} alto={alto} id="tb" titulo="B" /> : null}
            </Animated.View>
            {comparar ? (
              <View style={{ flexDirection: 'row', marginTop: 10 }}>
                <Chip label="Cambiar A" active={lado === 'a'} onPress={() => setLado('a')} />
                <Chip label="Cambiar B" active={lado === 'b'} onPress={() => setLado('b')} />
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <Chip label="▲ Subir" onPress={() => setY(Math.max(20, y - 4))} />
              <Chip label="▼ Bajar" onPress={() => setY(Math.min(90, y + 4))} />
              <Chip label="↔ Más ancho" onPress={() => setAncho(Math.min(1.8, ancho + 0.15))} />
              <Chip label="↔ Más angosto" onPress={() => setAncho(Math.max(0.5, ancho - 0.15))} />
            </View>
            <Text style={T.small}>Mueve la tela hasta que quede justo debajo de tu barbilla, como una camiseta.</Text>
            {[['De tu paleta', 'paleta'], ['Sirven', 'neutro'], ['⚠️ Evitar (compáralos para ver la diferencia)', 'evitar']].map(([t, k]) => (
              <View key={k} style={{ marginTop: 12 }}>
                <Text style={[T.label, { color: k === 'evitar' ? C.bad : C.muted }]}>{t}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
                  {COLORES.filter((c) => c.tipo === k).map((c) => {
                    const sel = (comparar && lado === 'b' ? b : a)?.hex === c.hex;
                    return (
                      <Press key={c.name} onPress={() => elegir(c)} style={{ width: 42, height: 42, borderRadius: 21, marginRight: 8, backgroundColor: c.hex, borderWidth: sel ? 3 : k === 'evitar' ? 3 : 1, borderColor: sel ? C.ink : k === 'evitar' ? '#D32F2F' : C.line }}><View /></Press>
                    );
                  })}
                </ScrollView>
              </View>
            ))}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <Button title="🤳 Otra selfie" kind="light" onPress={() => nuevaFoto('selfie')} style={{ flex: 1 }} />
              <Button title="🖼️ Galería" kind="light" onPress={() => nuevaFoto('galeria')} style={{ flex: 1 }} />
            </View>
            <Text style={[T.small, { marginTop: 10 }]}>💡 Fíjate en: ojeras, manchas y brillo de la piel. Con tu color ideal la piel se ve más pareja y con luz. Toca 👩‍🎨 y tu estilista te dice cuál te queda mejor.</Text>
          </>
        )}
      </ScrollView>
    </Modal>
  );
}
