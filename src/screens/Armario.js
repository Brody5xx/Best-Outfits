import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Image, Modal, Pressable, ScrollView, TextInput, View, Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { File, Directory, Paths } from 'expo-file-system';
import { C, T, card } from '../theme';
import { FadeIn, Press, Chip, Button, ColorBar, Prenda, Muneco, Text, Reglas, MediasLinea } from '../ui';
import { CATS, WARDROBE_COLORS } from '../data';
import { SelectorColor, NombreColor } from '../SelectorColor';
import { TENIS } from '../tenis';
import { verImagen } from '../Visor';
import Escaner from '../Escaner';
import Calendario from '../Calendario';
import { guardarParaWidget } from '../widget';
import { colorPorHex } from '../data';
import { tomarFoto, guardarFoto, borrarFoto, achicar } from '../fotos';
import { reconocerPrenda, leerClave } from '../ia';
import { leer, guardar, leerArmario, guardarArmario, KEY_TALLAS, KEY_LOOKS, KEY_DIARIO, TIPOS, tipoDe, catDe, queMePongo, OCASIONES, climaDe, registrarUso, estadisticas, outfitsCon, planSemana, maleta, usoDe, memoriaCombos , POR_DENTRO } from '../armario';
import { anotar } from '../logros';
import { setPantalla, ropaTxt } from '../contexto';

const W = Dimensions.get('window').width;
const CELL = (W - 40 - 20) / 3;

function Foto({ it, w, h, r = 12, zoom = true }) {
  const img = it.uri ? <Image source={{ uri: it.uri }} style={{ width: w, height: h, borderRadius: r, backgroundColor: C.chip }} /> : (
    <View style={{ width: w, height: h, borderRadius: r, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}>
      <Prenda tipo={tipoDe(it)} hex={it.hex} hex2={it.hex2} alto={it.alto} suela={it.suela} size={Math.min(w, h) * 0.85} />
    </View>
  );
  if (!zoom) return img;
  return (
    <Pressable onPress={() => verImagen(it.uri ? { uri: it.uri } : { tipo: tipoDe(it), hex: it.hex, hex2: it.hex2, alto: it.alto, suela: it.suela }, it.nombre || it.cat, [it.cat, it.color].filter(Boolean).join(' · '))}>
      {img}
      {it.colores && it.colores.length > 1 && w >= 40 ? (
        <View style={{ position: 'absolute', left: 3, bottom: 3, flexDirection: 'row' }}>
          {it.colores.slice(0, 4).map((c, i) => <View key={i} style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: c.hex, borderWidth: 1, borderColor: c.tipo === 'evitar' ? '#D32F2F' : '#FFFFFF', marginRight: 2 }} />)}
        </View>
      ) : null}
      {w >= 40 ? <View style={{ position: 'absolute', right: 3, bottom: 3, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 8, paddingHorizontal: 3 }}><Text selectable={false} style={{ fontSize: 9, color: '#FFF' }}>🔍</Text></View> : null}
    </Pressable>
  );
}

