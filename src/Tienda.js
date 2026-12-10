// 🛍️ Modo tienda · 💰 Presupuesto · 🪞 Revisión en el probador · 👞 Cuero que combina · 💎 Cuánto vale tu armario
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, Dimensions, Easing, Modal, ScrollView, TextInput, View } from 'react-native';
import Svg, { Path, Circle, Rect, Line, G, Ellipse } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Text } from './ui';
import { Icono } from './Iconos';
import { leer, guardar, tipoDe, baseDe, nombreTipo, KEY_DIARIO, revisarCuero } from './armario';
import { MiniFoto } from './Nuevas';

const W = Dimensions.get('window').width;
const DIA = 86400000;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const dinero = (n) => '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const precioDe = (x) => { const n = parseFloat(String(x.precio || '').replace(/[^0-9.]/g, '')); return n > 0 ? n : 0; };
const nombreDe = (x) => x.nombre || nombreTipo(tipoDe(x));

// Fecha en que se compró (o se agregó) una prenda
export function fechaCompra(x) {
  if (x.compraFecha) return x.compraFecha;
  const id = String(x.id || '');
  if (/^\d{13}/.test(id)) return Number(id.slice(0, 13));
  const n = parseInt(id.slice(0, 8), 36);
  return n > 1.5e12 && n <= Date.now() + DIA ? n : null;
}
const mismoMes = (t, d = new Date()) => { if (!t) return false; const f = new Date(t); return f.getMonth() === d.getMonth() && f.getFullYear() === d.getFullYear(); };

// Barra animada
function Barra({ p, color, alto = 10 }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: Math.max(0, Math.min(1, p)), duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [p]);
  return (
    <View style={{ height: alto, borderRadius: alto / 2, backgroundColor: C.chip, overflow: 'hidden' }}>
      <Animated.View style={{ height: alto, borderRadius: alto / 2, backgroundColor: color, width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
    </View>
  );
}
function Hoja({ visible, onClose, titulo, intro, children }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>{titulo}</Text></FadeIn>
        {intro ? <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>{intro}</Text></FadeIn> : null}
        {visible ? children : null}
      </ScrollView>
    </Modal>
  );
}

