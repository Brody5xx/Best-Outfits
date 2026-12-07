import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, ScrollView, View, Modal } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from '../theme';
import { FadeIn, Chip, Button, Press, Prenda, Muneco, Text } from '../ui';
import { BASE, ACCENTS, EXTRAS, AVOID, COL } from '../data';
import { tomarFoto, achicar, guardarFoto, borrarFoto } from '../fotos';
import { leer, guardar, leerArmario, resumenArmario, KEY_LOOKS, TIPOS } from '../armario';
import { Alert, Pressable } from 'react-native';
import { analizarFoto, MODOS, SIN_CLAVE } from '../ia';
import ClaveIA from '../ClaveIA';
import Estilista from './Estilista';
import Escaner from '../Escaner';
import Experto from '../Experto';
import { anotar } from '../logros';
import { setPantalla } from '../contexto';
import { verImagen } from '../Visor';

function Pensando() {
  const dots = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];
  const colors = ['#6B6B2E', '#6D1A2A', '#B5835A'];
  useEffect(() => {
    const anims = dots.map((d, i) =>
      Animated.loop(Animated.sequence([
        Animated.delay(i * 160),
        Animated.timing(d, { toValue: 1, duration: 380, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(d, { toValue: 0, duration: 380, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.delay((2 - i) * 160),
      ])));
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, []);
  return (
    <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center', paddingVertical: 18 }}>
      {dots.map((d, i) => (
        <Animated.View key={i} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: colors[i], transform: [{ translateY: d.interpolate({ inputRange: [0, 1], outputRange: [0, -12] }) }] }} />
      ))}
    </View>
  );
}

function Resultado({ texto }) {
  const lines = texto.split('\n').filter((l) => l.trim());
  return (
    <View style={{ gap: 10 }}>
      {lines.map((l, i) => {
        const m = l.match(/^([A-ZÁÉÍÓÚÑ¿?\s]{3,25}):\s*(.*)$/);
        const et = m ? m[1].trim() : '';
        const ver = et === 'VEREDICTO' ? m[2].toUpperCase() : '';
        const malo = /^NO\b|NO ES DE|NO LA COMPRES/.test(ver);
        const bueno = !malo && /^S[ÍI](\s|$)|CÓMPRALA/.test(ver);
        const nota = et === 'NOTA' ? parseInt(m[2], 10) : NaN;
        return (
          <FadeIn key={i} delay={i * 90}>
            {m ? (
              <View>
                <Text style={T.label}>{(et === 'ZAPATOS' ? '👟 ' : et === 'ACCESORIOS' ? '⌚ ' : '') + et}</Text>
                {!isNaN(nota) ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
                    <Text style={{ fontSize: 30, fontWeight: '700', color: nota >= 7 ? C.good : nota >= 5 ? C.warn : C.bad }}>{nota}/10</Text>
                    <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: C.chip, overflow: 'hidden' }}>
                      <View style={{ width: Math.max(0, Math.min(10, nota)) * 10 + '%', height: 10, backgroundColor: nota >= 7 ? C.good : nota >= 5 ? '#C9A24A' : C.bad }} />
                    </View>
                  </View>
                ) : (
                  <Text style={[T.body, { color: bueno ? C.good : malo ? C.bad : C.ink, fontWeight: bueno || malo ? '700' : '400', fontSize: 16 }]}>{m[2]}</Text>
                )}
              </View>
            ) : (
              <Text style={T.body}>{l}</Text>
            )}
          </FadeIn>
        );
      })}
    </View>
  );
}


