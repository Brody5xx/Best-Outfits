// Guía de la primera vez, aviso sin internet y recordatorio de copia
import React, { useEffect, useRef, useState } from 'react';
import { Animated, View, Pressable } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { C, T, card } from './theme';
import { Text, Button } from './ui';

// ---------- Guía: un globito que explica cada pestaña la primera vez ----------
const GUIAS = {
  aprende: ['Aquí aprendes a vestirte paso a paso.', 'Haz las clases en orden: cada una tiene un mini examen.', 'Arriba están tus Logros y los Ajustes (idioma, tu muñeco, avisos).', 'En "Guías" aprendes a vestirte para el frío, el calor y la lluvia, los códigos de vestimenta y los errores comunes.', 'Abajo, en "Tu ropa, prenda por prenda", toca cualquier prenda para ver cómo se usa.'],
  paleta: ['Estos son tus colores: los que te favorecen cerca de la cara.', 'Toca un color para ver con qué combina.', 'La lista de compras te dice qué te falta en tus colores.'],
  outfits: ['Aquí ves outfits armados con tus colores.', 'Toca el muñeco grande para verlo de espalda.'],
  ia: ['Aquí la IA analiza tus fotos: tu colorimetría, cómo te queda la ropa y más.', 'Primero conecta la IA con tu clave (es gratis).'],
  armario: ['Este es tu armario. Toca + para agregar ropa con una foto: la IA reconoce la prenda sola.', 'En "Vísteme" te armo el outfit del día según el clima y la ocasión.', 'Abajo tienes 4 secciones: Hoy, Mi ropa, Planear y Compras.', 'Sacude el teléfono aquí para un outfit sorpresa.'],
  test: ['Aquí haces el test de colorimetría para saber tu estación.', 'Puedes repetirlo cuando quieras, con buena luz natural.'],
};
export function Guia({ id }) {
  const pasos = GUIAS[id];
  const [paso, setPaso] = useState(-1);
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!pasos) return;
    AsyncStorage.getItem('guia:' + id).then((v) => { if (!v) { setPaso(0); setTimeout(() => Animated.spring(a, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 8 }).start(), 1200); } }).catch(() => {});
  }, [id]);
  if (!pasos || paso < 0 || paso >= pasos.length) return null;
  const cerrar = () => { AsyncStorage.setItem('guia:' + id, '1').catch(() => {}); Animated.timing(a, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setPaso(-1)); };
  const sig = () => { if (paso + 1 >= pasos.length) cerrar(); else { a.setValue(0.85); setPaso(paso + 1); Animated.spring(a, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 8 }).start(); } };
  return (
    <Animated.View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, bottom: 86, opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }, { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
      <View style={[card, { padding: 16, backgroundColor: C.ink, borderColor: C.ink, elevation: 8 }]}>
        <Text style={{ color: C.bg, fontSize: 12, fontWeight: '700', letterSpacing: 1.5 }}>{`GUÍA · ${paso + 1} DE ${pasos.length}`}</Text>
        <Text style={{ color: C.bg, fontSize: 16, marginTop: 6, lineHeight: 22 }}>{pasos[paso]}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 16, marginTop: 12, alignItems: 'center' }}>
          <Pressable onPress={cerrar} hitSlop={8}><Text selectable={false} style={{ color: C.bg, opacity: 0.7 }}>Saltar</Text></Pressable>
          <Pressable onPress={sig} style={{ backgroundColor: C.bg, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 18 }}><Text selectable={false} style={{ color: C.ink, fontWeight: '700' }}>{paso + 1 >= pasos.length ? 'Entendido' : 'Siguiente'}</Text></Pressable>
        </View>
      </View>
    </Animated.View>
  );
}
export async function reiniciarGuias() { await Promise.all(Object.keys(GUIAS).map((k) => AsyncStorage.removeItem('guia:' + k))).catch(() => {}); }

// ---------- Sin internet ----------
export function SinInternet() {
  const [sin, setSin] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => NetInfo.addEventListener((s) => setSin(s.isConnected === false || s.isInternetReachable === false)), []);
  useEffect(() => { Animated.spring(a, { toValue: sin ? 1 : 0, useNativeDriver: true, speed: 14, bounciness: 6 }).start(); if (!sin) setAbierto(false); }, [sin]);
  return (
    <Animated.View pointerEvents={sin ? 'auto' : 'none'} style={{ position: 'absolute', top: 0, left: 12, right: 12, opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [-80, 0] }) }] }}>
      <Pressable onPress={() => setAbierto(!abierto)} style={{ backgroundColor: '#5A4A3A', borderRadius: 14, paddingVertical: 8, paddingHorizontal: 14, marginTop: 6 }}>
        <Text selectable={false} style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Sin internet {abierto ? '' : '· toca para ver qué funciona'}</Text>
        {abierto ? <Text selectable={false} style={{ color: '#fff', fontSize: 13, marginTop: 4 }}>Funciona igual: tu armario, los outfits, el muñeco, el calendario y las clases. Necesitan internet: la IA, el clima y la ubicación. Vuelven solos cuando te conectes.</Text> : null}
      </Pressable>
    </Animated.View>
  );
}
export async function hayInternet() { try { const s = await NetInfo.fetch(); return s.isConnected !== false && s.isInternetReachable !== false; } catch (e) { return true; } }

