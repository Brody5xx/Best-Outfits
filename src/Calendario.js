// 📅 Calendario de outfits: qué te pusiste cada día
import React, { useEffect, useState } from 'react';
import { Image, Modal, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Prenda, Text } from './ui';
import { leer, guardar, KEY_DIARIO, hoyStr, tipoDe } from './armario';
import { tomarFoto, guardarFoto } from './fotos';
import { verImagen } from './Visor';
import { setPantalla } from './contexto';

const K_FOTOS = 'diario:fotos';
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DIAS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

function Mini({ it, size }) {
  if (it.uri) return <Image source={{ uri: it.uri }} style={{ width: size, height: size, borderRadius: 6 }} />;
  return <View style={{ width: size, height: size, borderRadius: 6, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}><Prenda tipo={tipoDe(it)} hex={it.hex} hex2={it.hex2} size={size * 0.9} /></View>;
}

export default function Calendario({ visible, onClose, items }) {
  const [mes, setMes] = useState(new Date());
  const [diario, setDiario] = useState([]);
  const [fotos, setFotos] = useState({});
  const [dia, setDia] = useState(null);

  useEffect(() => { if (visible) { leer(KEY_DIARIO, []).then(setDiario); leer(K_FOTOS, {}).then(setFotos); setDia(null); setPantalla('Armario › Calendario de outfits'); } }, [visible]);

  const y = mes.getFullYear(), m = mes.getMonth();
  const primero = new Date(y, m, 1).getDay();
  const total = new Date(y, m + 1, 0).getDate();
  const celdas = [...Array(primero).fill(null), ...[...Array(total)].map((_, i) => i + 1)];
  const fechaDe = (d) => hoyStr(new Date(y, m, d));
  const porFecha = {};
  diario.forEach((x) => { porFecha[x.fecha] = x; });
  const delMes = diario.filter((x) => x.fecha.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`)).length;

  const fotoDia = async (f) => {
    const u = await tomarFoto('camara');
    if (!u) return;
    const uri = await guardarFoto(u, 'dia-' + f);
    const n = { ...fotos, [f]: uri };
    setFotos(n); await guardar(K_FOTOS, n);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };

  const sel = dia ? porFecha[dia] : null;
  const piezas = sel ? sel.ids.map((id) => items.find((x) => x.id === id)).filter(Boolean) : [];
  const W = 100 / 7 + '%';

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingTop: 46, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 12 }]}>📅 Mis outfits</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
          <Press onPress={() => setMes(new Date(y, m - 1, 1))} style={{ padding: 10 }}><Text selectable={false} style={{ fontSize: 22, color: C.ink }}>‹</Text></Press>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={T.h2}>{MESES[m]} {y}</Text>
            <Text style={T.small}>{delMes} día{delMes === 1 ? '' : 's'} anotado{delMes === 1 ? '' : 's'}</Text>
          </View>
          <Press onPress={() => setMes(new Date(y, m + 1, 1))} style={{ padding: 10 }}><Text selectable={false} style={{ fontSize: 22, color: C.ink }}>›</Text></Press>
        </View>
        <View style={{ flexDirection: 'row', marginTop: 8 }}>
          {DIAS.map((d, i) => <Text key={i} style={{ width: W, textAlign: 'center', color: C.muted, fontWeight: '700' }}>{d}</Text>)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
          {celdas.map((d, i) => {
            if (!d) return <View key={i} style={{ width: W, aspectRatio: 0.8 }} />;
            const f = fechaDe(d);
            const e = porFecha[f];
            const it = e ? e.ids.map((id) => items.find((x) => x.id === id)).find((x) => x && x.cat === 'Arriba') || e.ids.map((id) => items.find((x) => x.id === id)).find(Boolean) : null;
            const esHoy = f === hoyStr();
            return (
              <Press key={i} onPress={() => setDia(f)} style={{ width: W, aspectRatio: 0.8, padding: 2 }}>
                <View style={{ flex: 1, borderRadius: 10, backgroundColor: e ? C.card : 'transparent', borderWidth: dia === f ? 2 : esHoy ? 2 : e ? 1 : 0, borderColor: dia === f ? C.ink : esHoy ? C.accent : C.line, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {fotos[f] ? <Image source={{ uri: fotos[f] }} style={{ position: 'absolute', width: '100%', height: '100%' }} /> : it ? <Mini it={it} size={30} /> : null}
                  <Text selectable={false} style={{ position: 'absolute', top: 2, left: 4, fontSize: 10, fontWeight: '700', color: fotos[f] ? '#FFF' : C.muted }}>{d}</Text>
                </View>
              </Press>
            );
          })}
        </View>
        {dia ? (
          <FadeIn key={dia} style={[card, { padding: 14, marginTop: 14 }]}>
            <Text style={T.h3}>{dia.split('-').reverse().join('/')}</Text>
            {fotos[dia] ? (
              <Press onPress={() => verImagen({ uri: fotos[dia] }, 'Foto del día', dia)} style={{ marginTop: 8 }}>
                <Image source={{ uri: fotos[dia] }} style={{ width: '100%', aspectRatio: 0.8, borderRadius: 14 }} />
              </Press>
            ) : null}
            {piezas.length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                {piezas.map((p) => (
                  <Press key={p.id} onPress={() => (p.uri ? verImagen({ uri: p.uri }, p.nombre || p.cat, p.color) : null)} style={{ width: 70, alignItems: 'center' }}>
                    <Mini it={p} size={64} />
                    <Text selectable={false} numberOfLines={1} style={{ fontSize: 10, color: C.muted }}>{p.nombre || p.cat}</Text>
                  </Press>
                ))}
              </View>
            ) : <Text style={[T.small, { marginTop: 6 }]}>No anotaste outfit este día.</Text>}
            <Button title={fotos[dia] ? '📸 Cambiar foto del día' : '📸 Agregar foto de cómo te veías'} kind="light" onPress={() => fotoDia(dia)} style={{ marginTop: 12 }} />
          </FadeIn>
        ) : <Text style={[T.small, { marginTop: 12, textAlign: 'center' }]}>Toca un día para ver qué te pusiste. Los días se llenan cuando tocas "Me lo pongo hoy".</Text>}
      </ScrollView>
    </Modal>
  );
}
