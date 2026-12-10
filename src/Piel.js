// 🧴 Rutina de piel y afeitado para hombre: test de tipo de piel, rutina de mañana y noche, afeitado sin irritación
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Modal, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Text } from './ui';
import { leer, guardar, hoyStr } from './armario';
import { getPerfilMuneco } from './dibujos';
import { Cara } from './Barba';

const W = Dimensions.get('window').width;
const K_PERFIL = 'piel:perfil';
const K_HECHO = 'piel:hecho';
const K_CUCHILLA = 'piel:cuchilla';
const K_AVISOS = 'piel:avisos';

// ---------- Test de tipo de piel ----------
const PREGUNTAS = [
  { k: 'tipo', t: 'Lávate la cara con agua y un jabón suave, sécala y espera 1 hora sin ponerte nada. ¿Cómo se siente?', ops: [['seca', 'Tirante, áspera o con partes que se pelan'], ['grasa', 'Brillante en toda la cara'], ['mixta', 'Brillante solo en la frente, la nariz y la barbilla'], ['normal', 'Cómoda: ni seca ni brillante']] },
  { k: 'sensible', t: '¿Se te pone roja, te arde o te pica con productos nuevos o al afeitarte?', ops: [[2, 'Sí, seguido'], [1, 'A veces'], [0, 'Casi nunca']] },
  { k: 'granos', t: '¿Te salen granitos o puntos negros?', ops: [[2, 'Seguido'], [1, 'A veces'], [0, 'Casi nunca']] },
  { k: 'encarnados', t: '¿Te salen bultitos o pelos encarnados después de afeitarte?', ops: [[2, 'Seguido'], [1, 'A veces'], [0, 'Nunca o no me afeito']] },
  { k: 'metodo', t: '¿Cómo te afeitas o arreglas la barba?', ops: [['cuchilla', 'Con cuchilla (rastrillo)'], ['electrica', 'Con afeitadora eléctrica'], ['trimmer', 'Con máquina de recortar (trimmer)'], ['nada', 'No me afeito: dejo la barba completa']] },
];
const PIEL = {
  seca: { n: 'Seca', d: 'Tu piel produce poca grasa: se siente tirante, se pela y se irrita fácil, sobre todo con frío y calefacción. Necesita hidratación más espesa y nada de agua caliente.' },
  grasa: { n: 'Grasa', d: 'Tu piel produce mucha grasa: brilla y se tapan los poros con facilidad. Necesita limpieza en gel e hidratación ligera sin aceite (sí, también se hidrata).' },
  mixta: { n: 'Mixta', d: 'Grasa en la zona T (frente, nariz y barbilla) y normal o seca en las mejillas. Es la más común en hombres. Necesita productos ligeros y un poco más de crema en las mejillas.' },
  normal: { n: 'Normal', d: 'Tu piel está equilibrada: ni muy grasa ni muy seca. Con una rutina básica y protector solar la mantienes así.' },
};

function Pasito({ i, total }) {
  return <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>{Array.from({ length: total }).map((_, j) => <View key={j} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: j <= i ? C.ink : C.line }} />)}</View>;
}
function Test({ onListo, inicial }) {
  const [i, setI] = useState(0);
  const [r, setR] = useState(inicial || {});
  const P = PREGUNTAS[i];
  const elegir = (v) => {
    Haptics.selectionAsync().catch(() => {});
    const n = { ...r, [P.k]: v }; setR(n);
    if (i < PREGUNTAS.length - 1) setTimeout(() => setI(i + 1), 220);
    else onListo(n);
  };
  return (
    <FadeIn style={[card, { padding: 16, marginTop: 12 }]}>
      <Text style={T.small}>Pregunta {i + 1} de {PREGUNTAS.length}</Text>
      <Pasito i={i} total={PREGUNTAS.length} />
      <FadeIn key={i}>
        <Text style={[T.h3, { marginTop: 14 }]}>{P.t}</Text>
        {P.ops.map(([v, t], j) => (
          <FadeIn key={String(v)} delay={j * 60}>
            <Press onPress={() => elegir(v)} style={{ marginTop: 8, padding: 13, borderRadius: 12, borderWidth: 1.5, borderColor: r[P.k] === v ? C.ink : C.line, backgroundColor: r[P.k] === v ? C.chip : C.card }}>
              <Text style={{ color: C.ink, fontSize: 15 }}>{t}</Text>
            </Press>
          </FadeIn>
        ))}
      </FadeIn>
      {i > 0 ? <Press onPress={() => setI(i - 1)} style={{ marginTop: 12 }}><Text style={{ color: C.accent, fontWeight: '700' }}>← Pregunta anterior</Text></Press> : null}
    </FadeIn>
  );
}

