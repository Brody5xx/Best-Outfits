// Revisar colores de mi armario: vuelve a medir con la foto el color de las prendas que ya tienes
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Modal, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { Button, FadeIn, Text } from './ui';
import { leer, guardar, nombreTipo, tipoDe } from './armario';
import { coloresDeFoto, aLab } from './ColorReal';
import { FotoEstudio } from './Catalogo';

const K_REV = 'colores:revisados';
const lab = (h) => aLab(...[1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)));
const dif = (a, b) => { try { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); } catch (e) { return 0; } };

export function RevisarColores({ visible, onClose, items, onCambiar }) {
  const [fase, setFase] = useState('inicio');
  const [hechas, setHechas] = useState(0);
  const [dudas, setDudas] = useState([]);
  const [resueltas, setResueltas] = useState({});
  const parar = useRef(false);
  const barra = useRef(new Animated.Value(0)).current;
  const conFoto = items.filter((x) => x.uri);
  useEffect(() => { if (visible) { setFase('inicio'); setHechas(0); setDudas([]); setResueltas({}); parar.current = false; barra.setValue(0); } else parar.current = true; }, [visible]);
  const empezar = async () => {
    setFase('midiendo');
    const vistos = await leer(K_REV, {});
    const out = [];
    for (let i = 0; i < conFoto.length; i++) {
      if (parar.current) return;
      const x = conFoto[i];
      try {
        const l = await coloresDeFoto(x.uri);
        const d = l[0] ? dif(x.hex, l[0].hex) : 0;
        if (l[0] && d > 16 && vistos[x.id] !== x.hex) out.push({ x, l, d });
      } catch (e) {}
      setHechas(i + 1);
      Animated.timing(barra, { toValue: (i + 1) / conFoto.length, duration: 180, useNativeDriver: false }).start();
    }
    out.sort((a, b) => b.d - a.d);
    setDudas(out); setFase('lista');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  const cambiar = (u) => {
    const c = u.l[0];
    onCambiar(u.x.id, { hex: c.hex, L: c.L, color: c.name, other: c.tipo === 'evitar', colores: u.l.map((y) => ({ name: y.name, hex: y.hex, tipo: y.tipo, pct: y.pct })) });
    setResueltas((r) => ({ ...r, [u.x.id]: 'cambiado' }));
    Haptics.selectionAsync().catch(() => {});
  };
  const dejar = async (u) => {
    const v = await leer(K_REV, {}); v[u.x.id] = u.x.hex; await guardar(K_REV, v);
    setResueltas((r) => ({ ...r, [u.x.id]: 'dejado' }));
  };
  const pendientes = dudas.filter((u) => !resueltas[u.x.id]);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>Revisar mis colores</Text></FadeIn>
        <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>Vuelvo a medir el color de cada prenda con su foto. Si el color guardado no coincide, te enseño los dos y tú decides. Se hace en tu teléfono, sin internet.</Text></FadeIn>
        {fase === 'inicio' ? (
          <FadeIn delay={120} style={[card, { padding: 16, marginTop: 16 }]}>
            <Text style={T.h3}>{conFoto.length} prendas con foto</Text>
            <Text style={[T.small, { marginTop: 4 }]}>Tarda unos segundos por cada 10 prendas.</Text>
            <Button title="Revisar colores" onPress={empezar} style={{ marginTop: 12 }} disabled={!conFoto.length} />
          </FadeIn>
        ) : null}
        {fase === 'midiendo' ? (
          <FadeIn style={[card, { padding: 16, marginTop: 16 }]}>
            <Text style={T.h3}>Midiendo… {hechas} de {conFoto.length}</Text>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: C.chip, marginTop: 10, overflow: 'hidden' }}>
              <Animated.View style={{ height: 6, borderRadius: 3, backgroundColor: C.accent, width: barra.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
            </View>
          </FadeIn>
        ) : null}
        {fase === 'lista' ? (
          <View>
            <FadeIn style={[card, { padding: 16, marginTop: 16 }]}>
              <Text style={T.h3}>{dudas.length ? `${dudas.length} ${dudas.length === 1 ? 'prenda tiene' : 'prendas tienen'} un color distinto al medido` : 'Todos tus colores están bien'}</Text>
              <Text style={[T.small, { marginTop: 4 }]}>{dudas.length ? 'A la izquierda, el color que tenía guardado; a la derecha, el que medí en la foto.' : 'El color guardado de cada prenda coincide con su foto.'}</Text>
              {pendientes.length > 1 ? <Button title={`Usar el color medido en las ${pendientes.length}`} onPress={() => pendientes.forEach(cambiar)} style={{ marginTop: 12 }} /> : null}
            </FadeIn>
            {dudas.map((u, i) => {
              const r = resueltas[u.x.id];
              return (
                <FadeIn key={u.x.id} delay={Math.min(i, 10) * 60} style={[card, { padding: 14, marginTop: 12, opacity: r ? 0.55 : 1 }]}>
                  <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                    <FotoEstudio it={u.x} w={64} h={74} r={12} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '700', color: C.ink }} numberOfLines={1}>{u.x.nombre || nombreTipo(tipoDe(u.x))}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                        <View style={{ alignItems: 'center' }}><View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: u.x.hex, borderWidth: 1, borderColor: C.line }} /><Text style={{ fontSize: 10.5, color: C.muted, marginTop: 2 }} numberOfLines={1}>{u.x.color || 'Antes'}</Text></View>
                        <Text style={{ color: C.muted, fontSize: 18 }}>→</Text>
                        <View style={{ alignItems: 'center' }}><View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: u.l[0].hex, borderWidth: 2, borderColor: C.accent }} /><Text style={{ fontSize: 10.5, color: C.ink, fontWeight: '700', marginTop: 2 }} numberOfLines={1}>{u.l[0].name}</Text></View>
                        {u.l.slice(1, 3).map((c) => <View key={c.hex} style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: c.hex, borderWidth: 1, borderColor: C.line }} />)}
                      </View>
                    </View>
                  </View>
                  {r ? <Text style={[T.small, { marginTop: 8 }]}>{r === 'cambiado' ? 'Listo: ahora usa el color medido.' : 'Lo dejaste como estaba.'}</Text> : (
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                      <Button title="Usar el medido" onPress={() => cambiar(u)} style={{ flex: 1, paddingHorizontal: 8 }} />
                      <Button title="Dejar el mío" kind="light" onPress={() => dejar(u)} style={{ flex: 1, paddingHorizontal: 8 }} />
                    </View>
                  )}
                </FadeIn>
              );
            })}
            <Text style={[T.small, { marginTop: 14 }]}>Si una foto tiene mala luz, el color medido también puede fallar. En ese caso, abre la prenda, toca Editar y toca la tela en la foto.</Text>
          </View>
        ) : null}
      </ScrollView>
    </Modal>
  );
}
