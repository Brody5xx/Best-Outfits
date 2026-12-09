// 📸 Varias prendas con una sola foto · 🧺 Día de lavar
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, Modal, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Prenda, Text } from './ui';
import { catDe, nombreTipo, tipoDe, baseDe, disponibles, leer, KEY_DIARIO, TIPOS } from './armario';
import { estadoLavado, leerLavado, marcarLavado } from './cuidado';
import { tomarFoto, achicar, recortar, guardarFoto } from './fotos';
import { reconocerVarias, leerClave } from './ia';
import { luz, esNeutro, hsl } from './estiloReglas';
import { MiniFoto } from './Nuevas';

const W = Dimensions.get('window').width;

// ---------- Varias prendas en una foto ----------
export function VariasEnFoto({ visible, onClose, onAgregar }) {
  const [uri, setUri] = useState(null);
  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { if (visible) { setUri(null); setLista([]); setError(''); setCargando(''); } }, [visible]);
  const foto = async (desde) => {
    setError(''); setLista([]);
    if (!(await leerClave())) { setError('Conecta la IA en la pestaña IA para reconocer las prendas.'); return; }
    const u = await tomarFoto(desde);
    if (!u) return;
    setCargando('Buscando las prendas en la foto…');
    try {
      const grande = await achicar(u, 1400);
      setUri(grande.uri);
      const chica = await achicar(grande.uri, 1000, true);
      const ps = await reconocerVarias(chica.base64);
      if (!ps.length) { setError('No encontré prendas. Prueba con la ropa separada, sobre un fondo liso y con buena luz.'); setCargando(''); return; }
      setCargando('Recortando cada prenda…');
      const out = [];
      for (const p of ps) {
        let r = null;
        try { r = await recortar(grande.uri, p.caja); } catch (e) {}
        out.push({ ...p, uri: r ? r.uri : null, si: true });
      }
      setLista(out);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) { setError('No pude leer la foto. Prueba otra vez con buena luz y las prendas separadas.'); }
    setCargando('');
  };
  const elegidas = lista.filter((p) => p.si);
  const agregar = async () => {
    setCargando('Guardando…');
    const nuevos = [];
    for (const [i, p] of elegidas.entries()) {
      const id = Date.now().toString(36) + i + Math.random().toString(36).slice(2, 5);
      let u2 = null;
      try { u2 = p.uri ? await guardarFoto(p.uri, id) : null; } catch (e) {}
      const tipo = Object.values(TIPOS).flat().some(([t]) => t === p.tipo) ? p.tipo : 'camiseta';
      nuevos.push({ id, cat: catDe(tipo), tipo, nombre: p.nombre || nombreTipo(tipo), hex: p.hex, color: p.color, other: p.other, estampado: p.estampado, uri: u2, mini: false, colores: [{ name: p.color, hex: p.hex, tipo: p.other ? 'evitar' : 'mejor', pct: 100 }] });
    }
    onAgregar(nuevos);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setCargando('');
    onClose();
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>Varias prendas en una foto</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Pon varias prendas separadas sobre la cama o el piso (hasta 12), con buena luz, y tómales una sola foto. La IA reconoce cada una y la agrega a tu armario.</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button title="Tomar foto" onPress={() => foto('camara')} style={{ flex: 1 }} />
          <Button title="De la galería" kind="light" onPress={() => foto('galeria')} style={{ flex: 1 }} />
        </View>
        {uri && !lista.length ? <Image source={{ uri }} style={{ width: W - 40, height: (W - 40) * 0.9, borderRadius: 16, marginTop: 14, backgroundColor: C.chip }} resizeMode="contain" /> : null}
        {cargando ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}><ActivityIndicator color={C.accent} /><Text style={T.body}>{cargando}</Text></View> : null}
        {error ? <Text style={[T.body, { color: C.bad, marginTop: 12 }]}>{error}</Text> : null}
        {lista.length ? (
          <>
            <Text style={[T.h3, { marginTop: 16 }]}>Encontré {lista.length} {lista.length === 1 ? 'prenda' : 'prendas'}</Text>
            <Text style={T.small}>Toca las que NO quieras agregar. Después puedes editar cada una en tu armario.</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
              {lista.map((p, i) => (
                <FadeIn key={i} delay={i * 60}>
                  <Press onPress={() => { Haptics.selectionAsync().catch(() => {}); setLista(lista.map((x, k) => (k === i ? { ...x, si: !x.si } : x))); }} style={{ width: (W - 60) / 3, borderRadius: 14, borderWidth: 2.5, borderColor: p.si ? C.accent : C.line, padding: 4, opacity: p.si ? 1 : 0.45, backgroundColor: C.card }}>
                    {p.uri ? <Image source={{ uri: p.uri }} style={{ width: '100%', height: (W - 60) / 3, borderRadius: 10 }} resizeMode="cover" /> : <View style={{ height: (W - 60) / 3, alignItems: 'center', justifyContent: 'center' }}><Prenda tipo={p.tipo} hex={p.hex} size={70} /></View>}
                    <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '700', color: C.ink, marginTop: 4 }}>{p.nombre || nombreTipo(p.tipo)}</Text>
                    <Text numberOfLines={1} style={{ fontSize: 11, color: C.muted }}>{p.color}</Text>
                  </Press>
                </FadeIn>
              ))}
            </View>
            <Button title={`Agregar ${elegidas.length} ${elegidas.length === 1 ? 'prenda' : 'prendas'} al armario`} disabled={!elegidas.length || !!cargando} onPress={agregar} style={{ marginTop: 16 }} />
          </>
        ) : null}
      </ScrollView>
    </Modal>
  );
}

