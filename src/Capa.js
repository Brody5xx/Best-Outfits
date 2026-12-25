// ¿Qué abrigo le pongo? Eliges tu outfit y te dice qué chaqueta, abrigo o suéter de tu armario le queda mejor
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { Button, Chip, FadeIn, Press, Text, Muneco, NotaAnimada } from './ui';
import { leer, tipoDe, nombreTipo, paraVestir, revisar, abrigo, climaTemp, baseDe, KEY_DIARIO, hoyStr, det } from './armario';
import { ropaDeIds } from './retos';
import { Fila } from './Nuevas';
import { FotoEstudio, familia } from './Catalogo';
import { elegirCapa } from './ia';
import { hsl } from './estiloReglas';

const LLUVIA = ['impermeable', 'parka', 'trench', 'anorak', 'chaqueta-encerada'];
const NOMBRE_FAM = { negro: 'negro', gris: 'gris', blanco: 'blanco', marino: 'azul marino', azul: 'azul', crema: 'crema', tierra: 'café', verde: 'verde', mostaza: 'mostaza', burdeos: 'burdeos', rojo: 'rojo', morado: 'morado' };
const nombreDe = (x) => x.nombre || nombreTipo(tipoDe(x));

// Puntúa cada capa con las reglas de estilo, el clima y los colores
export function rankingCapas(ids, items, clima) {
  const byId = Object.fromEntries(items.map((x) => [x.id, x]));
  const base = ropaDeIds(ids.filter((id) => byId[id] && byId[id].cat !== 'Encima'), byId);
  if (!base) return null;
  const conTrabajo = base.piezas.some((x) => x.trabajo);
  const capas = paraVestir(items, conTrabajo).filter((x) => x.cat === 'Encima');
  const sens = clima ? clima.sens ?? clima.temp : null;
  const tc = climaTemp(sens);
  const calor = base.piezas.reduce((s, x) => s + abrigo(tipoDe(x)), 0);
  const notaBase = revisar(base.r).nota;
  const lista = capas.map((e) => {
    const o = ropaDeIds([...base.piezas.map((x) => x.id), e.id], byId);
    const rev = revisar(o.r);
    const t = tipoDe(e);
    let s = rev.nota * 1.4;
    const total = calor + abrigo(t);
    const why = [];
    if (tc) {
      const [lo, hi] = tc.meta;
      if (total < lo) { s -= (lo - total) * 0.9; why.push({ ok: false, t: `Para ${sens}° puede quedarte corta: ponte algo más abrigado debajo.` }); }
      else if (total > hi + 2) { s -= (total - hi) * 0.7; why.push({ ok: false, t: `Con ${sens}° puede darte calor.` }); }
      else why.push({ ok: true, t: `Abriga lo justo para ${sens}°.` });
    }
    if (clima && (clima.lluvia || clima.nieve)) {
      if (LLUVIA.includes(baseDe(t))) { s += 2.5; why.push({ ok: true, t: clima.nieve ? 'Te protege de la nieve.' : 'Te protege de la lluvia.' }); }
      else if (['blazer', 'blazer-lino', 'cardigan', 'overshirt'].includes(baseDe(t))) { s -= 1.5; why.push({ ok: false, t: 'Con lluvia se moja rápido.' }); }
    }
    const fe = familia(e.hex);
    const zap = base.z, arr = base.a;
    if (zap && familia(zap.hex) === fe) { s += 0.8; why.push({ ok: true, t: `Su color (${NOMBRE_FAM[fe]}) repite el de tus zapatos y une todo el outfit.` }); }
    else if (arr && Math.abs(hsl(e.hex).l - hsl(arr.hex).l) > 0.28) why.push({ ok: true, t: 'Hace buen contraste con la parte de arriba, así se nota cada capa.' });
    else if (arr && familia(arr.hex) === fe) { s -= 0.4; why.push({ ok: false, t: 'Es casi del mismo color que la parte de arriba: se pierde un poco.' }); }
    const mal = rev.reglas.find((x) => !x.ok);
    if (mal) why.push({ ok: false, t: mal.mal });
    if (rev.nota > notaBase) why.push({ ok: true, t: `Sube la nota del outfit de ${notaBase} a ${rev.nota}.` });
    return { e, o, rev, s, why: why.slice(0, 4) };
  }).sort((a, b) => b.s - a.s);
  const sinCapa = tc && !tc.capa && calor >= tc.meta[0];
  return { base, lista, tc, sens, notaBase, sinCapa };
}

