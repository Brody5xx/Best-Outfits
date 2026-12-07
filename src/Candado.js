// 🔐 Bloqueo con huella, cara o PIN del teléfono
import React, { useEffect, useRef, useState } from 'react';
import { Animated, AppState, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { C, T, serif } from './theme';
import { Button, Text } from './ui';

const K = 'seguridad:bloqueo';
export const bloqueoActivo = async () => (await AsyncStorage.getItem(K).catch(() => null)) === '1';
export async function activarBloqueo(on) {
  if (on) {
    const nivel = await LocalAuthentication.getEnrolledLevelAsync().catch(() => 0);
    if (!nivel) return { ok: false, msg: 'Tu teléfono no tiene huella, cara ni PIN configurado. Actívalo primero en los ajustes del teléfono.' };
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Confirma para activar el bloqueo', cancelLabel: 'Cancelar' });
    if (!r.success) return { ok: false, msg: 'No se confirmó. Intenta otra vez.' };
    await AsyncStorage.setItem(K, '1');
  } else await AsyncStorage.removeItem(K);
  return { ok: true };
}

// Envuelve la app: si el bloqueo está activo, pide huella al abrir y al volver después de 1 minuto
export function Candado({ children }) {
  const [bloq, setBloq] = useState(null);
  const fuera = useRef(0);
  const anim = useRef(new Animated.Value(0)).current;
  const pedir = async () => {
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Abre Best Outfits', cancelLabel: 'Cancelar' }).catch(() => ({ success: false }));
    if (r.success) setBloq(false);
  };
  useEffect(() => {
    bloqueoActivo().then((on) => { setBloq(on); if (on) setTimeout(pedir, 300); });
    const sub = AppState.addEventListener('change', async (st) => {
      if (st === 'background') fuera.current = Date.now();
      if (st === 'active' && fuera.current && Date.now() - fuera.current > 60000 && (await bloqueoActivo())) { setBloq(true); setTimeout(pedir, 300); }
    });
    return () => sub.remove();
  }, []);
  useEffect(() => { if (bloq) Animated.spring(anim, { toValue: 1, useNativeDriver: true, bounciness: 12 }).start(); else anim.setValue(0); }, [bloq]);
  if (bloq === null) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  return (
    <View style={{ flex: 1 }}>
      {children}
      {bloq ? (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 30 }}>
          <Animated.Text style={{ fontSize: 70, transform: [{ scale: anim }] }}>🔐</Animated.Text>
          <Text style={{ fontFamily: serif, fontSize: 30, fontWeight: '700', color: C.ink, marginTop: 10 }}>Best Outfits</Text>
          <Text style={[T.body, { textAlign: 'center', marginTop: 6 }]}>Tu app está protegida. Usa tu huella, cara o PIN para entrar.</Text>
          <Button title="🔓 Desbloquear" onPress={pedir} style={{ marginTop: 20, alignSelf: 'stretch' }} />
        </View>
      ) : null}
    </View>
  );
}
