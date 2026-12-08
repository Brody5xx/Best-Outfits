import React, { useEffect, useRef, useState } from 'react';
import { Icono } from '../Iconos';
import * as Haptics from 'expo-haptics';
import { leerArmario, guardarArmario, catDe, luz } from '../armario';
import { anotar } from '../logros';
import { setPantalla } from '../contexto';
import Probador from '../Probador';
import { Animated, Modal, Pressable, ScrollView, View } from 'react-native';
import { C, T, card } from '../theme';
import { FadeIn, Press, Section, Button, Prenda, Text } from '../ui';
import { SEASON, BASE, ACCENTS, EXTRAS, AVOID, TERMS, RULES, ACCESSORIES, SHOP, COL } from '../data';

function Swatch({ c, delay, onPress }) {
  return (
    <FadeIn delay={delay} style={{ width: '48%', marginBottom: 12 }}>
      <Press onPress={() => onPress(c)} style={[card, { overflow: 'hidden' }]}>
        <View style={{ height: 88, backgroundColor: c.hex }} />
        <View style={{ padding: 12 }}>
          <Text selectable={false} style={{ fontWeight: '700', color: C.ink, fontSize: 15 }}>{c.name}</Text>
          <Text selectable={false} style={{ fontFamily: 'monospace', color: C.muted, fontSize: 12, marginTop: 2 }}>{c.hex}</Text>
        </View>
      </Press>
    </FadeIn>
  );
}

function Grid({ list, onPress }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
      {list.map((c, i) => <Swatch key={c.name} c={c} delay={i * 60} onPress={onPress} />)}
    </View>
  );
}

