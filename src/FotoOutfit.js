// 📸 ¿Qué llevo puesto? Foto del outfit → la IA reconoce tus prendas y las marca como usadas
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Easing, Image, Modal, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Text } from './ui';
import { tipoDe, baseDe, nombreTipo, disponibles } from './armario';
import { tomarFoto, achicar } from './fotos';
import { analizarLook, leerClave } from './ia';
import { dE } from './perfil';
import { MiniFoto } from './Nuevas';

const W = Dimensions.get('window').width;
const CATS = ['Encima', 'Arriba', 'Abajo', 'Zapatos', 'Accesorio'];
const NOMBRE_CAT = { Encima: 'Capa de encima', Arriba: 'Arriba', Abajo: 'Abajo', Zapatos: 'Zapatos', Accesorio: 'Accesorio' };

// Busca en tu armario la prenda que más se parece a la de la foto
export function emparejar(pieza, items, usados = new Set()) {
  const cat = CATS.includes(pieza.cat) ? pieza.cat : null;
  const bt = baseDe(pieza.tipo);
  const cand = items.filter((x) => (cat ? x.cat === cat : true) && !usados.has(x.id) && x.hex);
  const l = cand.map((x) => {
    const t = tipoDe(x);
    let s = 0;
    if (t === pieza.tipo) s += 4; else if (baseDe(t) === bt) s += 3;
    const d = dE(x.hex, pieza.hex);
    s += d < 10 ? 4 : d < 18 ? 3 : d < 28 ? 1.5 : d < 40 ? 0 : -2;
    if (cat === 'Accesorio' && baseDe(t) !== bt) s -= 5;
    return { x, s, d };
  }).sort((a, b) => b.s - a.s);
  return { mejor: l[0] && l[0].s >= 3 ? l[0].x : null, otros: l.slice(0, 8).map((o) => o.x) };
}

function Escaneo({ uri }) {
  const a = useRef(new Animated.Value(0)).current;
  const lado = W - 40;
  useEffect(() => { const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.timing(a, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.quad), useNativeDriver: true })])); l.start(); return () => l.stop(); }, []);
  return (
    <View style={{ width: lado, height: lado * 1.3, borderRadius: 18, overflow: 'hidden', marginTop: 14, backgroundColor: '#000' }}>
      <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, height: 3, backgroundColor: C.accent, shadowColor: C.accent, shadowOpacity: 1, shadowRadius: 10, elevation: 6, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [8, lado * 1.3 - 10] }) }] }} />
    </View>
  );
}

