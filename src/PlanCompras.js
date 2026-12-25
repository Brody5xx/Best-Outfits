// Plan de compras: qué te conviene comprar primero (lo que más outfits nuevos te da con lo que ya tienes)
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Modal, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { Button, FadeIn, Press, Prenda, Text } from './ui';
import { leer, guardar, paraVestir, revisar, tipoDe, nombreTipo, catDe, extrasDe, det, zapRopa } from './armario';
import { evaluarCompra, K_DESEOS } from './Nuevas';
import { listasPaleta } from './perfil';
import { colorCercano } from './data';
import { DondeComprar } from './Comprar';
import { familia } from './Catalogo';

const CANDIDATOS = {
  Arriba: ['camiseta', 'oxford', 'polo', 'sueter', 'henley', 'cuello-alto', 'quarterzip'],
  Abajo: ['chino', 'jeans', 'vestir-pantalon', 'pana'],
  Zapatos: ['tenis', 'mocasines', 'chukka', 'botas', 'derby'],
  Encima: ['bomber', 'blazer', 'chaqueta-jean', 'abrigo', 'overshirt', 'cardigan', 'harrington'],
};
const r1 = (x) => ({ tipo: tipoDe(x), hex: x.hex, otro: x.other, extras: extrasDe(x), ...det(x) });

// Los mejores outfits que ya puedes armar (la base para probar cada compra)
export function baseOutfits(items) {
  const d = paraVestir(items);
  const A = d.filter((x) => x.cat === 'Arriba').slice(0, 14), B = d.filter((x) => x.cat === 'Abajo').slice(0, 10), Z = d.filter((x) => x.cat === 'Zapatos').slice(0, 8);
  const out = [];
  A.forEach((a) => B.forEach((b) => Z.forEach((z) => {
    const r = { arriba: r1(a), abajo: r1(b), zapatos: zapRopa(z) };
    try { out.push({ a, b, z, r, nota: revisar(r).nota }); } catch (e) {}
  })));
  return out.sort((x, y) => y.nota - x.nota).slice(0, 30);
}
const clave = (o) => [o.a.id, o.b.id, o.z.id, o.e ? o.e.id : ''].join('|');

// Cuántos outfits buenos (nota 8 o más) NUEVOS te da una prenda
export function ganancia(nueva, base, items) {
  const cat = nueva.cat;
  const d = paraVestir(items);
  const vistos = new Set();
  let n = 0;
  const probar = (o) => { const k = clave(o); if (vistos.has(k)) return; vistos.add(k); try { if (revisar(o.r).nota >= 8) n++; } catch (e) {} };
  if (cat === 'Encima') {
    // una capa nueva vale más si tus capas de ahora no le quedan bien a ese outfit
    const capas = d.filter((x) => x.cat === 'Encima').slice(0, 8);
    let v = 0;
    base.forEach((o) => {
      let con = 0; try { con = revisar({ ...o.r, encima: r1(nueva) }).nota; } catch (e) {}
      if (con < 8 || con < o.nota) return;
      let mejor = 0; capas.forEach((c) => { try { mejor = Math.max(mejor, revisar({ ...o.r, encima: r1(c) }).nota); } catch (e) {} });
      v += mejor >= 8 ? 0.3 : 1;
    });
    return Math.round(v);
  }
  else {
    // con los mejores outfits que ya tienes, cambiando esa pieza por la nueva
    base.forEach((o) => {
      if (cat === 'Arriba') probar({ ...o, a: nueva, r: { ...o.r, arriba: r1(nueva) } });
      if (cat === 'Abajo') probar({ ...o, b: nueva, r: { ...o.r, abajo: r1(nueva) } });
      if (cat === 'Zapatos') probar({ ...o, z: nueva, r: { ...o.r, zapatos: zapRopa(nueva) } });
    });
    // y si no tenías nada de esa parte, con todo lo demás
    if (!d.some((x) => x.cat === cat)) {
      const A = cat === 'Arriba' ? [nueva] : d.filter((x) => x.cat === 'Arriba').slice(0, 12);
      const B = cat === 'Abajo' ? [nueva] : d.filter((x) => x.cat === 'Abajo').slice(0, 8);
      const Z = cat === 'Zapatos' ? [nueva] : d.filter((x) => x.cat === 'Zapatos').slice(0, 6);
      A.forEach((a) => B.forEach((b) => Z.forEach((z) => probar({ a, b, z, r: { arriba: r1(a), abajo: r1(b), zapatos: zapRopa(z) } }))));
    }
  }
  return n;
}

