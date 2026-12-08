// 📈 Tu progreso: nota por semana, colores, estilos y prendas más usadas
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Image, Modal, ScrollView, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { C, T, card } from './theme';
import { FadeIn, Button, Prenda, Text, NotaAnimada, Barra } from './ui';
import { progreso } from './retos';
import { valorArmario, comodines } from './cuidado';
import { tipoDe } from './armario';
import { setPantalla } from './contexto';

const AnimPath = Animated.createAnimatedComponent(Path);

function Grafica({ semanas }) {
  const W = 320, H = 150, pad = 26;
  const pts = semanas.map((s, i) => ({ x: pad + (i * (W - pad * 2)) / (semanas.length - 1), y: s.nota == null ? null : H - 20 - ((s.nota - 5) / 5) * (H - 40), s }));
  const conDato = pts.filter((p) => p.y != null);
  const d = conDato.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { v.setValue(0); Animated.timing(v, { toValue: 1, duration: 1200, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [d]);
  return (
    <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
      {[6, 8, 10].map((n) => { const y = H - 20 - ((n - 5) / 5) * (H - 40); return [<Line key={'l' + n} x1={pad} x2={W - 8} y1={y} y2={y} stroke={C.line} strokeDasharray="3 4" />, <SvgText key={'t' + n} x={4} y={y + 4} fontSize={10} fill={C.muted}>{n}</SvgText>]; })}
      {conDato.length > 1 ? <AnimPath d={d} stroke={C.accent} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1000" strokeDashoffset={v.interpolate({ inputRange: [0, 1], outputRange: [1000, 0] })} /> : null}
      {conDato.map((p, i) => <Circle key={i} cx={p.x} cy={p.y} r={5} fill={C.card} stroke={C.accent} strokeWidth={2.5} />)}
      {pts.map((p, i) => <SvgText key={'e' + i} x={p.x} y={H - 4} fontSize={9} fill={C.muted} textAnchor="middle">{p.s.etiqueta}</SvgText>)}
    </Svg>
  );
}

function Mini({ it }) {
  if (it.uri) return <Image source={{ uri: it.uri }} style={{ width: 44, height: 50, borderRadius: 8 }} />;
  return <View style={{ width: 44, height: 50, borderRadius: 8, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}><Prenda tipo={tipoDe(it)} hex={it.hex} size={40} /></View>;
}

export default function Progreso({ visible, onClose, items, diario }) {
  const p = useMemo(() => (visible ? progreso(items, diario) : null), [visible, items, diario]);
  const v = useMemo(() => (visible ? valorArmario(items, diario) : null), [visible, items, diario]);
  const com = useMemo(() => (visible ? comodines(items).filter((x) => x.n > 0).slice(0, 5) : []), [visible, items]);
  useEffect(() => { if (visible && p) setPantalla('Armario › Mi progreso', `Nota promedio ${p.promedio}, ${p.total} outfits anotados. Estilos: ${JSON.stringify(p.estilos)}`); }, [visible]);
  if (!p) return null;
  const maxC = Math.max(1, ...p.colores.map((c) => c.n));
  const totEst = Math.max(1, Object.values(p.estilos).reduce((s, x) => s + x, 0));
  const ult = p.semanas.filter((s) => s.nota != null);
  const tendencia = ult.length >= 2 ? Math.round((ult[ult.length - 1].nota - ult[0].nota) * 10) / 10 : null;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>📈 Mi progreso</Text>
        {!p.total ? <Text style={[T.body, { marginTop: 10 }]}>Todavía no hay datos. Cada vez que toques "✅ Me lo pongo hoy", tu progreso crece aquí.</Text> : null}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          {[['Nota promedio', p.promedio, '/10'], ['Outfits', p.total, ''], ['Sin estrenar', p.sinUsar, '']].map(([t, v, suf], i) => (
            <FadeIn key={t} delay={i * 80} style={[card, { flex: 1, padding: 12, alignItems: 'center' }]}>
              <NotaAnimada nota={v || 0} sufijo={suf} style={{ fontSize: 24, fontWeight: '800', color: C.ink }} />
              <Text style={{ fontSize: 11, color: C.muted, textAlign: 'center' }}>{t}</Text>
            </FadeIn>
          ))}
        </View>
        <FadeIn delay={200} style={[card, { padding: 14, marginTop: 14 }]}>
          <Text style={T.h3}>⭐ Tu nota por semana</Text>
          {tendencia != null ? <Text style={{ color: tendencia >= 0 ? C.good : C.bad, fontWeight: '700', marginTop: 2 }}>{tendencia >= 0 ? `▲ Subiste ${tendencia} puntos. ¡Vas mejorando!` : `▼ Bajaste ${-tendencia}. Revisa los consejos de tus outfits.`}</Text> : <Text style={T.small}>Anota tus outfits varias semanas para ver la línea.</Text>}
          <Grafica semanas={p.semanas} />
        </FadeIn>
        {p.colores.length ? (
          <FadeIn delay={280} style={[card, { padding: 14, marginTop: 14 }]}>
            <Text style={T.h3}>🎨 Colores que más usas</Text>
            {p.colores.map((c) => (
              <View key={c.nombre} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: c.hex, borderWidth: 1, borderColor: C.line }} />
                <Text style={{ width: 100, fontSize: 12, color: C.ink }} numberOfLines={1}>{c.nombre}</Text>
                <View style={{ flex: 1 }}><Barra valor={c.n / maxC} color={c.hex} /></View>
                <Text style={{ width: 24, fontSize: 12, color: C.muted, textAlign: 'right' }}>{c.n}</Text>
              </View>
            ))}
          </FadeIn>
        ) : null}
        <FadeIn delay={360} style={[card, { padding: 14, marginTop: 14 }]}>
          <Text style={T.h3}>👔 Estilos que usas</Text>
          {Object.entries(p.estilos).map(([k, n]) => (
            <View key={k} style={{ marginTop: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ fontSize: 13, color: C.ink }}>{k}</Text><Text style={{ fontSize: 12, color: C.muted }}>{Math.round((n / totEst) * 100)}%</Text></View>
              <Barra valor={n / totEst} />
            </View>
          ))}
        </FadeIn>
        {com.length ? (
          <FadeIn delay={400} style={[card, { padding: 14, marginTop: 14 }]}>
            <Text style={T.h3}>Tus prendas comodín</Text>
            <Text style={T.small}>Combinan con casi todo tu armario: son tus mejores compras. Cuídalas y, si se gastan, reemplázalas igual.</Text>
            {com.map((x, i) => (
              <View key={x.it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
                <Text style={{ width: 18, fontWeight: '700', color: C.muted }}>{i + 1}</Text>
                <Mini it={x.it} />
                <Text style={{ flex: 1, color: C.ink }} numberOfLines={1}>{x.it.nombre || x.it.color}</Text>
                <Text style={{ color: C.good, fontWeight: '700', fontSize: 12 }}>{x.n} outfits</Text>
              </View>
            ))}
          </FadeIn>
        ) : null}
        {v ? (
          <FadeIn delay={420} style={[card, { padding: 14, marginTop: 14 }]}>
            <Text style={T.h3}>💵 Cuánto vale tu armario</Text>
            {v.con.length ? (
              <>
                <NotaAnimada nota={v.total} prefijo="$" sufijo="" style={{ fontSize: 28, fontWeight: '800', color: C.ink, marginTop: 4 }} />
                <Text style={T.small}>Costo por uso = precio ÷ veces que la usaste. Mientras más bajo, mejor compra.</Text>
                {[...v.con.slice(0, 3).map((x) => ['🏆', x]), ...v.con.slice(-3).reverse().filter((x) => !v.con.slice(0, 3).includes(x)).map((x) => ['💸', x])].map(([i, x]) => (
                  <View key={i + x.it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
                    <Text>{i}</Text>
                    <Mini it={x.it} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: C.ink }} numberOfLines={1}>{x.it.nombre || x.it.color}</Text>
                      <Text style={{ fontSize: 12, color: C.muted }}>${x.precio} · {x.usos} {x.usos === 1 ? 'uso' : 'usos'}</Text>
                    </View>
                    <Text style={{ fontWeight: '700', color: i === '🏆' ? C.good : C.bad }}>${x.porUso.toFixed(2)}/uso</Text>
                  </View>
                ))}
                {v.sinPrecio ? <Text style={[T.small, { marginTop: 8 }]}>{v.sinPrecio} prendas sin precio: tócalas en tu armario y escribe cuánto costaron.</Text> : null}
              </>
            ) : <Text style={[T.small, { marginTop: 4 }]}>Toca una prenda en tu armario y escribe cuánto costó. Aquí verás cuánto vale tu ropa y qué compras valieron la pena.</Text>}
          </FadeIn>
        ) : null}
        {p.top.length ? (
          <FadeIn delay={440} style={[card, { padding: 14, marginTop: 14 }]}>
            <Text style={T.h3}>🏅 Tus prendas favoritas</Text>
            {p.top.map((x, i) => (
              <View key={x.it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
                <Text style={{ width: 18, fontWeight: '700', color: C.muted }}>{i + 1}</Text>
                <Mini it={x.it} />
                <Text style={{ flex: 1, color: C.ink }} numberOfLines={1}>{x.it.nombre || x.it.color}</Text>
                <Text style={{ color: C.muted, fontSize: 12 }}>{x.n} {x.n === 1 ? 'vez' : 'veces'}</Text>
              </View>
            ))}
          </FadeIn>
        ) : null}
      </ScrollView>
    </Modal>
  );
}
