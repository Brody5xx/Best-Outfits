// ¿Lo compro?, lista de deseos, armar outfit a mano, tarjeta para compartir y avisos del armario
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, Modal, Pressable, ScrollView, TextInput, View, Dimensions, ActivityIndicator } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import { C, T, card } from './theme';
import { FadeIn, Press, Chip, Button, Prenda, Muneco, Text, NotaAnimada } from './ui';
import { coloresDeFoto, FotoGotero } from './ColorReal';
import { leer, guardar, tipoDe, nombreTipo, outfitsCon, revisar, disponibles, paraVestir, CALIENTE, FRESCO, NO_FRIO, catDe, CON_DEBAJO, DEBAJO_OK } from './armario';
import { ropaDeIds } from './retos';
import { hsl, esNeutro, luz } from './estiloReglas';
import { tomarFoto, achicar, guardarFoto } from './fotos';
import { reconocerPrenda, leerClave } from './ia';
import { WARDROBE_COLORS } from './data';

const W = Dimensions.get('window').width;
export const K_DESEOS = 'deseos:lista';

export function MiniFoto({ it, w = 56, h = 64 }) {
  if (it.uri) return <Image source={{ uri: it.uri }} style={{ width: w, height: h, borderRadius: 10, backgroundColor: C.chip }} resizeMode="cover" />;
  return <View style={{ width: w, height: h, borderRadius: 10, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}><Prenda tipo={tipoDe(it)} hex={it.hex} size={Math.min(w, h) - 6} /></View>;
}

// ---------- Cálculo: ¿cómo le va a una prenda nueva con tu armario? ----------
export function evaluarCompra(nueva, items) {
  const base = paraVestir(items);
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
export function LoCompro({ visible, onClose, items, onAbrirDeseos, Comprar }) {
  const [online, setOnline] = useState(null);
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
      let cs = d.colores, cc = c0;
      // el color se mide en la foto (más confiable que lo que adivina la IA)
      try { const m = await coloresDeFoto(u); if (m.length) { cs = m; cc = m[0]; } } catch (e) {}
      setPrenda({ id: 'nueva', cat, tipo: d.tipo, nombre: d.nombre || nombreTipo(d.tipo), hex: cc.hex, color: cc.name, other: cc.tipo === 'evitar', colores: cs, uri: u });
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
        {uri ? <FadeIn style={{ marginTop: 16 }}><FotoGotero uri={uri} onColor={(c) => prenda && setPrenda({ ...prenda, hex: c.hex, color: c.name, other: c.tipo === 'evitar', colores: [c, ...(prenda.colores || []).filter((x) => x.hex !== c.hex)] })} /></FadeIn> : null}
        {prenda ? <Text style={[T.small, { marginTop: 6 }]}>Color medido en tu foto: {prenda.color}. Si no es exacto, toca la tela en la foto.</Text> : null}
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
            {Comprar ? <Button title="Buscarlo más barato en internet" kind="light" onPress={() => setOnline({ nombre: prenda.nombre, tipo: prenda.tipo, hex: prenda.hex })} style={{ marginTop: 8 }} /> : null}
          </FadeIn>
        ) : null}
      </ScrollView>
      {Comprar ? <Comprar visible={!!online} prenda={online} onClose={() => setOnline(null)} /> : null}
    </Modal>
  );
}

// ---------- Lista de deseos ----------
export function Deseos({ visible, onClose, items, onComprado, Comprar }) {
  const [l, setL] = useState([]);
  const [online, setOnline] = useState(null);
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
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                <Press onPress={() => comprar(d)} style={{ backgroundColor: C.ink, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 }}><Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 13 }}>Ya lo compré</Text></Press>
                {Comprar ? <Press onPress={() => setOnline({ nombre: d.nombre, tipo: d.tipo, hex: d.hex })} style={{ backgroundColor: C.accent, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 }}><Text selectable={false} style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>Dónde comprar</Text></Press> : null}
                <Press onPress={() => quitar(d)} style={{ backgroundColor: C.chip, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 }}><Text selectable={false} style={{ color: C.ink, fontWeight: '600', fontSize: 13 }}>Quitar</Text></Press>
              </View>
            </View>
          </FadeIn>
        ))}
      </ScrollView>
      {Comprar ? <Comprar visible={!!online} prenda={online} onClose={() => setOnline(null)} /> : null}
    </Modal>
  );
}

// ---------- Armar outfit a mano (nota en vivo) ----------
export function Fila({ titulo, lista, sel, onSel, opcional }) {
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={T.label}>{titulo}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
        {opcional ? <Press onPress={() => onSel(null)} style={{ width: 64, height: 76, borderRadius: 12, marginRight: 8, borderWidth: 2, borderColor: sel == null ? C.accent : C.line, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ fontSize: 12, color: C.muted, textAlign: 'center' }}>Nada</Text></Press> : null}
        {lista.map((x) => (
          <Press key={x.id} onPress={() => { onSel(x.id); Haptics.selectionAsync().catch(() => {}); }} style={{ marginRight: 8, borderRadius: 14, borderWidth: 2, borderColor: sel === x.id ? C.accent : 'transparent', padding: 2, transform: [{ scale: sel === x.id ? 1.06 : 1 }] }}>
            <MiniFoto it={x} w={64} h={76} />
          </Press>
        ))}
      </ScrollView>
    </View>
  );
}
export function ArmarMano({ visible, onClose, items, onUso, extra, onAbrigo }) {
  const disp = useMemo(() => paraVestir(items), [items]);
  const de = (c) => disp.filter((x) => x.cat === c);
  const [sel, setSel] = useState({});
  useEffect(() => {
    if (!visible) return;
    const p = (c) => (de(c)[0] || {}).id;
    setSel({ Arriba: p('Arriba'), Abajo: p('Abajo'), Zapatos: p('Zapatos'), Encima: null, Debajo: null });
  }, [visible]);
  const byId = useMemo(() => Object.fromEntries(items.map((x) => [x.id, x])), [items]);
  const ids = ['Encima', 'Arriba', 'Debajo', 'Abajo', 'Zapatos'].map((c) => sel[c]).filter(Boolean).filter((x, i, l) => l.indexOf(x) === i);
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
        {CON_DEBAJO.includes(tipoDe(byId[sel.Arriba] || {})) ? <Fila titulo="DEBAJO (FRANELA O CAMISETA)" lista={de('Arriba').filter((x) => DEBAJO_OK.includes(tipoDe(x)) && x.id !== sel.Arriba)} sel={sel.Debajo} onSel={(id) => setSel({ ...sel, Debajo: id })} opcional /> : null}
        <Fila titulo="ABAJO" lista={de('Abajo')} sel={sel.Abajo} onSel={(id) => setSel({ ...sel, Abajo: id })} />
        <Fila titulo="ZAPATOS" lista={de('Zapatos')} sel={sel.Zapatos} onSel={(id) => setSel({ ...sel, Zapatos: id })} />
        {o ? (
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <Button title="Me lo pongo hoy" onPress={() => { onUso(o.piezas.map((p) => p.id)); onClose(); }} style={{ flex: 1 }} />
            {extra ? extra(o.piezas, rev) : null}
          </View>
        ) : null}
        {o && onAbrigo ? <Button title="¿Qué abrigo le pongo?" kind="light" onPress={() => onAbrigo(o.piezas.filter((p) => p.cat !== 'Encima').map((p) => p.id))} style={{ marginTop: 10 }} /> : null}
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

// =====================================================================
// v1.27
// =====================================================================
import Svg, { Circle as SCircle, G as SG, Line as SLine } from 'react-native-svg';
import { Accelerometer } from 'expo-sensors';
import { queMePongo, OCASIONES, hoyStr, usoDe, ocasionInfo } from './armario';
import { estadoLavado, leerLavado } from './cuidado';
import { estacionActual, dE } from './perfil';
import { analizarLook } from './ia';
import { colorCercano } from './data';

// ---------- Planes: outfit apartado para un día exacto ----------
export const K_PLANES = 'planes:lista';
export function evitarReservadas(planes, dias = 10) {
  const ev = {};
  const hoy = hoyStr();
  const lim = hoyStr(new Date(Date.now() + dias * 86400000));
  (planes || []).filter((p) => p.fecha > hoy && p.fecha <= lim).forEach((p) => p.ids.forEach((id) => { ev[id] = (ev[id] || 0) + 10; }));
  return ev;
}
export const unirEvitar = (...l) => l.reduce((m, e) => { Object.entries(e || {}).forEach(([k, v]) => { m[k] = (m[k] || 0) + v; }); return m; }, {});
const fechaTxt = (f) => { const d = new Date(f + 'T12:00:00'); return d.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }); };