// Arma el plan (en pedacitos para que la pantalla no se trabe)
export async function armarPlan(items, alAvanzar) {
  const base = baseOutfits(items);
  let pal = [];
  try { const l = listasPaleta(); pal = [...l.mejores.slice(0, 7), ...l.neutros.slice(0, 5)]; } catch (e) {}
  const mejores = new Set(pal.slice(0, 7).map((x) => x[1]));
  if (!pal.length) pal = [['Azul marino', '#1F2A44'], ['Blanco', '#F7F7F5'], ['Gris', '#8A8A8A'], ['Beige', '#D7C4A0'], ['Negro', '#1A1A1A']];
  const tareas = [];
  Object.entries(CANDIDATOS).forEach(([cat, ts]) => ts.forEach((t) => pal.forEach(([n, h]) => tareas.push({ cat, t, n, h }))));
  const res = [];
  for (let i = 0; i < tareas.length; i++) {
    const { cat, t, h } = tareas[i];
    const cc = colorCercano(h);
    const nueva = { id: 'plan-' + i, cat, tipo: t, hex: h, other: cc ? cc.tipo === 'evitar' : false, nombre: nombreTipo(t), color: cc ? cc.name : '' };
    const ev = evaluarCompra(nueva, items);
    if (!ev.paleta || ev.parecidas.length) continue;
    const g = ganancia(nueva, base, items);
    if (g > 0) {
      // desempate: un color que todavía no tienes en esa parte, y los mejores de tu paleta
      const fam = familia(h);
      const nuevoColor = !paraVestir(items).some((x) => x.cat === cat && familia(x.hex) === fam);
      res.push({ nueva, g, ev, fam, s: g + (nuevoColor ? 1.5 : 0) + (mejores.has(h) ? 0.6 : 0) });
    }
    if (i % 12 === 11) { alAvanzar && alAvanzar((i + 1) / tareas.length); await new Promise((r) => setTimeout(r, 0)); }
  }
  alAvanzar && alAvanzar(1);
  // la mejor de cada tipo, sin repetir mucho la misma parte del cuerpo
  res.sort((a, b) => b.s - a.s);
  const plan = [], tipos = new Set(), porCat = {}, porFam = {};
  res.forEach((x) => {
    if (plan.length >= 6 || tipos.has(x.nueva.tipo) || (porCat[x.nueva.cat] || 0) >= 2 || (porFam[x.fam] || 0) >= 2) return;
    tipos.add(x.nueva.tipo); porCat[x.nueva.cat] = (porCat[x.nueva.cat] || 0) + 1; porFam[x.fam] = (porFam[x.fam] || 0) + 1; plan.push(x);
  });
  plan.sort((a, b) => b.g - a.g);
  const buenos = base.filter((o) => o.nota >= 8).length;
  return { plan, buenos };
}

const PORQUE = { Arriba: 'Se combina con tus pantalones y zapatos de siempre.', Abajo: 'Funciona con muchas de tus partes de arriba.', Zapatos: 'Cierra bien muchos de tus outfits.', Encima: 'Le da una capa nueva a tus mejores outfits.' };