// ---------- Revisión prenda por prenda ----------
const TODOS = [...BASE, ...ACCENTS, ...EXTRAS, ...AVOID, ...Object.values(COL)];
function hexDe(hex, nombre) {
  if (/^#[0-9a-f]{6}$/i.test(hex || '')) return hex;
  const n = (nombre || '').toLowerCase();
  const c = TODOS.find((x) => n && (n.includes(x.name.toLowerCase().split(' /')[0]) || x.name.toLowerCase().includes(n)));
  return c ? c.hex : '#B9B2A6';
}
function dibujoDe(prenda, parte) {
  const t = ((prenda || '') + ' ').toLowerCase();
  const reglas = [
    [/rugby/, 'rugby'], [/polo.*manga larga/, 'polo-ml'], [/polo/, 'polo'], [/guayabera/, 'guayabera'], [/cubana|resort|cuello abierto/, 'cubana'], [/estampad|floral|hawai/, 'estampada'], [/cuadros|franela/, 'franela'],
    [/camisa (de )?mezclilla|camisa (de )?jean/, 'camisa-jean'], [/pantal[oó]n (de )?lino/, 'lino-pantalon'], [/short.*lino/, 'shorts-lino'], [/short.*(jean|mezclilla)/, 'shorts-jean'], [/short.*deport/, 'shorts-deporte'], [/bermuda/, 'bermuda-cargo'],
    [/lino/, 'lino'], [/vestir|formal/, 'vestir'], [/camisa|oxford/, 'oxford'], [/henley/, 'henley'], [/oversize/, 'oversize'], [/sin mangas|tank|musculosa/, 'tank'], [/manga larga/, 'manga-larga'],
    [/c[aá]rdigan/, 'cardigan'], [/cuello alto|turtleneck/, 'cuello-alto'], [/chaleco.*(puffer|acolchad)/, 'chaleco-puffer'], [/chaleco/, 'chaleco-sueter'], [/puffer|acolchad/, 'puffer'], [/cuero/, 'cuero'], [/varsity|universitaria/, 'varsity'], [/harrington/, 'harrington'],
    [/chaqueta (de )?(jean|mezclilla)/, 'chaqueta-jean'], [/abrigo|overcoat/, 'abrigo'], [/gabardina|trench/, 'trench'], [/plisad/, 'plisado'], [/pana|corduroy/, 'pana'], [/slim/, 'jeans-slim'], [/baggy|ancho/, 'jeans-ancho'],
    [/n[aá]utico/, 'nauticos'], [/alpargata|espadrille/, 'alpargatas'], [/chukka|desert/, 'chukka'], [/bota.*trabajo/, 'botas-trabajo'], [/derby|oxford shoe|zapato de vestir/, 'derby'], [/slide|chancleta/, 'slides'], [/quarter|cierre/, 'quarterzip'], [/hoodie|sudadera|capucha/, 'hoodie'], [/su[eé]ter|sweater/, 'sueter'], [/bomber/, 'bomber'], [/track|off.?white|chaqueta deportiva/, 'track'], [/jogger|deportivo|chándal|chandal|sweatpant/, 'joggers'], [/cargo/, 'cargo'], [/gorra|cap/, 'gorra'],
    [/blazer|saco/, 'blazer'], [/chaqueta|overshirt|jacket/, 'overshirt'], [/camiseta|t-shirt|playera|franela/, 'camiseta'],
    [/short|bermuda/, 'shorts'], [/jean/, 'jeans'], [/pantal|chino/, 'chino'],
    [/sandalia|chancleta|chinela/, 'sandalias'], [/tenis|sneaker|zapatilla/, 'tenis'], [/mocas|loafer/, 'mocasines'], [/bota/, 'botas'], [/zapato/, 'mocasines'],
    [/reloj/, 'reloj'], [/cadena|collar/, 'cadena'], [/gafa|lente/, 'gafas'], [/cintur/, 'cinturon'],
  ];
  for (const [re, d] of reglas) if (re.test(t)) return d;
  const p = (parte || '').toLowerCase();
  if (p.includes('pantal')) return 'chino';
  if (p.includes('zapat')) return 'tenis';
  if (p.includes('joya') || p.includes('acces')) return 'cadena';
  if (p.includes('chaqueta')) return 'overshirt';
  return 'camiseta';
}
const ESTADOS = ['bien', 'regular', 'cambiar'];
const estadoDe = (k) => ({
  bien: { t: '✓ Bien', c: C.good, bg: C.okBg },
  regular: { t: '~ Regular', c: C.warn, bg: C.warnBg },
  cambiar: { t: '✕ Cambiar', c: C.bad, bg: C.badBg },
})[k];
const ICONO = (p) => { const x = (p || '').toLowerCase(); return x.includes('pantal') ? '👖' : x.includes('zapat') ? '👟' : x.includes('joya') || x.includes('acces') ? '⌚' : x.includes('chaqueta') ? '🧥' : '👕'; };

function ResultadoOutfit({ d }) {
  const piezas = d.piezas.map((p) => {
    const hex = hexDe(p.hex, p.color);
    const altHex = hexDe(p.alternativa_hex, p.alternativa);
    const estado = ESTADOS.includes((p.estado || '').toLowerCase()) ? (p.estado || '').toLowerCase() : 'regular';
    return { ...p, hex, altHex, estado, dib: dibujoDe(p.prenda, p.parte), altDib: dibujoDe(p.alternativa_prenda || p.prenda, p.parte) };
  });
  const parte = (k) => piezas.find((p) => (p.parte || '').toLowerCase().includes(k));
  const ideal = (p, def) => (p ? { tipo: p.estado === 'bien' ? p.dib : p.altDib, hex: p.estado === 'bien' ? p.hex : p.altHex } : def);
  const arr = parte('camisa'), ab = parte('pantal'), za = parte('zapat'), jo = parte('joya') || parte('acces'), ch = parte('chaqueta');
  const zap = ideal(za, { tipo: 'tenis', hex: COL.crema.hex });
  const ropaIdeal = {
    arriba: ideal(arr, { tipo: 'camiseta', hex: COL.oliva.hex }),
    abajo: ideal(ab, { tipo: 'chino', hex: COL.marino.hex }),
    zapatos: { ...zap, tipo: ['tenis', 'mocasines', 'botas'].includes(zap.tipo) ? zap.tipo : 'tenis' },
    encima: ch ? ideal(ch) : null,
    cinturon: COL.choco.hex,
    metal: jo && /plat/i.test(jo.alternativa || jo.recomendacion || '') ? 'plata' : 'oro',
  };
  if (!TIPOS.Arriba.some(([k]) => k === ropaIdeal.arriba.tipo)) ropaIdeal.arriba.tipo = 'camiseta';
  if (!TIPOS.Abajo.some(([k]) => k === ropaIdeal.abajo.tipo)) ropaIdeal.abajo.tipo = 'chino';
  if (!TIPOS.Zapatos.some(([k]) => k === ropaIdeal.zapatos.tipo)) ropaIdeal.zapatos.tipo = 'tenis';
  const nota = parseInt(d.nota, 10);

  return (
    <View style={{ gap: 14 }}>
      {!isNaN(nota) ? (
        <FadeIn>
          <Text style={T.label}>Nota</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
            <Text style={{ fontSize: 30, fontWeight: '700', color: nota >= 7 ? C.good : nota >= 5 ? C.warn : C.bad }}>{nota}/10</Text>
            <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: C.chip, overflow: 'hidden' }}>
              <View style={{ width: Math.max(0, Math.min(10, nota)) * 10 + '%', height: 10, backgroundColor: nota >= 7 ? C.good : nota >= 5 ? '#C9A24A' : C.bad }} />
            </View>
          </View>
          {d.resumen ? <Text style={[T.body, { marginTop: 6 }]}>{d.resumen}</Text> : null}
        </FadeIn>
      ) : null}

      {piezas.map((p, i) => {
        const e = estadoDe(p.estado);
        return (
          <FadeIn key={i} delay={120 + i * 110} style={[card, { padding: 14, backgroundColor: C.bg }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={T.h3}>{ICONO(p.parte)} {p.parte}</Text>
              <View style={{ backgroundColor: e.bg, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 }}>
                <Text selectable={false} style={{ color: e.c, fontWeight: '700', fontSize: 12 }}>{e.t}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 6 }}>
              <View style={{ alignItems: 'center', flex: 1 }}>
                <Prenda tipo={p.dib} hex={p.hex} size={70} />
                <Text style={[T.small, { textAlign: 'center' }]}>Lo que llevas:{'\n'}<Text style={{ fontWeight: '700', color: C.ink }}>{[p.prenda, p.color].filter(Boolean).join(' ')}</Text></Text>
              </View>
              {p.estado !== 'bien' ? (
                <>
                  <Text selectable={false} style={{ fontSize: 22, color: C.muted }}>→</Text>
                  <View style={{ alignItems: 'center', flex: 1 }}>
                    <Prenda tipo={p.altDib} hex={p.altHex} size={70} />
                    <Text style={[T.small, { textAlign: 'center' }]}>Mejor:{'\n'}<Text style={{ fontWeight: '700', color: C.good }}>{[p.alternativa_prenda, p.alternativa].filter(Boolean).join(' ')}</Text></Text>
                  </View>
                </>
              ) : null}
            </View>
            {p.porque ? <Text style={[T.body, { marginTop: 10 }]}>{p.porque}</Text> : null}
            {p.recomendacion ? (
              <View style={{ marginTop: 8, padding: 10, borderRadius: 12, backgroundColor: C.card }}>
                <Text style={T.label}>Recomendación</Text>
                <Text style={[T.body, { color: C.ink }]}>{p.recomendacion}</Text>
              </View>
            ) : null}
          </FadeIn>
        );
      })}

      <FadeIn delay={200 + piezas.length * 110} style={[card, { padding: 16, backgroundColor: C.panel, borderColor: C.panel }]}>
        <Text style={[T.label, { color: C.panelMuted }]}>Outfit completo recomendado</Text>
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
          <View style={{ backgroundColor: C.bg, borderRadius: 14, padding: 6, alignSelf: 'flex-start' }}>
            <Muneco ropa={ropaIdeal} height={210} />
          </View>
          <Text style={{ flex: 1, color: C.panelText, fontSize: 15, lineHeight: 22 }}>{d.outfit_ideal}</Text>
        </View>
        {Array.isArray(d.pasos) && d.pasos.length ? (
          <View style={{ marginTop: 12, gap: 8 }}>
            {d.pasos.map((x, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.panelText, alignItems: 'center', justifyContent: 'center' }}>
                  <Text selectable={false} style={{ color: C.panel, fontWeight: '700', fontSize: 12 }}>{i + 1}</Text>
                </View>
                <Text style={{ flex: 1, color: C.panelText, fontSize: 14, lineHeight: 20 }}>{String(x).replace(/^\d+[.)]\s*/, '')}</Text>
              </View>
            ))}
          </View>
        ) : null}
        {d.estilo ? <Text style={{ color: C.panelMuted, marginTop: 10, fontSize: 13 }}>Estilo: {d.estilo}</Text> : null}
      </FadeIn>
    </View>
  );
}

