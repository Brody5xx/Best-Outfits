// Ventanas de aviso bonitas (reemplazan las grises de Android en TODA la app)
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, serif } from './theme';
import { t } from './idioma';
import { sinEmoji } from './ui';

let mostrar = null;
const cola = [];
const alertOriginal = Alert.alert;

export function aviso(titulo, mensaje, botones, opciones) {
  const d = { titulo: titulo || '', mensaje: mensaje || '', botones: botones && botones.length ? botones : [{ text: 'OK' }], cancelable: opciones?.cancelable !== false };
  if (mostrar) mostrar(d); else cola.push(d);
}
// Todas las Alert.alert de la app usan esta ventana
Alert.alert = (t, m, b, o) => { try { aviso(t, m, b, o); } catch (e) { alertOriginal(t, m, b, o); } };

const EMOJI = /^(\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic})*)\s*/u;
function iconoDe(titulo, botones) {
  const m = titulo.match(EMOJI);
  if (m) return [m[1], titulo.slice(m[0].length)];
  const t = titulo.toLowerCase();
  if (/ups|error|no pude/.test(t)) return ['😕', titulo];
  if (/borrar|eliminar/.test(t) || botones.some((b) => b.style === 'destructive')) return ['🗑️', titulo];
  if (/listo|anotado|guardad/.test(t)) return ['✅', titulo];
  if (/\?/.test(t)) return ['🤔', titulo];
  return ['✨', titulo];
}

export function DialogoHost() {
  const [d, setD] = useState(null);
  const fondo = useRef(new Animated.Value(0)).current;
  const caja = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    mostrar = (x) => setD((ahora) => { if (ahora) { cola.push(x); return ahora; } return x; });
    if (cola.length) setD(cola.shift());
    return () => { mostrar = null; };
  }, []);
  useEffect(() => {
    if (!d) return;
    fondo.setValue(0); caja.setValue(0);
    Animated.parallel([
      Animated.timing(fondo, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.spring(caja, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 9 }),
    ]).start();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [d]);

  const cerrar = (b) => {
    Animated.parallel([
      Animated.timing(fondo, { toValue: 0, duration: 160, useNativeDriver: true }),
      Animated.timing(caja, { toValue: 0, duration: 160, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]).start(() => {
      const sig = cola.shift() || null;
      setD(sig);
      if (b?.onPress) setTimeout(() => b.onPress(), 30);
    });
  };
  if (!d) return null;

  const [icono, titulo] = iconoDe(d.titulo, d.botones);
  const cancel = d.botones.find((b) => b.style === 'cancel');
  const resto = d.botones.filter((b) => b !== cancel);
  // el botón principal es el último (como en Android); cancelar va abajo
  const orden = [...resto].reverse();
  const enFila = d.botones.length === 2 && d.botones.every((b) => (b.text || '').length <= 12);
  const lista = enFila ? [cancel || resto[1], resto[0]].filter(Boolean) : [...orden, ...(cancel ? [cancel] : [])];

  const Boton = ({ b, i }) => {
    const principal = b !== cancel && (enFila ? i === lista.length - 1 : i === 0);
    const peligro = b.style === 'destructive';
    const bg = peligro ? '#C62828' : principal ? C.ink : C.chip;
    const fg = peligro || principal ? C.bg : C.ink;
    return (
      <Pressable onPress={() => { Haptics.selectionAsync().catch(() => {}); cerrar(b); }}
        style={({ pressed }) => ({ flex: enFila ? 1 : undefined, backgroundColor: bg, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 16, alignItems: 'center', marginTop: enFila ? 0 : 8, opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
        <Text style={{ color: fg, fontWeight: '700', fontSize: 16 }}>{sinEmoji(t(b.text || 'OK'))}</Text>
      </Pressable>
    );
  };

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={() => d.cancelable && cerrar(cancel)}>
      <Animated.View style={{ flex: 1, backgroundColor: 'rgba(20,14,10,0.55)', opacity: fondo, justifyContent: 'center', padding: 24 }}>
        <Pressable style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} onPress={() => d.cancelable && cancel && cerrar(cancel)} />
        <Animated.View style={{
          backgroundColor: C.card, borderRadius: 28, paddingTop: 0, overflow: 'hidden', borderWidth: 1, borderColor: C.line,
          elevation: 16, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 20,
          opacity: caja, transform: [{ scale: caja.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }, { translateY: caja.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
        }}>
          <View style={{ height: 6, backgroundColor: C.accent }} />
          <View style={{ padding: 22, paddingTop: 20 }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: 32 }}>{icono}</Text>
            </View>
            {titulo ? <Text style={{ fontFamily: serif, fontSize: 22, fontWeight: '700', color: C.ink, textAlign: 'center' }}>{t(titulo)}</Text> : null}
            {d.mensaje ? (
              <ScrollView style={{ maxHeight: 320, marginTop: 8 }}>
                <Text style={{ fontSize: 15, lineHeight: 22, color: C.muted, textAlign: 'center' }}>{t(d.mensaje)}</Text>
              </ScrollView>
            ) : null}
            <View style={{ marginTop: 18, flexDirection: enFila ? 'row' : 'column', gap: enFila ? 10 : 0 }}>
              {lista.map((b, i) => <Boton key={i} b={b} i={i} />)}
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
