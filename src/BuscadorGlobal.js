// 🔎 Buscador de TODA la app: funciones, clases, guías, tu ropa, pestañas y ajustes
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Keyboard, Modal, ScrollView, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Text } from './ui';
import { Icono } from './Iconos';
import { leer, guardar, leerArmario, tipoDe, nombreTipo } from './armario';
import { LECCIONES, AJUSTE, CUIDADO } from './data';
import { GUIAS } from './Clases';
import { GUIAS_PRACTICAS } from './Practicas';
import { SIN, norm } from './Mas146';
import { MiniFoto } from './Nuevas';

// ---------- Mensajes entre el buscador y las pantallas ----------
let pendiente = null;
const subs = new Set();
export function pedir(p) { pendiente = p; subs.forEach((f) => f(p)); }
export function tomar(tipos) { if (pendiente && [].concat(tipos).includes(pendiente.tipo)) { const p = pendiente; pendiente = null; return p; } return null; }
export function escuchar(f) { subs.add(f); return () => subs.delete(f); }

// ---------- Todo lo que se puede buscar ----------
export const FUNCIONES = [
  ['catalogo', 'Armario Inteligente', 'Hoy'],
  ['abrigo', '¿Qué abrigo le pongo?', 'Hoy'],
  ['paleta', 'Revisar mis colores', 'Mi ropa'],
  ['tienda', 'Comprar ropa', 'Compras'],
  ['presupuesto', 'Plan de compras', 'Compras'],
  ['sol', 'Tu día', 'Hoy'],
  ['trabajo', 'Ropa de trabajo', 'Hoy'],
  ['cual', '¿Cuál me pongo?', 'Hoy'],
  ['camara', '¿Qué llevo puesto?', 'Hoy'],
  ['cumplido', 'Me hicieron un cumplido', 'Hoy'],
  ['espejo', 'Espejo con IA', 'Hoy'],
  ['cuero', 'Cuero que combina', 'Hoy'],
  ['bolso', 'Bolso del día', 'Hoy'],
  ['sorpresa', 'Outfit sorpresa', 'Hoy'],
  ['mano', 'Armar a mano', 'Hoy'],
  ['recrear', 'Recrear un look', 'Hoy'],
  ['favoritos', 'Favoritos', 'Hoy'],
  ['perfume', 'Perfume y cuidado', 'Hoy'],
  ['combinar', 'Combinar', 'Hoy'],
  ['varias', 'Varias con foto o video', 'Mi ropa'],
  ['lavar', 'Día de lavar', 'Mi ropa'],
  ['mancha', 'Quitar una mancha', 'Mi ropa'],
  ['trabajo', 'Uniforme / trabajo', 'Mi ropa'],
  ['calendario', 'Calendario', 'Mi ropa'],
  ['album', 'Álbum', 'Mi ropa'],
  ['colores', 'Tus colores', 'Mi ropa'],
  ['progreso', 'Mi progreso', 'Mi ropa'],
  ['vieja', 'Ropa que no usas', 'Mi ropa'],
  ['valor', 'Cuánto vale tu armario', 'Mi ropa'],
  ['mejores', 'Mis mejores outfits', 'Mi ropa'],
  ['fotoc', 'Colores para fotos', 'Mi ropa'],
  ['capsula', 'Cápsula', 'Mi ropa'],
  ['semana', 'Mi semana', 'Planear'],
  ['planear', 'Planear un día', 'Planear'],
  ['evento', 'Evento', 'Planear'],
  ['maleta', 'Maleta', 'Planear'],
  ['prep', 'Preparar un evento', 'Planear'],
  ['avion', 'Viaje en avión', 'Planear'],
  ['📅', 'Mi calendario', 'Planear'],
  ['tienda', 'Modo tienda', 'Compras'],
  ['gotero', 'Lector de color', 'Compras'],
  ['presupuesto', 'Presupuesto', 'Compras'],
  ['probador', 'Revisión en el probador', 'Compras'],
  ['compras', 'Lo que me falta', 'Compras'],
  ['compro', '¿Lo compro?', 'Compras'],
  ['deseos', 'Lista de deseos', 'Compras'],
  ['tallas', 'Mis tallas', 'Compras'],
  ['conversor', 'Convertir tallas', 'Compras'],
  ['recibo', 'Recibos', 'Compras'],
  ['calidad', '¿Es de buena calidad?', 'Compras'],
  ['rebajas', 'Calendario de rebajas', 'Compras'],
  ['ingles', 'Inglés para comprar', 'Compras'],
  ['barba', 'Barba y corte', 'Imagen'],
  ['piel', 'Piel y afeitado', 'Imagen'],
  ['barbero', 'Barbero', 'Imagen'],
  ['gafas2', 'Gafas y gorras', 'Imagen'],
  ['muneco', 'Muñeco con mi cara', 'Imagen'],
  ['arreglo', 'Arreglo de pies a cabeza', 'Imagen']
];
const PESTANAS = [
  ['aprende', 'Aprende', 'clases guias aprender lecciones'], ['paleta', 'Paleta', 'mis colores paleta colorimetria estacion'], ['outfits', 'Outfits', 'ideas outfits looks combinaciones'],
  ['ia', 'IA', 'analizar foto inteligencia artificial'], ['armario', 'Armario', 'mi ropa armario closet prendas'], ['test', 'Test', 'test colorimetria estacion descubrir mis colores'],
];
const AJUSTES = [
  ['Ajustes', 'configuracion opciones'], ['Modo oscuro', 'tema oscuro noche negro claro'], ['Tamaño de la letra', 'letra grande pequena texto'],
  ['Tu muñeco', 'muneco piel pelo barba cuerpo lentes estatura'], ['Perfiles', 'otra persona perfil cuenta familia'], ['Idioma', 'ingles english idioma espanol'],
  ['Aviso de la mañana', 'notificacion aviso hora recordatorio'], ['Copia de seguridad automática', 'respaldo copia carpeta drive'], ['Reportar un problema', 'error falla bug problema'],
];
const MAS_GUIAS = { frio: 'frio capas invierno nieve abrigo termica', calor: 'calor verano sudor', lluvia: 'lluvia paraguas impermeable mojado', codigos: 'codigo vestimenta formal cocktail business casual boda', errores: 'errores comunes', trabajo: 'trabajo afuera frio uniforme', trucos: 'trucos estilo corbata nudo cordones doblar', manchas: 'manchas quitar vino grasa sangre', cuerpo: 'cuerpo tipo de cuerpo', organizar: 'organizar closet doblar', online: 'comprar internet online tallas', planchar: 'planchar plancha arrugas camisa vapor', arreglos: 'coser boton ruedo cierre bolitas arreglar', zapatos: 'zapatos lustrar sal tenis blancos gamuza botas' };
export function indice(prendas) {
  const l = [];
  FUNCIONES.forEach(([ic, t, sec]) => l.push({ g: 'Funciones', ic, t, sub: 'Armario › ' + sec, extra: (SIN[t] || '') + ' ' + sec, a: { tipo: 'funcion', t, tab: 'armario' } }));
  LECCIONES.forEach((L, i) => l.push({ g: 'Clases', ic: 'aprende', t: `Clase ${i + 1}: ${L.titulo}`, sub: 'Aprende › Clases', extra: (L.nino || '') + ' ' + (L.pasos || []).join(' '), a: { tipo: 'clase', i, tab: 'aprende' } }));
  [...GUIAS, ...GUIAS_PRACTICAS].forEach(([k, n]) => l.push({ g: 'Guías', ic: 'aprende', t: n, sub: 'Aprende › Guías y trucos', extra: MAS_GUIAS[k] || '', a: { tipo: 'guia', k, tab: 'aprende' } }));
  AJUSTE.forEach((x) => l.push({ g: 'Guías', ic: 'aprende', t: 'Cómo te debe quedar: ' + x.prenda, sub: 'Aprende › Cómo te debe quedar', extra: (x.puntos || []).join(' ') + ' talla queda ajuste', a: { tipo: 'seccion', s: 'ajuste', tab: 'aprende' } }));
  CUIDADO.forEach((x) => l.push({ g: 'Guías', ic: 'aprende', t: 'Cuidado: ' + x.t, sub: 'Aprende › Cuidado de la ropa', extra: (x.pasos || []).join(' ') + ' lavar cuidar', a: { tipo: 'seccion', s: 'cuidado', tab: 'aprende' } }));
  prendas.forEach((x) => l.push({ g: 'Tu ropa', it: x, t: x.nombre || nombreTipo(tipoDe(x)), sub: [nombreTipo(tipoDe(x)), x.color, x.marca].filter(Boolean).join(' · '), extra: [tipoDe(x), x.color, x.cat, x.marca, x.tela, x.estampado, (x.colores || []).map((c) => c.name).join(' ')].filter(Boolean).join(' '), a: { tipo: 'prenda', id: x.id, tab: 'armario' } }));
  PESTANAS.forEach(([k, n, e]) => l.push({ g: 'Pestañas', ic: k, t: n, sub: 'Pestaña de abajo', extra: e, a: { tipo: 'tab', tab: k } }));
  AJUSTES.forEach(([n, e]) => l.push({ g: 'Ajustes', ic: 'ajustes', t: n, sub: 'Ajustes', extra: e, a: { tipo: 'ajustes' } }));
  l.push({ g: 'Ajustes', ic: 'logros', t: 'Logros', sub: 'Tus logros y medallas', extra: 'medallas premios logros puntos', a: { tipo: 'logros' } });
  return l.map((x) => ({ ...x, nt: norm(x.t), todo: norm(x.t + ' ' + x.sub + ' ' + x.extra) }));
}
export function buscarTodo(q, idx) {
  const ps = norm(q).split(/\s+/).filter(Boolean);
  if (!ps.length) return [];
  const out = [];
  idx.forEach((x) => {
    const ws = x.todo.split(/\s+/);
    const casa = (p) => x.todo.includes(p) || (p.length >= 4 && ws.some((w) => w.startsWith(p.slice(0, Math.max(4, p.length - 2)))));
    if (!ps.every(casa)) return;
    let s = 0;
    ps.forEach((p) => { if (x.nt.startsWith(p)) s += 6; else if (x.nt.split(/\s+/).some((w) => w.startsWith(p))) s += 5; else if (x.nt.includes(p)) s += 4; else if (norm(x.sub).includes(p)) s += 2; else s += 1; });
    if (x.g === 'Funciones') s += 0.5;
    out.push({ ...x, s });
  });
  return out.sort((a, b) => b.s - a.s);
}
const ORDEN_G = ['Funciones', 'Tu ropa', 'Guías', 'Clases', 'Pestañas', 'Ajustes'];
const SUGERIDAS = ['mancha', 'barbero', 'corbata', 'frío', 'tallas', 'piel', 'boda', 'planchar', 'jeans', 'rebajas'];