// ---------- Mis looks ----------
function notaDe(res) {
  if (res && typeof res === 'object') return parseInt(res.json?.nota, 10);
  const m = String(res || '').match(/NOTA:\s*(\d+)/);
  return m ? parseInt(m[1], 10) : NaN;
}
function MisLooks({ looks, onBorrar }) {
  const [ver, setVer] = useState(null);
  const conNota = looks.filter((l) => !isNaN(l.nota)).slice(0, 12).reverse();
  if (!looks.length) {
    return (
      <FadeIn style={[card, { padding: 24, alignItems: 'center', marginTop: 16 }]}>
        <Text style={{ fontSize: 44 }}>📸</Text>
        <Text style={[T.body, { textAlign: 'center', marginTop: 6 }]}>Aún no tienes looks guardados. Analiza un outfit y toca "Guardar en Mis looks" para ver cómo vas mejorando.</Text>
      </FadeIn>
    );
  }
  return (
    <View style={{ marginTop: 16 }}>
      {conNota.length > 1 ? (
        <FadeIn style={[card, { padding: 16, marginBottom: 14 }]}>
          <Text style={T.h3}>📈 Tu progreso</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 6, marginTop: 12 }}>
            {conNota.map((l, i) => (
              <View key={l.id} style={{ flex: 1, alignItems: 'center' }}>
                <Text selectable={false} style={{ fontSize: 11, color: C.ink, fontWeight: '700' }}>{l.nota}</Text>
                <FadeIn delay={i * 60} from={30} style={{ width: '100%', height: Math.max(6, l.nota * 9), borderRadius: 6, backgroundColor: l.nota >= 7 ? C.good : l.nota >= 5 ? '#C9A24A' : C.bad }} />
              </View>
            ))}
          </View>
          <Text style={[T.small, { marginTop: 8 }]}>Nota de tus últimos looks, del más viejo al más nuevo.</Text>
        </FadeIn>
      ) : null}
      {looks.map((l, i) => (
        <FadeIn key={l.id} delay={Math.min(i, 8) * 50}>
          <Press onPress={() => setVer(l)} onLongPress={() => onBorrar(l)} style={[card, { flexDirection: 'row', padding: 10, gap: 12, marginBottom: 10, alignItems: 'center' }]}>
            <Image source={{ uri: l.uri }} style={{ width: 64, height: 80, borderRadius: 10, backgroundColor: C.chip }} />
            <View style={{ flex: 1 }}>
              <Text selectable={false} style={T.label}>{new Date(l.fecha).toLocaleDateString()} · {MODOS[l.modo]?.label || ''}</Text>
              <Text selectable={false} numberOfLines={2} style={{ color: C.ink, marginTop: 2 }}>{l.titulo}</Text>
            </View>
            {!isNaN(l.nota) ? <Text selectable={false} style={{ fontSize: 22, fontWeight: '700', color: l.nota >= 7 ? C.good : l.nota >= 5 ? C.warn : C.bad }}>{l.nota}</Text> : null}
          </Press>
        </FadeIn>
      ))}
      <Text style={[T.small, { textAlign: 'center' }]}>Mantén presionado un look para borrarlo.</Text>
      <Modal visible={!!ver} animationType="slide" onRequestClose={() => setVer(null)}>
        {ver ? (
          <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
            <Button title="← Volver" kind="light" onPress={() => setVer(null)} style={{ alignSelf: 'flex-start', marginBottom: 12 }} />
            <Press onPress={() => verImagen({ uri: ver.uri }, ver.titulo)}><Image source={{ uri: ver.uri }} style={{ width: '100%', aspectRatio: 1, borderRadius: 16 }} /></Press>
            <Text style={[T.label, { marginTop: 12, marginBottom: 8 }]}>{new Date(ver.fecha).toLocaleString()}</Text>
            {typeof ver.res === 'object' ? <ResultadoOutfit d={ver.res.json} /> : <Resultado texto={ver.res} />}
          </ScrollView>
        ) : null}
      </Modal>
    </View>
  );
}