// ---------- La rutina según tu piel y el clima ----------
export function armarRutina(p, clima) {
  const { tipo = 'normal', sensible = 0, granos = 0, encarnados = 0, metodo = 'cuchilla' } = p || {};
  const sens = clima ? (clima.sens ?? clima.temp) : null;
  const frio = sens != null && sens < 5, calor = clima && clima.max >= 26;
  const conBarba = metodo === 'nada' || ((getPerfilMuneco() || {}).barba && !['ninguna', 'sombra'].includes(getPerfilMuneco().barba));
  const limp = tipo === 'seca' || sensible === 2 ? 'Limpiador en crema o leche, sin jabón y sin perfume' : tipo === 'grasa' || granos === 2 ? 'Limpiador en gel (si te salen granitos, que tenga ácido salicílico)' : 'Limpiador en gel suave';
  const hid = tipo === 'seca' || frio ? 'Crema hidratante espesa' : tipo === 'grasa' ? 'Hidratante en gel o loción ligera "oil-free" (sin aceite)' : 'Loción hidratante ligera';
  const manana = [
    { k: 'm-lavar', t: 'Lávate la cara', p: tipo === 'seca' && frio ? 'Solo agua tibia (o tu limpiador en crema)' : limp, como: 'Con agua tibia, nunca caliente. Masajea 30 segundos con los dedos y seca con toques suaves, sin frotar la toalla.', por: 'Quita la grasa y el sudor de la noche.' },
    ...(metodo !== 'nada' ? [{ k: 'm-afeitar', t: 'Aféitate (si toca hoy)', p: 'Mira la guía de afeitado abajo', como: 'El mejor momento es después de bañarte: el pelo está suave.', por: 'Con la piel limpia y el pelo suave hay menos irritación.', opcional: true }] : []),
    { k: 'm-hidratar', t: 'Hidrata', p: hid + (tipo === 'mixta' ? ' (un poco más en las mejillas)' : ''), como: 'Una cantidad del tamaño de una moneda de 10 centavos. Ponla en cara y cuello con la piel todavía un poco húmeda.', por: 'La piel hidratada se ve mejor, se irrita menos y envejece más lento.' },
    { k: 'm-sol', t: 'Protector solar', p: 'Protector solar SPF 30 o más' + (tipo === 'grasa' ? ', en gel o "matte" para que no brille' : ''), como: 'Lo que cabe a lo largo de dos dedos, para cara, cuello y orejas. Si tu hidratante ya tiene SPF 30, con una sola cosa basta.', por: 'Todos los días, también en invierno y nublado: el sol es lo que más mancha y arruga la piel.' },
    ...(frio ? [{ k: 'm-labios', t: 'Bálsamo de labios', p: 'Bálsamo de labios (mejor con SPF)', como: 'Antes de salir y cuando los sientas secos. No te muerdas ni lamas los labios.', por: 'Con frío los labios se parten.' }] : []),
  ];
  const noche = [
    { k: 'n-lavar', t: 'Lávate la cara', p: limp, como: 'Igual que en la mañana. Es la limpieza más importante del día.', por: 'Quita el sucio, el sudor y el protector solar del día.' },
    ...(granos ? [{ k: 'n-granos', t: 'Tratamiento para granitos', p: 'Gel con peróxido de benzoilo al 2.5% o con ácido salicílico', como: 'Solo encima de los granitos, una capa fina. Empieza día por medio para ver cómo reacciona tu piel.', por: 'Seca el grano y evita que salgan más. Si son muchos o dejan marcas, ve al dermatólogo.' }] : []),
    { k: 'n-hidratar', t: 'Hidrata', p: tipo === 'grasa' ? 'La misma hidratante ligera' : 'Tu crema hidratante' + (tipo === 'seca' || frio ? ', un poco más de cantidad' : ''), como: 'De noche la piel se repara: es el mejor momento para hidratar.', por: 'Te levantas con la piel más suave.' },
    ...(conBarba ? [{ k: 'n-barba', t: 'Aceite para la barba', p: 'Aceite o bálsamo para barba', como: '3 o 4 gotas en las manos, frótalas y pásalas por la barba hasta la piel. Peina.', por: 'Quita la picazón y la caspa de la barba y la deja suave.' }] : []),
  ];
  const semana = [
    { t: 'Exfoliar', d: sensible === 2 ? '1 vez por semana como máximo, con un exfoliante químico suave (ácido láctico o salicílico en concentración baja). Nada de granitos o arena: irritan.' : '1 o 2 veces por semana, de noche, con un exfoliante químico (ácido salicílico o glicólico). Es mejor que los de granitos, que raspan la piel.' + (encarnados ? ' Te ayuda mucho con los pelos encarnados.' : '') },
    ...(conBarba ? [{ t: 'Lavar la barba', d: '2 o 3 veces por semana con un champú suave (o champú para barba). Todos los días la secaría.' }] : []),
    { t: 'Toallas y funda de almohada', d: 'Cambia la funda de la almohada cada semana y usa una toalla solo para la cara: acumulan grasa y bacterias.' },
  ];
  const clima_ = frio ? { t: 'Con este frío', l: ['El frío de afuera y la calefacción de adentro secan mucho la piel: usa crema más espesa, sobre todo en la noche.', 'Báñate con agua tibia, no caliente, y no más de 10 minutos.', 'Protege la cara del viento con una bufanda o cuello térmico.', 'Sí, también protector solar: con nieve el sol rebota y quema más.'] } : calor ? { t: 'Con este calor', l: ['Usa hidratante en gel, más ligera.', 'Protector solar resistente al sudor, y vuelve a ponerlo cada 2 horas si estás afuera.', 'Lávate la cara después de sudar mucho (por ejemplo, después del gimnasio).'] } : null;
  return { manana, noche, semana, clima: clima_, conBarba };
}