// ---------- La pantalla del buscador ----------
export function BuscadorGlobal({ visible, onClose, onAccion }) {
  const [q, setQ] = useState('');
  const [prendas, setPrendas] = useState([]);
  const [recientes, setRecientes] = useState([]);
  const entrada = useRef(null);
  const sube = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!visible) return;
    setQ('');
    leerArmario().then(setPrendas).catch(() => {});
    leer('buscar:recientes', []).then(setRecientes);
    sube.setValue(0);
    Animated.timing(sube, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    setTimeout(() => entrada.current && entrada.current.focus(), 350);
  }, [visible]);
  const idx = useMemo(() => indice(prendas), [prendas]);
  const res = useMemo(() => buscarTodo(q, idx), [q, idx]);
  const grupos = ORDEN_G.map((g) => [g, res.filter((x) => x.g === g).slice(0, g === 'Tu ropa' ? 8 : 6)]).filter(([, l]) => l.length);
  const elegir = (x) => {
    Haptics.selectionAsync().catch(() => {});
    if (q.trim()) { const r = [q.trim(), ...recientes.filter((y) => norm(y) !== norm(q))].slice(0, 8); setRecientes(r); guardar('buscar:recientes', r).catch(() => {}); }
    Keyboard.dismiss();
    onAccion(x.a);
  };
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Animated.View style={{ flex: 1, backgroundColor: C.bg, opacity: sube, transform: [{ translateY: sube.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 46, paddingBottom: 10 }}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 16, borderWidth: 1.5, borderColor: C.ink, paddingHorizontal: 12 }}>
            <Icono nombre="buscar" color={C.muted} size={20} />
            <TextInput ref={entrada} value={q} onChangeText={setQ} placeholder="Buscar en toda la app" placeholderTextColor={C.muted} returnKeyType="search" onSubmitEditing={() => res[0] && elegir(res[0])} style={{ flex: 1, paddingVertical: 12, paddingHorizontal: 8, color: C.ink, fontSize: 16 }} />
            {q ? <Press onPress={() => setQ('')}><Text selectable={false} style={{ color: C.muted, fontSize: 20, paddingHorizontal: 4 }}>×</Text></Press> : null}
          </View>
          <Press onPress={onClose}><Text selectable={false} style={{ color: C.ink, fontWeight: '700', fontSize: 15 }}>Cerrar</Text></Press>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}>
          {!q.trim() ? (
            <>
              {recientes.length ? (
                <FadeIn style={{ marginTop: 6 }}>
                  <Text style={T.label}>Buscaste hace poco</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>{recientes.map((r) => <Press key={r} onPress={() => setQ(r)} style={{ paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, backgroundColor: C.chip }}><Text selectable={false} style={{ color: C.ink }}>{r}</Text></Press>)}</View>
                </FadeIn>
              ) : null}
              <FadeIn delay={80} style={{ marginTop: 18 }}>
                <Text style={T.label}>Prueba con</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>{SUGERIDAS.map((r) => <Press key={r} onPress={() => setQ(r)} style={{ paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: C.line, backgroundColor: C.card }}><Text selectable={false} style={{ color: C.ink }}>{r}</Text></Press>)}</View>
              </FadeIn>
              <FadeIn delay={140}><Text style={[T.small, { marginTop: 18 }]}>Busca funciones, clases, guías, prendas de tu armario (por nombre, tipo o color), pestañas y ajustes.</Text></FadeIn>
            </>
          ) : grupos.length ? grupos.map(([g, l], gi) => (
            <View key={g} style={{ marginTop: 14 }}>
              <Text style={T.label}>{g} ({res.filter((x) => x.g === g).length})</Text>
              <View style={[card, { marginTop: 6, paddingHorizontal: 12, paddingVertical: 2 }]}>
                {l.map((x, i) => (
                  <FadeIn key={x.g + x.t + i} delay={Math.min(gi * 3 + i, 14) * 30}>
                    <Press onPress={() => elegir(x)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: i < l.length - 1 ? 1 : 0, borderColor: C.line }}>
                      {x.it ? <MiniFoto it={x.it} w={36} h={42} /> : <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}><Icono nombre={x.ic} color={C.ink} size={19} /></View>}
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: C.ink, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>{x.t}</Text>
                        <Text style={T.small} numberOfLines={1}>{x.sub}</Text>
                      </View>
                      <Text selectable={false} style={{ color: C.muted, fontSize: 18 }}>›</Text>
                    </Press>
                  </FadeIn>
                ))}
              </View>
            </View>
          )) : (
            <FadeIn style={[card, { padding: 16, marginTop: 14, alignItems: 'center' }]}>
              <Text style={T.h3}>No encontré "{q.trim()}"</Text>
              <Text style={[T.small, { textAlign: 'center', marginTop: 4 }]}>Prueba con otra palabra, o pregúntale a tu estilista: ella sabe de todo.</Text>
            </FadeIn>
          )}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}