export function PlanearDia({ visible, onClose, items, diario }) {
  const [planes, setPlanes] = useState([]);
  const [nuevo, setNuevo] = useState(null);
  useEffect(() => { if (visible) { leer(K_PLANES, []).then((l) => { const hoy = hoyStr(); const v = l.filter((p) => p.fecha >= hoy); setPlanes(v); if (v.length !== l.length) guardar(K_PLANES, v); }); setNuevo(null); } }, [visible]);
  const dias = useMemo(() => Array.from({ length: 60 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return hoyStr(d); }), [visible]);
  const byId = useMemo(() => Object.fromEntries(items.map((x) => [x.id, x])), [items]);
  const disp = paraVestir(items);
  const sugerir = () => {
    const o = queMePongo(items, nuevo.oc, null, evitarReservadas(planes, 400), diario, {});
    if (o) setNuevo({ ...nuevo, sel: { Encima: o.piezas.find((p) => p.cat === 'Encima')?.id || null, Arriba: o.piezas.find((p) => p.cat === 'Arriba')?.id, Abajo: o.piezas.find((p) => p.cat === 'Abajo')?.id, Zapatos: o.piezas.find((p) => p.cat === 'Zapatos')?.id } });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };
  const ids = nuevo ? ['Encima', 'Arriba', 'Abajo', 'Zapatos'].map((c) => nuevo.sel[c]).filter(Boolean) : [];
  const o = ids.length ? ropaDeIds(ids, byId) : null;
  const rev = o ? revisar(o.r) : null;
  const guardarPlan = async () => {
    const p = { id: Date.now().toString(36), titulo: nuevo.titulo.trim() || 'Mi plan', fecha: nuevo.fecha, oc: nuevo.oc, ids };
    const l = [...planes, p].sort((a, b) => a.fecha.localeCompare(b.fecha));
    setPlanes(l); await guardar(K_PLANES, l); setNuevo(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  const quitar = async (p) => { const l = planes.filter((x) => x.id !== p.id); setPlanes(l); await guardar(K_PLANES, l); };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Button title="← Volver" kind="light" onPress={nuevo ? () => setNuevo(null) : onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>Planear un día</Text>
        {!nuevo ? (
          <>
            <Text style={[T.body, { marginTop: 6 }]}>Aparta el outfit de una boda, una entrevista o un viaje. Los días antes no te sugiero esas prendas, para que estén limpias.</Text>
            <Button title="Nuevo plan" onPress={() => setNuevo({ titulo: '', fecha: dias[6], oc: 'cita', sel: {} })} style={{ marginTop: 14 }} />
            {!planes.length ? <Text style={[T.body, { marginTop: 18 }]}>No tienes planes todavía.</Text> : planes.map((p, i) => {
              const r = ropaDeIds(p.ids, byId);
              return (
                <FadeIn key={p.id} delay={i * 60} style={[card, { padding: 14, marginTop: 12 }]}>
                  <Text style={T.h3}>{p.titulo}</Text>
                  <Text style={T.small}>{fechaTxt(p.fecha)}</Text>
                  <ScrollView horizontal style={{ marginTop: 8 }}>{p.ids.map((id) => byId[id]).filter(Boolean).map((x) => <View key={x.id} style={{ marginRight: 8 }}><MiniFoto it={x} /></View>)}</ScrollView>
                  {r ? <Text style={[T.small, { marginTop: 6 }]}>Nota {revisar(r.r).nota}/10</Text> : <Text style={[T.small, { color: C.bad }]}>Faltan prendas de este outfit.</Text>}
                  <Press onPress={() => quitar(p)} style={{ alignSelf: 'flex-end' }}><Text selectable={false} style={{ color: C.muted, fontSize: 12 }}>Borrar plan</Text></Press>
                </FadeIn>
              );
            })}
          </>
        ) : (
          <>
            <TextInput value={nuevo.titulo} onChangeText={(v) => setNuevo({ ...nuevo, titulo: v })} placeholder="¿Qué es? (ej. Boda de mi primo)" placeholderTextColor={C.muted} style={{ backgroundColor: C.panel ? C.bg : C.bg, borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 12, color: C.ink, marginTop: 12 }} />
            <Text style={[T.label, { marginTop: 14 }]}>Fecha</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
              {dias.map((f) => { const d = new Date(f + 'T12:00:00'); return (
                <Press key={f} onPress={() => setNuevo({ ...nuevo, fecha: f })} style={{ width: 58, paddingVertical: 8, marginRight: 6, borderRadius: 12, alignItems: 'center', backgroundColor: nuevo.fecha === f ? C.ink : C.chip }}>
                  <Text selectable={false} style={{ fontSize: 11, color: nuevo.fecha === f ? C.bg : C.muted }}>{d.toLocaleDateString('es', { weekday: 'short' })}</Text>
                  <Text selectable={false} style={{ fontSize: 18, fontWeight: '700', color: nuevo.fecha === f ? C.bg : C.ink }}>{d.getDate()}</Text>
                  <Text selectable={false} style={{ fontSize: 10, color: nuevo.fecha === f ? C.bg : C.muted }}>{d.toLocaleDateString('es', { month: 'short' })}</Text>
                </Press>
              ); })}
            </ScrollView>
            <Text style={[T.label, { marginTop: 14 }]}>Ocasión</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>{OCASIONES.map((x) => <Chip key={x.k} label={x.t} active={nuevo.oc === x.k} onPress={() => setNuevo({ ...nuevo, oc: x.k })} />)}</View>
            <Button title="Sugiéreme un outfit" kind="light" onPress={sugerir} style={{ marginTop: 10 }} />
            {o ? <View style={[card, { padding: 12, marginTop: 12, flexDirection: 'row', alignItems: 'center' }]}><Muneco ropa={o.r} height={170} /><View style={{ marginLeft: 12 }}>{rev ? <NotaAnimada nota={rev.nota} /> : null}</View></View> : null}
            <Fila titulo="CAPA (OPCIONAL)" lista={disp.filter((x) => x.cat === 'Encima')} sel={nuevo.sel.Encima} onSel={(id) => setNuevo({ ...nuevo, sel: { ...nuevo.sel, Encima: id } })} opcional />
            <Fila titulo="ARRIBA" lista={disp.filter((x) => x.cat === 'Arriba')} sel={nuevo.sel.Arriba} onSel={(id) => setNuevo({ ...nuevo, sel: { ...nuevo.sel, Arriba: id } })} />
            <Fila titulo="ABAJO" lista={disp.filter((x) => x.cat === 'Abajo')} sel={nuevo.sel.Abajo} onSel={(id) => setNuevo({ ...nuevo, sel: { ...nuevo.sel, Abajo: id } })} />
            <Fila titulo="ZAPATOS" lista={disp.filter((x) => x.cat === 'Zapatos')} sel={nuevo.sel.Zapatos} onSel={(id) => setNuevo({ ...nuevo, sel: { ...nuevo.sel, Zapatos: id } })} />
            <Button title="Guardar plan" onPress={guardarPlan} disabled={!o} style={{ marginTop: 16 }} />
          </>
        )}
      </ScrollView>
    </Modal>
  );
}
// En el día del plan: tarjeta arriba en el armario
export function PlanDeHoy({ items, onUso }) {
  const [p, setP] = useState(null);
  useEffect(() => { leer(K_PLANES, []).then((l) => setP(l.find((x) => x.fecha === hoyStr()) || null)); }, [items.length]);
  if (!p) return null;
  const byId = Object.fromEntries(items.map((x) => [x.id, x]));
  const piezas = p.ids.map((id) => byId[id]).filter(Boolean);
  return (
    <FadeIn style={[card, { padding: 14, marginTop: 14, borderWidth: 1.5, borderColor: C.accent }]}>
      <Text style={T.label}>Hoy es el día</Text>
      <Text style={T.h2}>{p.titulo}</Text>
      <Text style={T.small}>Este es el outfit que apartaste:</Text>
      <ScrollView horizontal style={{ marginTop: 8 }}>{piezas.map((x) => <View key={x.id} style={{ marginRight: 8 }}><MiniFoto it={x} w={70} h={82} /></View>)}</ScrollView>
      <Button title="Me lo pongo" onPress={() => onUso(p.ids, p.oc)} style={{ marginTop: 10 }} />
    </FadeIn>
  );
}

// ---------- Hace un año ----------
export function HaceUnAno({ items, diario, onUso }) {
  const [foto, setFoto] = useState(null);
  const e = useMemo(() => {
    for (const k of [0, -1, 1, -2, 2, -3, 3]) {
      const d = new Date(); d.setFullYear(d.getFullYear() - 1); d.setDate(d.getDate() + k);
      const f = hoyStr(d);
      const x = diario.find((y) => y.fecha === f);
      if (x) return x;
    }
    return null;
  }, [diario]);
  useEffect(() => { if (e) leer('diario:fotos', {}).then((m) => setFoto(m[e.fecha] || null)); }, [e]);
  if (!e) return null;
  const byId = Object.fromEntries(items.map((x) => [x.id, x]));
  const piezas = e.ids.map((id) => byId[id]).filter(Boolean);
  if (!piezas.length && !foto) return null;
  return (
    <FadeIn style={[card, { padding: 14, marginTop: 14 }]}>
      <Text style={T.label}>Hace un año</Text>
      <Text style={T.h3}>Esto te pusiste el {fechaTxt(e.fecha)}</Text>
      <ScrollView horizontal style={{ marginTop: 8 }}>
        {foto ? <Image source={{ uri: foto }} style={{ width: 70, height: 82, borderRadius: 10, marginRight: 8 }} /> : null}
        {piezas.map((x) => <View key={x.id} style={{ marginRight: 8 }}><MiniFoto it={x} w={70} h={82} /></View>)}
      </ScrollView>
      {piezas.length >= 3 ? <Button title="Repetirlo hoy" kind="light" onPress={() => onUso(piezas.map((x) => x.id))} style={{ marginTop: 10 }} /> : null}
    </FadeIn>
  );
}

// ---------- Ropa limpia que te queda ----------
export function diasLimpios(items, diario, lav) {
  const disp = disponibles(items);
  const est = Object.fromEntries(estadoLavado(disp, diario, lav).map((x) => [x.it.id, x]));
  const quedan = (cat) => disp.filter((x) => x.cat === cat).reduce((s, x) => { const e = est[x.id]; return s + (e ? Math.max(0, e.lim - e.usos) : 1); }, 0);
  return Math.min(quedan('Arriba'), quedan('Abajo') + disp.filter((x) => x.cat === 'Arriba' && (tipoDe(x) || '').startsWith('vestido')).length);
}
export function RopaLimpia({ items, diario }) {
  const [lav, setLav] = useState(null);
  useEffect(() => { leerLavado().then(setLav); }, [diario.length, items.length]);
  if (!lav || items.length < 4) return null;
  const n = diasLimpios(items, diario, lav);
  if (n > 3) return null;
  const d = new Date(); d.setDate(d.getDate() + Math.max(0, n - 1));
  return (
    <FadeIn style={[card, { padding: 14, marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: n <= 1 ? C.bad : C.warn, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.bg, fontWeight: '800', fontSize: 22 }}>{n}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={T.h3}>{n === 0 ? 'Ya no te queda ropa limpia' : `Te ${n === 1 ? 'queda 1 día' : `quedan ${n} días`} de ropa limpia`}</Text>
        <Text style={T.small}>{n === 0 ? 'Toca lavar hoy.' : `Lava a más tardar el ${d.toLocaleDateString('es', { weekday: 'long' })}.`}</Text>
      </View>
    </FadeIn>
  );
}

// ---------- Rueda de colores de tu armario ----------
export function RuedaColores({ visible, onClose, items }) {
  const esc = useRef(new Animated.Value(0)).current;
  const giro = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!visible) return;
    esc.setValue(0); giro.setValue(0);
    Animated.parallel([Animated.spring(esc, { toValue: 1, friction: 6, useNativeDriver: true }), Animated.timing(giro, { toValue: 1, duration: 900, useNativeDriver: true })]).start();
  }, [visible]);
  const S = Math.min(W - 40, 340), c = S / 2;
  const e = estacionActual();
  const ropa = items.filter((x) => ['Arriba', 'Abajo', 'Zapatos', 'Encima', 'Accesorio'].includes(x.cat) && x.hex);
  const neutros = ropa.filter((x) => esNeutro(x.hex));
  const color = ropa.filter((x) => !esNeutro(x.hex));
  const pal = (e.mejores || []).slice(0, 12).map(([n, h]) => ({ n, h, tiene: ropa.filter((x) => dE(x.hex, h) < 18).length }));
  const faltan = pal.filter((p) => !p.tiene);
  const sobran = pal.filter((p) => p.tiene >= 3);
  const fuera = ropa.filter((x) => x.other);
  const pos = (h, r) => [c + r * Math.cos(((h - 90) * Math.PI) / 180), c + r * Math.sin(((h - 90) * Math.PI) / 180)];
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>Tus colores</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Cada punto es una prenda tuya. El aro de afuera son los colores de tu paleta: los vacíos son los que te faltan.</Text>
        <Animated.View style={{ alignSelf: 'center', marginTop: 16, transform: [{ scale: esc }, { rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] }) }] }}>
          <Svg width={S} height={S}>
            <SCircle cx={c} cy={c} r={c - 4} fill={C.card || '#fff'} stroke={C.line} />
            <SCircle cx={c} cy={c} r={c * 0.28} fill="none" stroke={C.line} strokeDasharray="3,4" />
            {[0, 60, 120, 180, 240, 300].map((h) => { const [x, y] = pos(h, c * 0.72); return <SLine key={h} x1={c} y1={c} x2={x} y2={y} stroke={C.line} strokeWidth={0.6} />; })}
            {pal.map((p, i) => { const [x, y] = pos(hsl(p.h).h, c - 18); return <SCircle key={'p' + i} cx={x} cy={y} r={10} fill={p.tiene ? p.h : 'none'} stroke={p.h} strokeWidth={3} />; })}
            {color.map((x, i) => { const q = hsl(x.hex); const [px, py] = pos(q.h + ((i % 5) - 2) * 3, c * 0.34 + q.s * c * 0.48); return <SCircle key={x.id} cx={px} cy={py} r={7} fill={x.hex} stroke={x.other ? '#D32F2F' : '#fff'} strokeWidth={1.6} />; })}
            {neutros.map((x, i) => { const [px, py] = pos((360 / Math.max(1, neutros.length)) * i, c * 0.16); return <SCircle key={x.id} cx={px} cy={py} r={6} fill={x.hex} stroke="#fff" strokeWidth={1.4} />; })}
          </Svg>
        </Animated.View>
        <FadeIn delay={500} style={[card, { padding: 14, marginTop: 16 }]}>
          <Text style={T.h3}>{neutros.length} neutros · {color.length} de color</Text>
          {sobran.length ? <Text style={[T.body, { marginTop: 6 }]}>Tienes bastante de: {sobran.map((p) => p.n.toLowerCase()).join(', ')}.</Text> : null}
          {faltan.length ? <Text style={[T.body, { marginTop: 6, color: C.warn, fontWeight: '600' }]}>Te faltan de tu paleta: {faltan.slice(0, 6).map((p) => p.n.toLowerCase()).join(', ')}.</Text> : <Text style={[T.body, { marginTop: 6, color: C.good, fontWeight: '600' }]}>Tienes todos los colores de tu paleta.</Text>}
          {fuera.length ? <Text style={[T.small, { marginTop: 6 }]}>Los puntos con borde rojo ({fuera.length}) no son de tu paleta: úsalos lejos de la cara.</Text> : null}
        </FadeIn>
      </ScrollView>
    </Modal>
  );
}

