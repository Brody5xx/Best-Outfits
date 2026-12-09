// 🦺 Ropa de trabajo / uniforme: elige tus prendas de trabajo y arma el outfit por capas según el clima
import React, { useEffect, useMemo, useState } from 'react';
import { Modal, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Muneco, Text } from './ui';
import { leer, guardar, queMePongo, disponibles, tipoDe, nombreTipo, baseDe, abrigo, DEBAJO_OK } from './armario';
import { getYo } from './yo';
import { MiniFoto, K_DESEOS } from './Nuevas';

// Qué ocasión usar para el trabajo según "Sobre ti" (código de vestimenta)
export function ocTrabajo(y = getYo()) {
  const c = (y && y.codigo) || '';
  return c === 'Formal' || c === 'Smart casual' ? 'trabajo' : c === 'Casual' ? 'casual' : 'trabajo-campo';
}
const CLIMAS = [
  { k: 'hoy', t: 'Hoy' },
  { k: 'fresco', t: 'Fresco (12°)', temp: 12 },
  { k: 'frio', t: 'Frío (4°)', temp: 4 },
  { k: 'muyfrio', t: 'Mucho frío (-5°)', temp: -5 },
  { k: 'calor', t: 'Calor (30°)', temp: 30, estacion: 'verano' },
  { k: 'lluvia', t: 'Lluvia (10°)', temp: 10, lluvia: true },
  { k: 'nieve', t: 'Nieve (-2°)', temp: -2, nieve: true },
];
const CONSEJO = {
  fresco: 'Una capa ligera que te puedas quitar cuando empieces a moverte.',
  frio: 'Térmica debajo de tu ropa de trabajo y una chaqueta que corte el viento. Gorro y guantes en la mochila.',
  muyfrio: 'Térmica arriba y abajo, capa media, chaqueta acolchada, gorro, cuello de polar y guantes con forro. Medias de lana y repuesto.',
  calor: 'Telas que respiren y colores claros si tu uniforme lo permite. Lleva agua y una gorra si trabajas al sol.',
  lluvia: 'Chaqueta impermeable, botas que no dejen pasar el agua y medias secas de repuesto.',
  nieve: 'Botas con suela antideslizante, chaqueta impermeable y acolchada, y guantes impermeables. Camina despacio en el hielo.',
};
// Lo que conviene tener según el clima (se busca en todo tu armario)
function faltan(items, cl, temp) {
  const d = disponibles(items);
  const hay = (fn) => d.some(fn);
  const l = [];
  if (temp != null && temp < 10) {
    if (!hay((x) => ['termica', 'waffle', 'franelilla', 'manga-larga', 'termica-cuello', 'camiseta-compresion'].includes(tipoDe(x)))) l.push(['Arriba', 'termica', 'Camiseta térmica para debajo del uniforme']);
    if (!hay((x) => x.cat === 'Encima' && abrigo(tipoDe(x)) >= 5)) l.push(['Encima', 'chaqueta-trabajo', 'Chaqueta de trabajo acolchada']);
    if (!hay((x) => baseDe(tipoDe(x)) === 'guantes')) l.push(['Accesorio', 'guantes', 'Guantes de trabajo con forro']);
    if (!hay((x) => baseDe(tipoDe(x)) === 'beanie')) l.push(['Accesorio', 'beanie', 'Gorro de lana fino']);
  }
  if (temp != null && temp < 0 && !hay((x) => tipoDe(x) === 'pantalon-termico')) l.push(['Abajo', 'pantalon-termico', 'Pantalón térmico para debajo']);
  if (temp != null && temp < 0 && !hay((x) => baseDe(tipoDe(x)) === 'bufanda')) l.push(['Accesorio', 'cuello-polar', 'Cuello de polar (no se engancha como la bufanda)']);
  if ((cl.lluvia || cl.nieve) && !hay((x) => x.cat === 'Encima' && ['impermeable', 'parka', 'trench', 'cortavientos'].includes(baseDe(tipoDe(x))))) l.push(['Encima', 'impermeable', 'Chaqueta impermeable']);
  if ((cl.lluvia || cl.nieve) && !hay((x) => x.cat === 'Zapatos' && /^bot/.test(baseDe(tipoDe(x))) && x.tela !== 'gamuza')) l.push(['Zapatos', 'botas-seguridad', 'Botas impermeables de trabajo']);
  return l;
}
export function RopaTrabajo({ visible, onClose, items, diario, onCambiar, onUso }) {
  const [modo, setModo] = useState('outfit');
  const [cl, setCl] = useState(CLIMAS[0]);
  const [hoyT, setHoyT] = useState(null);
  const [vuelta, setVuelta] = useState(0);
  const [deseo, setDeseo] = useState({});
  useEffect(() => { if (visible) { leer('clima:ultimo', null).then((c) => setHoyT(c ? { temp: c.sens ?? c.temp ?? null, lluvia: !!c.lluvia, nieve: !!c.nieve } : null)); setModo(items.some((x) => x.trabajo) ? 'outfit' : 'elegir'); } }, [visible]);
  const trabajo = items.filter((x) => x.trabajo);
  const porCat = ['Arriba', 'Abajo', 'Zapatos', 'Encima', 'Accesorio'].map((c) => [c, trabajo.filter((x) => x.cat === c).length]).filter(([, n]) => n);
  const extra = cl.k === 'hoy' ? { temp: hoyT?.temp ?? null, lluvia: hoyT?.lluvia, nieve: hoyT?.nieve } : { temp: cl.temp, lluvia: !!cl.lluvia, nieve: !!cl.nieve, estacion: cl.estacion };
  const o = useMemo(() => (visible && modo === 'outfit' && items.length >= 3 ? queMePongo(items, ocTrabajo(), null, {}, diario, { ...extra, trabajo: true, _v: vuelta }) : null), [visible, modo, cl, hoyT, vuelta, items]);
  const orden = o ? [
    ...(o.ropa.debajo ? [{ it: o.piezas.find((p) => p.cat === 'Arriba' && DEBAJO_OK.includes(tipoDe(p)) && p.tipo === o.ropa.debajo.tipo) || null, capa: 'Primero, pegada al cuerpo' }] : []),
    { it: o.piezas.find((p) => p.cat === 'Arriba' && !(o.ropa.debajo && p.tipo === o.ropa.debajo.tipo && DEBAJO_OK.includes(tipoDe(p)))), capa: o.ropa.debajo ? 'Encima, tu camisa o suéter de trabajo' : 'Arriba' },
    ...o.piezas.filter((p) => p.cat === 'Encima').map((it) => ({ it, capa: 'Por último, la chaqueta' })),
    ...o.piezas.filter((p) => p.cat === 'Abajo').map((it) => ({ it, capa: 'Pantalón' })),
    ...o.piezas.filter((p) => p.cat === 'Zapatos').map((it) => ({ it, capa: 'Zapatos' })),
    ...(o.accesorios || []).map((a) => ({ it: a.it, capa: a.por })),
  ].filter((c) => c.it) : [];
  const tempMostrar = extra.temp;
  const falta = faltan(items, cl.k === 'hoy' ? { lluvia: hoyT?.lluvia, nieve: hoyT?.nieve } : cl, tempMostrar);
  const aDeseos = async ([cat, tipo, nombre]) => {
    const l = await leer(K_DESEOS, []);
    await guardar(K_DESEOS, [{ id: 'd' + Date.now().toString(36), cat, tipo, nombre, hex: '#3A3A3A', color: '', other: false, fecha: Date.now() }, ...l]);
    setDeseo({ ...deseo, [tipo]: true });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>Ropa de trabajo</Text>
        <View style={{ flexDirection: 'row', backgroundColor: C.chip, borderRadius: 14, padding: 3, marginTop: 12 }}>
          {[['outfit', 'Vestirme para trabajar'], ['elegir', `Mi ropa de trabajo (${trabajo.length})`]].map(([k, t]) => (
            <Press key={k} onPress={() => { Haptics.selectionAsync().catch(() => {}); setModo(k); }} style={{ flex: 1, paddingVertical: 9, borderRadius: 11, alignItems: 'center', backgroundColor: modo === k ? C.ink : 'transparent' }}>
              <Text selectable={false} style={{ fontSize: 13, fontWeight: '700', color: modo === k ? C.bg : C.ink }}>{t}</Text>
            </Press>
          ))}
        </View>

        {modo === 'elegir' ? (
          <>
            <Text style={[T.body, { marginTop: 12 }]}>Toca las prendas que son de tu uniforme o que usas para trabajar. Se marcan con un borde y ya cuentan como ropa de trabajo.</Text>
            {porCat.length ? <Text style={[T.small, { marginTop: 6 }]}>Tienes: {porCat.map(([c, n]) => `${n} de ${c.toLowerCase()}`).join(', ')}.</Text> : null}
            {['Arriba', 'Abajo', 'Zapatos', 'Encima', 'Accesorio'].map((c) => {
              const l = items.filter((x) => x.cat === c);
              if (!l.length) return null;
              return (
                <View key={c} style={{ marginTop: 14 }}>
                  <Text style={T.label}>{c}</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                    {l.map((x) => (
                      <Press key={x.id} onPress={() => { Haptics.selectionAsync().catch(() => {}); onCambiar(x.id, { trabajo: !x.trabajo }); }} style={{ borderRadius: 13, borderWidth: 2.5, borderColor: x.trabajo ? C.accent : 'transparent', padding: 2 }}>
                        <MiniFoto it={x} w={62} h={72} />
                        {x.trabajo ? <View style={{ position: 'absolute', right: 4, top: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>✓</Text></View> : null}
                      </Press>
                    ))}
                  </View>
                </View>
              );
            })}
            {trabajo.length ? <Button title="Listo: armar mi outfit de trabajo" onPress={() => setModo('outfit')} style={{ marginTop: 18 }} /> : null}
          </>
        ) : (
          <>
            {!trabajo.length ? <Text style={[T.body, { marginTop: 12, color: C.warn }]}>Todavía no marcaste tu ropa de trabajo: te armo el outfit con todo tu armario. Toca "Mi ropa de trabajo" para elegirla.</Text> : null}
            <Text style={[T.label, { marginTop: 14 }]}>¿Qué clima?</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>{CLIMAS.map((x) => <Chip key={x.k} label={x.k === 'hoy' && hoyT?.temp != null ? `Hoy (${Math.round(hoyT.temp)}°)` : x.t} active={cl.k === x.k} onPress={() => { Haptics.selectionAsync().catch(() => {}); setCl(x); }} />)}</View>
            {o ? (
              <FadeIn key={cl.k + vuelta} style={[card, { padding: 14, marginTop: 12 }]}>
                <View style={{ alignItems: 'center' }}><Muneco ropa={o.ropa} height={280} /></View>
                <Text style={[T.h3, { marginTop: 8 }]}>Ponte esto, en este orden</Text>
                {orden.map((c, i) => (
                  <FadeIn key={c.it.id + i} delay={i * 80} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
                    <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 13 }}>{i + 1}</Text></View>
                    <MiniFoto it={c.it} w={44} h={50} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '700', color: C.ink }}>{c.it.nombre || nombreTipo(tipoDe(c.it))}{c.it.trabajo ? '' : ''}</Text>
                      <Text style={T.small}>{c.capa}{c.it.trabajo ? ' · de trabajo' : ''}</Text>
                    </View>
                  </FadeIn>
                ))}
                {CONSEJO[cl.k] || (cl.k === 'hoy' && tempMostrar != null) ? <Text style={[T.small, { marginTop: 12 }]}>{CONSEJO[cl.k] || (tempMostrar < 0 ? CONSEJO.muyfrio : tempMostrar < 8 ? CONSEJO.frio : tempMostrar < 16 ? CONSEJO.fresco : tempMostrar >= 27 ? CONSEJO.calor : '')}</Text> : null}
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                  <Button title="Otra combinación" kind="light" onPress={() => { Haptics.selectionAsync().catch(() => {}); setVuelta(vuelta + 1); }} style={{ flex: 1 }} />
                  <Button title="Me lo pongo hoy" onPress={() => { onUso(o.piezas.map((p) => p.id), ocTrabajo()); onClose(); }} style={{ flex: 1 }} />
                </View>
              </FadeIn>
            ) : <Text style={[T.body, { marginTop: 12 }]}>Agrega ropa a tu armario para armar el outfit.</Text>}
            {falta.length ? (
              <FadeIn style={[card, { padding: 14, marginTop: 12 }]}>
                <Text style={T.h3}>Para este clima te falta</Text>
                {falta.map((f) => (
                  <View key={f[1]} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                    <Text style={[T.body, { flex: 1 }]}>{f[2]}</Text>
                    <Press onPress={() => aDeseos(f)} disabled={!!deseo[f[1]]} style={{ backgroundColor: deseo[f[1]] ? C.good : C.chip, borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 }}><Text selectable={false} style={{ fontSize: 12, fontWeight: '700', color: deseo[f[1]] ? C.bg : C.ink }}>{deseo[f[1]] ? 'En deseos' : 'A deseos'}</Text></Press>
                  </View>
                ))}
              </FadeIn>
            ) : null}
          </>
        )}
      </ScrollView>
    </Modal>
  );
}
