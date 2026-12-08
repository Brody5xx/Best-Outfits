// ¿Lo compro?, lista de deseos, armar outfit a mano, tarjeta para compartir y avisos del armario
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, Modal, Pressable, ScrollView, TextInput, View, Dimensions, ActivityIndicator } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import { C, T, card } from './theme';
import { FadeIn, Press, Chip, Button, Prenda, Muneco, Text, NotaAnimada } from './ui';
import { leer, guardar, tipoDe, nombreTipo, outfitsCon, revisar, disponibles, CALIENTE, FRESCO, NO_FRIO, catDe } from './armario';
import { ropaDeIds } from './retos';
import { hsl, esNeutro, luz } from './estiloReglas';
import { tomarFoto, achicar, guardarFoto } from './fotos';
import { reconocerPrenda, leerClave } from './ia';
import { WARDROBE_COLORS } from './data';

const W = Dimensions.get('window').width;
export const K_DESEOS = 'deseos:lista';

function MiniFoto({ it, w = 56, h = 64 }) {
  if (it.uri) return <Image source={{ uri: it.uri }} style={{ width: w, height: h, borderRadius: 10, backgroundColor: C.chip }} resizeMode="cover" />;
  return <View style={{ width: w, height: h, borderRadius: 10, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}><Prenda tipo={tipoDe(it)} hex={it.hex} size={Math.min(w, h) - 6} /></View>;
}

// ---------- Cálculo: ¿cómo le va a una prenda nueva con tu armario? ----------
export function evaluarCompra(nueva, items) {
  const base = disponibles(items);
  let n = 0;
  if (nueva.cat === 'Encima') n = base.filter((x) => x.cat === 'Arriba').length;
  else n = outfitsCon(nueva, [nueva, ...base]).filter((o) => o.rev.nota >= 8).length;
  const hn = hsl(nueva.hex);
  const parecidas = base.filter((x) => {
    if (x.cat !== nueva.cat || x.id === nueva.id) return false;
    const mismoTipo = tipoDe(x) === tipoDe(nueva);
    const h = hsl(x.hex);
    const dh = Math.min(Math.abs(h.h - hn.h), 360 - Math.abs(h.h - hn.h));
    const cerca = esNeutro(x.hex) && esNeutro(nueva.hex) ? Math.abs(luz(x.hex) - luz(nueva.hex)) < 12 : dh < 22 && Math.abs(luz(x.hex) - luz(nueva.hex)) < 18;
    return mismoTipo && cerca;
  });
  const paleta = !nueva.other;
  let veredicto, color;
  if (!paleta) { veredicto = 'No lo compres para usar cerca de la cara: ese color no es de tu paleta.'; color = C.bad; }
  else if (parecidas.length) { veredicto = 'Ya tienes algo casi igual. Mejor gasta en algo que te falte.'; color = C.warn; }
  else if (n >= 3) { veredicto = 'Cómpralo: es de tu paleta y combina con mucho de tu armario.'; color = C.good; }
  else if (n >= 1) { veredicto = 'Puede ser: combina con pocas cosas que ya tienes.'; color = C.warn; }
  else { veredicto = 'Piénsalo: casi no combina con lo que ya tienes.'; color = C.bad; }
  return { n, parecidas, paleta, veredicto, color };
}

// ---------- ¿Lo compro? ----------
export function LoCompro({ visible, onClose, items, onAbrirDeseos }) {
  const [uri, setUri] = useState(null);
  const [prenda, setPrenda] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [precio, setPrecio] = useState('');
  const [guardado, setGuardado] = useState(false);
  useEffect(() => { if (visible) { setUri(null); setPrenda(null); setError(''); setPrecio(''); setGuardado(false); } }, [visible]);

  const foto = async (desde) => {
    const u = await tomarFoto(desde);
    if (!u) return;
    setUri(u); setPrenda(null); setError(''); setGuardado(false);
    if (!(await leerClave())) { setError('Conecta la IA en la pestaña IA para poder analizar la prenda.'); return; }
    setCargando(true);
    try {
      const img = await achicar(u, 800, true);
      const d = await reconocerPrenda(img.base64, {});
      const cat = catDe(d.tipo);
      const c0 = d.colores[0] || WARDROBE_COLORS.find((x) => x.grupo === 'Otro');
      setPrenda({ id: 'nueva', cat, tipo: d.tipo, nombre: d.nombre || nombreTipo(d.tipo), hex: c0.hex, color: c0.name, other: c0.tipo === 'evitar', colores: d.colores, uri: u });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) { setError('No pude reconocer la prenda. Prueba con otra foto, con buena luz.'); }
    setCargando(false);
  };
  const ev = useMemo(() => (prenda ? evaluarCompra(prenda, items) : null), [prenda, items]);
  const aDeseos = async () => {
    const id = 'd' + Date.now().toString(36);
    const u = await guardarFoto(prenda.uri, id).catch(() => prenda.uri);
    const l = await leer(K_DESEOS, []);
    await guardar(K_DESEOS, [{ ...prenda, id, uri: u, precio: precio.replace(/[^0-9.]/g, ''), fecha: Date.now() }, ...l]);
    setGuardado(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>¿Lo compro?</Text>
        <Text style={[T.body, { marginTop: 6 }]}>En la tienda, tómale una foto a la prenda. Te digo si va con tus colores, con cuántas cosas de tu armario combina y si ya tienes algo igual.</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button title="Tomar foto" onPress={() => foto('camara')} style={{ flex: 1 }} />
          <Button title="De la galería" kind="light" onPress={() => foto('galeria')} style={{ flex: 1 }} />
        </View>
        {uri ? <FadeIn><Image source={{ uri }} style={{ width: W - 40, height: (W - 40) * 1.05, borderRadius: 18, marginTop: 16, backgroundColor: C.chip }} resizeMode="cover" /></FadeIn> : null}
        {cargando ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}><ActivityIndicator color={C.accent} /><Text style={T.body}>Analizando la prenda…</Text></View> : null}
        {error ? <Text style={[T.body, { color: C.bad, marginTop: 12 }]}>{error}</Text> : null}
        {prenda && ev ? (
          <FadeIn style={[card, { padding: 16, marginTop: 14 }]}>
            <Text style={T.h2}>{prenda.nombre}</Text>
            <Text style={T.small}>{prenda.cat} · {prenda.color}</Text>
            <Text style={[T.body, { color: ev.color, fontWeight: '700', marginTop: 10, fontSize: 17 }]}>{ev.veredicto}</Text>
            <View style={{ marginTop: 12, gap: 6 }}>
              <Text style={T.body}>{ev.paleta ? 'Es de tu paleta de colores.' : 'No es de tu paleta de colores.'}</Text>
              <Text style={T.body}>{prenda.cat === 'Encima' ? `Va encima de tus ${ev.n} prendas de arriba.` : `Hace ${ev.n} ${ev.n === 1 ? 'outfit bueno' : 'outfits buenos'} con tu ropa.`}</Text>
              <Text style={T.body}>{ev.parecidas.length ? `Ya tienes ${ev.parecidas.length === 1 ? 'una parecida' : ev.parecidas.length + ' parecidas'}:` : 'No tienes nada igual.'}</Text>
            </View>
            {ev.parecidas.length ? <ScrollView horizontal style={{ marginTop: 8 }}>{ev.parecidas.map((x) => <View key={x.id} style={{ marginRight: 8 }}><MiniFoto it={x} /></View>)}</ScrollView> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 }}>
              <Text style={{ color: C.ink, fontWeight: '600' }}>Precio</Text>
              <TextInput value={precio} onChangeText={setPrecio} keyboardType="numeric" placeholder="Opcional" placeholderTextColor={C.muted} style={{ flex: 1, backgroundColor: C.bg, borderRadius: 10, borderWidth: 1, borderColor: C.line, paddingVertical: 6, paddingHorizontal: 10, color: C.ink }} />
            </View>
            <Button title={guardado ? 'Guardado en tu lista de deseos' : 'Guardar en lista de deseos'} kind={guardado ? 'light' : 'dark'} disabled={guardado} onPress={aDeseos} style={{ marginTop: 12 }} />
            {guardado ? <Button title="Ver mi lista de deseos" kind="light" onPress={onAbrirDeseos} style={{ marginTop: 8 }} /> : null}
          </FadeIn>
        ) : null}
      </ScrollView>
    </Modal>
  );
}