// ---------- Recrear un look de una foto ----------
const CAT_OK = ['Arriba', 'Encima', 'Abajo', 'Zapatos', 'Accesorio'];
export function Recrear({ visible, onClose, items, onUso }) {
  const [uri, setUri] = useState(null);
  const [res, setRes] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false);
  useEffect(() => { if (visible) { setUri(null); setRes(null); setError(''); setListo(false); } }, [visible]);
  const foto = async (desde) => {
    const u = await tomarFoto(desde);
    if (!u) return;
    setUri(u); setRes(null); setError(''); setListo(false);
    if (!(await leerClave())) { setError('Conecta la IA en la pestaña IA para poder leer la foto.'); return; }
    setCargando(true);
    try {
      const img = await achicar(u, 900, true);
      const d = await analizarLook(img.base64);
      const disp = paraVestir(items);
      const usados = new Set();
      const filas = d.piezas.filter((p) => CAT_OK.includes(p.cat)).map((p) => {
        const cand = disp.filter((x) => x.cat === p.cat && !usados.has(x.id)).map((x) => ({ x, s: dE(x.hex, p.hex) + (tipoDe(x) === p.tipo ? 0 : p.cat === 'Accesorio' ? 60 : 14) })).sort((a, b) => a.s - b.s)[0];
        const ok = cand && cand.s < 38;
        if (ok) usados.add(cand.x.id);
        return { p, tuya: ok ? cand.x : null, cerca: ok && cand.s < 18 };
      });
      setRes({ estilo: d.estilo, filas });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) { setError('No pude leer el outfit de la foto. Prueba con una foto donde se vea la persona completa.'); }
    setCargando(false);
  };
  const byId = Object.fromEntries(items.map((x) => [x.id, x]));
  const ids = res ? res.filas.filter((f) => f.tuya).map((f) => f.tuya.id) : [];
  const o = ids.length ? ropaDeIds(ids, byId) : null;
  const rev = o ? revisar(o.r) : null;
  const faltan = res ? res.filas.filter((f) => !f.tuya) : [];
  const aDeseos = async () => {
    const l = await leer(K_DESEOS, []);
    const nuevos = faltan.map((f, i) => { const cc = colorCercano(f.p.hex); return { id: 'd' + Date.now().toString(36) + i, cat: f.p.cat, tipo: f.p.tipo, nombre: f.p.nombre || nombreTipo(f.p.tipo), hex: f.p.hex, color: f.p.color, other: cc?.tipo === 'evitar', fecha: Date.now() }; });
    await guardar(K_DESEOS, [...nuevos, ...l]); setListo(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>Recrear un look</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Elige una foto de un outfit que te guste (una captura de Instagram o Pinterest sirve). Lo armo con tu propia ropa y te digo qué te falta.</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button title="De la galería" onPress={() => foto('galeria')} style={{ flex: 1 }} />
          <Button title="Tomar foto" kind="light" onPress={() => foto('camara')} style={{ flex: 1 }} />
        </View>
        {uri ? <FadeIn><Image source={{ uri }} style={{ width: W - 40, height: (W - 40) * 1.2, borderRadius: 18, marginTop: 16, backgroundColor: C.chip }} resizeMode="cover" /></FadeIn> : null}
        {cargando ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}><ActivityIndicator color={C.accent} /><Text style={T.body}>Mirando el outfit…</Text></View> : null}
        {error ? <Text style={[T.body, { color: C.bad, marginTop: 12 }]}>{error}</Text> : null}
        {res ? (
          <>
            {res.estilo ? <FadeIn><Text style={[T.h3, { marginTop: 16 }]}>{res.estilo}</Text></FadeIn> : null}
            {res.filas.map((f, i) => (
              <FadeIn key={i} delay={i * 80} style={[card, { padding: 12, marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: f.p.hex, borderWidth: 1, borderColor: C.line }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', color: C.ink }}>{f.p.nombre || nombreTipo(f.p.tipo)}</Text>
                  <Text style={[T.small, { color: f.tuya ? (f.cerca ? C.good : C.warn) : C.bad, fontWeight: '600' }]}>{f.tuya ? `${f.cerca ? 'Tienes una igual' : 'Usa esta, se parece'}: ${f.tuya.nombre || f.tuya.color}` : `Te falta (${f.p.color.toLowerCase()})`}</Text>
                </View>
                {f.tuya ? <MiniFoto it={f.tuya} w={50} h={58} /> : null}
              </FadeIn>
            ))}
            {o ? (
              <FadeIn delay={300} style={[card, { padding: 14, marginTop: 14, flexDirection: 'row', alignItems: 'center' }]}>
                <Muneco ropa={o.r} height={180} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={T.label}>Tu versión</Text>
                  {rev ? <NotaAnimada nota={rev.nota} /> : null}
                  <Button title="Me lo pongo hoy" onPress={() => { onUso(ids); onClose(); }} style={{ marginTop: 10 }} />
                </View>
              </FadeIn>
            ) : res.filas.length ? <Text style={[T.body, { marginTop: 12 }]}>Te faltan piezas principales para armarlo completo.</Text> : null}
            {faltan.length ? <Button title={listo ? 'Agregado a tu lista de deseos' : `Agregar lo que falta a la lista de deseos (${faltan.length})`} kind="light" disabled={listo} onPress={aDeseos} style={{ marginTop: 12 }} /> : null}
          </>
        ) : null}
      </ScrollView>
    </Modal>
  );
}

// ---------- Outfit sorpresa: sacude el teléfono ----------
export function useSacudir(onSacudir, activo = true) {
  const ult = useRef(0);
  const cb = useRef(onSacudir); cb.current = onSacudir;
  useEffect(() => {
    if (!activo) return;
    let sub;
    try {
      Accelerometer.setUpdateInterval(120);
      sub = Accelerometer.addListener(({ x, y, z }) => {
        const g = Math.sqrt(x * x + y * y + z * z);
        if (g > 2.4 && Date.now() - ult.current > 2500) { ult.current = Date.now(); cb.current(); }
      });
    } catch (e) {}
    return () => { try { sub && sub.remove(); } catch (e) {} };
  }, [activo]);
}
function Rodillo({ lista, final, parar, delay }) {
  const [it, setIt] = useState(lista[0]);
  const rebote = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!lista.length) return;
    let vivo = true, t = 0, vel = 60;
    const paso = () => {
      if (!vivo) return;
      t += vel;
      if (t > parar) {
        setIt(final);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        rebote.setValue(0.8); Animated.spring(rebote, { toValue: 1, friction: 4, useNativeDriver: true }).start();
        return;
      }
      setIt(lista[Math.floor(Math.random() * lista.length)]);
      if (t > parar * 0.6) vel += 25;
      setTimeout(paso, vel);
    };
    const h = setTimeout(paso, delay);
    return () => { vivo = false; clearTimeout(h); };
  }, [final]);
  return (
    <Animated.View style={{ transform: [{ scale: rebote }], borderRadius: 16, padding: 3, backgroundColor: C.chip, marginBottom: 8 }}>
      {it ? <MiniFoto it={it} w={W * 0.42} h={W * 0.32} /> : null}
    </Animated.View>
  );
}
export function Sorpresa({ visible, onClose, items, diario, onUso }) {
  const [o, setO] = useState(null);
  const [vuelta, setVuelta] = useState(0);
  const [fin, setFin] = useState(false);
  const girar = async () => {
    const c = await leer('clima:ultimo', null).catch(() => null);
    const r = queMePongo(items, 'casual', null, {}, diario, { temp: c?.sens ?? null });
    setFin(false); setO(r); setVuelta((v) => v + 1);
    setTimeout(() => setFin(true), 2300);
  };
  useEffect(() => { if (visible) girar(); }, [visible]);
  const disp = paraVestir(items);
  const cats = o ? ['Arriba', 'Abajo', 'Zapatos'].map((c) => ({ c, final: o.piezas.find((p) => p.cat === c) || o.piezas.find((p) => c === 'Abajo' && (tipoDe(p) || '').startsWith('vestido')) })).filter((x) => x.final) : [];
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(20,14,10,0.7)', justifyContent: 'center', padding: 24 }}>
        <View style={[card, { padding: 18, alignItems: 'center' }]}>
          <Text style={T.label}>Outfit sorpresa</Text>
          {!o ? <Text style={[T.body, { marginTop: 10 }]}>Necesitas ropa de arriba, de abajo y zapatos.</Text> : (
            <View style={{ marginTop: 12 }}>
              {cats.map((x, i) => <Rodillo key={x.c + vuelta} lista={disp.filter((p) => p.cat === x.c)} final={x.final} parar={1100 + i * 500} delay={0} />)}
            </View>
          )}
          {o && fin ? <FadeIn style={{ alignItems: 'center' }}><NotaAnimada nota={o.rev.nota} /></FadeIn> : null}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, alignSelf: 'stretch' }}>
            <Button title="Otra vez" kind="light" onPress={girar} style={{ flex: 1 }} />
            {o ? <Button title="Me lo pongo" disabled={!fin} onPress={() => { onUso(o.piezas.map((p) => p.id), 'casual'); onClose(); }} style={{ flex: 1 }} /> : null}
          </View>
          <Press onPress={onClose} style={{ marginTop: 10, padding: 6 }}><Text selectable={false} style={{ color: C.muted }}>Cerrar</Text></Press>
          <Text style={[T.small, { marginTop: 4, textAlign: 'center' }]}>Sacude el teléfono en tu armario para otro outfit sorpresa.</Text>
        </View>
      </View>
    </Modal>
  );
}

