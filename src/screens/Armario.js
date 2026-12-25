import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Image, Modal, Pressable, ScrollView, TextInput, View, Dimensions, Text as RNText } from 'react-native';
import { Icono } from '../Iconos';
import { RopaTrabajo, ocTrabajo } from '../RopaTrabajo';
import { VariasEnFoto, DiaDeLavar } from '../Varias';
import { BolsoDelDia, Espejo, RopaVieja, ColoresFoto, MisTallas } from '../Mas139';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { leerYo, getYo, trabajoDe } from '../yo';
import { agendaActiva, conectarAgenda, eventosDelDia, ocasionDe, hora, climaPorHoras, avisarCapas } from '../agenda';
import { LectorColor } from '../LectorColor';
import { ModoTienda, Presupuesto, Probador, CueroCombina, ValorArmario, avisarPresupuesto } from '../Tienda';
import { BarbaCorte, GafasGorras } from '../Barba';
import { RutinaPiel } from '../Piel';
import { Barbero } from '../Barbero';
import { FotoOutfit } from '../FotoOutfit';
import { MunecoSelfie, ArregloPersonal, InglesTienda, MejoresOutfits } from '../Mas144';
import { CualMePongo, ManchaFoto, CalidadPrenda, Rebajas, PrepEvento, ViajeAvion } from '../Mas145';
import { Perezoso, MenuConBuscador, TuDia } from '../Mas146';
import { tomar, escuchar } from '../BuscadorGlobal';
import { Catalogo, FotoEstudio } from '../Catalogo';
import { QueAbrigo } from '../Capa';
import { coloresDeFoto, FotoGotero } from '../ColorReal';
import { DondeComprar, BuscarRopa } from '../Comprar';
import { RevisarColores } from '../RevisarColores';
import { PlanCompras } from '../PlanCompras';
import { OutfitsParaComprar } from '../OutfitsComprar';
import { Recibos, CompraRecibo } from '../Recibos';
import { exportarTodo, importarTodo, ultimaCopia } from '../respaldo';
import Progreso from '../Progreso';
import Evento from '../Evento';
import { progresoReto, marcarRetoCumplido } from '../retos';
import { capsula, buscarPrendas, comodines } from '../cuidado';
import { ropaDeIds } from '../retos';
import { setLatitud, NOMBRE_ESTACION, estacionDelAno, OCASIONES_MAS, GRUPOS_OCASION, nombreOcasion } from '../armario';
import { LoCompro, Deseos, ArmarMano, CompartirOutfit, AvisosArmario, LUGARES, evitarPorLugar, PlanearDia, PlanDeHoy, HaceUnAno, RopaLimpia, RuedaColores, Recrear, Sorpresa, useSacudir, evitarReservadas, unirEvitar, K_PLANES, CambioTemporada, Estrellas, CalendarioMes, PerfumeHoy, CuidadoPersonalAviso, PerfumesCuidado, ropaDeEjemplo, AvisoEjemplo } from '../Nuevas';
import { hsl as hslC, esNeutro as esNeutroC, luz as luzC } from '../estiloReglas';
import Combinados from '../Combinados';
import { Album, ProbarColor, BuenosDias, EtiquetaPrenda } from '../Mas';
import { listaPerfiles } from '../perfiles';
import { eventos, ocasionDe as ocasionEv, hora as horaEv } from '../agenda';
import { queMeFalta, olvidadas, estadoLavado, leerLavado, marcarLavado, cuidadoDe, GUIA } from '../cuidado';
import { C, T, card } from '../theme';
import { FadeIn, Press, Chip, Button, ColorBar, Prenda, Muneco, Text, Reglas, MediasLinea, NotaAnimada, Barra } from '../ui';
import { CATS, WARDROBE_COLORS } from '../data';
import { SelectorColor, NombreColor } from '../SelectorColor';
import { TENIS } from '../tenis';
import { verImagen } from '../Visor';
import Escaner from '../Escaner';
import Calendario from '../Calendario';
import { guardarParaWidget } from '../widget';
import { colorPorHex } from '../data';
import { tomarFoto, tomarFotos, guardarFoto, borrarFoto, achicar, quitarFondo, crearMini, miniDe } from '../fotos';
import { reconocerPrenda, leerClave } from '../ia';
import { leer, guardar, leerArmario, guardarArmario, KEY_TALLAS, KEY_LOOKS, KEY_DIARIO, TIPOS, tipoDe, catDe, queMePongo, OCASIONES, climaDe, climaTemp, registrarUso, estadisticas, outfitsCon, planSemana, maleta, usoDe, memoriaCombos, POR_DENTRO, nombreTipo, revisar, hoyStr, ESTADOS, votarOutfit, votoDe, setGustos, KEY_GUSTOS } from '../armario';
import { anotar } from '../logros';
import { setPantalla, ropaTxt } from '../contexto';

const W = Dimensions.get('window').width;
const CELL = (W - 40 - 20) / 3;

