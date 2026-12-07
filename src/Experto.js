// 🪞 Antes de salir · 📏 Cómo me queda · 😎 Mi cara (gafas, barba, pelo, reloj)
import React, { useEffect, useState } from 'react';
import { Image, Modal, ScrollView, View } from 'react-native';
import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Button, Press, Muneco, Text, Reglas, MediasLinea, NotaAnimada } from './ui';
import { tomarFoto, achicar, guardarFoto } from './fotos';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { anotar } from './logros';
import { analizarExperto, SIN_CLAVE } from './ia';
import { revisar, TIPOS, POR_DENTRO } from './armario';
import { leerYo, textoYo, nombreEstilista, guardarYo } from './yo';
import ClaveIA from './ClaveIA';
import { verImagen } from './Visor';
import { setPantalla } from './contexto';
import { esMujer } from './estado';

const INFO = {
  espejo: { t: '🪞 Antes de salir', d: 'Tómate una foto en el espejo con el outfit puesto (de cuerpo entero). Te reviso todo: colores, talla, largo del pantalón, camisa por dentro o por fuera, medias, accesorios, pelo y barba.', cam: 'camara' },
  ajuste: { t: '📏 ¿Cómo me queda?', d: 'Foto de cuerpo entero, de frente, con buena luz y la ropa que quieras revisar. Te digo zona por zona si te queda grande, pequeña o perfecta, y qué arreglar.', cam: 'camara' },
  cuerpo: { t: '🧍 Mi tipo de cuerpo', d: 'Foto de cuerpo entero, de frente, con ropa ajustada (o la que uses normal) y brazos a los lados. Te digo tu tipo de cuerpo y qué cortes te favorecen más.', cam: 'camara' },
  cara: { t: '😎 Gafas, pelo, barba o maquillaje y reloj', d: 'Tómate una selfie de frente, con el pelo hacia atrás si puedes y buena luz. Veo la forma de tu cara y te digo qué gafas, barba, corte de pelo y reloj te quedan.', cam: 'selfie' },
};

// Dibujitos de gafas
function Gafas({ forma, mal }) {
  const f = (forma || '').toLowerCase();
  const col = mal ? C.bad : '#5A3A22';
  const lente = (x) => {
    if (f.includes('redond')) return <Circle cx={x} cy={22} r={13} />;
    if (f.includes('oval')) return <Ellipse cx={x} cy={22} rx={15} ry={11} />;
    if (f.includes('aviad')) return <Path d={`M${x - 15} 14 Q${x} 10 ${x + 15} 14 Q${x + 15} 34 ${x} 35 Q${x - 15} 34 ${x - 15} 14 Z`} />;
    if (f.includes('cuadr')) return <Rect x={x - 14} y={9} width={28} height={26} rx={4} />;
    if (f.includes('rect')) return <Rect x={x - 16} y={12} width={32} height={20} rx={4} />;
    if (f.includes('panto')) return <Path d={`M${x - 14} 12 L${x + 14} 12 Q${x + 15} 34 ${x} 35 Q${x - 15} 34 ${x - 14} 12 Z`} />;
    if (f.includes('club')) return <Path d={`M${x - 15} 12 L${x + 15} 12 L${x + 14} 24 Q${x} 38 ${x - 14} 24 Z`} />;
    return <Path d={`M${x - 16} 11 L${x + 16} 13 Q${x + 14} 33 ${x} 33 Q${x - 14} 33 ${x - 16} 11 Z`} />; // wayfarer
  };
  return (
    <View style={{ alignItems: 'center', width: 96 }}>
      <Svg width={92} height={44} viewBox="0 0 92 44">
        <Path d="M2 14 L12 16 M90 14 L80 16 M38 20 Q46 15 54 20" stroke={col} strokeWidth={2.5} fill="none" />
        {[27, 65].map((x) => React.cloneElement(lente(x), { key: x, fill: '#C9A26B33', stroke: col, strokeWidth: f.includes('club') ? 3.5 : 2.5 }))}
        {mal ? <Line x1={8} y1={40} x2={84} y2={4} stroke={C.bad} strokeWidth={3} /> : null}
      </Svg>
      <Text style={{ fontSize: 12, color: mal ? C.bad : C.ink, textAlign: 'center', fontWeight: '600' }}>{forma}</Text>
    </View>
  );
}