// ---------- Qué hay de nuevo (después de actualizar) ----------
export const VERSION_NOVEDADES = '1.58';
const NOVEDADES = [
  ['Combina con tu ropa', 'En Outfits completos, toca el cuadro verde de outfits extra (o el texto Va con tu…) y ves, pieza por pieza, la ropa de tu armario con la que combina cada prenda nueva, con fotos y separada en capas, arriba, pantalones y zapatos.'],
  ['Looks completos 100% nuevos', 'En Outfits completos todo es para comprar: ninguna pieza se parece a lo que ya tienes. Ves el precio aproximado del look y, de extra, con qué ropa tuya combina cada pieza y cuántos outfits más te da.'],
  ['El look con marcas reales', 'Toca Armar este look con marcas reales: la IA elige marca y modelo de cada pieza dentro de tu presupuesto, con el total aproximado, fotos reales y dónde lo venden.'],
  ['Búsquedas bien traducidas', 'El color se traduce por su nombre (azul rey es royal blue) y nunca se usan palabras que son marcas, como purple u off white.'],
  ['Outfits completos para comprar', 'En Lo que me falta: elige un estilo (casual, trabajo, Old Money, cita, street o deportivo) y te armo outfits completos en tus colores: arriba, abajo, zapatos y capa si hace frío. Te dice qué piezas ya tienes, cada una con Dónde comprar, y puedes ver el look completo en fotos reales.'],
  ['Búsquedas más exactas', 'Las búsquedas en las tiendas ya no usan nombres de color que también son marcas, como Off-White.'],
  ['Plan de compras', 'En Compras: prueba muchas prendas en los colores de tu paleta con tu armario y te dice cuáles comprar primero, con cuántos outfits nuevos te da cada una. Cada una tiene Dónde comprarlo y A mis deseos.'],
  ['¿Lo compro? más exacto', 'El color de la prenda de la tienda ahora se mide en tu foto, y puedes tocar la tela para elegirlo exacto. También tiene Buscarlo más barato en internet.'],
  ['Dónde comprar en tus deseos', 'Cada prenda de tu lista de deseos tiene ahora el botón Dónde comprar, con fotos reales, precios y tiendas.'],
  ['Revisar mis colores', 'En Mi ropa: vuelve a medir con la foto el color de todas tus prendas. Si alguno no coincide, ves el de antes y el medido y eliges con un toque, o los cambias todos.'],
  ['Antes de comprar', 'En Comprar ropa, al elegir la prenda y el color te dice cuántos outfits buenos te da con tu armario, si ya tienes algo parecido, y te enseña los outfits en tu muñeco.'],
  ['Colores más exactos', 'Al agregar una prenda, el color ya no lo adivina la IA: se mide con los puntos de color de tu foto, sin las sombras ni los brillos. Y si no es exacto, toca la tela en la foto y te da el color justo de ese punto.'],
  ['Comprar ropa', 'En Compras, toca Comprar ropa: eliges la prenda y el color, y te muestra fotos reales, compara precios en todas las tiendas, tiendas cerca de ti y enlaces directos a Uniqlo, H&M, Target, Gap, Zara y más. La IA también te dice modelos exactos con su precio aproximado. También está en Lo que me falta.'],
  ['Botón Omitir', 'Esta pantalla ahora tiene Omitir arriba y muestra solo lo más nuevo.'],
  ['¿Qué abrigo le pongo?', 'Elige tu outfit (o usa el que anotaste hoy) y te digo qué chaqueta, abrigo o capa de tu armario le queda mejor según los colores, el estilo y el clima. Ves las 3 mejores con su nota y el porqué, y también puedes preguntarle a la IA. Está en el menú Hoy y en Armar a mano.'],
  ['Nuevo estilo liquid', 'Toda la app cambió: fondo plateado, tarjetas como de vidrio, botones naranja, barra de abajo flotante y una bolita naranja al abrir. En Aprende, arriba, está el interruptor sol y luna: al tocarlo, una gota naranja cambia la app a modo claro u oscuro.'],
  ['Tu uniforme, solo para trabajar', 'La ropa marcada como de trabajo ya no sale en los outfits normales. Solo se usa cuando el outfit es para ir a trabajar, con capas para el frío o ropa fresca para el calor.'],
  ['Armario Inteligente', 'Tu ropa como un catálogo de tienda: fotos de estudio sin fondo, centradas y con sombra suave, ordenadas por secciones. Tiene Outfit de hoy con la fecha, el clima y por qué funciona, y Por colores con combinaciones como las haría un estilista. Ábrelo arriba en la pestaña Armario.'],
  ['Buscador de toda la app', 'Toca la lupa (abajo a la izquierda, encima de tu estilista, o arriba en Aprende) y busca lo que sea: funciones, clases, guías, prendas de tu armario por nombre o color, pestañas y ajustes. Te lleva directo.'],
  ['Agregar ropa con un video', 'En Mi ropa → Varias con foto o video: graba tu clóset despacio (hasta 40 segundos) y la IA encuentra las prendas en varias partes del video, sin repetirlas, y las agrega a tu armario.'],
  ['Tu estilista con memoria', 'El chat de la IA ahora sabe tu forma de cara, tu piel, tus eventos, tu presupuesto, tus mejores outfits, tu lista de deseos y lo que puedes devolver. Te responde pensando en ti y te sugiere preguntas personales.'],
  ['Buscador de funciones', 'Arriba del menú del armario: escribe lo que buscas (mancha, barbero, tallas, granos…) y te lleva directo. Entiende plurales y palabras parecidas, y recuerda tus últimas búsquedas.'],
  ['Tus atajos', 'Deja presionada cualquier función para ponerla en tus atajos, arriba del menú. Las que más usas aparecen ahí solas.'],
  ['Tu día', 'En Hoy: todo tu día en una pantalla: clima, tu outfit, bolso, rutina de piel, barbero, eventos, recibos por devolver, ropa por lavar y arreglo personal.'],
  ['Progreso de tu piel', 'Cada escaneo de la cara se guarda: ves tu puntaje con el tiempo, cada zona antes y ahora, y una foto de antes y después que comparas deslizando.'],
  ['App más rápida', 'Las pantallas se cargan solo cuando las abres, para que la app abra más rápido.'],
  ['Copia de seguridad completa', 'Ahora también guarda las fotos de tus recibos, de tus cortes y de tu piel.'],
  ['Piel y afeitado, mucho más completo', 'Un test de 15 preguntas (nariz, granitos, rojez, manchas, sol, presupuesto…), un escaneo de tu cara con la IA zona por zona, explicaciones de cada problema (qué es, por qué pasa, qué hacer y qué no), y tu rutina con productos de marcas que se consiguen en CVS, Walgreens, Target o Amazon. Incluye un calendario de tratamientos para cada noche y cómo empezar sin irritar tu piel.'],
  ['¿Cuál me pongo?', 'En Hoy: elige dos outfits, los ves en dos muñecos, y la IA te dice cuál va mejor para la ocasión y el clima de hoy.'],
  ['Quitar una mancha', 'En Mi ropa: foto de la mancha y te digo qué es y cómo quitarla paso a paso según la tela.'],
  ['¿Es de buena calidad?', 'En Compras: foto de la etiqueta y de una costura, y el precio. Te digo si la tela y la hechura son buenas y si vale lo que cuesta.'],
  ['Calendario de rebajas', 'En Compras: el mejor mes para comprar cada cosa en Estados Unidos, con las fechas de Black Friday, Labor Day y más. Te aviso cuando llegue la temporada de lo que está en tu lista de deseos.'],
  ['Preparar un evento', 'En Planear: para una entrevista, boda o cita, qué hacer cada día antes (probarte el outfit, barbero, planchar…), con avisos.'],
  ['Viaje en avión', 'En Planear: qué ponerte para volar, lista de la maleta de mano, la regla de los líquidos 3-1-1 y un juego de "¿puede ir en la cabina?".'],
  ['Muñeco con tu cara', 'En Imagen: tómate una selfie y la IA configura tu muñeco (piel, pelo, color del pelo, barba y lentes). Ves el antes y el después.'],
  ['Arreglo de pies a cabeza', 'En Imagen: cejas, pelos de la nariz y las orejas, uñas, pies, dientes, olor y nuca. Marca cada cosa cuando la hagas y la app te dice qué ya toca.'],
  ['Inglés para comprar ropa', 'En Compras y en Modo tienda: más de 80 palabras y frases para las tiendas, con cómo se pronuncian, y tarjetas para practicar.'],
  ['Cumplidos', 'En Hoy: cuando te digan que te ves bien, anótalo con el outfit de ese día. La app te recomienda ese outfit más seguido.'],
  ['Mis mejores outfits', 'En Mi ropa: el ranking de tus mejores looks (estrellas, cumplidos y usos), los colores y la prenda que más se repiten en ellos, y un botón para ponértelo hoy.'],
  ['Nueva sección: Imagen', 'En el menú del armario hay una pestaña nueva, Imagen, con Barba y corte, Piel y afeitado, Barbero, y Gafas y gorras.'],
  ['Piel y afeitado', '5 preguntas para saber tu tipo de piel y una rutina de mañana y noche que vas marcando cada día, adaptada al clima. Con guía de afeitado (hacia dónde crece el pelo, con dibujo), pelos encarnados, contador de la cuchilla y avisos diarios.'],
  ['Barbero', 'Te avisa cuándo toca el próximo corte y el recorte de la barba, te dice qué pedirle al barbero, y guarda fotos de tus cortes con tu favorito para enseñárselo.'],
  ['Gafas y gorras', 'Según la forma de tu cara: qué monturas (de ver o de sol) y qué gorras y gorros te favorecen, con dibujos y cómo ponértelos.'],
  ['¿Qué llevo puesto?', 'En Hoy: tómate una foto del outfit y la IA reconoce qué prendas de tu armario llevas y las marca como usadas, y guarda la foto en tu álbum.'],
  ['Barba y corte', 'En Hoy: tómate una selfie y la IA mide tu cara (frente, pómulos, mandíbula y largo). Te muestra con dibujos las barbas y cortes que te favorecen, qué evitar, cómo mantenerlos y qué decirle al barbero en inglés y en español. También se los puedes poner a tu muñeco.'],
  ['Modo tienda', 'En Compras: todo para ir de compras en un solo lugar, con tu presupuesto del mes arriba.'],
  ['Presupuesto de ropa', 'Pon cuánto quieres gastar al mes. Te aviso cuando estés cerca del límite o te pases, y ves lo que gastaste en los últimos 6 meses.'],
  ['Revisión en el probador', 'Punto por punto (hombros, mangas, largo, cintura…) con un dibujo que te marca dónde mirar. Al final te dice si te la llevas, si pides otra talla o si la arregla un sastre.'],
  ['Cuero que combina', 'En Hoy: revisa que el cinturón, los zapatos y la correa del reloj combinen. Vísteme también te avisa si no combinan.'],
  ['Cuánto vale tu armario', 'En Mi ropa: cuánto has invertido, en qué gastas más, las prendas que mejor aprovechas y las que se están desperdiciando.'],
  ['Lector de color más completo', 'Ahora tiene linterna, zoom (1×, 2×, 4× o pellizcando), lupa para ver lo que leyó, "Combina con" (colores y ropa de tu armario que van con ese color), "¿Combinan?" para comparar dos colores, leer colores desde una foto de la galería y guardar lo escaneado en tu lista de deseos.'],
  ['Lector de color', 'En Compras: apunta la cámara a una prenda y lees el nombre del color, si es de tu paleta y si ya tienes algo igual. Es en silencio, solo texto. Si la luz de la tienda es rara, calíbralo con una hoja blanca.'],
  ['Cuándo quitarte la capa', 'Si la mañana es fría y la tarde caliente, Vísteme te dice a qué hora te puedes quitar el suéter o la chaqueta y cuándo ponértela otra vez. Si tienes los avisos activados, te llega un aviso a esa hora.'],
  ['Convertir tallas', 'En Compras: tallas de Estados Unidos, Europa, Reino Unido y México para zapatos, camisas y pantalones.'],
  ['Recibos y garantías', 'Abre una prenda y guarda la foto del recibo, cuántos días tienes para devolverla y la garantía. Te aviso 2 días antes de que se acabe el tiempo para devolverla.'],
  ['Espejo con IA', 'En Hoy: tómate una foto antes de salir y la IA te da una nota del 1 al 10, lo que está bien y lo que puedes cambiar.'],
  ['Bolso del día', 'En Hoy: la lista de lo que tienes que llevar según el clima y lo que vas a hacer (paraguas, guantes, cargador, ropa del gym...). Puedes agregar lo que siempre llevas.'],
  ['Cuántas veces más la puedes usar', 'Abre cualquier prenda: una barra te dice cuántas veces más la puedes usar antes de lavarla, y un botón para marcarla como lavada.'],
  ['Ropa que no usas', 'En Mi ropa: lo que no te pones hace meses. Decide si te la quedas, la arreglas, la donas o la vendes.'],
  ['Colores para fotos', 'En Mi ropa: los colores de tu paleta que salen mejor en fotos y videollamadas, y tu ropa que sale mejor en cámara.'],
  ['Mis tallas en la tienda', 'En Compras: escribe la marca y ves tu talla al instante, y si te queda justa, grande o chica.'],
  ['Varias prendas en una foto', 'Pon varias prendas sobre la cama, tómales una foto y la IA las reconoce, las recorta y las agrega todas. Está en "+" y en Mi ropa.'],
  ['Día de lavar', 'En Mi ropa: tu ropa sucia separada en cargas (blancos, oscuros, jeans, trabajo, delicados y colores), con cómo lavar y secar cada una.'],
  ['Planchar, arreglos y zapatos', 'Guías nuevas en Aprende: planchar una camisa paso a paso, coser un botón, ruedo sin coser, quitar bolitas, cierres trabados, y cuidado de zapatos en invierno (manchas de sal, tenis blancos, gamuza).'],
];
export function Novedades() {
  const [ver, setVer] = useState(false);
  const [todas, setTodas] = useState(false);
  useEffect(() => { leer('novedades:visto', null).then((v) => { if (v !== VERSION_NOVEDADES) setTimeout(() => setVer(true), 900); }); }, []);
  const cerrar = () => { setVer(false); guardar('novedades:visto', VERSION_NOVEDADES); };
  return (
    <Modal visible={ver} animationType="slide" onRequestClose={cerrar}>
      <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 60, paddingBottom: 40 }}>
        <FadeIn><Text style={T.label}>Versión {VERSION_NOVEDADES}</Text></FadeIn>
        <FadeIn delay={80}><Text style={[T.h1, { marginTop: 6 }]}>Qué hay de nuevo</Text></FadeIn>
        {(todas ? NOVEDADES : NOVEDADES.slice(0, 6)).map(([t, d], i) => (
          <FadeIn key={t} delay={todas && i >= 6 ? Math.min(i - 6, 8) * 50 : 180 + i * 110} style={[card, { padding: 14, marginTop: 12, flexDirection: 'row', gap: 12 }]}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontWeight: '800' }}>{i + 1}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: C.ink, fontSize: 16 }}>{t}</Text>
              <Text style={[T.body, { marginTop: 2 }]}>{d}</Text>
            </View>
          </FadeIn>
        ))}
        {!todas && NOVEDADES.length > 6 ? <FadeIn delay={850}><Button title={`Ver las ${NOVEDADES.length - 6} novedades anteriores`} kind="light" onPress={() => setTodas(true)} style={{ marginTop: 16 }} /></FadeIn> : null}
        <FadeIn delay={todas ? 0 : 900}><Button title="Empezar" onPress={cerrar} style={{ marginTop: 14 }} /></FadeIn>
      </ScrollView>
      <Press onPress={cerrar} hitSlop={10} style={{ position: 'absolute', top: 44, right: 18, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 16, shadowColor: C.sombra, shadowOpacity: 0.18, shadowRadius: 8, elevation: 3 }}>
        <Text selectable={false} style={{ color: C.ink, fontWeight: '700', fontSize: 14 }}>Omitir</Text>
      </Press>
      </View>
    </Modal>
  );
}