export function Foto({ it, w, h, r = 12, zoom = true }) {
  const png = (it.uri || '').toLowerCase().endsWith('.png');
  const img = png ? <FotoEstudio it={it} w={w} h={h} r={r} /> : it.uri ? <Image fadeDuration={150} source={{ uri: it.mini && w <= 140 ? miniDe(it.uri) : it.uri }} resizeMode={png ? 'contain' : 'cover'} style={{ width: w, height: h, borderRadius: r, backgroundColor: C.chip }} /> : (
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
const ESTAMPADOS = [['liso', 'Liso'], ['rayas', 'Rayas'], ['rayas-v', 'Rayas verticales'], ['cuadros', 'Cuadros'], ['puntos', 'Puntos'], ['flores', 'Flores'], ['camuflaje', 'Camuflaje'], ['logo', 'Con logo'], ['estampado', 'Otro estampado']];
const TELAS = [['algodon', 'Algodón'], ['mezclilla', 'Mezclilla'], ['lana', 'Lana'], ['punto', 'Punto'], ['lino', 'Lino'], ['cuero', 'Cuero'], ['gamuza', 'Gamuza'], ['satin', 'Satín / seda'], ['sintetica', 'Sintética']];
function Hoja({ visible, onClose, onSave, editar, onVarias }) {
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
  const [hojaB, setHojaB] = useState(false);
  const [sinFondo, setSinFondo] = useState(true);
  const [limpia, setLimpia] = useState(false);
  const [recortando, setRecortando] = useState(false);
  const [estam, setEstam] = useState('liso');
  const [tela, setTela] = useState(null);
  const [fit, setFit] = useState(null);
  const [largoP, setLargoP] = useState(null);
  const [esTrab, setEsTrab] = useState(false);
  // 🎯 Color medido en la foto (más confiable que lo que adivina la IA)
  const tocadoC = useRef(false);
  const medidoC = useRef(null);
  const [medido, setMedido] = useState('');
  const medir = async (u) => {
    try {
      const l = await coloresDeFoto(u);
      if (!l.length) return;
      medidoC.current = l;
      if (!tocadoC.current) { setCol({ ...l[0], other: l[0].tipo === 'evitar' }); setOtros(l.slice(1)); }
      setMedido(`Color medido en tu foto: ${l.map((x) => x.name + (l.length > 1 ? ' ' + x.pct + '%' : '')).join(', ')}. Si no es exacto, toca la tela en la foto.`);
    } catch (e) {}
  };
  useEffect(() => { leer('opc:foto', {}).then((o) => { setHojaB(!!o.hoja); setSinFondo(o.sinFondo !== false); }); }, []);
  const opc = (k, v) => { const n = { hoja: hojaB, sinFondo, [k]: v }; setHojaB(n.hoja); setSinFondo(n.sinFondo); guardar('opc:foto', n).catch(() => {}); Haptics.selectionAsync().catch(() => {}); };
  const y = useRef(new Animated.Value(700)).current;

  useEffect(() => {
    if (visible) {
      if (editar) {
        setUri(editar.uri || null); setLimpia(false); setCat(editar.cat); setTipo(tipoDe(editar)); setNombre(editar.nombre || ''); setEstam(editar.estampado || 'liso'); setTela(editar.tela || null); setFit(editar.fit || null); setLargoP(editar.largoP || null); setEsTrab(!!editar.trabajo); setIa(''); setModelo(editar.hex2 ? { id: 'x', hex: editar.hex, hex2: editar.hex2, alto: editar.alto, suela: editar.suela } : null);
        setCol(WARDROBE_COLORS.find((c) => c.hex.toLowerCase() === (editar.hex || '').toLowerCase()) || { name: editar.color, hex: editar.hex, L: editar.L, other: editar.other });
      } else { setUri(null); setCat('Arriba'); setTipo('camiseta'); setCol(null); setNombre(''); setIa(''); setModelo(null); }
      setOtros(editar?.colores ? editar.colores.slice(1) : []); setModoColor('principal'); setMedido(''); tocadoC.current = !!editar; medidoC.current = null;
      y.setValue(700);
      Animated.spring(y, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 4 }).start();
    }
  }, [visible]);

  const detectar = async (u) => {
    if (!(await leerClave())) { setIa('Conecta la IA en la pestaña ✨ IA para que reconozca la ropa sola.'); return; }
    setIa('✨ La IA está mirando la prenda…');
    try {
      const img = await achicar(u, 800, true);
      const d = await reconocerPrenda(img.base64, { hoja: hojaB });
      const c = catDe(d.tipo);
      const valido = TIPOS[c].some(([t]) => t === d.tipo);
      setCat(c); if (valido) setTipo(d.tipo);
      const cc = d.colores[0] ? { ...d.colores[0], other: d.colores[0].tipo === 'evitar' } : WARDROBE_COLORS.find((x) => x.grupo === 'Otro');
      // si ya medí el color en la foto (o lo elegiste tú), no dejo que la IA lo cambie
      if (!medidoC.current && !tocadoC.current) { setCol(cc); setOtros(d.colores.slice(1)); }
      if (d.nombre) setNombre(d.nombre);
      if (ESTAMPADOS.some(([k]) => k === d.estampado)) setEstam(d.estampado);
      if (TELAS.some(([k]) => k === d.tela)) setTela(d.tela);
      if (['ajustado', 'regular', 'oversize', 'ancho'].includes(d.fit)) setFit(d.fit);
      setIa(`${d.papel ? '📄 Corregí la luz con tu hoja blanca. ' : ''}✨ La IA dice: ${d.nombre || d.tipo}${d.estampado && d.estampado !== 'liso' ? ' (' + d.estampado + ')' : ''}.${medidoC.current || tocadoC.current ? '' : ' Colores: ' + (d.colores.map((x) => x.name + (x.pct ? ' ' + x.pct + '%' : '')).join(', ') || cc.name) + '.'} Revisa y corrige si hace falta.`);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      setIa('La IA no pudo reconocerla. Elige tú la categoría y el color.');
    }
  };

  const [cola, setCola] = useState([]);
  const [loteN, setLoteN] = useState({ i: 0, total: 0 });
  useEffect(() => { if (visible && !editar) { setCola([]); setLoteN({ i: 0, total: 0 }); } }, [visible]);
  const procesar = async (u) => {
    setCol(null); setOtros([]); setNombre(''); setModelo(null); setModoColor('principal'); setEstam('liso'); setTela(null); setFit(null); setLargoP(null); setEsTrab(false);
    setUri(u); setLimpia(false);
    tocadoC.current = false; medidoC.current = null; setMedido('');
    detectar(u); // la IA mira la foto original (con la hoja blanca si la pusiste)
    let final = u;
    if (sinFondo) {
      const l = await quitarFondo(u);
      if (l) { setUri(l); setLimpia(true); final = l; }
    }
    if (!hojaB) medir(final); // con hoja blanca, la corrección de luz de la IA es mejor
  };
  const foto = async (desde) => {
    if (editar) return;
    if (desde === 'varias') {
      const l = await tomarFotos(20);
      if (!l.length) return;
      setCola(l.slice(1)); setLoteN({ i: 1, total: l.length });
      procesar(l[0]);
      return;
    }
    const u = await tomarFoto(desde);
    if (!u) return;
    procesar(u);
  };
  const siguiente = () => {
    if (!cola.length) { onClose(); return; }
    const [n, ...r] = cola;
    setCola(r); setLoteN((x) => ({ ...x, i: x.i + 1 }));
    procesar(n);
  };
  const elegirCat = (c) => { setCat(c); setTipo(TIPOS[c][0][0]); };

  const guardarPrenda = async () => {
    if (!uri && !editar) { Alert.alert('Falta la foto', 'Toma o elige una foto de la prenda.'); return; }
    if (!col) { Alert.alert('Falta el color', 'Elige el color que más se parece.'); return; }
    setGuardando(true);
    try {
      if (editar) {
        const extraE = modelo && tipo === 'tenis' ? { hex2: modelo.hex2, alto: modelo.alto, suela: modelo.suela } : { hex2: undefined, alto: undefined, suela: undefined };
        let nuevaUri = editar.uri;
        if (limpia && uri && uri !== editar.uri) {
          nuevaUri = await guardarFoto(uri, editar.id + '-sf' + Date.now().toString(36).slice(-3), true);
          if (editar.uri) borrarFoto(editar.uri);
        }
        await onSave({ ...editar, uri: nuevaUri, mini: nuevaUri !== editar.uri ? false : editar.mini, cat, tipo, hex: col.hex, L: col.L, color: col.name, other: !!col.other, nombre: nombre.trim(), colores: [col, ...otros].map((c) => ({ name: c.name, hex: c.hex, tipo: c.tipo, pct: c.pct })), estampado: estam, tela, fit, largoP, trabajo: esTrab, ...extraE }, true);
        onClose();
        return;
      }
      const id = Date.now().toString(36);
      const saved = await guardarFoto(uri, id, limpia);
      const extra = modelo && tipo === 'tenis' ? { hex2: modelo.hex2, alto: modelo.alto, suela: modelo.suela, hex: modelo.hex } : {};
      await onSave({ id, uri: saved, mini: false, cat, tipo, hex: col.hex, L: col.L, color: col.name, other: !!col.other, nombre: nombre.trim(), colores: [col, ...otros].map((c) => ({ name: c.name, hex: c.hex, tipo: c.tipo, pct: c.pct })), estampado: estam, tela, fit, largoP, trabajo: esTrab, ...extra });
      if (cola.length) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); siguiente(); } else onClose();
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
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[T.h2, { flex: 1 }]}>{editar ? '✏️ Editar prenda' : 'Agregar prenda'}</Text>
            {editar || uri ? (
              <Button title={guardando ? 'Guardando…' : 'Guardar'} onPress={guardarPrenda} disabled={guardando} style={{ paddingVertical: 10, paddingHorizontal: 22, minWidth: 0 }} />
            ) : null}
          </View>

          {loteN.total > 1 ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, backgroundColor: C.chip, borderRadius: 12, padding: 10 }}>
              <Text style={{ flex: 1, color: C.ink, fontWeight: '700' }}>Prenda {loteN.i} de {loteN.total}</Text>
              <Press onPress={siguiente}><Text selectable={false} style={{ color: C.accent, fontWeight: '700' }}>{cola.length ? 'Saltar esta' : 'Terminar'}</Text></Press>
            </View>
          ) : null}
          {uri ? (
            <View style={{ marginTop: 14 }}>
              <FotoGotero uri={uri} contain={limpia || String(uri).toLowerCase().endsWith('.png')} onColor={(c) => { tocadoC.current = true; setCol({ ...c, other: c.tipo === 'evitar' }); setMedido(`Elegiste el color tocando la foto: ${c.name}.`); }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                <Text selectable={false} style={[T.small, { flex: 1 }]}>Toca la tela en la foto para elegir el color exacto.</Text>
                {!editar ? <Press onPress={() => foto('galeria')}><Text selectable={false} style={{ color: C.accent, fontWeight: '700', fontSize: 13 }}>Cambiar foto</Text></Press> : null}
              </View>
              {medido ? <FadeIn key={medido}><Text style={[T.small, { marginTop: 4, color: C.soft }]}>{medido}</Text></FadeIn> : null}
            </View>
          ) : (
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <Button title="📷 Cámara" onPress={() => foto('camara')} style={{ flex: 1 }} />
              <Button title="🖼️ Galería" kind="light" onPress={() => foto('galeria')} style={{ flex: 1 }} />
            </View>
          )}
          {!uri && !editar ? <Button title="Agregar varias de la galería" kind="light" onPress={() => foto('varias')} style={{ marginTop: 8 }} /> : null}
          {!uri && !editar && onVarias ? <Button title="Varias prendas en una sola foto (con IA)" kind="light" onPress={() => { onClose(); setTimeout(onVarias, 300); }} style={{ marginTop: 8 }} /> : null}
          {!editar ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
              <Chip label={sinFondo ? '✂️ Quitar fondo: Sí' : '✂️ Quitar fondo: No'} active={sinFondo} onPress={() => opc('sinFondo', !sinFondo)} />
              <Chip label={hojaB ? '📄 Hoja blanca: Sí' : '📄 Hoja blanca: No'} active={hojaB} onPress={() => opc('hoja', !hojaB)} />
            </View>
          ) : null}
          {!editar && hojaB && !uri ? <Text style={[T.small, { marginTop: 4 }]}>📄 Pon una hoja de papel blanca al lado de la prenda, con la misma luz. Así corrijo la luz y los colores salen exactos.</Text> : null}
          {editar && uri && !limpia && !String(uri).toLowerCase().endsWith('.png') ? (
            <Button title={recortando ? '✂️ Quitando el fondo…' : '✂️ Quitar el fondo de esta foto'} kind="light" disabled={recortando} style={{ marginTop: 10 }}
              onPress={async () => { setRecortando(true); const l = await quitarFondo(uri); setRecortando(false); if (l) { setUri(l); setLimpia(true); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); } else Alert.alert('No se pudo', 'No pude recortar esta foto. Prueba con una foto donde la prenda se vea completa y con fondo liso.'); }} />
          ) : null}
          {limpia && editar ? <Text style={[T.small, { marginTop: 4, color: C.good }]}>✂️ Fondo quitado. Toca Guardar para quedarte con la foto nueva.</Text> : null}
          {limpia && !editar ? <Text style={[T.small, { marginTop: 4, color: C.good }]}>✂️ Fondo quitado. Si no te gusta, apaga "Quitar fondo" y toma la foto otra vez.</Text> : null}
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
          <SelectorColor conOtro sugeridos={[col, ...otros].filter(Boolean)} valor={col?.hex} onChange={(c) => { tocadoC.current = true; return modoColor === 'otro' ? (c.hex !== col?.hex && !otros.some((o) => o.hex === c.hex) ? setOtros([...otros, c]) : null) : setCol(c); }} tam={34} />
          <Press onPress={() => setEsTrab(!esTrab)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, padding: 12, borderRadius: 14, borderWidth: 1.5, borderColor: esTrab ? C.accent : C.line, backgroundColor: esTrab ? C.chip : 'transparent' }}>
            <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: esTrab ? C.accent : C.muted, backgroundColor: esTrab ? C.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{esTrab ? <Text selectable={false} style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>✓</Text> : null}</View>
            <Text selectable={false} style={{ color: C.ink, fontWeight: '600', flex: 1 }}>Es de mi uniforme / ropa de trabajo</Text>
          </Press>
          <Text style={[T.label, { marginTop: 14 }]}>Estampado</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>{(cat === 'Accesorio' ? [] : ESTAMPADOS).map(([k, n]) => <Chip key={k} label={n} active={estam === k} onPress={() => setEstam(k)} />)}</View>
          <Text style={[T.label, { marginTop: 10 }]}>Tela</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>{TELAS.map(([k, n]) => <Chip key={k} label={n} active={tela === k} onPress={() => setTela(tela === k ? null : k)} />)}</View>
          {['Arriba', 'Abajo', 'Encima'].includes(cat) ? (
            <>
              <Text style={[T.label, { marginTop: 10 }]}>Cómo te queda</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>{(cat === 'Abajo' ? [['ajustado', 'Ajustado'], ['regular', 'Regular'], ['ancho', 'Ancho']] : [['ajustado', 'Ajustado'], ['regular', 'Regular'], ['oversize', 'Oversize']]).map(([k, n]) => <Chip key={k} label={n} active={fit === k} onPress={() => setFit(fit === k ? null : k)} />)}</View>
            </>
          ) : null}
          {cat === 'Abajo' && !/^shorts|bermuda|falda/.test(tipo) ? (
            <>
              <Text style={[T.label, { marginTop: 10 }]}>Largo del pantalón</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>{[['tobillo', 'Al tobillo'], ['normal', 'Normal'], ['apilado', 'Largo (se arruga abajo)']].map(([k, n]) => <Chip key={k} label={n} active={largoP === k} onPress={() => setLargoP(largoP === k ? null : k)} />)}</View>
            </>
          ) : null}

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
  const tr = trabajoDe(new Date(), getYo());
  const [oc, setOc] = useState(tr.ocasion || 'casual');
  const [clima, setClima] = useState(null);
  const [masOc, setMasOc] = useState(false);
  const [horas, setHoras] = useState(null);
  const [agenda, setAgenda] = useState([]);
  const [agendaOn, setAgendaOn] = useState(true);
  const [cargando, setCargando] = useState(false);
  const cargarAgenda = async () => {
    const on = await agendaActiva(); setAgendaOn(on);
    if (!on) return;
    const ev = (await eventosDelDia(new Date())).filter((e) => e.todoElDia || e.fin > new Date());
    setAgenda(ev);
    const primero = ev.map((e) => ocasionDe(e.titulo)).find(Boolean);
    if (primero && !tr.trabaja) setOc(primero.oc);
  };
  useEffect(() => { cargarAgenda(); }, []);
  const [res, setRes] = useState(null);
  const pop = useRef(new Animated.Value(0)).current;

  const verClima = async () => {
    setCargando(true);
    try {
      const p = await Location.requestForegroundPermissionsAsync();
      if (!p.granted) { setClima({ error: 'Sin permiso de ubicación: elijo para clima agradable.' }); return null; }
      const pos = await Location.getCurrentPositionAsync({ accuracy: 2 });
      const { latitude: la, longitude: lo } = pos.coords;
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(2)}&longitude=${lo.toFixed(2)}&current=temperature_2m,weather_code&daily=temperature_2m_max,snowfall_sum&forecast_days=1&timezone=auto`);
      const j = await r.json();
      const c = { temp: Math.round(j.current.temperature_2m), max: Math.round(j.daily.temperature_2m_max[0]), code: j.current.weather_code, nieve: [71, 73, 75, 77, 85, 86].includes(j.current.weather_code) || (j.daily.snowfall_sum?.[0] || 0) >= 0.5 };
      try {
        const h = await climaPorHoras(la, lo);
        setHoras(h); avisarCapas(h.capas); c.lluvia = h.lluvia; c.cambio = h.cambio; c.noche = h.partes.noche?.temp; c.sens = h.sensMin; c.cuandoMin = h.cuandoMin;
      } catch (e) {}
      if (c.sens == null) c.sens = Math.min(c.temp, c.max);
      setClima(c);
      guardar('clima:ultimo', { ...c, la, lo, fecha: Date.now() }).catch(() => {});
      setLatitud(la);
      return c;
    } catch (e) {
      setClima({ error: 'No pude ver el clima. Elijo para clima agradable.' });
      return null;
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { leer('clima:ultimo', null).then((c) => { if (c) setLatitud(c.la); if (c && Date.now() - c.fecha < 3 * 3600000) setClima(c); verClima(); }); }, []);
  const armar = async () => {
    const c = clima && !clima.error ? clima : await verClima();
    const ck = climaDe(c ? c.max : null).k;
    const hh = horas || (c && c.lluvia != null ? { lluvia: c.lluvia, cambio: c.cambio } : null);
    const planes = await leer(K_PLANES, []).catch(() => []);
    const usaTrab = items.some((x) => x.trabajo) && ['trabajo', 'oficina', 'trabajo-campo', 'primer-dia', 'reunion', 'presentacion'].includes(oc);
    const o = queMePongo(items, oc, ck, unirEvitar(evitarPorLugar(diario, oc), evitarReservadas(planes)), diario, { trabajo: usaTrab, temp: c?.sens ?? null, lluvia: !!hh?.lluvia, nieve: !!c?.nieve, capa: (hh?.cambio || 0) >= 7 || (c?.noche != null && c.noche <= 18) });
    if (!o) { Alert.alert('Faltan prendas', 'Agrega al menos algo de Arriba, algo de Abajo y unos Zapatos a tu armario.'); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setRes(o);
    guardarParaWidget(o.piezas, o.rev.nota).catch(() => {});
    setPantalla(`Armario › ¿Qué me pongo hoy? (${oc})`, `Outfit con su ropa: ${o.piezas.map((p) => p.cat + ': ' + (p.nombre || p.color)).join(', ')}. Nota ${o.rev.nota}/10. ${o.rev.reglas.filter((x) => !x.ok).map((x) => x.mal).join(' ')}`);
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 9 }).start();
  };

  return (
    <>
    <BuenosDias clima={clima} />
    <View style={[card, { padding: 16, marginTop: 14 }]}>
      <Text style={T.h3}>☀️ ¿Qué me pongo hoy?</Text>
      {clima && !clima.error ? (
        <>
        <Text style={[T.body, { marginTop: 4 }]}>{CLIMA_TXT(clima.code)} Ahora {clima.temp}°C, máxima {clima.max}°C · {(climaTemp(clima.sens) || climaDe(clima.max)).t}</Text>
        {clima.sens != null ? <Text style={{ color: clima.sens < 10 ? C.bad : clima.sens < 18 ? C.warn : C.good, fontWeight: '700', marginTop: 2 }}>🌡️ Sensación más fría hoy: {clima.sens}°{clima.cuandoMin != null ? ` (${clima.cuandoMin > 12 ? clima.cuandoMin - 12 + ' pm' : clima.cuandoMin + ' am'})` : ''} — te visto para eso</Text> : null}
        </>
      ) : clima?.error ? <Text style={[T.small, { marginTop: 4 }]}>{clima.error}</Text> : (
        <Text style={[T.small, { marginTop: 4 }]}>Elige a dónde vas. Miro el clima de tu zona y te visto con tu propia ropa.</Text>
      )}
      {horas ? (
        <FadeIn style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
          {[['🌅', 'Mañana', horas.partes.manana], ['☀️', 'Tarde', horas.partes.tarde], ['🌙', 'Noche', horas.partes.noche]].filter(([, , p]) => p).map(([i, t, p]) => (
            <View key={t} style={{ flex: 1, backgroundColor: C.chip, borderRadius: 12, padding: 8, alignItems: 'center' }}>
              <Text style={{ fontSize: 11, color: C.muted, fontWeight: '700' }}>{i} {t}</Text>
              <Text style={{ fontSize: 18, fontWeight: '800', color: C.ink }}>{p.temp}°</Text>
              {p.lluvia >= 20 ? <Text style={{ fontSize: 11, color: p.lluvia >= 40 ? C.bad : C.muted }}>💧 {p.lluvia}%</Text> : null}
            </View>
          ))}
        </FadeIn>
      ) : null}
      {horas?.consejos?.map((t) => <Text key={t} style={[T.small, { marginTop: 4, color: C.ink }]}>{t}</Text>)}
      {agenda.length ? (
        <View style={{ backgroundColor: C.chip, borderRadius: 12, padding: 10, marginTop: 8 }}>
          <Text style={{ color: C.ink, fontWeight: '700' }}>📅 Hoy en tu agenda</Text>
          {agenda.slice(0, 4).map((e, i) => {
            const o = ocasionDe(e.titulo);
            return (
              <Press key={i} onPress={() => o && setOc(o.oc)} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <Text selectable={false} style={{ flex: 1, color: C.ink, fontSize: 13 }}>{o ? o.i + ' ' : '• '}{e.todoElDia ? 'Todo el día' : hora(e.inicio)} · {e.titulo}</Text>
                {o ? <Text selectable={false} style={{ fontSize: 12, color: C.accent, fontWeight: '700' }}>{oc === o.oc ? '✓' : 'Vestirme →'}</Text> : null}
              </Press>
            );
          })}
        </View>
      ) : !agendaOn ? (
        <Press onPress={async () => { if (await conectarAgenda()) cargarAgenda(); }} style={{ marginTop: 8 }}>
          <Text selectable={false} style={{ color: C.accent, fontWeight: '700', fontSize: 13 }}>Conectar mi calendario (te visto según tus eventos)</Text>
        </Press>
      ) : null}
      {tr.trabaja ? (
        <View style={{ backgroundColor: C.chip, borderRadius: 12, padding: 10, marginTop: 8 }}>
          <Text style={{ color: C.ink, fontWeight: '700' }}>💼 Hoy trabajas{tr.entrada ? ` de ${tr.entrada}${tr.salida ? ' a ' + tr.salida : ''}` : ''}</Text>
          <Text style={{ color: C.muted, fontSize: 13, marginTop: 2 }}>{tr.uniforme ? `Usas uniforme${tr.desc ? ' (' + tr.desc + ')' : ''}: te armo algo cómodo para ir y volver.` : tr.quiere === 'No hace falta' ? 'Elige a dónde vas después.' : `Código: ${tr.codigo || 'trabajo'}. Ya elegí la ocasión por ti.`}</Text>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
        {OCASIONES.map((o) => <Chip key={o.k} label={o.t} active={oc === o.k} onPress={() => setOc(o.k)} />)}
        {!OCASIONES.some((o) => o.k === oc) ? <Chip label={nombreOcasion(oc)} active onPress={() => setMasOc(true)} /> : null}
        <Chip label={`Más ocasiones (${OCASIONES_MAS.length})`} onPress={() => setMasOc(true)} />
      </View>
      <Perezoso v={masOc}><MasOcasiones visible={masOc} actual={oc} onClose={() => setMasOc(false)} onElegir={(k) => { setOc(k); setMasOc(false); }} /></Perezoso>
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
          <NotaAnimada nota={res.rev.nota} prefijo="Nota: " style={[T.body, { marginTop: 8, color: C.ink, fontWeight: '700' }]} />
          {res.avisos && res.avisos.length ? res.avisos.map((t) => <Text key={t} style={[T.small, { marginTop: 4, color: C.warn, fontWeight: '600' }]}>{t}</Text>) : null}
          {res.nieve ? <Text style={[T.small, { marginTop: 6, color: C.warn, fontWeight: '700' }]}>Va a nevar: te puse botas y abrigo. Evita tenis blancos, gamuza y suelas lisas.</Text> : null}
          {res.capas && res.capas.length >= 2 ? <View style={{ marginTop: 6 }}><Text style={T.label}>Tus capas</Text>{res.capas.map((c, i) => <Text key={c.it.id} style={[T.small, { marginTop: 2 }]}>{i + 1}. {c.capa}: {c.it.nombre || nombreTipo(tipoDe(c.it))}</Text>)}</View> : null}
          {res.estacion && res.fueraTemporada ? <Text style={[T.small, { marginTop: 6 }]}>Estamos en {NOMBRE_ESTACION[res.estacion]} donde vives: no te sugiero shorts, sandalias ni lino{res.estacion === 'invierno' ? '' : ' hasta que haga calor de verdad'}.</Text> : null}
          {res.accesorios && res.accesorios.length ? (
            <View style={{ marginTop: 8 }}>
              <Text style={T.label}>Accesorios</Text>
              {res.accesorios.map((a) => <Text key={a.it.id} style={[T.small, { marginTop: 2 }]}><Text style={{ fontWeight: '700', color: C.ink }}>{a.it.nombre || nombreTipo(tipoDe(a.it))}</Text>: {a.por}</Text>)}
            </View>
          ) : null}
          <PerfumeHoy ocasion={oc} temp={res.temp?.sens ?? clima?.sens ?? null} />
          {res.temp ? (
            <View style={{ backgroundColor: C.chip, borderRadius: 12, padding: 10, marginTop: 8 }}>
              <Text style={{ color: res.temp.ok ? C.good : C.warn, fontWeight: '700' }}>🌡️ {res.temp.ok ? '✓' : '~'} Abrigo para {res.temp.sens}°: {res.temp.total} de {res.temp.meta[0]}–{res.temp.meta[1]}</Text>
              <View style={{ height: 8, borderRadius: 4, backgroundColor: C.bg, marginTop: 6, overflow: 'hidden' }}>
                <View style={{ position: 'absolute', left: `${(res.temp.meta[0] / 26) * 100}%`, width: `${((res.temp.meta[1] - res.temp.meta[0]) / 26) * 100}%`, top: 0, bottom: 0, backgroundColor: C.good, opacity: 0.25 }} />
                <View style={{ width: `${Math.min(100, (res.temp.total / 26) * 100)}%`, height: 8, borderRadius: 4, backgroundColor: res.temp.ok ? C.good : C.warn }} />
              </View>
              {res.temp.avisos.map((t) => <Text key={t} style={{ fontSize: 12, color: C.ink, marginTop: 4 }}>{t}</Text>)}
            </View>
          ) : null}
          <Reglas rev={res.rev} />
          <MediasLinea m={res.rev.medias} />
          <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}><Voto key={res.piezas.map((p) => p.id).join()} piezas={res.piezas} /><FavBoton key={'f' + res.piezas.map((p) => p.id).join()} piezas={res.piezas} /><CompartirOutfit piezas={res.piezas} nota={res.rev.nota} /></View>
          {(() => {
            const principales = res.piezas.filter((p) => ['Arriba', 'Abajo', 'Zapatos'].includes(p.cat)).map((p) => p.id);
            const u = usoDe(principales, diario);
            const uL = usoDe(principales, diario.filter((d) => d.lugar === oc));
            const ocT = nombreOcasion(oc);
            return (
              <>
                {uL && uL.dias <= 21 ? <Text style={[T.small, { marginTop: 8, color: C.warn, fontWeight: '700' }]}>Ya lo usaste en {ocT.toLowerCase()} hace {uL.dias} días: la misma gente ya te lo vio. Toca "Otro" para cambiarlo.</Text> : null}
                <Text style={[T.body, { marginTop: 8, fontWeight: '700', color: u ? C.warn : C.good }]}>
                  {u ? `🔁 Ya usaste este outfit ${u.veces} ${u.veces === 1 ? 'vez' : 'veces'} (la última ${u.dias === 0 ? 'hoy' : u.dias === 1 ? 'ayer' : 'hace ' + u.dias + ' días'})` : '🆕 Nunca has usado esta combinación'}
                </Text>
                <Button title="✅ Me lo pongo hoy" kind="light" style={{ marginTop: 10 }} onPress={() => {
                  if (!u) { onUso(res.piezas.map((p) => p.id), oc); return; }
                  Alert.alert('¿Repetir este outfit?', `Ya te lo pusiste ${u.veces} ${u.veces === 1 ? 'vez' : 'veces'}, la última ${u.dias === 0 ? 'hoy' : u.dias === 1 ? 'ayer' : 'hace ' + u.dias + ' días'}. ¿Quieres volver a usarlo?`, [
                    { text: '🔄 Dame otro', onPress: armar },
                    { text: '✅ Sí, me lo pongo', onPress: () => onUso(res.piezas.map((p) => p.id), oc) },
                  ]);
                }} />
              </>
            );
          })()}
        </Animated.View>
      ) : null}
    </View>
    </>
  );
}


// ---------- Mini outfit (muñeco + nota) ----------
// 👍👎 ¿Te gusta este outfit? La app aprende
function Voto({ piezas }) {
  const ids = piezas.filter((p) => ['Arriba', 'Abajo', 'Zapatos'].includes(p.cat)).map((p) => p.id);
  const tipos = piezas.filter((p) => ['Arriba', 'Abajo', 'Zapatos'].includes(p.cat)).map((p) => tipoDe(p));
  const [v, setV] = useState(votoDe(ids));
  const esc = useRef(new Animated.Value(1)).current;
  const votar = async (x) => {
    const nv = v === x ? 0 : x;
    setV(nv);
    await votarOutfit(ids, tipos, nv);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    esc.setValue(0.6); Animated.spring(esc, { toValue: 1, useNativeDriver: true, bounciness: 14 }).start();
  };
  return (
    <Animated.View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', transform: [{ scale: esc }] }}>
      <Press onPress={() => votar(1)} style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: v === 1 ? C.good : C.chip }}><Text selectable={false} style={{ fontSize: 13, fontWeight: '700', color: C.ink }}>Me gusta</Text></Press>
      <Press onPress={() => votar(-1)} style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: v === -1 ? C.bad : C.chip }}><Text selectable={false} style={{ fontSize: 13, fontWeight: '700', color: C.ink }}>No me gusta</Text></Press>
      {v ? <Text style={{ fontSize: 12, color: C.muted }}>{v > 0 ? '¡Anotado! Te daré más así' : 'Ok, te daré menos así'}</Text> : <Text style={{ fontSize: 12, color: C.muted }}>¿Te gusta?</Text>}
    </Animated.View>
  );
}

// 📅 Elegir entre todas las ocasiones, por grupos
function MasOcasiones({ visible, actual, onClose, onElegir }) {
  const [q, setQ] = useState('');
  const buscar = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const lista = OCASIONES_MAS.filter((o) => !q || buscar(o.t).includes(buscar(q)));
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>¿A dónde vas?</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Elige la ocasión y te visto para eso, con el clima de hoy.</Text>
        <TextInput value={q} onChangeText={setQ} placeholder="Buscar (ej. boda, gym, avión)" placeholderTextColor={C.muted} style={{ backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 12, color: C.ink, marginTop: 12 }} />
        {GRUPOS_OCASION.map((g, gi) => {
          const l = lista.filter((o) => o.g === gi);
          if (!l.length) return null;
          return (
            <FadeIn key={g} delay={gi * 50} style={{ marginTop: 16 }}>
              <Text style={T.label}>{g}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>{l.map((o) => <Chip key={o.k} label={o.t} active={actual === o.k} onPress={() => { Haptics.selectionAsync().catch(() => {}); onElegir(o.k); }} />)}</View>
            </FadeIn>
          );
        })}
      </ScrollView>
    </Modal>
  );
}

// 🗂️ Menú del armario en 4 secciones con íconos
function MenuArmario({ secciones }) {
  const [sec, setSec] = useState(0);
  const anim = useRef(new Animated.Value(1)).current;
  useEffect(() => { leer('menu:seccion', 0).then((v) => { if (v < secciones.length) setSec(v); }); }, []);
  const elegir = (i) => {
    if (i === sec) return;
    Haptics.selectionAsync().catch(() => {});
    Animated.timing(anim, { toValue: 0, duration: 110, useNativeDriver: true }).start(() => { setSec(i); guardar('menu:seccion', i).catch(() => {}); Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 6 }).start(); });
  };
  const S = secciones[sec] || secciones[0];
  const ancho = Math.floor((W - 40 - 24 - 20) / 3);
  return (
    <FadeIn delay={100} style={[card, { padding: 12, marginTop: 14 }]}>
      <View style={{ flexDirection: 'row', backgroundColor: C.chip, borderRadius: 14, padding: 3 }}>
        {secciones.map((x, i) => (
          <Press key={x.k} onPress={() => elegir(i)} style={{ flex: 1, paddingVertical: 8, borderRadius: 11, alignItems: 'center', backgroundColor: i === sec ? C.ink : 'transparent' }}>
            <Text selectable={false} style={{ fontSize: 13, fontWeight: '700', color: i === sec ? C.bg : C.ink }}>{x.t}</Text>
          </Press>
        ))}
      </View>
      <Animated.View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12, opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
        {S.l.map(([ic, t, fn]) => (
          <Press key={t} onPress={fn} style={{ width: ancho, paddingVertical: 12, borderRadius: 14, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, alignItems: 'center', gap: 6 }}>
            {/^[a-z]/.test(ic) ? <Icono nombre={ic} color={C.ink} size={24} /> : <RNText style={{ fontSize: 21 }}>{ic}</RNText>}
            <Text selectable={false} style={{ fontSize: 12, color: C.ink, textAlign: 'center', fontWeight: '600' }} numberOfLines={2}>{t}</Text>
          </Press>
        ))}
      </Animated.View>
    </FadeIn>
  );
}

// ⭐ Outfits favoritos en colecciones
const K_FAV = 'favoritos:lista';
function FavBoton({ piezas }) {
  const [abierto, setAbierto] = useState(false);
  const [cols, setCols] = useState([]);
  const [nueva, setNueva] = useState('');
  const [guardado, setGuardado] = useState(false);
  const ids = piezas.map((p) => p.id);
  const abrir = async () => { const l = await leer(K_FAV, []); setCols([...new Set(['Favoritos', ...l.map((x) => x.coleccion)])]); setAbierto(true); };
  const guardarEn = async (c) => {
    const nombre = (c || '').trim() || 'Favoritos';
    const l = await leer(K_FAV, []);
    const clave = [...ids].sort().join('|');
    await guardar(K_FAV, [{ id: Date.now().toString(36), coleccion: nombre, ids, clave, fecha: Date.now() }, ...l.filter((x) => !(x.clave === clave && x.coleccion === nombre))]);
    setAbierto(false); setNueva(''); setGuardado(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <>
      <Press onPress={abrir} style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: guardado ? C.accent : C.chip }}><Text selectable={false} style={{ fontSize: 13, fontWeight: '700', color: guardado ? C.white : C.ink }}>{guardado ? 'Guardado' : 'Guardar'}</Text></Press>
      <Modal visible={abierto} transparent animationType="fade" onRequestClose={() => setAbierto(false)}>
        <Pressable onPress={() => setAbierto(false)} style={{ flex: 1, backgroundColor: 'rgba(20,14,10,0.5)', justifyContent: 'center', padding: 24 }}>
          <Pressable style={[card, { padding: 18 }]}>
            <Text style={T.h3}>Guardar en una colección</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>{cols.map((c) => <Chip key={c} label={c} onPress={() => guardarEn(c)} />)}</View>
            <TextInput value={nueva} onChangeText={setNueva} placeholder="Nueva colección (ej. Citas, Oficina)" placeholderTextColor={C.muted} style={{ backgroundColor: C.bg, borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 10, color: C.ink, marginTop: 8 }} />
            <Button title="Crear y guardar" onPress={() => guardarEn(nueva)} disabled={!nueva.trim()} style={{ marginTop: 8 }} />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
function Favoritos({ visible, onClose, items, diario, onUso }) {
  const [l, setL] = useState([]);
  const [col, setCol] = useState('Todas');
  useEffect(() => { if (visible) leer(K_FAV, []).then(setL); }, [visible]);
  const byId = Object.fromEntries(items.map((x) => [x.id, x]));
  const cols = ['Todas', ...new Set(l.map((x) => x.coleccion))];
  const vis = l.filter((x) => col === 'Todas' || x.coleccion === col);
  const quitar = async (f) => { const n = l.filter((x) => x.id !== f.id); setL(n); await guardar(K_FAV, n); };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>Mis favoritos</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Tus outfits guardados. Toca "Guardar" en cualquier outfit para agregarlo aquí.</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>{cols.map((c) => <Chip key={c} label={c} active={col === c} onPress={() => setCol(c)} />)}</ScrollView>
        {!vis.length ? <Text style={[T.body, { marginTop: 20 }]}>Todavía no tienes outfits guardados aquí.</Text> : vis.map((f, i) => {
          const o = ropaDeIds(f.ids, byId);
          if (!o) return null;
          const rev = revisar(o.r); o.r.medias = rev.medias;
          return (
            <FadeIn key={f.id} delay={i * 50}>
              <Text style={[T.label, { marginTop: 12 }]}>{f.coleccion}</Text>
              <MiniOutfit o={{ piezas: f.ids.map((id) => byId[id]).filter(Boolean), ropa: o.r, rev }} diario={diario} onUso={onUso} />
              <Press onPress={() => quitar(f)} style={{ alignSelf: 'flex-end', marginTop: -4 }}><Text selectable={false} style={{ color: C.muted, fontSize: 12 }}>Quitar de favoritos</Text></Press>
            </FadeIn>
          );
        })}
      </ScrollView>
    </Modal>
  );
}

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
          <NotaAnimada nota={nota} prefijo="Nota " style={{ fontWeight: '700', marginTop: 6, color: nota >= 8.5 ? C.good : nota >= 7 ? C.warn : C.bad }} />
          <Reglas rev={o.rev} max={abierto ? 99 : 2} soloMal={!abierto} />
          {!abierto && o.rev.reglas.every((r) => r.ok) ? <Text style={{ fontSize: 12, color: C.good }}>✓ {o.rev.reglas.find((r) => r.t.includes('zapatos') || r.t.includes('protagonista'))?.t || 'Todo combina'}</Text> : null}
          <Press onPress={() => setAbierto(!abierto)}><Text selectable={false} style={{ fontSize: 12, color: C.accent, fontWeight: '700', marginTop: 4 }}>{abierto ? 'Ver menos ▲' : 'Ver revisión completa ▼'}</Text></Press>
        </View>
      </View>
      <MediasLinea m={o.rev.medias} corto={!abierto} />
      <View style={{ marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}><Voto piezas={o.piezas} /><FavBoton piezas={o.piezas} /><CompartirOutfit piezas={o.piezas} nota={o.rev?.nota} /></View>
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
        <Text selectable={false} style={T.label}>Mis combinaciones ({memo.length})</Text>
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
        const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(2)}&longitude=${lo.toFixed(2)}&daily=temperature_2m_max,weather_code,apparent_temperature_min,apparent_temperature_max,precipitation_probability_max&forecast_days=7&timezone=auto`);
        const j = await r.json();
        maxs = j.daily.temperature_2m_max.map((t, i) => { const mn = j.daily.apparent_temperature_min[i], mx = j.daily.apparent_temperature_max[i]; return { max: Math.round(t), code: j.daily.weather_code[i], fecha: j.daily.time[i], sens: Math.round(mn + (mx - mn) * 0.2), lluvia: (j.daily.precipitation_probability_max?.[i] ?? 0) >= 50 }; });
      }
    } catch (e) {}
    const hoy = new Date();
    const dias = [...Array(7)].map((_, i) => {
      const d = new Date(hoy); d.setDate(hoy.getDate() + i);
      return { dow: d.getDay(), max: maxs ? maxs[i].max : null, code: maxs ? maxs[i].code : null, sens: maxs ? maxs[i].sens : null, lluvia: maxs ? maxs[i].lluvia : false };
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
            <Text style={[T.label, { marginBottom: 4 }]}>{i === 0 ? 'Hoy' : DIAS[d.dow]}{d.max != null ? ` · ${CLIMA_TXT(d.code)} ${d.max}°C${d.sens != null ? ` (se siente ${d.sens}°)` : ''}` : ''}</Text>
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
  const [destino, setDestino] = useState('');
  const [salida, setSalida] = useState(1);
  const [pron, setPron] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [check, setCheck] = useState({});
  useEffect(() => { if (visible) leer('maleta:check', {}).then(setCheck); }, [visible]);
  const marcar = (k) => { const n = { ...check, [k]: !check[k] }; setCheck(n); guardar('maleta:check', n).catch(() => {}); Haptics.selectionAsync().catch(() => {}); };
  const buscarClima = async () => {
    if (!destino.trim()) return;
    setBuscando(true); setPron(null);
    try {
      const g = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destino.trim())}&count=1&language=es`)).json();
      const lug = g.results?.[0];
      if (!lug) { Alert.alert('No encontré esa ciudad', 'Revisa cómo se escribe (ej. Madrid, Nueva York, Punta Cana).'); return; }
      const ini = new Date(); ini.setDate(ini.getDate() + salida);
      const fin = new Date(ini); fin.setDate(fin.getDate() + dias - 1);
      const lim = new Date(); lim.setDate(lim.getDate() + 15);
      const f2 = fin > lim ? lim : fin;
      const iso = (d) => d.toISOString().slice(0, 10);
      const est = estacionDelAno(ini, lug.latitude);
      if (ini > lim) {
        // El pronóstico no llega tan lejos: uso la estación del año allá (norte o sur)
        const k = est === 'invierno' ? 'frio' : est === 'verano' || est == null ? 'calor' : 'templado';
        setPron({ lugar: `${lug.name}${lug.country ? ', ' + lug.country : ''}`, soloEstacion: true, estacion: est });
        setClima(k);
        return;
      }
      const j = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lug.latitude}&longitude=${lug.longitude}&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_min,precipitation_probability_max&start_date=${iso(ini)}&end_date=${iso(f2)}&timezone=auto`)).json();
      const d = j.daily;
      const p = { lugar: `${lug.name}${lug.country ? ', ' + lug.country : ''}`, min: Math.round(Math.min(...d.temperature_2m_min)), max: Math.round(Math.max(...d.temperature_2m_max)), sens: Math.round(Math.min(...d.apparent_temperature_min.map((x, i) => x + (d.temperature_2m_max[i] - x) * 0.2))), lluvia: d.precipitation_probability_max.filter((x) => x >= 50).length, estacion: est };
      setPron(p);
      const tc = climaTemp(p.sens);
      setClima(tc.k === 'calor' ? 'calor' : tc.k === 'templado' ? 'templado' : 'frio');
    } catch (e) { Alert.alert('Ups', 'No pude ver el clima de allá. Revisa tu internet.'); } finally { setBuscando(false); }
  };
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
        <Text style={[T.label, { marginTop: 6, marginBottom: 6 }]}>¿A dónde vas?</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput value={destino} onChangeText={setDestino} placeholder="Ciudad (ej. Madrid)" placeholderTextColor="#A8998A" style={{ flex: 1, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 10, color: C.ink }} />
          <Button title={buscando ? '…' : '🌦️ Ver clima'} kind="light" onPress={buscarClima} disabled={buscando} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>{[[0, 'Sales hoy'], [1, 'Mañana'], [3, 'En 3 días'], [7, 'En 1 semana'], [14, 'En 2 semanas']].map(([k, t]) => <Chip key={k} label={t} active={salida === k} onPress={() => setSalida(k)} />)}</ScrollView>
        {pron && pron.soloEstacion ? <FadeIn style={{ backgroundColor: C.chip, borderRadius: 12, padding: 10, marginTop: 6 }}><Text style={{ color: C.ink, fontWeight: '700' }}>{pron.lugar}</Text><Text style={{ color: C.ink, fontSize: 13 }}>{pron.estacion ? `Allá será ${NOMBRE_ESTACION[pron.estacion]} en esas fechas.` : 'Allá hace calor casi todo el año.'} El pronóstico todavía no llega tan lejos, así que elegí el clima según la estación de allá.</Text></FadeIn> : null}
        {pron && !pron.soloEstacion ? <FadeIn style={{ backgroundColor: C.chip, borderRadius: 12, padding: 10, marginTop: 6 }}><Text style={{ color: C.ink, fontWeight: '700' }}>📍 {pron.lugar}: {pron.min}°–{pron.max}°{pron.estacion ? ` · ${NOMBRE_ESTACION[pron.estacion]} allá` : ''}</Text><Text style={{ color: C.ink, fontSize: 13 }}>🌡️ Se siente hasta {pron.sens}°{pron.lluvia ? ` · ☔ lluvia ${pron.lluvia} ${pron.lluvia === 1 ? 'día' : 'días'}: lleva paraguas o chaqueta con capucha` : ''}. Ya elegí el clima por ti.</Text></FadeIn> : null}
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
                  {l.map((p) => (
                    <Press key={p.id} onPress={() => marcar(p.id)} style={{ width: 64 }}>
                      <View style={{ opacity: check[p.id] ? 0.45 : 1 }}><Foto it={p} w={64} h={74} r={8} zoom={false} /></View>
                      {check[p.id] ? <View style={{ position: 'absolute', top: 22, left: 18, width: 28, height: 28, borderRadius: 14, backgroundColor: C.good, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#FFF', fontWeight: '800' }}>✓</Text></View> : null}
                      <Text numberOfLines={1} style={{ fontSize: 10, color: C.muted }}>{p.nombre || p.color}</Text>
                    </Press>
                  ))}
                </View>
              </View>
            ))}
            <Text style={[T.small, { marginTop: 10 }]}>Toca cada prenda cuando la guardes en la maleta ✓</Text>
            <Text style={[T.label, { marginTop: 14 }]}>🧳 No olvides</Text>
            {[`🩲 Ropa interior (${dias + 1})`, `🧦 Medias (${dias + 1} pares)`, '😴 Pijama', '🪥 Cepillo, pasta y desodorante', '🧴 Perfume y crema', '🔌 Cargador del teléfono', '🕶️ Gafas de sol', ...(clima === 'frio' ? ['🧣 Bufanda y gorro', '🧤 Guantes'] : []), ...(pron?.lluvia ? ['☂️ Paraguas'] : []), ...(clima === 'calor' ? ['🩳 Traje de baño', '🧴 Protector solar'] : []), '🛂 Documentos y cartera'].map((t) => (
              <Press key={t} onPress={() => marcar(t)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
                <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: check[t] ? C.good : C.line, backgroundColor: check[t] ? C.good : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{check[t] ? <Text style={{ color: '#FFF', fontSize: 13, fontWeight: '800' }}>✓</Text> : null}</View>
                <Text selectable={false} style={{ color: C.ink, textDecorationLine: check[t] ? 'line-through' : 'none' }}>{t}</Text>
              </Press>
            ))}
            <Press onPress={() => { setCheck({}); guardar('maleta:check', {}); }} style={{ marginTop: 10 }}><Text selectable={false} style={{ color: C.muted, fontSize: 12 }}>↺ Desmarcar todo (para otro viaje)</Text></Press>
            <Text style={[T.small, { marginTop: 12 }]}>💡 Lleva puestos los zapatos más pesados y el pantalón más grueso en el viaje: ahorras espacio.</Text>
          </FadeIn>
        ) : null}
      </ScrollView>
    </Modal>
  );
}

