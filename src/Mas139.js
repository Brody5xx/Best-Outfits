// 🎒 Bolso del día · 🪞 Espejo con IA · 📦 Ropa que no usas · 📸 Colores para fotos · 📏 Mis tallas rápidas
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Easing, Image, Modal, ScrollView, TextInput, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Text } from './ui';
import { leer, guardar, tipoDe, baseDe, hoyStr, nombreTipo, KEY_DIARIO, KEY_TALLAS } from './armario';
import { tomarFoto, achicar } from './fotos';
import { revisarEspejo } from './ia';
import { listasPaleta, dE } from './perfil';
import { luz, hsl } from './estiloReglas';
import { MiniFoto } from './Nuevas';

const W = Dimensions.get('window').width;

function Hoja({ visible, onClose, titulo, intro, children }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>{titulo}</Text></FadeIn>
        {intro ? <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>{intro}</Text></FadeIn> : null}
        {visible ? children : null}
      </ScrollView>
    </Modal>
  );
}
const tiene = (items, ...ks) => items.some((x) => { const t = tipoDe(x); return ks.includes(t) || ks.includes(baseDe(t)); });

// Casilla animada
function Casilla({ on, onPress, titulo, sub, extra }) {
  const a = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => { Animated.spring(a, { toValue: on ? 1 : 0, useNativeDriver: true, friction: 5 }).start(); }, [on]);
  return (
    <Press onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderColor: C.line }}>
      <View style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: on ? C.good : C.muted, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={{ width: 24, height: 24, borderRadius: 7, backgroundColor: C.good, alignItems: 'center', justifyContent: 'center', transform: [{ scale: a }], opacity: a }}>
          <Text selectable={false} style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>✓</Text>
        </Animated.View>
      </View>
      <View style={{ flex: 1, opacity: on ? 0.55 : 1 }}>
        <Text style={{ color: C.ink, fontWeight: '600', textDecorationLine: on ? 'line-through' : 'none' }}>{titulo}</Text>
        {sub ? <Text style={T.small}>{sub}</Text> : null}
        {extra ? <Text style={[T.small, { color: C.accent }]}>{extra}</Text> : null}
      </View>
    </Press>
  );
}