// =====================================================================
// v1.28
// =====================================================================
import { Path as SPath } from 'react-native-svg';
import { estacionDelAno, NOMBRE_ESTACION, abrigo, votarOutfit, KEY_DIARIO, baseDe } from './armario';

// ---------- Cambio de clóset por temporada + compras de la temporada ----------
const tb = (x) => baseDe(tipoDe(x));
const ESENCIALES = {
  invierno: [
    ['Un abrigo grueso (parka, puffer o abrigo largo)', (l) => l.some((x) => x.cat === 'Encima' && abrigo(tb(x)) >= 7)],
    ['Botas', (l) => l.some((x) => x.cat === 'Zapatos' && /^bot|chukka/.test(tb(x)))],
    ['Al menos 2 suéteres', (l) => l.filter((x) => x.cat === 'Arriba' && CALIENTE.includes(tb(x))).length >= 2],
    ['Camiseta térmica o franela para ir debajo', (l) => l.some((x) => ['termica', 'waffle', 'franelilla'].includes(tb(x)))],
    ['Gorro de lana', (l) => l.some((x) => tb(x) === 'beanie')],
    ['Bufanda', (l) => l.some((x) => tb(x) === 'bufanda')],
    ['Guantes', (l) => l.some((x) => tb(x) === 'guantes')],
  ],
  verano: [
    ['Al menos 2 shorts', (l) => l.filter((x) => x.cat === 'Abajo' && /^shorts|bermuda/.test(tb(x))).length >= 2],
    ['Una camisa fresca (lino, cubana o guayabera)', (l) => l.some((x) => ['lino', 'cubana', 'guayabera'].includes(tb(x)))],
    ['Sandalias, alpargatas o náuticos', (l) => l.some((x) => ['sandalias', 'alpargatas', 'nauticos', 'slides'].includes(tb(x)))],
    ['Gafas de sol', (l) => l.some((x) => tb(x) === 'gafas')],
  ],
  otono: [
    ['Una chaqueta ligera (bomber, overshirt, shacket o gabardina)', (l) => l.some((x) => x.cat === 'Encima' && abrigo(tb(x)) >= 2 && abrigo(tb(x)) <= 5)],
    ['Un suéter ligero o cárdigan', (l) => l.some((x) => ['cardigan', 'sueter-v', 'quarterzip', 'crewneck', 'mock-neck'].includes(tb(x)))],
    ['Botines o chukka', (l) => l.some((x) => ['chukka', 'botas', 'botines'].includes(tb(x)))],
    ['Pantalones largos que no sean jeans (chino o lana)', (l) => l.some((x) => ['chino', 'pantalon-lana', 'pana', 'vestir-pantalon'].includes(tb(x)))],
  ],
};
ESENCIALES.primavera = ESENCIALES.otono;
const PARA_GUARDAR = {
  invierno: (x) => NO_FRIO.includes(tb(x)),
  otono: (x) => NO_FRIO.includes(tb(x)) && !['lino', 'camiseta'].includes(tb(x)),
  verano: (x) => (x.cat === 'Encima' && abrigo(tb(x)) >= 6) || ['botas-nieve', 'termica', 'waffle', 'beanie', 'guantes', 'bufanda', 'sueter-trenzado'].includes(tb(x)),
  primavera: (x) => (x.cat === 'Encima' && abrigo(tb(x)) >= 7) || ['botas-nieve', 'guantes', 'beanie'].includes(tb(x)),
};
const PARA_SACAR = {
  invierno: (x) => (x.cat === 'Encima' && abrigo(tb(x)) >= 4) || CALIENTE.includes(tb(x)) || ['botas-nieve', 'beanie', 'bufanda', 'guantes', 'termica', 'botas'].includes(tb(x)),
  otono: (x) => CALIENTE.includes(tb(x)) || (x.cat === 'Encima' && abrigo(tb(x)) <= 5),
  verano: (x) => NO_FRIO.includes(tb(x)) || FRESCO.includes(tb(x)),
  primavera: (x) => x.cat === 'Encima' && abrigo(tb(x)) <= 4,
};
export function CambioTemporada({ items, onCambiar }) {
  const [hecho, setHecho] = useState(null);
  const est = estacionDelAno();
  const prox = estacionDelAno(new Date(Date.now() + 21 * 86400000));
  const clave = est ? `${est}-${new Date().getFullYear()}` : null;
  useEffect(() => { leer('temporada:hecho', '').then(setHecho); }, []);
  if (!est || hecho == null || hecho === clave || items.length < 4) return null;
  const guardarL = disponibles(items).filter(PARA_GUARDAR[est]);
  const sacarL = items.filter((x) => x.estado === 'guardada' && PARA_SACAR[est](x));
  const faltan = ESENCIALES[est].filter(([, t]) => !t(items)).map(([n]) => n);
  const faltanProx = prox && prox !== est ? ESENCIALES[prox].filter(([, t]) => !t(items)).map(([n]) => n) : [];
  if (!guardarL.length && !sacarL.length && !faltan.length && !faltanProx.length) return null;
  const listo = () => { setHecho(clave); guardar('temporada:hecho', clave); };
  return (
    <FadeIn style={[card, { padding: 14, marginTop: 14 }]}>
      <Text style={T.label}>Cambio de temporada</Text>
      <Text style={T.h3}>Es {NOMBRE_ESTACION[est]} donde vives</Text>
      {guardarL.length ? (
        <>
          <Text style={[T.body, { marginTop: 8 }]}>Guarda esto hasta que vuelva el calor ({guardarL.length}):</Text>
          <ScrollView horizontal style={{ marginTop: 6 }}>{guardarL.map((x) => <View key={x.id} style={{ marginRight: 8 }}><MiniFoto it={x} w={50} h={58} /></View>)}</ScrollView>
          <Button title="Guardarlas" kind="light" onPress={() => guardarL.forEach((x) => onCambiar(x.id, { estado: 'guardada' }))} style={{ marginTop: 8 }} />
        </>
      ) : null}
      {sacarL.length ? (
        <>
          <Text style={[T.body, { marginTop: 10 }]}>Saca esto que tenías guardado ({sacarL.length}):</Text>
          <ScrollView horizontal style={{ marginTop: 6 }}>{sacarL.map((x) => <View key={x.id} style={{ marginRight: 8 }}><MiniFoto it={x} w={50} h={58} /></View>)}</ScrollView>
          <Button title="Sacarlas" kind="light" onPress={() => sacarL.forEach((x) => onCambiar(x.id, { estado: 'disponible' }))} style={{ marginTop: 8 }} />
        </>
      ) : null}
      {faltan.length ? (
        <View style={{ marginTop: 12 }}>
          <Text style={{ fontWeight: '700', color: C.ink }}>Para este {NOMBRE_ESTACION[est]} te falta:</Text>
          {faltan.map((n) => <Text key={n} style={[T.small, { marginTop: 3 }]}>· {n}</Text>)}
        </View>
      ) : null}
      {faltanProx.length ? (
        <View style={{ marginTop: 12 }}>
          <Text style={{ fontWeight: '700', color: C.ink }}>Pronto empieza el {NOMBRE_ESTACION[prox]}. Te va a hacer falta:</Text>
          {faltanProx.map((n) => <Text key={n} style={[T.small, { marginTop: 3 }]}>· {n}</Text>)}
        </View>
      ) : null}
      <Press onPress={listo} style={{ alignSelf: 'flex-end', marginTop: 8, padding: 4 }}><Text selectable={false} style={{ color: C.muted, fontSize: 13 }}>Listo, ocultar</Text></Press>
    </FadeIn>
  );
}

