// 📸 Álbum · 🎨 Pruébalo en otro color · 🌅 Buenos días · 🏷️ Etiqueta de lavado
import React, { useEffect, useMemo, useState } from 'react';
import { Image, Modal, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card, serif } from './theme';
import { FadeIn, Button, Chip, Press, Muneco, Text, Reglas, NotaAnimada } from './ui';
import { leer, tipoDe, outfitsCon, POR_DENTRO, KEY_LOOKS } from './armario';
import { ropaDeIds } from './retos';
import { revisar } from './armario';
import { formalidad, nombreColor } from './estiloReglas';
import { BASE, ACCENTS, EXTRAS, COLORES } from './data';
import { verImagen } from './Visor';
import { tomarFoto, achicar } from './fotos';
import { leerEtiqueta, SIN_CLAVE } from './ia';
import { getYo, nombreEstilista, trabajoDe } from './yo';
import { getEstado } from './estado';

const fechaBonita = (f) => { const d = new Date(f + (String(f).length === 10 ? 'T12:00:00' : '')); return d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }); };
const estiloDe = (o) => { if (!o) return 'Casual'; const f = [o.a, o.b, o.z].map((p) => formalidad(tipoDe(p))); const m = f.reduce((x, y) => x + y, 0) / f.length; return m < 1.8 ? 'Sport/Street' : m < 2.9 ? 'Casual' : m < 3.9 ? 'Smart / Old Money' : 'Elegante'; };

// ---------- 📸 Mi álbum de outfits ----------
export function Album({ visible, onClose, items }) {
  const [datos, setDatos] = useState(null);
  const [filtro, setFiltro] = useState('Todo');
  useEffect(() => {
    if (!visible) return;
    (async () => {
      const fotos = await leer('diario:fotos', {});
      const diario = await leer('diario:usos', []);
      const espejo = await leer('espejo:historial', []);
      const looks = await leer(KEY_LOOKS, []);
      const climas = await leer('clima:dias', {});
      const byId = Object.fromEntries(items.map((x) => [x.id, x]));
      const l = [];
      Object.entries(fotos).forEach(([f, uri]) => {
        const e = diario.find((x) => x.fecha === f);
        const o = e ? ropaDeIds(e.ids, byId) : null;
        l.push({ id: 'd' + f, uri, fecha: f, orden: f, nota: o ? revisar(o.r).nota : null, estilo: estiloDe(o), clima: climas[f], piezas: e ? e.ids.map((id) => byId[id]).filter(Boolean) : [], fuente: '📅' });
      });
      espejo.forEach((x) => { const f = new Date(x.fecha); const k = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`; l.push({ id: x.id, uri: x.uri, fecha: k, orden: k, nota: x.nota, estilo: 'Espejo', clima: climas[k], fuente: '🪞', resumen: x.resumen }); });
      looks.forEach((x) => { if (x.uri) { const f = new Date(x.fecha || Number(String(x.id).replace(/\D/g, '').slice(0, 13)) || Date.now()); const k = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`; l.push({ id: 'l' + x.id, uri: x.uri, fecha: k, orden: k, nota: x.nota ?? null, estilo: 'Analizado', fuente: '✨' }); } });
      l.sort((a, b) => (a.orden < b.orden ? 1 : -1));
      setDatos(l);
    })().catch(() => setDatos([]));
  }, [visible]);
  const filtros = ['Todo', 'Casual', 'Smart / Old Money', 'Elegante', 'Sport/Street', 'Espejo'];
  const lista = (datos || []).filter((x) => filtro === 'Todo' || x.estilo === filtro);
  const prom = lista.filter((x) => x.nota != null);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>📸 Mi álbum</Text>
        <Text style={[T.body, { marginTop: 6 }]}>Cómo te vestiste de verdad. Después de "Me lo pongo hoy" toca "📸 Foto" para agregar la tuya; también salen tus fotos del espejo.</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
          {filtros.map((f) => <Chip key={f} label={f} active={filtro === f} onPress={() => setFiltro(f)} />)}
        </ScrollView>
        {prom.length ? <Text style={[T.small, { marginTop: 6 }]}>{lista.length} fotos · nota promedio {Math.round((prom.reduce((s, x) => s + x.nota, 0) / prom.length) * 10) / 10}/10</Text> : null}
        {!datos ? <Text style={[T.body, { marginTop: 20 }]}>Cargando… ⏳</Text> : !lista.length ? <Text style={[T.body, { marginTop: 20 }]}>Todavía no hay fotos aquí. 📸</Text> : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 10 }}>
            {lista.map((x, i) => (
              <FadeIn key={x.id} delay={Math.min(i, 10) * 50} style={{ width: '48.5%', marginBottom: 12 }}>
                <Press onPress={() => verImagen({ uri: x.uri }, `${fechaBonita(x.fecha)}${x.nota != null ? ' · ' + x.nota + '/10' : ''}`)}>
                  <Image source={{ uri: x.uri }} style={{ width: '100%', aspectRatio: 0.75, borderRadius: 14, backgroundColor: C.chip }} />
                  <View style={{ position: 'absolute', left: 6, top: 6, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 }}><Text selectable={false} style={{ color: '#FFF', fontSize: 11 }}>{x.fuente} {fechaBonita(x.fecha)}</Text></View>
                  {x.nota != null ? <View style={{ position: 'absolute', right: 6, top: 6, backgroundColor: C.good, borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 }}><Text selectable={false} style={{ color: '#FFF', fontSize: 11, fontWeight: '700' }}>{x.nota}</Text></View> : null}
                </Press>
                <Text style={{ fontSize: 12, color: C.ink, marginTop: 4, fontWeight: '600' }}>{x.estilo}{x.clima != null ? ` · 🌡️ ${x.clima}°` : ''}</Text>
                {x.piezas?.length ? <Text numberOfLines={2} style={{ fontSize: 11, color: C.muted }}>{x.piezas.map((p) => p.nombre || p.color).join(' + ')}</Text> : null}
              </FadeIn>
            ))}
          </View>
        )}
      </ScrollView>
    </Modal>
  );
}