// ---------- Lista de deseos ----------
export function Deseos({ visible, onClose, items, onComprado }) {
  const [l, setL] = useState([]);
  useEffect(() => { if (visible) leer(K_DESEOS, []).then(setL); }, [visible]);
  const orden = useMemo(() => l.map((d) => ({ d, ev: evaluarCompra(d, items) })).sort((a, b) => (b.ev.paleta - a.ev.paleta) || (a.ev.parecidas.length - b.ev.parecidas.length) || (b.ev.n - a.ev.n)), [l, items]);
  const quitar = async (d) => { const n = l.filter((x) => x.id !== d.id); setL(n); await guardar(K_DESEOS, n); };
  const comprar = async (d) => {
    await quitar(d);
    const { fecha, ...resto } = d;
    onComprado({ ...resto, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), mini: false });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>Lista de deseos</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Ordenada de la que más te conviene comprar primero a la que menos: arriba van las que son de tu paleta y completan más outfits.</Text>
        {!orden.length ? <Text style={[T.body, { marginTop: 20 }]}>Está vacía. Usa "¿Lo compro?" en la tienda y guarda aquí lo que te guste.</Text> : orden.map(({ d, ev }, i) => (
          <FadeIn key={d.id} delay={i * 60} style={[card, { padding: 12, marginTop: 12, flexDirection: 'row', gap: 12 }]}>
            <MiniFoto it={d} w={84} h={100} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: C.ink }}>{i === 0 && ev.paleta ? 'Primero: ' : ''}{d.nombre}</Text>
              <Text style={T.small}>{d.color}{d.precio ? ` · $${d.precio}` : ''}</Text>
              <Text style={[T.small, { color: ev.color, fontWeight: '700', marginTop: 4 }]}>{d.cat === 'Encima' ? `Va con ${ev.n} prendas` : `Completa ${ev.n} outfits`}{ev.parecidas.length ? ' · ya tienes algo igual' : ''}</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                <Press onPress={() => comprar(d)} style={{ backgroundColor: C.ink, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 }}><Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 13 }}>Ya lo compré</Text></Press>
                <Press onPress={() => quitar(d)} style={{ backgroundColor: C.chip, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 }}><Text selectable={false} style={{ color: C.ink, fontWeight: '600', fontSize: 13 }}>Quitar</Text></Press>
              </View>
            </View>
          </FadeIn>
        ))}
      </ScrollView>
    </Modal>
  );
}