// ======================= 💰 Presupuesto =======================
export const K_PRES = 'presupuesto:ropa';
export function gastoDelMes(items, d = new Date()) {
  const l = items.filter((x) => precioDe(x) && mismoMes(fechaCompra(x), d));
  return { total: l.reduce((s, x) => s + precioDe(x), 0), lista: l.sort((a, b) => (fechaCompra(b) || 0) - (fechaCompra(a) || 0)) };
}
// Aviso al agregar algo comprado (si se pasa o casi se pasa del presupuesto)
export async function avisarPresupuesto(itemsNuevos, it) {
  try {
    if (!it || !precioDe(it) || !mismoMes(fechaCompra(it) || Date.now())) return;
    const p = await leer(K_PRES, null);
    if (!p || !p.limite) return;
    const { total } = gastoDelMes(itemsNuevos);
    if (total > p.limite) Alert.alert('Te pasaste del presupuesto', `Este mes llevas ${dinero(total)} en ropa y tu límite es ${dinero(p.limite)}. Te pasaste por ${dinero(total - p.limite)}.`);
    else if (total >= p.limite * 0.85) Alert.alert('Ya casi llegas a tu límite', `Llevas ${dinero(total)} de ${dinero(p.limite)} este mes. Te quedan ${dinero(p.limite - total)}.`);
  } catch (e) {}
}
export function ResumenPresupuesto({ items, onAbrir, chico }) {
  const [p, setP] = useState(null);
  useEffect(() => { leer(K_PRES, null).then(setP); }, [items]);
  const g = gastoDelMes(items);
  const lim = p && p.limite;
  const col = !lim ? C.accent : g.total > lim ? C.bad : g.total >= lim * 0.85 ? C.accent : C.good;
  return (
    <Press onPress={onAbrir} style={[card, { padding: 14, marginTop: 12 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
        <Text style={[T.h3, { flex: 1 }]}>Presupuesto de {MESES[new Date().getMonth()]}</Text>
        <Text style={{ color: col, fontWeight: '800' }}>{dinero(g.total)}{lim ? ` de ${dinero(lim)}` : ''}</Text>
      </View>
      {lim ? <View style={{ marginTop: 8 }}><Barra p={g.total / lim} color={col} /></View> : null}
      <Text style={[T.small, { marginTop: 6 }]}>{!lim ? 'Toca para poner cuánto quieres gastar al mes.' : g.total > lim ? `Te pasaste por ${dinero(g.total - lim)}.` : `Te quedan ${dinero(lim - g.total)} este mes.`}</Text>
    </Press>
  );
}
export function Presupuesto({ visible, onClose, items }) {
  const [p, setP] = useState({ limite: 0 });
  const [txt, setTxt] = useState('');
  useEffect(() => { if (visible) leer(K_PRES, { limite: 0 }).then((x) => { setP(x || { limite: 0 }); setTxt(x && x.limite ? String(x.limite) : ''); }); }, [visible]);
  const poner = (n) => { const v = { ...p, limite: n }; setP(v); setTxt(n ? String(n) : ''); guardar(K_PRES, v).catch(() => {}); Haptics.selectionAsync().catch(() => {}); };
  const g = gastoDelMes(items);
  const lim = p.limite || 0;
  const col = !lim ? C.accent : g.total > lim ? C.bad : g.total >= lim * 0.85 ? C.accent : C.good;
  const meses = useMemo(() => { const out = []; const d = new Date(); for (let i = 5; i >= 0; i--) { const m = new Date(d.getFullYear(), d.getMonth() - i, 15); out.push({ m, t: gastoDelMes(items, m).total }); } return out; }, [items]);
  const max = Math.max(lim, ...meses.map((x) => x.t), 1);
  const sinPrecio = items.filter((x) => !precioDe(x) && mismoMes(fechaCompra(x))).length;
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Presupuesto de ropa" intro="Pon cuánto quieres gastar en ropa al mes. Te aviso cuando estés cerca del límite o te pases.">
      <FadeIn delay={80} style={[card, { padding: 16, marginTop: 12 }]}>
        <Text style={T.small}>Este mes ({MESES[new Date().getMonth()]})</Text>
        <Text style={{ fontSize: 34, fontWeight: '800', color: col }}>{dinero(g.total)}</Text>
        {lim ? <><View style={{ marginTop: 6 }}><Barra p={g.total / lim} color={col} alto={14} /></View><Text style={[T.body, { marginTop: 6 }]}>{g.total > lim ? `Te pasaste por ${dinero(g.total - lim)}.` : `Te quedan ${dinero(lim - g.total)} de ${dinero(lim)}.`}</Text></> : <Text style={T.small}>Todavía no tienes límite.</Text>}
        {sinPrecio ? <Text style={[T.small, { marginTop: 6 }]}>{sinPrecio} {sinPrecio === 1 ? 'prenda nueva no tiene' : 'prendas nuevas no tienen'} precio: agrégalo en la prenda para que la cuenta sea exacta.</Text> : null}
      </FadeIn>
      <FadeIn delay={130} style={[card, { padding: 14, marginTop: 12 }]}>
        <Text style={T.h3}>Tu límite al mes</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>{[50, 100, 150, 200, 300, 500].map((n) => <Chip key={n} label={dinero(n)} active={lim === n} onPress={() => poner(n)} />)}<Chip label="Sin límite" active={!lim} onPress={() => poner(0)} /></View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, alignItems: 'center' }}>
          <Text style={T.body}>Otro: $</Text>
          <TextInput value={txt} onChangeText={(t) => setTxt(t.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={C.muted} onEndEditing={() => poner(parseFloat(txt) || 0)} style={{ flex: 1, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 9, color: C.ink }} />
        </View>
      </FadeIn>
      <FadeIn delay={180} style={[card, { padding: 14, marginTop: 12 }]}>
        <Text style={T.h3}>Últimos 6 meses</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 140, marginTop: 10, gap: 8 }}>
          {meses.map((x, i) => <MesBarra key={i} t={x.t} max={max} lim={lim} etiqueta={MESES[x.m.getMonth()].slice(0, 3)} actual={i === 5} i={i} />)}
        </View>
        {lim ? <Text style={[T.small, { marginTop: 6 }]}>La línea punteada es tu límite.</Text> : null}
      </FadeIn>
      {g.lista.length ? (
        <FadeIn delay={220} style={[card, { padding: 14, marginTop: 12 }]}>
          <Text style={T.h3}>Lo que compraste este mes</Text>
          {g.lista.map((x) => (
            <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
              <MiniFoto it={x} w={38} h={44} />
              <Text style={{ flex: 1, color: C.ink }} numberOfLines={1}>{nombreDe(x)}</Text>
              <Text style={{ color: C.ink, fontWeight: '700' }}>{dinero(precioDe(x))}</Text>
            </View>
          ))}
        </FadeIn>
      ) : null}
      <FadeIn delay={260} style={[card, { padding: 14, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}>
        <Text style={T.h3}>Para gastar mejor</Text>
        {['Antes de comprar, mira en "¿Lo compro?" con cuántas prendas tuyas combina.', 'Espera 2 días antes de comprar algo caro: si todavía lo quieres, cómpralo.', 'Gasta más en lo que usas todos los días (zapatos, jeans, chaqueta) y menos en lo de moda.'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
      </FadeIn>
    </Hoja>
  );
}
function MesBarra({ t, max, lim, etiqueta, actual, i }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: t / max, duration: 700, delay: i * 80, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [t, max]);
  const col = lim && t > lim ? C.bad : actual ? C.accent : C.muted;
  return (
    <View style={{ flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
      {lim ? <View style={{ position: 'absolute', left: -4, right: -4, bottom: 18 + (lim / max) * 100, borderTopWidth: 1.5, borderColor: C.bad, borderStyle: 'dashed', opacity: 0.6 }} /> : null}
      <Text style={{ fontSize: 9, color: C.muted, marginBottom: 2 }}>{t ? '$' + Math.round(t) : ''}</Text>
      <Animated.View style={{ width: '70%', borderRadius: 6, backgroundColor: col, height: a.interpolate({ inputRange: [0, 1], outputRange: [2, 100] }) }} />
      <Text style={{ fontSize: 11, color: actual ? C.ink : C.muted, fontWeight: actual ? '800' : '400', marginTop: 4 }}>{etiqueta}</Text>
    </View>
  );
}

// ======================= 🪞 Revisión en el probador =======================
const PROB = {
  camisa: { n: 'Camisa', puntos: [
    { k: 'hombro', t: 'Costura del hombro', ok: 'Cae justo en el borde de tu hombro.', g: 'Cae sobre el brazo.', c: 'Queda antes del borde del hombro.' },
    { k: 'pecho', t: 'Botones del pecho', ok: 'Abrochada, los botones no tiran ni se forma una "X" de arrugas.', c: 'Los botones tiran o se abren.', g: 'Sobra mucha tela en el pecho.' },
    { k: 'cuello', t: 'Cuello', ok: 'Abrochado, caben 2 dedos entre el cuello y tu cuello.', c: 'No caben 2 dedos: aprieta.', g: 'Caben más de 2 dedos.' },
    { k: 'manga', t: 'Largo de manga', ok: 'Con los brazos abajo, el puño llega a la base del pulgar.', g: 'Tapa parte de la mano.', c: 'Se ve la muñeca.', sastre: true },
    { k: 'cintura', t: 'Cintura', ok: 'No sobra mucha tela a los lados: no parece una bolsa.', g: 'Sobra mucha tela (efecto globo).', c: 'Aprieta en la barriga.' },
    { k: 'largo', t: 'Largo', ok: 'Por fuera llega a la mitad del cierre; por dentro no se sale al levantar los brazos.', g: 'Muy larga para usarla por fuera.', c: 'Se sale al levantar los brazos.' },
  ] },
  camiseta: { n: 'Camiseta / polo', puntos: [
    { k: 'hombro', t: 'Costura del hombro', ok: 'Cae en el borde del hombro (si no es oversize).', g: 'Cae sobre el brazo.', c: 'Queda antes del hombro.' },
    { k: 'manga', t: 'Manga', ok: 'Llega a la mitad del bíceps y queda cerca del brazo.', g: 'Muy ancha o pasa del codo.', c: 'Aprieta el brazo.' },
    { k: 'pecho', t: 'Pecho', ok: 'Se marca un poco sin apretar.', g: 'Cuelga como una bolsa.', c: 'Aprieta y se marca todo.' },
    { k: 'largo', t: 'Largo', ok: 'Llega a la mitad del cierre del pantalón.', g: 'Tapa los bolsillos de atrás.', c: 'Se ve la piel al levantar los brazos.' },
  ] },
  pantalon: { n: 'Pantalón', puntos: [
    { k: 'cintura', t: 'Cintura', ok: 'No se cae sin cinturón y cabe un dedo.', g: 'Se cae sin cinturón.', c: 'Aprieta o se marca la barriga.' },
    { k: 'tiro', t: 'Tiro (entrepierna)', ok: 'No cuelga ni aprieta.', g: 'Cuelga y se ve bajo.', c: 'Aprieta al sentarte.' },
    { k: 'muslo', t: 'Muslo', ok: 'Puedes pellizcar 2 o 3 cm de tela.', g: 'Sobra mucha tela.', c: 'No puedes pellizcar nada.' },
    { k: 'largo', t: 'Largo', ok: 'Toca el zapato con una arruga pequeña o ninguna.', g: 'Se amontona mucho sobre el zapato.', c: 'Se ven las medias de pie.', sastre: true },
    { k: 'sentarse', t: 'Sentarte', ok: 'Te sientas y te agachas sin que apriete.', c: 'Aprieta mucho al sentarte.' },
  ] },
  chaqueta: { n: 'Chaqueta / blazer', puntos: [
    { k: 'hombro', t: 'Hombros', ok: 'La hombrera termina en tu hombro, sin hundirse.', g: 'Sobresale o se hunde.', c: 'Aprieta y se arruga en el brazo.' },
    { k: 'pecho', t: 'Abrochada', ok: 'Se cierra sin formar una "X" de arrugas.', c: 'Se forma una "X" o tira del botón.', g: 'Sobra mucha tela al cerrarla.' },
    { k: 'manga', t: 'Manga', ok: 'Deja ver 1 cm de la camisa (blazer) o llega a la muñeca (chaqueta).', g: 'Tapa la mano.', c: 'Se ve mucha muñeca.', sastre: true },
    { k: 'largo', t: 'Largo', ok: 'Blazer: cubre el trasero. Bomber: llega al cinturón.', g: 'Muy larga para su tipo.', c: 'Muy corta.' },
    { k: 'brazos', t: 'Movimiento', ok: 'Puedes cruzar los brazos y levantarlos sin que tire de la espalda.', c: 'Tira de la espalda al moverte.' },
    { k: 'capas', t: 'Capas (si es de invierno)', ok: 'Cabe un suéter debajo sin apretar.', c: 'Con suéter debajo aprieta.' },
  ] },
  zapatos: { n: 'Zapatos', puntos: [
    { k: 'dedo', t: 'Punta', ok: 'Hay como un dedo de espacio (1 cm) delante del dedo más largo.', g: 'Sobra mucho espacio.', c: 'El dedo toca la punta.' },
    { k: 'talon', t: 'Talón', ok: 'El talón no se sale al caminar.', g: 'El talón se sale.' },
    { k: 'ancho', t: 'Ancho', ok: 'No aprieta los lados del pie.', c: 'Aprieta a los lados.', g: 'El pie baila adentro.' },
    { k: 'caminar', t: 'Caminar', ok: 'Caminas un minuto por la tienda y no molesta nada.', c: 'Algo molesta o roza.' },
  ] },
};
// Dónde está cada punto en el dibujo
const ZONAS = {
  camisa: { hombro: [30, 20], pecho: [44, 40], cuello: [50, 14], manga: [12, 82], cintura: [32, 70], largo: [50, 102] },
  camiseta: { hombro: [30, 20], manga: [18, 40], pecho: [44, 42], largo: [50, 96] },
  pantalon: { cintura: [50, 10], tiro: [50, 36], muslo: [36, 50], largo: [33, 104], sentarse: [64, 24] },
  chaqueta: { hombro: [28, 20], pecho: [50, 56], manga: [12, 84], largo: [50, 104], brazos: [74, 40], capas: [40, 38] },
  zapatos: { dedo: [86, 62], talon: [16, 56], ancho: [52, 66], caminar: [50, 82] },
};
function Prenda({ k, zona, pulso }) {
  const base = '#DDE4EE', s = '#8E9AAA';
  const z = zona && ZONAS[k] && ZONAS[k][zona];
  let cuerpo;
  if (k === 'camisa' || k === 'chaqueta') cuerpo = (
    <G>
      <Path d="M28 18 L12 30 L8 86 L20 88 L28 44 Z M72 18 L88 30 L92 86 L80 88 L72 44 Z" fill={base} stroke={s} strokeWidth={0.8} />
      <Path d="M28 18 L40 12 L50 22 L60 12 L72 18 L72 104 L28 104 Z" fill={base} stroke={s} strokeWidth={0.8} />
      {k === 'chaqueta' ? <Path d="M40 12 L36 26 L46 44 L50 60 M60 12 L64 26 L54 44 L50 60" stroke={s} strokeWidth={1} fill="none" /> : <Line x1={50} y1={22} x2={50} y2={104} stroke={s} strokeWidth={0.8} />}
      {k === 'camisa' ? <Path d="M40 12 L50 22 L60 12 L58 8 L50 14 L42 8 Z" fill="#fff" stroke={s} strokeWidth={0.8} /> : null}
    </G>
  );
  else if (k === 'camiseta') cuerpo = <Path d="M30 18 L40 14 Q50 22 60 14 L70 18 L90 32 L82 46 L72 40 L72 98 L28 98 L28 40 L18 46 L10 32 Z" fill={base} stroke={s} strokeWidth={0.8} />;
  else if (k === 'pantalon') cuerpo = <G><Path d="M28 8 L72 8 L76 104 L56 104 L50 36 L44 104 L24 104 Z" fill={base} stroke={s} strokeWidth={0.8} /><Line x1={28} y1={14} x2={72} y2={14} stroke={s} strokeWidth={0.8} /></G>;
  else cuerpo = <G><Path d="M10 66 Q10 44 26 44 L44 44 Q52 36 62 40 L80 52 Q94 56 94 66 L94 72 L10 72 Z" fill={base} stroke={s} strokeWidth={0.8} /><Rect x={8} y={72} width={88} height={6} rx={3} fill="#5B4A3C" /></G>;
  return (
    <Svg width={170} height={190} viewBox="0 0 100 112">
      {cuerpo}
      {z ? <G><Circle cx={z[0]} cy={z[1]} r={9 + pulso * 3} fill={C.accent} opacity={0.18 + (1 - pulso) * 0.1} /><Circle cx={z[0]} cy={z[1]} r={4} fill={C.accent} /></G> : null}
    </Svg>
  );
}
function usePulso() {
  const a = useRef(new Animated.Value(0)).current;
  const [v, setV] = useState(0);
  useEffect(() => {
    const id = a.addListener(({ value }) => setV(value));
    const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 700, useNativeDriver: false }), Animated.timing(a, { toValue: 0, duration: 700, useNativeDriver: false })]));
    l.start();
    return () => { l.stop(); a.removeListener(id); };
  }, []);
  return v;
}
function veredictoProbador(pr, r) {
  const ps = pr.puntos;
  const chicas = ps.filter((p) => r[p.k] === 'c' && !p.sastre), grandes = ps.filter((p) => r[p.k] === 'g' && !p.sastre), sastre = ps.filter((p) => p.sastre && r[p.k] && r[p.k] !== 'ok');
  const faltan = ps.filter((p) => !r[p.k]).length;
  if (faltan) return null;
  if (chicas.length && grandes.length) return { n: 'mal', t: 'Este corte no es para tu cuerpo', d: `Te queda chica en ${chicas.map((p) => p.t.toLowerCase()).join(', ')} y grande en ${grandes.map((p) => p.t.toLowerCase()).join(', ')}. Cambiar la talla no lo arregla: prueba otro corte (slim, regular o relaxed) u otra marca.` };
  if (chicas.length) return { n: 'mal', t: 'Pide una talla más', d: `Te queda chica en: ${chicas.map((p) => p.t.toLowerCase()).join(', ')}.` };
  if (grandes.length >= 2 || (grandes.length && ['hombro', 'cuello', 'dedo', 'talon'].includes(grandes[0].k))) return { n: 'mal', t: 'Pide una talla menos', d: `Te queda grande en: ${grandes.map((p) => p.t.toLowerCase()).join(', ')}.` };
  if (grandes.length) return { n: 'medio', t: 'Casi', d: `Solo te queda un poco grande en ${grandes[0].t.toLowerCase()}. Prueba la talla menos; si en esa te aprieta algo, quédate con esta.` + (sastre.length ? ` Y ${sastre.map((p) => p.t.toLowerCase()).join(', ')} lo arregla un sastre.` : '') };
  if (sastre.length) return { n: 'medio', t: 'Te queda bien: solo necesita sastre', d: `La talla es la correcta. ${sastre.map((p) => p.t).join(' y ')} se arregla fácil y barato con un sastre (o mira la guía de ruedo sin coser).` };
  return { n: 'bien', t: 'Te queda perfecta', d: 'Todo está en su lugar. Si te gusta y combina con tu armario, es una buena compra.' };
}
const COLV = { bien: C.good, medio: C.accent, mal: C.bad };
export function Probador({ visible, onClose }) {
  const [k, setK] = useState('camisa');
  const [r, setR] = useState({});
  const [i, setI] = useState(0);
  const pulso = usePulso();
  useEffect(() => { if (visible) { setR({}); setI(0); } }, [visible]);
  const pr = PROB[k];
  const p = pr.puntos[Math.min(i, pr.puntos.length - 1)];
  const ver = veredictoProbador(pr, r);
  const marcar = (v) => {
    Haptics.selectionAsync().catch(() => {});
    const n = { ...r, [p.k]: v }; setR(n);
    if (i < pr.puntos.length - 1) setTimeout(() => setI(i + 1), 250);
    else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Revisión en el probador" intro="Pruébate la prenda y revisa punto por punto. Al final te digo si te la llevas, si pides otra talla o si la arregla un sastre.">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>{Object.entries(PROB).map(([x, v]) => <Chip key={x} label={v.n} active={k === x} onPress={() => { setK(x); setR({}); setI(0); }} />)}</ScrollView>
      <FadeIn key={k} style={[card, { padding: 14, marginTop: 10, alignItems: 'center' }]}>
        <Prenda k={k} zona={ver ? null : p.k} pulso={pulso} />
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
          {pr.puntos.map((x, j) => <Press key={x.k} onPress={() => setI(j)} style={{ width: j === i && !ver ? 22 : 10, height: 10, borderRadius: 5, backgroundColor: r[x.k] ? (r[x.k] === 'ok' ? C.good : C.accent) : j === i ? C.ink : C.line }} />)}
        </View>
      </FadeIn>
      {!ver ? (
        <FadeIn key={k + p.k} style={[card, { padding: 16, marginTop: 10 }]}>
          <Text style={T.small}>Punto {i + 1} de {pr.puntos.length}</Text>
          <Text style={T.h2}>{p.t}</Text>
          <Text style={[T.body, { marginTop: 6 }]}><Text style={{ fontWeight: '700' }}>Bien: </Text>{p.ok}</Text>
          <Text style={[T.label, { marginTop: 12 }]}>¿Cómo te queda?</Text>
          <Button title="Bien" onPress={() => marcar('ok')} style={{ marginTop: 6 }} />
          {p.g ? <Button title={'Grande: ' + p.g.charAt(0).toLowerCase() + p.g.slice(1)} kind="light" onPress={() => marcar('g')} style={{ marginTop: 6 }} /> : null}
          {p.c ? <Button title={(p.k === 'caminar' || p.k === 'sentarse' || p.k === 'brazos' || p.k === 'capas' ? 'No: ' : 'Chica: ') + p.c.charAt(0).toLowerCase() + p.c.slice(1)} kind="light" onPress={() => marcar('c')} style={{ marginTop: 6 }} /> : null}
          {p.sastre ? <Text style={[T.small, { marginTop: 8 }]}>Esto lo arregla un sastre: no cambies de talla solo por esto.</Text> : null}
        </FadeIn>
      ) : (
        <FadeIn key={'v' + k} style={[card, { padding: 16, marginTop: 10, borderWidth: 2, borderColor: COLV[ver.n] }]}>
          <Text style={{ fontSize: 24, fontWeight: '800', color: COLV[ver.n] }}>{ver.t}</Text>
          <Text style={[T.body, { marginTop: 6 }]}>{ver.d}</Text>
          <Button title="Revisar otra prenda" kind="light" onPress={() => { setR({}); setI(0); }} style={{ marginTop: 12 }} />
        </FadeIn>
      )}
      <FadeIn delay={200} style={[card, { padding: 14, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}>
        <Text style={T.h3}>Trucos del probador</Text>
        {['Pruébate la ropa con los zapatos y la ropa interior que vas a usar con ella.', 'Siéntate, agáchate y levanta los brazos: así sabes si de verdad es cómoda.', 'Los zapatos pruébatelos en la tarde: los pies se hinchan un poco durante el día.', 'Si dudas entre dos tallas, la más grande la arregla un sastre; la chica no tiene arreglo.'].map((t, j) => <Text key={j} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
      </FadeIn>
    </Hoja>
  );
}

// ======================= 👞 Cuero que combina =======================
function Selector({ titulo, l, sel, onSel }) {
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={T.label}>{titulo}</Text>
      {l.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
          {l.map((x) => {
            const on = sel && sel.id === x.id;
            return (
              <Press key={x.id} onPress={() => { Haptics.selectionAsync().catch(() => {}); onSel(on ? null : x); }} style={{ marginRight: 8, borderRadius: 12, borderWidth: 2.5, borderColor: on ? C.ink : 'transparent', padding: 2 }}>
                <MiniFoto it={x} w={64} h={72} />
                <Text numberOfLines={1} style={{ fontSize: 10, color: C.ink, width: 64, marginTop: 2 }}>{nombreDe(x)}</Text>
              </Press>
            );
          })}
        </ScrollView>
      ) : <Text style={T.small}>No tienes en tu armario.</Text>}
    </View>
  );
}
export function CueroCombina({ visible, onClose, items }) {
  const [c, setC] = useState(null), [z, setZ] = useState(null), [rl, setRl] = useState(null);
  useEffect(() => { if (visible) { setC(null); setZ(null); setRl(null); } }, [visible]);
  const cintos = items.filter((x) => baseDe(tipoDe(x)) === 'cinturon'), zaps = items.filter((x) => x.cat === 'Zapatos'), relojes = items.filter((x) => baseDe(tipoDe(x)) === 'reloj');
  const res = useMemo(() => revisarCuero({ cinturon: c, zapatos: z, reloj: rl }), [c, z, rl]);
  // Todas las parejas buenas cinturón + zapatos de tu armario
  const buenas = useMemo(() => {
    const out = [];
    cintos.forEach((a) => zaps.forEach((b) => { const r = revisarCuero({ cinturon: a, zapatos: b }); if (r[0] && r[0].n === 'bien' && !r[0].t.startsWith('Con tenis')) out.push([a, b]); }));
    return out.slice(0, 8);
  }, [items]);
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Cuero que combina" intro="La regla clásica: el cinturón, los zapatos de cuero y la correa del reloj, del mismo tono. Negro con negro, café con café.">
      <FadeIn delay={80} style={[card, { padding: 14, marginTop: 12 }]}>
        <Text style={T.h3}>Revisa tu combinación</Text>
        <Selector titulo="Cinturón" l={cintos} sel={c} onSel={setC} />
        <Selector titulo="Zapatos" l={zaps} sel={z} onSel={setZ} />
        <Selector titulo="Reloj" l={relojes} sel={rl} onSel={setRl} />
      </FadeIn>
      {res.length ? res.map((x, i) => (
        <FadeIn key={x.t} delay={i * 100} style={[card, { padding: 14, marginTop: 10, borderWidth: 2, borderColor: COLV[x.n] }]}>
          <Text style={{ color: COLV[x.n], fontWeight: '800', fontSize: 16 }}>{x.n === 'bien' ? 'Combinan' : x.n === 'mal' ? 'No combinan' : 'Pueden funcionar'}</Text>
          <Text style={[T.body, { marginTop: 4 }]}>{x.t}</Text>
        </FadeIn>
      )) : <Text style={[T.small, { marginTop: 10 }]}>Elige al menos dos cosas (por ejemplo, un cinturón y unos zapatos).</Text>}
      {buenas.length ? (
        <FadeIn delay={160} style={[card, { padding: 14, marginTop: 12 }]}>
          <Text style={T.h3}>Tus parejas que sí combinan</Text>
          {buenas.map(([a, b], i) => (
            <View key={a.id + b.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
              <MiniFoto it={a} w={40} h={46} /><Text style={T.body}>+</Text><MiniFoto it={b} w={40} h={46} />
              <Text style={[T.small, { flex: 1 }]} numberOfLines={2}>{nombreDe(a)} con {nombreDe(b)}</Text>
            </View>
          ))}
        </FadeIn>
      ) : null}
      <FadeIn delay={200} style={[card, { padding: 14, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}>
        <Text style={T.h3}>Bueno saber</Text>
        {['Con tenis no hace falta combinar el cinturón con los zapatos.', 'Un reloj de metal (plateado o dorado) va con todo.', 'Si solo puedes tener dos cinturones: uno negro y uno café oscuro.', 'El metal de la hebilla, mejor del mismo color que el reloj (plateado con plateado).'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
      </FadeIn>
    </Hoja>
  );
}

// ======================= 💎 Cuánto vale tu armario =======================
function Contador({ v, estilo }) {
  const a = useRef(new Animated.Value(0)).current;
  const [n, setN] = useState(0);
  useEffect(() => { a.setValue(0); const id = a.addListener(({ value }) => setN(value)); Animated.timing(a, { toValue: v, duration: 1200, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); return () => a.removeListener(id); }, [v]);
  return <Text style={estilo}>{dinero(Math.round(n))}</Text>;
}
export function ValorArmario({ visible, onClose, items }) {
  const [diario, setDiario] = useState([]);
  useEffect(() => { if (visible) leer(KEY_DIARIO, []).then(setDiario); }, [visible]);
  const d = useMemo(() => {
    const usos = {};
    diario.forEach((x) => x.ids.forEach((id) => { usos[id] = (usos[id] || 0) + 1; }));
    const con = items.filter((x) => precioDe(x)).map((x) => ({ x, p: precioDe(x), u: usos[x.id] || 0, edad: fechaCompra(x) ? (Date.now() - fechaCompra(x)) / DIA : 999 }));
    const total = con.reduce((s, o) => s + o.p, 0);
    const usosT = con.reduce((s, o) => s + o.u, 0);
    const mejores = con.filter((o) => o.u >= 3).map((o) => ({ ...o, cpu: o.p / o.u })).sort((a, b) => a.cpu - b.cpu).slice(0, 3);
    const perdidas = con.filter((o) => o.u <= 1 && o.edad >= 30).sort((a, b) => b.p - a.p).slice(0, 3);
    const porCat = {};
    con.forEach((o) => { porCat[o.x.cat] = (porCat[o.x.cat] || 0) + o.p; });
    const cats = Object.entries(porCat).sort((a, b) => b[1] - a[1]);
    return { con, total, usosT, mejores, perdidas, cats, sinPrecio: items.length - con.length };
  }, [items, diario]);
  const NC = { Arriba: 'Arriba', Abajo: 'Pantalones', Zapatos: 'Zapatos', Encima: 'Chaquetas', Accesorio: 'Accesorios' };
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Cuánto vale tu armario" intro="Lo que has invertido en ropa y qué tan bien lo aprovechas. La clave es el costo por uso: el precio dividido entre las veces que la usaste.">
      <FadeIn delay={80} style={[card, { padding: 16, marginTop: 12, alignItems: 'center' }]}>
        <Text style={T.small}>Valor de tu armario</Text>
        <Contador v={d.total} estilo={{ fontSize: 38, fontWeight: '800', color: C.ink }} />
        <Text style={T.small}>{d.con.length} prendas con precio{d.usosT ? ` · ${d.usosT} usos marcados · ${dinero(d.total / Math.max(1, d.usosT))} por uso en promedio` : ''}</Text>
        {d.sinPrecio ? <Text style={[T.small, { marginTop: 6, textAlign: 'center' }]}>{d.sinPrecio} prendas no tienen precio. Agrégalo en cada prenda para que sea más exacto.</Text> : null}
      </FadeIn>
      {d.cats.length ? (
        <FadeIn delay={130} style={[card, { padding: 14, marginTop: 12 }]}>
          <Text style={T.h3}>En qué has gastado más</Text>
          {d.cats.map(([c, v], i) => (
            <View key={c} style={{ marginTop: 10 }}>
              <View style={{ flexDirection: 'row' }}><Text style={[T.body, { flex: 1 }]}>{NC[c] || c}</Text><Text style={{ color: C.ink, fontWeight: '700' }}>{dinero(v)}</Text></View>
              <View style={{ marginTop: 4 }}><Barra p={v / d.cats[0][1]} color={i === 0 ? C.accent : C.muted} /></View>
            </View>
          ))}
        </FadeIn>
      ) : null}
      <FadeIn delay={180} style={[card, { padding: 14, marginTop: 12 }]}>
        <Text style={[T.h3, { color: C.good }]}>Las que mejor aprovechas</Text>
        {d.mejores.length ? d.mejores.map((o, i) => (
          <FadeIn key={o.x.id} delay={220 + i * 80} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
            <MiniFoto it={o.x} w={48} h={56} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.ink, fontWeight: '700' }} numberOfLines={1}>{nombreDe(o.x)}</Text>
              <Text style={T.small}>{dinero(o.p)} · usada {o.u} veces</Text>
            </View>
            <Text style={{ color: C.good, fontWeight: '800' }}>{dinero(o.cpu)}<Text style={{ fontSize: 10, color: C.muted }}> /uso</Text></Text>
          </FadeIn>
        )) : <Text style={T.small}>Marca lo que usas cada día para ver cuáles aprovechas más.</Text>}
      </FadeIn>
      {d.perdidas.length ? (
        <FadeIn delay={240} style={[card, { padding: 14, marginTop: 12 }]}>
          <Text style={[T.h3, { color: C.bad }]}>Las que se están desperdiciando</Text>
          <Text style={T.small}>Costaron, pero casi no las usas. Úsalas esta semana o piensa si venderlas.</Text>
          {d.perdidas.map((o, i) => (
            <FadeIn key={o.x.id} delay={280 + i * 80} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <MiniFoto it={o.x} w={48} h={56} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: C.ink, fontWeight: '700' }} numberOfLines={1}>{nombreDe(o.x)}</Text>
                <Text style={T.small}>{dinero(o.p)} · {o.u ? 'usada 1 vez' : 'nunca usada'}</Text>
              </View>
            </FadeIn>
          ))}
        </FadeIn>
      ) : null}
    </Hoja>
  );
}

// ======================= 🛍️ Modo tienda =======================
const HERR = [
  ['gotero', 'Lector de color', 'Lee el color de una prenda y te dice si es de tu paleta.', 'lector'],
  ['compro', '¿Lo compro?', 'Foto de la prenda: con cuántas cosas tuyas combina.', 'compro'],
  ['probador', 'Revisión en el probador', 'Punto por punto: si te queda bien o pides otra talla.', 'probador'],
  ['tallas', 'Mis tallas', 'Tu talla en cada marca, al instante.', 'tallas'],
  ['conversor', 'Convertir tallas', 'Tallas de EE. UU., Europa, Reino Unido y México.', 'conversor'],
  ['deseos', 'Lista de deseos', 'Lo que te gustó, ordenado por lo que más te conviene.', 'deseos'],
  ['recibo', 'Recibos', 'Guarda el recibo y los días para devolver.', 'recibos'],
  ['calidad', '¿Es de buena calidad?', 'Foto de la etiqueta y las costuras: si vale lo que cuesta.', 'calidad'],
  ['rebajas', 'Calendario de rebajas', 'El mejor mes para comprar cada cosa.', 'rebajas'],
  ['ingles', 'Inglés para comprar', 'Las frases que necesitas en la tienda, con pronunciación.', 'ingles'],
];
export function ModoTienda({ visible, onClose, items, onAbrir }) {
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Modo tienda" intro="Todo lo que necesitas cuando vas de compras, en un solo lugar.">
      <ResumenPresupuesto items={items} onAbrir={() => onAbrir('presupuesto')} />
      {HERR.map(([ic, t, d, k], i) => (
        <FadeIn key={k} delay={80 + i * 50}>
          <Press onPress={() => { Haptics.selectionAsync().catch(() => {}); onAbrir(k); }} style={[card, { padding: 14, marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
            <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}><Icono nombre={ic} size={24} color={C.ink} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.ink, fontWeight: '700', fontSize: 16 }}>{t}</Text>
              <Text style={T.small}>{d}</Text>
            </View>
            <Text selectable={false} style={{ color: C.muted, fontSize: 20 }}>›</Text>
          </Press>
        </FadeIn>
      ))}
      <FadeIn delay={500} style={[card, { padding: 14, marginTop: 14, backgroundColor: C.tip, borderColor: C.tipLine }]}>
        <Text style={T.h3}>Antes de pagar</Text>
        {['¿Combina con al menos 3 cosas que ya tienes?', '¿Es de tu paleta (o lo vas a usar lejos de la cara)?', '¿Te queda bien en todos los puntos del probador?', '¿Cabe en tu presupuesto del mes?', 'Guarda el recibo en la app por si lo devuelves.'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>{i + 1}.  {t}</Text>)}
      </FadeIn>
    </Hoja>
  );
}
