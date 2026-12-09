// 🧾 Recibos y garantías: foto del recibo, días para devolver y garantía de cada prenda
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, Modal, ScrollView, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Text } from './ui';
import { tipoDe, nombreTipo } from './armario';
import { tomarFoto, guardarFoto } from './fotos';
import { verImagen } from './Visor';
import { MiniFoto } from './Nuevas';

const DIA = 86400000;
const DEVOLVER = [[0, 'No se puede'], [14, '14 días'], [30, '30 días'], [60, '60 días'], [90, '90 días']];
const GARANTIA = [[0, 'Sin garantía'], [6, '6 meses'], [12, '1 año'], [24, '2 años']];
const fecha = (ms) => new Date(ms).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });

export function estadoCompra(it, ahora = Date.now()) {
  if (!it || !it.compraFecha) return null;
  const dev = it.devolverDias ? it.compraFecha + it.devolverDias * DIA : null;
  const gar = it.garantiaMeses ? (() => { const d = new Date(it.compraFecha); d.setMonth(d.getMonth() + it.garantiaMeses); return d.getTime(); })() : null;
  const diasDev = dev ? Math.ceil((dev - ahora) / DIA) : null;
  const diasGar = gar ? Math.ceil((gar - ahora) / DIA) : null;
  return { dev, gar, diasDev, diasGar, puedeDevolver: diasDev != null && diasDev >= 0, conGarantia: diasGar != null && diasGar >= 0 };
}

// Aviso 2 días antes de que se acabe el tiempo para devolver
async function programarAviso(it) {
  const id = 'dev:' + it.id;
  try { await Notifications.cancelScheduledNotificationAsync(id); } catch (e) {}
  const e = estadoCompra(it);
  if (!e || !e.dev) return;
  const cuando = new Date(e.dev - 2 * DIA); cuando.setHours(10, 0, 0, 0);
  if (cuando.getTime() <= Date.now()) return;
  try {
    const p = await Notifications.getPermissionsAsync();
    if (!p.granted) return;
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: { title: 'Te quedan 2 días para devolverla', body: `${it.nombre || nombreTipo(tipoDe(it))}${it.tienda ? ' de ' + it.tienda : ''}. Si no te convence, todavía estás a tiempo.`, data: { ir: 'armario' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: cuando, channelId: 'manana' },
    });
  } catch (e) {}
}

function Cuenta({ dias, total, titulo, fin }) {
  const a = useRef(new Animated.Value(0)).current;
  const p = total ? Math.max(0, Math.min(1, dias / total)) : 0;
  useEffect(() => { a.setValue(0); Animated.timing(a, { toValue: p, duration: 700, useNativeDriver: false }).start(); }, [p]);
  const col = dias < 0 ? C.muted : dias <= 3 ? C.bad : dias <= 10 ? C.accent : C.good;
  return (
    <View style={{ marginTop: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: C.ink, fontWeight: '600', fontSize: 13 }}>{titulo}</Text>
        <Text style={{ color: col, fontWeight: '700', fontSize: 13 }}>{dias < 0 ? 'Se acabó' : dias === 0 ? 'Último día' : dias === 1 ? 'Queda 1 día' : `Quedan ${dias} días`}</Text>
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: C.chip, marginTop: 4, overflow: 'hidden' }}>
        <Animated.View style={{ height: 6, borderRadius: 3, backgroundColor: col, width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
      </View>
      <Text style={[T.small, { marginTop: 2 }]}>Hasta el {fecha(fin)}</Text>
    </View>
  );
}