// ======================= 🎒 Bolso o mochila del día =======================
const ACTIVIDADES = [['trabajo', 'Trabajo'], ['gym', 'Gimnasio'], ['todo', 'Todo el día fuera'], ['noche', 'Salir de noche'], ['estudio', 'Estudiar']];
function listaBolso(c, act, items) {
  const l = [
    { k: 'telefono', t: 'Teléfono' }, { k: 'llaves', t: 'Llaves' }, { k: 'billetera', t: 'Billetera o tarjetas', tipo: ['billetera'] },
  ];
  const sens = c ? (c.sens ?? c.temp) : null;
  if (c && c.lluvia) l.push({ k: 'paraguas', t: 'Paraguas', por: 'Hoy puede llover.', tipo: ['paraguas'] });
  if (c && c.nieve) l.push({ k: 'medias', t: 'Medias de repuesto', por: 'Con nieve se mojan los pies.' });
  if (sens != null && sens < 6) l.push({ k: 'guantes', t: 'Guantes', por: `Sensación de ${sens}°.`, tipo: ['guantes'] });
  if (sens != null && sens < 8) l.push({ k: 'gorro', t: 'Gorro o beanie', por: 'Por la cabeza se pierde mucho calor.', tipo: ['beanie', 'orejeras'] });
  if (sens != null && sens < 8) l.push({ k: 'bufanda', t: 'Bufanda o cuello térmico', tipo: ['bufanda'] });
  if (sens != null && sens < 2) l.push({ k: 'labios', t: 'Bálsamo de labios y crema de manos', por: 'El frío seco reseca la piel.' });
  if (c && c.cambio >= 7) l.push({ k: 'capa', t: 'Una capa extra (suéter o chaqueta ligera)', por: `La temperatura cambia ${c.cambio}° hoy.` });
  if (c && c.max >= 24 && !c.lluvia) l.push({ k: 'gafas', t: 'Gafas de sol', tipo: ['gafas'] }, { k: 'bloqueador', t: 'Bloqueador solar' });
  if (c && c.max >= 27) l.push({ k: 'agua', t: 'Botella de agua', por: 'Hace calor: tómala aunque no tengas sed.' });
  if (act.includes('trabajo')) l.push({ k: 'almuerzo', t: 'Almuerzo o merienda' }, { k: 'cambio', t: 'Camiseta de cambio', por: 'Por si sudas o te ensucias.' }, { k: 'cargador', t: 'Cargador o batería portátil' });
  if (act.includes('gym')) l.push({ k: 'ropagym', t: 'Ropa y tenis del gimnasio' }, { k: 'toalla', t: 'Toalla pequeña' }, { k: 'desodorante', t: 'Desodorante' }, { k: 'agua', t: 'Botella de agua' });
  if (act.includes('todo')) l.push({ k: 'cargador', t: 'Cargador o batería portátil' }, { k: 'agua', t: 'Botella de agua' }, { k: 'merienda', t: 'Algo de comer' });
  if (act.includes('noche')) l.push({ k: 'perfume', t: 'Perfume (un poco)' }, { k: 'menta', t: 'Chicles o mentas' }, { k: 'capa', t: 'Una capa extra', por: 'En la noche baja la temperatura.' });
  if (act.includes('estudio')) l.push({ k: 'cuaderno', t: 'Cuaderno y lápiz' }, { k: 'audifonos', t: 'Audífonos' }, { k: 'cargador', t: 'Cargador o batería portátil' });
  const vistos = new Set();
  return l.filter((x) => (vistos.has(x.k) ? false : vistos.add(x.k))).map((x) => ({ ...x, falta: x.tipo && items.length >= 5 && !tiene(items, ...x.tipo) }));
}
export function BolsoDelDia({ visible, onClose, items }) {
  const [c, setC] = useState(null);
  const [st, setSt] = useState({ act: [], hecho: {}, mios: [] });
  const [nuevo, setNuevo] = useState('');
  const k = 'bolso:' + hoyStr();
  useEffect(() => {
    if (!visible) return;
    (async () => {
      const cl = await leer('clima:ultimo', null).catch(() => null);
      setC(cl && Date.now() - (cl.fecha || 0) < 18 * 3600000 ? cl : null);
      const hoy = await leer(k, null);
      const base = await leer('bolso:base', { act: [], mios: [] });
      setSt(hoy ? { mios: base.mios || [], ...hoy } : { act: base.act || [], hecho: {}, mios: base.mios || [] });
    })();
  }, [visible]);
  const poner = (n) => { setSt(n); guardar(k, n).catch(() => {}); guardar('bolso:base', { act: n.act, mios: n.mios }).catch(() => {}); };
  const lista = useMemo(() => [...listaBolso(c, st.act, items), ...st.mios.map((t) => ({ k: 'm:' + t, t, mio: true }))], [c, st.act, st.mios, items]);
  const hechos = lista.filter((x) => st.hecho[x.k]).length;
  const prog = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(prog, { toValue: lista.length ? hechos / lista.length : 0, duration: 400, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [hechos, lista.length]);
  const marcar = (x) => {
    const h = { ...st.hecho, [x.k]: !st.hecho[x.k] };
    poner({ ...st, hecho: h });
    const total = lista.filter((y) => h[y.k]).length;
    if (total === lista.length) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    else Haptics.selectionAsync().catch(() => {});
  };
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Bolso del día" intro="Lo que tienes que llevar hoy, según el clima y lo que vas a hacer. Ve marcando lo que ya metiste.">
      <FadeIn delay={80} style={[card, { padding: 14, marginTop: 12 }]}>
        <Text style={T.h3}>Hoy</Text>
        <Text style={T.small}>{c ? `Sensación de ${c.sens ?? c.temp}°, máxima ${c.max}°${c.lluvia ? ', puede llover' : ''}${c.nieve ? ', con nieve' : ''}.` : 'No tengo el clima de hoy. Abre "Vísteme" para que lo busque y la lista sea más exacta.'}</Text>
        <Text style={[T.label, { marginTop: 10 }]}>¿Qué vas a hacer?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
          {ACTIVIDADES.map(([a, n]) => <Chip key={a} label={n} active={st.act.includes(a)} onPress={() => poner({ ...st, act: st.act.includes(a) ? st.act.filter((x) => x !== a) : [...st.act, a] })} />)}
        </View>
      </FadeIn>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: C.chip, marginTop: 16, overflow: 'hidden' }}>
        <Animated.View style={{ height: 8, borderRadius: 4, backgroundColor: C.good, width: prog.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
      </View>
      <Text style={[T.small, { marginTop: 4 }]}>{hechos === lista.length && lista.length ? 'Listo para salir.' : `${hechos} de ${lista.length} listos`}</Text>
      <View style={[card, { paddingHorizontal: 14, paddingVertical: 4, marginTop: 8 }]}>
        {lista.map((x, i) => (
          <FadeIn key={x.k} delay={Math.min(i, 12) * 40}>
            <Casilla on={!!st.hecho[x.k]} onPress={() => marcar(x)} titulo={x.t} sub={x.por} extra={x.falta ? 'No lo tienes en tu armario.' : null} />
          </FadeIn>
        ))}
      </View>
      <Text style={[T.label, { marginTop: 16 }]}>Lo que siempre llevas</Text>
      {st.mios.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>{st.mios.map((t) => <Chip key={t} label={t + '  ×'} onPress={() => poner({ ...st, mios: st.mios.filter((y) => y !== t) })} />)}</View> : null}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
        <TextInput value={nuevo} onChangeText={setNuevo} placeholder="Ej: lentes, medicina, gafete" placeholderTextColor={C.muted} style={{ flex: 1, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, color: C.ink }} />
        <Button title="Agregar" kind="light" disabled={!nuevo.trim()} onPress={() => { poner({ ...st, mios: [...st.mios, nuevo.trim()] }); setNuevo(''); }} />
      </View>
      <Button title="Empezar de nuevo" kind="light" onPress={() => poner({ ...st, hecho: {} })} style={{ marginTop: 14 }} />
    </Hoja>
  );
}

