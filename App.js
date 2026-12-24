import './src/perfiles';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View, StyleSheet, BackHandler, Keyboard } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C, aplicarTema, oscuro } from './src/theme';
import { DialogoHost } from './src/Dialogo';
import { Ajustes, Logros, AvisoLogro, leerAjustes, alAbrirAviso, programarAviso } from './src/Extras';
import Estilista from './src/screens/Estilista';
import { setPantalla, setCaptura } from './src/contexto';
import { captureRef } from 'react-native-view-shot';
import { Visor } from './src/Visor';
import { setPerfilMuneco, resetPerfilMuneco } from './src/dibujos';
import { leerYo } from './src/yo';
import { copiaAutomatica } from './src/respaldo';
import { perfilInicial } from './src/perfil';
import { cargarIdioma, t as tr, useIdioma } from './src/idioma';
import Bienvenida from './src/Bienvenida';
import { Candado } from './src/Candado';
import { Novedades } from './src/Nuevas';
import { setEscalaLetra } from './src/ui';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Guia, SinInternet, Proteccion, instalarRegistroErrores } from './src/Ayudas';
instalarRegistroErrores();
import { Icono } from './src/Iconos';
import { FondoLiquido, GotaLuz, Entrada, cambiarLuz, DegradadoNaranja } from './src/Liquido';
import { guardarAjustes } from './src/Extras';
import { LayoutAnimation, UIManager, Platform } from 'react-native';
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) UIManager.setLayoutAnimationEnabledExperimental(true);
import { cargarPerfiles, cambiarPerfil, perfilActivo } from './src/perfiles';
const aviso = { h: null };
import Aprende from './src/screens/Aprende';
import Paleta from './src/screens/Paleta';
import Outfits from './src/screens/Outfits';
import Analizar from './src/screens/Analizar';
import Armario from './src/screens/Armario';
import Test from './src/screens/Test';
import { BuscadorGlobal, pedir } from './src/BuscadorGlobal';

const TABS = [
  { key: 'aprende', label: 'Aprende', icon: '📚', Screen: Aprende },
  { key: 'paleta', label: 'Paleta', icon: '🎨', Screen: Paleta },
  { key: 'outfits', label: 'Outfits', icon: '👔', Screen: Outfits },
  { key: 'ia', label: 'IA', icon: '✨', Screen: Analizar },
  { key: 'armario', label: 'Armario', icon: '🧺', Screen: Armario },
  { key: 'test', label: 'Test', icon: '🧪', Screen: Test },
];

