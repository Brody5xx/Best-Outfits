import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Image, Modal, Pressable, ScrollView, TextInput, View, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { C, T, card } from '../theme';
import { FadeIn, Press, Chip, Button, ColorBar, Text } from '../ui';
import { CATS, WARDROBE_COLORS } from '../data';
import { tomarFoto, guardarFoto, borrarFoto } from '../fotos';

const KEY = 'armario:items';
const W = Dimensions.get('window').width;
const CELL = (W - 40 - 20) / 3;
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// Arma el mejor outfit con la ropa que tienes
function armar(items) {
  const tops = items.filter((i) => i.cat === 'Arriba');
  const layers = items.filter((i) => i.cat === 'Encima');
  const bots = items.filter((i) => i.cat === 'Abajo');
  const shoes = items.filter((i) => i.cat === 'Zapatos');
  const arriba = tops.length ? tops : layers;
  if (!arriba.length || !bots.length || !shoes.length) return null;
  const opciones = [];
  arriba.forEach((t) => bots.forEach((b) => shoes.forEach((s) => {
    const colors = new Set([t.hex, b.hex, s.hex]);
    if (colors.size > 3) return;
    let score = Math.min(60, Math.abs(t.L - b.L));
    if (t.other) score -= 30;
    if (b.other) score -= 10;
    if (t.hex === b.hex) score -= 25;
    score += Math.random() * 15;
    opciones.push({ score, t, b, s });
  })));
  if (!opciones.length) return null;
  opciones.sort((a, b) => b.score - a.score);
  const o = pick(opciones.slice(0, 5));
  const piezas = [o.t, o.b, o.s];
  if (tops.length && layers.length && Math.random() < 0.5) {
    const capa = layers.find((l) => new Set([...piezas.map((p) => p.hex), l.hex]).size <= 3);
    if (capa) piezas.unshift(capa);
  }
  const razon = o.t.other
    ? 'Ojo: la prenda de arriba no es de tu paleta. Úsala con abrigo o lejos de la cara.'
    : o.t.L > o.b.L ? 'Claro arriba y oscuro abajo: ilumina tu cara.' : 'Oscuro arriba, claro abajo: un contraste que te favorece.';
  return { piezas, razon };
}

function Hoja({ visible, onClose, onSave }) {
  const [uri, setUri] = useState(null);
  const [cat, setCat] = useState('Arriba');
  const [col, setCol] = useState(null);
  const [nombre, setNombre] = useState('');
  const [guardando, setGuardando] = useState(false);
  const y = useRef(new Animated.Value(600)).current;

  useEffect(() => {
    if (visible) {
      setUri(null); setCat('Arriba'); setCol(null); setNombre('');
      y.setValue(600);
      Animated.spring(y, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 4 }).start();
    }
  }, [visible]);

  const foto = async (desde) => { const u = await tomarFoto(desde); if (u) setUri(u); };

  const guardar = async () => {
    if (!uri) { Alert.alert('Falta la foto', 'Toma o elige una foto de la prenda.'); return; }
    if (!col) { Alert.alert('Falta el color', 'Elige el color que más se parece.'); return; }
    setGuardando(true);
    try {
      const id = Date.now().toString(36);
      const saved = await guardarFoto(uri, id);
      await onSave({ id, uri: saved, cat, hex: col.hex, L: col.L, color: col.name, other: !!col.other, nombre: nombre.trim() });
      onClose();
    } catch (e) {
      Alert.alert('Ups', 'No se pudo guardar la foto.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(30,20,14,0.5)' }} onPress={onClose} />
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '90%', backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, transform: [{ translateY: y }] }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: 12 }} />
          <Text style={T.h2}>Agregar prenda</Text>

          {uri ? (
            <Press onPress={() => foto('galeria')} style={{ marginTop: 14 }}>
              <Image source={{ uri }} style={{ width: '100%', aspectRatio: 1, borderRadius: 16 }} />
            </Press>
          ) : (
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <Button title="📷 Cámara" onPress={() => foto('camara')} style={{ flex: 1 }} />
              <Button title="🖼️ Galería" kind="light" onPress={() => foto('galeria')} style={{ flex: 1 }} />
            </View>
          )}

          <Text style={[T.label, { marginTop: 18, marginBottom: 8 }]}>¿Qué es?</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {CATS.map((c) => <Chip key={c} label={c} active={cat === c} onPress={() => setCat(c)} />)}
          </View>

          <Text style={[T.label, { marginTop: 10, marginBottom: 8 }]}>¿De qué color es?</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {WARDROBE_COLORS.map((c) => (
              <Press key={c.name} onPress={() => setCol(c)} style={{ alignItems: 'center', width: 62 }}>
                <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: c.hex, borderWidth: col === c ? 3 : 1, borderColor: col === c ? C.ink : C.line, alignItems: 'center', justifyContent: 'center' }}>
                  {c.other ? <Text selectable={false} style={{ fontWeight: '700', color: C.ink }}>?</Text> : null}
                </View>
                <Text selectable={false} numberOfLines={2} style={{ fontSize: 10, textAlign: 'center', color: C.muted, marginTop: 3 }}>{c.name.split(' /')[0]}</Text>
              </Press>
            ))}
          </View>

          <Text style={[T.label, { marginTop: 16, marginBottom: 8 }]}>Nombre (opcional)</Text>
          <TextInput value={nombre} onChangeText={setNombre} placeholder="Ej: Polo de punto" placeholderTextColor="#A8998A"
            style={{ backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, fontSize: 15, color: C.ink }} />

          <Button title={guardando ? 'Guardando…' : 'Guardar en mi armario'} onPress={guardar} disabled={guardando} style={{ marginTop: 18 }} />
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