// ======================= 🪞 Espejo con IA =======================
const OCAS_ESPEJO = ['Trabajo', 'Casual', 'Cita', 'Evento formal', 'Entrevista', 'Gimnasio'];
function Nota({ n }) {
  const a = useRef(new Animated.Value(0)).current;
  const [v, setV] = useState(0);
  useEffect(() => {
    a.setValue(0);
    const id = a.addListener(({ value }) => setV(value));
    Animated.timing(a, { toValue: n, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => a.removeListener(id);
  }, [n]);
  const r = 44, L = 2 * Math.PI * r;
  const col = n >= 8 ? C.good : n >= 6 ? C.accent : C.bad;
  return (
    <View style={{ width: 110, height: 110, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={110} height={110} style={{ position: 'absolute' }}>
        <Circle cx={55} cy={55} r={r} stroke={C.chip} strokeWidth={9} fill="none" />
        <Circle cx={55} cy={55} r={r} stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (1 - v / 10)} transform="rotate(-90 55 55)" />
      </Svg>
      <Text selectable={false} style={{ fontSize: 30, fontWeight: '800', color: C.ink }}>{Math.round(v)}</Text>
      <Text selectable={false} style={{ fontSize: 11, color: C.muted, marginTop: -4 }}>de 10</Text>
    </View>
  );
}
export function Espejo({ visible, onClose }) {
  const [oc, setOc] = useState('Casual');
  const [uri, setUri] = useState(null);
  const [res, setRes] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (visible) { setUri(null); setRes(null); setError(''); } }, [visible]);
  const foto = async (desde) => {
    const u = await tomarFoto(desde);
    if (!u) return;
    setUri(u); setRes(null); setError(''); setCargando(true);
    try {
      const img = await achicar(u, 900, true);
      const c = await leer('clima:ultimo', null).catch(() => null);
      const ctx = `Va a: ${oc}.` + (c && Date.now() - (c.fecha || 0) < 18 * 3600000 ? ` Clima de hoy: sensación ${c.sens ?? c.temp}°C${c.lluvia ? ', lluvia' : ''}${c.nieve ? ', nieve' : ''}.` : '');
      const d = await revisarEspejo(img.base64, ctx);
      setRes(d);
      Haptics.notificationAsync(d.nota >= 7 ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
    } catch (e) { setError(e && e.message && e.message.length < 120 ? e.message : 'No pude revisar la foto. Revisa tu internet e inténtalo otra vez.'); }
    setCargando(false);
  };
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Espejo con IA" intro="Antes de salir, tómate una foto de cuerpo completo (en el espejo o con la cámara de enfrente). La IA te dice qué está bien y qué cambiar.">
      <Text style={[T.label, { marginTop: 14 }]}>¿A dónde vas?</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>{OCAS_ESPEJO.map((o) => <Chip key={o} label={o} active={oc === o} onPress={() => setOc(o)} />)}</View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
        <Button title="Cámara de enfrente" onPress={() => foto('selfie')} style={{ flex: 1 }} />
        <Button title="Cámara normal" kind="light" onPress={() => foto('camara')} style={{ flex: 1 }} />
      </View>
      <Button title="Elegir de la galería" kind="light" onPress={() => foto('galeria')} style={{ marginTop: 8 }} />
      {uri ? <FadeIn><Image source={{ uri }} style={{ width: W - 40, height: (W - 40) * 1.2, borderRadius: 18, marginTop: 14, backgroundColor: C.chip }} resizeMode="cover" /></FadeIn> : null}
      {cargando ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}><ActivityIndicator color={C.accent} /><Text style={T.body}>Mirándote con ojo de estilista…</Text></View> : null}
      {error ? <Text style={[T.body, { color: C.bad, marginTop: 12 }]}>{error}</Text> : null}
      {res ? (
        <FadeIn style={[card, { padding: 16, marginTop: 14 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Nota n={res.nota} />
            <Text style={[T.h3, { flex: 1 }]}>{res.resumen || (res.nota >= 8 ? 'Te ves muy bien.' : 'Vas bien, con unos cambios quedas mejor.')}</Text>
          </View>
          {res.bien.length ? <Text style={[T.label, { marginTop: 14, color: C.good }]}>Lo que está bien</Text> : null}
          {res.bien.map((t, i) => <FadeIn key={'b' + i} delay={300 + i * 120}><Text style={[T.body, { marginTop: 4 }]}>✓  {t}</Text></FadeIn>)}
          {res.cambiar.length ? <Text style={[T.label, { marginTop: 14, color: C.bad }]}>Lo que puedes cambiar</Text> : null}
          {res.cambiar.map((t, i) => <FadeIn key={'c' + i} delay={600 + i * 120}><Text style={[T.body, { marginTop: 4 }]}>→  {t}</Text></FadeIn>)}
          <Button title="Tomar otra foto" kind="light" onPress={() => foto('selfie')} style={{ marginTop: 14 }} />
        </FadeIn>
      ) : null}
      <Text style={[T.small, { marginTop: 14 }]}>La foto no se guarda: solo se usa para revisarla.</Text>
    </Hoja>
  );
}

// ======================= 📦 Ropa que no usas =======================
const CATS = ['Arriba', 'Abajo', 'Zapatos', 'Encima', 'Accesorio'];
const SALIDAS = { donar: 'Donar', vender: 'Vender' };
export function RopaVieja({ visible, onClose, items, onCambiar, onSacar }) {
  const [diario, setDiario] = useState([]);
  useEffect(() => { if (visible) leer(KEY_DIARIO, []).then(setDiario); }, [visible]);
  const hoy = Date.now();
  const ultimo = useMemo(() => { const u = {}; diario.forEach((d) => d.ids.forEach((id) => { if (!u[id] || d.fecha > u[id]) u[id] = d.fecha; })); return u; }, [diario]);
  const dias = (f) => Math.floor((hoy - new Date(f + 'T12:00:00').getTime()) / 86400000);
  const creado = (x) => { const n = Number(String(x.id).replace(/\D/g, '').slice(0, 13)); return n > 1e12 ? Math.floor((hoy - n) / 86400000) : 999; };
  const revisar = items.filter((x) => CATS.includes(x.cat) && (!x.estado || x.estado === 'disponible') && !x.trabajo && !(x.revisada && hoy - x.revisada < 90 * 86400000))
    .map((x) => ({ x, d: ultimo[x.id] ? dias(ultimo[x.id]) : null, en: creado(x) }))
    .filter((o) => (o.d == null ? o.en >= 45 : o.d >= 90))
    .sort((a, b) => (b.d ?? 9999) - (a.d ?? 9999)).slice(0, 30);
  const salir = items.filter((x) => x.estado === 'salir');
  const arreglar = items.filter((x) => x.estado === 'arreglar');
  const decidir = (x, cambios) => { Haptics.selectionAsync().catch(() => {}); onCambiar(x.id, cambios); };
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Ropa que no usas" intro="Prendas que no te pones hace más de 3 meses (o nunca). Decide qué hacer con cada una: tu armario queda más fácil y la app te sugiere mejor.">
      {!revisar.length && !salir.length && !arreglar.length ? <FadeIn style={[card, { padding: 16, marginTop: 14 }]}><Text style={T.h3}>Todo en orden</Text><Text style={T.small}>Usas casi toda tu ropa. Marca lo que te pones cada día para que esta lista sea exacta.</Text></FadeIn> : null}
      {revisar.map(({ x, d }, i) => (
        <FadeIn key={x.id} delay={Math.min(i, 10) * 50} style={[card, { padding: 12, marginTop: 10 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <MiniFoto it={x} w={52} h={60} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.ink, fontWeight: '700' }}>{x.nombre || nombreTipo(tipoDe(x))}</Text>
              <Text style={T.small}>{d == null ? 'Nunca la has marcado como usada.' : d >= 365 ? 'No la usas hace más de un año.' : `No la usas hace ${Math.round(d / 30)} meses.`}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
            <Chip label="Me la quedo" onPress={() => decidir(x, { revisada: hoy })} />
            <Chip label="Arreglar" onPress={() => decidir(x, { estado: 'arreglar' })} />
            <Chip label="Donar" onPress={() => decidir(x, { estado: 'salir', salida: 'donar' })} />
            <Chip label="Vender" onPress={() => decidir(x, { estado: 'salir', salida: 'vender' })} />
          </View>
        </FadeIn>
      ))}
      {arreglar.length ? (
        <FadeIn style={[card, { padding: 14, marginTop: 16 }]}>
          <Text style={T.h3}>Para arreglar ({arreglar.length})</Text>
          <Text style={T.small}>Mira la guía "Arreglos fáciles" en Aprende, o llévalas a la sastrería.</Text>
          {arreglar.map((x) => (
            <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
              <MiniFoto it={x} w={40} h={46} />
              <Text style={{ flex: 1, color: C.ink }}>{x.nombre || nombreTipo(tipoDe(x))}</Text>
              <Chip label="Ya está arreglada" onPress={() => decidir(x, { estado: 'disponible', revisada: hoy })} />
            </View>
          ))}
        </FadeIn>
      ) : null}
      {salir.length ? (
        <FadeIn style={[card, { padding: 14, marginTop: 16 }]}>
          <Text style={T.h3}>Para donar o vender ({salir.length})</Text>
          {salir.map((x) => (
            <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
              <MiniFoto it={x} w={40} h={46} />
              <Text style={{ flex: 1, color: C.ink }}>{x.nombre || nombreTipo(tipoDe(x))} · {SALIDAS[x.salida] || 'Donar'}</Text>
              <Press onPress={() => decidir(x, { estado: 'disponible', salida: null, revisada: hoy })}><Text selectable={false} style={{ color: C.muted, fontWeight: '600' }}>Me arrepentí</Text></Press>
            </View>
          ))}
          {salir.some((x) => x.salida === 'vender') ? <Text style={[T.small, { marginTop: 10 }]}>Para vender: lávala y plánchala, tómale fotos con luz de día sobre un fondo liso, y pon la marca, la talla y si tiene algún detalle.</Text> : null}
          <Button title="Ya salieron de mi armario" onPress={() => onSacar(salir)} style={{ marginTop: 12 }} />
          <Text style={[T.small, { marginTop: 4 }]}>Se van a la papelera (las puedes recuperar durante 30 días).</Text>
        </FadeIn>
      ) : null}
    </Hoja>
  );
}

// ======================= 📸 Colores que salen bien en fotos =======================
export function ColoresFoto({ visible, onClose, items }) {
  const e = listasPaleta();
  const ropa = items.filter((x) => ['Arriba', 'Encima'].includes(x.cat) && x.hex);
  const buenos = useMemo(() => [...(e.mejores || []), ...(e.neutros || [])].filter(([, h]) => { const l = luz(h), s = hsl(h).s; return l >= 18 && l <= 85 && !(s > 0.9 && l > 45); }).slice(0, 12)
    .map(([n, h]) => ({ n, h, mia: ropa.find((x) => dE(x.hex, h) < 18 && (!x.estampado || x.estampado === 'liso')) })), [e, items]);
  const mias = buenos.filter((b) => b.mia).map((b) => b.mia).filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i).slice(0, 6);
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Colores para fotos y videos" intro="La cámara no ve igual que tus ojos. Estos colores de tu paleta salen bien en fotos, videollamadas y videos.">
      <FadeIn delay={80} style={[card, { padding: 14, marginTop: 12 }]}>
        <Text style={T.h3}>Tus mejores colores para la cámara</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
          {buenos.map((b, i) => (
            <FadeIn key={b.h + i} delay={i * 50} style={{ width: (W - 88) / 4, alignItems: 'center' }}>
              <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: b.h, borderWidth: b.mia ? 3 : 1, borderColor: b.mia ? C.good : C.line }} />
              <Text numberOfLines={2} style={{ fontSize: 11, color: C.ink, textAlign: 'center', marginTop: 4 }}>{b.n}</Text>
            </FadeIn>
          ))}
        </View>
        <Text style={[T.small, { marginTop: 8 }]}>Con borde verde: ya tienes ropa de ese color.</Text>
      </FadeIn>
      {mias.length ? (
        <FadeIn delay={140} style={[card, { padding: 14, marginTop: 12 }]}>
          <Text style={T.h3}>Tu ropa que sale mejor en fotos</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>{mias.map((x) => <MiniFoto key={x.id} it={x} w={(W - 98) / 3} h={(W - 98) / 3 * 1.15} />)}</View>
        </FadeIn>
      ) : null}
      <FadeIn delay={200} style={[card, { padding: 14, marginTop: 12 }]}>
        <Text style={T.h3}>Lo que sale mal en cámara</Text>
        {[
          ['Blanco puro', 'Se ve quemado y sin detalles. Mejor blanco hueso o crema.'],
          ['Negro puro', 'Se pierde la forma de la ropa. Mejor azul marino o gris oscuro.'],
          ['Rayas finas y cuadritos pequeños', 'En video "tiemblan" y hacen ondas raras.'],
          ['Colores neón', 'La cámara los exagera y te cambian el color de la cara.'],
          ['Logos grandes', 'Distraen: todo el mundo mira el logo y no a ti.'],
        ].map(([t, d], i) => <FadeIn key={t} delay={240 + i * 60}><Text style={[T.body, { marginTop: 8 }]}><Text style={{ fontWeight: '700' }}>{t}: </Text>{d}</Text></FadeIn>)}
      </FadeIn>
      <FadeIn delay={300} style={[card, { padding: 14, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}>
        <Text style={T.h3}>Trucos rápidos</Text>
        {[
          'En videollamadas, un color sólido arriba y diferente a la pared de atrás.',
          'La luz siempre de frente (una ventana delante de ti), nunca detrás.',
          'En fotos de grupo, colores lisos de tu paleta: te ves bien sin robar la foto.',
          'Plancha o dale vapor a la ropa: la cámara nota mucho las arrugas.',
        ].map((t, i) => <Text key={i} style={[T.body, { marginTop: 6 }]}>•  {t}</Text>)}
      </FadeIn>
    </Hoja>
  );
}

// ======================= 📏 Mis tallas (rápido, en la tienda) =======================
const K_MARCAS = 'tallas:marcas';
const QUE = ['Camisa / top', 'Pantalón', 'Zapatos', 'Chaqueta', 'Otro'];
const QUEDA = ['Justa', 'Un poco grande', 'Un poco chica'];
const GENERAL = [['camisa', 'Camisa / polo'], ['pantalon', 'Pantalón'], ['shorts', 'Shorts'], ['zapatos', 'Zapatos'], ['cinturon', 'Cinturón'], ['blazer', 'Blazer / saco']];
// ---------- 🔁 Conversor de tallas (aproximado; cada marca puede variar) ----------
const TABLAS = {
  zh: { t: 'Zapatos de hombre', c: ['EE. UU.', 'Europa', 'Reino Unido', 'México (cm)'], f: [['7', '40', '6', '25'], ['7.5', '40.5', '6.5', '25.5'], ['8', '41', '7', '26'], ['8.5', '41.5', '7.5', '26.5'], ['9', '42', '8', '27'], ['9.5', '42.5', '8.5', '27.5'], ['10', '43', '9', '28'], ['10.5', '44', '9.5', '28.5'], ['11', '44.5', '10', '29'], ['11.5', '45', '10.5', '29.5'], ['12', '46', '11', '30'], ['13', '47', '12', '31']] },
  zm: { t: 'Zapatos de mujer', c: ['EE. UU.', 'Europa', 'Reino Unido', 'México (cm)'], f: [['5', '35.5', '3', '22'], ['5.5', '36', '3.5', '22.5'], ['6', '36.5', '4', '23'], ['6.5', '37', '4.5', '23.5'], ['7', '37.5', '5', '24'], ['7.5', '38', '5.5', '24.5'], ['8', '38.5', '6', '25'], ['8.5', '39', '6.5', '25.5'], ['9', '40', '7', '26'], ['10', '41', '8', '27'], ['11', '42', '9', '28']] },
  ah: { t: 'Camisas y tops de hombre', c: ['Letra', 'Pecho (pulg.)', 'Europa', 'Cuello camisa de vestir'], f: [['XS', '32-34', '44', '13.5-14'], ['S', '35-37', '46', '14-14.5'], ['M', '38-40', '48-50', '15-15.5'], ['L', '41-43', '52', '16-16.5'], ['XL', '44-46', '54', '17-17.5'], ['XXL', '47-49', '56', '18-18.5']] },
  am: { t: 'Ropa de mujer', c: ['Letra', 'EE. UU.', 'Europa', 'Reino Unido'], f: [['XS', '0-2', '32-34', '4-6'], ['S', '4-6', '36-38', '8-10'], ['M', '8-10', '40-42', '12-14'], ['L', '12-14', '44-46', '16-18'], ['XL', '16-18', '48-50', '20-22']] },
  ph: { t: 'Pantalón de hombre', c: ['Cintura (pulg.)', 'Cintura (cm)', 'Europa', 'Letra'], f: [['28', '71', '44', 'XS'], ['30', '76', '46', 'S'], ['32', '81', '48', 'M'], ['34', '86', '50', 'M-L'], ['36', '91', '52', 'L'], ['38', '97', '54', 'XL'], ['40', '102', '56', 'XL-XXL'], ['42', '107', '58', 'XXL']] },
};
function Conversor() {
  const [k, setK] = useState('zh');
  const [sel, setSel] = useState(null);
  const tb = TABLAS[k];
  return (
    <FadeIn style={[card, { padding: 14, marginTop: 14 }]}>
      <Text style={T.h3}>Convertir tallas</Text>
      <Text style={T.small}>Toca tu talla y ves la equivalente en otros países.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>{Object.entries(TABLAS).map(([x, v]) => <Chip key={x} label={v.t} active={k === x} onPress={() => { setK(x); setSel(null); }} />)}</ScrollView>
      <View style={{ flexDirection: 'row', marginTop: 10, paddingBottom: 6, borderBottomWidth: 1.5, borderColor: C.ink }}>
        {tb.c.map((c) => <Text key={c} style={{ flex: 1, fontSize: 12, fontWeight: '800', color: C.ink, textAlign: 'center' }}>{c}</Text>)}
      </View>
      {tb.f.map((r, i) => (
        <FadeIn key={k + i} delay={i * 30}>
          <Press onPress={() => { Haptics.selectionAsync().catch(() => {}); setSel(sel === i ? null : i); }} style={{ flexDirection: 'row', paddingVertical: sel === i ? 10 : 7, borderBottomWidth: 1, borderColor: C.line, backgroundColor: sel === i ? C.accent : 'transparent', borderRadius: sel === i ? 10 : 0 }}>
            {r.map((v, j) => <Text key={j} style={{ flex: 1, textAlign: 'center', color: sel === i ? '#fff' : C.ink, fontWeight: sel === i || j === 0 ? '800' : '400', fontSize: sel === i ? 16 : 14 }}>{v}</Text>)}
          </Press>
        </FadeIn>
      ))}
      <Text style={[T.small, { marginTop: 8 }]}>Es una guía aproximada: cada marca talla un poco diferente. Si puedes, revisa la tabla de tallas de la tienda.</Text>
    </FadeIn>
  );
}
export function MisTallas({ visible, onClose, tab = 'mias' }) {
  const [pest, setPest] = useState(tab);
  useEffect(() => { if (visible) setPest(tab); }, [visible, tab]);
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Mis tallas" intro="Para la tienda: escribe la marca y ves tu talla al instante, o convierte tallas de otros países.">
      <View style={{ flexDirection: 'row', marginTop: 12 }}>
        <Chip label="Mis tallas" active={pest === 'mias'} onPress={() => setPest('mias')} />
        <Chip label="Convertir tallas" active={pest === 'conv'} onPress={() => setPest('conv')} />
      </View>
      {pest === 'conv' ? <Conversor /> : <TallasMias />}
    </Hoja>
  );
}
function TallasMias() {
  const [l, setL] = useState([]);
  const [gen, setGen] = useState({});
  const [busca, setBusca] = useState('');
  const [marca, setMarca] = useState('');
  const [talla, setTalla] = useState('');
  const [que, setQue] = useState(QUE[0]);
  const [queda, setQueda] = useState(QUEDA[0]);
  useEffect(() => { leer(K_MARCAS, []).then(setL); leer(KEY_TALLAS, {}).then(setGen); }, []);
  const guardarL = (n) => { setL(n); guardar(K_MARCAS, n).catch(() => {}); };
  const b = busca.trim().toLowerCase();
  const hall = b ? l.map((x, i) => ({ ...x, i })).filter((x) => x.marca.toLowerCase().includes(b)) : [];
  const marcas = [...new Set(l.map((x) => x.marca))].sort((a, c) => a.localeCompare(c));
  const fila = (x, i, grande) => (
    <View key={i} style={{ paddingVertical: 8, borderBottomWidth: 1, borderColor: C.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1, color: C.ink }}>{x.que}</Text>
        <Text style={{ fontSize: grande ? 24 : 16, fontWeight: '800', color: C.ink }}>{x.talla}</Text>
        <Press onPress={() => guardarL(l.filter((_, k) => k !== i))} style={{ paddingLeft: 12 }}><Text selectable={false} style={{ color: C.muted, fontSize: 18 }}>×</Text></Press>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 }}>{QUEDA.map((q) => <Chip key={q} label={q} active={(x.queda || '') === q} onPress={() => guardarL(l.map((y, k) => (k === i ? { ...y, queda: q } : y)))} />)}</View>
    </View>
  );
  return (
    <View>
      <TextInput value={busca} onChangeText={setBusca} placeholder="¿En qué tienda o marca estás?" placeholderTextColor={C.muted}
        style={{ backgroundColor: C.card, borderWidth: 1.5, borderColor: C.accent, borderRadius: 14, padding: 13, fontSize: 17, color: C.ink, marginTop: 14 }} />
      {b ? (
        <FadeIn key={b} style={[card, { padding: 14, marginTop: 10 }]}>
          {hall.length ? hall.map((x) => fila(x, x.i, true)) : (
            <>
              <Text style={T.h3}>No tienes tallas guardadas de "{busca.trim()}"</Text>
              <Text style={T.small}>Tu talla general: {GENERAL.filter(([k]) => gen[k]).map(([k, n]) => `${n} ${gen[k]}`).join(' · ') || 'todavía no la guardas (en la pestaña Armario, "Mis tallas").'}</Text>
              <Text style={[T.small, { marginTop: 6 }]}>Pruébate tu talla general y, si te queda bien, guárdala abajo para la próxima vez.</Text>
            </>
          )}
        </FadeIn>
      ) : null}
      {!b && marcas.length ? (
        <FadeIn delay={80} style={[card, { padding: 14, marginTop: 12 }]}>
          <Text style={T.h3}>Tus marcas ({marcas.length})</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>{marcas.map((m) => <Chip key={m} label={m} onPress={() => setBusca(m)} />)}</View>
        </FadeIn>
      ) : null}
      <FadeIn delay={140} style={[card, { padding: 14, marginTop: 12 }]}>
        <Text style={T.h3}>Guardar una talla</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <TextInput value={marca} onChangeText={setMarca} placeholder="Marca" placeholderTextColor={C.muted} style={{ flex: 1.4, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, color: C.ink }} />
          <TextInput value={talla} onChangeText={setTalla} placeholder="Talla" placeholderTextColor={C.muted} style={{ flex: 1, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, color: C.ink }} />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>{QUE.map((q) => <Chip key={q} label={q} active={que === q} onPress={() => setQue(q)} />)}</View>
        <Text style={[T.label, { marginTop: 6 }]}>¿Cómo te queda?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 }}>{QUEDA.map((q) => <Chip key={q} label={q} active={queda === q} onPress={() => setQueda(q)} />)}</View>
        <Button title="Guardar" disabled={!marca.trim() || !talla.trim()} onPress={() => { guardarL([...l, { marca: marca.trim(), que, talla: talla.trim(), queda }]); setMarca(''); setTalla(''); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }} style={{ marginTop: 10 }} />
      </FadeIn>
      {!b && l.length ? (
        <FadeIn delay={200} style={[card, { padding: 14, marginTop: 12 }]}>
          <Text style={T.h3}>Todas tus tallas</Text>
          {marcas.map((m) => (
            <View key={m} style={{ marginTop: 10 }}>
              <Text style={[T.label]}>{m}</Text>
              {l.map((x, i) => (x.marca === m ? fila(x, i, false) : null))}
            </View>
          ))}
        </FadeIn>
      ) : null}
    </View>
  );
}
