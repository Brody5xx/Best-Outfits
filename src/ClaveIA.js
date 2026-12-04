import React, { useEffect, useState } from 'react';
import { Linking, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { C, T, card } from './theme';
import { FadeIn, Button, Text } from './ui';
import { leerClave, guardarClave } from './ia';

// Tarjeta para conectar la IA gratis (Groq) paso a paso
export default function ClaveIA({ onListo, compacto }) {
  const [clave, setClave] = useState('');
  const [guardada, setGuardada] = useState(false);
  const [abierto, setAbierto] = useState(!compacto);
  const [msg, setMsg] = useState('');

  useEffect(() => { leerClave().then((c) => { setClave(c); setGuardada(!!c); if (!c) setAbierto(true); }); }, []);

  const pegar = async () => {
    const t = (await Clipboard.getStringAsync().catch(() => '')).trim();
    if (t) setClave(t);
  };
  const guardar = async () => {
    const c = clave.trim();
    if (!c.startsWith('gsk_')) { setMsg('La clave de Groq empieza con "gsk_". Cópiala completa.'); return; }
    await guardarClave(c);
    setGuardada(true); setMsg(''); setAbierto(false);
    onListo && onListo();
  };

  if (!abierto) {
    return (
      <Button title={guardada ? '⚙️ IA conectada (cambiar clave)' : '🔑 Conectar la IA'} kind="light" onPress={() => setAbierto(true)} style={{ marginTop: 10 }} />
    );
  }

  return (
    <FadeIn style={[card, { padding: 16, marginTop: 14, backgroundColor: '#FFF7E6', borderColor: '#EED9B0' }]}>
      <Text style={T.h3}>🔑 Conecta la IA gratis</Text>
      <Text style={[T.body, { marginTop: 6 }]}>
        La IA gratis de antes ya no puede ver fotos. Usaremos Groq: es gratis, muy rápida y sí entiende fotos. Solo necesitas una clave (se saca una sola vez):
      </Text>
      {[
        'Toca "Abrir Groq" y entra con tu cuenta de Google.',
        'Toca "Create API Key", ponle de nombre Best Outfits y toca "Submit".',
        'Toca "Copy" para copiar la clave (empieza con gsk_).',
        'Vuelve aquí, toca "Pegar" y luego "Guardar".',
      ].map((p, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
            <Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 12 }}>{i + 1}</Text>
          </View>
          <Text style={[T.body, { flex: 1, color: C.ink }]}>{p}</Text>
        </View>
      ))}
      <Button title="🌐 Abrir Groq" onPress={() => Linking.openURL('https://console.groq.com/keys')} style={{ marginTop: 14 }} />
      <TextInput
        value={clave}
        onChangeText={setClave}
        placeholder="gsk_..."
        placeholderTextColor="#A8998A"
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry={guardada && clave.length > 0}
        style={{ backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, fontSize: 15, color: C.ink, marginTop: 12 }}
      />
      {msg ? <Text style={{ color: C.bad, marginTop: 6, fontWeight: '600' }}>{msg}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
        <Button title="📋 Pegar" kind="light" onPress={pegar} style={{ flex: 1 }} />
        <Button title="Guardar" onPress={guardar} style={{ flex: 1 }} />
      </View>
      <Text style={[T.small, { marginTop: 10 }]}>La clave se guarda solo en tu teléfono.</Text>
    </FadeIn>
  );
}