// ---------- Casilla animada ----------
function Paso({ x, on, onPress, n }) {
  const a = useRef(new Animated.Value(on ? 1 : 0)).current;
  const [abierto, setAbierto] = useState(false);
  useEffect(() => { Animated.spring(a, { toValue: on ? 1 : 0, friction: 5, useNativeDriver: true }).start(); }, [on]);
  return (
    <View style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: C.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Press onPress={onPress} style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: on ? C.good : C.muted, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={{ position: 'absolute', width: 30, height: 30, borderRadius: 15, backgroundColor: C.good, transform: [{ scale: a }], opacity: a }} />
          <Text selectable={false} style={{ color: on ? '#fff' : C.muted, fontWeight: '800', fontSize: 13 }}>{on ? '✓' : n}</Text>
        </Press>
        <Press onPress={() => setAbierto(!abierto)} style={{ flex: 1 }}>
          <Text style={{ color: C.ink, fontWeight: '700', fontSize: 15, textDecorationLine: on ? 'line-through' : 'none', opacity: on ? 0.55 : 1 }}>{x.t}{x.opcional ? ' (si toca)' : ''}</Text>
          <Text style={T.small}>{x.p}</Text>
        </Press>
        <Press onPress={() => setAbierto(!abierto)}><Text selectable={false} style={{ color: C.muted, fontSize: 14 }}>{abierto ? '▲' : '▼'}</Text></Press>
      </View>
      {abierto ? (
        <FadeIn style={{ marginLeft: 42, marginTop: 6 }}>
          <Text style={T.body}><Text style={{ fontWeight: '700' }}>Cómo: </Text>{x.como}</Text>
          <Text style={[T.small, { marginTop: 4 }]}><Text style={{ fontWeight: '700' }}>Por qué: </Text>{x.por}</Text>
        </FadeIn>
      ) : null}
    </View>
  );
}
function Semana({ hecho, total }) {
  const dias = [];
  const d = new Date();
  for (let i = 6; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); dias.push(x); }
  const L = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
      {dias.map((x, i) => {
        const h = hecho[hoyStr(x)] || {};
        const n = Object.values(h).filter(Boolean).length;
        const p = Math.min(1, n / Math.max(1, total));
        return (
          <FadeIn key={i} delay={i * 50} style={{ alignItems: 'center', width: 36 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: i === 6 ? C.ink : C.line, overflow: 'hidden', justifyContent: 'flex-end' }}>
              <View style={{ height: `${p * 100}%`, backgroundColor: p >= 1 ? C.good : C.accent, opacity: p ? 1 : 0 }} />
            </View>
            <Text style={{ fontSize: 11, color: i === 6 ? C.ink : C.muted, fontWeight: i === 6 ? '800' : '400', marginTop: 3 }}>{L[x.getDay()]}</Text>
          </FadeIn>
        );
      })}
    </View>
  );
}
function usePulso() {
  const a = useRef(new Animated.Value(0)).current;
  const [v, setV] = useState(0);
  useEffect(() => {
    const id = a.addListener(({ value }) => setV(value));
    const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: false }), Animated.timing(a, { toValue: 0, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: false })]));
    l.start(); return () => { l.stop(); a.removeListener(id); };
  }, []);
  return v;
}

