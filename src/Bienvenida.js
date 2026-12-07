// 👋 Bienvenida: la primera vez, cada persona se hace su análisis de colorimetría
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, ScrollView, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card, serif } from './theme';
import { FadeIn, Button, Chip, Press, Text, Muneco } from './ui';
import ClaveIA from './ClaveIA';
import { leerClave, analizarColorimetria, SIN_CLAVE } from './ia';
import { tomarFoto, achicar } from './fotos';
import { ESTACIONES, LISTA_ESTACIONES } from './estaciones';
import { guardarPerfil, leerPerfil } from './perfil';
import { leerYo, guardarYo } from './yo';
import { setPerfilMuneco } from './dibujos';
import { COL } from './data';
import { getIdioma, setIdioma } from './idioma';

const ORIG_COLORES = ['#1F4D2B', '#6D1A2A', '#B5835A', '#6B6B2E', '#B5502E', '#4A2C1F', '#EFE6D2', '#1B2A4A'];
const coloresDe = (id) => { const e = ESTACIONES[id]; if (!e) return []; return e.original ? ORIG_COLORES : [...e.mejores.slice(0, 6), ...e.neutros.slice(0, 2)].map(([, h]) => h); };

function Paleta({ id, size = 26 }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
      {coloresDe(id).map((h, i) => <View key={i} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: h, borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' }} />)}
    </View>
  );
}

// Lista para elegir la estación a mano
export function ElegirEstacion({ actual, onElegir }) {
  return (
    <View>
      {['Primavera', 'Verano', 'Otoño', 'Invierno'].map((fam) => (
        <View key={fam} style={{ marginTop: 10 }}>
          <Text style={T.label}>{fam === 'Primavera' ? '🌸' : fam === 'Verano' ? '🌊' : fam === 'Otoño' ? '🍂' : '❄️'} {fam}</Text>
          {LISTA_ESTACIONES.filter((e) => e.familia === fam).map((e) => (
            <Press key={e.id} onPress={() => onElegir(e.id)} style={[card, { padding: 12, marginTop: 6, borderWidth: actual === e.id ? 2 : 1, borderColor: actual === e.id ? C.accent : C.line }]}>
              <Text selectable={false} style={{ fontWeight: '700', color: C.ink, fontSize: 15 }}>{e.nombre}{actual === e.id ? '  ✓' : ''}</Text>
              <Text selectable={false} style={[T.small, { marginVertical: 4 }]} numberOfLines={2}>{e.intro}</Text>
              <Paleta id={e.id} size={20} />
            </Press>
          ))}
        </View>
      ))}
    </View>
  );
}

// Análisis con selfie (se usa en la bienvenida y en Ajustes)
export function AnalisisSelfie({ genero, onResultado }) {
  const [uri, setUri] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [err, setErr] = useState('');
  const [sinClave, setSinClave] = useState(false);
  const giro = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!cargando) return;
    const a = Animated.loop(Animated.timing(giro, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: true }));
    a.start(); return () => a.stop();
  }, [cargando]);
  const foto = async (desde) => {
    const u = await tomarFoto(desde);
    if (!u) return;
    setUri(u); setErr(''); setCargando(true);
    try {
      const b = (await achicar(u, 720, true)).base64;
      const d = await analizarColorimetria(b, genero);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onResultado(d);
    } catch (e) {
      if (e.message === SIN_CLAVE) setSinClave(true); else setErr(e.message || 'Algo salió mal.');
    } finally { setCargando(false); }
  };
  return (
    <View>
      {sinClave ? <ClaveIA onListo={() => setSinClave(false)} /> : null}
      <View style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}>
        <Text style={{ color: C.ink, fontWeight: '700' }}>📸 Para que salga perfecto:</Text>
        <Text style={{ color: C.ink, fontSize: 14, lineHeight: 21, marginTop: 4 }}>1. Junto a una ventana, con luz de día (no luz amarilla).{'\n'}2. Sin filtros{genero === 'mujer' ? ' y sin maquillaje (o muy poco)' : ''}.{'\n'}3. De frente, con el pelo hacia atrás.{'\n'}4. Si puedes, con una camiseta blanca o gris.</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
        <Button title="🤳 Tomarme una selfie" onPress={() => foto('selfie')} disabled={cargando} style={{ flex: 1 }} />
        <Button title="🖼️ Galería" kind="light" onPress={() => foto('galeria')} disabled={cargando} />
      </View>
      {uri ? (
        <View style={{ alignItems: 'center', marginTop: 14 }}>
          <View>
            <Image source={{ uri }} style={{ width: 150, height: 150, borderRadius: 75 }} />
            {cargando ? <Animated.View style={{ position: 'absolute', top: -6, left: -6, width: 162, height: 162, borderRadius: 81, borderWidth: 4, borderColor: C.accent, borderTopColor: 'transparent', transform: [{ rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }} /> : null}
          </View>
          {cargando ? <Text style={[T.body, { marginTop: 10, textAlign: 'center' }]}>Analizando tu piel, ojos, cabello y contraste… 🔍</Text> : null}
        </View>
      ) : null}
      {err ? <Text style={{ color: C.bad, fontWeight: '600', marginTop: 10 }}>{err}</Text> : null}
    </View>
  );
}

