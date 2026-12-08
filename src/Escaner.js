// 🛒 Escáner de tienda: apuntas a una prenda y te dice si la compras
import React, { useEffect, useRef, useState } from 'react';
import { Icono } from './Iconos';
import { Alert, Animated, Easing, Image, Modal, ScrollView, TextInput, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Prenda, Muneco, Text } from './ui';
import { tomarFoto, achicar, guardarFoto } from './fotos';
import { File, Paths } from 'expo-file-system';
import { reconocerPrenda, leerClave, SIN_CLAVE } from './ia';
import { leer, guardar, leerArmario, guardarArmario, catDe, outfitsCon, TIPOS , POR_DENTRO } from './armario';
import { TIPO_COLOR } from './data';
import { setPantalla } from './contexto';
import { verImagen } from './Visor';
import ClaveIA from './ClaveIA';

const K_DESEOS = 'escaner:deseos';

function evaluar(d, armario) {
  const principal = d.colores[0];
  const cat = catDe(d.tipo);
  const tipoOk = TIPOS[cat].some(([t]) => t === d.tipo) ? d.tipo : TIPOS[cat][0][0];
  const item = { id: 'nuevo', cat, tipo: tipoOk, hex: principal?.hex || '#B9B2A6', color: principal?.name || '', other: principal?.tipo === 'evitar', colores: d.colores, nombre: d.nombre };
  const combos = ['Arriba', 'Abajo', 'Zapatos', 'Encima'].includes(cat) ? outfitsCon(item, [...armario, item]) : [];
  const buenos = combos.filter((o) => o.rev.nota >= 8);
  const parecida = armario.find((x) => (x.tipo || '') === tipoOk && x.hex && principal && x.hex.toLowerCase() === principal.hex.toLowerCase());
  const cerca = ['Arriba', 'Encima'].includes(cat);
  const malos = d.colores.filter((c) => c.tipo === 'evitar' && (c.pct || 30) >= 20);
  let pts = 0;
  const razones = [];
  if (principal?.tipo === 'paleta') { pts += 2; razones.push(`✓ ${principal.name} es de tu paleta.`); }
  else if (principal?.tipo === 'neutro') { pts += 1; razones.push(`~ ${principal.name} sirve, aunque no es de tus mejores colores.`); }
  else if (principal) { if (cerca) { pts -= 3; razones.push(`✕ ${principal.name} es un color que debes evitar cerca de la cara.`); } else razones.push(`~ ${principal.name} no es de tu paleta, pero ${cat === 'Zapatos' ? 'en los pies' : 'abajo'} se puede usar.`); }
  if (cerca && malos.length && principal?.tipo !== 'evitar') { pts -= 1; razones.push(`⚠️ Tiene ${malos.map((c) => c.name).join(', ')}: colores que te apagan la cara.`); }
  if (combos.length) {
    if (buenos.length >= 3) { pts += 2; razones.push(`✓ Combina muy bien con tu ropa: ${buenos.length} outfits de 8/10 o más.`); }
    else if (buenos.length) { pts += 1; razones.push(`~ Combina con poca ropa tuya: ${buenos.length} outfit${buenos.length > 1 ? 's' : ''} bueno${buenos.length > 1 ? 's' : ''}.`); }
    else { pts -= 1; razones.push('✕ Con lo que tienes en el armario casi no combina.'); }
  }
  if (parecida) { pts -= 2; razones.push(`✕ Ya tienes algo muy parecido: ${parecida.nombre || parecida.color}.`); }
  const veredicto = pts >= 3 ? { t: '✅ ¡Cómprala!', c: C.good, bg: C.okBg } : pts >= 1 ? { t: '🤔 Piénsalo', c: C.warn, bg: C.warnBg } : { t: '❌ Mejor no', c: C.bad, bg: C.badBg };
  return { item, combos, buenos, veredicto, razones, pts };
}

