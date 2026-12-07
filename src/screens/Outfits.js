import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from '../theme';
import { FadeIn, Chip, Button, Press, OutfitCard, ColorBar, Muneco, Prenda, Text, MediasLinea } from '../ui';
import { mediasPara } from '../estiloReglas';
import { OUTFITS, GEN, GEN_SPORT, GEN_OLDMONEY, GEN_VERANO, GEN_ELEGANTE, GEN_INVIERNO, COL } from '../data';
import Vestidor from '../Vestidor';
import { TENIS, MODELOS, combinarTenis, outfitSportAlAzar } from '../tenis';
import { leerArmario, nombreTipo } from '../armario';
import { esMujer } from '../estado';
import { esOriginal, estacionActual, adaptarOutfit } from '../perfil';
import { nombreColor } from '../estiloReglas';
import { OUTFITS_MUJER, GEN_MUJER } from '../mujer';
const adaptar = (o) => adaptarOutfit(o, nombreTipo, (h) => nombreColor(h));
const luzH = (hex) => { const n = parseInt(hex.slice(1), 16); return Math.round(((0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255) * 100); };
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
import { setPantalla, ropaTxt } from '../contexto';
import { Modal, ScrollView as SV } from 'react-native';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

// Arma un outfit que cumple las reglas: claro + oscuro, máximo 3 colores
export function makeOutfit(estilo = 'casual') {
  if (esMujer() || !esOriginal()) return makeOutfitPaleta(estilo);
  if (estilo === 'sport') return outfitSportAlAzar();
  const G = { oldmoney: GEN_OLDMONEY, verano: GEN_VERANO, elegante: GEN_ELEGANTE, invierno: GEN_INVIERNO }[estilo] || GEN;
  for (let i = 0; i < 200; i++) {
    const top = pick(G.arriba), bot = pick(G.abajo), shoe = pick(G.zapatos);
    const colors = new Set([top[1].hex, bot[1].hex, shoe[1].hex]);
    if (colors.size > 3) continue;
    if (top[1].hex === bot[1].hex) continue;
    if (Math.abs(top[1].L - bot[1].L) < 25) continue;
    return {
      when: 'Generado para ti',
      name: `${top[1].name.split(' /')[0]} con ${bot[1].name.split(' /')[0].toLowerCase()}`,
      tip: top[1].L > bot[1].L
        ? 'Claro arriba y oscuro abajo: ilumina tu cara y se ve elegante.'
        : 'Oscuro arriba y claro abajo: un look más atrevido que te favorece por tu contraste.',
      ropa: {
        arriba: { tipo: top[2], hex: top[1].hex }, abajo: { tipo: bot[2], hex: bot[1].hex }, zapatos: { tipo: shoe[2], hex: shoe[1].hex },
        cinturon: shoe[2] === 'mocasines' ? shoe[1].hex : COL.choco.hex,
      },
      pieces: [
        { part: 'Arriba', item: `${top[0]} ${top[1].name.toLowerCase()}`, hex: top[1].hex, tipo: top[2] },
        { part: 'Abajo', item: `${bot[0]} ${bot[1].name.toLowerCase()}`, hex: bot[1].hex, tipo: bot[2] },
        { part: 'Zapatos', item: `${shoe[0]} ${shoe[1].name.toLowerCase()}`, hex: shoe[1].hex, tipo: shoe[2] },
      ],
    };
  }
  return OUTFITS.casual[0];
}

// Generador para cualquier estación y para mujer: prendas del estilo + colores de SU paleta
function makeOutfitPaleta(estilo) {
  const e = estacionActual();
  const col = ([n, h]) => ({ name: n, hex: h, L: luzH(h) });
  const mejores = e.original ? [COL.oliva, COL.bosque, COL.vino, COL.terra, COL.crema, COL.camel, COL.mostaza, COL.teal] : e.mejores.map(col);
  const neutros = e.original ? [COL.crema, COL.camel, COL.choco, COL.marino, COL.khaki, COL.carbon, COL.jean] : e.neutros.map(col);
  const G = esMujer() ? (GEN_MUJER[estilo] || GEN_MUJER.casual) : (() => { const g = { oldmoney: GEN_OLDMONEY, verano: GEN_VERANO, elegante: GEN_ELEGANTE, invierno: GEN_INVIERNO, sport: GEN_SPORT }[estilo] || GEN; return { arriba: g.arriba.map(([n, , t]) => [n, t]), abajo: g.abajo.map(([n, , t]) => [n, t]), zapatos: g.zapatos.map(([n, , t]) => [n, t]) }; })();
  for (let i = 0; i < 300; i++) {
    const top = pick(G.arriba), bot = pick(G.abajo), shoe = pick(G.zapatos);
    const vest = top[1].startsWith('vestido');
    const cTop = pick(mejores), cBot = vest ? cTop : pick(Math.random() < 0.75 ? neutros : mejores), cZap = pick(neutros);
    if (!vest && (cTop.hex === cBot.hex || Math.abs(cTop.L - cBot.L) < 25)) continue;
    if (Math.abs(cZap.L - (vest ? cTop.L : cBot.L)) < 12) continue;
    const ropa = { arriba: { tipo: top[1], hex: cTop.hex }, abajo: { tipo: vest ? top[1] : bot[1], hex: cBot.hex }, zapatos: { tipo: shoe[1], hex: cZap.hex } };
    if (!esMujer() && ['oxford', 'polo', 'vestir'].includes(top[1])) ropa.cinturon = cZap.hex;
    const pieces = [
      { part: vest ? 'Vestido' : 'Arriba', item: `${top[0]} ${cTop.name.toLowerCase()}`, hex: cTop.hex, tipo: top[1] },
      ...(vest ? [] : [{ part: 'Abajo', item: `${bot[0]} ${cBot.name.toLowerCase()}`, hex: cBot.hex, tipo: bot[1] }]),
      { part: 'Zapatos', item: `${shoe[0]} ${cZap.name.toLowerCase()}`, hex: cZap.hex, tipo: shoe[1] },
    ];
    return {
      when: 'Generado con tu paleta', name: vest ? `${top[0]} ${cTop.name.toLowerCase()}` : `${cap(cTop.name.split(' /')[0])} con ${cBot.name.split(' /')[0].toLowerCase()}`,
      tip: vest ? 'Vestido de tu paleta: el color cerca de la cara te ilumina. Zapatos que contrastan.' : cTop.L > cBot.L ? 'Claro arriba y oscuro abajo: ilumina tu cara y se ve elegante.' : 'Oscuro arriba y claro abajo: un look más atrevido.',
      ropa, pieces,
    };
  }
  return adaptar((esMujer() ? OUTFITS_MUJER : OUTFITS).casual[0]);
}

// ---------- 👟 Combina tus tenis ----------
function CombinaTenis({ visible, onClose }) {
  const [sel, setSel] = useState(null);
  const [mios, setMios] = useState([]);
  useEffect(() => {
    if (!visible) return;
    setSel(null);
    leerArmario().then((l) => setMios(l.filter((x) => x.cat === 'Zapatos' && (x.tipo || 'tenis') === 'tenis').map((x) => ({ id: x.id, modelo: x.nombre || 'Mis tenis', nombre: x.color || '', hex: x.hex, hex2: x.hex2, alto: x.alto, suela: x.suela }))));
  }, [visible]);
  const res = sel ? combinarTenis(sel) : null;
  useEffect(() => { if (visible) setPantalla(sel ? `Outfits › Combina tus tenis: ${sel.modelo} ${sel.nombre}` : 'Outfits › Combina tus tenis (eligiendo tenis)', res ? `${res.consejo.titulo}: ${res.consejo.texto} Outfits: ${res.outfits.map((o) => o.name + ' (' + o.pieces.map((p) => p.item).join(', ') + ', nota ' + o.rev.nota + ')').join(' | ')}` : ''); }, [visible, sel]);
  const Tarjeta = ({ tn }) => (
    <Press onPress={() => setSel(tn)} style={{ width: 104, alignItems: 'center', padding: 6, marginRight: 8, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.line }}>
      <Prenda tipo="tenis" hex={tn.hex} hex2={tn.hex2} alto={tn.alto} suela={tn.suela} size={80} />
      <Text selectable={false} numberOfLines={2} style={{ fontSize: 11, color: C.ink, textAlign: 'center' }}>{tn.nombre || tn.modelo}</Text>
    </Press>
  );
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={() => (sel ? setSel(null) : onClose())}>
      <SV style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title={sel ? '← Elegir otros tenis' : '← Volver'} kind="light" onPress={() => (sel ? setSel(null) : onClose())} style={{ alignSelf: 'flex-start' }} />
        {!sel ? (
          <>
            <Text style={[T.h1, { marginTop: 14 }]}>👟 Combina tus tenis</Text>
            <Text style={T.body}>Elige tus tenis y te armo 5 outfits alrededor de ellos.</Text>
            {mios.length ? (
              <View style={{ marginTop: 16 }}>
                <Text style={T.h3}>Mis tenis (de tu armario)</Text>
                <SV horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>{mios.map((tn) => <Tarjeta key={tn.id} tn={tn} />)}</SV>
              </View>
            ) : null}
            {MODELOS.map((m, i) => (
              <FadeIn key={m} delay={i * 50} style={{ marginTop: 16 }}>
                <Text style={T.h3}>{m}</Text>
                <SV horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>{TENIS.filter((x) => x.modelo === m).map((tn) => <Tarjeta key={tn.id} tn={tn} />)}</SV>
              </FadeIn>
            ))}
          </>
        ) : (
          <>
            <FadeIn style={{ alignItems: 'center', marginTop: 10 }}>
              <Prenda tipo="tenis" hex={sel.hex} hex2={sel.hex2} alto={sel.alto} suela={sel.suela} size={150} />
              <Text style={[T.h2, { textAlign: 'center' }]}>{sel.modelo}</Text>
              {sel.nombre ? <Text style={[T.body, { textAlign: 'center' }]}>{sel.nombre}</Text> : null}
            </FadeIn>
            <FadeIn delay={100} style={[card, { padding: 14, marginTop: 14, backgroundColor: C.tip, borderColor: C.tipLine }]}>
              <Text style={T.h3}>💡 {res.consejo.titulo}</Text>
              <Text style={[T.body, { marginTop: 6, color: C.ink }]}>{res.consejo.texto}</Text>
            </FadeIn>
            <Text style={[T.h2, { marginTop: 20, marginBottom: 10 }]}>5 outfits con estos tenis</Text>
            {res.outfits.map((o, i) => (
              <View key={sel.id + i}>
                <OutfitCard o={o} delay={i * 90} />
                <Text style={[T.small, { marginTop: -8, marginBottom: 14, color: o.rev.nota >= 8 ? C.good : C.warn, fontWeight: '700' }]}>Nota con las reglas: {o.rev.nota}/10</Text>
              </View>
            ))}
          </>
        )}
      </SV>
    </Modal>
  );
}