// ---------- 📏 Tallas por marca ----------
export const KEY_MARCAS = 'tallas:marcas';
const QUE = ['Camisa / top', 'Pantalón', 'Zapatos', 'Chaqueta', 'Otro'];
export function tallaPara(marcas, marca, que) {
  const m = (marca || '').trim().toLowerCase();
  if (!m) return null;
  const l = marcas.filter((x) => x.marca.toLowerCase().includes(m) || m.includes(x.marca.toLowerCase()));
  return l.find((x) => x.que === que) || l[0] || null;
}
function TallasMarca() {
  const [l, setL] = useState([]);
  const [marca, setMarca] = useState('');
  const [que, setQue] = useState(QUE[0]);
  const [talla, setTalla] = useState('');
  useEffect(() => { leer(KEY_MARCAS, []).then(setL); }, []);
  const guardarL = (n) => { setL(n); guardar(KEY_MARCAS, n).catch(() => {}); };
  return (
    <View style={{ marginTop: 16 }}>
      <Text style={T.h3}>🏷️ Tu talla en cada marca</Text>
      <Text style={T.small}>Cada marca talla diferente. Cuando escanees algo de esa marca, te digo qué talla pedir.</Text>
      {l.map((x, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
          <Text style={{ flex: 1, color: C.ink }}><Text style={{ fontWeight: '700' }}>{x.marca}</Text> · {x.que}: <Text style={{ fontWeight: '700' }}>{x.talla}</Text></Text>
          <Press onPress={() => guardarL(l.filter((_, k) => k !== i))}><Text selectable={false} style={{ color: C.muted }}>×</Text></Press>
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        <TextInput value={marca} onChangeText={setMarca} placeholder="Marca (ej. Nike)" placeholderTextColor="#A8998A" style={{ flex: 1.4, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 9, color: C.ink }} />
        <TextInput value={talla} onChangeText={setTalla} placeholder="Talla" placeholderTextColor="#A8998A" style={{ flex: 1, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 9, color: C.ink }} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>{QUE.map((q) => <Chip key={q} label={q} active={que === q} onPress={() => setQue(q)} />)}</ScrollView>
      <Button title="➕ Agregar" kind="light" disabled={!marca.trim() || !talla.trim()} onPress={() => { guardarL([...l, { marca: marca.trim(), que, talla: talla.trim() }]); setMarca(''); setTalla(''); }} style={{ marginTop: 6 }} />
    </View>
  );
}

// ---------- 🧺 Contador de usos antes de lavar ----------
function ContadorLavado({ it, diario, lavado, onLavada }) {
  const e = estadoLavado([it], diario, lavado)[0];
  const a = useRef(new Animated.Value(0)).current;
  const p = e ? Math.min(1, e.usos / e.lim) : 0;
  useEffect(() => { a.setValue(0); Animated.timing(a, { toValue: p, duration: 700, useNativeDriver: false }).start(); }, [it && it.id, p]);
  if (!e) return null;
  const quedan = e.lim - e.usos;
  const col = e.toca ? C.bad : quedan <= 1 ? C.accent : C.good;
  return (
    <View style={{ alignSelf: 'stretch', marginTop: 12, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.card }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: C.ink, fontWeight: '700' }}>{e.zapato ? 'Limpieza' : 'Lavado'}</Text>
        <Text style={T.small}>{e.usos} de {e.lim} usos</Text>
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: C.chip, marginTop: 6, overflow: 'hidden' }}>
        <Animated.View style={{ height: 8, borderRadius: 4, backgroundColor: col, width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
      </View>
      <Text style={[T.small, { marginTop: 6, color: e.toca ? C.bad : C.ink }]}>{e.toca ? (e.zapato ? 'Ya toca limpiarlos.' : 'Ya toca lavarla.') : quedan === 1 ? 'La puedes usar 1 vez más sin lavarla.' : `La puedes usar ${quedan} veces más sin lavarla. Lavarla menos la hace durar más.`}</Text>
      {e.usos > 0 ? <Button title={e.zapato ? 'Ya los limpié' : 'Ya la lavé'} kind="light" onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); onLavada(); }} style={{ marginTop: 8 }} /> : null}
    </View>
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
        <Text selectable={false} style={T.h3}>Mis tallas</Text>
        <Text selectable={false} style={{ fontSize: 18, color: C.muted }}>{abierto ? '▲' : '▼'}</Text>
      </Press>
      {!abierto ? (
        <Text style={[T.small, { marginTop: 4 }]}>{Object.values(t).filter(Boolean).length ? CAMPOS.filter(([k]) => t[k]).map(([k, n]) => `${n.split(' (')[0]}: ${t[k]}`).join(' · ') : 'Guarda tus tallas para tenerlas a mano en la tienda.'}</Text>
      ) : (
        <>
          {CAMPOS.map(([k, n, ph]) => (
            <View key={k} style={{ marginTop: 10 }}>
              <Text style={T.label}>{n}</Text>
              <TextInput value={t[k] || ''} onChangeText={(v) => cambiar(k, v)} placeholder={ph} placeholderTextColor="#A8998A"
                style={{ backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, fontSize: 15, color: C.ink, marginTop: 4 }} />
            </View>
          ))}
          <TallasMarca />
        </>
      )}
    </View>
  );
}