// ---------- 🎨 Pruébalo en otro color ----------
export function ProbarColor({ it, items, onClose }) {
  const colores = useMemo(() => {
    const l = [...ACCENTS, ...EXTRAS, ...BASE, ...COLORES.filter((c) => c.tipo === 'paleta')];
    const vistos = new Set();
    return l.filter((c) => { const k = c.hex.toLowerCase(); if (vistos.has(k)) return false; vistos.add(k); return true; }).slice(0, 24);
  }, [it]);
  const [col, setCol] = useState(null);
  const [res, setRes] = useState(null);
  useEffect(() => {
    if (!it || !col) { setRes(null); return; }
    const falso = { ...it, id: it.id + '-prueba', hex: col.hex, color: col.name, colores: undefined, hex2: undefined, other: false };
    const otros = items.filter((x) => x.id !== it.id);
    const o = outfitsCon(falso, [falso, ...otros])[0] || null;
    setRes(o);
  }, [col, it]);
  if (!it) return null;
  const tipo = tipoDe(it);
  const solo = { arriba: it.cat === 'Arriba' ? { tipo, hex: col?.hex || it.hex } : { tipo: 'camiseta', hex: '#EFE6D2' }, abajo: it.cat === 'Abajo' ? { tipo, hex: col?.hex || it.hex } : { tipo: 'chino', hex: '#C8B38A' }, zapatos: it.cat === 'Zapatos' ? { tipo, hex: col?.hex || it.hex } : { tipo: 'tenis', hex: '#F4EFE6' }, ...(it.cat === 'Encima' ? { encima: { tipo, hex: col?.hex || it.hex } } : {}) };
  return (
    <Modal visible={!!it} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>🎨 Pruébalo en otro color</Text>
        <Text style={[T.body, { marginTop: 6 }]}>¿Cómo te quedaría tu {(it.nombre || tipo).toLowerCase()} en otro color de tu paleta? Toca un color.</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {colores.map((c) => (
            <Press key={c.hex} onPress={() => { setCol(c); Haptics.selectionAsync().catch(() => {}); }} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.hex, borderWidth: col?.hex === c.hex ? 3 : 1, borderColor: col?.hex === c.hex ? C.ink : 'rgba(0,0,0,0.12)' }}><View /></Press>
          ))}
        </View>
        {col ? <Text style={[T.h3, { marginTop: 10 }]}>{col.name}</Text> : null}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 10, alignItems: 'center' }}>
          <View style={[card, { padding: 8, alignItems: 'center' }]}><Muneco ropa={res ? { ...res.ropa, dentro: POR_DENTRO.includes(res.ropa.arriba.tipo) } : solo} height={230} /></View>
          <View style={{ flex: 1 }}>
            {res ? (
              <>
                <Text style={T.label}>Tu mejor outfit con ella</Text>
                {res.piezas.map((p) => <Text key={p.id} style={{ fontSize: 13, color: C.ink, marginTop: 2 }}>• {p.id.endsWith('-prueba') ? `🆕 ${p.nombre || tipo} ${col.name.toLowerCase()}` : p.nombre || p.color}</Text>)}
                <NotaAnimada nota={res.rev.nota} prefijo="Nota " style={{ fontWeight: '800', fontSize: 20, color: res.rev.nota >= 8.5 ? C.good : C.warn, marginTop: 6 }} />
              </>
            ) : <Text style={T.small}>{col ? 'Con tu ropa actual no encontré un buen outfit en este color.' : 'Elige un color arriba.'}</Text>}
          </View>
        </View>
        {res ? <Reglas rev={res.rev} /> : null}
        <Text style={[T.small, { marginTop: 12 }]}>💡 Si te gusta, búscala en ese color cuando vayas de compras (Armario → 🛍️ Compras → Mi lista).</Text>
      </ScrollView>
    </Modal>
  );
}

