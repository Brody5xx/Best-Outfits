// 🎉 Outfit para un evento (con plan B)
import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Button, Chip, Press, Text } from './ui';
import { preguntarEstilista, SIN_CLAVE } from './ia';
import { Burbuja, contexto } from './screens/Estilista';
import { leerArmario } from './armario';
import { nombreEstilista } from './yo';
import ClaveIA from './ClaveIA';
import { anotar } from './logros';
import { setPantalla } from './contexto';

const K = 'eventos:lista';
const EVENTOS = ['💍 Boda', '🏖️ Boda en la playa', '❤️ Cita', '💼 Entrevista de trabajo', '🎂 Cumpleaños', '🍽️ Cena elegante', '🎉 Fiesta', '⛪ Iglesia', '🎤 Concierto', '✈️ Viaje', '🎓 Graduación', '🏢 Reunión de trabajo'];
const CLIMAS = ['☀️ Calor', '🌤️ Fresco', '❄️ Frío', '🌧️ Puede llover'];
const HORAS = ['🌅 De día', '🌙 De noche'];

export default function Evento({ visible, onClose }) {
  const [ev, setEv] = useState('');
  const [desc, setDesc] = useState('');
  const [clima, setClima] = useState('');
  const [hora, setHora] = useState('');
  const [res, setRes] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [err, setErr] = useState('');
  const [sinClave, setSinClave] = useState(false);
  const [guardados, setGuardados] = useState([]);
  const [armario, setArmario] = useState([]);
  useEffect(() => {
    if (!visible) return;
    AsyncStorage.getItem(K).then((t) => setGuardados(t ? JSON.parse(t) : [])).catch(() => {});
    leerArmario().then(setArmario);
    setPantalla('Armario › Outfit para un evento');
  }, [visible]);

  const armar = async () => {
    const que = [ev, desc.trim()].filter(Boolean).join(': ');
    if (!que) { setErr('Elige un evento o escríbelo.'); return; }
    setErr(''); setRes(null); setCargando(true);
    try {
      const ctx = await contexto();
      ctx.pantalla = 'Armando outfit para un evento';
      const pedido = `Tengo este evento: ${que}. ${hora ? 'Es ' + hora.replace(/^\S+\s/, '').toLowerCase() + '. ' : ''}${clima ? 'Clima: ' + clima.replace(/^\S+\s/, '').toLowerCase() + '. ' : ''}` +
        'Ármame el MEJOR outfit para ese evento usando SOLO ropa de mi armario (nómbrala como está guardada), en un bloque [[OUTFIT ...]] con medias. ' +
        'Explica en 3 pasos cortos por qué es perfecto para ese evento (código de vestimenta, colores, formalidad). ' +
        'Luego un PLAN B en otro bloque [[OUTFIT ...]] (por si llueve, hace frío o el evento resulta más formal). ' +
        'Si me falta alguna prenda clave para ese evento, dime cuál comprar. Termina con un tip de accesorios y de arreglo personal (pelo, barba, perfume).';
      const r = await preguntarEstilista([{ id: 1, rol: 'yo', texto: pedido }], ctx);
      setRes(r);
      const n = [{ id: Date.now(), que, clima, hora, texto: r }, ...guardados].slice(0, 15);
      setGuardados(n); AsyncStorage.setItem(K, JSON.stringify(n)).catch(() => {});
      anotar({ eventos: 1 });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      if (e.message === SIN_CLAVE) setSinClave(true); else setErr(e.message || 'Algo salió mal.');
    } finally { setCargando(false); }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>🎉 Outfit para un evento</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Dime a dónde vas y {nombreEstilista()} te arma el outfit con tu ropa, más un plan B.</Text>
        {sinClave ? <ClaveIA onListo={() => setSinClave(false)} /> : null}
        <Text style={[T.label, { marginTop: 14 }]}>¿Qué evento?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
          {EVENTOS.map((e) => <Chip key={e} label={e} active={ev === e} onPress={() => setEv(ev === e ? '' : e)} />)}
        </View>
        <TextInput value={desc} onChangeText={setDesc} placeholder="Detalles (ej. boda en un jardín, código: cóctel)" placeholderTextColor={C.muted} multiline
          style={{ backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 12, color: C.ink, fontSize: 15, minHeight: 60, textAlignVertical: 'top', marginTop: 6 }} />
        <Text style={[T.label, { marginTop: 12 }]}>¿A qué hora y con qué clima?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
          {HORAS.map((h) => <Chip key={h} label={h} active={hora === h} onPress={() => setHora(hora === h ? '' : h)} />)}
          {CLIMAS.map((c) => <Chip key={c} label={c} active={clima === c} onPress={() => setClima(clima === c ? '' : c)} />)}
        </View>
        <Button title={cargando ? `${nombreEstilista()} está pensando…` : '✨ Ármame el outfit'} onPress={armar} disabled={cargando} style={{ marginTop: 14 }} />
        {err ? <Text style={{ color: C.bad, fontWeight: '600', marginTop: 10 }}>{err}</Text> : null}
        {res ? <FadeIn style={{ marginTop: 16 }}><Burbuja m={{ id: 'ev', rol: 'ia', texto: res }} armario={armario} delay={0} /></FadeIn> : null}
        {guardados.length && !res ? (
          <View style={{ marginTop: 20 }}>
            <Text style={T.h3}>🗂️ Eventos anteriores</Text>
            {guardados.map((g) => (
              <Press key={g.id} onPress={() => setRes(g.texto)} style={[card, { padding: 12, marginTop: 8 }]}>
                <Text selectable={false} style={{ color: C.ink, fontWeight: '600' }}>{g.que}</Text>
                <Text selectable={false} style={T.small}>{[g.hora, g.clima].filter(Boolean).join(' · ') || 'Toca para ver el outfit'}</Text>
              </Press>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </Modal>
  );
}