export function ResultadoColor({ d, onAceptar, onOtra }) {
  const e = ESTACIONES[d.estacion];
  const e2 = ESTACIONES[d.segunda];
  return (
    <FadeIn>
      <View style={[card, { padding: 18, marginTop: 14, backgroundColor: C.panel, borderColor: C.panel }]}>
        <Text style={{ color: C.panelMuted, fontSize: 12, fontWeight: '700' }}>TU ESTACIÓN</Text>
        <Text style={{ color: C.panelText, fontFamily: serif, fontSize: 30, fontWeight: '700' }}>{e.nombre}</Text>
        {d.confianza ? <Text style={{ color: C.panelMuted, fontSize: 13 }}>Seguridad del análisis: {d.confianza}%</Text> : null}
        <View style={{ marginTop: 10 }}><Paleta id={d.estacion} size={30} /></View>
      </View>
      <View style={[card, { padding: 14, marginTop: 10 }]}>
        {[['🎨 Piel', d.piel], ['👁️ Ojos', d.ojos], ['💇 Cabello', d.cabello], ['🌗 Contraste', d.contraste], ['✨ Intensidad', d.intensidad]].filter(([, v]) => v).map(([t, v]) => (
          <View key={t} style={{ flexDirection: 'row', marginTop: 4 }}><Text style={{ width: 100, fontWeight: '700', color: C.ink }}>{t}</Text><Text style={{ flex: 1, color: C.ink }}>{v}</Text></View>
        ))}
        {d.porque ? <Text style={[T.body, { marginTop: 10 }]}>{d.porque}</Text> : null}
        {d.consejo ? <Text style={{ color: C.good, fontWeight: '600', marginTop: 8 }}>💡 {d.consejo}</Text> : null}
        {d.luz ? <Text style={[T.small, { marginTop: 6 }]}>💡 Luz: {d.luz}</Text> : null}
      </View>
      <Button title="✅ Esta es mi estación" onPress={() => onAceptar(d.estacion)} style={{ marginTop: 12 }} />
      {e2 ? <Button title={`🤔 Probar con ${e2.nombre}`} kind="light" onPress={() => onAceptar(d.segunda)} style={{ marginTop: 8 }} /> : null}
      <Button title="📷 Tomar otra foto" kind="light" onPress={onOtra} style={{ marginTop: 8 }} />
    </FadeIn>
  );
}