// ---------- Dentro de cada prenda ----------
export function CompraRecibo({ it, onGuardar }) {
  const [abierto, setAbierto] = useState(false);
  const [tienda, setTienda] = useState(it.tienda || '');
  useEffect(() => { setTienda(it.tienda || ''); setAbierto(false); }, [it.id]);
  const e = estadoCompra(it);
  const poner = (cambios) => {
    const n = { ...it, compraFecha: it.compraFecha || Date.now(), ...cambios };
    onGuardar(n); programarAviso(n);
    Haptics.selectionAsync().catch(() => {});
  };
  const foto = async (desde) => {
    const u = await tomarFoto(desde);
    if (!u) return;
    try { const r = await guardarFoto(u, 'recibo-' + it.id + '-' + Date.now().toString(36)); poner({ recibo: r }); } catch (er) {}
  };
  const cambiarDia = (d) => poner({ compraFecha: (it.compraFecha || Date.now()) + d * DIA });
  return (
    <View style={{ alignSelf: 'stretch', marginTop: 12, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.card }}>
      <Press onPress={() => setAbierto(!abierto)} style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: C.ink, fontWeight: '700' }}>Recibo y garantía</Text>
          {!abierto ? <Text style={T.small}>{e ? [e.puedeDevolver ? `Puedes devolverla ${e.diasDev === 0 ? 'hasta hoy' : `${e.diasDev} días más`}` : e.dev ? 'Ya no se puede devolver' : null, e.conGarantia ? 'con garantía' : null, it.recibo ? 'recibo guardado' : null].filter(Boolean).join(' · ') || `Comprada el ${fecha(it.compraFecha)}` : 'Guarda la foto del recibo por si la tienes que devolver.'}</Text> : null}
        </View>
        <Text selectable={false} style={{ fontSize: 16, color: C.muted }}>{abierto ? '▲' : '▼'}</Text>
      </Press>
      {abierto ? (
        <FadeIn>
          {it.recibo ? (
            <Press onPress={() => verImagen({ uri: it.recibo }, 'Recibo', it.tienda || '')} style={{ marginTop: 10 }}>
              <Image source={{ uri: it.recibo }} style={{ width: '100%', height: 160, borderRadius: 10, backgroundColor: C.chip }} resizeMode="cover" />
              <Text style={[T.small, { marginTop: 2 }]}>Toca para verlo grande.</Text>
            </Press>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <Button title={it.recibo ? 'Cambiar foto' : 'Foto del recibo'} kind="light" onPress={() => foto('camara')} style={{ flex: 1 }} />
            <Button title="De la galería" kind="light" onPress={() => foto('galeria')} style={{ flex: 1 }} />
          </View>
          <Text style={[T.label, { marginTop: 10 }]}>Tienda</Text>
          <TextInput value={tienda} onChangeText={setTienda} onEndEditing={() => poner({ tienda: tienda.trim() })} placeholder="¿Dónde la compraste?" placeholderTextColor={C.muted}
            style={{ backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 9, color: C.ink, marginTop: 4 }} />
          <Text style={[T.label, { marginTop: 10 }]}>Fecha de compra: {fecha(it.compraFecha || Date.now())}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 }}>
            <Chip label="Hoy" onPress={() => poner({ compraFecha: Date.now() })} />
            <Chip label="− 1 día" onPress={() => cambiarDia(-1)} />
            <Chip label="− 1 semana" onPress={() => cambiarDia(-7)} />
            <Chip label="+ 1 día" onPress={() => cambiarDia(1)} />
          </View>
          <Text style={[T.label, { marginTop: 8 }]}>Tiempo para devolver</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 }}>{DEVOLVER.map(([d, n]) => <Chip key={d} label={n} active={(it.devolverDias || 0) === d && !!it.compraFecha} onPress={() => poner({ devolverDias: d })} />)}</View>
          <Text style={[T.label, { marginTop: 8 }]}>Garantía</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 }}>{GARANTIA.map(([m, n]) => <Chip key={m} label={n} active={(it.garantiaMeses || 0) === m && !!it.compraFecha} onPress={() => poner({ garantiaMeses: m })} />)}</View>
          {e && e.dev ? <Cuenta dias={e.diasDev} total={it.devolverDias} titulo="Para devolver" fin={e.dev} /> : null}
          {e && e.gar ? <Cuenta dias={e.diasGar} total={Math.round((e.gar - it.compraFecha) / DIA)} titulo="Garantía" fin={e.gar} /> : null}
          {e && e.dev && e.puedeDevolver ? <Text style={[T.small, { marginTop: 8 }]}>Te aviso 2 días antes de que se acabe (si tienes los avisos activados). Para devolverla, no le quites las etiquetas y guarda el recibo.</Text> : null}
        </FadeIn>
      ) : null}
    </View>
  );
}