// ---------- Guía de afeitado ----------
const AFEITAR = {
  cuchilla: { t: 'Con cuchilla (rastrillo)', pasos: [
    ['Prepara la piel', 'Aféitate al salir de la ducha, o pon una toalla con agua tibia en la cara 2 minutos. El pelo mojado y tibio se corta más fácil.'],
    ['Espuma o gel', 'Ponlo y déjalo 1 minuto antes de empezar. Con brocha, en círculos, el pelo se levanta mejor.'],
    ['A favor del pelo', 'La primera pasada siempre en la dirección en que crece el pelo (mira el dibujo). En contra corta más al ras, pero es lo que más irrita y causa pelos encarnados.'],
    ['Pasadas cortas', 'Sin presionar: deja que la cuchilla haga el trabajo. Enjuaga la cuchilla cada 2 o 3 pasadas.'],
    ['No repases', 'No pases muchas veces por el mismo lugar. Si quieres más al ras, vuelve a poner espuma y pasa de lado, nunca en seco.'],
    ['Agua fría', 'Enjuaga con agua fría y seca con toques, sin frotar.'],
    ['Bálsamo', 'Bálsamo para después de afeitar sin alcohol (las lociones con alcohol arden y resecan). Si tiene aloe, mejor.'],
  ] },
  electrica: { t: 'Con afeitadora eléctrica', pasos: [
    ['Piel seca', 'La mayoría funciona mejor con la piel seca (si la tuya dice "wet & dry", también con gel).'],
    ['Estira la piel', 'Con la otra mano estira un poco la piel para que el pelo quede parado.'],
    ['El movimiento correcto', 'Rotativa: círculos pequeños. De láminas: movimientos rectos, en contra del pelo, sin presionar.'],
    ['Limpia la máquina', 'Sacúdela después de cada uso y lávala o cepíllala cada semana.'],
    ['Cambia las cuchillas', 'Las láminas y cuchillas cada 12 a 18 meses: gastadas jalan el pelo e irritan.'],
  ] },
  trimmer: { t: 'Con máquina de recortar', pasos: [
    ['Elige el peine', 'Para una sombra: peine de 0.5 a 3 mm. Es la mejor opción si te salen pelos encarnados, porque no corta debajo de la piel.'],
    ['En contra del pelo', 'Con peine, pasa en contra de la dirección del pelo para que quede parejo.'],
    ['Las líneas', 'Sin peine, marca la línea de las mejillas y la del cuello (mira el dibujo).'],
    ['Limpia y aceita', 'Quita los pelos con el cepillito y pon una gota de aceite en las cuchillas cada pocas semanas.'],
  ] },
  nada: { t: 'Para tu barba completa', pasos: [
    ['Lávala', '2 o 3 veces por semana con champú suave, y siempre enjuágala bien.'],
    ['Aceite o bálsamo', 'Todos los días: quita la picazón y la caspa de la barba.'],
    ['Peina', 'Con peine o cepillo hacia abajo: entrena el pelo y la deja ordenada.'],
    ['Las líneas', 'Cada semana marca la línea del cuello y la de las mejillas: es lo que hace que una barba se vea cuidada (mira el dibujo).'],
    ['Recorte de forma', 'Cada 2 a 4 semanas, para que no pierda la forma.'],
  ] },
};

