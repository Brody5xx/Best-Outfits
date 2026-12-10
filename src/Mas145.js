// ⚖️ ¿Cuál me pongo? · 🧽 Mancha con foto · 🔍 ¿Es de buena calidad? · 🏷️ Calendario de rebajas · 📅 Preparación para un evento · ✈️ Viaje en avión
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Easing, Image, Modal, ScrollView, TextInput, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Text, Muneco } from './ui';
import { leer, guardar, hoyStr, tipoDe, baseDe, nombreTipo, KEY_DIARIO, revisar, votarOutfit } from './armario';
import { tomarFoto, achicar } from './fotos';
import { compararOutfits, analizarMancha, analizarCalidad, leerClave } from './ia';
import { ropaDeIds } from './retos';
import { MiniFoto, K_DESEOS } from './Nuevas';
import { nombreColor } from './LectorColor';
import { puntuarOutfits } from './Mas144';

const W = Dimensions.get('window').width;
const DIA = 86400000;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function Hoja({ visible, onClose, titulo, intro, children }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>{titulo}</Text></FadeIn>
        {intro ? <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>{intro}</Text></FadeIn> : null}
        {visible ? children : null}
      </ScrollView>
    </Modal>
  );
}
function Escaneo({ uri, alto = 1.1 }) {
  const a = useRef(new Animated.Value(0)).current;
  const lado = W - 40;
  useEffect(() => { const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.timing(a, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.quad), useNativeDriver: true })])); l.start(); return () => l.stop(); }, []);
  return (
    <View style={{ width: lado, height: lado * alto, borderRadius: 18, overflow: 'hidden', marginTop: 14, backgroundColor: '#000' }}>
      <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, height: 3, backgroundColor: C.accent, shadowColor: C.accent, shadowOpacity: 1, shadowRadius: 10, elevation: 6, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [8, lado * alto - 10] }) }] }} />
    </View>
  );
}
function Nota({ n, titulo, size = 96 }) {
  const a = useRef(new Animated.Value(0)).current;
  const [v, setV] = useState(0);
  useEffect(() => { a.setValue(0); const id = a.addListener(({ value }) => setV(value)); Animated.timing(a, { toValue: n || 0, duration: 1000, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); return () => a.removeListener(id); }, [n]);
  const r = size / 2 - 8, L = 2 * Math.PI * r;
  const col = n >= 8 ? C.good : n >= 5 ? C.accent : C.bad;
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.chip} strokeWidth={8} fill="none" />
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={col} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (1 - v / 10)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        </Svg>
        <Text style={{ fontSize: 24, fontWeight: '800', color: C.ink }}>{n == null ? '—' : Math.round(v)}</Text>
      </View>
      {titulo ? <Text style={[T.small, { marginTop: 2 }]}>{titulo}</Text> : null}
    </View>
  );
}
async function programar(id, cuando, titulo, cuerpo) {
  try {
    await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
    if (!cuando || cuando.getTime() <= Date.now()) return false;
    let p = await Notifications.getPermissionsAsync();
    if (!p.granted) p = await Notifications.requestPermissionsAsync();
    if (!p.granted) return false;
    await Notifications.scheduleNotificationAsync({ identifier: id, content: { title: titulo, body: cuerpo, data: { ir: 'armario' } }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: cuando, channelId: 'manana' } });
    return true;
  } catch (e) { return false; }
}