// ---------- Agregar prenda (con IA que la reconoce) ----------
function Hoja({ visible, onClose, onSave, editar }) {
  const [uri, setUri] = useState(null);
  const [cat, setCat] = useState('Arriba');
  const [tipo, setTipo] = useState('camiseta');
  const [col, setCol] = useState(null);
  const [nombre, setNombre] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [ia, setIa] = useState('');
  const [modelo, setModelo] = useState(null);
  const [otros, setOtros] = useState([]);
  const [modoColor, setModoColor] = useState('principal');
  const y = useRef(new Animated.Value(700)).current;

  useEffect(() => {
    if (visible) {
      if (editar) {
        setUri(editar.uri || null); setCat(editar.cat); setTipo(tipoDe(editar)); setNombre(editar.nombre || ''); setIa(''); setModelo(editar.hex2 ? { id: 'x', hex: editar.hex, hex2: editar.hex2, alto: editar.alto, suela: editar.suela } : null);
        setCol(WARDROBE_COLORS.find((c) => c.hex.toLowerCase() === (editar.hex || '').toLowerCase()) || { name: editar.color, hex: editar.hex, L: editar.L, other: editar.other });
      } else { setUri(null); setCat('Arriba'); setTipo('camiseta'); setCol(null); setNombre(''); setIa(''); setModelo(null); }
      setOtros(editar?.colores ? editar.colores.slice(1) : []); setModoColor('principal');
      y.setValue(700);
      Animated.spring(y, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 4 }).start();
    }
  }, [visible]);

  const detectar = async (u) => {
    if (!(await leerClave())) { setIa('Conecta la IA en la pestaña ✨ IA para que reconozca la ropa sola.'); return; }
    setIa('✨ La IA está mirando la prenda…');
    try {
      const img = await achicar(u, 800, true);
      const d = await reconocerPrenda(img.base64);
      const c = catDe(d.tipo);
      const valido = TIPOS[c].some(([t]) => t === d.tipo);
      setCat(c); if (valido) setTipo(d.tipo);
      const cc = d.colores[0] ? { ...d.colores[0], other: d.colores[0].tipo === 'evitar' } : WARDROBE_COLORS.find((x) => x.grupo === 'Otro');
      setCol(cc);
      setOtros(d.colores.slice(1));
      if (d.nombre) setNombre(d.nombre);
      setIa(`✨ La IA dice: ${d.nombre || d.tipo}${d.estampado && d.estampado !== 'liso' ? ' (' + d.estampado + ')' : ''}. Colores: ${d.colores.map((x) => x.name + (x.pct ? ' ' + x.pct + '%' : '')).join(', ') || cc.name}. Revisa y corrige si hace falta.`);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      setIa('La IA no pudo reconocerla. Elige tú la categoría y el color.');
    }
  };

  const foto = async (desde) => { if (editar) return; const u = await tomarFoto(desde); if (u) { setUri(u); detectar(u); } };
  const elegirCat = (c) => { setCat(c); setTipo(TIPOS[c][0][0]); };

  const guardarPrenda = async () => {
    if (!uri && !editar) { Alert.alert('Falta la foto', 'Toma o elige una foto de la prenda.'); return; }
    if (!col) { Alert.alert('Falta el color', 'Elige el color que más se parece.'); return; }
    setGuardando(true);
    try {
      if (editar) {
        const extraE = modelo && tipo === 'tenis' ? { hex2: modelo.hex2, alto: modelo.alto, suela: modelo.suela } : { hex2: undefined, alto: undefined, suela: undefined };
        await onSave({ ...editar, cat, tipo, hex: col.hex, L: col.L, color: col.name, other: !!col.other, nombre: nombre.trim(), colores: [col, ...otros].map((c) => ({ name: c.name, hex: c.hex, tipo: c.tipo, pct: c.pct })), ...extraE }, true);
        onClose();
        return;
      }
      const id = Date.now().toString(36);
      const saved = await guardarFoto(uri, id);
      const extra = modelo && tipo === 'tenis' ? { hex2: modelo.hex2, alto: modelo.alto, suela: modelo.suela, hex: modelo.hex } : {};
      await onSave({ id, uri: saved, cat, tipo, hex: col.hex, L: col.L, color: col.name, other: !!col.other, nombre: nombre.trim(), colores: [col, ...otros].map((c) => ({ name: c.name, hex: c.hex, tipo: c.tipo, pct: c.pct })), ...extra });
      onClose();
    } catch (e) {
      Alert.alert('Ups', 'No se pudo guardar la foto.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(30,20,14,0.5)' }} onPress={onClose} />
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '92%', backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, transform: [{ translateY: y }] }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: 12 }} />
          <Text style={T.h2}>{editar ? '✏️ Editar prenda' : 'Agregar prenda'}</Text>

          {uri ? (
            <Press onPress={() => foto('galeria')} style={{ marginTop: 14 }}>
              <Image source={{ uri }} style={{ width: '100%', aspectRatio: 1, borderRadius: 16 }} />
              {!editar ? <Text selectable={false} style={[T.small, { textAlign: 'center', marginTop: 4 }]}>Toca la foto para cambiarla</Text> : null}
            </Press>
          ) : (
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <Button title="📷 Cámara" onPress={() => foto('camara')} style={{ flex: 1 }} />
              <Button title="🖼️ Galería" kind="light" onPress={() => foto('galeria')} style={{ flex: 1 }} />
            </View>
          )}
          {ia ? <FadeIn key={ia}><Text style={[T.body, { marginTop: 10, color: C.ink, fontWeight: '600' }]}>{ia}</Text></FadeIn> : null}

          <Text style={[T.label, { marginTop: 18, marginBottom: 8 }]}>¿Qué es?</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {CATS.map((c) => <Chip key={c} label={c} active={cat === c} onPress={() => elegirCat(c)} />)}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            {TIPOS[cat].map(([t, n]) => (
              <Press key={t} onPress={() => setTipo(t)} style={{ alignItems: 'center', width: 74, padding: 4, borderRadius: 12, borderWidth: 2, borderColor: tipo === t ? C.ink : 'transparent', backgroundColor: C.card }}>
                <Prenda tipo={t} hex={col ? col.hex : '#B9B2A6'} size={50} />
                <Text selectable={false} numberOfLines={2} style={{ fontSize: 10, textAlign: 'center', color: C.ink }}>{n}</Text>
              </Press>
            ))}
          </View>

          {cat === 'Zapatos' && tipo === 'tenis' ? (
            <View style={{ marginTop: 14 }}>
              <Text style={[T.label, { marginBottom: 8 }]}>¿Qué modelo es? (opcional)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {TENIS.map((tn) => (
                  <Press key={tn.id} onPress={() => { setModelo(tn); setNombre(`${tn.modelo} ${tn.nombre}`); setCol(colorPorHex(tn.hex) || { name: tn.nombre, hex: tn.hex, L: 90 }); }}
                    style={{ width: 92, alignItems: 'center', padding: 4, marginRight: 6, borderRadius: 12, borderWidth: 2, borderColor: modelo?.id === tn.id ? C.ink : C.line, backgroundColor: C.card }}>
                    <Prenda tipo="tenis" hex={tn.hex} hex2={tn.hex2} alto={tn.alto} suela={tn.suela} size={64} />
                    <Text selectable={false} numberOfLines={2} style={{ fontSize: 9, textAlign: 'center', color: C.ink }}>{tn.modelo}{'\n'}{tn.nombre}</Text>
                  </Press>
                ))}
              </ScrollView>
            </View>
          ) : null}

          <Text style={[T.label, { marginTop: 14, marginBottom: 8 }]}>¿De qué color es?</Text>
          <View style={[card, { padding: 12, marginBottom: 6 }]}>
            <Text style={T.label}>🎨 Colores de la prenda</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              {[col, ...otros].filter(Boolean).map((c, i) => (
                <Press key={c.hex + i} onPress={() => { if (i > 0) { setOtros(otros.filter((_, k) => k !== i - 1)); } }} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 999, backgroundColor: C.bg, borderWidth: 2, borderColor: c.tipo === 'evitar' ? '#D32F2F' : C.line }}>
                  <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: c.hex, borderWidth: 1, borderColor: C.line }} />
                  <Text selectable={false} style={{ fontSize: 12, color: C.ink, fontWeight: i === 0 ? '700' : '400' }}>{i === 0 ? 'Principal: ' : ''}{c.name}{c.pct ? ` ${c.pct}%` : ''}{i > 0 ? '  ✕' : ''}</Text>
                </Press>
              ))}
            </View>
            <View style={{ flexDirection: 'row', marginTop: 10 }}>
              <Chip label="Elegir principal" active={modoColor === 'principal'} onPress={() => setModoColor('principal')} />
              <Chip label="+ Agregar otro color" active={modoColor === 'otro'} onPress={() => setModoColor('otro')} />
            </View>
            <Text style={T.small}>{modoColor === 'otro' ? 'Toca un color abajo para agregarlo (rayas, logos, detalles). Toca ✕ para quitarlo.' : 'Toca un color abajo para cambiar el color principal.'}</Text>
          </View>
          <NombreColor color={col} />
          <SelectorColor conOtro valor={col?.hex} onChange={(c) => (modoColor === 'otro' ? (c.hex !== col?.hex && !otros.some((o) => o.hex === c.hex) ? setOtros([...otros, c]) : null) : setCol(c))} tam={34} />

          <Text style={[T.label, { marginTop: 16, marginBottom: 8 }]}>Nombre (opcional)</Text>
          <TextInput value={nombre} onChangeText={setNombre} placeholder="Ej: Polo de punto" placeholderTextColor="#A8998A"
            style={{ backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, fontSize: 15, color: C.ink }} />

          <Button title={guardando ? 'Guardando…' : editar ? 'Guardar cambios' : 'Guardar en mi armario'} onPress={guardarPrenda} disabled={guardando} style={{ marginTop: 18 }} />
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

