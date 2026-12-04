import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Image, Modal, Pressable, ScrollView, TextInput, View, Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { File, Directory, Paths } from 'expo-file-system';
import { C, T, card } from '../theme';
import { FadeIn, Press, Chip, Button, ColorBar, Prenda, Muneco, Text } from '../ui';
import { CATS, WARDROBE_COLORS } from '../data';
import { tomarFoto, guardarFoto, borrarFoto, achicar } from '../fotos';
import { reconocerPrenda, leerClave } from '../ia';
import { leer, guardar, leerArmario, guardarArmario, KEY_TALLAS, KEY_LOOKS, TIPOS, tipoDe, catDe, queMePongo, OCASIONES, climaDe } from '../armario';

const W = Dimensions.get('window').width;
const CELL = (W - 40 - 20) / 3;

function Foto({ it, w, h, r = 12 }) {
  if (it.uri) return <Image source={{ uri: it.uri }} style={{ width: w, height: h, borderRadius: r, backgroundColor: C.chip }} />;
  return (
    <View style={{ width: w, height: h, borderRadius: r, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}>
      <Prenda tipo={tipoDe(it)} hex={it.hex} size={Math.min(w, h) * 0.85} />
    </View>
  );
}

// ---------- Agregar prenda (con IA que la reconoce) ----------
function Hoja({ visible, onClose, onSave }) {
  const [uri, setUri] = useState(null);
  const [cat, setCat] = useState('Arriba');
  const [tipo, setTipo] = useState('camiseta');
  const [col, setCol] = useState(null);
  const [nombre, setNombre] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [ia, setIa] = useState('');
  const y = useRef(new Animated.Value(700)).current;

  useEffect(() => {
    if (visible) {
      setUri(null); setCat('Arriba'); setTipo('camiseta'); setCol(null); setNombre(''); setIa('');
      y.setValue(700);
      Animated.spring(y, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 4 }).start();
    }
  }, [visible]);

  const detectar = async (u) => {
    if (!(await leerClave())) { setIa('Conecta la IA en la pestaña ✨ IA para que reconozca la ropa sola.'); return; }
    setIa('✨ La IA está mirando la prenda…');
    try {
      const img = await achicar(u, 512, true);
      const d = await reconocerPrenda(img.base64);
      const c = catDe(d.tipo);
      const valido = TIPOS[c].some(([t]) => t === d.tipo);
      setCat(c); if (valido) setTipo(d.tipo);
      const cc = WARDROBE_COLORS.find((x) => x.name.toLowerCase() === d.color.toLowerCase()) ||
        WARDROBE_COLORS.find((x) => d.color && x.name.toLowerCase().includes(d.color.toLowerCase().split(' ')[0])) ||
        WARDROBE_COLORS.find((x) => x.other);
      setCol(cc);
      if (d.nombre) setNombre(d.nombre);
      setIa(`✨ La IA dice: ${d.nombre || d.tipo} · ${cc.name}. Revisa y corrige si hace falta.`);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      setIa('La IA no pudo reconocerla. Elige tú la categoría y el color.');
    }
  };

  const foto = async (desde) => { const u = await tomarFoto(desde); if (u) { setUri(u); detectar(u); } };
  const elegirCat = (c) => { setCat(c); setTipo(TIPOS[c][0][0]); };

  const guardarPrenda = async () => {
    if (!uri) { Alert.alert('Falta la foto', 'Toma o elige una foto de la prenda.'); return; }
    if (!col) { Alert.alert('Falta el color', 'Elige el color que más se parece.'); return; }
    setGuardando(true);
    try {
      const id = Date.now().toString(36);
      const saved = await guardarFoto(uri, id);
      await onSave({ id, uri: saved, cat, tipo, hex: col.hex, L: col.L, color: col.name, other: !!col.other, nombre: nombre.trim() });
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
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '92%', backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, transform: [{ translateY: y }] }}>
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
          {ia ? <FadeIn key={ia}><Text style={[T.body, { marginTop: 10, color: C.ink, fontWeight: '600' }]}>{ia}</Text></FadeIn> : null}

          <Text style={[T.label, { marginTop: 18, marginBottom: 8 }]}>¿Qué es?</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {CATS.map((c) => <Chip key={c} label={c} active={cat === c} onPress={() => elegirCat(c)} />)}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            {TIPOS[cat].map(([t, n]) => (
              <Press key={t} onPress={() => setTipo(t)} style={{ alignItems: 'center', width: 74, padding: 4, borderRadius: 12, borderWidth: 2, borderColor: tipo === t ? C.ink : 'transparent', backgroundColor: C.card }}>
                <Prenda tipo={t} hex={col ? col.hex : '#B9B2A6'} size={50} />
                <Text selectable={false} numberOfLines={2} style={{ fontSize: 10, textAlign: 'center', color: C.ink }}>{n}</Text>
              </Press>
            ))}
          </View>

          <Text style={[T.label, { marginTop: 14, marginBottom: 8 }]}>¿De qué color es?</Text>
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

          <Button title={guardando ? 'Guardando…' : 'Guardar en mi armario'} onPress={guardarPrenda} disabled={guardando} style={{ marginTop: 18 }} />
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

// ---------- ¿Qué me pongo hoy? ----------
const CLIMA_TXT = (c) => (c >= 95 ? '⛈️' : c >= 61 ? '🌧️' : c >= 45 ? '🌫️' : c >= 2 ? '⛅' : '☀️');
function Hoy({ items }) {
  const [oc, setOc] = useState('casual');
  const [clima, setClima] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [res, setRes] = useState(null);
  const pop = useRef(new Animated.Value(0)).current;

  const verClima = async () => {
    setCargando(true);
    try {
      const p = await Location.requestForegroundPermissionsAsync();
      if (!p.granted) { setClima({ error: 'Sin permiso de ubicación: elijo para clima agradable.' }); return null; }
      const pos = await Location.getCurrentPositionAsync({ accuracy: 2 });
      const { latitude: la, longitude: lo } = pos.coords;
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(2)}&longitude=${lo.toFixed(2)}&current=temperature_2m,weather_code&daily=temperature_2m_max&forecast_days=1&timezone=auto`);
      const j = await r.json();
      const c = { temp: Math.round(j.current.temperature_2m), max: Math.round(j.daily.temperature_2m_max[0]), code: j.current.weather_code };
      setClima(c);
      return c;
    } catch (e) {
      setClima({ error: 'No pude ver el clima. Elijo para clima agradable.' });
      return null;
    } finally {
      setCargando(false);
    }
  };

  const armar = async () => {
    const c = clima && !clima.error ? clima : await verClima();
    const ck = climaDe(c ? c.max : null).k;
    const o = queMePongo(items, oc, ck);
    if (!o) { Alert.alert('Faltan prendas', 'Agrega al menos algo de Arriba, algo de Abajo y unos Zapatos a tu armario.'); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setRes(o);
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 9 }).start();
  };

  return (
    <View style={[card, { padding: 16, marginTop: 14 }]}>
      <Text style={T.h3}>☀️ ¿Qué me pongo hoy?</Text>
      {clima && !clima.error ? (
        <Text style={[T.body, { marginTop: 4 }]}>{CLIMA_TXT(clima.code)} Ahora {clima.temp}°C, máxima {clima.max}°C · {climaDe(clima.max).t}</Text>
      ) : clima?.error ? <Text style={[T.small, { marginTop: 4 }]}>{clima.error}</Text> : (
        <Text style={[T.small, { marginTop: 4 }]}>Elige a dónde vas. Miro el clima de tu zona y te visto con tu propia ropa.</Text>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
        {OCASIONES.map((o) => <Chip key={o.k} label={o.t} active={oc === o.k} onPress={() => setOc(o.k)} />)}
      </View>
      <Button title={cargando ? 'Mirando el clima…' : res ? '🔄 Otro outfit' : '✨ Vísteme'} onPress={armar} disabled={cargando} style={{ marginTop: 6 }} />
      {res ? (
        <Animated.View style={{ marginTop: 14, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ backgroundColor: C.bg, borderRadius: 14, padding: 6 }}>
              <Muneco ropa={res.ropa} height={210} />
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              {res.piezas.map((p) => (
                <View key={p.id} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <Foto it={p} w={46} h={52} r={8} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 11, color: C.muted, fontWeight: '700' }}>{p.cat.toUpperCase()}</Text>
                    <Text style={{ fontSize: 13, color: C.ink }} numberOfLines={2}>{p.nombre || p.color}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
          <View style={{ marginTop: 10 }}><ColorBar colors={res.piezas.map((p) => p.hex)} /></View>
          <Text style={[T.body, { marginTop: 8, color: C.ink, fontWeight: '700' }]}>Nota: {res.rev.nota}/10</Text>
          {res.rev.reglas.map((r, i) => (
            <Text key={i} style={[T.small, { color: r.ok ? C.good : C.bad }]}>{r.ok ? '✓ ' + r.t : '✕ ' + r.mal}</Text>
          ))}
        </Animated.View>
      ) : null}
    </View>
  );
}

// ---------- Mis tallas ----------
const CAMPOS = [['camisa', 'Camisa / polo', 'Ej: M'], ['pantalon', 'Pantalón (cintura x largo)', 'Ej: 32x30'], ['shorts', 'Shorts', 'Ej: 32'], ['zapatos', 'Zapatos', 'Ej: 10 US / 43 EU'], ['cinturon', 'Cinturón', 'Ej: 34'], ['blazer', 'Blazer / saco', 'Ej: 40R']];
function Tallas() {
  const [t, setT] = useState({});
  const [abierto, setAbierto] = useState(false);
  useEffect(() => { leer(KEY_TALLAS, {}).then(setT); }, []);
  const cambiar = (k, v) => { const n = { ...t, [k]: v }; setT(n); guardar(KEY_TALLAS, n).catch(() => {}); };
  return (
    <View style={[card, { padding: 16, marginTop: 14 }]}>
      <Press onPress={() => setAbierto(!abierto)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text selectable={false} style={T.h3}>📏 Mis tallas</Text>
        <Text selectable={false} style={{ fontSize: 18, color: C.muted }}>{abierto ? '▲' : '▼'}</Text>
      </Press>
      {!abierto ? (
        <Text style={[T.small, { marginTop: 4 }]}>{Object.values(t).filter(Boolean).length ? CAMPOS.filter(([k]) => t[k]).map(([k, n]) => `${n.split(' (')[0]}: ${t[k]}`).join(' · ') : 'Guarda tus tallas para tenerlas a mano en la tienda.'}</Text>
      ) : CAMPOS.map(([k, n, ph]) => (
        <View key={k} style={{ marginTop: 10 }}>
          <Text style={T.label}>{n}</Text>
          <TextInput value={t[k] || ''} onChangeText={(v) => cambiar(k, v)} placeholder={ph} placeholderTextColor="#A8998A"
            style={{ backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, fontSize: 15, color: C.ink, marginTop: 4 }} />
        </View>
      ))}
    </View>
  );
}

// ---------- Copia de seguridad ----------
async function exportar(items) {
  const fotos = {};
  for (const it of items) {
    if (it.uri) { try { fotos[it.id] = await new File(it.uri).base64(); } catch (e) {} }
  }
  const looks = await leer(KEY_LOOKS, []);
  for (const l of looks) {
    if (l.uri) { try { fotos['look-' + l.id] = await new File(l.uri).base64(); } catch (e) {} }
  }
  const data = { app: 'Best Outfits', version: 1, fecha: new Date().toISOString(), items, tallas: await leer(KEY_TALLAS, {}), looks, fotos };
  const f = new File(Paths.cache, 'best-outfits-respaldo.json');
  if (f.exists) f.delete();
  f.create();
  await f.write(JSON.stringify(data));
  await Sharing.shareAsync(f.uri, { mimeType: 'application/json', dialogTitle: 'Guardar copia de Best Outfits' });
}

async function importar() {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', '*/*'], copyToCacheDirectory: true });
  if (r.canceled || !r.assets?.[0]) return null;
  const data = JSON.parse(await new File(r.assets[0].uri).text());
  if (data.app !== 'Best Outfits') throw new Error('Ese archivo no es una copia de Best Outfits.');
  const dir = new Directory(Paths.document, 'armario');
  if (!dir.exists) dir.create({ intermediates: true });
  const escribir = async (nombre, b64) => {
    const f = new File(dir, nombre);
    if (f.exists) f.delete();
    f.create();
    await f.write(b64, { encoding: 'base64' });
    return f.uri;
  };
  const items = [];
  for (const it of data.items || []) {
    if (data.fotos?.[it.id]) it.uri = await escribir(it.id + '.jpg', data.fotos[it.id]);
    else if (it.uri) delete it.uri;
    items.push(it);
  }
  const looks = [];
  for (const l of data.looks || []) {
    if (data.fotos?.['look-' + l.id]) l.uri = await escribir('look-' + l.id + '.jpg', data.fotos['look-' + l.id]);
    looks.push(l);
  }
  await guardarArmario(items);
  await guardar(KEY_TALLAS, data.tallas || {});
  await guardar(KEY_LOOKS, looks);
  return items;
}

// ---------- Pantalla ----------
export default function Armario() {
  const [items, setItems] = useState([]);
  const [filtro, setFiltro] = useState('Todo');
  const [hoja, setHoja] = useState(false);
  const [ver, setVer] = useState(null);

  useEffect(() => { leerArmario().then(setItems); }, []);

  const guardarLista = async (lista) => { setItems(lista); await guardarArmario(lista); };
  const agregar = (it) => guardarLista([it, ...items]);
  const borrar = (it) => Alert.alert('Borrar prenda', '¿Quieres quitar esta prenda de tu armario?', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Borrar', style: 'destructive', onPress: () => { if (it.uri) borrarFoto(it.uri); guardarLista(items.filter((x) => x.id !== it.id)); setVer(null); } },
  ]);

  const respaldo = () => Alert.alert('Copia de seguridad', 'Guarda tu armario, tallas y looks en un archivo (por ejemplo en Google Drive), o recupéralos desde una copia.', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Recuperar', onPress: async () => { try { const it = await importar(); if (it) { setItems(it); Alert.alert('Listo', `Recuperé ${it.length} prendas.`); } } catch (e) { Alert.alert('Ups', e.message || 'No pude leer la copia.'); } } },
    { text: 'Guardar copia', onPress: () => exportar(items).catch(() => Alert.alert('Ups', 'No pude crear la copia.')) },
  ]);

  const lista = filtro === 'Todo' ? items : items.filter((i) => i.cat === filtro);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 110 }}>
        <FadeIn style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View>
            <Text style={T.label}>{items.length} prenda{items.length === 1 ? '' : 's'}</Text>
            <Text style={T.h1}>Mi armario</Text>
          </View>
          <Press onPress={respaldo} style={{ backgroundColor: C.chip, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 }}>
            <Text selectable={false} style={{ fontWeight: '700', color: C.ink }}>💾 Copia</Text>
          </Press>
        </FadeIn>

        <FadeIn delay={60}><Hoy items={items} /></FadeIn>
        <FadeIn delay={120}><Tallas /></FadeIn>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 18 }}>
          {['Todo', ...CATS].map((c) => <Chip key={c} label={c} active={filtro === c} onPress={() => setFiltro(c)} />)}
        </ScrollView>

        {lista.length === 0 ? (
          <FadeIn style={[card, { padding: 24, alignItems: 'center', marginTop: 8 }]}>
            <Text style={{ fontSize: 44 }}>🧺</Text>
            <Text style={[T.body, { textAlign: 'center', marginTop: 6 }]}>
              {items.length ? 'No tienes prendas en esta categoría.' : 'Tu armario está vacío. Toca + para agregar ropa, o marca "Ya lo tengo" en la lista de compras de la pestaña Paleta.'}
            </Text>
          </FadeIn>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
            {lista.map((it, i) => (
              <FadeIn key={it.id} delay={Math.min(i, 12) * 40}>
                <Press onLongPress={() => borrar(it)} onPress={() => setVer(it)} style={{ width: CELL }}>
                  <Foto it={it} w={CELL} h={CELL * 1.2} />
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

      <Modal visible={!!ver} transparent animationType="fade" onRequestClose={() => setVer(null)}>
        <Pressable onPress={() => setVer(null)} style={{ flex: 1, backgroundColor: 'rgba(30,20,14,0.55)', justifyContent: 'center', padding: 24 }}>
          {ver ? (
            <Pressable style={[card, { padding: 16, alignItems: 'center' }]}>
              <Foto it={ver} w={W - 80} h={W - 80} r={16} />
              <Text style={[T.h2, { marginTop: 12 }]}>{ver.nombre || ver.cat}</Text>
              <Text style={T.body}>{ver.cat} · {ver.color}</Text>
              <Text style={[T.body, { color: ver.other ? C.bad : C.good, fontWeight: '700', marginTop: 4 }]}>{ver.other ? 'No es de tu paleta: mejor lejos de la cara.' : '¡Es de tu paleta!'}</Text>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 14, alignSelf: 'stretch' }}>
                <Button title="🗑️ Borrar" kind="light" onPress={() => borrar(ver)} style={{ flex: 1 }} />
                <Button title="Cerrar" onPress={() => setVer(null)} style={{ flex: 1 }} />
              </View>
            </Pressable>
          ) : null}
        </Pressable>
      </Modal>

      <Hoja visible={hoja} onClose={() => setHoja(false)} onSave={agregar} />
    </View>
  );
}
