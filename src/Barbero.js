// 💈 Recordatorio del barbero + historial de cortes con fotos
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Image, Modal, ScrollView, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Text } from './ui';
import { leer, guardar } from './armario';
import { tomarFoto, guardarFoto } from './fotos';
import { verImagen } from './Visor';
import { getPerfilMuneco } from './dibujos';
import { CORTES, BARBAS, Cara, recomendar } from './Barba';

const W = Dimensions.get('window').width;
const DIA = 86400000;
const K = 'barbero:datos';
const FREQ = { 'fade-quiff': 18, pompadour: 25, crew: 25, buzz: 10, textura: 21, 'lados-medianos': 28, 'fade-bajo': 21, 'rizos-fade': 18, 'afro-corto': 25, twists: 12 };
const FREQ_BARBA = { sombra: 3, corta: 7, 'lados-cortos': 7, completa: 14, redondeada: 14, ancha: 14, candado: 4, chivo: 4, bigote: 7 };
const fecha = (ms) => new Date(ms).toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' });

function Anillo({ p, centro, sub, color }) {
  const a = useRef(new Animated.Value(0)).current;
  const [v, setV] = useState(0);
  useEffect(() => { a.setValue(0); const id = a.addListener(({ value }) => setV(value)); Animated.timing(a, { toValue: p, duration: 1000, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); return () => a.removeListener(id); }, [p]);
  const r = 52, L = 2 * Math.PI * r;
  return (
    <View style={{ width: 130, height: 130, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={130} height={130} style={{ position: 'absolute' }}>
        <Circle cx={65} cy={65} r={r} stroke={C.chip} strokeWidth={10} fill="none" />
        <Circle cx={65} cy={65} r={r} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (1 - Math.min(1, v))} transform="rotate(-90 65 65)" />
      </Svg>
      <Text style={{ fontSize: 26, fontWeight: '800', color: C.ink }}>{centro}</Text>
      <Text style={{ fontSize: 11, color: C.muted }}>{sub}</Text>
    </View>
  );
}
async function avisar(id, cuando, titulo, cuerpo) {
  try {
    await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
    if (!cuando || cuando <= Date.now()) return;
    let p = await Notifications.getPermissionsAsync();
    if (!p.granted) p = await Notifications.requestPermissionsAsync();
    if (!p.granted) return;
    const d = new Date(cuando); d.setHours(10, 0, 0, 0);
    await Notifications.scheduleNotificationAsync({ identifier: id, content: { title: titulo, body: cuerpo, data: { ir: 'armario' } }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: d, channelId: 'manana' } });
  } catch (e) {}
}
function Contador({ titulo, ultimo, cada, onHoy, onCada, opciones, nombre, etiqueta }) {
  const dias = ultimo ? Math.floor((Date.now() - ultimo) / DIA) : null;
  const faltan = ultimo ? cada - dias : null;
  const col = faltan == null ? C.muted : faltan <= 0 ? C.bad : faltan <= 3 ? C.accent : C.good;
  return (
    <View style={[card, { padding: 14, marginTop: 12 }]}>
      <Text style={T.h3}>{titulo}</Text>
      {nombre ? <Text style={T.small}>{nombre}</Text> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 }}>
        <Anillo p={ultimo ? dias / cada : 0} centro={faltan == null ? '—' : faltan <= 0 ? 'Ya' : String(faltan)} sub={faltan == null ? 'sin fecha' : faltan <= 0 ? 'toca hoy' : faltan === 1 ? 'día' : 'días'} color={col} />
        <View style={{ flex: 1 }}>
          <Text style={[T.body, { fontWeight: '700', color: col }]}>{faltan == null ? 'Toca el botón el día que te cortes.' : faltan <= 0 ? `Ya toca ${etiqueta}.` : `Faltan ${faltan} ${faltan === 1 ? 'día' : 'días'}.`}</Text>
          {ultimo ? <Text style={T.small}>Último: {fecha(ultimo)} (hace {dias} {dias === 1 ? 'día' : 'días'})</Text> : null}
          {ultimo ? <Text style={T.small}>Próximo: {fecha(ultimo + cada * DIA)}</Text> : null}
        </View>
      </View>
      <Button title={`Me ${etiqueta === 'cortarte el pelo' ? 'corté' : 'recorté'} hoy`} onPress={onHoy} style={{ marginTop: 12 }} />
      <Text style={[T.label, { marginTop: 10 }]}>Cada cuánto</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{opciones.map(([d, n]) => <Chip key={d} label={n} active={cada === d} onPress={() => onCada(d)} />)}</View>
    </View>
  );
}