// ---------- ¿Qué me pongo hoy? ----------
const CLIMA_TXT = (c) => (c >= 95 ? '⛈️' : c >= 61 ? '🌧️' : c >= 45 ? '🌫️' : c >= 2 ? '⛅' : '☀️');
function Hoy({ items, onUso, diario }) {
  const [oc, setOc] = useState('casual');
  const [clima, setClima] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [res, setRes] = useState(null);
  const pop = useRef(new Animated.Value(0)).current;

  const verClima = async () => {
    setCargando(true);
    try {
      const p = await Location.requestForegroundPermissionsAsync();
      if (!p.granted) { setClima({ error: 'Sin permiso de ubicación: elijo para clima agradable.' }); return null; }
      const pos = await Location.getCurrentPositionAsync({ accuracy: 2 });
      const { latitude: la, longitude: lo } = pos.coords;
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(2)}&longitude=${lo.toFixed(2)}&current=temperature_2m,weather_code&daily=temperature_2m_max&forecast_days=1&timezone=auto`);
      const j = await r.json();
      const c = { temp: Math.round(j.current.temperature_2m), max: Math.round(j.daily.temperature_2m_max[0]), code: j.current.weather_code };
      setClima(c);
      guardar('clima:ultimo', { ...c, la, lo, fecha: Date.now() }).catch(() => {});
      return c;
    } catch (e) {
      setClima({ error: 'No pude ver el clima. Elijo para clima agradable.' });
      return null;
    } finally {
      setCargando(false);
    }
  };

  const armar = async () => {
    const c = clima && !clima.error ? clima : await verClima();
    const ck = climaDe(c ? c.max : null).k;
    const o = queMePongo(items, oc, ck, {}, diario);
    if (!o) { Alert.alert('Faltan prendas', 'Agrega al menos algo de Arriba, algo de Abajo y unos Zapatos a tu armario.'); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setRes(o);
    guardarParaWidget(o.piezas, o.rev.nota).catch(() => {});
    setPantalla(`Armario › ¿Qué me pongo hoy? (${oc})`, `Outfit con su ropa: ${o.piezas.map((p) => p.cat + ': ' + (p.nombre || p.color)).join(', ')}. Nota ${o.rev.nota}/10. ${o.rev.reglas.filter((x) => !x.ok).map((x) => x.mal).join(' ')}`);
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 9 }).start();
  };

  return (
    <View style={[card, { padding: 16, marginTop: 14 }]}>
      <Text style={T.h3}>☀️ ¿Qué me pongo hoy?</Text>
      {clima && !clima.error ? (
        <Text style={[T.body, { marginTop: 4 }]}>{CLIMA_TXT(clima.code)} Ahora {clima.temp}°C, máxima {clima.max}°C · {climaDe(clima.max).t}</Text>
      ) : clima?.error ? <Text style={[T.small, { marginTop: 4 }]}>{clima.error}</Text> : (
        <Text style={[T.small, { marginTop: 4 }]}>Elige a dónde vas. Miro el clima de tu zona y te visto con tu propia ropa.</Text>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
        {OCASIONES.map((o) => <Chip key={o.k} label={o.t} active={oc === o.k} onPress={() => setOc(o.k)} />)}
      </View>
      <Button title={cargando ? 'Mirando el clima…' : res ? '🔄 Otro outfit' : '✨ Vísteme'} onPress={armar} disabled={cargando} style={{ marginTop: 6 }} />
      {res ? (
        <Animated.View style={{ marginTop: 14, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ backgroundColor: C.bg, borderRadius: 14, padding: 6 }}>
              <Muneco ropa={res.ropa} height={210} />
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              {res.piezas.map((p) => (
                <View key={p.id} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <Foto it={p} w={46} h={52} r={8} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 11, color: C.muted, fontWeight: '700' }}>{p.cat.toUpperCase()}</Text>
                    <Text style={{ fontSize: 13, color: C.ink }} numberOfLines={2}>{p.nombre || p.color}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
          <View style={{ marginTop: 10 }}><ColorBar colors={res.piezas.map((p) => p.hex)} /></View>
          <Text style={[T.body, { marginTop: 8, color: C.ink, fontWeight: '700' }]}>Nota: {res.rev.nota}/10</Text>
          <Reglas rev={res.rev} />
          <MediasLinea m={res.rev.medias} />
          {(() => {
            const principales = res.piezas.filter((p) => ['Arriba', 'Abajo', 'Zapatos'].includes(p.cat)).map((p) => p.id);
            const u = usoDe(principales, diario);
            return (
              <>
                <Text style={[T.body, { marginTop: 8, fontWeight: '700', color: u ? C.warn : C.good }]}>
                  {u ? `🔁 Ya usaste este outfit ${u.veces} ${u.veces === 1 ? 'vez' : 'veces'} (la última ${u.dias === 0 ? 'hoy' : u.dias === 1 ? 'ayer' : 'hace ' + u.dias + ' días'})` : '🆕 Nunca has usado esta combinación'}
                </Text>
                <Button title="✅ Me lo pongo hoy" kind="light" style={{ marginTop: 10 }} onPress={() => {
                  if (!u) { onUso(res.piezas.map((p) => p.id)); return; }
                  Alert.alert('¿Repetir este outfit?', `Ya te lo pusiste ${u.veces} ${u.veces === 1 ? 'vez' : 'veces'}, la última ${u.dias === 0 ? 'hoy' : u.dias === 1 ? 'ayer' : 'hace ' + u.dias + ' días'}. ¿Quieres volver a usarlo?`, [
                    { text: '🔄 Dame otro', onPress: armar },
                    { text: '✅ Sí, me lo pongo', onPress: () => onUso(res.piezas.map((p) => p.id)) },
                  ]);
                }} />
              </>
            );
          })()}
        </Animated.View>
      ) : null}
    </View>
  );
}


// ---------- Mini outfit (muñeco + nota) ----------
function MiniOutfit({ o, titulo, diario, onUso }) {
  const [abierto, setAbierto] = useState(false);
  const principales = o.piezas.filter((p) => ['Arriba', 'Abajo', 'Zapatos'].includes(p.cat)).map((p) => p.id);
  const u = diario ? usoDe(principales, diario) : null;
  const hoy = u && u.dias === 0;
  const ponerme = () => {
    if (!u) { onUso(o.piezas.map((p) => p.id)); return; }
    Alert.alert(hoy ? 'Ya lo anotaste hoy' : '¿Repetir este outfit?', hoy ? 'Este outfit ya está anotado como el de hoy.' : `Ya te lo pusiste ${u.veces} ${u.veces === 1 ? 'vez' : 'veces'}, la última ${u.dias === 1 ? 'ayer' : 'hace ' + u.dias + ' días'}. ¿Quieres volver a usarlo?`, hoy ? [{ text: 'OK' }] : [
      { text: 'Cancelar', style: 'cancel' },
      { text: '✅ Sí, me lo pongo', onPress: () => onUso(o.piezas.map((p) => p.id)) },
    ]);
  };
  const nota = o.rev.nota;
  return (
    <View style={[card, { padding: 10, marginBottom: 10, backgroundColor: C.bg }]}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Muneco ropa={{ ...o.ropa, dentro: POR_DENTRO.includes(o.ropa.arriba.tipo) }} height={150} />
        <View style={{ flex: 1 }}>
          {titulo ? <Text style={T.h3}>{titulo}</Text> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
            {o.piezas.map((p) => <Foto key={p.id} it={p} w={40} h={46} r={6} />)}
          </View>
          <Text style={{ fontWeight: '700', marginTop: 6, color: nota >= 8.5 ? C.good : nota >= 7 ? C.warn : C.bad }}>Nota {nota}/10</Text>
          <Reglas rev={o.rev} max={abierto ? 99 : 2} soloMal={!abierto} />
          {!abierto && o.rev.reglas.every((r) => r.ok) ? <Text style={{ fontSize: 12, color: C.good }}>✓ {o.rev.reglas.find((r) => r.t.includes('zapatos') || r.t.includes('protagonista'))?.t || 'Todo combina'}</Text> : null}
          <Press onPress={() => setAbierto(!abierto)}><Text selectable={false} style={{ fontSize: 12, color: C.accent, fontWeight: '700', marginTop: 4 }}>{abierto ? 'Ver menos ▲' : 'Ver revisión completa ▼'}</Text></Press>
        </View>
      </View>
      <MediasLinea m={o.rev.medias} corto={!abierto} />
      {diario ? <Text style={{ fontSize: 12, marginTop: 6, fontWeight: '600', color: u ? C.warn : C.good }}>{u ? `🔁 Lo usaste ${u.veces} ${u.veces === 1 ? 'vez' : 'veces'} (${u.dias === 0 ? 'hoy' : u.dias === 1 ? 'ayer' : 'hace ' + u.dias + ' días'})` : '🆕 Nunca lo has usado'}</Text> : null}
      {onUso ? <Button title={hoy ? '✅ Anotado hoy' : '✅ Me lo pongo hoy'} kind="light" style={{ marginTop: 8 }} onPress={ponerme} /> : null}
    </View>
  );
}

// ---------- 📊 Mi diario ----------
function Diario({ items, lista }) {
  const e = estadisticas(items, lista);
  return (
    <View style={[card, { padding: 16, marginTop: 14 }]}>
      <Text style={T.h3}>📊 Mi diario de outfits</Text>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
        {[['🔥', e.racha, 'días seguidos'], ['📅', e.dias, 'días anotados'], ['😴', e.nunca.length, 'nunca usadas']].map(([i, n, t]) => (
          <View key={t} style={{ flex: 1, backgroundColor: C.bg, borderRadius: 12, padding: 10, alignItems: 'center' }}>
            <Text style={{ fontSize: 20 }}>{i}</Text>
            <Text style={{ fontSize: 22, fontWeight: '700', color: C.ink }}>{n}</Text>
            <Text style={{ fontSize: 11, color: C.muted, textAlign: 'center' }}>{t}</Text>
          </View>
        ))}
      </View>
      {e.repetido ? <Text style={[T.body, { color: C.warn, fontWeight: '700', marginTop: 10 }]}>⚠️ Repetiste el mismo outfit esta semana. Prueba "¿Qué me pongo hoy?" para variar.</Text> : null}
      {!lista.length ? <Text style={[T.small, { marginTop: 8 }]}>Toca "Me lo pongo hoy" en un outfit, o "La usé hoy" en una prenda, para empezar tu diario.</Text> : null}
      {e.mas.length ? (
        <>
          <Text style={[T.label, { marginTop: 12 }]}>Tus favoritas</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
            {e.mas.map((p) => <View key={p.id} style={{ alignItems: 'center' }}><Foto it={p} w={56} h={64} r={8} /><Text style={{ fontSize: 11, color: C.muted }}>{p.usos} veces</Text></View>)}
          </View>
        </>
      ) : null}
      {lista.length ? <Combinaciones items={items} lista={lista} /> : null}
      {lista.length && e.nunca.length ? (
        <>
          <Text style={[T.label, { marginTop: 12 }]}>Nunca las usas (¡dales una oportunidad!)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
            {e.nunca.map((p) => <View key={p.id} style={{ marginRight: 8 }}><Foto it={p} w={56} h={64} r={8} /></View>)}
          </ScrollView>
        </>
      ) : null}
    </View>
  );
}

function Combinaciones({ items, lista }) {
  const [abierto, setAbierto] = useState(false);
  const memo = Object.values(memoriaCombos(lista)).sort((a, b) => a.dias - b.dias);
  return (
    <View style={{ marginTop: 12 }}>
      <Press onPress={() => setAbierto(!abierto)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text selectable={false} style={T.label}>🧠 Mis combinaciones ({memo.length})</Text>
        <Text selectable={false} style={{ color: C.muted }}>{abierto ? '▲' : '▼'}</Text>
      </Press>
      {abierto ? memo.map((m, i) => (
        <FadeIn key={i} delay={Math.min(i, 8) * 40} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, backgroundColor: C.bg, borderRadius: 12, padding: 6 }}>
          {m.ids.map((id) => items.find((x) => x.id === id)).filter(Boolean).slice(0, 4).map((p) => <Foto key={p.id} it={p} w={40} h={46} r={6} />)}
          <View style={{ flex: 1, marginLeft: 4 }}>
            <Text style={{ fontWeight: '700', color: C.ink }}>{m.veces} {m.veces === 1 ? 'vez' : 'veces'}</Text>
            <Text style={T.small}>Última: {m.dias === 0 ? 'hoy' : m.dias === 1 ? 'ayer' : 'hace ' + m.dias + ' días'}</Text>
          </View>
        </FadeIn>
      )) : <Text style={[T.small, { marginTop: 4 }]}>La app recuerda cada outfit que te pones para no repetírtelo. Toca para verlos.</Text>}
    </View>
  );
}

// ---------- 🗓️ Semana y 🧳 Maleta ----------
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
function Semana({ visible, onClose, items }) {
  const [plan, setPlan] = useState(null);
  const [msg, setMsg] = useState('');
  const armar = async () => {
    setMsg('Mirando el clima de la semana…');
    let maxs = null;
    try {
      const c = await leer('clima:ultimo', null);
      let la = c?.la, lo = c?.lo;
      if (la == null) {
        const p = await Location.requestForegroundPermissionsAsync();
        if (p.granted) { const pos = await Location.getCurrentPositionAsync({ accuracy: 2 }); la = pos.coords.latitude; lo = pos.coords.longitude; }
      }
      if (la != null) {
        const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(2)}&longitude=${lo.toFixed(2)}&daily=temperature_2m_max,weather_code&forecast_days=7&timezone=auto`);
        const j = await r.json();
        maxs = j.daily.temperature_2m_max.map((t, i) => ({ max: Math.round(t), code: j.daily.weather_code[i], fecha: j.daily.time[i] }));
      }
    } catch (e) {}
    const hoy = new Date();
    const dias = [...Array(7)].map((_, i) => {
      const d = new Date(hoy); d.setDate(hoy.getDate() + i);
      return { dow: d.getDay(), max: maxs ? maxs[i].max : null, code: maxs ? maxs[i].code : null };
    });
    const p = planSemana(items, dias, await leer(KEY_DIARIO, []));
    if (!p[0].o) { setMsg('Necesitas al menos algo de Arriba, algo de Abajo y unos Zapatos.'); return; }
    setPlan(p); setMsg(maxs ? '' : 'No pude ver el clima: lo armé para clima agradable.');
    guardar('semana:plan', p).catch(() => {});
    anotar({ semana: 1 });
  };
  useEffect(() => { if (visible) leer('semana:plan', null).then((p) => { if (p) setPlan(p); }); }, [visible]);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>🗓️ Mi semana</Text>
        <Text style={T.body}>7 outfits sin repetir mucho, según el clima de cada día. Lunes a viernes para el trabajo, fin de semana casual.</Text>
        <Button title={plan ? '🔄 Armar otra semana' : '✨ Armar mi semana'} onPress={armar} style={{ marginTop: 14 }} />
        {msg ? <Text style={[T.small, { marginTop: 8 }]}>{msg}</Text> : null}
        {plan ? plan.map((d, i) => d.o ? (
          <FadeIn key={i} delay={i * 80} style={{ marginTop: 12 }}>
            <Text style={[T.label, { marginBottom: 4 }]}>{i === 0 ? 'Hoy' : DIAS[d.dow]}{d.max != null ? ` · ${CLIMA_TXT(d.code)} ${d.max}°C` : ''}</Text>
            <MiniOutfit o={d.o} />
          </FadeIn>
        ) : null) : null}
      </ScrollView>
    </Modal>
  );
}

