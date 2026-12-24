import React, { useEffect, useRef, useState } from 'react';
import { Icono } from '../Iconos';
import { Alert, Animated, Dimensions, Easing, Image, Keyboard, ScrollView, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { C, T, card } from '../theme';
import { FadeIn, Press, Muneco, ColorBar, Text, Reglas, MediasLinea } from '../ui';
import { nombreColor } from '../estiloReglas';
import { nombreEstilista, getYo, leerYo, textoYo } from '../yo';
import { leerPerfil } from '../perfil';
import { textoAgenda } from '../agenda';
import { resumenGustos } from '../armario';
import { getEstado, esMujer } from '../estado';
import { transcribir, hablar, callar } from '../voz';
import { useAudioRecorder, RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync } from 'expo-audio';
import { preguntarEstilista, leerClave, SIN_CLAVE } from '../ia';
import { tomarFoto, achicar } from '../fotos';
import { leer, leerArmario, tipoDe, revisar, KEY_TALLAS, KEY_LOOKS, KEY_DIARIO, POR_DENTRO, TIPOS } from '../armario';
import { anotar } from '../logros';
import ClaveIA from '../ClaveIA';
import { getPantalla, setPantalla, getCaptura } from '../contexto';
import { verImagen } from '../Visor';
import { memoriaEstilista } from '../Memoria';

const KEY_CHAT = 'chat:mensajes';
const SUGERENCIAS = [
  '👔 Arma un outfit con mi ropa para una cita',
  '🏖️ ¿Qué me pongo para una boda en la playa?',
  '💼 ¿Qué me pongo para una entrevista de trabajo?',
  '🛍️ ¿Qué me falta comprar en mi armario?',
  '🎩 ¿Cómo me visto más Old Money con poco dinero?',
  '🧥 ¿Cómo me debe quedar un blazer?',
  '👟 ¿Qué tenis combinan con todo?',
  '⌚ ¿Qué reloj y cadena me quedan mejor?',
  '🌧️ ¿Qué me pongo cuando llueve?',
  '🎉 Outfit para una fiesta de noche',
];

// ---------- Leer los bloques especiales de la respuesta ----------
function partes(texto) {
  const out = [];
  const re = /\[\[(OUTFIT|ROPA)\s*([^\]]*)\]\]/g;
  let last = 0, m;
  while ((m = re.exec(texto))) {
    if (m.index > last) out.push({ k: 'texto', v: texto.slice(last, m.index) });
    out.push({ k: m[1], v: m[2] });
    last = re.lastIndex;
  }
  if (last < texto.length) out.push({ k: 'texto', v: texto.slice(last) });
  return out.filter((p) => p.k !== 'texto' || p.v.trim());
}