export function Barbero({ visible, onClose, inicial }) {
  const [d, setD] = useState(inicial || null);
  const [elegir, setElegir] = useState(false);
  const [pedirFoto, setPedirFoto] = useState(false);
  const [es, setEs] = useState(false);
  useEffect(() => {
    if (!visible) return;
    setPedirFoto(false); setElegir(false);
    (async () => {
      const x = await leer(K, null);
      if (x) { setD(x); return; }
      const b = await leer('barba:resultado', null);
      const rec = b && b.forma ? recomendar(b) : null;
      const corte = rec ? rec.cortes[0].k : 'crew';
      const mb = (getPerfilMuneco() || {}).barba;
      const barba = rec ? rec.barbas[0].k : mb && mb !== 'ninguna' ? (BARBAS[mb] ? mb : 'corta') : null;
      setD({ corte, cada: FREQ[corte] || 21, ultimo: null, barba, cadaB: barba ? FREQ_BARBA[barba] || 7 : 7, ultimoB: null, fotos: [] });
    })();
  }, [visible]);
  const poner = (n) => { setD(n); guardar(K, n).catch(() => {}); return n; };
  if (!d) return null;
  const c = CORTES[d.corte] || CORTES.crew;
  const fav = (d.fotos || []).find((f) => f.fav);
  const corteHoy = () => {
    const n = poner({ ...d, ultimo: Date.now() });
    avisar('barbero-corte', n.ultimo + n.cada * DIA, 'Ya toca ir al barbero', `Tu ${c.n.toLowerCase()} se ve mejor recién cortado.`);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setPedirFoto(true);
  };
  const barbaHoy = () => {
    const n = poner({ ...d, ultimoB: Date.now() });
    avisar('barbero-barba', n.ultimoB + n.cadaB * DIA, 'Toca recortar la barba', 'Repasa la forma y las líneas del cuello y las mejillas.');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  const agregarFoto = async (desde) => {
    const u = await tomarFoto(desde);
    if (!u) return;
    try {
      const id = 'corte-' + Date.now().toString(36);
      const uri = await guardarFoto(u, id);
      poner({ ...d, fotos: [{ id, uri, fecha: Date.now(), corte: d.corte, fav: !(d.fotos || []).length }, ...(d.fotos || [])].slice(0, 30) });
      setPedirFoto(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {}
  };
  const lado = (W - 40 - 28 - 16) / 3;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>Barbero</Text></FadeIn>
        <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>Te aviso cuándo toca el próximo corte y guardo fotos de tus cortes para que le enseñes al barbero el que más te gustó.</Text></FadeIn>

        <FadeIn delay={100} style={[card, { padding: 14, marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
          <Cara forma="ovalada" barba={d.barba || 'ninguna'} corte={d.corte} size={84} fondo={C.chip} />
          <View style={{ flex: 1 }}>
            <Text style={T.small}>Tu corte</Text>
            <Text style={T.h3}>{c.n}</Text>
            <Press onPress={() => setElegir(!elegir)}><Text style={{ color: C.accent, fontWeight: '700', marginTop: 4 }}>{elegir ? 'Listo' : 'Cambiar'}</Text></Press>
          </View>
        </FadeIn>
        {elegir ? (
          <FadeIn style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
            {Object.entries(CORTES).map(([k, x]) => <Chip key={k} label={x.n.split(' (')[0]} active={d.corte === k} onPress={() => { poner({ ...d, corte: k, cada: FREQ[k] || d.cada }); Haptics.selectionAsync().catch(() => {}); }} />)}
          </FadeIn>
        ) : null}

        <Contador titulo="Próximo corte" etiqueta="cortarte el pelo" ultimo={d.ultimo} cada={d.cada} onHoy={corteHoy}
          onCada={(x) => { const n = poner({ ...d, cada: x }); if (n.ultimo) avisar('barbero-corte', n.ultimo + x * DIA, 'Ya toca ir al barbero', `Tu ${c.n.toLowerCase()} se ve mejor recién cortado.`); Haptics.selectionAsync().catch(() => {}); }}
          opciones={[[7, '1 semana'], [14, '2 semanas'], [18, '2½ semanas'], [21, '3 semanas'], [28, '4 semanas'], [35, '5 semanas']]} />
        {pedirFoto ? (
          <FadeIn style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}>
            <Text style={T.h3}>¿Le tomas una foto a tu corte?</Text>
            <Text style={T.small}>Así sabes cuál te gustó más y se lo enseñas al barbero la próxima vez.</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <Button title="Selfie" onPress={() => agregarFoto('selfie')} style={{ flex: 1 }} />
              <Button title="Ahora no" kind="light" onPress={() => setPedirFoto(false)} style={{ flex: 1 }} />
            </View>
          </FadeIn>
        ) : null}

        {d.barba ? (
          <Contador titulo="Recortar la barba" etiqueta="recortar la barba" nombre={(BARBAS[d.barba] || {}).n} ultimo={d.ultimoB} cada={d.cadaB} onHoy={barbaHoy}
            onCada={(x) => { const n = poner({ ...d, cadaB: x }); if (n.ultimoB) avisar('barbero-barba', n.ultimoB + x * DIA, 'Toca recortar la barba', 'Repasa la forma y las líneas del cuello y las mejillas.'); Haptics.selectionAsync().catch(() => {}); }}
            opciones={[[3, '3 días'], [5, '5 días'], [7, '1 semana'], [10, '10 días'], [14, '2 semanas']]} />
        ) : null}

        <FadeIn delay={140} style={[card, { padding: 14, marginTop: 12 }]}>
          <Text style={T.h3}>Qué decirle al barbero</Text>
          <View style={{ backgroundColor: C.bg, borderRadius: 10, padding: 12, marginTop: 8, borderWidth: 1, borderColor: C.line }}>
            <Text selectable style={{ color: C.ink, fontSize: 15 }}>{es ? c.es : c.en}</Text>
            {d.barba && BARBAS[d.barba] ? <Text selectable style={{ color: C.ink, fontSize: 15, marginTop: 8 }}>{es ? BARBAS[d.barba].es : BARBAS[d.barba].en}</Text> : null}
            <Press onPress={() => setEs(!es)}><Text selectable={false} style={{ color: C.accent, fontWeight: '700', fontSize: 12, marginTop: 8 }}>{es ? 'Ver en inglés' : 'Ver en español'}</Text></Press>
          </View>
        </FadeIn>

        {fav ? (
          <FadeIn delay={180} style={[card, { padding: 14, marginTop: 12 }]}>
            <Text style={T.h3}>Tu corte favorito</Text>
            <Text style={T.small}>Enséñale esta foto al barbero. Toca para verla grande.</Text>
            <Press onPress={() => verImagen({ uri: fav.uri }, 'Mi corte favorito', fecha(fav.fecha))}>
              <Image source={{ uri: fav.uri }} style={{ width: '100%', height: W * 0.9, borderRadius: 14, marginTop: 10, backgroundColor: C.chip }} resizeMode="cover" />
            </Press>
            <Text style={[T.small, { marginTop: 6 }]}>{fecha(fav.fecha)} · {(CORTES[fav.corte] || c).n}</Text>
          </FadeIn>
        ) : null}

        <FadeIn delay={220} style={[card, { padding: 14, marginTop: 12 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[T.h3, { flex: 1 }]}>Mis cortes ({(d.fotos || []).length})</Text>
            <Press onPress={() => agregarFoto('selfie')}><Text style={{ color: C.accent, fontWeight: '700' }}>+ Foto</Text></Press>
          </View>
          {(d.fotos || []).length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              {d.fotos.map((f, i) => (
                <FadeIn key={f.id} delay={i * 40} style={{ width: lado }}>
                  <Press onPress={() => verImagen({ uri: f.uri }, (CORTES[f.corte] || c).n, fecha(f.fecha))}>
                    <Image source={{ uri: f.uri }} style={{ width: lado, height: lado * 1.25, borderRadius: 10, backgroundColor: C.chip, borderWidth: f.fav ? 3 : 0, borderColor: C.accent }} />
                  </Press>
                  <Text style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{fecha(f.fecha)}</Text>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 }}>
                    <Press onPress={() => { poner({ ...d, fotos: d.fotos.map((x) => ({ ...x, fav: x.id === f.id })) }); Haptics.selectionAsync().catch(() => {}); }}><Text style={{ fontSize: 11, fontWeight: '700', color: f.fav ? C.accent : C.ink }}>{f.fav ? 'Favorito' : 'Hacer favorito'}</Text></Press>
                    <Press onPress={() => poner({ ...d, fotos: d.fotos.filter((x) => x.id !== f.id) })}><Text style={{ fontSize: 11, color: C.muted }}>Quitar</Text></Press>
                  </View>
                </FadeIn>
              ))}
            </View>
          ) : <Text style={[T.small, { marginTop: 6 }]}>Todavía no tienes fotos. Tómate una el día que te cortes.</Text>}
        </FadeIn>
      </ScrollView>
    </Modal>
  );
}