// ---------- Recordatorio de copia en la nube ----------
export function CopiaAviso({ onCopiar }) {
  const [dias, setDias] = useState(null);
  useEffect(() => {
    Promise.all([AsyncStorage.getItem('respaldo:ultima'), AsyncStorage.getItem('respaldo:carpeta'), AsyncStorage.getItem('copia:aviso')]).then(([u, carpeta, pos]) => {
      if (carpeta) return; // ya tiene copia automática
      if (pos && Date.now() - Number(pos) < 7 * 86400000) return;
      const d = u ? Math.floor((Date.now() - new Date(u).getTime()) / 86400000) : 999;
      if (d >= 14) setDias(d);
    }).catch(() => {});
  }, []);
  if (dias == null) return null;
  const luego = () => { AsyncStorage.setItem('copia:aviso', String(Date.now())).catch(() => {}); setDias(null); };
  return (
    <View style={[card, { padding: 14, marginTop: 14 }]}>
      <Text style={T.h3}>Guarda una copia en la nube</Text>
      <Text style={[T.small, { marginTop: 4 }]}>{dias >= 999 ? 'Todavía no has guardado una copia de tu armario.' : `Tu última copia fue hace ${dias} días.`} Guárdala en Google Drive para no perder nada si cambias de teléfono.</Text>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
        <Button title="Guardar en Drive" onPress={async () => { await onCopiar(); setDias(null); }} style={{ flex: 1 }} />
        <Button title="Luego" kind="light" onPress={luego} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

// ---------- Protección contra cierres + registro de errores ----------
import { Platform, Share, ScrollView, TextInput } from 'react-native';
import Constants from 'expo-constants';
const K_ERR = 'errores:lista';
export async function anotarError(e, donde = '') {
  try {
    const l = JSON.parse((await AsyncStorage.getItem(K_ERR)) || '[]');
    const msg = String((e && e.message) || e).slice(0, 300);
    const pila = String((e && e.stack) || '').split('\n').slice(0, 4).join(' | ').slice(0, 500);
    l.unshift({ fecha: new Date().toISOString(), donde, msg, pila });
    await AsyncStorage.setItem(K_ERR, JSON.stringify(l.slice(0, 15)));
  } catch (x) {}
}
// Errores que pasan "por detrás" (promesas): se anotan sin cerrar la app
export function instalarRegistroErrores() {
  try {
    const g = global.ErrorUtils;
    if (g && !global.__bo_err) {
      global.__bo_err = true;
      const antes = g.getGlobalHandler();
      g.setGlobalHandler((e, fatal) => { anotarError(e, fatal ? 'fatal' : 'global'); antes && antes(e, fatal); });
    }
  } catch (e) {}
}
export class Proteccion extends React.Component {
  constructor(p) { super(p); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { anotarError(error, this.props.donde || 'pantalla'); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: C.bg }}>
        <View style={[card, { padding: 20 }]}>
          <Text style={T.h2}>Algo falló en esta pantalla</Text>
          <Text style={[T.body, { marginTop: 8 }]}>No perdiste nada: tu armario y tus datos están guardados. Toca "Volver" para seguir usando la app.</Text>
          <Button title="Volver" onPress={() => { this.setState({ error: null }); this.props.onVolver && this.props.onVolver(); }} style={{ marginTop: 16 }} />
          <Button title="Reportar el problema" kind="light" onPress={() => reportarProblema('')} style={{ marginTop: 8 }} />
        </View>
      </View>
    );
  }
}
export async function reportarProblema(descripcion) {
  let l = [];
  try { l = JSON.parse((await AsyncStorage.getItem(K_ERR)) || '[]'); } catch (e) {}
  const v = Constants?.expoConfig?.version || '';
  const txt = [
    'Reporte de Best Outfits',
    `Versión: ${v} · Android ${Platform.Version}`,
    descripcion ? `Qué pasó: ${descripcion}` : '',
    l.length ? 'Últimos errores:\n' + l.slice(0, 5).map((e) => `- ${e.fecha.slice(0, 16).replace('T', ' ')} [${e.donde}] ${e.msg}\n  ${e.pila}`).join('\n') : 'Sin errores anotados.',
  ].filter(Boolean).join('\n');
  return Share.share({ message: txt });
}
export function ReportarProblema() {
  const [abierto, setAbierto] = useState(false);
  const [desc, setDesc] = useState('');
  const [n, setN] = useState(0);
  useEffect(() => { AsyncStorage.getItem(K_ERR).then((x) => setN(JSON.parse(x || '[]').length)).catch(() => {}); }, [abierto]);
  return (
    <View style={[card, { padding: 16, marginTop: 14 }]}>
      <Text style={T.h3}>Reportar un problema</Text>
      <Text style={[T.small, { marginTop: 2 }]}>Arma un reporte con lo que falló{n ? ` (${n} ${n === 1 ? 'error anotado' : 'errores anotados'})` : ''} para mandarlo por WhatsApp o correo.</Text>
      {abierto ? (
        <>
          <TextInput value={desc} onChangeText={setDesc} placeholder="Cuéntame qué pasó (opcional)" placeholderTextColor={C.muted} multiline style={{ backgroundColor: C.bg, borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 10, color: C.ink, marginTop: 10, minHeight: 70, textAlignVertical: 'top' }} />
          <Button title="Enviar reporte" onPress={() => reportarProblema(desc.trim()).then(() => { setAbierto(false); setDesc(''); }).catch(() => {})} style={{ marginTop: 8 }} />
        </>
      ) : <Button title="Reportar" kind="light" onPress={() => setAbierto(true)} style={{ marginTop: 10 }} />}
    </View>
  );
}