// ---------- Lista de todos los recibos ----------
export function Recibos({ visible, onClose, items, onAbrir }) {
  const l = items.filter((x) => x.compraFecha || x.recibo).map((x) => ({ x, e: estadoCompra(x) }));
  const devolver = l.filter((o) => o.e && o.e.puedeDevolver).sort((a, b) => a.e.diasDev - b.e.diasDev);
  const garantia = l.filter((o) => o.e && o.e.conGarantia && !o.e.puedeDevolver).sort((a, b) => a.e.diasGar - b.e.diasGar);
  const otros = l.filter((o) => !devolver.includes(o) && !garantia.includes(o)).sort((a, b) => (b.x.compraFecha || 0) - (a.x.compraFecha || 0));
  const Fila = ({ o, sub, col, i }) => (
    <FadeIn delay={Math.min(i, 10) * 50}>
      <Press onPress={() => onAbrir(o.x)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderColor: C.line }}>
        <MiniFoto it={o.x} w={44} h={50} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: C.ink, fontWeight: '700' }}>{o.x.nombre || nombreTipo(tipoDe(o.x))}</Text>
          <Text style={T.small}>{o.x.tienda ? o.x.tienda + ' · ' : ''}{o.x.compraFecha ? fecha(o.x.compraFecha) : ''}{o.x.precio ? ' · $' + o.x.precio : ''}</Text>
          {sub ? <Text style={{ color: col || C.ink, fontWeight: '700', fontSize: 13 }}>{sub}</Text> : null}
        </View>
        {o.x.recibo ? <Press onPress={() => verImagen({ uri: o.x.recibo }, 'Recibo', o.x.tienda || '')}><Image source={{ uri: o.x.recibo }} style={{ width: 40, height: 50, borderRadius: 6, backgroundColor: C.chip }} /></Press> : null}
      </Press>
    </FadeIn>
  );
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>Recibos y garantías</Text></FadeIn>
        <Text style={[T.body, { marginTop: 6 }]}>Para guardar un recibo: abre la prenda en tu armario y toca "Recibo y garantía".</Text>
        {!l.length ? <FadeIn delay={80} style={[card, { padding: 16, marginTop: 14 }]}><Text style={T.h3}>Todavía no tienes recibos</Text><Text style={T.small}>Cuando compres algo, agrégalo al armario y guárdale la foto del recibo. Así sabes hasta cuándo lo puedes devolver.</Text></FadeIn> : null}
        {devolver.length ? <View style={[card, { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4, marginTop: 14 }]}><Text style={T.h3}>Todavía se pueden devolver</Text>{devolver.map((o, i) => <Fila key={o.x.id} o={o} i={i} col={o.e.diasDev <= 3 ? C.bad : C.good} sub={o.e.diasDev === 0 ? 'Último día para devolver' : `${o.e.diasDev} ${o.e.diasDev === 1 ? 'día' : 'días'} para devolver`} />)}</View> : null}
        {garantia.length ? <View style={[card, { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4, marginTop: 14 }]}><Text style={T.h3}>Con garantía</Text>{garantia.map((o, i) => <Fila key={o.x.id} o={o} i={i} sub={`Garantía hasta el ${fecha(o.e.gar)}`} />)}</View> : null}
        {otros.length ? <View style={[card, { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4, marginTop: 14 }]}><Text style={T.h3}>Otros recibos</Text>{otros.map((o, i) => <Fila key={o.x.id} o={o} i={i} />)}</View> : null}
      </ScrollView>
    </Modal>
  );
}