export function FotoOutfit({ visible, onClose, items, onMarcar }) {
  const [uri, setUri] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [filas, setFilas] = useState([]); // [{ pieza, sel, otros, abierto }]
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false);
  useEffect(() => { if (visible) { setUri(null); setFilas([]); setError(''); setListo(false); } }, [visible]);
  const base = disponibles(items);
  const foto = async (desde) => {
    setError('');
    if (!(await leerClave())) { setError('Para reconocer tus prendas, conecta la IA en la pestaña IA.'); return; }
    const u = await tomarFoto(desde);
    if (!u) return;
    setUri(u); setFilas([]); setListo(false); setCargando(true);
    try {
      const img = await achicar(u, 900, true);
      const d = await analizarLook(img.base64);
      const usados = new Set();
      const orden = [...d.piezas].sort((a, b) => CATS.indexOf(a.cat) - CATS.indexOf(b.cat));
      const f = orden.map((p) => { const m = emparejar(p, base, usados); if (m.mejor) usados.add(m.mejor.id); return { pieza: p, sel: m.mejor, otros: m.otros, abierto: false }; });
      setFilas(f);
      if (!f.length) setError('No vi ropa en la foto. Tómala de cuerpo completo, con buena luz.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) { setError('No pude reconocer la foto. Revisa tu internet e inténtalo otra vez.'); }
    setCargando(false);
  };
  const cambiar = (i, cambios) => setFilas(filas.map((f, j) => (j === i ? { ...f, ...cambios } : f)));
  const ids = filas.filter((f) => f.sel).map((f) => f.sel.id);
  const marcar = async () => {
    if (!ids.length) return;
    await onMarcar(ids, uri);
    setListo(true);
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>¿Qué llevo puesto?</Text></FadeIn>
        <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>Tómate una foto de cuerpo completo (en el espejo sirve). La IA reconoce qué prendas de tu armario llevas y las marca como usadas hoy, sin buscarlas una por una.</Text></FadeIn>
        {!uri || (!cargando && !filas.length) ? (
          <>
            <Button title="Foto en el espejo" onPress={() => foto('camara')} style={{ marginTop: 14 }} />
            <Button title="Selfie" kind="light" onPress={() => foto('selfie')} style={{ marginTop: 8 }} />
            <Button title="Elegir de la galería" kind="light" onPress={() => foto('galeria')} style={{ marginTop: 8 }} />
          </>
        ) : null}
        {error ? <Text style={[T.body, { color: C.bad, marginTop: 12 }]}>{error}</Text> : null}
        {cargando && uri ? (
          <View style={{ alignItems: 'center' }}>
            <Escaneo uri={uri} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}><ActivityIndicator color={C.accent} /><Text style={T.body}>Buscando tus prendas…</Text></View>
          </View>
        ) : null}
        {!cargando && filas.length ? (
          <>
            <FadeIn style={{ flexDirection: 'row', gap: 12, marginTop: 14, alignItems: 'center' }}>
              <Image source={{ uri }} style={{ width: 90, height: 120, borderRadius: 12, backgroundColor: C.chip }} />
              <Text style={[T.body, { flex: 1 }]}>Encontré {filas.filter((f) => f.sel).length} de {filas.length} prendas en tu armario. Revisa que sean las correctas: toca "Cambiar" si me equivoqué.</Text>
            </FadeIn>
            {filas.map((f, i) => (
              <FadeIn key={i} delay={i * 80} style={[card, { padding: 12, marginTop: 10 }]}>
                <Text style={T.label}>{NOMBRE_CAT[f.pieza.cat] || f.pieza.cat}: {f.pieza.nombre || nombreTipo(f.pieza.tipo)}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 }}>
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: f.pieza.hex, borderWidth: 1, borderColor: C.line }} />
                  <Text style={{ color: C.muted }}>→</Text>
                  {f.sel ? <MiniFoto it={f.sel} w={52} h={60} /> : <View style={{ width: 52, height: 60, borderRadius: 10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.line }} />}
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: f.sel ? C.ink : C.muted, fontWeight: '700' }} numberOfLines={2}>{f.sel ? f.sel.nombre || nombreTipo(tipoDe(f.sel)) : 'No está en tu armario'}</Text>
                    <View style={{ flexDirection: 'row', gap: 14, marginTop: 4 }}>
                      <Press onPress={() => cambiar(i, { abierto: !f.abierto })}><Text style={{ color: C.accent, fontWeight: '700', fontSize: 13 }}>{f.abierto ? 'Listo' : 'Cambiar'}</Text></Press>
                      {f.sel ? <Press onPress={() => cambiar(i, { sel: null, abierto: false })}><Text style={{ color: C.muted, fontSize: 13 }}>No es mía</Text></Press> : null}
                    </View>
                  </View>
                </View>
                {f.abierto ? (
                  <FadeIn>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
                      {(f.otros.length ? f.otros : base.filter((x) => x.cat === f.pieza.cat).slice(0, 12)).map((x) => (
                        <Press key={x.id} onPress={() => { Haptics.selectionAsync().catch(() => {}); cambiar(i, { sel: x, abierto: false }); }} style={{ marginRight: 8, borderRadius: 12, borderWidth: 2.5, borderColor: f.sel && f.sel.id === x.id ? C.ink : 'transparent', padding: 2 }}>
                          <MiniFoto it={x} w={58} h={66} />
                        </Press>
                      ))}
                    </ScrollView>
                  </FadeIn>
                ) : null}
              </FadeIn>
            ))}
            {listo ? (
              <FadeIn style={[card, { padding: 16, marginTop: 14, borderWidth: 2, borderColor: C.good }]}>
                <Text style={{ color: C.good, fontWeight: '800', fontSize: 18 }}>Listo: anotado en tu diario</Text>
                <Text style={[T.body, { marginTop: 4 }]}>La foto también quedó guardada en tu álbum de hoy.</Text>
                <Button title="Cerrar" onPress={onClose} style={{ marginTop: 10 }} />
              </FadeIn>
            ) : (
              <>
                <Button title={ids.length ? `Marcar ${ids.length} ${ids.length === 1 ? 'prenda' : 'prendas'} como usadas hoy` : 'Elige al menos una prenda'} disabled={!ids.length} onPress={marcar} style={{ marginTop: 14 }} />
                <Button title="Tomar otra foto" kind="light" onPress={() => { setUri(null); setFilas([]); }} style={{ marginTop: 8 }} />
              </>
            )}
          </>
        ) : null}
      </ScrollView>
    </Modal>
  );
}