function Marco() {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.timing(a, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true })]));
    l.start();
    return () => l.stop();
  }, []);
  const esq = { position: 'absolute', width: 40, height: 40, borderColor: '#FFFFFF' };
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: '12%', right: '12%', top: '18%', bottom: '30%', transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] }) }] }}>
      <View style={[esq, { left: 0, top: 0, borderLeftWidth: 4, borderTopWidth: 4, borderTopLeftRadius: 14 }]} />
      <View style={[esq, { right: 0, top: 0, borderRightWidth: 4, borderTopWidth: 4, borderTopRightRadius: 14 }]} />
      <View style={[esq, { left: 0, bottom: 0, borderLeftWidth: 4, borderBottomWidth: 4, borderBottomLeftRadius: 14 }]} />
      <View style={[esq, { right: 0, bottom: 0, borderRightWidth: 4, borderBottomWidth: 4, borderBottomRightRadius: 14 }]} />
      <Animated.View style={{ position: 'absolute', left: 8, right: 8, height: 2, backgroundColor: '#C9A24A', top: a.interpolate({ inputRange: [0, 1], outputRange: ['5%', '95%'] }) }} />
    </Animated.View>
  );
}

export default function Escaner({ visible, onClose }) {
  const [perm, pedirPerm] = useCameraPermissions();
  const cam = useRef(null);
  const [foto, setFoto] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const [sinClave, setSinClave] = useState(false);
  const [precio, setPrecio] = useState('');
  const [flash, setFlash] = useState(false);
  const [deseos, setDeseos] = useState([]);

  useEffect(() => {
    if (!visible) return;
    setFoto(null); setRes(null); setErr(''); setPrecio('');
    leerClave().then((c) => setSinClave(!c));
    leer(K_DESEOS, []).then(setDeseos);
    if (perm && !perm.granted && perm.canAskAgain) pedirPerm();
  }, [visible]);

  const analizar = async (uri) => {
    setFoto(uri); setCargando(true); setErr(''); setRes(null);
    try {
      const img = await achicar(uri, 800, true);
      const d = await reconocerPrenda(img.base64);
      if (!d.colores.length) throw new Error('No pude ver bien la prenda. Acércate un poco y prueba otra vez.');
      const r = evaluar(d, await leerArmario());
      setRes({ d, ...r });
      setPantalla('Escáner de tienda', `Prenda: ${d.nombre} (${d.tipo}). Colores: ${d.colores.map((c) => `${c.name} ${c.pct || ''}% [${c.tipo}]`).join(', ')}. Veredicto: ${r.veredicto.t}. ${r.razones.join(' ')}`, uri);
      Haptics.notificationAsync(r.pts >= 3 ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
    } catch (e) {
      if (e.message === SIN_CLAVE) setSinClave(true);
      else setErr(e.message || 'Algo salió mal.');
    } finally {
      setCargando(false);
    }
  };

  const disparar = async () => {
    if (!cam.current) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    try {
      const p = await cam.current.takePictureAsync({ quality: 0.7 });
      analizar(p.uri);
    } catch (e) { setErr('No pude tomar la foto.'); }
  };

  const galeria = async () => { const u = await tomarFoto('galeria'); if (u) analizar(u); };
  // 🔗 Pegar el link de un producto de una tienda online
  const [linkV, setLinkV] = useState(false);
  const [link, setLink] = useState('');
  const [bajando, setBajando] = useState(false);
  const [marcaWeb, setMarcaWeb] = useState('');
  const desdeLink = async () => {
    const url = (link.match(/https?:\/\/\S+/) || [])[0];
    if (!url) { Alert.alert('Link', 'Pega el link completo del producto (empieza con https://).'); return; }
    setBajando(true);
    try {
      const html = await (await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36' } })).text();
      const meta = (p) => { const m = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${p}["'][^>]*content=["']([^"']+)`, 'i')) || html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${p}["']`, 'i')); return m ? m[1].replace(/&amp;/g, '&') : ''; };
      let img = meta('og:image') || meta('twitter:image') || meta('og:image:secure_url');
      if (!img) { const m = html.match(/"image"\s*:\s*\[?\s*"([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i); if (m) img = m[1]; }
      if (!img) throw new Error('no');
      if (img.startsWith('//')) img = 'https:' + img;
      if (img.startsWith('/')) img = new URL(url).origin + img;
      setMarcaWeb(meta('og:site_name') || meta('product:brand') || (new URL(url).hostname.replace(/^www\./, '').split('.')[0]) || '');
      const precioWeb = meta('product:price:amount') || meta('og:price:amount') || (html.match(/"price"\s*:\s*"?([0-9]+(?:\.[0-9]+)?)/) || [])[1] || '';
      const dest = new File(Paths.cache, 'tienda-' + Date.now() + '.jpg');
      const f = await File.downloadFileAsync(img, dest);
      setLinkV(false); setLink('');
      if (precioWeb) setTimeout(() => setPrecio(String(precioWeb)), 400);
      analizar(f.uri || dest.uri);
    } catch (e) {
      Alert.alert('No pude leer ese link', 'Algunas tiendas no dejan leer sus fotos. Haz una captura de pantalla del producto y elígela con el botón 🖼️.');
    } finally { setBajando(false); }
  };

  const laCompre = async () => {
    const id = Date.now().toString(36);
    const uri = await guardarFoto(foto, id);
    const it = { ...res.item, id, uri, L: undefined };
    const l = await leerArmario();
    await guardarArmario([it, ...l]);
    Alert.alert('🛍️ Guardada', 'La agregué a tu armario. Ya la puedes usar en tus outfits.');
    onClose();
  };
  const desear = async () => {
    const id = Date.now().toString(36);
    const uri = await guardarFoto(foto, 'deseo-' + id);
    const n = [{ id, uri, nombre: res.d.nombre, colores: res.d.colores, veredicto: res.veredicto.t, precio, fecha: Date.now() }, ...deseos];
    setDeseos(n); await guardar(K_DESEOS, n);
    Alert.alert('⭐ Guardada', 'La agregué a tu lista de deseos.');
  };
  const quitarDeseo = (d) => Alert.alert('Quitar', '¿Quitar de tu lista de deseos?', [{ text: 'No' }, { text: 'Quitar', style: 'destructive', onPress: async () => { const n = deseos.filter((x) => x.id !== d.id); setDeseos(n); await guardar(K_DESEOS, n); } }]);

  const nPrecio = parseFloat(String(precio).replace(/[^0-9.]/g, ''));
  const usos = res ? Math.max(4, res.buenos.length * 6) : 0;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={() => (foto ? setFoto(null) : onClose())}>
      {!foto ? (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          {perm?.granted ? (
            <CameraView ref={cam} style={{ flex: 1 }} facing="back" enableTorch={flash} />
          ) : (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }}>
              <Text style={{ color: '#FFF', textAlign: 'center', fontSize: 16 }}>Necesito permiso para usar la cámara.</Text>
              <Button title="Dar permiso" kind="light" onPress={pedirPerm} style={{ marginTop: 14 }} />
            </View>
          )}
          {perm?.granted ? <Marco /> : null}
          <View style={{ position: 'absolute', top: 44, left: 16, right: 16, flexDirection: 'row', alignItems: 'center' }}>
            <Press onPress={onClose} style={{ backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 }}><Text selectable={false} style={{ color: '#FFF', fontWeight: '700' }}>Cerrar</Text></Press>
            <View style={{ flex: 1 }} />
            <Press onPress={() => setLinkV(!linkV)} style={{ backgroundColor: linkV ? '#C9A24A' : 'rgba(0,0,0,0.5)', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14, marginRight: 8 }}><Text selectable={false} style={{ color: '#FFF', fontWeight: '700' }}>Link</Text></Press>
            <Press onPress={() => setFlash(!flash)} style={{ backgroundColor: flash ? '#C9A24A' : 'rgba(0,0,0,0.5)', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 }}><Text selectable={false} style={{ color: '#FFF', fontWeight: '700' }}>Luz</Text></Press>
          </View>
          {linkV ? (
            <View style={{ position: 'absolute', top: 96, left: 16, right: 16, backgroundColor: 'rgba(20,14,10,0.92)', borderRadius: 18, padding: 14 }}>
              <Text style={{ color: '#FFF', fontWeight: '700' }}>🔗 Producto de una tienda online</Text>
              <Text style={{ color: '#CBBBA4', fontSize: 12, marginTop: 2 }}>En la app o página de la tienda toca "Compartir" → "Copiar link", y pégalo aquí. También puedes usar una captura de pantalla con el botón 🖼️.</Text>
              <TextInput value={link} onChangeText={setLink} placeholder="https://tienda.com/producto…" placeholderTextColor="#8A7D70" autoCapitalize="none" autoCorrect={false}
                style={{ backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, marginTop: 8, color: '#222' }} />
              <Button title={bajando ? 'Leyendo la tienda…' : '✨ Analizar este producto'} onPress={desdeLink} disabled={bajando} style={{ marginTop: 8 }} />
            </View>
          ) : null}
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 36, alignItems: 'center' }}>
            <Text style={{ color: '#FFF', marginBottom: 14, fontSize: 15, textAlign: 'center', paddingHorizontal: 30 }}>🛒 Pon la prenda dentro del cuadro, con buena luz, y toca el botón</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 34 }}>
              <Press onPress={galeria} style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}><Icono nombre="recrear" color="#FFFFFF" size={24} /></Press>
              <Press onPress={disparar} style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#FFF', borderWidth: 6, borderColor: '#C9A24A' }}><View /></Press>
              <Press onPress={() => Alert.alert('⭐ Lista de deseos', deseos.length ? deseos.map((d) => `• ${d.nombre} ${d.precio ? '($' + d.precio + ')' : ''} — ${d.veredicto}`).join('\n') : 'Todavía no guardas nada.')} style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ fontSize: 22 }}>⭐</Text></Press>
            </View>
          </View>
        </View>
      ) : (
        <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 46, paddingBottom: 40 }}>
          <Button title="← Escanear otra" kind="light" onPress={() => setFoto(null)} style={{ alignSelf: 'flex-start' }} />
          <Press onPress={() => verImagen({ uri: foto }, res?.d?.nombre || 'Prenda')} style={{ marginTop: 12 }}>
            <Image source={{ uri: foto }} style={{ width: '100%', aspectRatio: 1, borderRadius: 18 }} />
          </Press>
          {sinClave ? <ClaveIA onListo={() => { setSinClave(false); analizar(foto); }} /> : null}
          {cargando ? <Text style={[T.h3, { textAlign: 'center', marginTop: 20 }]}>🔍 Analizando la prenda…</Text> : null}
          {err ? <Text style={{ color: C.bad, fontWeight: '700', marginTop: 12 }}>{err}</Text> : null}
          {res ? (
            <>
              <FadeIn style={[card, { padding: 18, marginTop: 14, alignItems: 'center', backgroundColor: res.veredicto.bg, borderColor: res.veredicto.c }]}>
                <Text style={{ fontSize: 30, fontWeight: '700', color: res.veredicto.c }}>{res.veredicto.t}</Text>
                <Text style={[T.h3, { marginTop: 4 }]}>{res.d.nombre}</Text>
                <TallaSugerida marcaInicial={marcaWeb} tipo={res.d.tipo} />
                {res.d.estampado && res.d.estampado !== 'liso' ? <Text style={T.small}>{res.d.estampado}</Text> : null}
              </FadeIn>
              <FadeIn delay={100} style={[card, { padding: 14, marginTop: 12 }]}>
                <Text style={T.label}>🎨 Sus colores</Text>
                {res.d.colores.map((c, i) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
                    <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c.hex, borderWidth: c.tipo === 'evitar' ? 3 : 1, borderColor: c.tipo === 'evitar' ? '#D32F2F' : C.line }} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '700', color: C.ink }}>{c.name}{c.pct ? ` · ${c.pct}%` : ''}</Text>
                      <Text style={{ fontSize: 12, color: c.tipo === 'evitar' ? C.bad : c.tipo === 'neutro' ? C.warn : C.good }}>{TIPO_COLOR[c.tipo]}</Text>
                    </View>
                  </View>
                ))}
              </FadeIn>
              <FadeIn delay={180} style={[card, { padding: 14, marginTop: 12 }]}>
                <Text style={T.label}>¿Por qué?</Text>
                {res.razones.map((r, i) => <Text key={i} style={[T.body, { color: C.ink, marginTop: 6 }]}>{r}</Text>)}
              </FadeIn>
              {res.buenos.length ? (
                <FadeIn delay={260} style={{ marginTop: 14 }}>
                  <Text style={T.h3}>👔 Así la combinarías con TU ropa</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                    {res.buenos.slice(0, 5).map((o, i) => (
                      <View key={i} style={[card, { padding: 8, marginRight: 10, alignItems: 'center', width: 150 }]}>
                        <Muneco ropa={{ ...o.ropa, dentro: POR_DENTRO.includes(o.ropa.arriba.tipo) }} height={180} />
                        <Text numberOfLines={2} style={{ fontSize: 11, color: C.ink, textAlign: 'center' }}>{o.piezas.map((p) => (p.id === 'nuevo' ? '⭐ ' + (p.nombre || 'Nueva') : p.nombre || p.color)).join(' + ')}</Text>
                        <Text style={{ fontSize: 12, fontWeight: '700', color: C.good }}>{o.rev.nota}/10</Text>
                      </View>
                    ))}
                  </ScrollView>
                </FadeIn>
              ) : null}
              <FadeIn delay={320} style={[card, { padding: 14, marginTop: 12 }]}>
                <Text style={T.label}>💵 ¿Cuánto cuesta? (opcional)</Text>
                <TextInput value={precio} onChangeText={setPrecio} keyboardType="decimal-pad" placeholder="Ej: 45" placeholderTextColor="#A8998A" style={{ backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, fontSize: 16, color: C.ink, marginTop: 6 }} />
                {nPrecio > 0 ? <Text style={[T.body, { marginTop: 8, color: C.ink }]}>Si la usas unas {usos} veces en 3 meses, te sale a <Text style={{ fontWeight: '700' }}>${(nPrecio / usos).toFixed(2)} por uso</Text>. {nPrecio / usos <= 3 ? 'Buena inversión 👍' : 'Un poco cara para lo que la usarías 🤔'}</Text> : null}
              </FadeIn>
              <Button title="🛍️ La compré: guardarla en mi armario" onPress={laCompre} style={{ marginTop: 16 }} />
              <Button title="⭐ Guardar en mi lista de deseos" kind="light" onPress={desear} style={{ marginTop: 10 }} />
              <Text style={[T.small, { marginTop: 10, textAlign: 'center' }]}>¿Dudas? Toca 👩‍🎨 y pregúntale a tu estilista: ya sabe lo que escaneaste.</Text>
            </>
          ) : null}
          {deseos.length ? (
            <View style={{ marginTop: 22 }}>
              <Text style={T.h3}>⭐ Tu lista de deseos</Text>
              {deseos.map((d) => (
                <Press key={d.id} onLongPress={() => quitarDeseo(d)} onPress={() => verImagen({ uri: d.uri }, d.nombre, d.veredicto)} style={[card, { flexDirection: 'row', gap: 10, padding: 8, marginTop: 8, alignItems: 'center' }]}>
                  <Image source={{ uri: d.uri }} style={{ width: 50, height: 60, borderRadius: 8 }} />
                  <View style={{ flex: 1 }}>
                    <Text selectable={false} style={{ fontWeight: '700', color: C.ink }}>{d.nombre}</Text>
                    <Text selectable={false} style={T.small}>{d.veredicto}{d.precio ? ` · $${d.precio}` : ''}</Text>
                  </View>
                </Press>
              ))}
              <Text style={[T.small, { marginTop: 6 }]}>Mantén presionado para quitar.</Text>
            </View>
          ) : null}
        </ScrollView>
      )}
    </Modal>
  );
}