function Maleta({ visible, onClose, items }) {
  const [dias, setDias] = useState(4);
  const [clima, setClima] = useState('calor');
  const [m, setM] = useState(null);
  const armar = () => {
    const r = maleta(items, dias, clima);
    if (!r) { Alert.alert('Faltan prendas', 'Necesitas algo de Arriba, Abajo y Zapatos en tu armario.'); return; }
    setM(r); anotar({ maleta: 1 });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>🧳 Maleta de viaje</Text>
        <Text style={T.body}>Te digo qué llevar para armar muchos outfits con poca ropa.</Text>
        <Text style={[T.label, { marginTop: 14, marginBottom: 6 }]}>¿Cuántos días?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{[2, 3, 4, 5, 7, 10, 14].map((d) => <Chip key={d} label={`${d} días`} active={dias === d} onPress={() => setDias(d)} />)}</View>
        <Text style={[T.label, { marginTop: 6, marginBottom: 6 }]}>¿Qué clima hay allá?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{[['calor', '☀️ Calor / playa'], ['templado', '⛅ Agradable'], ['frio', '🧥 Frío']].map(([k, t]) => <Chip key={k} label={t} active={clima === k} onPress={() => setClima(k)} />)}</View>
        <Button title="✨ Armar maleta" onPress={armar} style={{ marginTop: 8 }} />
        {m ? (
          <FadeIn key={dias + clima} style={[card, { padding: 16, marginTop: 16 }]}>
            <Text style={T.h2}>{m.total} prendas → {m.combos} outfits</Text>
            <Text style={T.small}>Con esto te vistes {dias} días sin repetir{m.combos < dias ? ' (repetirás algunos: agrega más ropa a tu armario)' : ''}.</Text>
            {Object.entries(m.sel).filter(([, l]) => l.length).map(([k, l]) => (
              <View key={k} style={{ marginTop: 12 }}>
                <Text style={T.label}>{k} ({l.length})</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                  {l.map((p) => <View key={p.id} style={{ width: 64 }}><Foto it={p} w={64} h={74} r={8} /><Text numberOfLines={1} style={{ fontSize: 10, color: C.muted }}>{p.nombre || p.color}</Text></View>)}
                </View>
              </View>
            ))}
            <Text style={[T.small, { marginTop: 12 }]}>💡 Lleva puestos los zapatos más pesados y el pantalón más grueso en el viaje: ahorras espacio.</Text>
          </FadeIn>
        ) : null}
      </ScrollView>
    </Modal>
  );
}