export default function Armario() {
  const [items, setItems] = useState([]);
  const [filtro, setFiltro] = useState('Todo');
  const [hoja, setHoja] = useState(false);
  const [outfit, setOutfit] = useState(null);
  const pop = useRef(new Animated.Value(0)).current;

  useEffect(() => { AsyncStorage.getItem(KEY).then((t) => t && setItems(JSON.parse(t))).catch(() => {}); }, []);

  const guardarLista = async (lista) => { setItems(lista); await AsyncStorage.setItem(KEY, JSON.stringify(lista)); };
  const agregar = (it) => guardarLista([it, ...items]);
  const borrar = (it) => Alert.alert('Borrar prenda', '¿Quieres quitar esta prenda de tu armario?', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Borrar', style: 'destructive', onPress: () => { borrarFoto(it.uri); guardarLista(items.filter((x) => x.id !== it.id)); setOutfit(null); } },
  ]);

  const generar = () => {
    const o = armar(items);
    if (!o) {
      Alert.alert('Faltan prendas', 'Para armar un outfit necesito al menos una prenda de Arriba (o Encima), una de Abajo y unos Zapatos.');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setOutfit(o);
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 10 }).start();
  };

  const lista = filtro === 'Todo' ? items : items.filter((i) => i.cat === filtro);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 110 }}>
        <FadeIn>
          <Text style={T.label}>{items.length} prenda{items.length === 1 ? '' : 's'}</Text>
          <Text style={T.h1}>Mi armario</Text>
        </FadeIn>

        <FadeIn delay={80}>
          <Button title="✨ Armar outfit con mi ropa" onPress={generar} style={{ marginTop: 14 }} />
        </FadeIn>

        {outfit ? (
          <Animated.View style={[card, { padding: 14, marginTop: 14, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }]}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {outfit.piezas.map((p) => (
                <View key={p.id} style={{ flex: 1 }}>
                  <Image source={{ uri: p.uri }} style={{ width: '100%', aspectRatio: 0.8, borderRadius: 12 }} />
                  <Text style={[T.small, { marginTop: 4 }]} numberOfLines={1}>{p.nombre || p.cat}</Text>
                </View>
              ))}
            </View>
            <View style={{ marginTop: 10 }}><ColorBar colors={outfit.piezas.map((p) => p.hex)} /></View>
            <Text style={[T.body, { marginTop: 8 }]}>{outfit.razon}</Text>
            <Button title="Otro" kind="light" onPress={generar} style={{ marginTop: 10 }} />
          </Animated.View>
        ) : null}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 18 }}>
          {['Todo', ...CATS].map((c) => <Chip key={c} label={c} active={filtro === c} onPress={() => setFiltro(c)} />)}
        </ScrollView>

        {lista.length === 0 ? (
          <FadeIn style={[card, { padding: 24, alignItems: 'center', marginTop: 8 }]}>
            <Text style={{ fontSize: 44 }}>🧺</Text>
            <Text style={[T.body, { textAlign: 'center', marginTop: 6 }]}>
              {items.length ? 'No tienes prendas en esta categoría.' : 'Tu armario está vacío. Toca el botón + para agregar tu primera prenda.'}
            </Text>
          </FadeIn>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
            {lista.map((it, i) => (
              <FadeIn key={it.id} delay={Math.min(i, 12) * 40}>
                <Press onLongPress={() => borrar(it)} onPress={() => Alert.alert(it.nombre || it.cat, `${it.cat} · ${it.color}${it.other ? '\nNo es de tu paleta: mejor lejos de la cara.' : '\n¡Es de tu paleta!'}\n\nMantén presionado para borrarla.`)}
                  style={{ width: CELL }}>
                  <Image source={{ uri: it.uri }} style={{ width: CELL, height: CELL * 1.2, borderRadius: 12, backgroundColor: C.chip }} />
                  <View style={{ position: 'absolute', top: 6, right: 6, width: 18, height: 18, borderRadius: 9, backgroundColor: it.hex, borderWidth: 2, borderColor: C.white }} />
                  <Text selectable={false} style={[T.small, { marginTop: 3 }]} numberOfLines={1}>{it.nombre || it.cat}</Text>
                </Press>
              </FadeIn>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={{ position: 'absolute', right: 20, bottom: 20 }}>
        <Press onPress={() => setHoja(true)} style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', elevation: 6 }}>
          <Text selectable={false} style={{ color: C.white, fontSize: 34, lineHeight: 38 }}>+</Text>
        </Press>
      </View>

      <Hoja visible={hoja} onClose={() => setHoja(false)} onSave={agregar} />
    </View>
  );
}