// ---------- ⏰ Próximos eventos: el outfit listo con tiempo ----------
const PLANCHAR = ['oxford', 'vestir', 'lino', 'guayabera', 'cubana', 'blusa', 'vestir-pantalon', 'plisado', 'lino-pantalon', 'blazer', 'vestido-midi', 'vestido-largo'];
function ProximosEventos({ items, diario }) {
  const [l, setL] = useState([]);
  const [semilla, setSemilla] = useState(0);
  useEffect(() => {
    (async () => {
      const a = new Date(); a.setDate(a.getDate() + 1); a.setHours(0, 0, 0, 0);
      const b = new Date(a); b.setDate(b.getDate() + 3);
      const ev = (await eventos(a, b)).filter((e) => ocasionEv(e.titulo)).slice(0, 3);
      const lav = await leerLavado();
      const sucias = new Set(estadoLavado(items, diario, lav).filter((x) => x.toca).map((x) => x.it.id));
      const evitar = {};
      setL(ev.map((e) => {
        const oc = ocasionEv(e.titulo);
        const o = queMePongo(items, oc.oc, null, evitar, diario);
        if (o) o.piezas.forEach((p) => { evitar[p.id] = 1; });
        return { e, oc, o, lavar: o ? o.piezas.filter((p) => sucias.has(p.id)) : [], planchar: o ? o.piezas.filter((p) => PLANCHAR.includes(tipoDe(p))) : [] };
      }));
    })().catch(() => {});
  }, [items.length, diario.length, semilla]);
  if (!l.length) return null;
  const dia = (d) => { const x = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000); return x === 1 ? 'Mañana' : x === 2 ? 'Pasado mañana' : d.toLocaleDateString([], { weekday: 'long' }); };
  return (
    <View style={[card, { padding: 14, marginTop: 14 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={[T.h3, { flex: 1 }]}>⏰ Tus próximos eventos</Text>
        <Press onPress={() => setSemilla((x) => x + 1)}><Text selectable={false} style={{ color: C.accent, fontWeight: '700' }}>Otros</Text></Press>
      </View>
      {l.map(({ e, oc, o, lavar, planchar }, i) => (
        <FadeIn key={i} delay={i * 80} style={{ marginTop: 10, paddingTop: 10, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
          <Text style={{ color: C.ink, fontWeight: '700' }}>{oc.i} {e.titulo}</Text>
          <Text style={T.small}>{dia(e.inicio)}{e.todoElDia ? '' : ' · ' + horaEv(e.inicio)}{e.lugar ? ' · ' + e.lugar : ''}</Text>
          {o ? (
            <>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 6, alignItems: 'center' }}>
                {o.piezas.map((p) => <Foto key={p.id} it={p} w={44} h={50} r={8} />)}
                <Text style={{ marginLeft: 6, fontWeight: '700', color: C.good }}>{o.rev.nota}/10</Text>
              </View>
              {lavar.length ? <Text style={{ color: C.bad, fontSize: 13, marginTop: 4 }}>🧺 Lava antes: {lavar.map((p) => p.nombre || p.color).join(', ')}</Text> : null}
              {planchar.length ? <Text style={{ color: C.warn, fontSize: 13, marginTop: 2 }}>👔 Plancha antes: {planchar.map((p) => p.nombre || p.color).join(', ')}</Text> : null}
              <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>🧦 {o.rev.medias?.titulo}</Text>
            </>
          ) : <Text style={T.small}>Agrega más ropa para armarte este outfit.</Text>}
        </FadeIn>
      ))}
    </View>
  );
}

// ---------- 🗑️ Papelera ----------
function Papelera({ visible, onClose, onRestaurar }) {
  const [l, setL] = useState([]);
  useEffect(() => {
    if (!visible) return;
    leer('armario:papelera', []).then(async (p) => {
      const viejos = p.filter((x) => Date.now() - x.borrado > 30 * 86400000);
      viejos.forEach((x) => x.uri && borrarFoto(x.uri));
      const n = p.filter((x) => Date.now() - x.borrado <= 30 * 86400000);
      if (viejos.length) await guardar('armario:papelera', n);
      setL(n);
    });
  }, [visible]);
  const quitar = async (it, restaurar) => {
    const n = l.filter((x) => x.id !== it.id);
    setL(n); await guardar('armario:papelera', n);
    if (restaurar) { const { borrado, ...r } = it; onRestaurar(r); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }
    else if (it.uri) borrarFoto(it.uri);
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>Papelera</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Las prendas que borras se guardan aquí 30 días. Después se borran solas.</Text>
        {!l.length ? <Text style={[T.body, { marginTop: 20 }]}>La papelera está vacía.</Text> : l.map((it, i) => (
          <FadeIn key={it.id} delay={i * 40} style={[card, { padding: 10, marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
            <Foto it={it} w={56} h={64} r={8} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.ink, fontWeight: '600' }} numberOfLines={1}>{it.nombre || it.color || it.cat}</Text>
              <Text style={T.small}>Se borra en {Math.max(0, 30 - Math.floor((Date.now() - it.borrado) / 86400000))} días</Text>
            </View>
            <Button title="Recuperar" kind="light" onPress={() => quitar(it, true)} style={{ paddingVertical: 8, paddingHorizontal: 12 }} />
            <Press onPress={() => Alert.alert('Borrar para siempre', '¿Seguro? Ya no se podrá recuperar.', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Borrar', style: 'destructive', onPress: () => quitar(it, false) }])}><Text selectable={false} style={{ color: C.bad, fontWeight: '700', paddingHorizontal: 4 }}>×</Text></Press>
          </FadeIn>
        ))}
      </ScrollView>
    </Modal>
  );
}

// ---------- 📦 Armario cápsula ----------
function CapsulaModal({ visible, onClose, items }) {
  const [c, setC] = useState(null);
  useEffect(() => { if (!visible) return; setC(null); const t = setTimeout(() => setC(capsula(items) || 'no'), 80); return () => clearTimeout(t); }, [visible]);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>📦 Tu armario cápsula</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Las pocas prendas de tu armario que juntas te dan MÁS outfits. Perfecto para viajar o para no pensar por las mañanas.</Text>
        {!c ? <Text style={[T.body, { marginTop: 20 }]}>Probando miles de combinaciones… ⏳</Text> : c === 'no' ? <Text style={[T.body, { marginTop: 20 }]}>Necesitas más ropa en el armario (arriba, abajo y zapatos) para armar tu cápsula.</Text> : (
          <>
            <View style={[card, { padding: 16, marginTop: 14, backgroundColor: C.panel, borderColor: C.panel }]}>
              <Text style={{ color: C.panelMuted, fontSize: 12, fontWeight: '700' }}>CON SOLO {c.prendas.length} PRENDAS</Text>
              <NotaAnimada nota={c.conCapas} sufijo=" outfits" style={{ color: C.panelText, fontSize: 34, fontWeight: '800' }} />
              <Text style={{ color: C.panelMuted, fontSize: 13 }}>{c.outfits.length} combinaciones con nota de 8.5 o más{c.conCapas > c.outfits.length ? ', y más todavía con las chaquetas' : ''}.</Text>
            </View>
            {['Arriba', 'Encima', 'Abajo', 'Zapatos'].map((cat) => {
              const l = c.prendas.filter((x) => x.cat === cat);
              if (!l.length) return null;
              return (
                <View key={cat} style={{ marginTop: 14 }}>
                  <Text style={T.label}>{cat} ({l.length})</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
                    {l.map((x, i) => <FadeIn key={x.id} delay={i * 60} style={{ marginRight: 8 }}><Foto it={x} w={80} h={92} /></FadeIn>)}
                  </ScrollView>
                </View>
              );
            })}
            <Text style={[T.h3, { marginTop: 18 }]}>✨ Algunos outfits de tu cápsula</Text>
            {c.outfits.slice(0, 6).map((o, i) => <FadeIn key={i} delay={i * 70}><MiniOutfit o={{ piezas: o.piezas, ropa: o.ropa, rev: revisar(o.ropa) }} /></FadeIn>)}
          </>
        )}
      </ScrollView>
    </Modal>
  );
}

// ---------- 🏆 Reto de la semana ----------
function RetoSemana({ items, diario }) {
  const p = React.useMemo(() => progresoReto(items, diario), [items, diario]);
  const brillo = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!p.listo) return;
    marcarRetoCumplido(p.semana).then((nuevo) => { if (nuevo) { anotar({ retos: 1 }); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); } });
    Animated.loop(Animated.sequence([Animated.timing(brillo, { toValue: 1, duration: 900, useNativeDriver: true }), Animated.timing(brillo, { toValue: 0, duration: 900, useNativeDriver: true })])).start();
  }, [p.listo]);
  const hoy = new Date();
  const quedan = 7 - ((hoy.getDay() + 6) % 7) - 1;
  return (
    <View style={[card, { padding: 14, marginTop: 14, borderColor: p.listo ? C.good : C.line, borderWidth: p.listo ? 2 : 1 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Animated.View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: p.listo ? C.good : C.chip, alignItems: 'center', justifyContent: 'center', transform: [{ scale: brillo.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }] }}>
          <Text style={{ fontSize: 26 }}>{p.listo ? '🏆' : p.reto.i}</Text>
        </Animated.View>
        <View style={{ flex: 1 }}>
          <Text style={T.label}>Reto de la semana{p.listo ? ' · ¡CUMPLIDO!' : quedan > 0 ? ` · quedan ${quedan} días` : ' · último día'}</Text>
          <Text style={T.h3}>{p.reto.t}</Text>
        </View>
      </View>
      <Text style={[T.small, { marginTop: 8 }]}>{p.reto.d}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
        <View style={{ flex: 1 }}><Barra valor={p.valor / p.reto.meta} color={p.listo ? C.good : C.accent} alto={12} /></View>
        <Text style={{ fontWeight: '700', color: p.listo ? C.good : C.ink }}>{p.valor}/{p.reto.meta}</Text>
      </View>
      {p.listo ? <Text style={{ color: C.good, fontWeight: '600', marginTop: 8 }}>🎉 ¡Lo lograste! El lunes te espera un reto nuevo.</Text> : null}
    </View>
  );
}

// ---------- 🛍️ ¿Qué me falta comprar? ----------
const PRIO = { alta: ['🔴 Alta', '#C62828'], media: ['🟡 Media', '#B8860B'], baja: ['🟢 Baja', '#2E7D32'] };
function QueMeFalta({ visible, onClose, items }) {
  const [comprarP, setComprarP] = useState(null);
  const [l, setL] = useState(null);
  const [tab, setTab] = useState('sug');
  const [lista, setLista] = useState([]);
  const [deseos, setDeseos] = useState([]);
  const [yo, setYoP] = useState({});
  useEffect(() => {
    if (!visible) return;
    setL(null);
    leer('compras:lista', []).then(setLista); leer('escaner:deseos', []).then(setDeseos); leerYo().then(setYoP);
    const t = setTimeout(() => setL(queMeFalta(items)), 80);
    return () => clearTimeout(t);
  }, [visible]);
  const guardarL = (n) => { setLista(n); guardar('compras:lista', n); };
  const agregarL = (x, i) => {
    if (lista.some((y) => y.nombre === x.nombre)) return;
    guardarL([...lista, { id: String(Date.now()), nombre: x.nombre, tipo: x.tipo, hex: x.hex, prioridad: i < 2 ? 'alta' : i < 5 ? 'media' : 'baja', nuevos: x.nuevos, precio: '' }]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  const todos = [
    ...lista.map((x) => ({ ...x, fuente: 'lista' })),
    ...deseos.map((d) => ({ id: 'd' + d.id, nombre: d.nombre, uri: d.uri, hex: d.colores?.[0]?.hex, prioridad: /S[IÍ]/i.test(d.veredicto || '') ? 'media' : 'baja', precio: d.precio || '', fuente: 'deseo', veredicto: d.veredicto, did: d.id })),
  ].sort((a, b) => ['alta', 'media', 'baja'].indexOf(a.prioridad) - ['alta', 'media', 'baja'].indexOf(b.prioridad));
  const total = todos.reduce((s2, x) => s2 + (parseFloat(String(x.precio).replace(/[^0-9.]/g, '')) || 0), 0);
  const cambiarPrio = (x) => { if (x.fuente !== 'lista') return; const sig = { alta: 'media', media: 'baja', baja: 'alta' }[x.prioridad]; guardarL(lista.map((y) => (y.id === x.id ? { ...y, prioridad: sig } : y))); Haptics.selectionAsync().catch(() => {}); };
  const comprado = (x) => Alert.alert('🛍️ ¿Lo compraste?', `Quito "${x.nombre}" de la lista. Luego agrégalo a tu armario con el botón + para combinarlo.`, [
    { text: 'Cancelar', style: 'cancel' },
    { text: '✅ Sí, lo compré', onPress: async () => {
      if (x.fuente === 'lista') guardarL(lista.filter((y) => y.id !== x.id));
      else { const n = deseos.filter((d) => d.id !== x.did); setDeseos(n); guardar('escaner:deseos', n); }
      anotar({ compras: 1 });
    } },
  ]);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>🛍️ Compras</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
          <Chip label="¿Qué me falta?" active={tab === 'sug'} onPress={() => setTab('sug')} />
          <Chip label="Outfits completos" active={tab === 'outfits'} onPress={() => setTab('outfits')} />
          <Chip label={`Mi lista (${todos.length})`} active={tab === 'lista'} onPress={() => setTab('lista')} />
        </View>
        {tab === 'outfits' ? <OutfitsParaComprar items={items} onComprar={setComprarP} onAgregar={(l) => {
          const n = l.filter((x) => !lista.some((y) => y.nombre === x.nombre)).map((x, k) => ({ id: String(Date.now() + k), nombre: x.nombre, tipo: x.tipo, hex: x.hex, prioridad: 'media', nuevos: 0, precio: '' }));
          if (n.length) guardarL([...lista, ...n]);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          setTab('lista');
        }} /> : null}
        {tab === 'lista' ? (
          <View>
            <View style={[card, { padding: 14, marginTop: 8, backgroundColor: C.panel, borderColor: C.panel }]}>
              <Text style={{ color: C.panelMuted, fontSize: 12, fontWeight: '700' }}>TOTAL ESTIMADO</Text>
              <Text style={{ color: C.panelText, fontSize: 28, fontWeight: '800' }}>${total.toFixed(0)}</Text>
              <Text style={{ color: C.panelMuted, fontSize: 13 }}>{yo.presupuesto ? `Tu presupuesto: ${yo.presupuesto}. ` : ''}Compra primero lo 🔴 Alta: es lo que más outfits te da.</Text>
            </View>
            {!todos.length ? <Text style={[T.body, { marginTop: 14 }]}>Tu lista está vacía. Agrega prendas desde "¿Qué me falta?" o guarda deseos con el Escáner de tienda ⭐.</Text> : todos.map((x, i) => (
              <FadeIn key={x.id} delay={i * 40} style={[card, { padding: 12, marginTop: 10 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  {x.uri ? <Image source={{ uri: x.uri }} style={{ width: 52, height: 58, borderRadius: 8 }} /> : <View style={{ backgroundColor: C.bg, borderRadius: 8, padding: 2 }}><Prenda tipo={x.tipo || 'camiseta'} hex={x.hex || '#999999'} size={52} /></View>}
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: C.ink, fontWeight: '700' }} numberOfLines={2}>{x.nombre}</Text>
                    <Text style={T.small}>{x.fuente === 'deseo' ? '⭐ De tu escáner · ' + (x.veredicto || '') : `+${x.nuevos || 0} outfits nuevos`}</Text>
                    <Press onPress={() => cambiarPrio(x)} style={{ alignSelf: 'flex-start', marginTop: 4 }}><Text selectable={false} style={{ fontSize: 12, fontWeight: '700', color: PRIO[x.prioridad][1] }}>{PRIO[x.prioridad][0]}{x.fuente === 'lista' ? ' ↻' : ''}</Text></Press>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 6 }}>
                    {x.fuente === 'lista' ? (
                      <TextInput value={String(x.precio || '')} onChangeText={(v) => guardarL(lista.map((y) => (y.id === x.id ? { ...y, precio: v.replace(/[^0-9.]/g, '') } : y)))} placeholder="$ precio" keyboardType="numeric" placeholderTextColor={C.muted}
                        style={{ width: 80, backgroundColor: C.bg, borderRadius: 10, borderWidth: 1, borderColor: C.line, paddingVertical: 4, paddingHorizontal: 8, color: C.ink, textAlign: 'right' }} />
                    ) : x.precio ? <Text style={{ color: C.ink, fontWeight: '700' }}>${x.precio}</Text> : null}
                    <Press onPress={() => setComprarP({ nombre: x.nombre, tipo: x.tipo, hex: x.hex })} style={{ backgroundColor: C.accent, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 10, marginBottom: 6 }}><Text selectable={false} style={{ fontSize: 12, fontWeight: '700', color: '#FFFFFF' }}>Dónde comprar</Text></Press>
                    <Press onPress={() => comprado(x)} style={{ backgroundColor: C.chip, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 10 }}><Text selectable={false} style={{ fontSize: 12, fontWeight: '700', color: C.ink }}>Comprado</Text></Press>
                  </View>
                </View>
              </FadeIn>
            ))}
          </View>
        ) : tab === 'outfits' ? null : (
          <View>
        <Text style={[T.body, { marginTop: 6 }]}>Revisé tu armario y estas son las prendas que más outfits nuevos te darían. La primera es la mejor compra.</Text>
        {!l ? <Text style={[T.body, { marginTop: 20 }]}>Calculando combinaciones… ⏳</Text> : !l.length ? <Text style={[T.body, { marginTop: 20 }]}>¡Tu armario ya está muy completo! 🎉</Text> : l.map((x, i) => (
          <FadeIn key={x.tipo + x.hex} delay={i * 60} style={[card, { padding: 14, marginTop: 12 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ backgroundColor: C.bg, borderRadius: 12, padding: 4 }}><Prenda tipo={x.tipo} hex={x.hex} size={64} /></View>
              <View style={{ flex: 1 }}>
                <Text style={T.label}>{i === 0 ? '⭐ La mejor compra' : `#${i + 1}`} · {x.cat}</Text>
                <Text style={T.h3}>{x.nombre}</Text>
                <Text style={{ color: C.good, fontWeight: '700', marginTop: 2 }}>+{x.nuevos} outfit{x.nuevos === 1 ? '' : 's'} nuevo{x.nuevos === 1 ? '' : 's'}</Text>
                {x.faltaCat ? <Text style={[T.small, { color: C.warn }]}>No tienes {x.cat === 'Zapatos' ? 'zapatos' : 'ropa de ' + x.cat.toLowerCase()} en tu armario.</Text> : null}
              </View>
            </View>
            {x.mejor ? (
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, alignItems: 'center' }}>
                <Muneco ropa={{ ...x.mejor.ropa, dentro: POR_DENTRO.includes(x.mejor.ropa.arriba.tipo) }} height={120} />
                <View style={{ flex: 1 }}>
                  <Text style={T.small}>Ejemplo con lo que ya tienes:</Text>
                  {x.mejor.piezas.filter((p) => !p.virtual || p.id === 'nuevo').map((p, k) => <Text key={k} style={{ fontSize: 13, color: C.ink }}>• {p.id === 'nuevo' ? '🆕 ' + x.nombre : p.nombre || p.color || nombreTipo(p.tipo)}</Text>)}
                  <Text style={{ fontSize: 13, fontWeight: '700', color: C.good, marginTop: 4 }}>Nota {x.mejor.rev.nota}/10</Text>
                </View>
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <Button title={lista.some((y) => y.nombre === x.nombre) ? '✓ En tu lista' : 'Agregar a mi lista'} kind="light" onPress={() => agregarL(x, i)} style={{ flex: 1, paddingHorizontal: 10 }} />
              <Button title="Dónde comprarlo" onPress={() => setComprarP({ nombre: x.nombre, tipo: x.tipo, hex: x.hex })} style={{ flex: 1, paddingHorizontal: 10 }} />
            </View>
          </FadeIn>
        ))}
        <Text style={[T.small, { marginTop: 16 }]}>💡 Cuando lo compres, agrégalo con el botón + y la app lo combina con todo.</Text>
          </View>
        )}
      </ScrollView>
      <DondeComprar visible={!!comprarP} prenda={comprarP} onClose={() => setComprarP(null)} />
    </Modal>
  );
}

// ---------- 😴 Prendas olvidadas ----------
function Olvidadas({ items, diario, onVerOutfit }) {
  const l = React.useMemo(() => (items.length >= 3 ? olvidadas(items, diario) : []), [items, diario]);
  if (!l.length) return null;
  return (
    <View style={[card, { padding: 14, marginTop: 14 }]}>
      <Text style={T.h3}>😴 Ropa olvidada</Text>
      <Text style={T.small}>Hace rato que no usas esto. Toca una y te armo un outfit con ella.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
        {l.map((x) => (
          <Press key={x.it.id} onPress={() => onVerOutfit(x)} style={{ width: 92, marginRight: 10 }}>
            <Foto it={x.it} w={92} h={100} zoom={false} />
            <Text numberOfLines={1} style={{ fontSize: 12, color: C.ink, marginTop: 3 }}>{x.it.nombre || x.it.cat}</Text>
            <Text style={{ fontSize: 11, color: x.nunca ? C.bad : C.warn, fontWeight: '600' }}>{x.nunca ? 'Nunca usada' : `Hace ${x.dias} días`}</Text>
          </Press>
        ))}
      </ScrollView>
    </View>
  );
}

// ---------- 🧺 Cuidado y lavado ----------
function Cuidado({ visible, onClose, items, diario }) {
  const [lav, setLav] = useState({});
  const [abierta, setAbierta] = useState(-1);
  useEffect(() => { if (visible) leerLavado().then(setLav); }, [visible]);
  const est = estadoLavado(items, diario, lav);
  const toca = est.filter((x) => x.toca && !x.zapato), limpiar = est.filter((x) => x.toca && x.zapato);
  const lavar = async (ids) => { setLav(await marcarLavado(ids)); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };
  const Fila = ({ x }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
      <Foto it={x.it} w={50} h={56} r={8} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: C.ink, fontWeight: '600' }} numberOfLines={1}>{x.it.nombre || x.it.cat}</Text>
        <Text style={T.small}>Usada {x.usos} {x.usos === 1 ? 'vez' : 'veces'} desde la última {x.zapato ? 'limpieza' : 'lavada'}</Text>
      </View>
      <Button title={x.zapato ? '✨ Limpio' : '🫧 Lavada'} kind="light" onPress={() => lavar([x.it.id])} />
    </View>
  );
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>🧺 Cuidado de tu ropa</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Cada vez que tocas "Me lo pongo hoy", cuento los usos. Cuando una prenda necesita lavarse, aparece aquí.</Text>
        <View style={[card, { padding: 14, marginTop: 14 }]}>
          <Text style={T.h3}>🫧 Para lavar ({toca.length})</Text>
          {toca.length ? toca.map((x) => <Fila key={x.it.id} x={x} />) : <Text style={[T.small, { marginTop: 6 }]}>Nada pendiente. ¡Todo limpio! ✨</Text>}
          {toca.length > 1 ? <Button title="🫧 Lavé todo" onPress={() => lavar(toca.map((x) => x.it.id))} style={{ marginTop: 12 }} /> : null}
        </View>
        {limpiar.length ? (
          <View style={[card, { padding: 14, marginTop: 12 }]}>
            <Text style={T.h3}>👟 Zapatos para limpiar ({limpiar.length})</Text>
            {limpiar.map((x) => <Fila key={x.it.id} x={x} />)}
          </View>
        ) : null}
        <Text style={[T.h2, { marginTop: 20 }]}>Cómo cuidar tu ropa</Text>
        {[...new Set(items.map((x) => cuidadoDe(x)).filter(Boolean))].map((t) => (
          <View key={t} style={[card, { padding: 12, marginTop: 8 }]}><Text style={{ color: C.ink, fontSize: 14, lineHeight: 20 }}>{t}</Text></View>
        ))}
        <Text style={[T.h2, { marginTop: 20 }]}>Trucos de limpieza</Text>
        {GUIA.map(([t, d], i) => (
          <Press key={t} onPress={() => setAbierta(abierta === i ? -1 : i)} style={[card, { padding: 12, marginTop: 8 }]}>
            <Text selectable={false} style={{ color: C.ink, fontWeight: '700', fontSize: 15 }}>{t} {abierta === i ? '▲' : '▼'}</Text>
            {abierta === i ? <FadeIn><Text style={{ color: C.ink, fontSize: 14, lineHeight: 21, marginTop: 6 }}>{d}</Text></FadeIn> : null}
          </Press>
        ))}
      </ScrollView>
    </Modal>
  );
}