function Main({ onTema, onLuz, ajustesAbiertos, onPerfil, onCambiarPerfil }) {
  const insets = useSafeAreaInsets();
  useIdioma();
  const [tab, setTab] = useState(0);
  const [teclado, setTeclado] = useState(false);
  const [ajustes, setAjustes] = useState(!!ajustesAbiertos);
  const [logros, setLogros] = useState(false);
  const [buscar, setBuscar] = useState(false);
  const [leo, setLeo] = useState(false);
  const leoY = useRef(new Animated.Value(900)).current;
  const raiz = useRef(null);
  const abrirLeo = async () => {
    setCaptura(null);
    try { setCaptura(await captureRef(raiz, { format: 'jpg', quality: 0.7, result: 'tmpfile' })); } catch (e) {}
    setLeo(true); leoY.setValue(900); Animated.spring(leoY, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 4 }).start(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };
  const cerrarLeo = () => { Animated.timing(leoY, { toValue: 900, duration: 220, useNativeDriver: true }).start(() => setLeo(false)); };
  const pulso = useRef(new Animated.Value(1)).current;
  useEffect(() => { Animated.loop(Animated.sequence([Animated.timing(pulso, { toValue: 1.08, duration: 900, useNativeDriver: true }), Animated.timing(pulso, { toValue: 1, duration: 900, useNativeDriver: true })])).start(); }, []);
  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', () => setTeclado(true));
    const b = Keyboard.addListener('keyboardDidHide', () => setTeclado(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  useEffect(() => alAbrirAviso((k) => { const i = TABS.findIndex((t) => t.key === k); if (i >= 0) go(i); }), []);
  const [w, setW] = useState(0);
  const slide = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;

  const go = (i) => {
    if (i === tab) return;
    setPantalla('Pestaña ' + TABS[i].label);
    Haptics.selectionAsync().catch(() => {});
    LayoutAnimation.configureNext({ duration: 380, update: { type: 'spring', springDamping: 0.62 } });
    fade.setValue(0);
    setTab(i);
    Animated.timing(fade, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (leo) { cerrarLeo(); return true; }
      if (tab !== 0) { go(0); return true; }
      return false;
    });
    return () => sub.remove();
  }, [tab, leo]);

  const Screen = TABS[tab].Screen;
  const tw = w / TABS.length;

  return (
    <View ref={raiz} collapsable={false} style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <FondoLiquido />
      <StatusBar style={oscuro ? 'light' : 'dark'} />
      <Animated.View style={{ flex: 1, opacity: fade, transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
        <Proteccion key={TABS[tab].key} donde={TABS[tab].key} onVolver={() => (tab !== 0 ? go(0) : null)}>
          <Screen goTo={(k) => go(TABS.findIndex((t) => t.key === k))} abrirAjustes={() => setAjustes(true)} abrirLogros={() => setLogros(true)} abrirBuscar={() => setBuscar(true)} onLuz={onLuz} />
        </Proteccion>
      </Animated.View>
      {!teclado ? <Guia key={TABS[tab].key} id={TABS[tab].key} /> : null}
      <View pointerEvents="box-none" style={{ position: 'absolute', top: insets.top, left: 0, right: 0 }}><SinInternet /></View>
      {teclado ? null : (
        <View style={{ paddingHorizontal: 14, paddingBottom: Math.max(insets.bottom, 8), paddingTop: 6 }}>
          <View style={[styles.bar, { backgroundColor: C.card, borderColor: C.line, shadowColor: C.sombra }]}>
            {TABS.map((t, i) => {
              const on = i === tab;
              return (
                <Pressable key={t.key} style={[styles.tab, { flex: on ? 2.4 : 1 }]} onPress={() => go(i)}>
                  <View style={[styles.pill, on ? { backgroundColor: C.tip, borderColor: oscuro ? C.tipLine : '#FFFFFF' } : { borderColor: 'transparent' }]}>
                    <Icono nombre={t.key} color={on ? C.accent : C.muted} size={20} />
                    {on ? <Text numberOfLines={1} style={[styles.tabText, { color: oscuro ? C.ink : C.ink }]}>{tr(t.label)}</Text> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
      {!leo && !teclado ? (
        <View style={{ position: 'absolute', left: 6, bottom: Math.max(insets.bottom, 8) + 130, zIndex: 40, elevation: 10 }}>
          <Pressable onPress={() => { Haptics.selectionAsync().catch(() => {}); setBuscar(true); }} hitSlop={8} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line, shadowColor: C.sombra, shadowOpacity: 0.2, shadowRadius: 8, elevation: 3 }}>
            <Icono nombre="buscar" color={C.ink} size={19} />
          </Pressable>
        </View>
      ) : null}
      {!leo && !teclado ? (
        <Animated.View style={{ position: 'absolute', left: 6, bottom: Math.max(insets.bottom, 8) + 82, transform: [{ scale: pulso }], zIndex: 40, elevation: 10 }}>
          <Pressable onPress={abrirLeo} hitSlop={8} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.panel, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: C.accent, opacity: 0.95 }}>
            <Text style={{ fontSize: 19 }}>👩‍🎨</Text>
          </Pressable>
        </Animated.View>
      ) : null}
      {leo ? (
        <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: insets.top, bottom: 0, backgroundColor: C.bg, zIndex: 60, elevation: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20, transform: [{ translateY: leoY }] }}>
          <Estilista enPantalla onCerrar={cerrarLeo} />
        </Animated.View>
      ) : null}
      <AvisoLogro top={insets.top} />
      <Visor top={insets.top} />
      <DialogoHost />
      <Ajustes visible={ajustes} onClose={() => setAjustes(false)} onTema={onTema} onPerfil={onPerfil} onCambiarPerfil={onCambiarPerfil} />
      <Logros visible={logros} onClose={() => setLogros(false)} />
      <BuscadorGlobal visible={buscar} onClose={() => setBuscar(false)} onAccion={(a) => {
        setBuscar(false);
        if (a.tipo === 'ajustes') { setTimeout(() => setAjustes(true), 250); return; }
        if (a.tipo === 'logros') { setTimeout(() => setLogros(true), 250); return; }
        const i = TABS.findIndex((t) => t.key === a.tab);
        if (i < 0) return;
        if (i !== tab) go(i);
        if (a.tipo !== 'tab') setTimeout(() => pedir(a), i !== tab ? 450 : 200);
      }} />
    </View>
  );
}

export default function App() {
  const [listo, setListo] = useState(false);
  const [necesita, setNecesita] = useState(false);
  const [v, setV] = useState(0);
  const iniciar = () => { resetPerfilMuneco(); return cargarPerfiles().catch(() => {}).then(() => { cargarIdioma().catch(() => {}); AsyncStorage.getItem('ajustes:letra').then((x) => setEscalaLetra(x ? JSON.parse(x) : 1)).catch(() => {}); return perfilInicial(); }).then((p) => setNecesita(!p?.listo)).catch(() => {})
    .finally(() => arrancar()); };
  useEffect(() => { iniciar(); }, []);
  // al cambiar de perfil: se vuelve a cargar todo
  const anterior = useRef('principal');
  const alCambiarPerfil = (desde) => { if (desde) anterior.current = desde; setListo(false); iniciar(); setV((x) => x + 1000); };
  const arrancar = () => { leerYo(); setTimeout(() => { copiaAutomatica().catch(() => {}); programarAviso(aviso.h).catch(() => {}); }, 5000); leerAjustes().then((a) => { aviso.h = a.aviso ?? null; aplicarTema(a.oscuro); if (a.perfil) setPerfilMuneco(a.perfil); setListo(true); }); };
  const onTema = (o) => cambiarLuz(() => { aplicarTema(o); setV((x) => x + 1); });
  // desde el interruptor sol/luna (la gota ya la lanza el interruptor)
  const onLuz = async (o) => { try { const a = await leerAjustes(); await guardarAjustes({ ...a, oscuro: o }); } catch (e) {} aplicarTema(o); setV((x) => (Math.floor(x / 1000) + 1000) * 1000); };
  if (!listo) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  if (necesita) return (
    <SafeAreaProvider>
      <StatusBar style={oscuro ? 'light' : 'dark'} />
      <Bienvenida onListo={() => { setNecesita(false); setV((x) => x + 1000); }} onVolver={perfilActivo() !== anterior.current ? async () => { await cambiarPerfil(anterior.current); alCambiarPerfil(); } : null} />
      <DialogoHost />
    </SafeAreaProvider>
  );
  return (
    <SafeAreaProvider>
      <Candado><Novedades /><Main key={v} onTema={onTema} onLuz={onLuz} ajustesAbiertos={v % 1000000 > 0 && v % 1000000 < 1000} onPerfil={() => setV((x) => x + 1)} onCambiarPerfil={alCambiarPerfil} /></Candado>
      <GotaLuz />
      <Entrada />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderRadius: 32, borderWidth: 1, padding: 6, shadowOpacity: 0.22, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 46, borderRadius: 23, paddingHorizontal: 10, borderWidth: 1, alignSelf: 'stretch' },
  tab: { alignItems: 'stretch', justifyContent: 'center' },
  tabText: { fontSize: 12.5, fontWeight: '600' },
});