export default function Outfits() {
  const [mode, setMode] = useState('casual');
  const [genEstilo, setGenEstilo] = useState('casual');
  const [tenisV, setTenisV] = useState(false);
  useEffect(() => { setPantalla(`Outfits › Generador (${genEstilo})`, `Outfit generado: ${gen.name}. ${gen.pieces.map((p) => p.part + ': ' + p.item).join(', ')}. ${gen.tip}. Lista de ejemplos visible: ${mode}.`); }, [gen, mode]);
  const [gen, setGen] = useState(() => makeOutfit());
  const [n, setN] = useState(0);
  const spin = useRef(new Animated.Value(1)).current;

  const another = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.timing(spin, { toValue: 0, duration: 140, useNativeDriver: true }).start(() => {
      setGen(makeOutfit(genEstilo));
      setN((x) => x + 1);
      Animated.spring(spin, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 9 }).start();
    });
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <FadeIn>
        <Text style={T.label}>Ideas para vestir</Text>
        <Text style={T.h1}>Outfits</Text>
      </FadeIn>

      <FadeIn delay={40} style={{ marginTop: 16 }}>
        <Press onPress={() => setTenisV(true)} style={[card, { padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
          <Prenda tipo="tenis" hex="#FFFFFF" hex2="#2E9E4F" suela="#F4EFE6" size={70} />
          <View style={{ flex: 1 }}>
            <Text selectable={false} style={T.h3}>👟 Combina tus tenis</Text>
            <Text selectable={false} style={T.small}>Jordan, Dunk, AF1, Samba, Campus, Amiri… elige los tuyos y te armo 5 outfits.</Text>
          </View>
          <Text selectable={false} style={{ fontSize: 22, color: C.muted }}>›</Text>
        </Press>
      </FadeIn>
      <FadeIn delay={60} style={{ marginTop: 16 }}><Vestidor /></FadeIn>

      <FadeIn delay={80} style={[card, { padding: 16, marginTop: 16, backgroundColor: C.panel, borderColor: C.panel }]}>
        <Text style={[T.label, { color: C.panelMuted }]}>Generador de outfits</Text>
        <Animated.View style={{ opacity: spin, transform: [{ scale: spin.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }}>
          <Text style={[T.h3, { color: C.panelText, marginTop: 4, marginBottom: 10 }]}>{gen.name}</Text>
          <ColorBar colors={gen.pieces.map((p) => p.hex)} height={16} />
          <View style={{ flexDirection: 'row', marginTop: 12, gap: 10 }}>
            <View style={{ backgroundColor: C.bg, borderRadius: 14, padding: 6 }}>
              <Muneco ropa={{ ...gen.ropa, medias: mediasPara(gen.ropa) }} height={200} />
            </View>
            <View style={{ flex: 1, gap: 8, justifyContent: 'center' }}>
              {gen.pieces.map((p, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ backgroundColor: C.bg, borderRadius: 10 }}><Prenda tipo={p.tipo} hex={p.hex} hex2={p.hex2} alto={p.alto} suela={p.suela} size={40} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: C.panelMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' }}>{p.part}</Text>
                    <Text style={{ color: C.panelText, fontSize: 14 }}>{p.item}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
          <MediasLinea m={mediasPara(gen.ropa)} />
          <Text style={{ color: C.panelMuted, fontSize: 13, marginTop: 10 }}>{gen.tip}</Text>
        </Animated.View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 }}>
          {[['casual', 'Casual'], ['oldmoney', 'Old Money'], ['sport', 'Sport/Street'], ['verano', 'Verano/Lino'], ['elegante', 'Elegante'], ['invierno', 'Invierno']].map(([k, t]) => (
            <Press key={k} onPress={() => setGenEstilo(k)} style={{ paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, marginRight: 6, marginBottom: 6, backgroundColor: genEstilo === k ? C.panelText : 'transparent', borderWidth: 1, borderColor: C.panelMuted }}>
              <Text selectable={false} style={{ color: genEstilo === k ? C.panel : C.panelText, fontWeight: '700', fontSize: 13 }}>{t}</Text>
            </Press>
          ))}
        </View>
        <Button title="✨ Otro outfit" kind="light" onPress={another} style={{ marginTop: 6 }} />
      </FadeIn>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 24 }}>
        <Chip label="Casual" active={mode === 'casual'} onPress={() => setMode('casual')} />
        <Chip label="Old Money" active={mode === 'oldmoney'} onPress={() => setMode('oldmoney')} />
        <Chip label="Sport/Street" active={mode === 'sport'} onPress={() => setMode('sport')} />
        <Chip label="☀️ Verano/Lino" active={mode === 'verano'} onPress={() => setMode('verano')} />
        <Chip label="🎩 Elegante" active={mode === 'elegante'} onPress={() => setMode('elegante')} />
        <Chip label="🧥 Invierno" active={mode === 'invierno'} onPress={() => setMode('invierno')} />
      </View>

      {mode === 'sport' ? (
        <FadeIn key="sp-intro">
          <Text style={[T.body, { marginBottom: 14 }]}>
            Sport/Street es usar tu ropa deportiva con estilo fuera del gym: hoodies, joggers, cargo, bombers y tenis limpios, siempre con colores de tu paleta.
          </Text>
        </FadeIn>
      ) : null}
      {mode === 'oldmoney' ? (
        <FadeIn key="om-intro">
          <Text style={[T.body, { marginBottom: 14 }]}>
            Old Money es elegante pero tranquilo: ropa lisa, sin logos grandes, telas buenas y a tu medida. Verse "caro" sin que se note el esfuerzo.
          </Text>
        </FadeIn>
      ) : null}

      <View key={mode + n * 0}>
        {((esMujer() ? OUTFITS_MUJER : OUTFITS)[mode] || []).map(adaptar).map((o, i) => <OutfitCard key={mode + i} o={o} delay={i * 80} />)}
      </View>
      <CombinaTenis visible={tenisV} onClose={() => setTenisV(false)} />
    </ScrollView>
  );
}