const K_HIST = 'espejo:historial';
const fechaCorta = (t) => { const d = new Date(t); return `${d.getDate()}/${d.getMonth() + 1}/${String(d.getFullYear()).slice(2)}`; };

// 📸 Antes y después
function Evolucion({ hist }) {
  if (!hist.length) return null;
  const primero = hist[hist.length - 1], ultimo = hist[0];
  const dif = hist.length > 1 ? Math.round((ultimo.nota - primero.nota) * 10) / 10 : null;
  const Foto = ({ x, t }) => (
    <Press onPress={() => verImagen({ uri: x.uri }, `${t} · ${fechaCorta(x.fecha)}`)} style={{ flex: 1, alignItems: 'center' }}>
      <Text style={T.label}>{t}</Text>
      <Image source={{ uri: x.uri }} style={{ width: '100%', height: 190, borderRadius: 14, marginTop: 4 }} />
      <Text style={{ fontWeight: '800', fontSize: 18, color: C.ink, marginTop: 4 }}>{x.nota}/10</Text>
      <Text style={T.small}>{fechaCorta(x.fecha)}</Text>
    </Press>
  );
  return (
    <FadeIn style={[card, { padding: 14, marginTop: 14 }]}>
      <Text style={T.h3}>📸 Antes y después</Text>
      {hist.length > 1 ? (
        <>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}><Foto x={primero} t="ANTES" /><Foto x={ultimo} t="AHORA" /></View>
          <Text style={{ textAlign: 'center', marginTop: 8, fontWeight: '700', color: dif >= 0 ? C.good : C.bad }}>{dif > 0 ? `▲ Subiste ${dif} puntos desde tu primera foto 💪` : dif === 0 ? 'Misma nota que al principio: ¡sigue así!' : `▼ ${-dif} puntos menos que la primera. ¡Tú puedes!`}</Text>
        </>
      ) : <Text style={[T.small, { marginTop: 4 }]}>Esta es tu primera foto. Cada vez que uses "Antes de salir" se guarda aquí para que veas cómo mejoras.</Text>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
        {hist.map((x) => (
          <Press key={x.id} onPress={() => verImagen({ uri: x.uri }, `${fechaCorta(x.fecha)} · ${x.nota}/10`)} style={{ marginRight: 8, alignItems: 'center' }}>
            <Image source={{ uri: x.uri }} style={{ width: 60, height: 80, borderRadius: 8 }} />
            <Text style={{ fontSize: 11, color: C.muted }}>{x.nota}</Text>
          </Press>
        ))}
      </ScrollView>
    </FadeIn>
  );
}

const ESTADO = { bien: ['✓', 'good'], grande: ['↔ Grande', 'warn'], 'pequeño': ['↔ Pequeño', 'warn'], largo: ['↕ Largo', 'warn'], corto: ['↕ Corto', 'warn'] };