export default function Bienvenida({ onListo, onVolver }) {
  const [paso, setPaso] = useState(0);
  const [nombre, setNombre] = useState('');
  const [genero, setGenero] = useState('');
  const [tieneClave, setTieneClave] = useState(false);
  const [res, setRes] = useState(null);
  const [manual, setManual] = useState(false);
  const [estacion, setEstacion] = useState(null);
  const [idi, setIdi] = useState(getIdioma());
  const logo = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    leerClave().then((c) => setTieneClave(!!c));
    Animated.spring(logo, { toValue: 1, useNativeDriver: true, speed: 6, bounciness: 12 }).start();
  }, []);
  const ir = (p) => { Haptics.selectionAsync().catch(() => {}); setPaso(p); };
  const terminar = async (est) => {
    setEstacion(est);
    await guardarPerfil({ genero, estacion: est, listo: true, analisis: res || null, fecha: Date.now() });
    const y = await leerYo();
    await guardarYo({ ...y, nombre: nombre.trim() || y.nombre || '' });
    ir(4);
  };
  const ejemplo = genero === 'mujer'
    ? { arriba: { tipo: 'blusa', hex: '#EFE6D2' }, abajo: { tipo: 'falda-midi', hex: '#1B2A4A' }, zapatos: { tipo: 'bailarinas', hex: '#4A2C1F' } }
    : { arriba: { tipo: 'polo', hex: COL.bosque.hex }, abajo: { tipo: 'chino', hex: COL.crema.hex }, zapatos: { tipo: 'mocasines', hex: COL.choco.hex } };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 22, paddingTop: 60, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: 18 }}>
        {[0, 1, 2, 3, 4].map((i) => <View key={i} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i <= paso ? C.accent : C.chip }} />)}
      </View>

      {paso === 0 ? (
        <FadeIn key="p0" style={{ alignItems: 'center' }}>
          <Animated.Text style={{ fontSize: 80, transform: [{ scale: logo }] }}>👗👔</Animated.Text>
          <Text style={{ fontFamily: serif, fontSize: 38, fontWeight: '700', color: C.ink, marginTop: 10 }}>Best Outfits</Text>
          <Text style={[T.body, { textAlign: 'center', marginTop: 10 }]}>Tu estilista personal con inteligencia artificial. Descubre los colores que te favorecen, organiza tu ropa y vístete increíble todos los días.</Text>
          <View style={{ alignSelf: 'stretch', marginTop: 20 }}>
            {['🎨 Tu paleta de colores con una selfie', '👕 Tu armario con fotos', '✨ Outfits del día según el clima y tu agenda', '👩‍🎨 Una estilista que te conoce'].map((t, i) => (
              <FadeIn key={t} delay={300 + i * 120}><Text style={{ color: C.ink, fontSize: 16, marginTop: 8 }}>{t}</Text></FadeIn>
            ))}
          </View>
          <View style={{ flexDirection: 'row', marginTop: 22 }}>
            <Chip label="🇪🇸 Español" active={idi === 'es'} onPress={async () => { await setIdioma('es'); setIdi('es'); }} />
            <Chip label="🇺🇸 English" active={idi === 'en'} onPress={async () => { await setIdioma('en'); setIdi('en'); }} />
          </View>
          <Button title="Empezar →" onPress={() => ir(1)} style={{ alignSelf: 'stretch', marginTop: 12 }} />
          {onVolver ? <Button title="← Volver al perfil anterior" kind="light" onPress={onVolver} style={{ alignSelf: 'stretch', marginTop: 8 }} /> : null}
        </FadeIn>
      ) : null}

      {paso === 1 ? (
        <FadeIn key="p1">
          <Text style={T.h1}>¿Cómo te llamas?</Text>
          <TextInput value={nombre} onChangeText={setNombre} placeholder="Tu nombre" placeholderTextColor={C.muted}
            style={{ backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14, color: C.ink, fontSize: 18, marginTop: 12 }} />
          <Text style={[T.h2, { marginTop: 22 }]}>¿Te visto como…?</Text>
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
            {[['hombre', '🙋‍♂️', 'Hombre'], ['mujer', '🙋‍♀️', 'Mujer']].map(([k, i, t]) => (
              <Press key={k} onPress={() => { setGenero(k); setPerfilMuneco({ genero: k, pelo: k === 'mujer' ? 'largo' : 'rizado', barba: k === 'mujer' ? 'ninguna' : 'candado' }); Haptics.selectionAsync().catch(() => {}); }}
                style={[card, { flex: 1, padding: 16, alignItems: 'center', borderWidth: 2, borderColor: genero === k ? C.accent : C.line }]}>
                <Text style={{ fontSize: 40 }}>{i}</Text>
                <Text selectable={false} style={{ fontWeight: '700', color: C.ink, fontSize: 16, marginTop: 4 }}>{t}</Text>
              </Press>
            ))}
          </View>
          {genero ? <FadeIn key={genero} style={{ alignItems: 'center', marginTop: 14 }}><Muneco ropa={ejemplo} height={170} /></FadeIn> : null}
          <Button title="Siguiente →" onPress={() => ir(tieneClave ? 3 : 2)} disabled={!genero} style={{ marginTop: 18 }} />
        </FadeIn>
      ) : null}

      {paso === 2 ? (
        <FadeIn key="p2">
          <Text style={T.h1}>Conecta la IA (gratis)</Text>
          <Text style={[T.body, { marginTop: 6 }]}>La IA es la que mira tus fotos y te da consejos. Es gratis: solo necesitas una clave. Sigue los pasos, toma 2 minutos.</Text>
          <ClaveIA onListo={() => { setTieneClave(true); ir(3); }} />
          <Button title="Lo hago después" kind="light" onPress={() => ir(3)} style={{ marginTop: 10 }} />
        </FadeIn>
      ) : null}

      {paso === 3 ? (
        <FadeIn key="p3">
          <Text style={T.h1}>Tu colorimetría</Text>
          <Text style={[T.body, { marginTop: 6 }]}>Con una selfie, la IA mira tu piel, ojos y cabello y te dice tu estación: los colores que te hacen ver mejor.</Text>
          {res ? <ResultadoColor d={res} onAceptar={terminar} onOtra={() => setRes(null)} /> : manual ? (
            <>
              <ElegirEstacion actual={estacion} onElegir={terminar} />
              <Button title="← Mejor con selfie" kind="light" onPress={() => setManual(false)} style={{ marginTop: 12 }} />
            </>
          ) : (
            <>
              {tieneClave ? <AnalisisSelfie genero={genero} onResultado={setRes} /> : <Text style={[T.small, { marginTop: 10 }]}>Sin la IA no puedo analizar tu selfie. Puedes elegir tu estación a mano o hacer el test de preguntas después (pestaña Test).</Text>}
              <Button title="Ya sé mi estación / elegir a mano" kind="light" onPress={() => setManual(true)} style={{ marginTop: 12 }} />
              {!tieneClave ? <Button title="Conectar la IA" kind="light" onPress={() => ir(2)} style={{ marginTop: 8 }} /> : null}
            </>
          )}
        </FadeIn>
      ) : null}

      {paso === 4 ? (
        <FadeIn key="p4" style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 70 }}>🎉</Text>
          <Text style={[T.h1, { textAlign: 'center' }]}>¡Listo{nombre.trim() ? ', ' + nombre.trim().split(' ')[0] : ''}!</Text>
          <Text style={[T.body, { textAlign: 'center', marginTop: 8 }]}>Tu app ya está adaptada a {estacion ? ESTACIONES[estacion].nombre : 'tu estación'}.</Text>
          {estacion ? <View style={{ marginTop: 14 }}><Paleta id={estacion} size={32} /></View> : null}
          <View style={[card, { padding: 14, marginTop: 20, alignSelf: 'stretch' }]}>
            <Text style={{ color: C.ink, fontWeight: '700' }}>Tus primeros pasos:</Text>
            <Text style={{ color: C.ink, fontSize: 14, lineHeight: 22, marginTop: 4 }}>1. 🎨 Mira tu paleta en la pestaña Paleta.{'\n'}2. 🧺 Toma fotos de tu ropa en Armario (botón +).{'\n'}3. ⚙️ Llena "Sobre ti" y tu horario de trabajo en Ajustes.{'\n'}4. 👩‍🎨 Pregúntale lo que quieras a tu estilista (botón de abajo a la izquierda).</Text>
          </View>
          <Button title="Entrar a mi app →" onPress={onListo} style={{ alignSelf: 'stretch', marginTop: 20 }} />
        </FadeIn>
      ) : null}
    </ScrollView>
  );
}