export function PlanCompras({ visible, onClose, items }) {
  const [fase, setFase] = useState('calc');
  const [r, setR] = useState(null);
  const [comprar, setComprar] = useState(null);
  const [deseos, setDeseos] = useState({});
  const barra = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!visible) return;
    let vivo = true;
    setFase('calc'); setR(null); setDeseos({}); barra.setValue(0);
    setTimeout(() => armarPlan(items, (p) => vivo && Animated.timing(barra, { toValue: p, duration: 150, useNativeDriver: false }).start())
      .then((x) => { if (vivo) { setR(x); setFase('listo'); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); } })
      .catch(() => vivo && setFase('error')), 350);
    return () => { vivo = false; };
  }, [visible]);
  const aDeseos = async (x) => {
    const l = await leer(K_DESEOS, []);
    const id = 'd' + Date.now().toString(36);
    await guardar(K_DESEOS, [{ ...x.nueva, id, fecha: Date.now() }, ...l]);
    setDeseos((d) => ({ ...d, [x.nueva.id]: true }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  const max = r && r.plan.length ? r.plan[0].g : 1;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>Plan de compras</Text></FadeIn>
        <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>Probé muchas prendas en los colores de tu paleta con tu armario. Estas son las que más outfits nuevos te dan, en el orden en que te conviene comprarlas.</Text></FadeIn>
        {fase === 'calc' ? (
          <FadeIn style={[card, { padding: 16, marginTop: 16 }]}>
            <Text style={T.h3}>Probando combinaciones…</Text>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: C.chip, marginTop: 10, overflow: 'hidden' }}>
              <Animated.View style={{ height: 6, borderRadius: 3, backgroundColor: C.accent, width: barra.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
            </View>
          </FadeIn>
        ) : null}
        {fase === 'error' ? <Text style={[T.body, { color: C.bad, marginTop: 16 }]}>No pude calcular el plan. Inténtalo otra vez.</Text> : null}
        {fase === 'listo' && r ? (
          <View>
            <FadeIn style={[card, { padding: 14, marginTop: 16 }]}>
              <Text style={T.small}>Ahora tienes</Text>
              <Text style={T.h2}>{r.buenos >= 30 ? 'Más de 30' : r.buenos} outfits muy buenos</Text>
              <Text style={[T.small, { marginTop: 2 }]}>Con nota de 8 o más.</Text>
            </FadeIn>
            {!r.plan.length ? <Text style={[T.body, { marginTop: 16 }]}>Tu armario ya está muy completo para tu paleta. Agrega más ropa si quieres que busque otra vez.</Text> : null}
            {r.plan.map((x, i) => (
              <FadeIn key={x.nueva.id} delay={i * 110} style={[card, { padding: 14, marginTop: 12, borderColor: i === 0 ? C.accent : C.line, borderWidth: i === 0 ? 1.5 : 1 }]}>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: i === 0 ? C.accent : C.chip, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: i === 0 ? '#FFFFFF' : C.ink, fontWeight: '800' }}>{i + 1}</Text></View>
                  <View style={{ width: 70, height: 70, borderRadius: 16, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}><Prenda tipo={x.nueva.tipo} hex={x.nueva.hex} size={58} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: C.ink, fontSize: 15.5 }}>{x.nueva.nombre} {x.nueva.color ? x.nueva.color.toLowerCase() : ''}</Text>
                    <Text style={{ color: C.accent, fontWeight: '800', marginTop: 2 }}>+{x.g} outfits nuevos</Text>
                    <View style={{ height: 5, borderRadius: 3, backgroundColor: C.chip, marginTop: 6, overflow: 'hidden' }}><View style={{ height: 5, width: `${Math.round((x.g / max) * 100)}%`, backgroundColor: C.accent, borderRadius: 3 }} /></View>
                  </View>
                </View>
                <Text style={[T.small, { marginTop: 8 }]}>{PORQUE[x.nueva.cat]} Es de tu paleta y no tienes nada parecido.</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                  <Button title="Dónde comprarlo" onPress={() => setComprar(x.nueva)} style={{ flex: 1, paddingHorizontal: 8 }} />
                  <Button title={deseos[x.nueva.id] ? 'En tu lista' : 'A mis deseos'} kind="light" disabled={!!deseos[x.nueva.id]} onPress={() => aDeseos(x)} style={{ flex: 1, paddingHorizontal: 8 }} />
                </View>
              </FadeIn>
            ))}
            {r.plan.length ? <Text style={[T.small, { marginTop: 14 }]}>Un consejo: compra una a la vez y agrégala a tu armario. Así el plan se actualiza con lo que de verdad tienes.</Text> : null}
          </View>
        ) : null}
      </ScrollView>
      <DondeComprar visible={!!comprar} prenda={comprar} onClose={() => setComprar(null)} />
    </Modal>
  );
}