// ---------- Armar outfit a mano (nota en vivo) ----------
function Fila({ titulo, lista, sel, onSel, opcional }) {
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={T.label}>{titulo}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
        {opcional ? <Press onPress={() => onSel(null)} style={{ width: 64, height: 76, borderRadius: 12, marginRight: 8, borderWidth: 2, borderColor: sel == null ? C.accent : C.line, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ fontSize: 12, color: C.muted, textAlign: 'center' }}>Sin capa</Text></Press> : null}
        {lista.map((x) => (
          <Press key={x.id} onPress={() => { onSel(x.id); Haptics.selectionAsync().catch(() => {}); }} style={{ marginRight: 8, borderRadius: 14, borderWidth: 2, borderColor: sel === x.id ? C.accent : 'transparent', padding: 2, transform: [{ scale: sel === x.id ? 1.06 : 1 }] }}>
            <MiniFoto it={x} w={64} h={76} />
          </Press>
        ))}
      </ScrollView>
    </View>
  );
}
export function ArmarMano({ visible, onClose, items, onUso, extra }) {
  const disp = useMemo(() => disponibles(items), [items]);
  const de = (c) => disp.filter((x) => x.cat === c);
  const [sel, setSel] = useState({});
  useEffect(() => {
    if (!visible) return;
    const p = (c) => (de(c)[0] || {}).id;
    setSel({ Arriba: p('Arriba'), Abajo: p('Abajo'), Zapatos: p('Zapatos'), Encima: null });
  }, [visible]);
  const byId = useMemo(() => Object.fromEntries(items.map((x) => [x.id, x])), [items]);
  const ids = ['Encima', 'Arriba', 'Abajo', 'Zapatos'].map((c) => sel[c]).filter(Boolean);
  const o = ids.length ? ropaDeIds(ids, byId) : null;
  const rev = o ? revisar(o.r) : null;
  if (o && rev) o.r.medias = rev.medias;
  const malas = rev ? rev.reglas.filter((x) => !x.ok) : [];
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>Armar a mano</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Toca una prenda de cada fila. La nota cambia en vivo.</Text>
        <View style={[card, { padding: 14, marginTop: 12, flexDirection: 'row', alignItems: 'center' }]}>
          {o ? <Muneco ropa={o.r} height={190} /> : <View style={{ width: 110, height: 190 }} />}
          <View style={{ flex: 1, marginLeft: 12 }}>
            {rev ? <NotaAnimada nota={rev.nota} /> : <Text style={T.body}>Elige arriba, abajo y zapatos.</Text>}
            {malas.slice(0, 3).map((x, i) => <Text key={i} style={[T.small, { color: C.bad, marginTop: 4 }]}>{x.mal}</Text>)}
            {rev && !malas.length ? <Text style={[T.small, { color: C.good, marginTop: 4, fontWeight: '700' }]}>Todo combina perfecto.</Text> : null}
          </View>
        </View>
        <Fila titulo="CAPA (OPCIONAL)" lista={de('Encima')} sel={sel.Encima} onSel={(id) => setSel({ ...sel, Encima: id })} opcional />
        <Fila titulo="ARRIBA" lista={de('Arriba')} sel={sel.Arriba} onSel={(id) => setSel({ ...sel, Arriba: id })} />
        <Fila titulo="ABAJO" lista={de('Abajo')} sel={sel.Abajo} onSel={(id) => setSel({ ...sel, Abajo: id })} />
        <Fila titulo="ZAPATOS" lista={de('Zapatos')} sel={sel.Zapatos} onSel={(id) => setSel({ ...sel, Zapatos: id })} />
        {o ? (
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <Button title="Me lo pongo hoy" onPress={() => { onUso(o.piezas.map((p) => p.id)); onClose(); }} style={{ flex: 1 }} />
            {extra ? extra(o.piezas, rev) : null}
          </View>
        ) : null}
      </ScrollView>
    </Modal>
  );
}