// ---------- Pantalla principal ----------
export function RutinaPiel({ visible, onClose, inicial }) {
  const [p, setP] = useState(inicial || null);
  const [test, setTest] = useState(false);
  const [clima, setClima] = useState(null);
  const [hecho, setHecho] = useState({});
  const [cuchilla, setCuchilla] = useState({ usos: 0 });
  const [avisos, setAvisos] = useState({ m: null, n: null });
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState((inicial && inicial._tab) || 'rutina');
  const pulso = usePulso();
  const hoy = hoyStr();
  useEffect(() => {
    if (!visible) return;
    setMsg(''); setTab('rutina');
    leer(K_PERFIL, null).then((x) => { setP(x); setTest(!x); });
    leer('clima:ultimo', null).then((c) => setClima(c && Date.now() - (c.fecha || 0) < 18 * 3600000 ? c : null)).catch(() => {});
    leer(K_HECHO, {}).then(setHecho);
    leer(K_CUCHILLA, { usos: 0 }).then(setCuchilla);
    leer(K_AVISOS, { m: null, n: null }).then(setAvisos);
  }, [visible]);
  const R = useMemo(() => (p ? armarRutina(p, clima) : null), [p, clima]);
  const hoyH = hecho[hoy] || {};
  const pasos = R ? [...R.manana.filter((x) => !x.opcional), ...R.noche] : [];
  const listos = pasos.filter((x) => hoyH[x.k]).length;
  const marcar = (k) => {
    const n = { ...hecho, [hoy]: { ...hoyH, [k]: !hoyH[k] } };
    // Guardo solo los últimos 30 días
    const ks = Object.keys(n).sort().slice(-30); const m = {}; ks.forEach((x) => { m[x] = n[x]; });
    setHecho(m); guardar(K_HECHO, m).catch(() => {});
    const total = pasos.filter((x) => m[hoy][x.k]).length;
    if (!hoyH[k] && total === pasos.length) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    else Haptics.selectionAsync().catch(() => {});
  };
  const afeite = () => { const n = { usos: (cuchilla.usos || 0) + 1, desde: cuchilla.desde || Date.now() }; setCuchilla(n); guardar(K_CUCHILLA, n).catch(() => {}); Haptics.selectionAsync().catch(() => {}); if (!hoyH['m-afeitar']) marcar('m-afeitar'); };
  const nueva = () => { const n = { usos: 0, desde: Date.now() }; setCuchilla(n); guardar(K_CUCHILLA, n).catch(() => {}); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };
  const programar = async (cual, h) => {
    const n = { ...avisos, [cual]: h }; setAvisos(n); guardar(K_AVISOS, n).catch(() => {});
    const id = 'piel-' + cual;
    try {
      await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
      if (h == null) { setMsg(cual === 'm' ? 'Aviso de la mañana apagado.' : 'Aviso de la noche apagado.'); return; }
      let perm = await Notifications.getPermissionsAsync();
      if (!perm.granted) perm = await Notifications.requestPermissionsAsync();
      if (!perm.granted) { setMsg('Necesito permiso para mandarte avisos.'); return; }
      await Notifications.scheduleNotificationAsync({
        identifier: id,
        content: { title: cual === 'm' ? 'Tu rutina de la mañana' : 'Tu rutina de la noche', body: cual === 'm' ? 'Lavar, hidratar y protector solar. Son 2 minutos.' : 'Lávate la cara e hidrata antes de dormir.', data: { ir: 'armario' } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: Math.floor(h), minute: h % 1 ? 30 : 0, channelId: 'manana' },
      });
      setMsg(`Listo: te aviso todos los días a las ${hTxt(h)}.`);
    } catch (e) { setMsg('No pude programar el aviso.'); }
  };
  const met = (p && p.metodo) || 'cuchilla';
  const A = AFEITAR[met];
  const usosMax = 6;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>Piel y afeitado</Text></FadeIn>
        {test || !p ? (
          <>
            <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>5 preguntas rápidas para saber tu tipo de piel y armarte una rutina sencilla de mañana y noche, y la forma correcta de afeitarte.</Text></FadeIn>
            <Test inicial={p} onListo={(n) => { setP(n); setTest(false); guardar(K_PERFIL, n).catch(() => {}); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }} />
          </>
        ) : R ? (
          <>
            <FadeIn delay={60} style={[card, { padding: 16, marginTop: 12 }]}>
              <Text style={T.small}>Tu piel es</Text>
              <Text style={{ fontSize: 28, fontWeight: '800', color: C.ink }}>{PIEL[p.tipo].n}{p.sensible === 2 ? ' y sensible' : ''}</Text>
              <Text style={[T.body, { marginTop: 4 }]}>{PIEL[p.tipo].d}</Text>
              {p.sensible === 2 ? <Text style={[T.small, { marginTop: 6 }]}>Por ser sensible: productos sin perfume ni alcohol, y prueba cada producto nuevo primero en un pedacito del cuello.</Text> : null}
              <Press onPress={() => setTest(true)} style={{ marginTop: 8 }}><Text style={{ color: C.accent, fontWeight: '700' }}>Hacer el test otra vez</Text></Press>
            </FadeIn>
            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              {[['rutina', 'Mi rutina'], ['afeitado', R.conBarba && met === 'nada' ? 'Mi barba' : 'Afeitado'], ['avisos', 'Avisos']].map(([k, n]) => <Chip key={k} label={n} active={tab === k} onPress={() => { Haptics.selectionAsync().catch(() => {}); setTab(k); }} />)}
            </View>

            {tab === 'rutina' ? (
              <FadeIn key="r">
                <View style={[card, { padding: 14, marginTop: 10 }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                    <Text style={[T.h3, { flex: 1 }]}>Esta semana</Text>
                    <Text style={{ color: listos === pasos.length ? C.good : C.ink, fontWeight: '800' }}>Hoy: {listos} de {pasos.length}</Text>
                  </View>
                  <Semana hecho={hecho} total={pasos.length} />
                </View>
                {R.clima ? (
                  <FadeIn delay={80} style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}>
                    <Text style={T.h3}>{R.clima.t}</Text>
                    {R.clima.l.map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
                  </FadeIn>
                ) : null}
                <FadeIn delay={120} style={[card, { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4, marginTop: 10 }]}>
                  <Text style={T.h3}>En la mañana</Text>
                  <Text style={T.small}>Toca el nombre para ver cómo y por qué.</Text>
                  {R.manana.map((x, i) => <Paso key={x.k} x={x} n={i + 1} on={!!hoyH[x.k]} onPress={() => (x.k === 'm-afeitar' && met === 'cuchilla' && !hoyH[x.k] ? afeite() : marcar(x.k))} />)}
                </FadeIn>
                <FadeIn delay={160} style={[card, { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4, marginTop: 10 }]}>
                  <Text style={T.h3}>En la noche</Text>
                  {R.noche.map((x, i) => <Paso key={x.k} x={x} n={i + 1} on={!!hoyH[x.k]} onPress={() => marcar(x.k)} />)}
                </FadeIn>
                <FadeIn delay={200} style={[card, { padding: 14, marginTop: 10 }]}>
                  <Text style={T.h3}>Cada semana</Text>
                  {R.semana.map((x, i) => <View key={i} style={{ marginTop: 8 }}><Text style={{ color: C.ink, fontWeight: '700' }}>{x.t}</Text><Text style={T.small}>{x.d}</Text></View>)}
                </FadeIn>
                <FadeIn delay={240} style={[card, { padding: 14, marginTop: 10 }]}>
                  <Text style={T.h3}>Para comprar</Text>
                  <Text style={T.small}>No necesitas productos caros: busca en la farmacia o el supermercado lo que dice en la etiqueta.</Text>
                  {[...new Set([...R.manana, ...R.noche].map((x) => x.p).filter((t) => !t.startsWith('Mira') && !t.startsWith('Solo agua') && !t.startsWith('La misma') && !t.startsWith('Tu crema')))].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>{i + 1}.  {t}</Text>)}
                </FadeIn>
              </FadeIn>
            ) : null}

            {tab === 'afeitado' ? (
              <FadeIn key="a">
                <View style={[card, { padding: 14, marginTop: 10, alignItems: 'center' }]}>
                  <Text style={[T.h3, { alignSelf: 'flex-start' }]}>{met === 'nada' || met === 'trimmer' ? 'Las líneas de la barba' : 'Hacia dónde crece tu pelo'}</Text>
                  {met === 'nada' || met === 'trimmer' ? (
                    <>
                      <Cara forma="ovalada" barba="corta" corte="crew" cuello size={190} fondo={C.chip} />
                      <Text style={[T.body, { marginTop: 6 }]}>La línea del cuello va <Text style={{ fontWeight: '700' }}>uno o dos dedos arriba de la manzana de Adán</Text>, en curva de oreja a oreja. Todo lo de abajo se afeita. La de las mejillas, natural o un poco más abajo, sin subirla mucho.</Text>
                    </>
                  ) : (
                    <>
                      <Cara forma="ovalada" barba="sombra" corte="crew" flechas={Math.max(0.01, pulso)} size={190} fondo={C.chip} />
                      <Text style={[T.body, { marginTop: 6 }]}>En la cara el pelo casi siempre crece <Text style={{ fontWeight: '700', color: C.accent }}>hacia abajo</Text>. En el cuello muchas veces crece <Text style={{ fontWeight: '700', color: '#2E7BC4' }}>hacia arriba o de lado</Text>. Pásate la mano: en contra del pelo se siente áspero.</Text>
                    </>
                  )}
                </View>
                <FadeIn delay={80} style={[card, { padding: 14, marginTop: 10 }]}>
                  <Text style={T.h3}>{A.t}</Text>
                  {A.pasos.map(([t, d], i) => (
                    <FadeIn key={t} delay={120 + i * 70} style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                      <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 13 }}>{i + 1}</Text></View>
                      <View style={{ flex: 1 }}><Text style={{ color: C.ink, fontWeight: '700' }}>{t}</Text><Text style={[T.body, { marginTop: 2 }]}>{d}</Text></View>
                    </FadeIn>
                  ))}
                </FadeIn>
                {met === 'cuchilla' ? (
                  <FadeIn delay={160} style={[card, { padding: 14, marginTop: 10 }]}>
                    <Text style={T.h3}>Tu cuchilla</Text>
                    <Text style={[T.body, { marginTop: 4 }]}>{cuchilla.usos >= usosMax ? 'Ya toca cambiarla: una cuchilla gastada jala el pelo, corta e irrita.' : `Llevas ${cuchilla.usos} ${cuchilla.usos === 1 ? 'afeitada' : 'afeitadas'} con esta cuchilla. Cámbiala cada ${usosMax} más o menos.`}</Text>
                    <View style={{ height: 10, borderRadius: 5, backgroundColor: C.chip, marginTop: 8, overflow: 'hidden' }}><View style={{ height: 10, width: `${Math.min(1, cuchilla.usos / usosMax) * 100}%`, backgroundColor: cuchilla.usos >= usosMax ? C.bad : cuchilla.usos >= usosMax - 1 ? C.accent : C.good, borderRadius: 5 }} /></View>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                      <Button title="Me afeité hoy" onPress={afeite} style={{ flex: 1 }} />
                      <Button title="Cuchilla nueva" kind="light" onPress={nueva} style={{ flex: 1 }} />
                    </View>
                  </FadeIn>
                ) : null}
                {met !== 'nada' ? (
                  <FadeIn delay={200} style={[card, { padding: 14, marginTop: 10 }]}>
                    <Text style={T.h3}>Pelos encarnados</Text>
                    <Text style={[T.body, { marginTop: 4 }]}>Son pelos que al crecer se doblan y entran otra vez en la piel: salen bultitos rojos que pican. Son muy comunes con pelo rizado.</Text>
                    <Text style={[T.label, { marginTop: 10 }]}>Para que no salgan</Text>
                    {['Aféitate siempre a favor del pelo.', 'Usa una cuchilla de 1 o 2 hojas, o mejor una máquina con peine de 0.5 a 1 mm: las de 5 hojas cortan debajo de la piel.', 'No estires la piel cuando uses cuchilla.', 'Exfolia 2 veces por semana con ácido salicílico o glicólico.'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
                    <Text style={[T.label, { marginTop: 10 }]}>Si ya te salieron</Text>
                    {['No los pellizques ni los saques con pinzas: dejan marcas.', 'Pon una toalla con agua tibia 5 minutos, 2 o 3 veces al día.', 'Deja de afeitar esa zona unos días.', 'Si duelen mucho, tienen pus o salen muy seguido, ve al médico o al dermatólogo.'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
                  </FadeIn>
                ) : null}
                <FadeIn delay={240} style={[card, { padding: 14, marginTop: 10 }]}>
                  <Text style={T.h3}>Si algo sale mal</Text>
                  {[['Una cortadita', 'Agua fría y presiona con un papel limpio 2 minutos. No le pongas loción con alcohol.'], ['Ardor o rojo', 'Agua fría y un bálsamo sin alcohol con aloe. Al día siguiente no te afeites esa zona.'], ['Granitos después de afeitar', 'Cambia la cuchilla, limpia la máquina y lávate la cara antes y después.']].map(([t, d], i) => <View key={i} style={{ marginTop: 8 }}><Text style={{ color: C.ink, fontWeight: '700' }}>{t}</Text><Text style={T.small}>{d}</Text></View>)}
                </FadeIn>
              </FadeIn>
            ) : null}

            {tab === 'avisos' ? (
              <FadeIn key="v" style={[card, { padding: 14, marginTop: 10 }]}>
                <Text style={T.h3}>Recordarme la rutina</Text>
                <Text style={T.small}>Un aviso al día para que se te haga costumbre. Después de 3 o 4 semanas ya no lo vas a necesitar.</Text>
                <Text style={[T.label, { marginTop: 10 }]}>En la mañana</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{[null, 5.5, 6, 6.5, 7, 7.5, 8].map((h) => <Chip key={String(h)} label={hTxt(h)} active={avisos.m === h} onPress={() => programar('m', h)} />)}</View>
                <Text style={[T.label, { marginTop: 8 }]}>En la noche</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{[null, 20, 21, 21.5, 22, 22.5, 23].map((h) => <Chip key={String(h)} label={hTxt(h)} active={avisos.n === h} onPress={() => programar('n', h)} />)}</View>
                {msg ? <FadeIn key={msg}><Text style={[T.body, { marginTop: 10, color: C.good, fontWeight: '700' }]}>{msg}</Text></FadeIn> : null}
              </FadeIn>
            ) : null}
            <Text style={[T.small, { marginTop: 16 }]}>Son consejos generales de cuidado. Si tienes un problema de piel que no mejora, consulta a un dermatólogo.</Text>
          </>
        ) : null}
      </ScrollView>
    </Modal>
  );
}
const hTxt = (h) => { if (h == null) return 'Apagado'; const H = Math.floor(h); return `${H > 12 ? H - 12 : H}:${h % 1 ? '30' : '00'} ${H >= 12 ? 'pm' : 'am'}`; };