// ---------- Mis tallas ----------
const CAMPOS = [['camisa', 'Camisa / polo', 'Ej: M'], ['pantalon', 'Pantalón (cintura x largo)', 'Ej: 32x30'], ['shorts', 'Shorts', 'Ej: 32'], ['zapatos', 'Zapatos', 'Ej: 10 US / 43 EU'], ['cinturon', 'Cinturón', 'Ej: 34'], ['blazer', 'Blazer / saco', 'Ej: 40R']];
function Tallas() {
  const [t, setT] = useState({});
  const [abierto, setAbierto] = useState(false);
  useEffect(() => { leer(KEY_TALLAS, {}).then(setT); }, []);
  const cambiar = (k, v) => { const n = { ...t, [k]: v }; setT(n); guardar(KEY_TALLAS, n).catch(() => {}); };
  return (
    <View style={[card, { padding: 16, marginTop: 14 }]}>
      <Press onPress={() => setAbierto(!abierto)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text selectable={false} style={T.h3}>📏 Mis tallas</Text>
        <Text selectable={false} style={{ fontSize: 18, color: C.muted }}>{abierto ? '▲' : '▼'}</Text>
      </Press>
      {!abierto ? (
        <Text style={[T.small, { marginTop: 4 }]}>{Object.values(t).filter(Boolean).length ? CAMPOS.filter(([k]) => t[k]).map(([k, n]) => `${n.split(' (')[0]}: ${t[k]}`).join(' · ') : 'Guarda tus tallas para tenerlas a mano en la tienda.'}</Text>
      ) : CAMPOS.map(([k, n, ph]) => (
        <View key={k} style={{ marginTop: 10 }}>
          <Text style={T.label}>{n}</Text>
          <TextInput value={t[k] || ''} onChangeText={(v) => cambiar(k, v)} placeholder={ph} placeholderTextColor="#A8998A"
            style={{ backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, fontSize: 15, color: C.ink, marginTop: 4 }} />
        </View>
      ))}
    </View>
  );
}

// ---------- Copia de seguridad ----------
async function exportar(items) {
  const fotos = {};
  for (const it of items) {
    if (it.uri) { try { fotos[it.id] = await new File(it.uri).base64(); } catch (e) {} }
  }
  const looks = await leer(KEY_LOOKS, []);
  for (const l of looks) {
    if (l.uri) { try { fotos['look-' + l.id] = await new File(l.uri).base64(); } catch (e) {} }
  }
  const data = { app: 'Best Outfits', version: 1, fecha: new Date().toISOString(), items, tallas: await leer(KEY_TALLAS, {}), looks, fotos };
  const f = new File(Paths.cache, 'best-outfits-respaldo.json');
  if (f.exists) f.delete();
  f.create();
  await f.write(JSON.stringify(data));
  await Sharing.shareAsync(f.uri, { mimeType: 'application/json', dialogTitle: 'Guardar copia de Best Outfits' });
}

async function importar() {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', '*/*'], copyToCacheDirectory: true });
  if (r.canceled || !r.assets?.[0]) return null;
  const data = JSON.parse(await new File(r.assets[0].uri).text());
  if (data.app !== 'Best Outfits') throw new Error('Ese archivo no es una copia de Best Outfits.');
  const dir = new Directory(Paths.document, 'armario');
  if (!dir.exists) dir.create({ intermediates: true });
  const escribir = async (nombre, b64) => {
    const f = new File(dir, nombre);
    if (f.exists) f.delete();
    f.create();
    await f.write(b64, { encoding: 'base64' });
    return f.uri;
  };
  const items = [];
  for (const it of data.items || []) {
    if (data.fotos?.[it.id]) it.uri = await escribir(it.id + '.jpg', data.fotos[it.id]);
    else if (it.uri) delete it.uri;
    items.push(it);
  }
  const looks = [];
  for (const l of data.looks || []) {
    if (data.fotos?.['look-' + l.id]) l.uri = await escribir('look-' + l.id + '.jpg', data.fotos['look-' + l.id]);
    looks.push(l);
  }
  await guardarArmario(items);
  await guardar(KEY_TALLAS, data.tallas || {});
  await guardar(KEY_LOOKS, looks);
  return items;
}

// ---------- Pantalla ----------
export default function Armario() {
  const [items, setItems] = useState([]);
  const [filtro, setFiltro] = useState('Todo');
  const [hoja, setHoja] = useState(false);
  const [ver, setVer] = useState(null);
  const [combos, setCombos] = useState(null);
  const [diario, setDiario] = useState([]);
  const [semana, setSemana] = useState(false);
  const [maletaV, setMaletaV] = useState(false);
  const [editando, setEditando] = useState(null);
  const [escaner, setEscaner] = useState(false);
  const [calendario, setCalendario] = useState(false);

  useEffect(() => { leerArmario().then((l) => { setItems(l); anotar({ prendas: { set: l.length } }); }); leer(KEY_DIARIO, []).then(setDiario); }, []);

  const guardarLista = async (lista) => { setItems(lista); await guardarArmario(lista); anotar({ prendas: { set: lista.length } }); };
  const usar = async (ids) => {
    const r = await registrarUso(ids);
    guardarParaWidget(ids.map((id) => items.find((x) => x.id === id)).filter(Boolean), null).catch(() => {});
    setDiario(r.lista);
    anotar({ usos: 1, racha: { max: r.racha } });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    Alert.alert('✅ Anotado', r.racha > 1 ? `¡Llevas ${r.racha} días seguidos! 🔥` : 'Anoté tu outfit de hoy en el diario.');
  };
  const agregar = (it, esEdicion) => (esEdicion ? guardarLista(items.map((x) => (x.id === it.id ? it : x))) : guardarLista([it, ...items]));
  const borrar = (it) => Alert.alert('Borrar prenda', '¿Quieres quitar esta prenda de tu armario?', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Borrar', style: 'destructive', onPress: () => { if (it.uri) borrarFoto(it.uri); guardarLista(items.filter((x) => x.id !== it.id)); setVer(null); } },
  ]);

  const respaldo = () => Alert.alert('Copia de seguridad', 'Guarda tu armario, tallas y looks en un archivo (por ejemplo en Google Drive), o recupéralos desde una copia.', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Recuperar', onPress: async () => { try { const it = await importar(); if (it) { setItems(it); Alert.alert('Listo', `Recuperé ${it.length} prendas.`); } } catch (e) { Alert.alert('Ups', e.message || 'No pude leer la copia.'); } } },
    { text: 'Guardar copia', onPress: () => exportar(items).catch(() => Alert.alert('Ups', 'No pude crear la copia.')) },
  ]);

  const lista = filtro === 'Todo' ? items : items.filter((i) => i.cat === filtro);
  useEffect(() => {
    if (ver) setPantalla(`Armario › prenda: ${ver.nombre || ver.cat}`, `${ver.cat}, ${ver.color}${ver.other ? ', fuera de su paleta' : ', de su paleta'}`, ver.uri || null);
    else if (combos) setPantalla(`Armario › Outfits con ${combos.it.nombre || combos.it.cat}`, combos.l.map((o) => o.piezas.map((p) => p.nombre || p.color).join(' + ') + ' (nota ' + o.rev.nota + ')').join(' | '));
    else setPantalla('Armario', `${items.length} prendas. Filtro: ${filtro}.`);
  }, [ver, combos, filtro, items.length]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 110 }}>
        <FadeIn style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View>
            <Text style={T.label}>{items.length} prenda{items.length === 1 ? '' : 's'}</Text>
            <Text style={T.h1}>Mi armario</Text>
          </View>
          <Press onPress={respaldo} style={{ backgroundColor: C.chip, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 }}>
            <Text selectable={false} style={{ fontWeight: '700', color: C.ink }}>💾 Copia</Text>
          </Press>
        </FadeIn>

        <FadeIn delay={40}>
          <Press onPress={() => setEscaner(true)} style={[card, { padding: 14, marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.panel, borderColor: C.panel }]}>
            <Text style={{ fontSize: 34 }}>🛒</Text>
            <View style={{ flex: 1 }}>
              <Text selectable={false} style={{ color: C.panelText, fontWeight: '700', fontSize: 17 }}>Escáner de tienda</Text>
              <Text selectable={false} style={{ color: C.panelMuted, fontSize: 13 }}>Apunta a una prenda y te digo si la compras y con qué de tu ropa combina.</Text>
            </View>
            <Text selectable={false} style={{ color: C.panelText, fontSize: 22 }}>›</Text>
          </Press>
        </FadeIn>
        <FadeIn delay={60}><Hoy items={items} onUso={usar} diario={diario} /></FadeIn>
        <FadeIn delay={100} style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button title="🗓️ Mi semana" kind="light" onPress={() => setSemana(true)} style={{ flex: 1 }} />
          <Button title="🧳 Maleta" kind="light" onPress={() => setMaletaV(true)} style={{ flex: 1 }} />
          <Button title="📅" kind="light" onPress={() => setCalendario(true)} style={{ width: 56 }} />
        </FadeIn>
        <FadeIn delay={130}><Diario items={items} lista={diario} /></FadeIn>
        <FadeIn delay={160}><Tallas /></FadeIn>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 18 }}>
          {['Todo', ...CATS].map((c) => <Chip key={c} label={c} active={filtro === c} onPress={() => setFiltro(c)} />)}
        </ScrollView>

        {lista.length === 0 ? (
          <FadeIn style={[card, { padding: 24, alignItems: 'center', marginTop: 8 }]}>
            <Text style={{ fontSize: 44 }}>🧺</Text>
            <Text style={[T.body, { textAlign: 'center', marginTop: 6 }]}>
              {items.length ? 'No tienes prendas en esta categoría.' : 'Tu armario está vacío. Toca + para agregar ropa, o marca "Ya lo tengo" en la lista de compras de la pestaña Paleta.'}
            </Text>
          </FadeIn>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
            {lista.map((it, i) => (
              <FadeIn key={it.id} delay={Math.min(i, 12) * 40}>
                <Press onLongPress={() => borrar(it)} onPress={() => setVer(it)} style={{ width: CELL }}>
                  <Foto it={it} w={CELL} h={CELL * 1.2} zoom={false} />
                  <View style={{ position: 'absolute', top: 6, right: 6, flexDirection: 'row' }}>
                    {(it.colores && it.colores.length ? it.colores.slice(0, 3) : [{ hex: it.hex, tipo: it.other ? 'evitar' : 'paleta' }]).map((c, k) => (
                      <View key={k} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: c.hex, borderWidth: 2, borderColor: c.tipo === 'evitar' ? '#D32F2F' : C.white, marginLeft: -4 }} />
                    ))}
                  </View>
                  <Text selectable={false} style={[T.small, { marginTop: 3 }]} numberOfLines={1}>{it.nombre || it.cat}</Text>
                </Press>
              </FadeIn>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={{ position: 'absolute', right: 20, bottom: 20 }}>
        <Press onPress={() => setHoja(true)} style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', elevation: 6 }}>
          <Text selectable={false} style={{ color: C.white, fontSize: 34, lineHeight: 38 }}>+</Text>
        </Press>
      </View>

      <Modal visible={!!ver} transparent animationType="fade" onRequestClose={() => setVer(null)}>
        <Pressable onPress={() => setVer(null)} style={{ flex: 1, backgroundColor: 'rgba(30,20,14,0.55)', justifyContent: 'center', padding: 24 }}>
          {ver ? (
            <Pressable style={[card, { padding: 16, alignItems: 'center' }]}>
              <Foto it={ver} w={W - 80} h={W - 80} r={16} />
              <Text style={[T.h2, { marginTop: 12 }]}>{ver.nombre || ver.cat}</Text>
              <Text style={T.body}>{ver.cat} · {ver.colores && ver.colores.length > 1 ? ver.colores.map((c) => c.name + (c.pct ? ' ' + c.pct + '%' : '')).join(', ') : ver.color}</Text>
              {ver.colores && ver.colores.some((c, i) => i > 0 && c.tipo === 'evitar') ? <Text style={[T.small, { color: C.bad, textAlign: 'center' }]}>⚠️ Tiene detalles en colores que debes evitar cerca de la cara: {ver.colores.filter((c, i) => i > 0 && c.tipo === 'evitar').map((c) => c.name).join(', ')}.</Text> : null}
              <Text style={[T.body, { color: ver.other ? C.bad : C.good, fontWeight: '700', marginTop: 4 }]}>{ver.other ? 'No es de tu paleta: mejor lejos de la cara.' : '¡Es de tu paleta!'}</Text>
              {['Arriba', 'Abajo', 'Zapatos', 'Encima'].includes(ver.cat) ? (
                <Button title="👔 Outfits con esta prenda" onPress={() => { setCombos({ it: ver, l: outfitsCon(ver, items) }); setVer(null); }} style={{ marginTop: 14, alignSelf: 'stretch' }} />
              ) : null}
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, alignSelf: 'stretch' }}>
                <Button title="✏️ Editar" kind="light" onPress={() => { setEditando(ver); setVer(null); setHoja(true); }} style={{ flex: 1 }} />
                <Button title="✅ La usé" kind="light" onPress={() => { usar([ver.id]); setVer(null); }} style={{ flex: 1 }} />
                <Button title="🗑️" kind="light" onPress={() => borrar(ver)} style={{ width: 56 }} />
              </View>
              <Button title="Cerrar" onPress={() => setVer(null)} style={{ marginTop: 10, alignSelf: 'stretch' }} />
            </Pressable>
          ) : null}
        </Pressable>
      </Modal>

      <Hoja visible={hoja} onClose={() => { setHoja(false); setEditando(null); }} onSave={agregar} editar={editando} />
      <Escaner visible={escaner} onClose={() => { setEscaner(false); leerArmario().then(setItems); }} />
      <Calendario visible={calendario} onClose={() => setCalendario(false)} items={items} />
      <Semana visible={semana} onClose={() => setSemana(false)} items={items} />
      <Maleta visible={maletaV} onClose={() => setMaletaV(false)} items={items} />
      <Modal visible={!!combos} animationType="slide" onRequestClose={() => setCombos(null)}>
        {combos ? (
          <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
            <Button title="← Volver" kind="light" onPress={() => setCombos(null)} style={{ alignSelf: 'flex-start' }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 }}>
              <Foto it={combos.it} w={64} h={74} r={10} />
              <View style={{ flex: 1 }}>
                <Text style={T.label}>Outfits con</Text>
                <Text style={T.h2}>{combos.it.nombre || combos.it.cat}</Text>
              </View>
            </View>
            {combos.l.length ? (
              <>
                <Text style={[T.body, { marginVertical: 10 }]}>Encontré {combos.l.length} combinaciones con tu ropa, de la mejor a la peor:</Text>
                {combos.l.map((o, i) => <FadeIn key={i} delay={i * 70}><MiniOutfit o={o} diario={diario} onUso={usar} /></FadeIn>)}
              </>
            ) : <Text style={[T.body, { marginTop: 12 }]}>Todavía no tienes con qué combinarla. Agrega más ropa de Arriba, Abajo y Zapatos.</Text>}
          </ScrollView>
        ) : null}
      </Modal>
    </View>
  );
}