// ---------- Tarjeta bonita para compartir un outfit ----------
export function CompartirOutfit({ piezas, nota }) {
  const ref = useRef(null);
  const [listo, setListo] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const compartir = async () => {
    if (ocupado) return;
    setOcupado(true); setListo(true);
    try {
      await new Promise((r) => setTimeout(r, 450));
      const uri = await captureRef(ref, { format: 'png', quality: 1 });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Compartir mi outfit' });
    } catch (e) {}
    setOcupado(false); setListo(false);
  };
  const ancho = 360;
  const celda = piezas.length > 3 ? 160 : 160;
  return (
    <>
      <Press onPress={compartir} style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: C.chip }}><Text selectable={false} style={{ fontSize: 13, fontWeight: '700', color: C.ink }}>{ocupado ? 'Preparando…' : 'Compartir'}</Text></Press>
      {listo ? (
        <View style={{ position: 'absolute', left: -3000, top: 0 }} pointerEvents="none">
          <View ref={ref} collapsable={false} style={{ width: ancho, backgroundColor: '#F6F1E9', padding: 20, borderRadius: 0 }}>
            <Text style={{ fontSize: 12, letterSpacing: 3, color: '#8A7A6A', fontWeight: '700' }}>MI OUTFIT DE HOY</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
              {piezas.map((p) => (
                <View key={p.id} style={{ width: celda, alignItems: 'center' }}>
                  {p.uri ? <Image source={{ uri: p.uri }} style={{ width: celda, height: celda * 1.15, borderRadius: 14, backgroundColor: '#EDE3D6' }} resizeMode="cover" /> : <View style={{ width: celda, height: celda * 1.15, borderRadius: 14, backgroundColor: '#EDE3D6', alignItems: 'center', justifyContent: 'center' }}><Prenda tipo={tipoDe(p)} hex={p.hex} size={120} /></View>}
                  <Text style={{ fontSize: 13, color: '#2B1F17', marginTop: 4 }} numberOfLines={1}>{p.nombre || p.color || p.cat}</Text>
                </View>
              ))}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 16 }}>
              {nota != null ? <Text style={{ fontSize: 30, fontWeight: '800', color: '#6E1A2C' }}>{nota}<Text style={{ fontSize: 15, color: '#8A7A6A' }}>/10</Text></Text> : <View />}
              <Text style={{ fontSize: 12, color: '#8A7A6A' }}>Best Outfits</Text>
            </View>
          </View>
        </View>
      ) : null}
    </>
  );
}