// 📏 ¿Qué talla pido? (según tu talla en esa marca)
function TallaSugerida({ marcaInicial, tipo }) {
  const [marca, setMarca] = useState(marcaInicial || '');
  const [marcas, setMarcas] = useState([]);
  const [general, setGeneral] = useState({});
  useEffect(() => { leer('tallas:marcas', []).then(setMarcas); leer('armario:tallas', {}).then(setGeneral); }, []);
  const cat = /tenis|zapat|bota|mocas|sandal|tacon|bailar/.test(tipo || '') ? 'Zapatos' : /pantal|jean|chino|short|falda|cargo|jogger/.test(tipo || '') ? 'Pantalón' : /blazer|chaquet|abrigo|bomber|puffer|cuero/.test(tipo || '') ? 'Chaqueta' : 'Camisa / top';
  const m = (marca || '').trim().toLowerCase();
  const enc = m ? marcas.filter((x) => x.marca.toLowerCase().includes(m) || m.includes(x.marca.toLowerCase())) : [];
  const t = enc.find((x) => x.que === cat) || enc[0];
  const g = cat === 'Zapatos' ? general.zapatos : cat === 'Pantalón' ? general.pantalon : cat === 'Chaqueta' ? general.blazer : general.camisa;
  return (
    <View style={{ alignSelf: 'stretch', marginTop: 10 }}>
      <TextInput value={marca} onChangeText={setMarca} placeholder="¿De qué marca es?" placeholderTextColor="#A8998A" style={{ backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, color: '#222', textAlign: 'center' }} />
      {t ? <Text style={{ textAlign: 'center', fontWeight: '700', marginTop: 4, color: '#2B1E16' }}>📏 Pide talla {t.talla} ({t.marca} · {t.que})</Text>
        : g ? <Text style={{ textAlign: 'center', marginTop: 4, color: '#2B1E16' }}>📏 Tu talla normal: {g}{m ? `. Guarda tu talla de ${marca} en Armario → Mis tallas.` : ''}</Text> : null}
    </View>
  );
}