function leerOutfit(v) {
  const r = { nombre: '' };
  const g = v.match(/gorra=\s*(#[0-9a-f]{6})/i);
  if (g) r.gorra = g[1];
  v.split(';').forEach((kv) => {
    const [k, ...rest] = kv.split('=');
    const key = (k || '').trim().toLowerCase();
    const val = rest.join('=').trim();
    if (!key || !val) return;
    if (key === 'nombre') r.nombre = val;
    else if (key === 'cinturon') { const h = val.match(/#[0-9a-f]{6}/i); if (h) r.cinturon = h[0]; }
    else if (key === 'medias') {
      const [lg, hx] = val.split(':').map((x) => x.trim().toLowerCase());
      const largo = /sin|no/.test(lg) ? 'sin' : /invis|piel/.test(lg) ? 'invisible' : /cort|tobill/.test(lg) ? 'corta' : /larg|vestir/.test(lg) ? 'larga' : 'media';
      const h = (hx || '').match(/#[0-9a-f]{6}/i);
      const nombres = { sin: 'Sin medias', invisible: 'Medias invisibles', corta: 'Medias tobilleras', media: 'Medias de media caña', larga: 'Medias largas' };
      r.medias = { largo, hex: h ? h[0] : '#D9C7A7', titulo: nombres[largo] + (h && largo !== 'invisible' ? ' ' + nombreColor(h[0]) : ''), porque: largo === 'invisible' ? 'Que se vea la piel del tobillo 🦶.' : '' };
    }
    else {
      const [tipo, hex] = val.split(':').map((x) => x.trim());
      const h = (hex || '').match(/#[0-9a-f]{6}/i);
      const h2 = (hex || '').match(/#[0-9a-f]{6}/gi);
      if (h) r[key] = { tipo: (tipo || '').toLowerCase(), hex: h[0], hex2: h2 && h2[1] ? h2[1] : undefined };
    }
  });
  const ids = (c) => TIPOS[c].map(([k]) => k);
  const okArriba = ids('Arriba');
  if (r.arriba && (r.arriba.tipo || '').startsWith('vestido') && (!r.abajo || !(r.abajo.tipo || '').startsWith('vestido'))) r.abajo = { ...r.arriba };
  if (!r.arriba || !r.abajo || !r.zapatos) return null;
  if (!okArriba.includes(r.arriba.tipo)) r.arriba.tipo = 'camiseta';
  if (!ids('Abajo').includes(r.abajo.tipo) && r.abajo.tipo !== 'pantalon' && !r.abajo.tipo.startsWith('vestido')) r.abajo.tipo = esMujer() ? 'jeans' : 'chino';
  if (!ids('Zapatos').includes(r.zapatos.tipo)) r.zapatos.tipo = 'tenis';
  if (r.encima && !ids('Encima').includes(r.encima.tipo)) r.encima.tipo = 'overshirt';
  return r;
}

// Texto con **negritas** y listas
function TextoRico({ t, color }) {
  const lineas = t.replace(/^\s+|\s+$/g, '').split('\n');
  return (
    <View style={{ gap: 4 }}>
      {lineas.map((l, i) => {
        const vineta = /^\s*([-•*]|\d+[.)])\s+/.test(l);
        const limpio = l.replace(/^\s*[-•*]\s+/, '').replace(/^#+\s*/, '');
        const trozos = limpio.split(/(\*\*[^*]+\*\*)/g);
        if (!l.trim()) return <View key={i} style={{ height: 4 }} />;
        const cuerpo = trozos.map((x, j) => (x.startsWith('**') ? <Text key={j} style={{ fontWeight: '700' }}>{x.slice(2, -2)}</Text> : x));
        if (vineta && /^\s*[-•*]/.test(l)) {
          return (
            <View key={i} style={{ flexDirection: 'row', alignSelf: 'stretch' }}>
              <Text style={{ color, fontSize: 15, lineHeight: 22, width: 14 }}>•</Text>
              <Text style={{ color, fontSize: 15, lineHeight: 22, flexShrink: 1, flexGrow: 1, flexBasis: 0 }}>{cuerpo}</Text>
            </View>
          );
        }
        return <Text key={i} style={{ color, fontSize: 15, lineHeight: 22 }}>{cuerpo}</Text>;
      })}
    </View>
  );
}

function TarjetaOutfit({ v }) {
  const r = leerOutfit(v);
  if (!r) return null;
  const rev = revisar(r);
  const ropa = { ...r, dentro: POR_DENTRO.includes(r.arriba.tipo), medias: r.medias || rev.medias };
  return (
    <View style={{ backgroundColor: C.bg, borderRadius: 16, padding: 10, marginVertical: 8, flexDirection: 'row', gap: 10, alignSelf: 'stretch', alignItems: 'flex-start' }}>
      <Muneco ropa={ropa} height={190} />
      <View style={{ flexShrink: 1, flexGrow: 1, flexBasis: 0 }}>
        {r.nombre ? <Text style={[T.h3, { fontSize: 16 }]}>{r.nombre}</Text> : null}
        <View style={{ marginVertical: 6 }}><ColorBar colors={[r.encima?.hex, r.arriba.hex, r.abajo.hex, r.zapatos.hex].filter(Boolean)} /></View>
        <Text style={{ fontWeight: '700', color: rev.nota >= 8 ? C.good : C.warn }}>Nota: {rev.nota}/10</Text>
        <Reglas rev={rev} soloMal />
        {rev.reglas.every((x) => x.ok) ? <Text style={{ fontSize: 12, color: C.good }}>✓ Cumple todas las reglas</Text> : null}
        <MediasLinea m={r.medias || rev.medias} corto />
      </View>
    </View>
  );
}

function FotosRopa({ v, armario }) {
  const ids = v.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean);
  const its = ids.map((id) => armario.find((x) => x.id === id)).filter(Boolean);
  if (!its.length) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
      {its.map((it) => (
        <View key={it.id} style={{ width: 70 }}>
          {it.uri ? <Press onPress={() => verImagen({ uri: it.uri }, it.nombre || it.cat, it.color)}><Image source={{ uri: it.uri }} style={{ width: 70, height: 84, borderRadius: 10 }} /></Press> : <View style={{ width: 70, height: 84, borderRadius: 10, backgroundColor: it.hex }} />}
          <Text numberOfLines={1} style={{ fontSize: 10, color: C.muted }}>{it.nombre || it.cat}</Text>
        </View>
      ))}
    </View>
  );
}

export function Burbuja({ m, armario, delay }) {
  const yo = m.rol === 'yo';
  return (
    <FadeIn delay={delay} from={10} style={{ alignItems: yo ? 'flex-end' : 'flex-start', marginBottom: 10 }}>
      {!yo ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 3, marginLeft: 4 }}>
          <Text style={[T.label, { flex: 1 }]}>👩‍🎨 {nombreEstilista()} · tu estilista</Text>
          <Press onPress={() => hablar(m.texto)} hitSlop={8} style={{ paddingHorizontal: 8 }}><Text selectable={false} style={{ fontSize: 12, fontWeight: '700', color: C.accent }}>Escuchar</Text></Press>
        </View>
      ) : null}
      <View style={[yo ? { backgroundColor: C.ink, borderRadius: 18, borderBottomRightRadius: 4, maxWidth: '85%' } : [card, { borderBottomLeftRadius: 4, width: '100%' }], { padding: 12 }]}>
        {m.foto ? <Press onPress={() => verImagen({ uri: m.foto }, 'Tu foto')}><Image source={{ uri: m.foto }} style={{ width: 180, height: 200, borderRadius: 12, marginBottom: m.texto ? 8 : 0 }} /></Press> : null}
        {yo ? (m.texto ? <Text style={{ color: C.bg, fontSize: 15, lineHeight: 22 }}>{m.texto}</Text> : null) :
          partes(m.texto).map((p, i) =>
            p.k === 'OUTFIT' ? <TarjetaOutfit key={i} v={p.v} /> :
            p.k === 'ROPA' ? <FotosRopa key={i} v={p.v} armario={armario} /> :
            <TextoRico key={i} t={p.v} color={C.ink} />)}
      </View>
    </FadeIn>
  );
}

function Escribiendo() {
  const v = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];
  useEffect(() => {
    const a = v.map((d, i) => Animated.loop(Animated.sequence([
      Animated.delay(i * 150),
      Animated.timing(d, { toValue: 1, duration: 300, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(d, { toValue: 0, duration: 300, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      Animated.delay((2 - i) * 150),
    ])));
    a.forEach((x) => x.start());
    return () => a.forEach((x) => x.stop());
  }, []);
  return (
    <View style={[card, { flexDirection: 'row', gap: 6, padding: 14, alignSelf: 'flex-start', borderBottomLeftRadius: 4, marginBottom: 10 }]}>
      {v.map((d, i) => <Animated.View key={i} style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: ['#6B6B2E', '#6D1A2A', '#B5835A'][i], transform: [{ translateY: d.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }] }} />)}
      <Text style={[T.small, { marginLeft: 6 }]}>{nombreEstilista()} está pensando…</Text>
    </View>
  );
}

export async function contexto() {
  const armario = await leerArmario();
  const yo = await leerYo();
  const tallas = await leer(KEY_TALLAS, {});
  const looks = await leer(KEY_LOOKS, []);
  const clima = await leer('clima:ultimo', null);
  const diario = await leer(KEY_DIARIO, []);
  const mem = await memoriaEstilista(armario).catch(() => ({ texto: '' }));
  const d = new Date();
  const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  return {
    armario: armario.length ? armario.map((x) => `${x.id}: ${x.nombre || tipoDe(x)} (${x.cat}, ${tipoDe(x)}, ${x.colores && x.colores.length > 1 ? x.colores.map((c) => c.name + (c.pct ? ' ' + c.pct + '%' : '') + (c.tipo === 'evitar' ? ' [evitar]' : '')).join(' + ') : x.color || x.hex}${x.other ? ', fuera de su paleta' : ''}${x.trabajo ? ', UNIFORME DE TRABAJO: úsalo solo en outfits para ir a trabajar (capas para el frío o ropa fresca para el calor), nunca en outfits normales' : ''})`).join('; ') : 'vacío (todavía no ha guardado ropa)',
    yo: textoYo(yo),
    memoria: mem.texto,
    agenda: await textoAgenda().catch(() => ''),
    gustos: resumenGustos(armario),
    clima: await (async () => { const c = await leer('clima:ultimo', null); if (!c || Date.now() - c.fecha > 8 * 3600000) return ''; return `ahora ${c.temp}°C, máxima ${c.max}°C, sensación más fría del día ${c.sens ?? c.temp}°C${c.lluvia ? ', con lluvia' : ''}`; })().catch(() => ''),
    dueno: !!(await leerPerfil())?.dueno && getEstado().estacion === 'otono-profundo' && !esMujer(),
    estilista: nombreEstilista(),
    tallas: [Object.entries(tallas).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(', '), ((await leer('tallas:marcas', [])) || []).map((x) => `${x.marca} ${x.que}: ${x.talla}`).join(', ')].filter(Boolean).join('. Por marca: '),
    diario: diario.slice(0, 14).map((d) => `${d.fecha}: ${d.ids.map((id) => { const x = armario.find((y) => y.id === id); return x ? x.nombre || x.color : '?'; }).join(' + ')}`).join('; '),
    looks: looks.slice(0, 5).map((l) => `${l.titulo}${isNaN(l.nota) ? '' : ' (nota ' + l.nota + '/10)'}`).join('; '),
    hoy: `${dias[d.getDay()]} ${d.toLocaleDateString()}` + (clima && clima.max != null ? `, máxima de ${clima.max}°C en su zona` : ''),
  };
}

export default function Estilista({ cabecera, enPantalla, onCerrar }) {
  const pant = enPantalla ? getPantalla() : null;
  const captura = enPantalla ? getCaptura() : null;
  const fotoPantalla = captura || (pant && pant.foto) || null;
  const [conFotoPantalla, setConFotoPantalla] = useState(!!fotoPantalla);
  const [msgs, setMsgs] = useState([]);
  const [mem, setMem] = useState(null);
  useEffect(() => { leerArmario().then((a) => memoriaEstilista(a)).then(setMem).catch(() => {}); }, []);
  const [txt, setTxt] = useState('');
  const [foto, setFoto] = useState(null);
  const [pensando, setPensando] = useState(false);
  const [err, setErr] = useState('');
  const [sinClave, setSinClave] = useState(false);
  const [armario, setArmario] = useState([]);
  const scroll = useRef(null);
  const [teclado, setTeclado] = useState(0);
  const grabadora = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [grabando, setGrabando] = useState(false);
  const [oyendo, setOyendo] = useState(false);
  const [vozAuto, setVozAuto] = useState(false);
  const pulso = useRef(new Animated.Value(0)).current;
  useEffect(() => { AsyncStorage.getItem('voz:auto').then((v) => setVozAuto(v === '1')).catch(() => {}); return () => { callar(); }; }, []);
  useEffect(() => {
    if (!grabando) { pulso.stopAnimation(); pulso.setValue(0); return; }
    Animated.loop(Animated.sequence([Animated.timing(pulso, { toValue: 1, duration: 600, useNativeDriver: true }), Animated.timing(pulso, { toValue: 0, duration: 600, useNativeDriver: true })])).start();
  }, [grabando]);
  const cambiarVoz = () => { const n = !vozAuto; setVozAuto(n); AsyncStorage.setItem('voz:auto', n ? '1' : '0').catch(() => {}); if (!n) callar(); Haptics.selectionAsync().catch(() => {}); };
  const empezarGrabar = async () => {
    try {
      const p = await requestRecordingPermissionsAsync();
      if (!p.granted) { Alert.alert('Micrófono', 'Necesito permiso del micrófono para escucharte.'); return; }
      callar();
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await grabadora.prepareToRecordAsync();
      grabadora.record();
      setGrabando(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } catch (e) { Alert.alert('Ups', 'No pude usar el micrófono.'); }
  };
  const pararGrabar = async (mandar = true) => {
    try { await grabadora.stop(); } catch (e) {}
    setGrabando(false);
    setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    if (!mandar || !grabadora.uri) return;
    setOyendo(true);
    try {
      const t = await transcribir(grabadora.uri);
      if (t) enviar(t, true);
    } catch (e) {
      if (e.message === SIN_CLAVE) setSinClave(true); else setErr(e.message || 'No te pude entender.');
    } finally { setOyendo(false); }
  };
  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', (e) => { const k = e.endCoordinates; setTeclado(Math.max(k.height, k.screenY ? Dimensions.get('screen').height - k.screenY : 0)); setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 150); });
    const b = Keyboard.addListener('keyboardDidHide', () => setTeclado(0));
    return () => { a.remove(); b.remove(); };
  }, []);

  useEffect(() => {
    if (!enPantalla) setPantalla('IA › Chat con tu estilista');
    leer(KEY_CHAT, []).then(setMsgs);
    leerArmario().then(setArmario);
    leerClave().then((c) => setSinClave(!c));
  }, []);
  useEffect(() => { setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 120); }, [msgs.length, pensando]);

  const guardarMsgs = (l) => AsyncStorage.setItem(KEY_CHAT, JSON.stringify(l.slice(-60).map(({ foto64, ...x }) => x))).catch(() => {});

  const enviar = async (texto, porVoz = false) => {
    const t = (texto ?? txt).trim();
    if ((!t && !foto) || pensando) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setErr('');
    let foto64 = null;
    const fotoUsar = foto || (fotoPantalla && conFotoPantalla ? fotoPantalla : null);
    if (fotoUsar) { try { foto64 = (await achicar(fotoUsar, 640, true)).base64; } catch (e) {} }
    if (!foto && fotoUsar) setConFotoPantalla(false);
    const mio = { id: Date.now(), rol: 'yo', texto: t, foto: fotoUsar || undefined, tieneFoto: !!fotoUsar, foto64 };
    const lista = [...msgs, mio];
    setMsgs(lista); setTxt(''); setFoto(null); setPensando(true);
    guardarMsgs(lista);
    try {
      const ctx = await contexto();
      const pa = getPantalla();
      if (pa.pantalla) ctx.pantalla = `${pa.pantalla}${pa.detalle ? ': ' + pa.detalle : ''}`;
      const resp = await preguntarEstilista(lista, ctx);
      const n = [...lista.map(({ foto64: _, ...x }) => x), { id: Date.now() + 1, rol: 'ia', texto: resp }];
      setMsgs(n); guardarMsgs(n);
      if (porVoz || vozAuto) hablar(resp);
      anotar({ preguntas: 1 });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      if (e.message === SIN_CLAVE) setSinClave(true);
      else setErr(e.message || 'Algo salió mal.');
    } finally {
      setPensando(false);
    }
  };

  const adjuntar = () => Alert.alert('Mandar una foto', `${nombreEstilista()} puede mirar tu ropa o tu outfit.`, [
    { text: 'Cancelar', style: 'cancel' },
    { text: '🖼️ Galería', onPress: async () => { const u = await tomarFoto('galeria'); if (u) setFoto(u); } },
    { text: '📷 Cámara', onPress: async () => { const u = await tomarFoto('camara'); if (u) setFoto(u); } },
  ]);

  const nueva = () => Alert.alert('Nueva conversación', '¿Borrar esta conversación y empezar de nuevo?', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Borrar', style: 'destructive', onPress: () => { setMsgs([]); AsyncStorage.removeItem(KEY_CHAT).catch(() => {}); } },
  ]);

  return (
    <View style={{ flex: 1, paddingBottom: teclado }}>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 20, paddingBottom: 12 }} keyboardShouldPersistTaps="handled">
        {cabecera}
        {enPantalla ? (
          <View style={[card, { padding: 12, marginBottom: 4, backgroundColor: C.tip, borderColor: C.tipLine }]}>
            <Text style={T.label}>👀 {nombreEstilista()} está viendo</Text>
            <Text style={{ color: C.ink, fontWeight: '700' }}>{pant.pantalla || 'La app'}</Text>
            {pant.detalle ? <Text numberOfLines={3} style={T.small}>{pant.detalle}</Text> : null}
            {fotoPantalla ? (
              <Press onPress={() => setConFotoPantalla(!conFotoPantalla)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <Image source={{ uri: fotoPantalla }} style={{ width: 40, height: 70, borderRadius: 6 }} resizeMode="cover" />
                <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: conFotoPantalla ? C.good : C.muted, backgroundColor: conFotoPantalla ? C.good : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                  {conFotoPantalla ? <Text selectable={false} style={{ color: C.white, fontSize: 12, fontWeight: '700' }}>✓</Text> : null}
                </View>
                <Text selectable={false} style={{ color: C.ink, flex: 1 }}>{captura ? '📸 Que tu estilista vea una captura de tu pantalla (se manda con tu próximo mensaje)' : 'Mandarle también la foto de la pantalla'}</Text>
              </Press>
            ) : null}
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14, marginBottom: 12 }}>
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 26 }}>👩‍🎨</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={T.h3}>{nombreEstilista()}, tu estilista</Text>
            <Text style={T.small}>Conoce tu paleta, tu armario y tus tallas.</Text>
          </View>
          <Press onPress={cambiarVoz} style={{ backgroundColor: vozAuto ? C.accent : C.chip, borderRadius: 12, padding: 8, marginRight: 6 }}><Text selectable={false}>{vozAuto ? '🔊' : '🔇'}</Text></Press>
          {msgs.length ? <Press onPress={nueva} style={{ backgroundColor: C.chip, borderRadius: 12, padding: 8 }}><Text selectable={false} style={{ fontSize: 13, fontWeight: '700', color: C.ink }}>Nuevo</Text></Press> : null}
          {onCerrar ? <Press onPress={onCerrar} style={{ backgroundColor: C.ink, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12, marginLeft: 8 }}><Text selectable={false} style={{ color: C.bg, fontWeight: '700' }}>Cerrar</Text></Press> : null}
        </View>

        {sinClave ? <ClaveIA onListo={() => setSinClave(false)} /> : null}

        {!msgs.length ? (
          <FadeIn style={[card, { padding: 14, borderBottomLeftRadius: 4 }]}>
            <Text style={{ color: C.ink, fontSize: 15, lineHeight: 22 }}>
              ¡Hola{getYo().nombre ? ', ' + getYo().nombre : ''}! Soy <Text style={{ fontWeight: '700' }}>{nombreEstilista()}</Text>, tu estilista 👋. Pregúntame lo que quieras sobre ropa: qué ponerte para un evento, si algo combina, qué comprar o cómo te debe quedar una prenda. También puedes mandarme una foto 📷.
            </Text>
            {mem && mem.temas.length ? (
              <View style={{ marginTop: 12 }}>
                <Text style={[T.label, { marginBottom: 6 }]}>Ya sé de ti</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {mem.temas.map((t, i) => <FadeIn key={t} delay={150 + i * 90}><View style={{ backgroundColor: C.accent + '22', borderRadius: 999, paddingVertical: 5, paddingHorizontal: 11 }}><Text selectable={false} style={{ fontSize: 13, color: C.ink, fontWeight: '600' }}>{t}</Text></View></FadeIn>)}
                </View>
                <Text style={[T.small, { marginTop: 6 }]}>Lo uso para responderte pensando en ti.</Text>
              </View>
            ) : null}
            <Text style={[T.label, { marginTop: 12, marginBottom: 6 }]}>Prueba con:</Text>
            {(mem ? mem.sugerencias : []).map((s, i) => (
              <FadeIn key={'m' + s} delay={i * 50}>
                <Press onPress={() => enviar(s)} style={{ backgroundColor: C.bg, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 6, borderWidth: 1.5, borderColor: C.accent }}>
                  <Text selectable={false} style={{ color: C.ink, fontSize: 14, fontWeight: '600' }}>{s}</Text>
                </Press>
              </FadeIn>
            ))}
            {SUGERENCIAS.map((s, i) => (
              <FadeIn key={s} delay={i * 50}>
                <Press onPress={() => enviar(s.replace(/^\S+\s/, ''))} style={{ backgroundColor: C.bg, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 6, borderWidth: 1, borderColor: C.line }}>
                  <Text selectable={false} style={{ color: C.ink, fontSize: 14 }}>{s}</Text>
                </Press>
              </FadeIn>
            ))}
          </FadeIn>
        ) : msgs.map((m, i) => <Burbuja key={m.id} m={m} armario={armario} delay={i >= msgs.length - 2 ? 0 : 0} />)}
        {enPantalla && !pensando ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
            {['👀 Explícame lo que estoy viendo', '🤔 ¿Por qué me recomiendas esto?', '✨ ¿Cómo lo mejoro?', '👟 ¿Qué tenis me quedan con esto?'].map((s2) => (
              <Press key={s2} onPress={() => enviar(s2.replace(/^\S+\s/, ''))} style={{ backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 12, marginRight: 6, marginBottom: 6 }}>
                <Text selectable={false} style={{ fontSize: 13, color: C.ink }}>{s2}</Text>
              </Press>
            ))}
          </View>
        ) : null}
        {pensando ? <Escribiendo /> : null}
        {err ? <Text style={{ color: C.bad, fontWeight: '600', marginBottom: 8 }}>{err}</Text> : null}
        {msgs.length && !pensando ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
            {[...(mem ? mem.sugerencias : []), ...SUGERENCIAS.slice(0, 6)].map((s) => (
              <Press key={s} onPress={() => enviar(/^[A-Za-zÁÉÍÓÚÑ¿¡]/.test(s) ? s : s.replace(/^\S+\s/, ''))} style={{ backgroundColor: C.chip, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 12, marginRight: 8 }}>
                <Text selectable={false} style={{ fontSize: 13, color: C.ink }}>{s}</Text>
              </Press>
            ))}
          </ScrollView>
        ) : null}
      </ScrollView>

      <View style={{ borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.card, padding: 10 }}>
        {foto ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Image source={{ uri: foto }} style={{ width: 48, height: 56, borderRadius: 8 }} />
            <Text style={[T.small, { flex: 1 }]}>Foto lista para enviar</Text>
            <Press onPress={() => setFoto(null)} style={{ padding: 8 }}><Text selectable={false} style={{ fontSize: 18 }}>×</Text></Press>
          </View>
        ) : null}
        {grabando || oyendo ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Animated.View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: C.bad, opacity: pulso.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }), transform: [{ scale: pulso.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.3] }) }] }} />
            <Text style={{ flex: 1, color: C.ink, fontWeight: '600' }}>{oyendo ? 'Entendiendo lo que dijiste…' : 'Te escucho… toca ✓ para enviar'}</Text>
            {grabando ? <Press onPress={() => pararGrabar(false)} style={{ padding: 6 }}><Text selectable={false} style={{ fontSize: 16, color: C.muted }}>Cancelar</Text></Press> : null}
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
          <Press onPress={adjuntar} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}>
            <Icono nombre="camara" color={C.ink} size={22} />
          </Press>
          <TextInput
            value={txt}
            onChangeText={setTxt}
            placeholder={`Escríbele a ${nombreEstilista()}…`}
            placeholderTextColor="#A8998A"
            multiline
            style={{ flex: 1, maxHeight: 120, minHeight: 44, backgroundColor: C.bg, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, color: C.ink, borderWidth: 1, borderColor: C.line }}
          />
          {txt.trim() || foto ? (
            <Press onPress={() => enviar()} disabled={pensando} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Text selectable={false} style={{ color: C.white, fontSize: 20, fontWeight: '700' }}>↑</Text>
            </Press>
          ) : (
            <Press onPress={() => (grabando ? pararGrabar(true) : empezarGrabar())} disabled={pensando || oyendo} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: grabando ? C.bad : C.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Text selectable={false} style={{ color: C.white, fontSize: grabando ? 20 : 19, fontWeight: '700' }}>{grabando ? '✓' : '🎙️'}</Text>
            </Press>
          )}
        </View>
      </View>
    </View>
  );
}