// Para Ajustes: cambiar estación o género, o repetir el análisis
export function MiColorimetria({ visible, onClose, onCambio }) {
  const [p, setP] = useState(null);
  const [modo, setModo] = useState('');
  const [res, setRes] = useState(null);
  useEffect(() => { if (visible) { leerPerfil().then(setP); setModo(''); setRes(null); } }, [visible]);
  const cambiar = async (cambios) => { const n = await guardarPerfil(cambios); setP(n); setModo(''); setRes(null); onCambio && onCambio(); };
  if (!p) return null;
  const e = ESTACIONES[p.estacion] || ESTACIONES['otono-profundo'];
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>🎨 Mi colorimetría</Text>
        <View style={[card, { padding: 16, marginTop: 12, backgroundColor: C.panel, borderColor: C.panel }]}>
          <Text style={{ color: C.panelMuted, fontSize: 12, fontWeight: '700' }}>TU ESTACIÓN</Text>
          <Text style={{ color: C.panelText, fontFamily: serif, fontSize: 26, fontWeight: '700' }}>{e.nombre}</Text>
          <Text style={{ color: C.panelMuted, fontSize: 13, marginTop: 4 }}>{e.intro}</Text>
          <View style={{ marginTop: 10 }}><Paleta id={p.estacion} /></View>
        </View>
        <Text style={[T.label, { marginTop: 16 }]}>Te visto como</Text>
        <View style={{ flexDirection: 'row', marginTop: 6 }}>
          <Chip label="🙋‍♂️ Hombre" active={p.genero !== 'mujer'} onPress={() => cambiar({ genero: 'hombre' })} />
          <Chip label="🙋‍♀️ Mujer" active={p.genero === 'mujer'} onPress={() => cambiar({ genero: 'mujer' })} />
        </View>
        {modo === '' ? (
          <>
            <Button title="🤳 Repetir el análisis con una selfie" onPress={() => setModo('selfie')} style={{ marginTop: 16 }} />
            <Button title="🎨 Elegir mi estación a mano" kind="light" onPress={() => setModo('manual')} style={{ marginTop: 8 }} />
          </>
        ) : modo === 'selfie' ? (res ? <ResultadoColor d={res} onAceptar={(id) => cambiar({ estacion: id, analisis: res })} onOtra={() => setRes(null)} /> : <AnalisisSelfie genero={p.genero} onResultado={setRes} />)
          : <ElegirEstacion actual={p.estacion} onElegir={(id) => cambiar({ estacion: id })} />}
      </ScrollView>
    </Modal>
  );
}