// ---------- 🌅 Buenos días de tu estilista ----------
const TIPS = [
  'El color que va cerca de tu cara es el que más importa: que sea de tu paleta.',
  'Cinturón y zapatos del mismo tono: es el truco más fácil para verte arreglado.',
  'Si dudas, claro arriba y oscuro abajo nunca falla.',
  'Máximo 3 colores por outfit; los neutros no cuentan.',
  'Un buen ajuste vale más que una marca cara: un sastre hace magia.',
  'Unos tenis blancos limpios suben el nivel de cualquier outfit casual.',
  'Repite un color en dos lugares (ej. tenis y gorra) y el outfit se ve pensado.',
  'Con frío, capas: algo fino abajo, algo que abrigue y una chaqueta.',
  'Plancha o vaporiza la camisa: las arrugas restan más que un color equivocado.',
  'Las telas naturales (algodón, lino, lana) se ven más caras que el poliéster.',
  'Tono sobre tono (mismo color en dos intensidades) es elegante y fácil.',
  'Combina el metal: reloj, hebilla y anillos del mismo color.',
];
export function BuenosDias({ clima, hoyRes }) {
  const y = getYo();
  const h = new Date().getHours();
  const saludo = h < 12 ? '¡Buenos días' : h < 19 ? '¡Buenas tardes' : '¡Buenas noches';
  const tip = TIPS[Math.floor(Date.now() / 86400000) % TIPS.length];
  const tr = trabajoDe(new Date(), y);
  const partes = [];
  if (clima && !clima.error) partes.push(`Hoy se siente hasta ${clima.sens ?? clima.temp}°${clima.lluvia ? ' y puede llover ☔' : ''}.`);
  if (tr.trabaja) partes.push(tr.uniforme ? 'Hoy trabajas con uniforme: te tengo algo cómodo para ir y volver.' : `Hoy trabajas${tr.entrada ? ' a las ' + tr.entrada : ''}: ya elegí la ocasión.`);
  return (
    <FadeIn style={[card, { padding: 14, marginTop: 14, flexDirection: 'row', gap: 12, borderColor: C.accent }]}>
      <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 26 }}>👩‍🎨</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '700', color: C.ink }}>{saludo}{y.nombre ? ', ' + y.nombre.split(' ')[0] : ''}! 👋</Text>
        {partes.length ? <Text style={{ color: C.ink, fontSize: 14, marginTop: 2 }}>{partes.join(' ')}</Text> : null}
        <Text style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>💡 Tip de {nombreEstilista()}: {tip}</Text>
      </View>
    </FadeIn>
  );
}
export const tipDelDia = (d = new Date()) => TIPS[Math.floor(d.getTime() / 86400000) % TIPS.length];

// ---------- 🏷️ Etiqueta de lavado ----------
export function EtiquetaPrenda({ it, onGuardar }) {
  const [cargando, setCargando] = useState(false);
  const [err, setErr] = useState('');
  const leerla = async () => {
    const u = await tomarFoto('camara');
    if (!u) return;
    setCargando(true); setErr('');
    try {
      const b = (await achicar(u, 900, true)).base64;
      const d = await leerEtiqueta(b);
      onGuardar({ ...it, etiqueta: d });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) { setErr(e.message === SIN_CLAVE ? 'Conecta la IA en la pestaña IA primero.' : e.message); } finally { setCargando(false); }
  };
  const e = it.etiqueta;
  return (
    <View style={{ alignSelf: 'stretch', marginTop: 10 }}>
      {e ? (
        <View style={[card, { padding: 12 }]}>
          <Text style={{ fontWeight: '700', color: C.ink }}>🏷️ Etiqueta{e.material ? ': ' + e.material : ''}</Text>
          <Text style={{ fontSize: 13, color: C.ink, marginTop: 4 }}>{e.resumen}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
            {[['🫧', e.lavar], ['🌡️', e.temperatura], ['🌀 Secadora', e.secadora], ['♨️ Plancha', e.planchar], ['🧪 Cloro', e.cloro], ['👔 Tintorería', e.tintoreria]].filter(([, v]) => v).map(([i, v]) => (
              <View key={i} style={{ backgroundColor: C.chip, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}><Text style={{ fontSize: 11, color: C.ink }}>{i} {v}</Text></View>
            ))}
          </View>
        </View>
      ) : null}
      <Button title={cargando ? '🏷️ Leyendo la etiqueta…' : e ? '🏷️ Leer otra vez la etiqueta' : '🏷️ Leer la etiqueta de lavado'} kind="light" disabled={cargando} onPress={leerla} style={{ marginTop: 8 }} />
      {err ? <Text style={{ color: C.bad, fontSize: 12, marginTop: 4 }}>{err}</Text> : null}
    </View>
  );
}
