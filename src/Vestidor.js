import React, { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { Press, Chip, Muneco, Prenda, Text } from './ui';
import { COL, AVOID } from './data';
import { TIPOS, revisar } from './armario';
import { anotar } from './logros';

const COLORES = [
  COL.crema, COL.hueso, COL.khaki, COL.camel, COL.choco, COL.marino, COL.jean, COL.oliva, COL.bosque,
  COL.vino, COL.terra, COL.mostaza, COL.teal, COL.carbon, COL.negro, ...AVOID,
];
const PARTES = [
  { k: 'arriba', t: 'Arriba', tipos: TIPOS.Arriba },
  { k: 'encima', t: 'Encima', tipos: [['', 'Nada'], ...TIPOS.Encima] },
  { k: 'abajo', t: 'Abajo', tipos: TIPOS.Abajo },
  { k: 'zapatos', t: 'Zapatos', tipos: TIPOS.Zapatos },
  { k: 'cinturon', t: 'Cinturón', tipos: [['', 'Sin cinturón'], ['cinturon', 'Con cinturón']] },
];

// Vestidor virtual: cambia cada prenda del muñeco y mira si cumple las reglas
export default function Vestidor() {
  const [r, setR] = useState({
    arriba: { tipo: 'polo', hex: COL.crema.hex },
    encima: null,
    abajo: { tipo: 'chino', hex: COL.marino.hex },
    zapatos: { tipo: 'mocasines', hex: COL.choco.hex },
    cinturon: COL.choco.hex,
  });
  const [parte, setParte] = useState('arriba');
  const nota = useRef(new Animated.Value(0)).current;
  const rev = revisar(r);
  const [n, setN] = useState(rev.nota);

  useEffect(() => {
    if (rev.nota >= 10 && (r.arriba.tipo !== 'polo' || r.arriba.hex !== COL.crema.hex)) anotar({ vestidor10: 1 });
    Animated.timing(nota, { toValue: rev.nota, duration: 400, useNativeDriver: false }).start();
    const id = nota.addListener(({ value }) => setN(Math.round(value)));
    return () => nota.removeListener(id);
  }, [rev.nota]);

  const P = PARTES.find((p) => p.k === parte);
  const actual = parte === 'cinturon' ? (r.cinturon ? { tipo: 'cinturon', hex: r.cinturon } : null) : r[parte];

  const setTipo = (t) => {
    Haptics.selectionAsync().catch(() => {});
    if (parte === 'cinturon') setR({ ...r, cinturon: t ? r.zapatos.hex : null });
    else if (!t) setR({ ...r, [parte]: null });
    else setR({ ...r, [parte]: { tipo: t, hex: actual ? actual.hex : COL.vino.hex } });
  };
  const setColor = (hex) => {
    Haptics.selectionAsync().catch(() => {});
    if (parte === 'cinturon') setR({ ...r, cinturon: hex });
    else if (!actual) setR({ ...r, [parte]: { tipo: P.tipos[1][0], hex } });
    else setR({ ...r, [parte]: { ...actual, hex } });
  };

  const colorNota = n >= 8 ? C.good : n >= 5 ? C.warn : C.bad;
  const ropa = { ...r, cinturon: r.cinturon, dentro: ['polo', 'oxford', 'lino'].includes(r.arriba.tipo) };

  return (
    <View style={[card, { padding: 16 }]}>
      <Text style={T.h3}>🪞 Vestidor virtual</Text>
      <Text style={[T.small, { marginTop: 2 }]}>Toca una parte, cambia la prenda y el color, y mira la nota.</Text>
      <View style={{ flexDirection: 'row', marginTop: 12, gap: 12 }}>
        <View style={{ backgroundColor: C.bg, borderRadius: 16, padding: 8 }}>
          <Muneco ropa={ropa} height={250} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={T.label}>Nota</Text>
          <Text style={{ fontSize: 34, fontWeight: '700', color: colorNota }}>{n}/10</Text>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: C.chip, overflow: 'hidden', marginBottom: 8 }}>
            <Animated.View style={{ height: 8, backgroundColor: colorNota, width: nota.interpolate({ inputRange: [0, 10], outputRange: ['0%', '100%'] }) }} />
          </View>
          {rev.reglas.map((x, i) => (
            <Text key={i} style={{ fontSize: 12, lineHeight: 17, color: x.ok ? C.good : C.bad, marginBottom: 3 }}>{x.ok ? '✓ ' + x.t : '✕ ' + x.mal}</Text>
          ))}
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 }}>
        {PARTES.map((p) => <Chip key={p.k} label={p.t} active={parte === p.k} onPress={() => setParte(p.k)} />)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {P.tipos.map(([t, nm]) => {
          const on = t ? actual && actual.tipo === t : !actual;
          return (
            <Press key={t || 'nada'} onPress={() => setTipo(t)} style={{ width: 70, alignItems: 'center', padding: 4, borderRadius: 12, borderWidth: 2, borderColor: on ? C.ink : 'transparent', backgroundColor: C.bg }}>
              {t ? <Prenda tipo={t} hex={actual ? actual.hex : '#B9B2A6'} size={46} /> : <Text selectable={false} style={{ fontSize: 26, height: 46, textAlignVertical: 'center' }}>🚫</Text>}
              <Text selectable={false} numberOfLines={2} style={{ fontSize: 10, textAlign: 'center', color: C.ink }}>{nm}</Text>
            </Press>
          );
        })}
      </View>
      {actual ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {COLORES.map((c) => (
            <Press key={c.hex + c.name} onPress={() => setColor(c.hex)} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: c.hex, borderWidth: actual.hex === c.hex ? 3 : 1, borderColor: actual.hex === c.hex ? C.ink : C.line }}><View /></Press>
          ))}
        </View>
      ) : null}
      <Text style={[T.small, { marginTop: 8 }]}>Los últimos 5 colores (rosa, lila, gris ceniza, neón y blanco) son los que debes evitar: pruébalos arriba y mira qué pasa.</Text>
    </View>
  );
}
