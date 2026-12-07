// 👫 Outfits que combinan entre dos perfiles (pareja, familia, amigos)
import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Button, Chip, Muneco, Text, ColorBar } from './ui';
import { leerArmario, queMePongo, OCASIONES, KEY, tipoDe } from './armario';
import { listaPerfiles, perfilActivo, leerDePerfil } from './perfiles';
import { aplicarPerfil, leerPerfil } from './perfil';
import { hsl, esNeutro, formalidad, nombreColor } from './estiloReglas';
import { getPerfilMuneco } from './dibujos';
import { ESTACIONES } from './estaciones';

const region = (h) => { const x = hsl(h).h; return x < 15 || x >= 345 ? 'rojo' : x < 40 ? 'naranja' : x < 65 ? 'amarillo' : x < 170 ? 'verde' : x < 260 ? 'azul' : 'morado'; };

function candidatos(items, oc, n = 14) {
  const out = [], vistos = new Set(), evitar = {};
  for (let i = 0; i < n * 2 && out.length < n; i++) {
    const o = queMePongo(items, oc, null, evitar, []);
    if (!o) break;
    o.piezas.forEach((p) => { evitar[p.id] = (evitar[p.id] || 0) + 1; });
    const k = o.piezas.map((p) => p.id).sort().join();
    if (!vistos.has(k)) { vistos.add(k); out.push(o); }
  }
  return out;
}

function coordinacion(a, b) {
  const ca = a.piezas.map((p) => p.hex).filter((h) => h && !esNeutro(h));
  const cb = b.piezas.map((p) => p.hex).filter((h) => h && !esNeutro(h));
  const ra = new Set(ca.map(region)), rb = new Set(cb.map(region));
  const comun = [...ra].filter((x) => rb.has(x));
  let s = 0; const por = [];
  if (comun.length) { s += 3; por.push(`comparten un toque de ${comun[0]}`); }
  else if (!ca.length && !cb.length) { s += 2; por.push('los dos en neutros: elegante y fácil'); }
  else if (!ca.length || !cb.length) { s += 1.5; por.push('uno lleva el color y el otro neutros'); }
  const fa = a.piezas.map((p) => formalidad(tipoDe(p))), fb = b.piezas.map((p) => formalidad(tipoDe(p)));
  const dif = Math.abs(fa.reduce((x, y) => x + y, 0) / fa.length - fb.reduce((x, y) => x + y, 0) / fb.length);
  if (dif <= 0.8) { s += 2; por.push('mismo nivel de elegancia'); } else if (dif > 1.6) { s -= 2; por.push('uno va mucho más formal que el otro'); }
  const arA = a.piezas.find((p) => p.cat === 'Arriba'), arB = b.piezas.find((p) => p.cat === 'Arriba');
  if (arA && arB && arA.hex === arB.hex) { s -= 2; por.push('van igualitos arriba (mejor que combinen sin ser iguales)'); }
  return { s, por };
}