// ---------- Pantalla ----------
export default function Armario() {
  const [items, setItems] = useState([]);
  const [filtro, setFiltro] = useState('Todo');
  const [orden, setOrden] = useState('recientes');
  const [hoja, setHoja] = useState(false);
  const [ver, setVer] = useState(null);
  const [combos, setCombos] = useState(null);
  const [diario, setDiario] = useState([]);
  const [semana, setSemana] = useState(false);
  const [maletaV, setMaletaV] = useState(false);
  const [catV, setCatV] = useState(false);
  const [abrigoV, setAbrigoV] = useState(false);
  const [buscarRV, setBuscarRV] = useState(false);
  const [revColV, setRevColV] = useState(false);
  const [planCV, setPlanCV] = useState(false);
  const [comprarG, setComprarG] = useState(null);
  const [abrigoIni, setAbrigoIni] = useState(null);
  const [editando, setEditando] = useState(null);
  const [escaner, setEscaner] = useState(false);
  const [calendario, setCalendario] = useState(false);
  const [diasCopia, setDiasCopia] = useState(0);
  const [falta, setFalta] = useState(false);
  const [progresoV, setProgresoV] = useState(false);
  const [evento, setEvento] = useState(false);
  const [cuidado, setCuidado] = useState(false);
  const [lavadoMap, setLavadoMap] = useState({});
  useEffect(() => { leerLavado().then(setLavadoMap); }, [cuidado]);
  const porLavar = estadoLavado(items, diario, lavadoMap).filter((x) => x.toca).length;
  useEffect(() => { ultimaCopia().then((d) => setDiasCopia(d === null ? 999 : d)); }, []);

  useEffect(() => { leer(KEY_GUSTOS, []).then(setGustos); leerArmario().then((l) => { setItems(l); anotar({ prendas: { set: l.length } }); }); leer(KEY_DIARIO, []).then(setDiario); listaPerfiles().then((p) => setVariosPerfiles(p.length > 1)); }, []);
  const [capsulaV, setCapsulaV] = useState(false);
  const [probar, setProbar] = useState(null);
  const [albumV, setAlbumV] = useState(false);
  const [busca, setBusca] = useState('');
  // ⚡ crea miniaturas de las fotos que no tienen (en segundo plano)
  const haciendoMinis = useRef(false);
  useEffect(() => {
    const faltan = items.filter((x) => x.uri && !x.mini);
    if (!faltan.length || haciendoMinis.current) return;
    haciendoMinis.current = true;
    (async () => {
      const hechas = new Set();
      for (const it of faltan.slice(0, 40)) { if (await crearMini(it.uri)) hechas.add(it.id); }
      if (hechas.size) {
        const l = (await leerArmario()).map((x) => (hechas.has(x.id) ? { ...x, mini: true } : x));
        await guardarArmario(l); setItems(l);
      }
      haciendoMinis.current = false;
    })().catch(() => { haciendoMinis.current = false; });
  }, [items]);
  const [lote, setLote] = useState(null); // { hechas, total, ok }
  const [sinLote, setSinLote] = useState(false);
  useEffect(() => { leer('fondo:oculto', false).then(setSinLote); }, []);
  const viejas = items.filter((x) => x.uri && !String(x.uri).toLowerCase().endsWith('.png') && x.cat !== 'Accesorio');
  const recortarTodas = async () => {
    let l = [...items]; let ok = 0;
    setLote({ hechas: 0, total: viejas.length, ok: 0 });
    for (let i = 0; i < viejas.length; i++) {
      const it = viejas[i];
      try {
        const r = await quitarFondo(it.uri);
        if (r) {
          const nueva = await guardarFoto(r, it.id + '-sf' + Date.now().toString(36).slice(-3), true);
          borrarFoto(it.uri);
          l = l.map((x) => (x.id === it.id ? { ...x, uri: nueva, mini: false } : x));
          ok += 1;
          setItems(l); await guardarArmario(l);
        }
      } catch (e) {}
      setLote({ hechas: i + 1, total: viejas.length, ok });
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    Alert.alert('✂️ Listo', `Le quité el fondo a ${ok} de ${viejas.length} fotos.${ok < viejas.length ? ' Las demás no se pudieron: puedes intentarlo una por una al editar la prenda.' : ''}`);
    setLote(null);
  };
  const [combinarV, setCombinarV] = useState(false);
  const [variosPerfiles, setVariosPerfiles] = useState(false);

  const guardarLista = async (lista) => { setItems(lista); await guardarArmario(lista); anotar({ prendas: { set: lista.length } }); };
  const usar = async (ids, lugar, conFoto) => {
    const r = await registrarUso(ids, lugar);
    guardarParaWidget(ids.map((id) => items.find((x) => x.id === id)).filter(Boolean), null).catch(() => {});
    setDiario(r.lista);
    anotar({ usos: 1, racha: { max: r.racha } });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const lav = await leerLavado();
    const sucias = estadoLavado(items.filter((x) => ids.includes(x.id)), r.lista, lav).filter((x) => x.toca);
    setLavadoMap(lav);
    try { const c = await leer('clima:ultimo', null); if (c && Date.now() - c.fecha < 12 * 3600000) { const m = await leer('clima:dias', {}); m[hoyStr()] = c.sens ?? c.temp; await guardar('clima:dias', m); } } catch (e) {}
    if (conFoto) return;
    Alert.alert('✅ Anotado', (r.racha > 1 ? `¡Llevas ${r.racha} días seguidos! 🔥` : 'Anoté tu outfit de hoy en el diario.') + (sucias.length ? `\n\n🧺 Después de hoy toca ${sucias.some((x) => x.zapato) && sucias.length === 1 ? 'limpiar' : 'lavar'}: ${sucias.map((x) => x.it.nombre || x.it.cat).join(', ')}.` : '') + '\n\n📸 ¿Te tomas una foto para tu álbum?', [
      { text: 'Ahora no', style: 'cancel' },
      { text: '📸 Foto', onPress: async () => { const u = await tomarFoto('camara'); if (!u) return; const f = hoyStr(); const uri = await guardarFoto(u, 'dia-' + f + '-' + Date.now().toString(36).slice(-3)); const m = await leer('diario:fotos', {}); m[f] = uri; await guardar('diario:fotos', m); Alert.alert('📸 Guardada', 'Ya está en tu álbum (Armario → 📸 Álbum).'); } },
    ]);
  };
  const agregar = (it, esEdicion) => {
    if (esEdicion) { const viejo = items.find((x) => x.id === it.id); const n = items.map((x) => (x.id === it.id ? it : x)); guardarLista(n); if (viejo && viejo.precio !== it.precio) avisarPresupuesto(n, it); return; }
    const n = [it, ...items]; guardarLista(n); avisarPresupuesto(n, it);
  };
  // 🗑️ Papelera: lo borrado se guarda 30 días
  const borrar = (it) => Alert.alert('Borrar prenda', 'Se va a la papelera. La puedes recuperar durante 30 días.', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Borrar', style: 'destructive', onPress: async () => { const p = await leer('armario:papelera', []); await guardar('armario:papelera', [{ ...it, borrado: Date.now() }, ...p]); guardarLista(items.filter((x) => x.id !== it.id)); setVer(null); } },
  ]);
  // 📦 Sacar varias prendas a la papelera (donadas o vendidas)
  const sacarDelArmario = async (l) => { const p = await leer('armario:papelera', []); const ids = new Set(l.map((x) => x.id)); await guardar('armario:papelera', [...l.map((x) => ({ ...x, borrado: Date.now() })), ...p]); guardarLista(items.filter((x) => !ids.has(x.id))); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };
  // 📋 Duplicar: misma prenda en otro color
  const duplicar = async (it) => {
    const id = Date.now().toString(36);
    let uri = it.uri;
    try { if (it.uri) uri = await guardarFoto(it.uri, id, String(it.uri).toLowerCase().endsWith('.png')); } catch (e) {}
    const copia = { ...it, id, uri, mini: false, nombre: it.nombre ? it.nombre + ' (copia)' : '', etiqueta: it.etiqueta, estado: 'disponible' };
    await guardarLista([copia, ...items]);
    setVer(null);
    setTimeout(() => { setEditando(copia); setHoja(true); }, 250);
    Alert.alert('Prenda duplicada', 'Ahora cámbiale el color (y la foto si quieres) y toca Guardar.');
  };
  const [papeleraV, setPapeleraV] = useState(false);
  const [favV, setFavV] = useState(false);
  // ⚡ Velocidad: la lista carga de 36 en 36 mientras bajas
  const [limite, setLimite] = useState(36);
  const alBajar = (e) => { const { layoutMeasurement: l, contentOffset: o, contentSize: c } = e.nativeEvent; if (l.height + o.y >= c.height - 900) setLimite((n) => (n < lista.length ? n + 36 : n)); };
  const [comproV, setComproV] = useState(false);
  const [deseosV, setDeseosV] = useState(false);
  const [manoV, setManoV] = useState(false);
  const [planV, setPlanV] = useState(false);
  const [ruedaV, setRuedaV] = useState(false);
  const [recrearV, setRecrearV] = useState(false);
  const [sorpresaV, setSorpresaV] = useState(false);
  const [calV, setCalV] = useState(false);
  const [perfV, setPerfV] = useState(false);
  const [trabV, setTrabV] = useState(false);
  const [variasV, setVariasV] = useState(false);
  const [lavarV, setLavarV] = useState(false);
  const [bolsoV, setBolsoV] = useState(false);
  const [espejoV, setEspejoV] = useState(false);
  const [viejaV, setViejaV] = useState(false);
  const [fotoCV, setFotoCV] = useState(false);
  const [tallasV, setTallasV] = useState(false);
  const [tallasTab, setTallasTab] = useState('mias');
  const [lectorV, setLectorV] = useState(false);
  const [recibosV, setRecibosV] = useState(false);
  const [tiendaV, setTiendaV] = useState(false);
  const [presV, setPresV] = useState(false);
  const [probV, setProbV] = useState(false);
  const [cueroV, setCueroV] = useState(false);
  const [valorV, setValorV] = useState(false);
  const [barbaV, setBarbaV] = useState(false);
  const [gafasV, setGafasV] = useState(false);
  const [pielV, setPielV] = useState(false);
  const [barberoV, setBarberoV] = useState(false);
  const [fotoOV, setFotoOV] = useState(false);
  const [munecoV, setMunecoV] = useState(false);
  const [arregloV, setArregloV] = useState(false);
  const [inglesV, setInglesV] = useState(false);
  const [mejoresV, setMejoresV] = useState(false);
  const [mejoresTab, setMejoresTab] = useState('ranking');
  const [cualV, setCualV] = useState(false);
  const [manchaV, setManchaV] = useState(false);
  const [calidadV, setCalidadV] = useState(false);
  const [rebajasV, setRebajasV] = useState(false);
  const [prepV, setPrepV] = useState(false);
  const [avionV, setAvionV] = useState(false);
  const [diaV, setDiaV] = useState(false);
  // 🔎 Lo que pidió el buscador general (abrir una función o una prenda)
  const seccRef = useRef([]);
  const pedido = useRef(null);
  const itemsRef = useRef([]);
  const atender = () => {
    const p = pedido.current;
    if (!p) return;
    if (p.tipo === 'funcion' && seccRef.current.length) {
      const f = seccRef.current.flatMap((S) => S.l).find((x) => x[1] === p.t);
      pedido.current = null;
      if (f) setTimeout(f[2], 250);
    } else if (p.tipo === 'prenda' && itemsRef.current.length) {
      const it = itemsRef.current.find((x) => x.id === p.id);
      pedido.current = null;
      if (it) setTimeout(() => setVer(it), 250);
    }
  };
  useEffect(() => {
    pedido.current = tomar(['funcion', 'prenda']);
    setTimeout(atender, 300);
    return escuchar((p) => { if (p.tipo === 'funcion' || p.tipo === 'prenda') { pedido.current = tomar(p.tipo); atender(); } });
  }, []);
  itemsRef.current = items;
  useEffect(() => { if (pedido.current) atender(); }, [items]);
  const [, setPerfilTick] = useState(0);
  useSacudir(() => { if (items.length >= 3) setSorpresaV(true); }, !sorpresaV);
  const cambiarPrenda = (id, cambios) => setItems((l) => { const n = l.map((x) => (x.id === id ? { ...x, ...cambios } : x)); guardarArmario(n); return n; });

  const respaldo = () => Alert.alert('💾 Copia de seguridad', 'Guarda TODO en un archivo: ropa con fotos, diario, looks, tallas, recibos, fotos de tus cortes y de tu piel, rutinas, presupuesto, cumplidos y ajustes. Guárdalo en Google Drive para no perder nada si cambias de teléfono.', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Recuperar', onPress: async () => { try { const r = await importarTodo(); if (r) { const l = await leerArmario(); setItems(l); leer(KEY_DIARIO, []).then(setDiario); Alert.alert('✅ Listo', `Recuperé ${r.prendas} prendas${r.todo ? ' y todo lo demás' : ''}. Cierra y abre la app para ver todo.`); } } catch (e) { Alert.alert('Ups', e.message || 'No pude leer la copia.'); } } },
    { text: 'Guardar copia', onPress: () => exportarTodo().then(() => setDiasCopia(0)).catch(() => Alert.alert('Ups', 'No pude crear la copia.')) },
  ]);

  const lista0 = filtro === 'Todo' ? items : filtro === 'Trabajo' ? items.filter((i) => i.trabajo) : items.filter((i) => i.cat === filtro);
  const lista1 = busca.trim() ? buscarPrendas(lista0, busca) : lista0;
  const lista = React.useMemo(() => {
    if (orden === 'color') return [...lista1].sort((a, b) => { const na = esNeutroC(a.hex || '#888888'), nb = esNeutroC(b.hex || '#888888'); if (na !== nb) return na ? -1 : 1; if (na) return luzC(b.hex) - luzC(a.hex); return hslC(a.hex).h - hslC(b.hex).h; });
    if (orden === 'usadas') { const u = {}; diario.forEach((d) => d.ids.forEach((id) => { u[id] = (u[id] || 0) + 1; })); return [...lista1].sort((a, b) => (u[b.id] || 0) - (u[a.id] || 0)); }
    if (orden === 'comodin') { const c = Object.fromEntries(comodines(items).map((x) => [x.it.id, x.n])); return [...lista1].sort((a, b) => (c[b.id] || 0) - (c[a.id] || 0)); }
    return lista1;
  }, [lista1, orden, diario.length]);
  useEffect(() => {
    if (ver) setPantalla(`Armario › prenda: ${ver.nombre || ver.cat}`, `${ver.cat}, ${ver.color}${ver.other ? ', fuera de su paleta' : ', de su paleta'}`, ver.uri || null);
    else if (combos) setPantalla(`Armario › Outfits con ${combos.it.nombre || combos.it.cat}`, combos.l.map((o) => o.piezas.map((p) => p.nombre || p.color).join(' + ') + ' (nota ' + o.rev.nota + ')').join(' | '));
    else setPantalla('Armario', `${items.length} prendas. Filtro: ${filtro}.`);
  }, [ver, combos, filtro, items.length]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 110 }} onScroll={alBajar} scrollEventThrottle={250}>
        <FadeIn style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View>
            <Text style={T.label}>{items.length} prenda{items.length === 1 ? '' : 's'}</Text>
            <Text style={T.h1}>Mi armario</Text>
          </View>
          <Press onPress={respaldo} style={{ backgroundColor: C.chip, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 }}>
            <Text selectable={false} style={{ fontWeight: '700', color: C.ink }}>Copia</Text>
          </Press>
        </FadeIn>
        {viejas.length && !sinLote ? (
          <FadeIn><View style={[card, { padding: 12, marginTop: 12, flexDirection: 'row', gap: 10, alignItems: 'center' }]}>
            <Icono nombre="tijeras" color={C.ink} size={26} />
            <View style={{ flex: 1 }}>
              {lote ? (
                <>
                  <Text style={{ color: C.ink, fontSize: 13, fontWeight: '600' }}>Quitando fondos… {lote.hechas} de {lote.total}</Text>
                  <View style={{ marginTop: 6 }}><Barra valor={lote.hechas / Math.max(1, lote.total)} /></View>
                </>
              ) : (
                <>
                  <Text style={{ color: C.ink, fontSize: 13 }}>Tienes {viejas.length} fotos con fondo. ¿Las dejo como foto de tienda?</Text>
                  <View style={{ flexDirection: 'row', gap: 12, marginTop: 6 }}>
                    <Press onPress={recortarTodas}><Text selectable={false} style={{ color: C.accent, fontWeight: '700' }}>Quitar fondos</Text></Press>
                    <Press onPress={() => { setSinLote(true); guardar('fondo:oculto', true); }}><Text selectable={false} style={{ color: C.muted }}>Ahora no</Text></Press>
                  </View>
                </>
              )}
            </View>
          </View></FadeIn>
        ) : null}
        {items.length && diasCopia >= 7 ? (
          <FadeIn><Press onPress={respaldo} style={[card, { padding: 12, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine, flexDirection: 'row', gap: 10, alignItems: 'center' }]}>
            <Icono nombre="guardar" color={C.ink} size={26} />
            <Text selectable={false} style={{ flex: 1, color: C.ink, fontSize: 13 }}>{diasCopia >= 999 ? 'Todavía no has hecho una copia de tu armario.' : `Tu última copia fue hace ${diasCopia} días.`} Toca aquí para guardarla y no perder nada.</Text>
          </Press></FadeIn>
        ) : null}

        {items.length ? (
          <FadeIn delay={20}>
            <Press onPress={() => setCatV(true)} style={{ marginTop: 14, ...card, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flexDirection: 'row' }}>
                {items.filter((x) => x.cat !== 'Accesorio').slice(0, 3).map((x, k) => <View key={x.id} style={{ marginLeft: k ? -14 : 0, borderRadius: 7, borderWidth: 2, borderColor: C.card }}><FotoEstudio it={x} w={42} h={50} /></View>)}
              </View>
              <View style={{ flex: 1 }}>
                <Text selectable={false} style={{ fontFamily: T.h3.fontFamily, fontSize: 17, color: C.ink }}>Armario Inteligente</Text>
                <Text selectable={false} style={{ color: C.muted, fontSize: 12.5 }}>Tu ropa como catálogo, el outfit de hoy y combinaciones por color.</Text>
              </View>
              <Text selectable={false} style={{ color: C.muted, fontSize: 20 }}>›</Text>
            </Press>
          </FadeIn>
        ) : null}
        <FadeIn delay={40}>
          <Press onPress={() => setEscaner(true)} style={[card, { padding: 14, marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.panel, borderColor: C.panel }]}>
            <Icono nombre="compro" color={C.panelText} size={32} />
            <View style={{ flex: 1 }}>
              <Text selectable={false} style={{ color: C.panelText, fontWeight: '700', fontSize: 17 }}>Escáner de tienda</Text>
              <Text selectable={false} style={{ color: C.panelMuted, fontSize: 13 }}>Apunta a una prenda y te digo si la compras y con qué de tu ropa combina.</Text>
            </View>
            <Text selectable={false} style={{ color: C.panelText, fontSize: 22 }}>›</Text>
          </Press>
        </FadeIn>
        <AvisoEjemplo items={items} onBorrar={() => guardarLista(items.filter((x) => !x.ejemplo))} />
        {items.length ? <PlanDeHoy items={items} onUso={usar} /> : null}
        <FadeIn delay={60}><Hoy items={items} onUso={usar} diario={diario} /></FadeIn>
        {items.length ? <Estrellas items={items} diario={diario} onDiario={setDiario} /> : null}
        {items.length ? <RopaLimpia items={items} diario={diario} /> : null}
        {items.length ? <CambioTemporada items={items} onCambiar={cambiarPrenda} /> : null}
        <CuidadoPersonalAviso onAbrir={() => setPerfV(true)} />
        {items.length ? <HaceUnAno items={items} diario={diario} onUso={usar} /> : null}
        {items.length ? <FadeIn delay={80}><RetoSemana items={items} diario={diario} /></FadeIn> : null}
        <MenuConBuscador secciones={(seccRef.current = [
          { k: 'hoy', t: 'Hoy', l: [['catalogo', 'Armario Inteligente', () => setCatV(true)], ['abrigo', '¿Qué abrigo le pongo?', () => { setAbrigoIni(null); setAbrigoV(true); }], ['sol', 'Tu día', () => setDiaV(true)], ['trabajo', 'Ropa de trabajo', () => setTrabV(true)], ['cual', '¿Cuál me pongo?', () => setCualV(true)], ['camara', '¿Qué llevo puesto?', () => setFotoOV(true)], ['cumplido', 'Me hicieron un cumplido', () => { setMejoresTab('cumplidos'); setMejoresV(true); }], ['espejo', 'Espejo con IA', () => setEspejoV(true)], ['cuero', 'Cuero que combina', () => setCueroV(true)], ['bolso', 'Bolso del día', () => setBolsoV(true)], ['sorpresa', 'Outfit sorpresa', () => setSorpresaV(true)], ['mano', 'Armar a mano', () => setManoV(true)], ['recrear', 'Recrear un look', () => setRecrearV(true)], ['favoritos', 'Favoritos', () => setFavV(true)], ['perfume', 'Perfume y cuidado', () => setPerfV(true)], ...(variosPerfiles ? [['combinar', 'Combinar', () => setCombinarV(true)]] : [])] },
          { k: 'ropa', t: 'Mi ropa', l: [['paleta', 'Revisar mis colores', () => setRevColV(true)], ['varias', 'Varias con foto o video', () => setVariasV(true)], ['lavar', 'Día de lavar', () => setLavarV(true)], ['mancha', 'Quitar una mancha', () => setManchaV(true)], ['trabajo', 'Uniforme / trabajo', () => setTrabV(true)], ['cuidado', porLavar ? `Cuidado (${porLavar})` : 'Cuidado', () => setCuidado(true)], ['calendario', 'Calendario', () => setCalV(true)], ['album', 'Álbum', () => setAlbumV(true)], ['colores', 'Tus colores', () => setRuedaV(true)], ['progreso', 'Mi progreso', () => setProgresoV(true)], ['vieja', 'Ropa que no usas', () => setViejaV(true)], ['valor', 'Cuánto vale tu armario', () => setValorV(true)], ['mejores', 'Mis mejores outfits', () => { setMejoresTab('ranking'); setMejoresV(true); }], ['fotoc', 'Colores para fotos', () => setFotoCV(true)], ['capsula', 'Cápsula', () => setCapsulaV(true)]] },
          { k: 'planear', t: 'Planear', l: [['semana', 'Mi semana', () => setSemana(true)], ['planear', 'Planear un día', () => setPlanV(true)], ['evento', 'Evento', () => setEvento(true)], ['maleta', 'Maleta', () => setMaletaV(true)], ['prep', 'Preparar un evento', () => setPrepV(true)], ['avion', 'Viaje en avión', () => setAvionV(true)], ['📅', 'Mi calendario', () => setCalendario(true)]] },
          { k: 'compras', t: 'Compras', l: [['tienda', 'Comprar ropa', () => setBuscarRV(true)], ['presupuesto', 'Plan de compras', () => setPlanCV(true)], ['tienda', 'Modo tienda', () => setTiendaV(true)], ['gotero', 'Lector de color', () => setLectorV(true)], ['presupuesto', 'Presupuesto', () => setPresV(true)], ['probador', 'Revisión en el probador', () => setProbV(true)], ['compras', 'Lo que me falta', () => setFalta(true)], ['compro', '¿Lo compro?', () => setComproV(true)], ['deseos', 'Lista de deseos', () => setDeseosV(true)], ['tallas', 'Mis tallas', () => { setTallasTab('mias'); setTallasV(true); }], ['conversor', 'Convertir tallas', () => { setTallasTab('conv'); setTallasV(true); }], ['recibo', 'Recibos', () => setRecibosV(true)], ['calidad', '¿Es de buena calidad?', () => setCalidadV(true)], ['rebajas', 'Calendario de rebajas', () => setRebajasV(true)], ['ingles', 'Inglés para comprar', () => setInglesV(true)]] },
          { k: 'imagen', t: 'Imagen', l: [['barba', 'Barba y corte', () => setBarbaV(true)], ['piel', 'Piel y afeitado', () => setPielV(true)], ['barbero', 'Barbero', () => setBarberoV(true)], ['gafas2', 'Gafas y gorras', () => setGafasV(true)], ['muneco', 'Muñeco con mi cara', () => setMunecoV(true)], ['arreglo', 'Arreglo de pies a cabeza', () => setArregloV(true)]] },
        ])} />
        {items.length ? <AvisosArmario items={items} onCambiar={cambiarPrenda} /> : null}
        {items.length ? <FadeIn delay={122}><ProximosEventos items={items} diario={diario} /></FadeIn> : null}
        <FadeIn delay={125}><Olvidadas items={items} diario={diario} onVerOutfit={(x) => setCombos({ it: x.it, l: outfitsCon(x.it, items) })} /></FadeIn>
        <FadeIn delay={130}><Diario items={items} lista={diario} /></FadeIn>
        <FadeIn delay={160}><Tallas /></FadeIn>

        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12, marginTop: 18 }}>
          <Icono nombre="buscar" color={C.muted} size={18} />
          <TextInput value={busca} onChangeText={setBusca} placeholder="Buscar: algo verde, chaquetas para frío…" placeholderTextColor={C.muted}
            style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 8, color: C.ink, fontSize: 15 }} />
          {busca ? <Press onPress={() => setBusca('')}><Text selectable={false} style={{ color: C.muted, fontSize: 16 }}>×</Text></Press> : null}
        </View>
        {busca.trim() ? <Text style={[T.small, { marginTop: 4 }]}>{lista.length ? `${lista.length} prenda${lista.length === 1 ? '' : 's'} encontrada${lista.length === 1 ? '' : 's'}` : 'No encontré nada con eso. Prueba con otra palabra.'}</Text> : null}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
          <Text style={[T.label, { alignSelf: 'center', marginRight: 6 }]}>Ordenar</Text>
          {[['recientes', 'Recientes'], ['color', 'Por color'], ['usadas', 'Más usadas'], ['comodin', 'Más combinables']].map(([k, t]) => <Chip key={k} label={t} active={orden === k} onPress={() => setOrden(k)} />)}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
          {['Todo', ...CATS, ...(items.some((i) => i.trabajo) ? ['Trabajo'] : [])].map((c) => <Chip key={c} label={c === 'Trabajo' ? 'Ropa de trabajo' : c} active={filtro === c} onPress={() => setFiltro(c)} />)}
        </ScrollView>

        {lista.length === 0 ? (
          <FadeIn style={[card, { padding: 24, alignItems: 'center', marginTop: 8 }]}>
            <Text style={{ fontSize: 44 }}>🧺</Text>
            <Text style={[T.body, { textAlign: 'center', marginTop: 6 }]}>
              {items.length ? 'No tienes prendas en esta categoría.' : 'Tu armario está vacío. Toca + para agregar ropa, o marca "Ya lo tengo" en la lista de compras de la pestaña Paleta.'}
            </Text>
            {!items.length ? <Button title="Probar con ropa de ejemplo" onPress={() => { guardarLista(ropaDeEjemplo()); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }} style={{ marginTop: 14, alignSelf: 'stretch' }} /> : null}
          </FadeIn>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
            {lista.slice(0, limite).map((it, i) => (
              <FadeIn key={it.id} delay={i < 12 ? i * 40 : 0}>
                <Press onLongPress={() => borrar(it)} onPress={() => setVer(it)} style={{ width: CELL }}>
                  <View style={{ opacity: it.estado && it.estado !== 'disponible' ? 0.45 : 1 }}><Foto it={it} w={CELL} h={CELL * 1.2} zoom={false} /></View>
                  {it.estado && it.estado !== 'disponible' ? <View style={{ position: 'absolute', left: 6, top: 6, backgroundColor: C.ink, borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1 }}><Text selectable={false} style={{ fontSize: 10, color: C.bg }}>{(ESTADOS.find(([k]) => k === it.estado) || [, ''])[1].split(' ')[0]}</Text></View> : null}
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
        <Press onPress={() => setPapeleraV(true)} style={{ alignSelf: 'center', marginTop: 18, padding: 8 }}><Text selectable={false} style={{ color: C.muted, fontSize: 13 }}>Papelera (prendas borradas)</Text></Press>
      </ScrollView>

      <View style={{ position: 'absolute', right: 20, bottom: 20 }}>
        <Press onPress={() => setHoja(true)} style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', elevation: 6 }}>
          <Text selectable={false} style={{ color: C.white, fontSize: 34, lineHeight: 38 }}>+</Text>
        </Press>
      </View>

      <Modal visible={!!ver} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setVer(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(30,20,14,0.55)' }}>
          <Pressable onPress={() => setVer(null)} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingTop: 56, paddingBottom: 48 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {ver ? (
            <View style={[card, { padding: 16, alignItems: 'center' }]}>
              <Foto it={ver} w={W - 72} h={(W - 72) * 0.9} r={16} />
              <Text style={[T.h2, { marginTop: 12 }]}>{ver.nombre || ver.cat}</Text>
              <Text style={T.body}>{ver.cat} · {ver.colores && ver.colores.length > 1 ? ver.colores.map((c) => c.name + (c.pct ? ' ' + c.pct + '%' : '')).join(', ') : ver.color}</Text>
              {ver.colores && ver.colores.some((c, i) => i > 0 && c.tipo === 'evitar') ? <Text style={[T.small, { color: C.bad, textAlign: 'center' }]}>⚠️ Tiene detalles en colores que debes evitar cerca de la cara: {ver.colores.filter((c, i) => i > 0 && c.tipo === 'evitar').map((c) => c.name).join(', ')}.</Text> : null}
              <Text style={[T.body, { color: ver.other ? C.bad : C.good, fontWeight: '700', marginTop: 4 }]}>{ver.other ? 'No es de tu paleta: mejor lejos de la cara.' : '¡Es de tu paleta!'}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 10 }}>
                {ESTADOS.map(([k, t]) => <Chip key={k} label={t} active={(ver.estado || 'disponible') === k} onPress={() => { const n = { ...ver, estado: k, ...(k === 'prestada' && ver.estado !== 'prestada' ? { prestadaFecha: Date.now() } : {}) }; setVer(n); agregar(n, true); }} />)}
              </View>
              {ver.estado === 'prestada' ? (
                <TextInput value={ver.prestadaA || ''} placeholder="¿A quién se la prestaste?" placeholderTextColor={C.muted}
                  onChangeText={(v) => setVer({ ...ver, prestadaA: v })} onEndEditing={() => agregar(ver, true)}
                  style={{ alignSelf: 'stretch', backgroundColor: C.bg, borderRadius: 10, borderWidth: 1, borderColor: C.line, paddingVertical: 6, paddingHorizontal: 10, color: C.ink, marginTop: 6 }} />
              ) : null}
              <Text style={[T.label, { alignSelf: 'flex-start', marginTop: 10 }]}>Dónde la guardas</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'stretch', marginTop: 4 }}>
                {LUGARES.map((l) => <Chip key={l} label={l} active={ver.lugar === l} onPress={() => { const n = { ...ver, lugar: ver.lugar === l ? null : l }; setVer(n); agregar(n, true); }} />)}
              </View>
              <Press onPress={() => { const n = { ...ver, trabajo: !ver.trabajo }; setVer(n); agregar(n, true); Haptics.selectionAsync().catch(() => {}); }} style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, padding: 10, borderRadius: 12, borderWidth: 1.5, borderColor: ver.trabajo ? C.accent : C.line }}>
                <View style={{ width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: ver.trabajo ? C.accent : C.muted, backgroundColor: ver.trabajo ? C.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{ver.trabajo ? <Text selectable={false} style={{ color: '#fff', fontWeight: '800', fontSize: 11 }}>✓</Text> : null}</View>
                <Text selectable={false} style={{ color: C.ink, fontWeight: '600' }}>Uniforme / ropa de trabajo</Text>
              </Press>
              {ver.estado && ver.estado !== 'disponible' ? <Text style={[T.small, { textAlign: 'center' }]}>No te la voy a sugerir hasta que la pongas como "Disponible".</Text> : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, alignSelf: 'stretch' }}>
                <Text style={{ color: C.ink, fontWeight: '600' }}>💵 Precio</Text>
                <TextInput value={String(ver.precio || '')} keyboardType="numeric" placeholder="¿Cuánto costó?" placeholderTextColor={C.muted}
                  onChangeText={(v) => setVer({ ...ver, precio: v.replace(/[^0-9.]/g, '') })} onEndEditing={() => agregar(ver, true)}
                  style={{ flex: 1, backgroundColor: C.bg, borderRadius: 10, borderWidth: 1, borderColor: C.line, paddingVertical: 6, paddingHorizontal: 10, color: C.ink }} />
              </View>
              {Number(ver.precio) > 0 ? (() => { const usos = diario.filter((d) => d.ids.includes(ver.id)).length; const pu = Number(ver.precio) / Math.max(1, usos); return <Text style={[T.small, { alignSelf: 'stretch', marginTop: 6, color: pu <= 5 ? C.good : C.ink }]}>Costo por uso: ${pu.toFixed(2)} ({usos} {usos === 1 ? 'uso' : 'usos'}). {usos < 3 ? 'Úsala más para que valga la pena.' : pu <= 5 ? 'Ya valió la pena.' : 'Va bajando cada vez que la usas.'}</Text>; })() : null}
              <CompraRecibo it={ver} onGuardar={(n) => { setVer(n); agregar(n, true); }} />
              <ContadorLavado it={ver} diario={diario} lavado={lavadoMap} onLavada={() => marcarLavado([ver.id]).then(setLavadoMap)} />
              {cuidadoDe(ver) ? <Text style={[T.small, { marginTop: 10, alignSelf: 'stretch' }]}>{cuidadoDe(ver)}</Text> : null}
              <EtiquetaPrenda it={ver} onGuardar={(n) => { setVer(n); agregar(n, true); }} />
              {['Arriba', 'Abajo', 'Zapatos', 'Encima'].includes(ver.cat) ? <Button title="🎨 Pruébalo en otro color" kind="light" onPress={() => setProbar(ver)} style={{ marginTop: 8, alignSelf: 'stretch' }} /> : null}
              {['Arriba', 'Abajo', 'Zapatos', 'Encima'].includes(ver.cat) ? (
                <Button title="👔 Outfits con esta prenda" onPress={() => { setCombos({ it: ver, l: outfitsCon(ver, items) }); setVer(null); }} style={{ marginTop: 14, alignSelf: 'stretch' }} />
              ) : null}
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, alignSelf: 'stretch' }}>
                <Button title="✏️ Editar" kind="light" onPress={() => { setEditando(ver); setVer(null); setHoja(true); }} style={{ flex: 1 }} />
                <Button title="✅ La usé" kind="light" onPress={() => { usar([ver.id]); setVer(null); }} style={{ flex: 1 }} />
              </View>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, alignSelf: 'stretch' }}>
                <Button title="Duplicar" kind="light" onPress={() => duplicar(ver)} style={{ flex: 1 }} />
                <Button title="Borrar" kind="light" onPress={() => borrar(ver)} style={{ flex: 1 }} />
              </View>
              <Button title="Cerrar" onPress={() => setVer(null)} style={{ marginTop: 10, alignSelf: 'stretch' }} />
            </View>
          ) : null}
          </ScrollView>
        </View>
      </Modal>

      <Perezoso v={hoja}><Hoja visible={hoja} onClose={() => { setHoja(false); setEditando(null); }} onSave={agregar} editar={editando} onVarias={() => setVariasV(true)} /></Perezoso>
      <Perezoso v={variasV}><VariasEnFoto visible={variasV} onClose={() => setVariasV(false)} onAgregar={(l) => guardarLista([...l, ...items])} /></Perezoso>
      <Perezoso v={lavarV}><DiaDeLavar visible={lavarV} onClose={() => { setLavarV(false); leerLavado().then(setLavadoMap); }} items={items} onCambiar={cambiarPrenda} /></Perezoso>
      <Perezoso v={bolsoV}><BolsoDelDia visible={bolsoV} onClose={() => setBolsoV(false)} items={items} /></Perezoso>
      <Perezoso v={espejoV}><Espejo visible={espejoV} onClose={() => setEspejoV(false)} /></Perezoso>
      <Perezoso v={viejaV}><RopaVieja visible={viejaV} onClose={() => setViejaV(false)} items={items} onCambiar={cambiarPrenda} onSacar={sacarDelArmario} /></Perezoso>
      <Perezoso v={fotoCV}><ColoresFoto visible={fotoCV} onClose={() => setFotoCV(false)} items={items} /></Perezoso>
      <Perezoso v={tallasV}><MisTallas visible={tallasV} tab={tallasTab} onClose={() => setTallasV(false)} /></Perezoso>
      <Perezoso v={tiendaV}><ModoTienda visible={tiendaV} onClose={() => setTiendaV(false)} items={items} onAbrir={(k) => { setTiendaV(false); setTimeout(() => ({ lector: () => setLectorV(true), compro: () => setComproV(true), probador: () => setProbV(true), tallas: () => { setTallasTab('mias'); setTallasV(true); }, conversor: () => { setTallasTab('conv'); setTallasV(true); }, deseos: () => setDeseosV(true), recibos: () => setRecibosV(true), presupuesto: () => setPresV(true), ingles: () => setInglesV(true), calidad: () => setCalidadV(true), rebajas: () => setRebajasV(true) }[k] || (() => {}))(), 350); }} /></Perezoso>
      <Perezoso v={presV}><Presupuesto visible={presV} onClose={() => setPresV(false)} items={items} /></Perezoso>
      <Perezoso v={probV}><Probador visible={probV} onClose={() => setProbV(false)} /></Perezoso>
      <Perezoso v={cueroV}><CueroCombina visible={cueroV} onClose={() => setCueroV(false)} items={items} /></Perezoso>
      <Perezoso v={valorV}><ValorArmario visible={valorV} onClose={() => setValorV(false)} items={items} /></Perezoso>
      <Perezoso v={barbaV}><BarbaCorte visible={barbaV} onClose={() => setBarbaV(false)} /></Perezoso>
      <Perezoso v={gafasV}><GafasGorras visible={gafasV} onClose={() => setGafasV(false)} onAbrirBarba={() => { setGafasV(false); setTimeout(() => setBarbaV(true), 350); }} /></Perezoso>
      <Perezoso v={pielV}><RutinaPiel visible={pielV} onClose={() => setPielV(false)} /></Perezoso>
      <Perezoso v={barberoV}><Barbero visible={barberoV} onClose={() => setBarberoV(false)} /></Perezoso>
      <Perezoso v={munecoV}><MunecoSelfie visible={munecoV} onClose={() => setMunecoV(false)} onCambio={() => setPerfilTick((x) => x + 1)} /></Perezoso>
      <Perezoso v={arregloV}><ArregloPersonal visible={arregloV} onClose={() => setArregloV(false)} /></Perezoso>
      <Perezoso v={inglesV}><InglesTienda visible={inglesV} onClose={() => setInglesV(false)} /></Perezoso>
      <Perezoso v={mejoresV}><MejoresOutfits visible={mejoresV} tab={mejoresTab} onClose={() => setMejoresV(false)} items={items} onUsar={(ids) => { setMejoresV(false); setTimeout(() => usar(ids), 350); }} /></Perezoso>
      <Perezoso v={diaV}><TuDia visible={diaV} onClose={() => setDiaV(false)} items={items} onAbrir={(k) => { setDiaV(false); const m = { bolso: () => setBolsoV(true), piel: () => setPielV(true), barbero: () => setBarberoV(true), prep: () => setPrepV(true), recibos: () => setRecibosV(true), lavar: () => setLavarV(true), arreglo: () => setArregloV(true) }; if (m[k]) setTimeout(m[k], 350); }} /></Perezoso>
      <Perezoso v={cualV}><CualMePongo visible={cualV} onClose={() => setCualV(false)} items={items} onUsar={(ids) => { setCualV(false); setTimeout(() => usar(ids), 350); }} /></Perezoso>
      <Perezoso v={manchaV}><ManchaFoto visible={manchaV} onClose={() => setManchaV(false)} /></Perezoso>
      <Perezoso v={calidadV}><CalidadPrenda visible={calidadV} onClose={() => setCalidadV(false)} /></Perezoso>
      <Perezoso v={rebajasV}><Rebajas visible={rebajasV} onClose={() => setRebajasV(false)} /></Perezoso>
      <Perezoso v={prepV}><PrepEvento visible={prepV} onClose={() => setPrepV(false)} /></Perezoso>
      <Perezoso v={avionV}><ViajeAvion visible={avionV} onClose={() => setAvionV(false)} onMaleta={() => { setAvionV(false); setTimeout(() => setMaletaV(true), 350); }} /></Perezoso>
      <Perezoso v={fotoOV}><FotoOutfit visible={fotoOV} onClose={() => setFotoOV(false)} items={items} onMarcar={async (ids, uri) => { try { const f = hoyStr(); const u2 = await guardarFoto(uri, 'dia-' + f + '-' + Date.now().toString(36).slice(-3)); const m = await leer('diario:fotos', {}); m[f] = u2; await guardar('diario:fotos', m); } catch (e) {} await usar(ids, null, true); }} /></Perezoso>
      <Perezoso v={lectorV}><LectorColor visible={lectorV} onClose={() => setLectorV(false)} items={items} /></Perezoso>
      <Perezoso v={recibosV}><Recibos visible={recibosV} onClose={() => setRecibosV(false)} items={items} onAbrir={(x) => { setRecibosV(false); setTimeout(() => setVer(x), 350); }} /></Perezoso>
      <Perezoso v={comproV}><LoCompro Comprar={DondeComprar} visible={comproV} onClose={() => setComproV(false)} items={items} onAbrirDeseos={() => { setComproV(false); setDeseosV(true); }} /></Perezoso>
      <Perezoso v={deseosV}><Deseos Comprar={DondeComprar} visible={deseosV} onClose={() => setDeseosV(false)} items={items} onComprado={(it) => { const n = [{ ...it, compraFecha: Date.now() }, ...items]; guardarLista(n); Alert.alert('Listo', `Agregué "${it.nombre}" a tu armario.`); setTimeout(() => avisarPresupuesto(n, it), 600); }} /></Perezoso>
      <Perezoso v={manoV}><ArmarMano visible={manoV} onClose={() => setManoV(false)} items={items} onUso={usar} onAbrigo={(ids) => { setManoV(false); setAbrigoIni(ids); setTimeout(() => setAbrigoV(true), 350); }} extra={(piezas, rev) => <CompartirOutfit piezas={piezas} nota={rev?.nota} />} /></Perezoso>
      <Perezoso v={trabV}><RopaTrabajo visible={trabV} onClose={() => setTrabV(false)} items={items} diario={diario} onCambiar={cambiarPrenda} onUso={usar} /></Perezoso>
      <Perezoso v={calV}><CalendarioMes visible={calV} onClose={() => setCalV(false)} items={items} diario={diario} /></Perezoso>
      <Perezoso v={perfV}><PerfumesCuidado visible={perfV} onClose={() => setPerfV(false)} /></Perezoso>
      <Perezoso v={planV}><PlanearDia visible={planV} onClose={() => setPlanV(false)} items={items} diario={diario} /></Perezoso>
      <Perezoso v={ruedaV}><RuedaColores visible={ruedaV} onClose={() => setRuedaV(false)} items={items} /></Perezoso>
      <Perezoso v={recrearV}><Recrear visible={recrearV} onClose={() => setRecrearV(false)} items={items} onUso={usar} /></Perezoso>
      <Perezoso v={sorpresaV}><Sorpresa visible={sorpresaV} onClose={() => setSorpresaV(false)} items={items} diario={diario} onUso={usar} /></Perezoso>
      <Perezoso v={favV}><Favoritos visible={favV} onClose={() => setFavV(false)} items={items} diario={diario} onUso={usar} /></Perezoso>
      <Perezoso v={papeleraV}><Papelera visible={papeleraV} onClose={() => setPapeleraV(false)} onRestaurar={(it) => guardarLista([it, ...items])} /></Perezoso>
      <Perezoso v={albumV}><Album visible={albumV} onClose={() => setAlbumV(false)} items={items} /></Perezoso>
      <ProbarColor it={probar} items={items} onClose={() => setProbar(null)} />
      <Perezoso v={capsulaV}><CapsulaModal visible={capsulaV} onClose={() => setCapsulaV(false)} items={items} /></Perezoso>
      <Perezoso v={combinarV}><Combinados visible={combinarV} onClose={() => setCombinarV(false)} /></Perezoso>
      <Perezoso v={progresoV}><Progreso visible={progresoV} onClose={() => setProgresoV(false)} items={items} diario={diario} /></Perezoso>
      <Perezoso v={evento}><Evento visible={evento} onClose={() => setEvento(false)} /></Perezoso>
      <Perezoso v={falta}><QueMeFalta visible={falta} onClose={() => setFalta(false)} items={items} /></Perezoso>
      <Perezoso v={cuidado}><Cuidado visible={cuidado} onClose={() => setCuidado(false)} items={items} diario={diario} /></Perezoso>
      <Perezoso v={escaner}><Escaner visible={escaner} onClose={() => { setEscaner(false); leerArmario().then(setItems); }} /></Perezoso>
      <Perezoso v={calendario}><Calendario visible={calendario} onClose={() => setCalendario(false)} items={items} /></Perezoso>
      <Perezoso v={semana}><Semana visible={semana} onClose={() => setSemana(false)} items={items} /></Perezoso>
      <Perezoso v={planCV}><PlanCompras visible={planCV} onClose={() => setPlanCV(false)} items={items} /></Perezoso>
      <Perezoso v={revColV}><RevisarColores visible={revColV} onClose={() => setRevColV(false)} items={items} onCambiar={cambiarPrenda} /></Perezoso>
      <Perezoso v={buscarRV}><BuscarRopa items={items} visible={buscarRV} onClose={() => setBuscarRV(false)} onBuscar={(p) => { setBuscarRV(false); setTimeout(() => setComprarG(p), 350); }} /></Perezoso>
      <Perezoso v={!!comprarG}><DondeComprar visible={!!comprarG} prenda={comprarG} onClose={() => setComprarG(null)} /></Perezoso>
      <Perezoso v={abrigoV}><QueAbrigo visible={abrigoV} onClose={() => setAbrigoV(false)} items={items} inicial={abrigoIni} onUso={(ids) => usar(ids, null, true)} /></Perezoso>
      <Perezoso v={catV}><Catalogo visible={catV} onClose={() => setCatV(false)} items={items} viejas={viejas.length} lote={lote} onLimpiar={recortarTodas}
        onVer={(it) => { setCatV(false); setTimeout(() => setVer(it), 350); }}
        onMaleta={() => { setCatV(false); setTimeout(() => setMaletaV(true), 350); }}
        onUso={(ids) => usar(ids, null, true)}
        onComprar={(p) => { setCatV(false); setTimeout(() => setComprarG(p), 350); }} /></Perezoso>
      <Perezoso v={maletaV}><Maleta visible={maletaV} onClose={() => setMaletaV(false)} items={items} /></Perezoso>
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