// ======================= ⚖️ ¿Cuál me pongo? =======================
const OCAS = ['Trabajo', 'Casual', 'Cita', 'Evento formal', 'Salir de noche', 'Entrevista'];
const describir = (piezas) => piezas.map((x) => `${nombreTipo(tipoDe(x))}${x.nombre ? ' "' + x.nombre + '"' : ''} color ${x.hex ? nombreColor(x.hex).toLowerCase() : x.color || ''}`).join(', ');
export function CualMePongo({ visible, onClose, items, onUsar }) {
  const [cands, setCands] = useState([]);
  const [A, setA] = useState(null), [B, setB] = useState(null);
  const [eligiendo, setEligiendo] = useState(null);
  const [oc, setOc] = useState('Casual');
  const [res, setRes] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const corona = useRef(new Animated.Value(0)).current;
  const byId = useMemo(() => Object.fromEntries(items.map((x) => [x.id, x])), [items]);
  useEffect(() => {
    if (!visible) return;
    setA(null); setB(null); setRes(null); setError(''); setEligiendo('A');
    (async () => {
      const diario = await leer(KEY_DIARIO, []);
      const fav = await leer('favoritos:lista', []);
      const vistos = new Set(); const l = [];
      const add = (ids, origen) => { const o = ropaDeIds(ids, byId); if (!o) return; const k = o.piezas.map((x) => x.id).sort().join('|'); if (vistos.has(k)) return; vistos.add(k); l.push({ k, ids: o.piezas.map((x) => x.id), r: o.r, piezas: o.piezas, origen }); };
      fav.forEach((f) => add(f.ids || [], 'Favorito'));
      puntuarOutfits(diario, items).slice(0, 8).forEach((o) => add(o.ids, 'De tus mejores'));
      diario.slice(0, 20).forEach((d) => add(d.ids || [], 'Lo usaste el ' + new Date(d.fecha + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'short' })));
      setCands(l.slice(0, 30));
    })();
  }, [visible]);
  useEffect(() => { corona.setValue(0); if (res) Animated.spring(corona, { toValue: 1, friction: 4, useNativeDriver: true }).start(); }, [res]);
  const elegir = (o) => { Haptics.selectionAsync().catch(() => {}); setRes(null); if (eligiendo === 'A') { setA(o); setEligiendo(B ? null : 'B'); } else { setB(o); setEligiendo(null); } };
  const notaDe = (o) => { try { const r = revisar(o.r); return r && typeof r.nota === 'number' ? Math.round(r.nota) : null; } catch (e) { return null; } };
  const comparar = async () => {
    setError(''); setCargando(true); setRes(null);
    const c = await leer('clima:ultimo', null).catch(() => null);
    const ctx = `Ocasión: ${oc}.` + (c && Date.now() - (c.fecha || 0) < 18 * 3600000 ? ` Clima de hoy: sensación ${c.sens ?? c.temp}°C, máxima ${c.max}°C${c.lluvia ? ', lluvia' : ''}${c.nieve ? ', nieve' : ''}.` : '');
    try {
      if (!(await leerClave())) throw new Error('sin');
      const d = await compararOutfits(describir(A.piezas), describir(B.piezas), ctx);
      setRes(d);
    } catch (e) {
      const na = notaDe(A) || 0, nb = notaDe(B) || 0;
      setRes({ gana: nb > na ? 'B' : 'A', porque: 'Elegí por la nota de estilo (colores y combinación). Conecta la IA para que también tome en cuenta la ocasión y el clima.', a: {}, b: {}, local: true });
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setCargando(false);
  };
  const Lado = ({ o, l }) => {
    const gana = res && res.gana === l;
    const n = o ? notaDe(o) : null;
    return (
      <Press onPress={() => { setEligiendo(l); setRes(null); }} style={[card, { flex: 1, padding: 8, alignItems: 'center', borderWidth: gana ? 3 : eligiendo === l ? 2 : 1, borderColor: gana ? C.good : eligiendo === l ? C.ink : C.line, opacity: res && !gana ? 0.65 : 1 }]}>
        {gana ? <Animated.View style={{ position: 'absolute', top: -14, zIndex: 2, backgroundColor: C.good, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, transform: [{ scale: corona }] }}><Text selectable={false} style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>PONTE ESTE</Text></Animated.View> : null}
        <Text style={{ fontWeight: '800', color: C.ink }}>Outfit {l}</Text>
        {o ? <><Muneco ropa={o.r} height={190} vivo={false} girable={false} />{n != null ? <Text style={T.small}>Nota de estilo: {n}/10</Text> : null}</> : <View style={{ height: 190, alignItems: 'center', justifyContent: 'center' }}><Text style={[T.small, { textAlign: 'center' }]}>Toca para elegir abajo</Text></View>}
      </Press>
    );
  };
  return (
    <Hoja visible={visible} onClose={onClose} titulo="¿Cuál me pongo?" intro="Elige dos outfits y te digo cuál va mejor para hoy, y por qué.">
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}><Lado o={A} l="A" /><Lado o={B} l="B" /></View>
      {eligiendo ? (
        <FadeIn key={eligiendo} style={[card, { padding: 12, marginTop: 12 }]}>
          <Text style={T.h3}>Elige el outfit {eligiendo}</Text>
          {cands.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
              {cands.map((o) => (
                <Press key={o.k} onPress={() => elegir(o)} style={{ marginRight: 10, padding: 6, borderRadius: 12, borderWidth: 1, borderColor: C.line, width: 130 }}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 3 }}>{o.piezas.slice(0, 4).map((x) => <MiniFoto key={x.id} it={x} w={56} h={62} />)}</View>
                  <Text numberOfLines={1} style={{ fontSize: 10, color: C.muted, marginTop: 4 }}>{o.origen}</Text>
                </Press>
              ))}
            </ScrollView>
          ) : <Text style={[T.small, { marginTop: 6 }]}>Todavía no tienes outfits guardados. Guarda favoritos o marca lo que usas cada día.</Text>}
        </FadeIn>
      ) : null}
      <Text style={[T.label, { marginTop: 14 }]}>¿A dónde vas?</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>{OCAS.map((o) => <Chip key={o} label={o} active={oc === o} onPress={() => { setOc(o); setRes(null); }} />)}</View>
      <Button title={cargando ? 'Comparando…' : '¿Cuál me pongo?'} disabled={!A || !B || cargando} onPress={comparar} style={{ marginTop: 12 }} />
      {cargando ? <ActivityIndicator color={C.accent} style={{ marginTop: 10 }} /> : null}
      {error ? <Text style={[T.body, { color: C.bad, marginTop: 10 }]}>{error}</Text> : null}
      {res ? (
        <FadeIn style={[card, { padding: 16, marginTop: 12, borderWidth: 2, borderColor: C.good }]}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: C.good }}>Ponte el outfit {res.gana}</Text>
          <Text style={[T.body, { marginTop: 6 }]}>{res.porque}</Text>
          {[['A', res.a], ['B', res.b]].filter(([, x]) => x && (x.bien || x.mejorar)).map(([l, x]) => (
            <View key={l} style={{ marginTop: 10 }}>
              <Text style={{ fontWeight: '800', color: C.ink }}>Outfit {l}</Text>
              {x.bien ? <Text style={T.small}>✓ {x.bien}</Text> : null}
              {x.mejorar ? <Text style={T.small}>→ {x.mejorar}</Text> : null}
            </View>
          ))}
          {onUsar ? <Button title={`Ponerme el ${res.gana} hoy`} onPress={() => { const o = res.gana === 'A' ? A : B; const p = o.piezas.filter((x) => ['Arriba', 'Abajo', 'Zapatos'].includes(x.cat)); votarOutfit(p.map((x) => x.id), p.map((x) => tipoDe(x)), 1).catch(() => {}); onUsar(o.ids); }} style={{ marginTop: 12 }} /> : null}
        </FadeIn>
      ) : null}
    </Hoja>
  );
}

// ======================= 🧽 Quitar una mancha con foto =======================
export function ManchaFoto({ visible, onClose }) {
  const [uri, setUri] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [res, setRes] = useState(null);
  const [error, setError] = useState('');
  const [hechos, setHechos] = useState({});
  useEffect(() => { if (visible) { setUri(null); setRes(null); setError(''); setHechos({}); } }, [visible]);
  const foto = async (desde) => {
    setError('');
    if (!(await leerClave())) { setError('Para reconocer la mancha, conecta la IA en la pestaña IA. Mientras tanto, mira la guía de manchas en Aprende.'); return; }
    const u = await tomarFoto(desde);
    if (!u) return;
    setUri(u); setRes(null); setHechos({}); setCargando(true);
    try { const img = await achicar(u, 900, true); setRes(await analizarMancha(img.base64)); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); } catch (e) { setError('No pude ver bien la mancha. Toma la foto de cerca, con buena luz y sin flash.'); }
    setCargando(false);
  };
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Quitar una mancha" intro="Tómale una foto de cerca a la mancha. Te digo qué es y cómo quitarla paso a paso sin dañar la prenda.">
      {!cargando && !res ? (
        <>
          <FadeIn delay={80} style={[card, { padding: 14, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={T.body}>Mientras más rápido, mejor: una mancha fresca sale mucho más fácil. Y no la metas a la secadora hasta que salga: el calor la deja para siempre.</Text></FadeIn>
          <Button title="Tomar foto de la mancha" onPress={() => foto('camara')} style={{ marginTop: 14 }} />
          <Button title="Elegir de la galería" kind="light" onPress={() => foto('galeria')} style={{ marginTop: 8 }} />
        </>
      ) : null}
      {error ? <Text style={[T.body, { color: C.bad, marginTop: 12 }]}>{error}</Text> : null}
      {cargando && uri ? <View style={{ alignItems: 'center' }}><Escaneo uri={uri} alto={0.9} /><View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}><ActivityIndicator color={C.accent} /><Text style={T.body}>Mirando la mancha y la tela…</Text></View></View> : null}
      {res ? (
        <>
          <FadeIn style={[card, { padding: 14, marginTop: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }]}>
            {uri ? <Image source={{ uri }} style={{ width: 80, height: 80, borderRadius: 12 }} /> : null}
            <View style={{ flex: 1 }}>
              <Text style={T.small}>Parece</Text>
              <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink }}>{res.mancha}</Text>
              <Text style={T.small}>{res.tela ? 'En ' + res.tela.toLowerCase() + ' · ' : ''}{res.seguro}% seguro</Text>
            </View>
          </FadeIn>
          {res.urgente ? <FadeIn delay={80} style={[card, { padding: 12, marginTop: 10, borderColor: C.accent, borderWidth: 1.5 }]}><Text style={{ color: C.ink, fontWeight: '700' }}>{res.urgente}</Text></FadeIn> : null}
          {res.tintoreria ? <FadeIn delay={100} style={[card, { padding: 12, marginTop: 10, borderColor: C.bad, borderWidth: 1.5 }]}><Text style={{ color: C.bad, fontWeight: '800' }}>Mejor llévala a la tintorería</Text><Text style={T.small}>Por la tela o el tipo de mancha, en casa podrías dañarla.</Text></FadeIn> : null}
          {res.necesitas.length ? <FadeIn delay={140} style={[card, { padding: 14, marginTop: 10 }]}><Text style={T.h3}>Necesitas</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>{res.necesitas.map((x) => <Chip key={x} label={x} />)}</View></FadeIn> : null}
          <FadeIn delay={180} style={[card, { padding: 14, marginTop: 10 }]}>
            <Text style={T.h3}>Paso a paso</Text>
            <Text style={T.small}>Toca cada paso cuando lo hagas.</Text>
            {res.pasos.map((p, i) => (
              <FadeIn key={i} delay={220 + i * 80}>
                <Press onPress={() => { Haptics.selectionAsync().catch(() => {}); setHechos({ ...hechos, [i]: !hechos[i] }); }} style={{ flexDirection: 'row', gap: 10, marginTop: 10, opacity: hechos[i] ? 0.5 : 1 }}>
                  <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: hechos[i] ? C.good : C.ink, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 13 }}>{hechos[i] ? '✓' : i + 1}</Text></View>
                  <Text style={[T.body, { flex: 1, textDecorationLine: hechos[i] ? 'line-through' : 'none' }]}>{p}</Text>
                </Press>
              </FadeIn>
            ))}
          </FadeIn>
          {res.no.length ? <FadeIn delay={260} style={[card, { padding: 14, marginTop: 10 }]}><Text style={[T.h3, { color: C.bad }]}>No hagas esto</Text>{res.no.map((x, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>×  {x}</Text>)}</FadeIn> : null}
          {res.nota ? <Text style={[T.small, { marginTop: 10 }]}>{res.nota}</Text> : null}
          <Text style={[T.small, { marginTop: 8 }]}>Prueba siempre primero en una parte escondida de la prenda.</Text>
          <Button title="Otra mancha" kind="light" onPress={() => { setRes(null); setUri(null); }} style={{ marginTop: 12 }} />
        </>
      ) : null}
    </Hoja>
  );
}