// ---------- Diario con estrellas: ¿cómo te sentiste? ----------
function Estrella({ llena, size = 34 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <SPath d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill={llena ? '#C9A24A' : 'none'} stroke="#C9A24A" strokeWidth={1.6} strokeLinejoin="round" />
    </Svg>
  );
}
export function Estrellas({ items, diario, onDiario }) {
  const [hecho, setHecho] = useState(null);
  const ayer = hoyStr(new Date(Date.now() - 86400000));
  const e = diario.find((d) => (d.fecha === hoyStr() || d.fecha === ayer) && d.estrellas == null);
  const esc = useRef(new Animated.Value(1)).current;
  if (!e || hecho === e.fecha) return null;
  const byId = Object.fromEntries(items.map((x) => [x.id, x]));
  const piezas = e.ids.map((id) => byId[id]).filter(Boolean);
  if (!piezas.length) return null;
  const poner = async (n) => {
    setHecho(e.fecha);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const l = await leer(KEY_DIARIO, []);
    const nl = l.map((d) => (d.fecha === e.fecha ? { ...d, estrellas: n } : d));
    await guardar(KEY_DIARIO, nl);
    onDiario(nl);
    const p = piezas.filter((x) => ['Arriba', 'Abajo', 'Zapatos'].includes(x.cat));
    if (n >= 4 || n <= 2) votarOutfit(p.map((x) => x.id), p.map((x) => tipoDe(x)), n >= 4 ? 1 : -1).catch(() => {});
  };
  return (
    <FadeIn style={[card, { padding: 14, marginTop: 14 }]}>
      <Text style={T.label}>{e.fecha === ayer ? 'Tu outfit de ayer' : 'Tu outfit de hoy'}</Text>
      <Text style={T.h3}>¿Cómo te sentiste con él?</Text>
      <ScrollView horizontal style={{ marginTop: 8 }}>{piezas.map((x) => <View key={x.id} style={{ marginRight: 8 }}><MiniFoto it={x} w={46} h={54} /></View>)}</ScrollView>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 }}>
        {[1, 2, 3, 4, 5].map((n) => <Press key={n} onPress={() => poner(n)} hitSlop={4}><Estrella llena={false} /></Press>)}
      </View>
      <Text style={[T.small, { textAlign: 'center', marginTop: 4 }]}>Con 4 o 5 estrellas te lo sugiero más; con 1 o 2, menos.</Text>
    </FadeIn>
  );
}
export function promedioEstrellas(diario) {
  const l = diario.filter((d) => d.estrellas);
  return l.length ? Math.round((l.reduce((s, d) => s + d.estrellas, 0) / l.length) * 10) / 10 : null;
}