export default function Experto({ modo, onClose }) {
  const [uri, setUri] = useState(null);
  const [r, setR] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [err, setErr] = useState('');
  const [sinClave, setSinClave] = useState(false);
  const info = INFO[modo] || INFO.espejo;
  const [hist, setHist] = useState([]);
  useEffect(() => { if (modo === 'espejo') AsyncStorage.getItem(K_HIST).then((t) => setHist(t ? JSON.parse(t) : [])).catch(() => {}); }, [modo]);
  useEffect(() => { setUri(null); setR(null); setErr(''); }, [modo]);
  useEffect(() => { if (modo) setPantalla(`IA › ${info.t}`, r ? JSON.stringify(r).slice(0, 900) : 'Esperando foto'); }, [modo, r]);

  const foto = async (desde) => {
    const u = await tomarFoto(desde);
    if (!u) return;
    setUri(u); setR(null); setErr(''); setCargando(true);
    try {
      const b = (await achicar(u, modo === 'cara' ? 640 : 768, true)).base64;
      const yo = await leerYo();
      const d = await analizarExperto(b, modo, textoYo(yo));
      if (modo === 'espejo' && Array.isArray(d.prendas)) {
        const ok = Object.values(TIPOS).flat().map(([k]) => k);
        const p = (parte) => d.prendas.find((x) => x.parte === parte && /^#[0-9a-f]{6}$/i.test(x.hex || ''));
        const a = p('arriba'), b2 = p('abajo'), z = p('zapatos'), e = p('encima');
        if (a && b2 && z) {
          const ropa = { arriba: { tipo: ok.includes(a.tipo) ? a.tipo : 'camiseta', hex: a.hex }, abajo: { tipo: ok.includes(b2.tipo) ? b2.tipo : 'chino', hex: b2.hex }, zapatos: { tipo: ok.includes(z.tipo) ? z.tipo : 'tenis', hex: z.hex } };
          if (e) ropa.encima = { tipo: ok.includes(e.tipo) ? e.tipo : 'overshirt', hex: e.hex };
          const rev = revisar(ropa);
          ropa.medias = rev.medias;
          d.ropa = ropa; d.rev = rev;
        }
      }
      setR(d);
      if (modo === 'cuerpo' && d.tipo) {
        const y2 = await leerYo();
        await guardarYo({ ...y2, cuerpoTipo: d.tipo, cuerpoTips: [d.objetivo, d.cortes?.arriba, d.cortes?.abajo, d.proporcion].filter(Boolean).join(' | ') });
      }
      if (modo === 'espejo' && d.nota != null) {
        try {
          const id = 'espejo-' + Date.now();
          const guardada = await guardarFoto(u, id);
          const n = [{ id, uri: guardada, nota: Math.round(Number(d.nota) * 10) / 10, fecha: Date.now(), resumen: d.resumen || '' }, ...hist].slice(0, 60);
          setHist(n); await AsyncStorage.setItem(K_HIST, JSON.stringify(n));
          anotar({ espejo: 1 });
        } catch (e) {}
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      if (e.message === SIN_CLAVE) setSinClave(true); else setErr(e.message || 'Algo salió mal.');
    } finally { setCargando(false); }
  };

  const nota = r?.nota != null ? Math.round(Number(r.nota) * 10) / 10 : null;
  return (
    <Modal visible={!!modo} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>{info.t}</Text>
        <Text style={[T.body, { marginTop: 6 }]}>{info.d}</Text>
        {sinClave ? <ClaveIA onListo={() => setSinClave(false)} /> : null}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button title={modo === 'cara' ? '🤳 Selfie' : '📷 Cámara'} onPress={() => foto(info.cam)} disabled={cargando} style={{ flex: 1 }} />
          <Button title="🖼️ Galería" kind="light" onPress={() => foto('galeria')} disabled={cargando} style={{ flex: 1 }} />
        </View>
        {uri ? (
          <Press onPress={() => verImagen({ uri }, 'Tu foto')} style={{ alignSelf: 'center', marginTop: 14 }}>
            <Image source={{ uri }} style={{ width: 160, height: modo === 'cara' ? 180 : 240, borderRadius: 14 }} />
          </Press>
        ) : null}
        {cargando ? <Text style={[T.body, { textAlign: 'center', marginTop: 14 }]}>{nombreEstilista()} está mirando tu foto con lupa… 🔍</Text> : null}
        {err ? <Text style={{ color: C.bad, fontWeight: '600', marginTop: 12 }}>{err}</Text> : null}

        {r && modo === 'espejo' ? (
          <FadeIn>
            <View style={[card, { padding: 16, marginTop: 14, backgroundColor: C.panel, borderColor: C.panel }]}>
              {nota != null ? <NotaAnimada nota={nota} style={{ color: C.panelText, fontSize: 40, fontWeight: '800' }} /> : null}
              <Text style={{ color: C.panelText, fontSize: 15, lineHeight: 22 }}>{r.resumen}</Text>
              {r.arreglo ? <Text style={{ color: C.panelText, fontWeight: '700', marginTop: 10 }}>👉 {r.arreglo}</Text> : null}
            </View>
            {(r.checklist || []).map((x, i) => (
              <FadeIn key={i} delay={i * 50} style={[card, { padding: 12, marginTop: 8, flexDirection: 'row', gap: 10 }]}>
                <Text style={{ fontSize: 18, color: x.ok ? C.good : C.bad }}>{x.ok ? '✓' : '✕'}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', color: C.ink }}>{x.punto}</Text>
                  <Text style={{ fontSize: 13, color: C.muted, lineHeight: 19 }}>{x.consejo}</Text>
                </View>
              </FadeIn>
            ))}
            {r.ropa ? (
              <View style={[card, { padding: 14, marginTop: 12 }]}>
                <Text style={T.h3}>🎨 Revisión de colores de la app</Text>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                  <Muneco ropa={{ ...r.ropa, dentro: POR_DENTRO.includes(r.ropa.arriba.tipo) }} height={150} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: C.ink }}>Nota de colores: {r.rev.nota}/10</Text>
                    <Reglas rev={r.rev} />
                  </View>
                </View>
                <MediasLinea m={r.rev.medias} />
              </View>
            ) : null}
            {r.accesorio ? <View style={[card, { padding: 12, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={{ color: C.ink }}>💎 {r.accesorio}</Text></View> : null}
          </FadeIn>
        ) : null}

        {modo === 'espejo' && !cargando ? <Evolucion hist={hist} /> : null}

        {r && modo === 'ajuste' ? (
          <FadeIn>
            <View style={[card, { padding: 16, marginTop: 14, backgroundColor: C.panel, borderColor: C.panel }]}>
              <Text style={{ color: C.panelText, fontSize: 15, lineHeight: 22 }}>{r.resumen}</Text>
              {r.talla ? <Text style={{ color: C.panelText, fontWeight: '700', marginTop: 8 }}>🏷️ Busca: {r.talla}</Text> : null}
            </View>
            {(r.zonas || []).map((z, i) => {
              const e = ESTADO[(z.estado || '').toLowerCase()] || ['•', 'muted'];
              return (
                <FadeIn key={i} delay={i * 50} style={[card, { padding: 12, marginTop: 8 }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ fontWeight: '700', color: C.ink }}>{z.zona}</Text>
                    <Text style={{ fontWeight: '700', color: C[e[1]] || C.muted }}>{e[0] === '✓' ? '✓ Bien' : e[0]}</Text>
                  </View>
                  <Text style={{ fontSize: 13, color: C.muted, lineHeight: 19, marginTop: 2 }}>{z.consejo}</Text>
                </FadeIn>
              );
            })}
            {r.sastre ? <View style={[card, { padding: 12, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={{ color: C.ink }}>✂️ Sastre: {r.sastre}</Text></View> : null}
            {(r.tips || []).map((t, i) => <Text key={i} style={[T.small, { marginTop: 6 }]}>💡 {t}</Text>)}
          </FadeIn>
        ) : null}

        {r && modo === 'cuerpo' ? (
          <FadeIn>
            <View style={[card, { padding: 16, marginTop: 14, backgroundColor: C.panel, borderColor: C.panel }]}>
              <Text style={{ color: C.panelMuted, fontSize: 12, fontWeight: '700' }}>TU TIPO DE CUERPO</Text>
              <Text style={{ color: C.panelText, fontSize: 26, fontWeight: '800', textTransform: 'capitalize' }}>{r.tipo}</Text>
              <Text style={{ color: C.panelText, fontSize: 14, lineHeight: 20 }}>{r.porque}</Text>
              {r.objetivo ? <Text style={{ color: C.panelText, fontWeight: '700', marginTop: 8 }}>🎯 {r.objetivo}</Text> : null}
            </View>
            {r.cortes ? (
              <View style={[card, { padding: 14, marginTop: 12 }]}>
                <Text style={T.h3}>✂️ Tus cortes ideales</Text>
                {[['👕 Arriba', r.cortes.arriba], ['👖 Abajo', r.cortes.abajo], ['👞 Zapatos', r.cortes.zapatos]].filter(([, v]) => v).map(([t, v]) => (
                  <View key={t} style={{ marginTop: 6 }}><Text style={{ fontWeight: '700', color: C.ink }}>{t}</Text><Text style={{ fontSize: 13, color: C.muted }}>{v}</Text></View>
                ))}
              </View>
            ) : null}
            {(r.favorecen || []).length ? (
              <View style={[card, { padding: 14, marginTop: 12 }]}>
                <Text style={T.h3}>✓ Te favorece</Text>
                {r.favorecen.map((x, i) => <Text key={i} style={{ fontSize: 13, color: C.ink, marginTop: 5 }}><Text style={{ fontWeight: '700', color: C.good }}>✓ {x.prenda}: </Text>{x.porque}</Text>)}
              </View>
            ) : null}
            {(r.evitar || []).length ? (
              <View style={[card, { padding: 14, marginTop: 12 }]}>
                <Text style={T.h3}>✕ Mejor evitar</Text>
                {r.evitar.map((x, i) => <Text key={i} style={{ fontSize: 13, color: C.ink, marginTop: 5 }}><Text style={{ fontWeight: '700', color: C.bad }}>✕ {x.prenda}: </Text>{x.porque}</Text>)}
              </View>
            ) : null}
            {r.proporcion ? <View style={[card, { padding: 12, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={{ color: C.ink }}>📐 {r.proporcion}</Text></View> : null}
            {(r.tips || []).map((t, i) => <Text key={i} style={[T.small, { marginTop: 6 }]}>💡 {t}</Text>)}
            <Text style={[T.small, { marginTop: 10, color: C.good }]}>✓ Guardé tu tipo de cuerpo: {nombreEstilista()} lo va a usar en sus consejos.</Text>
          </FadeIn>
        ) : null}

        {r && modo === 'cara' ? (
          <FadeIn>
            <View style={[card, { padding: 16, marginTop: 14, backgroundColor: C.panel, borderColor: C.panel }]}>
              <Text style={{ color: C.panelMuted, fontSize: 12, fontWeight: '700' }}>FORMA DE TU CARA</Text>
              <Text style={{ color: C.panelText, fontSize: 26, fontWeight: '800', textTransform: 'capitalize' }}>{r.forma}</Text>
              <Text style={{ color: C.panelText, fontSize: 14, lineHeight: 20 }}>{r.porque}</Text>
            </View>
            {r.gafas ? (
              <View style={[card, { padding: 14, marginTop: 12 }]}>
                <Text style={T.h3}>🕶️ Gafas</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
                  {(r.gafas.formas || []).map((g) => <Gafas key={g} forma={g} />)}
                  {(r.gafas.evitar || []).map((g) => <Gafas key={'x' + g} forma={g} mal />)}
                </View>
                {r.gafas.montura ? <Text style={[T.small, { marginTop: 8 }]}>🎨 Montura: {r.gafas.montura}</Text> : null}
                {r.gafas.porque ? <Text style={[T.small, { marginTop: 4 }]}>{r.gafas.porque}</Text> : null}
              </View>
            ) : null}
            {r.barba ? <View style={[card, { padding: 14, marginTop: 12 }]}><Text style={T.h3}>{esMujer() ? '💄 Maquillaje' : '🧔 Barba'}: {r.barba.estilo}</Text><Text style={[T.small, { marginTop: 4 }]}>{r.barba.como}</Text></View> : null}
            {r.pelo ? <View style={[card, { padding: 14, marginTop: 12 }]}><Text style={T.h3}>💈 Pelo: {r.pelo.corte}</Text><Text style={[T.small, { marginTop: 4 }]}>{r.pelo.como}</Text></View> : null}
            {Array.isArray(r.reloj) ? (
              <View style={[card, { padding: 14, marginTop: 12 }]}>
                <Text style={T.h3}>{esMujer() ? '⌚ Reloj y joyería' : '⌚ Reloj para cada estilo'}</Text>
                {r.reloj.map((x, i) => (
                  <View key={i} style={{ marginTop: 8 }}>
                    <Text style={{ fontWeight: '700', color: C.ink }}>{x.estilo}</Text>
                    <Text style={{ fontSize: 13, color: C.muted }}>{x.reloj}{x.correa ? ' · Correa: ' + x.correa : ''}</Text>
                  </View>
                ))}
              </View>
            ) : null}
            {r.extras ? <View style={[card, { padding: 12, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={{ color: C.ink }}>💎 {r.extras}</Text></View> : null}
          </FadeIn>
        ) : null}
      </ScrollView>
    </Modal>
  );
}