export function QueAbrigo({ visible, onClose, items, onUso, inicial }) {
  const disp = useMemo(() => paraVestir(items, true), [items]);
  const de = (c) => disp.filter((x) => x.cat === c);
  const [sel, setSel] = useState({});
  const [modo, setModo] = useState('elegir');
  const [diarioHoy, setDiarioHoy] = useState(null);
  const [clima, setClima] = useState(null);
  const [ia, setIa] = useState(null);
  const [pensando, setPensando] = useState(false);
  const [listo, setListo] = useState(false);
  const byId = useMemo(() => Object.fromEntries(items.map((x) => [x.id, x])), [items]);
  const desdeIds = (ids) => {
    const n = { Arriba: null, Abajo: null, Zapatos: null, Debajo: null };
    ids.map((id) => byId[id]).filter(Boolean).forEach((x) => { if (x.cat === 'Arriba') { if (n.Arriba) n.Debajo = x.id; else n.Arriba = x.id; } else if (n[x.cat] === null) n[x.cat] = x.id; });
    return n;
  };
  useEffect(() => {
    if (!visible) return;
    setIa(null); setListo(false);
    leer('clima:ultimo', null).then((c) => setClima(c && Date.now() - c.fecha < 12 * 3600000 ? c : null));
    leer(KEY_DIARIO, []).then((d) => {
      const h = (d || []).find((x) => x.fecha === hoyStr());
      setDiarioHoy(h || null);
      if (inicial && inicial.length) { setSel(desdeIds(inicial)); setModo('elegir'); setListo(true); }
      else if (h) { setSel(desdeIds(h.ids)); setModo('hoy'); setListo(true); }
      else { const p = (c) => (de(c)[0] || {}).id || null; setSel({ Arriba: p('Arriba'), Abajo: p('Abajo'), Zapatos: p('Zapatos'), Debajo: null }); setModo('elegir'); }
    });
  }, [visible]);
  const ids = ['Arriba', 'Debajo', 'Abajo', 'Zapatos'].map((c) => sel[c]).filter(Boolean);
  const res = useMemo(() => { try { return rankingCapas(ids, items, clima); } catch (e) { return null; } }, [ids.join(','), items, clima]);
  const top = res ? res.lista.slice(0, 3) : [];
  const capasTodas = paraVestir(items, true).filter((x) => x.cat === 'Encima');
  const preguntarIA = async () => {
    if (!res) return;
    setPensando(true); setIa(null);
    try {
      const d = (x) => `${nombreDe(x)} (${nombreTipo(tipoDe(x))}, color ${x.color || x.hex}${det(x).tela ? ', tela ' + det(x).tela : ''})`;
      const outfit = res.base.piezas.map(d).join(' + ');
      const ops = res.lista.slice(0, 12).map((x) => `${x.e.id}: ${d(x.e)}`).join('\n');
      const ctx = res.sens != null ? `Hoy hace ${res.sens}°C de sensación${clima?.lluvia ? ' y llueve' : ''}${clima?.nieve ? ' y nieva' : ''}.` : '';
      const r = await elegirCapa(outfit, ops, ctx);
      setIa(r);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) { setIa({ error: e.message || 'La IA no contestó.' }); }
    setPensando(false);
  };
  const ponerme = (e) => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); onUso && onUso([...ids, ...(e ? [e.id] : [])]); onClose(); };
  const iaCapa = ia && ia.id ? byId[ia.id] : null;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>¿Qué abrigo le pongo?</Text></FadeIn>
        <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>Elige tu outfit y te digo qué chaqueta, abrigo o capa de tu armario le queda mejor{res && res.sens != null ? ` con los ${res.sens}° de hoy` : ''}.</Text></FadeIn>

        {!capasTodas.length ? (
          <FadeIn style={[card, { padding: 16, marginTop: 16 }]}>
            <Text style={T.h3}>Todavía no tienes capas</Text>
            <Text style={[T.small, { marginTop: 4 }]}>Agrega a tu armario tus chaquetas, abrigos, blazers o cárdigans en la sección "Encima" y aquí te digo cuál va mejor.</Text>
          </FadeIn>
        ) : null}

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 }}>
          {diarioHoy ? <Chip label="Lo que anoté hoy" active={modo === 'hoy'} onPress={() => { setModo('hoy'); setSel(desdeIds(diarioHoy.ids)); setIa(null); setListo(true); }} /> : null}
          <Chip label="Elegir prendas" active={modo === 'elegir'} onPress={() => { setModo('elegir'); setListo(false); setIa(null); }} />
        </View>

        {modo === 'elegir' && !listo ? (
          <FadeIn>
            <Fila titulo="ARRIBA" lista={de('Arriba')} sel={sel.Arriba} onSel={(id) => { setSel({ ...sel, Arriba: id }); setIa(null); }} />
            <Fila titulo="DEBAJO (OPCIONAL)" lista={de('Arriba').filter((x) => x.id !== sel.Arriba)} sel={sel.Debajo} onSel={(id) => { setSel({ ...sel, Debajo: id }); setIa(null); }} opcional />
            <Fila titulo="ABAJO" lista={de('Abajo')} sel={sel.Abajo} onSel={(id) => { setSel({ ...sel, Abajo: id }); setIa(null); }} />
            <Fila titulo="ZAPATOS" lista={de('Zapatos')} sel={sel.Zapatos} onSel={(id) => { setSel({ ...sel, Zapatos: id }); setIa(null); }} />
            <Button title="Ver qué abrigo le queda" onPress={() => { setListo(true); Haptics.selectionAsync().catch(() => {}); }} style={{ marginTop: 16 }} disabled={!res} />
            {!res ? <Text style={[T.small, { marginTop: 6 }]}>Elige arriba, abajo y zapatos.</Text> : null}
          </FadeIn>
        ) : null}

        {listo && res ? (
          <View>
            <FadeIn style={[card, { padding: 14, marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
              <View style={{ flexDirection: 'row' }}>
                {res.base.piezas.slice(0, 4).map((x, k) => <View key={x.id} style={{ marginLeft: k ? -12 : 0, borderRadius: 12, borderWidth: 2, borderColor: C.card }}><FotoEstudio it={x} w={46} h={54} r={10} /></View>)}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: C.ink }}>Tu outfit</Text>
                <Text style={T.small} numberOfLines={2}>{res.base.piezas.map(nombreDe).join(' + ')}</Text>
              </View>
              {modo === 'elegir' ? <Press onPress={() => setListo(false)}><Text selectable={false} style={{ color: C.accent, fontWeight: '700' }}>Cambiar</Text></Press> : null}
            </FadeIn>

            {res.tc ? (
              <FadeIn delay={60}><Text style={[T.small, { marginTop: 10 }]}>{res.tc.t} hoy ({res.sens}°). {res.sinCapa ? 'Con este clima no necesitas capa, pero si quieres una, estas son las que mejor quedan.' : res.tc.fuerte ? 'Hoy sí necesitas una buena capa.' : ''}</Text></FadeIn>
            ) : (
              <FadeIn delay={60}><Text style={[T.small, { marginTop: 10 }]}>No sé el clima de hoy: abre "Hoy" en tu Armario una vez y también lo tendré en cuenta.</Text></FadeIn>
            )}

            {top.map((x, i) => (
              <FadeIn key={x.e.id + i} delay={120 + i * 110} style={[card, { padding: 14, marginTop: 14, borderColor: i === 0 ? C.accent : C.line, borderWidth: i === 0 ? 1.5 : 1 }]}>
                {i === 0 ? <View style={{ alignSelf: 'flex-start', backgroundColor: C.accent, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10, marginBottom: 10 }}><Text selectable={false} style={{ color: '#FFFFFF', fontSize: 11.5, fontWeight: '700' }}>La que mejor queda</Text></View> : null}
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  {i === 0 ? <Muneco ropa={x.o.r} height={170} /> : <FotoEstudio it={x.e} w={74} h={86} r={14} />}
                  <View style={{ flex: 1 }}>
                    {i === 0 ? <FotoEstudio it={x.e} w={60} h={70} r={12} /> : null}
                    <Text style={{ fontWeight: '700', color: C.ink, fontSize: 16, marginTop: i === 0 ? 8 : 0 }}>{nombreDe(x.e)}</Text>
                    <NotaAnimada nota={x.rev.nota} style={{ fontSize: i === 0 ? 26 : 20 }} />
                  </View>
                </View>
                {x.why.map((w, k) => <Text key={k} style={[T.small, { marginTop: 6, color: w.ok ? C.soft : C.bad }]}>{w.ok ? '✓ ' : '✕ '}{w.t}</Text>)}
                <Button title={i === 0 ? 'Me pongo esta' : 'Mejor esta'} kind={i === 0 ? 'dark' : 'light'} onPress={() => ponerme(x.e)} style={{ marginTop: 12 }} />
              </FadeIn>
            ))}

            {res.sinCapa ? <Button title="Hoy voy sin capa" kind="light" onPress={() => ponerme(null)} style={{ marginTop: 12 }} /> : null}

            {top.length ? (
              <FadeIn delay={480} style={[card, { padding: 14, marginTop: 16 }]}>
                <Text style={T.h3}>Pregúntale a la IA</Text>
                <Text style={[T.small, { marginTop: 4 }]}>Mira tu outfit, todas tus capas y el clima, y te da su opinión de estilista.</Text>
                {pensando ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}><ActivityIndicator color={C.accent} /><Text style={T.small}>Pensando…</Text></View> : null}
                {ia && ia.error ? <Text style={[T.small, { color: C.bad, marginTop: 10 }]}>{ia.error}</Text> : null}
                {ia && !ia.error ? (
                  <FadeIn style={{ marginTop: 12 }}>
                    {iaCapa ? (
                      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                        <FotoEstudio it={iaCapa} w={64} h={74} r={12} />
                        <View style={{ flex: 1 }}><Text style={{ fontWeight: '700', color: C.ink, fontSize: 15 }}>{nombreDe(iaCapa)}</Text>{ia.segunda && byId[ia.segunda] ? <Text style={T.small}>Segunda opción: {nombreDe(byId[ia.segunda])}</Text> : null}</View>
                      </View>
                    ) : <Text style={{ fontWeight: '700', color: C.ink }}>Hoy no hace falta capa.</Text>}
                    {ia.porque ? <Text style={[T.body, { marginTop: 8 }]}>{ia.porque}</Text> : null}
                    {ia.consejo ? <Text style={[T.small, { marginTop: 6, color: C.soft }]}>Consejo: {ia.consejo}</Text> : null}
                    {iaCapa ? <Button title="Me pongo la que dijo la IA" onPress={() => ponerme(iaCapa)} style={{ marginTop: 12 }} /> : null}
                  </FadeIn>
                ) : null}
                {!pensando ? <Button title={ia ? 'Preguntar otra vez' : 'Preguntarle a la IA'} kind={ia ? 'light' : 'dark'} onPress={preguntarIA} style={{ marginTop: 12 }} /> : null}
              </FadeIn>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </Modal>
  );
}