// =====================================================================
// v1.29
// =====================================================================
import { getPerfilMuneco } from './dibujos';

// ---------- Calendario del mes ----------
const DIAS_SEM = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
export function CalendarioMes({ visible, onClose, items, diario }) {
  const [mes, setMes] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [fotos, setFotos] = useState({});
  const [sel, setSel] = useState(null);
  useEffect(() => { if (visible) { leer('diario:fotos', {}).then(setFotos); setSel(null); } }, [visible]);
  const byId = useMemo(() => Object.fromEntries(items.map((x) => [x.id, x])), [items]);
  const porDia = useMemo(() => { const m = {}; diario.forEach((d) => { if (!m[d.fecha]) m[d.fecha] = d; }); return m; }, [diario]);
  const y = mes.getFullYear(), mo = mes.getMonth();
  const dias = new Date(y, mo + 1, 0).getDate();
  const vacios = new Date(y, mo, 1).getDay();
  const celdas = [...Array(vacios).fill(null), ...Array.from({ length: dias }, (_, i) => hoyStr(new Date(y, mo, i + 1)))];
  const delMes = celdas.filter(Boolean).map((f) => porDia[f]).filter(Boolean);
  const claves = {};
  delMes.forEach((d) => { const k = d.ids.filter((id) => ['Arriba', 'Abajo'].includes(byId[id]?.cat)).sort().join('|'); if (k) claves[k] = (claves[k] || 0) + 1; });
  const repetidos = Object.values(claves).filter((n) => n > 1).length;
  const S = Math.floor((W - 40 - 6 * 6) / 7);
  const hoy = hoyStr();
  const cambiarMes = (n) => { setMes(new Date(y, mo + n, 1)); setSel(null); Haptics.selectionAsync().catch(() => {}); };
  const e = sel ? porDia[sel] : null;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }}>
          <Press onPress={() => cambiarMes(-1)} style={{ padding: 10 }}><Text selectable={false} style={{ fontSize: 22, color: C.ink }}>‹</Text></Press>
          <Text style={[T.h2, { textTransform: 'capitalize' }]}>{mes.toLocaleDateString('es', { month: 'long', year: 'numeric' })}</Text>
          <Press onPress={() => cambiarMes(1)} style={{ padding: 10 }}><Text selectable={false} style={{ fontSize: 22, color: C.ink }}>›</Text></Press>
        </View>
        <Text style={[T.small, { textAlign: 'center' }]}>{delMes.length} {delMes.length === 1 ? 'día anotado' : 'días anotados'}{repetidos ? ` · repetiste ${repetidos} ${repetidos === 1 ? 'outfit' : 'outfits'}` : delMes.length ? ' · sin repetir' : ''}</Text>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 12 }}>{DIAS_SEM.map((d, i) => <Text key={i} style={{ width: S, textAlign: 'center', color: C.muted, fontSize: 12, fontWeight: '700' }}>{d}</Text>)}</View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
          {celdas.map((f, i) => {
            if (!f) return <View key={'v' + i} style={{ width: S, height: S * 1.25 }} />;
            const d = porDia[f];
            const foto = fotos[f];
            const ps = d ? d.ids.map((id) => byId[id]).filter(Boolean) : [];
            const rep = d && claves[d.ids.filter((id) => ['Arriba', 'Abajo'].includes(byId[id]?.cat)).sort().join('|')] > 1;
            return (
              <FadeIn key={f} delay={Math.min(i * 12, 400)}>
                <Press onPress={() => setSel(sel === f ? null : f)} style={{ width: S, height: S * 1.25, borderRadius: 10, overflow: 'hidden', backgroundColor: d ? C.chip : 'transparent', borderWidth: f === hoy || sel === f ? 2 : 1, borderColor: sel === f ? C.accent : f === hoy ? C.ink : C.line }}>
                  {foto ? <Image source={{ uri: foto }} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" /> : null}
                  {!foto && ps.length ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 }}>{ps.filter((x) => ['Arriba', 'Abajo', 'Zapatos'].includes(x.cat)).slice(0, 3).map((x) => <View key={x.id} style={{ width: S * 0.5, height: S * 0.2, borderRadius: 3, backgroundColor: x.hex }} />)}</View> : null}
                  <Text selectable={false} style={{ position: 'absolute', top: 2, left: 4, fontSize: 11, fontWeight: '700', color: foto ? '#fff' : C.ink }}>{Number(f.slice(8))}</Text>
                  {rep ? <View style={{ position: 'absolute', right: 3, top: 3, width: 7, height: 7, borderRadius: 4, backgroundColor: C.warn }} /> : null}
                  {d?.estrellas ? <Text selectable={false} style={{ position: 'absolute', bottom: 1, right: 3, fontSize: 10, color: foto ? '#fff' : C.muted }}>{d.estrellas}/5</Text> : null}
                </Press>
              </FadeIn>
            );
          })}
        </View>
        <Text style={[T.small, { marginTop: 8 }]}>El punto naranja marca los outfits que repetiste este mes.</Text>
        {sel ? (
          <FadeIn style={[card, { padding: 14, marginTop: 12 }]}>
            <Text style={T.h3}>{fechaTxt(sel)}</Text>
            {e ? <ScrollView horizontal style={{ marginTop: 8 }}>{fotos[sel] ? <Image source={{ uri: fotos[sel] }} style={{ width: 70, height: 82, borderRadius: 10, marginRight: 8 }} /> : null}{e.ids.map((id) => byId[id]).filter(Boolean).map((x) => <View key={x.id} style={{ marginRight: 8 }}><MiniFoto it={x} w={70} h={82} /></View>)}</ScrollView> : <Text style={[T.body, { marginTop: 6 }]}>No anotaste outfit este día.</Text>}
          </FadeIn>
        ) : null}
      </ScrollView>
    </Modal>
  );
}