function AnalizarVista({ vista, setVista, chips }) {
  const [modo, setModo] = useState('prenda');
  const [foto, setFoto] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [res, setRes] = useState('');
  const [err, setErr] = useState('');
  const [k, setK] = useState(0);
  const [looks, setLooks] = useState([]);
  const [guardado, setGuardado] = useState(false);
  useEffect(() => { leer(KEY_LOOKS, []).then(setLooks); }, []);

  const guardarLook = async () => {
    if (guardado || !res) return;
    try {
      const id = Date.now().toString(36);
      const uri = await guardarFoto(foto, 'look-' + id);
      const titulo = typeof res === 'object' ? (res.json.resumen || 'Outfit') : String(res).split('\n').find((x) => x.trim()) || 'Look';
      const n = [{ id, fecha: Date.now(), modo, uri, nota: notaDe(res), titulo, res }, ...looks];
      setLooks(n); setGuardado(true);
      await guardar(KEY_LOOKS, n);
      anotar({ looks: 1, mejorNota: { max: isNaN(notaDe(res)) ? 0 : notaDe(res) } });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) { Alert.alert('Ups', 'No pude guardar el look.'); }
  };
  useEffect(() => {
    let det = '';
    if (res && typeof res === 'object') { const d = res.json; det = `Nota ${d.nota}/10. ${d.resumen || ''} ` + (d.piezas || []).map((p) => `${p.parte}: ${p.prenda} ${p.color} (${p.estado}) ${p.recomendacion || ''}`).join(' | ') + ` Outfit recomendado: ${d.outfit_ideal || ''}`; }
    else if (res) det = String(res);
    setPantalla(`IA › Analizar foto (modo ${MODOS[modo].label})${vista === 'looks' ? ' › Mis looks' : ''}`, foto ? (det ? 'Resultado del análisis: ' + det : 'Foto elegida, todavía sin analizar.') : 'Todavía no eligió foto.', foto);
  }, [res, foto, modo, vista]);
  const borrarLook = (l) => Alert.alert('Borrar look', '¿Quieres borrar este look?', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Borrar', style: 'destructive', onPress: async () => { borrarFoto(l.uri); const n = looks.filter((x) => x.id !== l.id); setLooks(n); await guardar(KEY_LOOKS, n); } },
  ]);

  const elegir = async (desde) => {
    const uri = await tomarFoto(desde);
    if (uri) { setFoto(uri); setRes(''); setErr(''); setGuardado(false); }
  };

  const analizar = async () => {
    if (!foto || cargando) return;
    setCargando(true); setRes(''); setErr(''); setGuardado(false);
    try {
      const img = await achicar(foto, 640, true);
      const extra = modo === 'tienda' ? 'Su armario actual (la ropa que YA tiene): ' + resumenArmario(await leerArmario()) : '';
      const t = await analizarFoto(img.base64, modo, extra);
      setRes(t);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      setErr(e.message === SIN_CLAVE ? '' : e.message || 'Algo salió mal.');
      if (e.message === SIN_CLAVE) setK((x) => x + 1);
    } finally {
      setCargando(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <FadeIn>
        <Text style={T.label}>Inteligencia artificial</Text>
        <Text style={T.h1}>¿Me queda este color?</Text>
        <Text style={[T.body, { marginTop: 8 }]}>Toma una foto de una prenda o de tu outfit y la IA te dice si va con tu paleta y cómo combinarlo.</Text>
      </FadeIn>

      {chips}

      {vista === 'looks' ? <MisLooks looks={looks} onBorrar={borrarLook} /> : (<>
      <ClaveIA key={'c' + k} compacto={k === 0} />

      <FadeIn delay={80} style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 16 }}>
        {Object.keys(MODOS).map((k) => <Chip key={k} label={MODOS[k].label} active={modo === k} onPress={() => { setModo(k); setRes(''); }} />)}
      </FadeIn>

      <FadeIn delay={140} style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
        <Button title="📷 Cámara" onPress={() => elegir('camara')} style={{ flex: 1 }} />
        <Button title="🖼️ Galería" kind="light" onPress={() => elegir('galeria')} style={{ flex: 1 }} />
      </FadeIn>

      {foto ? (
        <FadeIn key={foto} style={[card, { marginTop: 18, overflow: 'hidden' }]}>
          <Press onPress={() => verImagen({ uri: foto }, 'Tu foto')}><Image source={{ uri: foto }} style={{ width: '100%', aspectRatio: 1 }} resizeMode="cover" /></Press>
          <View style={{ padding: 16 }}>
            {cargando ? (
              <View>
                <Pensando />
                <Text style={[T.small, { textAlign: 'center' }]}>Analizando colores…</Text>
              </View>
            ) : res ? (
              typeof res === 'object' ? <ResultadoOutfit d={res.json} /> : <Resultado texto={res} />
            ) : (
              <Button title="✨ Analizar con IA" onPress={analizar} />
            )}
            {err ? <Text style={{ color: C.bad, marginTop: 10, fontWeight: '600' }}>{err}</Text> : null}
            {res && !cargando ? <Button title={guardado ? '✓ Guardado en Mis looks' : '💾 Guardar en Mis looks'} onPress={guardarLook} disabled={guardado} style={{ marginTop: 14 }} /> : null}
            {res && !cargando ? <Button title="Analizar otra vez" kind="light" onPress={analizar} style={{ marginTop: 10 }} /> : null}
            {err && !cargando ? <Button title="Intentar de nuevo" onPress={analizar} style={{ marginTop: 10 }} /> : null}
          </View>
        </FadeIn>
      ) : (
        <FadeIn delay={200} style={[card, { marginTop: 18, padding: 24, alignItems: 'center' }]}>
          <Text style={{ fontSize: 44 }}>👕</Text>
          <Text style={[T.small, { textAlign: 'center', marginTop: 8 }]}>Consejo: toma la foto con luz de día y la prenda sobre un fondo liso. Así la IA ve el color real.</Text>
        </FadeIn>
      )}
      </>)}
    </ScrollView>
  );
}