export default function Combinados({ visible, onClose }) {
  const [perfiles, setPerfiles] = useState([]);
  const [otro, setOtro] = useState(null);
  const [oc, setOc] = useState('casual');
  const [res, setRes] = useState(null);
  const [cargando, setCargando] = useState(false);
  useEffect(() => { if (visible) { listaPerfiles().then((l) => { const o = l.filter((p) => p.id !== perfilActivo()); setPerfiles(o); setOtro(o[0] || null); }); setRes(null); } }, [visible]);

  const armar = async () => {
    if (!otro) return;
    setCargando(true); setRes(null);
    try {
      const yoP = await leerPerfil();
      const itemsA = await leerArmario();
      const itemsB = (await leerDePerfil(otro.id, KEY)) || [];
      const perfB = (await leerDePerfil(otro.id, 'perfil:base')) || { genero: 'hombre', estacion: 'otono-profundo' };
      const ajB = (await leerDePerfil(otro.id, 'ajustes')) || {};
      const munA = { ...getPerfilMuneco() };
      const munB = { genero: perfB.genero, ...(perfB.genero === 'mujer' ? { pelo: 'largo', barba: 'ninguna' } : {}), ...(ajB.perfil || {}) };
      const A = candidatos(itemsA, oc);
      aplicarPerfil(perfB);
      const B = candidatos(itemsB, oc);
      aplicarPerfil(yoP);
      if (!A.length || !B.length) { setRes({ error: !A.length ? 'A tu armario le faltan prendas (arriba, abajo y zapatos).' : `Al armario de ${otro.nombre} le faltan prendas.` }); return; }
      const pares = [];
      A.forEach((a) => B.forEach((b) => { const c = coordinacion(a, b); pares.push({ a, b, c, total: a.rev.nota + b.rev.nota + c.s }); }));
      pares.sort((x, y) => y.total - x.total);
      const elegidos = [], usadosA = new Set(), usadosB = new Set();
      for (const p of pares) {
        const ka = p.a.piezas.map((x) => x.id).join(), kb = p.b.piezas.map((x) => x.id).join();
        if (usadosA.has(ka) || usadosB.has(kb)) continue;
        usadosA.add(ka); usadosB.add(kb); elegidos.push(p);
        if (elegidos.length === 3) break;
      }
      setRes({ pares: elegidos, munA, munB, estB: ESTACIONES[perfB.estacion]?.nombre });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } finally { setCargando(false); }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>👫 Outfits que combinan</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Para fotos, citas, bodas o salir en grupo: los dos van con su propia ropa y sus colores, y combinan sin ir iguales.</Text>
        <Text style={[T.label, { marginTop: 14 }]}>¿Con quién?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
          {perfiles.map((p) => <Chip key={p.id} label={`${p.emoji} ${p.nombre}`} active={otro?.id === p.id} onPress={() => setOtro(p)} />)}
        </View>
        <Text style={[T.label, { marginTop: 10 }]}>¿A dónde van?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
          {OCASIONES.filter((o) => o.k !== 'casa').map((o) => <Chip key={o.k} label={o.t} active={oc === o.k} onPress={() => setOc(o.k)} />)}
        </View>
        <Button title={cargando ? 'Combinando…' : '✨ Combínanos'} onPress={armar} disabled={cargando || !otro} style={{ marginTop: 12 }} />
        {res?.error ? <Text style={{ color: C.bad, marginTop: 12 }}>{res.error}</Text> : null}
        {res?.pares?.map((p, i) => (
          <FadeIn key={i} delay={i * 120} style={[card, { padding: 14, marginTop: 14 }]}>
            <Text style={T.label}>Opción {i + 1}</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 6 }}>
              {[[p.a, res.munA, 'Tú'], [p.b, res.munB, otro?.nombre]].map(([o, mun, n], k) => (
                <View key={k} style={{ alignItems: 'center', flex: 1 }}>
                  <Muneco ropa={{ ...o.ropa, _perfil: mun }} height={180} />
                  <Text style={{ fontWeight: '700', color: C.ink, marginTop: 4 }}>{n}</Text>
                  <Text style={{ fontSize: 12, color: C.muted, textAlign: 'center' }} numberOfLines={3}>{o.piezas.map((x) => x.nombre || x.color).join(' + ')}</Text>
                  <Text style={{ fontSize: 12, color: C.good, fontWeight: '700' }}>{o.rev.nota}/10</Text>
                </View>
              ))}
            </View>
            <View style={{ marginTop: 8 }}><ColorBar colors={[...p.a.piezas, ...p.b.piezas].map((x) => x.hex)} /></View>
            <Text style={{ color: C.ink, fontSize: 13, marginTop: 8 }}>🤝 Combinan porque {p.c.por.join(', ') || 'sus colores se llevan bien'}.</Text>
          </FadeIn>
        ))}
      </ScrollView>
    </Modal>
  );
}