// ---------- Día de lavar ----------
const DELICADA = (x) => ['lana', 'satin', 'gamuza', 'cuero'].includes(x.tela) || ['sueter-trenzado', 'sueter-grueso', 'cardigan-grueso', 'cuello-alto', 'sueter-fino', 'blusa', 'vestir'].includes(tipoDe(x));
const GRUPOS = [
  { k: 'blancos', t: 'Blancos y muy claros', como: 'Agua tibia (40°), ciclo normal. Puedes usar blanqueador sin cloro.', sec: 'Secadora a temperatura media, o al sol.', es: (x) => luz(x.hex) > 80 && (esNeutro(x.hex) || hsl(x.hex).s < 0.2) },
  { k: 'oscuros', t: 'Oscuros', como: 'Agua fría, ciclo normal y al revés para que no pierdan el color.', sec: 'Secadora en baja o colgados a la sombra.', es: (x) => luz(x.hex) < 35 },
  { k: 'jeans', t: 'Jeans', como: 'Al revés, agua fría y solos o con oscuros. Cierra los cierres y botones.', sec: 'Colgados: la secadora los encoge y les quita el color.', es: (x) => /jean|carpenter/.test(baseDe(tipoDe(x))) || x.tela === 'mezclilla' },
  { k: 'trabajo', t: 'Ropa de trabajo', como: 'Aparte del resto, agua tibia y ciclo fuerte si está muy sucia. Sacude el polvo antes.', sec: 'Secadora normal (revisa la etiqueta).', es: (x) => x.trabajo },
  { k: 'delicados', t: 'Delicados (lana, seda, suéteres finos)', como: 'Agua fría, ciclo delicado o a mano, con jabón suave, dentro de una bolsa de malla.', sec: 'Nunca a la secadora: sécalos acostados sobre una toalla.', es: DELICADA },
  { k: 'colores', t: 'Colores', como: 'Agua fría o tibia (30°), ciclo normal, con ropa de colores parecidos.', sec: 'Secadora en baja.', es: () => true },
];
export function DiaDeLavar({ visible, onClose, items, onCambiar }) {
  const [diario, setDiario] = useState([]);
  const [lav, setLav] = useState(null);
  const [hecho, setHecho] = useState({});
  useEffect(() => { if (visible) { leer(KEY_DIARIO, []).then(setDiario); leerLavado().then(setLav); setHecho({}); } }, [visible]);
  const sucias = useMemo(() => {
    if (!lav) return [];
    const toca = estadoLavado(items.filter((x) => x.cat !== 'Zapatos' && x.cat !== 'Accesorio'), diario, lav).filter((e) => e.toca).map((e) => e.it);
    const lavand = items.filter((x) => x.estado === 'lavanderia' && !toca.some((t) => t.id === x.id));
    return [...toca, ...lavand];
  }, [items, diario, lav]);
  const grupos = useMemo(() => {
    const usados = new Set();
    // el orden importa: trabajo y delicados primero, después jeans, blancos, oscuros y el resto
    const orden = ['trabajo', 'delicados', 'jeans', 'blancos', 'oscuros', 'colores'];
    const res = {};
    orden.forEach((k) => { const g = GRUPOS.find((x) => x.k === k); res[k] = sucias.filter((x) => !usados.has(x.id) && g.es(x)); res[k].forEach((x) => usados.add(x.id)); });
    return GRUPOS.map((g) => ({ ...g, l: res[g.k] })).filter((g) => g.l.length);
  }, [sucias]);
  const lavar = async (g) => {
    await marcarLavado(g.l.map((x) => x.id));
    g.l.filter((x) => x.estado === 'lavanderia').forEach((x) => onCambiar(x.id, { estado: 'disponible' }));
    setHecho({ ...hecho, [g.k]: true });
    setLav(await leerLavado());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>Día de lavar</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Tu ropa sucia, separada en cargas. Cada carga dice cómo lavarla y secarla. Cuando termines una, márcala como lavada.</Text>
        {!sucias.length ? <FadeIn style={[card, { padding: 16, marginTop: 16 }]}><Text style={T.h3}>No tienes ropa sucia</Text><Text style={[T.body, { marginTop: 4 }]}>Cuando uses tu ropa (con "La usé" o "Me lo pongo hoy"), aquí te aparece lo que toca lavar.</Text></FadeIn> : null}
        {grupos.map((g, i) => (
          <FadeIn key={g.k} delay={i * 80} style={[card, { padding: 14, marginTop: 12, opacity: hecho[g.k] ? 0.55 : 1 }]}>
            <Text style={T.label}>Carga {i + 1}</Text>
            <Text style={T.h3}>{g.t} ({g.l.length})</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>{g.l.map((x) => <View key={x.id} style={{ marginRight: 8 }}><MiniFoto it={x} w={50} h={58} /></View>)}</ScrollView>
            <Text style={[T.body, { marginTop: 8 }]}><Text style={{ fontWeight: '700' }}>Lavar: </Text>{g.como}</Text>
            <Text style={[T.body, { marginTop: 4 }]}><Text style={{ fontWeight: '700' }}>Secar: </Text>{g.sec}</Text>
            <Button title={hecho[g.k] ? 'Lavada' : 'Ya lavé esta carga'} kind={hecho[g.k] ? 'light' : 'dark'} disabled={!!hecho[g.k]} onPress={() => lavar(g)} style={{ marginTop: 10 }} />
          </FadeIn>
        ))}
        <FadeIn delay={300} style={[card, { padding: 14, marginTop: 14 }]}>
          <Text style={T.h3}>Consejos</Text>
          {['Revisa los bolsillos antes de lavar (pañuelos, papeles, bolígrafos).', 'No llenes la lavadora: la ropa necesita espacio para moverse y quedar limpia.', 'Cierra cierres y velcros para que no rompan otras prendas.', 'La ropa nueva de color fuerte, lávala sola las primeras veces: puede desteñir.', 'Saca la ropa apenas termine: si se queda mojada adentro, huele mal y se arruga.'].map((c, k) => <Text key={k} style={[T.body, { marginTop: 6 }]}>· {c}</Text>)}
        </FadeIn>
      </ScrollView>
    </Modal>
  );
}