// ======================= 🔍 ¿Es de buena calidad? =======================
const REVISA = [
  ['Tira suave de una costura', 'Si se abre o se ven huecos entre las puntadas, está mal cosida.'],
  ['Ponla contra la luz', 'Si se ve mucho a través de la tela (y no es una tela de verano), es delgada y durará poco.'],
  ['Arruga la tela en tu mano 5 segundos', 'Si queda muy arrugada, se va a ver arrugada todo el día.'],
  ['Mira los botones', 'Bien cosidos, con hilo firme y, mejor, con un botón de repuesto.'],
  ['Mira el cierre', 'Los de metal (por ejemplo YKK) duran más que los de plástico delgado.'],
  ['Revisa las rayas o cuadros', 'En una prenda bien hecha, coinciden en las costuras y en los bolsillos.'],
  ['Mira por dentro', 'Costuras con remate limpio y sin hilos sueltos: señal de buena hechura.'],
];
export function CalidadPrenda({ visible, onClose }) {
  const [et, setEt] = useState(null), [co, setCo] = useState(null);
  const [precio, setPrecio] = useState('');
  const [prenda, setPrenda] = useState('');
  const [cargando, setCargando] = useState(false);
  const [res, setRes] = useState(null);
  const [error, setError] = useState('');
  const [rev, setRev] = useState({});
  useEffect(() => { if (visible) { setEt(null); setCo(null); setPrecio(''); setPrenda(''); setRes(null); setError(''); setRev({}); } }, [visible]);
  const foto = async (cual) => { const u = await tomarFoto('camara'); if (u) { if (cual === 'e') setEt(u); else setCo(u); setRes(null); } };
  const analizar = async () => {
    setError('');
    if (!(await leerClave())) { setError('Para leer la etiqueta, conecta la IA en la pestaña IA. Mientras tanto, usa la lista de abajo.'); return; }
    setCargando(true);
    try {
      const a = await achicar(et, 1000, true);
      const b = co ? await achicar(co, 900, true) : null;
      setRes(await analizarCalidad(a.base64, b && b.base64, precio.replace(/[^0-9.]/g, ''), prenda.trim()));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) { setError('No pude leer bien la etiqueta. Tómala de cerca, recta y con buena luz.'); }
    setCargando(false);
  };
  const VALE = { si: ['Vale la pena', C.good], depende: ['Depende del precio', C.accent], no: ['No vale la pena', C.bad] };
  const Slot = ({ uri, t, d, onPress }) => (
    <Press onPress={onPress} style={[card, { flex: 1, padding: 8, alignItems: 'center', minHeight: 140, justifyContent: 'center' }]}>
      {uri ? <Image source={{ uri }} style={{ width: '100%', height: 120, borderRadius: 10 }} /> : <><Text style={{ color: C.ink, fontWeight: '700', textAlign: 'center' }}>{t}</Text><Text style={[T.small, { textAlign: 'center', marginTop: 4 }]}>{d}</Text></>}
      {uri ? <Text style={[T.small, { marginTop: 4 }]}>Toca para cambiar</Text> : null}
    </Press>
  );
  return (
    <Hoja visible={visible} onClose={onClose} titulo="¿Es de buena calidad?" intro="En la tienda, tómale foto a la etiqueta de adentro (la que dice de qué está hecha) y, si puedes, a una costura de cerca.">
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        <Slot uri={et} t="Foto de la etiqueta" d="La de adentro, con la composición (obligatoria)" onPress={() => foto('e')} />
        <Slot uri={co} t="Foto de una costura" d="De cerca, por dentro o por fuera (opcional)" onPress={() => foto('c')} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
        <TextInput value={prenda} onChangeText={setPrenda} placeholder="¿Qué es? (ej: suéter)" placeholderTextColor={C.muted} style={{ flex: 1.4, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, color: C.ink }} />
        <TextInput value={precio} onChangeText={setPrecio} placeholder="Precio $" keyboardType="decimal-pad" placeholderTextColor={C.muted} style={{ flex: 1, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, color: C.ink }} />
      </View>
      <Button title={cargando ? 'Revisando…' : 'Revisar la calidad'} disabled={!et || cargando} onPress={analizar} style={{ marginTop: 12 }} />
      {cargando ? <ActivityIndicator color={C.accent} style={{ marginTop: 10 }} /> : null}
      {error ? <Text style={[T.body, { color: C.bad, marginTop: 10 }]}>{error}</Text> : null}
      {res ? (
        <>
          <FadeIn style={[card, { padding: 16, marginTop: 14, borderWidth: 2, borderColor: VALE[res.vale][1] }]}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: VALE[res.vale][1] }}>{VALE[res.vale][0]}</Text>
            <Text style={[T.body, { marginTop: 4 }]}>{res.porque}</Text>
            {res.precioJusto ? <Text style={[T.small, { marginTop: 6 }]}>Precio justo: <Text style={{ fontWeight: '800', color: C.ink }}>{res.precioJusto}</Text></Text> : null}
          </FadeIn>
          <FadeIn delay={100} style={[card, { padding: 14, marginTop: 10 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
              <Nota n={res.tela.nota} titulo="Tela" />
              {res.hechura.nota != null ? <Nota n={res.hechura.nota} titulo="Hechura" /> : null}
            </View>
            {res.composicion ? <Text style={[T.body, { marginTop: 10 }]}><Text style={{ fontWeight: '700' }}>Composición: </Text>{res.composicion}</Text> : null}
            {res.tela.explica ? <Text style={[T.small, { marginTop: 4 }]}>{res.tela.explica}</Text> : null}
            {res.hechura.senales.map((x, i) => <Text key={i} style={[T.small, { marginTop: 4 }]}>•  {x}</Text>)}
          </FadeIn>
          <FadeIn delay={160} style={[card, { padding: 14, marginTop: 10 }]}>
            {[['Cuánto dura', res.dura], ['Cómo lavarla', res.cuidado], ['Consejo', res.consejo]].filter(([, v]) => v).map(([t, v]) => <View key={t} style={{ marginTop: 6 }}><Text style={{ fontWeight: '700', color: C.ink }}>{t}</Text><Text style={T.small}>{v}</Text></View>)}
          </FadeIn>
        </>
      ) : null}
      <FadeIn delay={200} style={[card, { padding: 14, marginTop: 14 }]}>
        <Text style={T.h3}>Revisa tú mismo en la tienda</Text>
        <Text style={T.small}>Toca cada una cuando la revises.</Text>
        {REVISA.map(([t, d], i) => (
          <Press key={t} onPress={() => { Haptics.selectionAsync().catch(() => {}); setRev({ ...rev, [i]: !rev[i] }); }} style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: rev[i] ? C.good : C.muted, backgroundColor: rev[i] ? C.good : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{rev[i] ? <Text selectable={false} style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>✓</Text> : null}</View>
            <View style={{ flex: 1 }}><Text style={{ color: C.ink, fontWeight: '700' }}>{t}</Text><Text style={T.small}>{d}</Text></View>
          </Press>
        ))}
      </FadeIn>
    </Hoja>
  );
}

// ======================= 🏷️ Calendario de rebajas =======================
const nDia = (y, m, dow, n) => { const d = new Date(y, m, 1); const add = (dow - d.getDay() + 7) % 7; return new Date(y, m, 1 + add + (n - 1) * 7); };
const ultimoDia = (y, m, dow) => { const d = new Date(y, m + 1, 0); return new Date(y, m, d.getDate() - ((d.getDay() - dow + 7) % 7)); };
const fechaTxt = (d) => d.toLocaleDateString('es', { day: 'numeric', month: 'long' });
const REB = [
  { t: 'Liquidación de invierno', d: 'Después de Navidad, los abrigos, suéteres y botas bajan mucho (hasta 50 o 70%). El mejor mes para lo de invierno.', fechas: (y) => [['Martin Luther King Jr. Day', nDia(y, 0, 1, 3)]] },
  { t: 'Últimas rebajas de invierno', d: 'Lo que quedó de invierno baja todavía más. Buen mes para abrigos y botas si aún te faltan.', fechas: (y) => [["Presidents' Day", nDia(y, 1, 1, 3)]] },
  { t: 'Mes tranquilo', d: 'Llega la ropa de primavera a precio completo. Si puedes, espera.', fechas: () => [] },
  { t: 'Rebajas pequeñas', d: 'Algunas ofertas de primavera y lo último de invierno en liquidación.', fechas: () => [] },
  { t: 'Empiezan las de verano', d: 'Memorial Day trae las primeras rebajas de verano.', fechas: (y) => [['Memorial Day', ultimoDia(y, 4, 1)]] },
  { t: 'Día del Padre', d: 'Ofertas en ropa de hombre, relojes, perfumes y accesorios.', fechas: (y) => [['Día del Padre', nDia(y, 5, 0, 3)]] },
  { t: 'Fin de verano', d: 'Shorts, lino, sandalias y trajes de baño empiezan a bajar. También hay ofertas del 4 de julio.', fechas: (y) => [['4 de julio', new Date(y, 6, 4)]] },
  { t: 'Regreso a clases', d: 'Jeans, tenis, mochilas y básicos en oferta, y la liquidación de verano.', fechas: () => [] },
  { t: 'Labor Day', d: 'Grandes rebajas de lo de verano y de jeans.', fechas: (y) => [['Labor Day', nDia(y, 8, 1, 1)]] },
  { t: 'Llega lo de invierno', d: 'La ropa de invierno llega a precio completo. Si necesitas abrigo, espera a noviembre si puedes.', fechas: () => [] },
  { t: 'Black Friday', d: 'Los mejores descuentos del año en casi todo: abrigos, tenis, ropa de marca, perfumes y relojes.', fechas: (y) => { const bf = new Date(nDia(y, 10, 4, 4).getTime() + DIA); return [['Black Friday', bf], ['Cyber Monday', new Date(bf.getTime() + 3 * DIA)]]; } },
  { t: 'Navidad y fin de año', d: 'Ofertas de Navidad y, desde el 26, las liquidaciones de fin de año.', fechas: (y) => [['Liquidaciones después de Navidad', new Date(y, 11, 26)]] },
];
const CATS_REB = [
  { k: 'abrigos', n: 'Abrigos y chaquetas de invierno', m: [0, 1, 10], es: (x) => x.cat === 'Encima' },
  { k: 'sueteres', n: 'Suéteres y hoodies', m: [0, 1, 10], es: (x) => /sueter|hoodie|cardigan|sudadera|cuello-alto|polar/.test(baseDe(x.tipo)) },
  { k: 'botas', n: 'Botas', m: [0, 1, 10], es: (x) => /bota|chelsea|chukka/.test(baseDe(x.tipo)) },
  { k: 'jeans', n: 'Jeans y pantalones', m: [7, 8, 10], es: (x) => x.cat === 'Abajo' && !/short|bermuda|bano/.test(baseDe(x.tipo)) },
  { k: 'tenis', n: 'Tenis', m: [7, 10], es: (x) => x.cat === 'Zapatos' && /tenis|running|deport|basket|skate/.test(baseDe(x.tipo)) },
  { k: 'verano', n: 'Ropa de verano (shorts, lino, sandalias)', m: [6, 7, 8], es: (x) => /short|bermuda|lino|sandalia|chancla|guayabera|bano/.test(baseDe(x.tipo)) },
  { k: 'formal', n: 'Blazers, trajes y camisas de vestir', m: [0, 5, 10], es: (x) => /blazer|traje|oxford|vestir|chaleco/.test(baseDe(x.tipo)) },
  { k: 'zapatos', n: 'Zapatos de vestir', m: [5, 10], es: (x) => x.cat === 'Zapatos' && /mocasin|derby|oxford|monk/.test(baseDe(x.tipo)) },
  { k: 'accesorios', n: 'Relojes, perfumes y accesorios', m: [5, 10, 11], es: (x) => x.cat === 'Accesorio' },
];
export function Rebajas({ visible, onClose }) {
  const [deseos, setDeseos] = useState([]);
  const [sel, setSel] = useState(new Date().getMonth());
  const [msg, setMsg] = useState('');
  useEffect(() => { if (visible) { setSel(new Date().getMonth()); setMsg(''); leer(K_DESEOS, []).then(setDeseos); } }, [visible]);
  const hoy = new Date(), mesH = hoy.getMonth();
  const y = sel < mesH ? hoy.getFullYear() + 1 : hoy.getFullYear();
  const R = REB[sel];
  const cats = CATS_REB.filter((c) => c.m.includes(sel));
  const deseosMes = deseos.filter((d) => CATS_REB.some((c) => c.m.includes(sel) && c.es(d)));
  const avisar = async () => {
    let n = 0;
    for (let i = 0; i < 12; i++) await Notifications.cancelScheduledNotificationAsync('rebajas-' + i).catch(() => {});
    for (let i = 1; i <= 12; i++) {
      const m = (mesH + i) % 12, yy = hoy.getFullYear() + Math.floor((mesH + i) / 12);
      const l = deseos.filter((d) => CATS_REB.some((c) => c.m.includes(m) && c.es(d)));
      if (!l.length) continue;
      const ok = await programar('rebajas-' + (i - 1), new Date(yy, m, 1, 10, 0, 0), `En ${MESES[m]}: ${REB[m].t}`, `Buen mes para comprar lo de tu lista de deseos: ${l.slice(0, 3).map((d) => d.nombre || nombreTipo(d.tipo)).join(', ')}.`);
      if (ok) n++;
    }
    setMsg(n ? `Listo: te aviso en ${n} ${n === 1 ? 'mes' : 'meses'} cuando sea buen momento para comprar lo de tu lista.` : 'No encontré meses de rebaja para lo de tu lista de deseos (o no hay permiso de avisos).');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Calendario de rebajas" intro="El mejor momento del año para comprar cada cosa en Estados Unidos. Comprar en el mes correcto puede ahorrarte la mitad.">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }} contentContainerStyle={{ gap: 6 }}>
        {MESES.map((m, i) => {
          const on = i === sel, ahora = i === mesH;
          return (
            <Press key={m} onPress={() => { Haptics.selectionAsync().catch(() => {}); setSel(i); }} style={{ width: 58, paddingVertical: 10, borderRadius: 14, alignItems: 'center', backgroundColor: on ? C.ink : C.card, borderWidth: 1, borderColor: ahora ? C.accent : C.line }}>
              <Text selectable={false} style={{ color: on ? C.bg : C.ink, fontWeight: '800', fontSize: 13, textTransform: 'capitalize' }}>{m.slice(0, 3)}</Text>
              <View style={{ width: 6, height: 6, borderRadius: 3, marginTop: 4, backgroundColor: [0, 6, 7, 8, 10].includes(i) ? C.good : [1, 4, 5, 11].includes(i) ? C.accent : 'transparent' }} />
            </Press>
          );
        })}
      </ScrollView>
      <Text style={[T.small, { marginTop: 6 }]}>Punto verde: mes muy bueno para comprar. Naranja: bueno.</Text>
      <FadeIn key={sel} style={[card, { padding: 16, marginTop: 12 }]}>
        <Text style={[T.small, { textTransform: 'capitalize' }]}>{MESES[sel]}{sel === mesH ? ' · este mes' : ''}</Text>
        <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink }}>{R.t}</Text>
        <Text style={[T.body, { marginTop: 4 }]}>{R.d}</Text>
        {R.fechas(y).map(([n, d]) => <Text key={n} style={[T.small, { marginTop: 6 }]}><Text style={{ fontWeight: '700', color: C.ink }}>{n}: </Text>{fechaTxt(d)}</Text>)}
        {cats.length ? <><Text style={[T.label, { marginTop: 12 }]}>Buen mes para comprar</Text>{cats.map((c, i) => <FadeIn key={c.k} delay={i * 60}><Text style={[T.body, { marginTop: 4 }]}>✓  {c.n}</Text></FadeIn>)}</> : <Text style={[T.small, { marginTop: 10 }]}>No es un buen mes para comprar casi nada a precio bajo.</Text>}
        {deseosMes.length ? (
          <View style={{ marginTop: 12, padding: 10, borderRadius: 12, backgroundColor: C.tip, borderWidth: 1, borderColor: C.tipLine }}>
            <Text style={{ fontWeight: '700', color: C.ink }}>De tu lista de deseos</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>{deseosMes.map((d) => <View key={d.id} style={{ marginRight: 8, width: 64 }}><MiniFoto it={d} w={64} h={72} /><Text numberOfLines={1} style={{ fontSize: 10, color: C.ink }}>{d.nombre}</Text></View>)}</ScrollView>
          </View>
        ) : null}
      </FadeIn>
      <FadeIn delay={120} style={[card, { padding: 14, marginTop: 12 }]}>
        <Text style={T.h3}>Avisarme</Text>
        <Text style={T.small}>Te mando un aviso el primer día de cada mes que sea bueno para comprar algo de tu lista de deseos ({deseos.length} {deseos.length === 1 ? 'cosa' : 'cosas'}).</Text>
        <Button title="Activar avisos de rebajas" onPress={avisar} disabled={!deseos.length} style={{ marginTop: 10 }} />
        {msg ? <FadeIn key={msg}><Text style={[T.body, { marginTop: 8, color: C.good, fontWeight: '700' }]}>{msg}</Text></FadeIn> : null}
      </FadeIn>
      <FadeIn delay={180} style={[card, { padding: 14, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}>
        <Text style={T.h3}>Trucos para pagar menos</Text>
        {['Compra lo de cada temporada cuando se está acabando, no cuando empieza.', 'Muchas tiendas te dan un cupón de 15 a 20% si te registras con tu correo.', 'Las tiendas outlet de las marcas tienen la misma ropa más barata (a veces de la temporada pasada).', 'Si el precio baja poco después de comprar, muchas tiendas te devuelven la diferencia: pregunta por "price adjustment".'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
      </FadeIn>
    </Hoja>
  );
}

// ======================= 📅 Preparación para un evento =======================
const TIPOS_EV = [['entrevista', 'Entrevista'], ['boda', 'Boda'], ['cita', 'Cita'], ['fiesta', 'Fiesta'], ['trabajo', 'Reunión importante'], ['graduacion', 'Graduación'], ['funeral', 'Funeral']];
function tareas(tipo) {
  const base = [
    [-7, 'Elige y pruébate el outfit completo', 'Con zapatos, cinturón y la ropa interior que vas a usar. Si algo no queda, todavía hay tiempo de arreglarlo o comprar.'],
    [-6, 'Sastre o tintorería', 'Si algo necesita arreglo o limpieza, llévalo hoy para que esté listo a tiempo.'],
    [-3, 'Barbero', 'Córtate 2 o 3 días antes, no el mismo día: el corte se ve más natural. Recorta la barba y las líneas.'],
    [-2, 'Arreglo personal', 'Uñas, cejas, pelos de la nariz y las orejas.'],
    [-1, 'Deja todo listo', 'Plancha la ropa y cuélgala lista. Lustra los zapatos. Revisa el clima y prepara una capa si hace falta.'],
    [-1, 'Prepara lo que vas a llevar', 'Billetera, llaves, cargador, un quitapelusas o cinta adhesiva, chicles o mentas.'],
    [0, 'Antes de salir', 'Ducha, desodorante, y perfume poco (2 o 3 atomizadores). Revisa en el espejo el cuello, los botones y las pelusas.'],
    [0, 'Sal con tiempo', 'Llega 10 minutos antes: llegar corriendo se nota (y se suda).'],
  ];
  const extra = {
    entrevista: [[-5, 'Investiga cómo se visten ahí', 'Mira fotos de la empresa en su página o en LinkedIn y vístete un nivel más formal que ellos.'], [-1, 'Documentos', 'Imprime 2 copias de tu currículum y guárdalas en una carpeta.'], [0, 'Teléfono en silencio', 'Antes de entrar, ponlo en silencio o apágalo.']],
    boda: [[-10, 'Código de vestimenta', 'Revisa la invitación: formal (traje), cocktail (traje o blazer sin corbata) o casual. Si no dice, ve de traje o blazer.'], [-1, 'El regalo', 'Prepara el regalo y la tarjeta.'], [0, 'Regla de oro', 'No te vistas de blanco y no vayas más llamativo que el novio.']],
    cita: [[-1, 'Ropa en la que te sientas tú', 'Elige algo con lo que estés cómodo y seguro: si no te sientes tú, se nota.'], [0, 'Perfume poco', 'La otra persona lo debe notar solo de cerca.']],
    fiesta: [[0, 'Una capa que te puedas quitar', 'Adentro hace calor cuando hay mucha gente.']],
    trabajo: [[-1, 'Prepara lo que vas a decir', 'Y deja lista la ropa: un nivel más formal que un día normal.']],
    graduacion: [[-7, 'Pregunta qué se usa', 'Si hay toga, pregunta qué se lleva debajo y qué zapatos.'], [0, 'Fotos', 'Ropa de colores lisos de tu paleta: sale mejor en las fotos.']],
    funeral: [[-1, 'Ropa oscura y sencilla', 'Negro, gris oscuro o azul marino, sin estampados ni colores fuertes. Nada llamativo.']],
  };
  return [...base, ...(extra[tipo] || [])].filter((t) => !(tipo === 'funeral' && t[0] <= -3)).sort((a, b) => a[0] - b[0]);
}
const K_EV = 'prep:eventos';
function Cuenta({ dias }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { a.setValue(0); Animated.spring(a, { toValue: 1, friction: 5, useNativeDriver: true }).start(); }, [dias]);
  return (
    <Animated.View style={{ width: 74, height: 74, borderRadius: 37, backgroundColor: dias <= 0 ? C.good : dias <= 2 ? C.accent : C.ink, alignItems: 'center', justifyContent: 'center', transform: [{ scale: a }] }}>
      <Text style={{ color: C.bg, fontSize: 24, fontWeight: '800' }}>{dias <= 0 ? 'Hoy' : dias}</Text>
      {dias > 0 ? <Text style={{ color: C.bg, fontSize: 10 }}>{dias === 1 ? 'día' : 'días'}</Text> : null}
    </Animated.View>
  );
}
export function PrepEvento({ visible, onClose }) {
  const [evs, setEvs] = useState([]);
  const [nuevo, setNuevo] = useState(false);
  const [tipo, setTipo] = useState('entrevista');
  const [nombre, setNombre] = useState('');
  const [fecha, setFecha] = useState(Date.now() + 7 * DIA);
  const [abierto, setAbierto] = useState(null);
  useEffect(() => { if (visible) leer(K_EV, []).then((l) => { const v = l.filter((e) => e.fecha > Date.now() - 2 * DIA); setEvs(v); setNuevo(!v.length); setAbierto(v[0] ? v[0].id : null); }); }, [visible]);
  const poner = (l) => { setEvs(l); guardar(K_EV, l).catch(() => {}); };
  const diasA = (f) => { const a = new Date(); a.setHours(12, 0, 0, 0); const b = new Date(f); b.setHours(12, 0, 0, 0); return Math.round((b - a) / DIA); };
  const crear = async () => {
    const f = new Date(fecha); f.setHours(12, 0, 0, 0);
    const e = { id: 'e' + Date.now().toString(36), tipo, nombre: nombre.trim() || TIPOS_EV.find((x) => x[0] === tipo)[1], fecha: f.getTime(), hechos: {} };
    poner([...evs, e].sort((a, b) => a.fecha - b.fecha)); setNuevo(false); setAbierto(e.id); setNombre('');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const ts = tareas(tipo);
    const dias = [...new Set(ts.map((t) => t[0]))];
    for (const d of dias) {
      const cuando = new Date(f.getTime() + d * DIA); cuando.setHours(d === 0 ? 8 : 9, 0, 0, 0);
      const hoyT = ts.filter((t) => t[0] === d).map((t) => t[1]).join(', ');
      await programar(`prep-${e.id}-${d}`, cuando, d === 0 ? `Hoy es tu ${e.nombre.toLowerCase()}` : `${e.nombre}: faltan ${-d} ${d === -1 ? 'día' : 'días'}`, 'Hoy toca: ' + hoyT + '.');
    }
  };
  const borrar = async (e) => { poner(evs.filter((x) => x.id !== e.id)); for (const d of [...new Set(tareas(e.tipo).map((t) => t[0]))]) await Notifications.cancelScheduledNotificationAsync(`prep-${e.id}-${d}`).catch(() => {}); };
  const marcar = (e, i) => { Haptics.selectionAsync().catch(() => {}); poner(evs.map((x) => (x.id === e.id ? { ...x, hechos: { ...x.hechos, [i]: !x.hechos[i] } } : x))); };
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Preparación para un evento" intro="Para una entrevista, una boda o una cita: te digo qué hacer cada día antes, para llegar perfecto y sin correr. Te aviso cada día que toque algo.">
      {evs.map((e) => {
        const d = diasA(e.fecha), ts = tareas(e.tipo), listos = ts.filter((_, i) => e.hechos[i]).length;
        const ab = abierto === e.id;
        return (
          <FadeIn key={e.id} style={[card, { padding: 14, marginTop: 12 }]}>
            <Press onPress={() => setAbierto(ab ? null : e.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Cuenta dias={d} />
              <View style={{ flex: 1 }}>
                <Text style={T.h3}>{e.nombre}</Text>
                <Text style={T.small}>{new Date(e.fecha).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
                <Text style={[T.small, { color: listos === ts.length ? C.good : C.ink, fontWeight: '700' }]}>{listos} de {ts.length} listos</Text>
              </View>
              <Text selectable={false} style={{ color: C.muted }}>{ab ? '▲' : '▼'}</Text>
            </Press>
            {ab ? (
              <FadeIn>
                {ts.map(([off, t, dsc], i) => {
                  const cuando = new Date(e.fecha + off * DIA);
                  const dd = diasA(cuando.getTime());
                  const est = e.hechos[i] ? 'ok' : dd < 0 ? 'tarde' : dd === 0 ? 'hoy' : 'luego';
                  return (
                    <Press key={i} onPress={() => marcar(e, i)} style={{ flexDirection: 'row', gap: 10, marginTop: 12, opacity: est === 'ok' ? 0.55 : 1 }}>
                      <View style={{ alignItems: 'center', width: 52 }}>
                        <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: est === 'ok' ? C.good : est === 'hoy' ? C.accent : est === 'tarde' ? C.bad : C.line, backgroundColor: est === 'ok' ? C.good : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{est === 'ok' ? <Text selectable={false} style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>✓</Text> : null}</View>
                        <Text style={{ fontSize: 10, color: est === 'hoy' ? C.accent : C.muted, fontWeight: est === 'hoy' ? '800' : '400', marginTop: 2, textAlign: 'center' }}>{off === 0 ? 'El día' : est === 'hoy' ? 'Hoy' : cuando.toLocaleDateString('es', { day: 'numeric', month: 'short' })}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: C.ink, fontWeight: '700', textDecorationLine: est === 'ok' ? 'line-through' : 'none' }}>{t}</Text>
                        <Text style={T.small}>{dsc}</Text>
                      </View>
                    </Press>
                  );
                })}
                <Press onPress={() => borrar(e)} style={{ marginTop: 14 }}><Text style={{ color: C.muted }}>Quitar este evento</Text></Press>
              </FadeIn>
            ) : null}
          </FadeIn>
        );
      })}
      {nuevo ? (
        <FadeIn style={[card, { padding: 14, marginTop: 12 }]}>
          <Text style={T.h3}>Nuevo evento</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>{TIPOS_EV.map(([k, n]) => <Chip key={k} label={n} active={tipo === k} onPress={() => setTipo(k)} />)}</View>
          <TextInput value={nombre} onChangeText={setNombre} placeholder="Nombre (opcional, ej: Boda de mi primo)" placeholderTextColor={C.muted} style={{ backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, color: C.ink, marginTop: 8 }} />
          <Text style={[T.label, { marginTop: 10 }]}>¿Cuándo?</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
            <Button title="−" kind="light" onPress={() => setFecha(Math.max(Date.now(), fecha - DIA))} style={{ width: 50 }} />
            <Text style={[T.body, { flex: 1, textAlign: 'center', fontWeight: '700' }]}>{new Date(fecha).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
            <Button title="+" kind="light" onPress={() => setFecha(fecha + DIA)} style={{ width: 50 }} />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>{[[2, 'En 2 días'], [7, 'En 1 semana'], [14, 'En 2 semanas'], [30, 'En 1 mes']].map(([n, t]) => <Chip key={n} label={t} onPress={() => setFecha(Date.now() + n * DIA)} />)}</View>
          <Button title="Crear plan" onPress={crear} style={{ marginTop: 12 }} />
        </FadeIn>
      ) : <Button title="Agregar otro evento" kind="light" onPress={() => setNuevo(true)} style={{ marginTop: 12 }} />}
    </Hoja>
  );
}

// ======================= ✈️ Viaje en avión =======================
const MANO = ['Identificación con estrella (REAL ID) o pasaporte', 'Pase de abordar (boarding pass) en el teléfono', 'Cargador y batería portátil', 'Audífonos', 'Bolsa transparente con los líquidos', 'Medicinas', 'Una muda de ropa (por si se pierde la maleta)', 'Cepillo de dientes y desodorante en barra', 'Suéter o chaqueta ligera', 'Botella de agua vacía', 'Algo de comer', 'Almohada de cuello (vuelos largos)'];
const QUIZ = [
  ['Perfume de 100 ml (3.4 oz)', 'mano', 'Sí puede ir en la cabina, dentro de tu bolsa de líquidos. También en la maleta documentada.', 'ambas'],
  ['Perfume de 200 ml', 'bodega', 'Más de 100 ml solo puede ir en la maleta documentada.'],
  ['Desodorante en barra', 'ambas', 'El de barra es sólido: puede ir en la cabina de cualquier tamaño.'],
  ['Desodorante en spray de 150 ml', 'bodega', 'En la cabina solo hasta 100 ml, dentro de la bolsa de líquidos.'],
  ['Batería portátil (power bank)', 'mano', 'Las baterías de litio van SOLO en la cabina, nunca en la maleta documentada.'],
  ['Rastrillo desechable', 'ambas', 'Los rastrillos desechables y de cartucho pueden ir en la cabina.'],
  ['Navaja de afeitar de hoja suelta', 'bodega', 'Las hojas sueltas solo en la maleta documentada.'],
  ['Crema para peinar de 250 ml', 'bodega', 'Cualquier crema o gel de más de 100 ml cuenta como líquido grande.'],
  ['Tijeras pequeñas (menos de 4 pulgadas)', 'ambas', 'Las de hoja de menos de 4 pulgadas (10 cm) pueden ir en la cabina.'],
  ['Encendedor normal', 'mano', 'Un encendedor común va contigo en la cabina; no en la maleta documentada.'],
];
const RESP = [['mano', 'Solo en la cabina'], ['bodega', 'Solo en la maleta documentada'], ['ambas', 'En las dos']];
export function ViajeAvion({ visible, onClose, onMaleta }) {
  const [tab, setTab] = useState('ponerte');
  const [check, setCheck] = useState({});
  const [q, setQ] = useState(0);
  const [resp, setResp] = useState(null);
  const [puntos, setPuntos] = useState(0);
  useEffect(() => { if (visible) { leer('avion:check', {}).then(setCheck); setQ(0); setResp(null); setPuntos(0); } }, [visible]);
  const marcar = (i) => { const n = { ...check, [i]: !check[i] }; setCheck(n); guardar('avion:check', n).catch(() => {}); Haptics.selectionAsync().catch(() => {}); };
  const P = QUIZ[q % QUIZ.length];
  const correcta = (r) => r === P[1] || (P[3] && r === P[3]);
  const contestar = (r) => { if (resp) return; setResp(r); if (correcta(r)) { setPuntos(puntos + 1); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); } else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}); };
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Viaje en avión" intro="Qué ponerte para volar, qué llevar en la maleta de mano y las reglas del aeropuerto en Estados Unidos.">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
        {[['ponerte', 'Qué ponerte'], ['mano', 'Maleta de mano'], ['liquidos', 'Líquidos'], ['quiz', '¿Puede ir?']].map(([k, n]) => <Chip key={k} label={n} active={tab === k} onPress={() => { Haptics.selectionAsync().catch(() => {}); setTab(k); }} />)}
      </ScrollView>
      {tab === 'ponerte' ? (
        <FadeIn key="p">
          {[
            ['Capas', 'En el avión hace frío y en el aeropuerto calor: camiseta, y encima un suéter, hoodie o chaqueta ligera que te puedas quitar.'],
            ['Pantalón cómodo', 'Un chino con elástico, joggers bonitos o jeans con stretch. Nada apretado: vas sentado muchas horas.'],
            ['Zapatos fáciles de quitar', 'En seguridad muchas veces te los quitas: tenis sin cordones complicados o mocasines. Y medias, para no pisar descalzo.'],
            ['Poco metal', 'Evita cinturones con hebilla grande, cadenas y muchos accesorios: pasas más rápido por el detector.'],
            ['Lleva puesto lo más pesado', 'La chaqueta grande o las botas, puestas: te ahorras espacio en la maleta.'],
            ['Colores oscuros', 'Disimulan arrugas y manchas del viaje.'],
            ['Vuelos largos', 'Medias de compresión ayudan a la circulación de las piernas. Levántate a caminar cada 2 horas.'],
            ['Al llegar', 'Piensa en el clima del destino: lleva a mano la capa que vas a necesitar al bajar del avión.'],
          ].map(([t, d], i) => <FadeIn key={t} delay={i * 60} style={[card, { padding: 12, marginTop: 8 }]}><Text style={{ color: C.ink, fontWeight: '700' }}>{t}</Text><Text style={T.small}>{d}</Text></FadeIn>)}
          {onMaleta ? <Button title="Armar mi maleta" kind="light" onPress={onMaleta} style={{ marginTop: 12 }} /> : null}
        </FadeIn>
      ) : null}
      {tab === 'mano' ? (
        <FadeIn key="m" style={[card, { paddingHorizontal: 14, paddingVertical: 6, marginTop: 10 }]}>
          <Text style={[T.small, { marginTop: 6 }]}>Ve marcando lo que ya metiste. {MANO.filter((_, i) => check[i]).length} de {MANO.length}.</Text>
          {MANO.map((t, i) => (
            <Press key={t} onPress={() => marcar(i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: i < MANO.length - 1 ? 1 : 0, borderColor: C.line }}>
              <View style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: check[i] ? C.good : C.muted, backgroundColor: check[i] ? C.good : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{check[i] ? <Text selectable={false} style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>✓</Text> : null}</View>
              <Text style={{ flex: 1, color: C.ink, textDecorationLine: check[i] ? 'line-through' : 'none', opacity: check[i] ? 0.55 : 1 }}>{t}</Text>
            </Press>
          ))}
          <Button title="Empezar de nuevo" kind="light" onPress={() => { setCheck({}); guardar('avion:check', {}).catch(() => {}); }} style={{ marginVertical: 10 }} />
        </FadeIn>
      ) : null}
      {tab === 'liquidos' ? (
        <FadeIn key="l">
          <View style={[card, { padding: 16, marginTop: 10, alignItems: 'center' }]}>
            <Text style={{ fontSize: 44, fontWeight: '800', color: C.ink, letterSpacing: 4 }}>3-1-1</Text>
            <Text style={[T.small, { textAlign: 'center' }]}>La regla de los líquidos en la maleta de mano</Text>
          </View>
          {[['3', 'Cada envase de 3.4 oz (100 ml) o menos. Cuenta el tamaño del envase, no lo que tenga adentro.'], ['1', 'Todos juntos en una bolsa transparente con cierre de 1 cuarto de galón (quart, más o menos de 20 x 20 cm).'], ['1', 'Una bolsa por persona.']].map(([n, t], i) => (
            <FadeIn key={i} delay={i * 80} style={[card, { padding: 12, marginTop: 8, flexDirection: 'row', gap: 12, alignItems: 'center' }]}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.bg, fontWeight: '800', fontSize: 18 }}>{n}</Text></View>
              <Text style={[T.body, { flex: 1 }]}>{t}</Text>
            </FadeIn>
          ))}
          <FadeIn delay={260} style={[card, { padding: 14, marginTop: 10 }]}>
            <Text style={T.h3}>Cuentan como líquidos</Text>
            <Text style={[T.body, { marginTop: 4 }]}>Perfume, colonia, gel de pelo, crema, pasta de dientes, desodorante en gel o spray, protector solar, enjuague bucal, y comida como yogur o salsas.</Text>
            <Text style={[T.h3, { marginTop: 10 }]}>No cuentan</Text>
            <Text style={[T.body, { marginTop: 4 }]}>Desodorante en barra, bálsamo de labios en barra, y las medicinas (avisa al agente si son líquidas).</Text>
            <Text style={[T.small, { marginTop: 10 }]}>Las reglas pueden cambiar: antes de viajar, revisa la página de la TSA (tsa.gov) o la de tu aerolínea.</Text>
          </FadeIn>
        </FadeIn>
      ) : null}
      {tab === 'quiz' ? (
        <FadeIn key="q">
          <Text style={[T.small, { marginTop: 10 }]}>Pregunta {(q % QUIZ.length) + 1} de {QUIZ.length} · {puntos} correctas</Text>
          <FadeIn key={q} style={[card, { padding: 16, marginTop: 8 }]}>
            <Text style={T.small}>¿Dónde puede ir?</Text>
            <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink, marginTop: 4 }}>{P[0]}</Text>
            {RESP.map(([k, n]) => {
              const elegido = resp === k, ok = correcta(k);
              const col = !resp ? C.line : ok ? C.good : elegido ? C.bad : C.line;
              return <Press key={k} onPress={() => contestar(k)} style={{ marginTop: 8, padding: 12, borderRadius: 12, borderWidth: 2, borderColor: col, backgroundColor: resp && ok ? C.good + '22' : C.card }}><Text style={{ color: C.ink, fontWeight: resp && ok ? '800' : '500' }}>{n}</Text></Press>;
            })}
            {resp ? <FadeIn><Text style={[T.body, { marginTop: 10, color: correcta(resp) ? C.good : C.bad, fontWeight: '800' }]}>{correcta(resp) ? 'Correcto' : 'No exactamente'}</Text><Text style={[T.body, { marginTop: 2 }]}>{P[2]}</Text></FadeIn> : null}
          </FadeIn>
          {resp ? <Button title={q + 1 >= QUIZ.length && (q + 1) % QUIZ.length === 0 ? 'Empezar de nuevo' : 'Siguiente'} onPress={() => { if ((q + 1) % QUIZ.length === 0) setPuntos(0); setQ(q + 1); setResp(null); }} style={{ marginTop: 10 }} /> : null}
        </FadeIn>
      ) : null}
    </Hoja>
  );
}