// ---------- Perfume y cuidado personal ----------
export const K_PERFUMES = 'perfumes:lista';
export const K_CPERSONAL = 'cuidado:personal';
const FAMILIAS = [['fresca', 'Fresca / cítrica'], ['acuatica', 'Acuática'], ['amaderada', 'Amaderada'], ['especiada', 'Especiada / intensa'], ['dulce', 'Dulce / vainilla'], ['floral', 'Floral']];
const nombreFam = (k) => (FAMILIAS.find((x) => x[0] === k) || [, k])[1];
export function perfumePara(ocasion0, temp, lista = []) {
  const ocasion = ocasionInfo(ocasion0).base;
  if (ocasion === 'gym') return { texto: 'Para el gym, mejor sin perfume: solo desodorante.' };
  const calor = temp != null && temp >= 24, frio = temp != null && temp < 12;
  const noche = ['noche', 'cita'].includes(ocasion);
  const quiero = noche ? (calor ? ['amaderada', 'fresca', 'acuatica'] : ['especiada', 'dulce', 'amaderada']) : ocasion === 'trabajo' ? (frio ? ['amaderada', 'fresca'] : ['fresca', 'acuatica', 'amaderada']) : calor ? ['fresca', 'acuatica', 'floral'] : frio ? ['amaderada', 'especiada', 'dulce'] : ['fresca', 'amaderada', 'floral'];
  const sprays = ocasion === 'trabajo' ? '1 o 2 atomizadas' : noche ? (calor ? '2 atomizadas' : '3 atomizadas') : calor ? '1 o 2 atomizadas' : '2 o 3 atomizadas';
  const donde = 'en el cuello y las muñecas, sin frotar';
  const p = lista.map((x) => ({ x, i: quiero.indexOf(x.familia) })).filter((y) => y.i >= 0).sort((a, b) => a.i - b.i)[0]?.x;
  if (p) return { texto: `Perfume: ${p.nombre} (${nombreFam(p.familia).toLowerCase()}). ${sprays[0].toUpperCase() + sprays.slice(1)} ${donde}.`, perfume: p };
  return { texto: `Perfume: uno de olor ${nombreFam(quiero[0]).toLowerCase()}. ${sprays[0].toUpperCase() + sprays.slice(1)} ${donde}.` };
}
export function PerfumeHoy({ ocasion, temp }) {
  const [l, setL] = useState([]);
  useEffect(() => { leer(K_PERFUMES, []).then(setL); }, [ocasion]);
  const r = perfumePara(ocasion, temp, l);
  return <Text style={[T.small, { marginTop: 4 }]}>{r.texto}</Text>;
}
const diasEntre = (a, b = Date.now()) => Math.floor((b - a) / 86400000);
export function CuidadoPersonalAviso({ onAbrir }) {
  const [c, setC] = useState(null);
  const [plan, setPlan] = useState(null);
  useEffect(() => {
    leer(K_CPERSONAL, {}).then(setC);
    leer(K_PLANES, []).then((l) => { const hoy = hoyStr(); const lim = hoyStr(new Date(Date.now() + 4 * 86400000)); setPlan(l.find((p) => p.fecha > hoy && p.fecha <= lim) || null); });
  }, []);
  if (!c) return null;
  const pm = getPerfilMuneco();
  const conBarba = pm.genero !== 'mujer' && pm.barba && pm.barba !== 'ninguna';
  const cada = (c.cadaSemanas || 3) * 7;
  const sinCorte = c.ultimoCorte ? diasEntre(c.ultimoCorte) : null;
  const toca = sinCorte != null && sinCorte >= cada;
  const manana = plan && plan.fecha === hoyStr(new Date(Date.now() + 86400000));
  const msgs = [];
  if (plan && (sinCorte == null || sinCorte >= 7)) msgs.push(`Tu plan "${plan.titulo}" es el ${fechaTxt(plan.fecha)}: córtate el pelo antes${conBarba ? ' y arréglate la barba' : ''}.`);
  else if (toca) msgs.push(`Te toca corte de pelo: hace ${Math.floor(sinCorte / 7)} semanas del último.`);
  if (manana) msgs.push('Mañana es tu plan: esta noche plancha la ropa, limpia los zapatos y déjalo todo listo.');
  if (!msgs.length) return null;
  const corte = async () => { const n = { ...c, ultimoCorte: Date.now() }; setC(n); await guardar(K_CPERSONAL, n); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };
  return (
    <FadeIn style={[card, { padding: 14, marginTop: 14 }]}>
      <Text style={T.label}>Cuidado personal</Text>
      {msgs.map((m) => <Text key={m} style={[T.body, { marginTop: 4 }]}>{m}</Text>)}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
        {toca || (plan && (sinCorte == null || sinCorte >= 7)) ? <Button title="Ya me corté" kind="light" onPress={corte} style={{ flex: 1 }} /> : null}
        <Button title="Ajustar" kind="light" onPress={onAbrir} style={{ flex: 1 }} />
      </View>
    </FadeIn>
  );
}
export function PerfumesCuidado({ visible, onClose }) {
  const [l, setL] = useState([]);
  const [c, setC] = useState({});
  const [nombre, setNombre] = useState('');
  const [fam, setFam] = useState('fresca');
  useEffect(() => { if (visible) { leer(K_PERFUMES, []).then(setL); leer(K_CPERSONAL, {}).then(setC); } }, [visible]);
  const agregar = async () => { if (!nombre.trim()) return; const n = [...l, { id: Date.now().toString(36), nombre: nombre.trim(), familia: fam }]; setL(n); setNombre(''); await guardar(K_PERFUMES, n); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };
  const quitar = async (p) => { const n = l.filter((x) => x.id !== p.id); setL(n); await guardar(K_PERFUMES, n); };
  const cambiarC = async (k, v) => { const n = { ...c, [k]: v }; setC(n); await guardar(K_CPERSONAL, n); Haptics.selectionAsync().catch(() => {}); };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>Perfume y cuidado</Text>
        <View style={[card, { padding: 14, marginTop: 14 }]}>
          <Text style={T.h3}>Tus perfumes</Text>
          <Text style={T.small}>Agrégalos y cada día te digo cuál usar según la ocasión y el clima.</Text>
          {l.map((p) => (
            <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
              <View style={{ flex: 1 }}><Text style={{ color: C.ink, fontWeight: '600' }}>{p.nombre}</Text><Text style={T.small}>{nombreFam(p.familia)}</Text></View>
              <Press onPress={() => quitar(p)} style={{ padding: 6 }}><Text selectable={false} style={{ color: C.muted, fontSize: 13 }}>Quitar</Text></Press>
            </View>
          ))}
          <TextInput value={nombre} onChangeText={setNombre} placeholder="Nombre del perfume" placeholderTextColor={C.muted} style={{ backgroundColor: C.bg, borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 10, color: C.ink, marginTop: 12 }} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>{FAMILIAS.map(([k, n]) => <Chip key={k} label={n} active={fam === k} onPress={() => setFam(k)} />)}</View>
          <Button title="Agregar perfume" onPress={agregar} disabled={!nombre.trim()} style={{ marginTop: 8 }} />
        </View>
        <View style={[card, { padding: 14, marginTop: 14 }]}>
          <Text style={T.h3}>Corte de pelo</Text>
          <Text style={T.small}>{c.ultimoCorte ? `Último corte: hace ${diasEntre(c.ultimoCorte)} días.` : 'Todavía no me has dicho cuándo te cortaste.'}</Text>
          <Button title="Me corté hoy" kind="light" onPress={() => cambiarC('ultimoCorte', Date.now())} style={{ marginTop: 8 }} />
          <Text style={[T.label, { marginTop: 12 }]}>Avísame cada</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>{[2, 3, 4, 6].map((n) => <Chip key={n} label={`${n} semanas`} active={(c.cadaSemanas || 3) === n} onPress={() => cambiarC('cadaSemanas', n)} />)}</View>
        </View>
      </ScrollView>
    </Modal>
  );
}

// ---------- Ropa de ejemplo para probar la app sin tomar fotos ----------
const EJ_H = [
  ['Arriba', 'camiseta', '#F4F1EA', 'Camiseta blanca'], ['Arriba', 'oxford', '#C9D6E8', 'Camisa Oxford celeste'], ['Arriba', 'polo', '#1F2A44', 'Polo marino'],
  ['Arriba', 'crewneck', '#2F4A3A', 'Sudadera verde'], ['Arriba', 'sueter', '#C8A27A', 'Suéter camel'], ['Arriba', 'franelilla', '#FFFFFF', 'Franela blanca'],
  ['Abajo', 'jeans', '#3B5A85', 'Jeans azul'], ['Abajo', 'chino', '#C8B48A', 'Chino beige'], ['Abajo', 'chino', '#1F2A44', 'Chino marino'], ['Abajo', 'joggers', '#3A3A3A', 'Joggers grises'],
  ['Zapatos', 'tenis', '#FFFFFF', 'Tenis blancos'], ['Zapatos', 'mocasines', '#7B4A2A', 'Mocasines café'], ['Zapatos', 'chukka', '#6B4226', 'Botines chukka'],
  ['Encima', 'overshirt', '#4E5B3A', 'Sobrecamisa verde'], ['Encima', 'abrigo', '#4A4A4A', 'Abrigo gris'], ['Accesorio', 'reloj', '#7A4B2B', 'Reloj café'], ['Accesorio', 'cinturon', '#7B4A2A', 'Cinturón café'],
];
const EJ_M = [
  ['Arriba', 'camiseta', '#F4F1EA', 'Camiseta blanca'], ['Arriba', 'blusa', '#E9D6C8', 'Blusa rosa palo'], ['Arriba', 'sueter', '#C8A27A', 'Suéter camel'],
  ['Arriba', 'cardigan', '#1F2A44', 'Cárdigan marino'], ['Arriba', 'vestido-midi', '#6E1A2C', 'Vestido vino'],
  ['Abajo', 'jeans', '#3B5A85', 'Jeans azul'], ['Abajo', 'falda-midi', '#C8B48A', 'Falda beige'], ['Abajo', 'vestir-pantalon', '#2B2B2B', 'Pantalón negro'],
  ['Zapatos', 'tenis', '#FFFFFF', 'Tenis blancos'], ['Zapatos', 'bailarinas', '#7B4A2A', 'Bailarinas café'], ['Zapatos', 'botines', '#3A2414', 'Botines'],
  ['Encima', 'trench', '#C8B48A', 'Gabardina'], ['Encima', 'abrigo', '#4A4A4A', 'Abrigo gris'], ['Accesorio', 'bufanda', '#8C2F2F', 'Bufanda'], ['Accesorio', 'cinturon', '#7B4A2A', 'Cinturón café'],
];
export function ropaDeEjemplo() {
  const l = getPerfilMuneco().genero === 'mujer' ? EJ_M : EJ_H;
  return l.map(([cat, tipo, hex, nombre], i) => { const c = colorCercano(hex); return { id: 'ej' + i + Date.now().toString(36), cat, tipo, hex, color: c ? c.name : '', other: c?.tipo === 'evitar', nombre, ejemplo: true, mini: false }; });
}
export function AvisoEjemplo({ items, onBorrar }) {
  const n = items.filter((x) => x.ejemplo).length;
  if (!n) return null;
  return (
    <FadeIn style={[card, { padding: 14, marginTop: 14, borderWidth: 1.5, borderColor: C.accent }]}>
      <Text style={T.h3}>Estás usando ropa de ejemplo</Text>
      <Text style={[T.small, { marginTop: 4 }]}>Prueba "Vísteme", el muñeco y la maleta. Cuando agregues tu propia ropa, borra la de ejemplo con un toque.</Text>
      <Button title={`Borrar la ropa de ejemplo (${n})`} kind="light" onPress={onBorrar} style={{ marginTop: 10 }} />
    </FadeIn>
  );
}