export default function Analizar() {
  const [vista, setVista] = useState('chat');
  const [esc, setEsc] = useState(false);
  const [experto, setExperto] = useState(null);
  const chips = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
      <Chip label="💬 Estilista" active={vista === 'chat'} onPress={() => setVista('chat')} />
      <Chip label="✨ Analizar foto" active={vista === 'analizar'} onPress={() => setVista('analizar')} />
      <Chip label="📸 Mis looks" active={vista === 'looks'} onPress={() => setVista('looks')} />
      <Chip label="🛒 Escáner tienda" active={false} onPress={() => setEsc(true)} />
      <Chip label="🪞 Antes de salir" active={false} onPress={() => setExperto('espejo')} />
      <Chip label="📏 ¿Cómo me queda?" active={false} onPress={() => setExperto('ajuste')} />
      <Chip label="🧍 Mi tipo de cuerpo" active={false} onPress={() => setExperto('cuerpo')} />
      <Chip label="😎 Mi cara: gafas, pelo y más" active={false} onPress={() => setExperto('cara')} />
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      {vista === 'chat' ? <Estilista cabecera={chips} /> : <AnalizarVista vista={vista} setVista={setVista} chips={chips} />}
      <Escaner visible={esc} onClose={() => setEsc(false)} />
      <Experto modo={experto} onClose={() => setExperto(null)} />
    </View>
  );
}