export default function Paleta() {
  const [sel, setSel] = useState(null);
  const [tengo, setTengo] = useState({});
  const [probador, setProbador] = useState(false);
  useEffect(() => {
    leerArmario().then((l) => { const m = {}; l.forEach((x) => { if (x.id.startsWith('compra-')) m[x.id.slice(7)] = true; }); setTengo(m); });
  }, []);
  const marcar = async (i, x) => {
    Haptics.selectionAsync().catch(() => {});
    const l = await leerArmario();
    const id = 'compra-' + i;
    let n;
    if (tengo[i]) n = l.filter((y) => y.id !== id);
    else {
      const color = [...BASE, ...ACCENTS, ...EXTRAS, ...Object.values(COL)].find((c) => c.hex === x.hex);
      n = [{ id, cat: catDe(x.tipo), tipo: x.tipo, hex: x.hex, L: luz(x.hex), color: color ? color.name : '', nombre: x.item, other: false }, ...l];
    }
    await guardarArmario(n);
    const nt = { ...tengo, [i]: !tengo[i] };
    setTengo(nt);
    anotar({ compras: { set: Object.values(nt).filter(Boolean).length }, prendas: { set: n.length } });
  };
  const cuantos = Object.values(tengo).filter(Boolean).length;
  useEffect(() => {
    if (sel) setPantalla(`Paleta › color ${sel.name} (${sel.hex})`, `Úsalo en: ${sel.use} ${sel.tip}`);
    else setPantalla(`Paleta de colores (${SEASON.name})`, `Base: ${BASE.map((c) => c.name).join(', ')}. Acentos: ${ACCENTS.map((c) => c.name).join(', ')}. Evitar: ${AVOID.map((c) => c.name).join(', ')}. Lista de compras: tiene ${cuantos} de ${SHOP.length}.`);
  }, [sel, cuantos]);
  const pop = useRef(new Animated.Value(0)).current;
  const open = (c) => {
    setSel(c);
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 10 }).start();
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <FadeIn>
        <Text style={T.label}>Tu estación</Text>
        <Text style={[T.h1, { fontSize: 40, marginTop: 4 }]}>{SEASON.name}</Text>
        <Text style={[T.body, { marginTop: 8 }]}>{SEASON.intro}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 }}>
          {SEASON.tags.map((t) => (
            <View key={t} style={{ backgroundColor: C.chip, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12, marginRight: 8, marginBottom: 8 }}>
              <Text style={{ fontSize: 13, color: C.ink, fontWeight: '600' }}>{t}</Text>
            </View>
          ))}
        </View>
      </FadeIn>

      <FadeIn delay={120} style={{ flexDirection: 'row', height: 54, borderRadius: 16, overflow: 'hidden', marginTop: 14 }}>
        {[...BASE, ...ACCENTS].map((c) => <View key={c.hex} style={{ flex: 1, backgroundColor: c.hex }} />)}
      </FadeIn>
      <Text style={[T.small, { marginTop: 6 }]}>Toca cualquier color para ver cómo usarlo.</Text>

      <FadeIn delay={150}>
        <Press onPress={() => setProbador(true)} style={[card, { padding: 14, marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.panel, borderColor: C.panel }]}>
          <Icono nombre="espejo" color={C.ink} size={32} />
          <View style={{ flex: 1 }}>
            <Text selectable={false} style={{ color: C.panelText, fontWeight: '700', fontSize: 17 }}>Pruébate los colores</Text>
            <Text selectable={false} style={{ color: C.panelMuted, fontSize: 13 }}>Con tu selfie: pon cada color debajo de tu cara y compáralos.</Text>
          </View>
          <Text selectable={false} style={{ color: C.panelText, fontSize: 22 }}>›</Text>
        </Press>
      </FadeIn>
      <Probador visible={probador} onClose={() => setProbador(false)} />

      <Section title="Colores base" sub="Combinan con todo. Con estos armas el 60% de tu ropa.">
        <Grid list={BASE} onPress={open} />
      </Section>

      <Section title="Colores de acento" sub="Van cerca de la cara: le dan luz a tu piel.">
        <Grid list={ACCENTS} onPress={open} />
      </Section>

      <Section title="Extras que también te van">
        <Grid list={EXTRAS} onPress={open} />
      </Section>

      <Section title="Evita cerca de la cara" sub="En un pantalón no pasa nada; en la camisa te apagan.">
        {AVOID.map((a, i) => (
          <FadeIn key={a.name} delay={i * 60} style={[card, { flexDirection: 'row', padding: 12, marginBottom: 10, alignItems: 'center', gap: 12 }]}>
            <View style={{ width: 54, height: 54, borderRadius: 12, backgroundColor: a.hex, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 26, color: C.bad, fontWeight: '700' }}>✕</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: C.ink }}>{a.name}</Text>
              <Text style={T.small}>{a.why}</Text>
              <Text style={[T.small, { color: C.good, fontWeight: '600' }]}>Mejor usa: {a.swap}</Text>
            </View>
          </FadeIn>
        ))}
      </Section>

      <Section title="6 reglas fáciles">
        {RULES.map((r, i) => (
          <FadeIn key={r.title} delay={i * 50} style={[card, { flexDirection: 'row', padding: 14, marginBottom: 10, gap: 12 }]}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: C.bg, fontWeight: '700' }}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: C.ink }}>{r.title}</Text>
              <Text style={T.small}>{r.text}</Text>
            </View>
          </FadeIn>
        ))}
        <View style={[card, { padding: 14 }]}>
          <Text style={{ fontWeight: '700', color: C.ink, marginBottom: 8 }}>Así se ve la regla 60-30-10</Text>
          <View style={{ flexDirection: 'row', height: 44, borderRadius: 10, overflow: 'hidden' }}>
            <View style={{ flex: 60, backgroundColor: COL.marino.hex, justifyContent: 'center', paddingLeft: 10 }}><Text style={{ color: C.bg, fontSize: 12 }}>60% marino</Text></View>
            <View style={{ flex: 30, backgroundColor: COL.crema.hex, justifyContent: 'center', paddingLeft: 8 }}><Text style={{ color: C.ink, fontSize: 12 }}>30% crema</Text></View>
            <View style={{ flex: 10, backgroundColor: COL.choco.hex }} />
          </View>
          <Text style={[T.small, { marginTop: 6 }]}>Chino marino + polo crema + cinturón y mocasines café.</Text>
        </View>
      </Section>

      <Section title="5 palabras que debes conocer">
        {TERMS.map((t, i) => (
          <FadeIn key={t.word} delay={i * 50} style={[card, { padding: 14, marginBottom: 10 }]}>
            <Text style={{ fontWeight: '700', color: C.ink }}>{t.word}</Text>
            <Text style={T.small}>{t.text}</Text>
          </FadeIn>
        ))}
      </Section>

      <Section title="Lista de compras" sub="Compra poco a poco, en este orden. Marca ✓ lo que ya tienes y se agrega solo a tu armario.">
        <View style={[card, { padding: 12, marginBottom: 12 }]}>
          <Text style={{ fontWeight: '700', color: C.ink }}>Tienes {cuantos} de {SHOP.length}</Text>
          <View style={{ height: 10, borderRadius: 5, backgroundColor: C.chip, overflow: 'hidden', marginTop: 6 }}>
            <View style={{ height: 10, width: (cuantos / SHOP.length) * 100 + '%', backgroundColor: C.good }} />
          </View>
        </View>
        {SHOP.map((x, i) => (
          <FadeIn key={i} delay={Math.min(i, 6) * 50} style={[card, { flexDirection: 'row', padding: 12, marginBottom: 10, gap: 12, alignItems: 'center' }]}>
            <View style={{ width: 92, height: 92, borderRadius: 14, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
              <Prenda tipo={x.tipo} hex={x.hex} size={84} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={T.label}>Paso {i + 1}</Text>
              <Text style={{ fontWeight: '700', color: C.ink, fontSize: 15 }}>{x.item}</Text>
              <Text style={[T.small, { marginTop: 3 }]}>{x.que}</Text>
              <Press onPress={() => marcar(i, x)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, alignSelf: 'flex-start', backgroundColor: tengo[i] ? C.okBg : C.chip, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 }}>
                <View style={{ width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: tengo[i] ? C.good : C.muted, backgroundColor: tengo[i] ? C.good : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                  {tengo[i] ? <Text selectable={false} style={{ color: C.white, fontSize: 12, fontWeight: '700' }}>✓</Text> : null}
                </View>
                <Text selectable={false} style={{ color: tengo[i] ? C.good : C.ink, fontWeight: '700', fontSize: 13 }}>{tengo[i] ? 'Ya lo tengo' : '¿Ya lo tienes?'}</Text>
              </Press>
            </View>
          </FadeIn>
        ))}
      </Section>

      <Section title="Accesorios y telas">
        {ACCESSORIES.map((a, i) => {
          const dib = { Reloj: ['reloj', '#4A2C1F'], Cadena: ['cadena', '#C9A24A'], 'Gafas de sol': ['gafas', '#4A2C1F'] }[a.title];
          return (
            <FadeIn key={a.title} delay={i * 50} style={[card, { padding: 14, marginBottom: 10, flexDirection: 'row', gap: 12, alignItems: 'center' }]}>
              {dib ? <Prenda tipo={dib[0]} hex={dib[1]} size={56} /> : null}
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: C.ink }}>{a.title}</Text>
                <Text style={T.small}>{a.text}</Text>
              </View>
            </FadeIn>
          );
        })}
      </Section>

      <Modal visible={!!sel} transparent animationType="fade" onRequestClose={() => setSel(null)}>
        <Pressable onPress={() => setSel(null)} style={{ flex: 1, backgroundColor: 'rgba(30,20,14,0.55)', justifyContent: 'center', padding: 24 }}>
          {sel ? (
            <Animated.View style={[card, { overflow: 'hidden', transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }], opacity: pop }]}>
              <View style={{ height: 180, backgroundColor: sel.hex }} />
              <View style={{ padding: 20 }}>
                <Text style={T.h2}>{sel.name}</Text>
                <Text style={{ fontFamily: 'monospace', color: C.muted, marginTop: 2 }}>{sel.hex}</Text>
                <Text style={[T.body, { marginTop: 12 }]}><Text style={{ fontWeight: '700', color: C.ink }}>Úsalo en: </Text>{sel.use}</Text>
                <Text style={[T.body, { marginTop: 8 }]}>{sel.tip}</Text>
                <Button title="Cerrar" onPress={() => setSel(null)} style={{ marginTop: 18 }} />
              </View>
            </Animated.View>
          ) : null}
        </Pressable>
      </Modal>
    </ScrollView>
  );
}