// ---------- Avisos: prestadas y ropa guardada por temporada ----------
const diasDesde = (t) => Math.max(0, Math.floor((Date.now() - (t || Date.now())) / 86400000));
export function AvisosArmario({ items, onCambiar }) {
  const [sens, setSens] = useState(null);
  useEffect(() => { leer('clima:ultimo', null).then((c) => { if (c && c.sens != null) setSens(c.sens); else if (c && c.max != null) setSens(c.max); }); }, [items.length]);
  const prestadas = items.filter((x) => x.estado === 'prestada');
  const guardadas = items.filter((x) => x.estado === 'guardada');
  const deCalor = guardadas.filter((x) => NO_FRIO.includes(tipoDe(x)) || FRESCO.includes(tipoDe(x)));
  const deFrio = guardadas.filter((x) => x.cat === 'Encima' || CALIENTE.includes(tipoDe(x)));
  const sacar = sens == null ? [] : sens >= 24 ? deCalor : sens <= 15 ? deFrio : [];
  if (!prestadas.length && !sacar.length) return null;
  return (
    <View style={[card, { padding: 14, marginTop: 14 }]}>
      {prestadas.length ? (
        <>
          <Text style={T.h3}>Ropa prestada</Text>
          {prestadas.map((x) => (
            <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
              <MiniFoto it={x} w={40} h={46} />
              <Text style={{ flex: 1, color: C.ink }}>{x.nombre || x.cat}{x.prestadaA ? ` la tiene ${x.prestadaA}` : ' está prestada'}{x.prestadaFecha ? ` desde hace ${diasDesde(x.prestadaFecha)} días` : ''}.{diasDesde(x.prestadaFecha) >= 14 ? ' Ya es hora de pedirla.' : ''}</Text>
              <Press onPress={() => onCambiar(x.id, { estado: 'disponible', prestadaA: '', prestadaFecha: null })} style={{ backgroundColor: C.chip, borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 }}><Text selectable={false} style={{ fontSize: 12, fontWeight: '700', color: C.ink }}>Ya volvió</Text></Press>
            </View>
          ))}
        </>
      ) : null}
      {sacar.length ? (
        <View style={{ marginTop: prestadas.length ? 14 : 0 }}>
          <Text style={T.h3}>{sens >= 24 ? 'Ya hace calor' : 'Ya hace frío'}</Text>
          <Text style={T.small}>Tienes {sacar.length} {sacar.length === 1 ? 'prenda guardada' : 'prendas guardadas'} para este clima. ¿Las sacas para que te las sugiera?</Text>
          <Button title="Sacarlas al armario" kind="light" onPress={() => sacar.forEach((x) => onCambiar(x.id, { estado: 'disponible' }))} style={{ marginTop: 8 }} />
        </View>
      ) : null}
    </View>
  );
}

// ---------- Dónde guardas cada prenda ----------
export const LUGARES = ['Clóset', 'Gaveta', 'Colgada', 'Maleta', 'Otro'];
// ---------- Para no repetir ante la misma gente ----------
export function evitarPorLugar(diario, lugar, dias = 21) {
  const ev = {};
  if (!lugar) return ev;
  const lim = Date.now() - dias * 86400000;
  diario.filter((d) => d.lugar === lugar && new Date(d.fecha + 'T12:00:00').getTime() >= lim).forEach((d) => d.ids.forEach((id) => { ev[id] = (ev[id] || 0) + 1; }));
  return ev;
}
