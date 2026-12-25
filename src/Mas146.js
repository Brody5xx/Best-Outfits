// 🔍 Buscador de funciones · 📌 Atajos · ☀️ Tu día · 💤 Carga perezosa de pantallas
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Keyboard, Modal, ScrollView, Text as RNText, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Text } from './ui';
import { Icono } from './Iconos';
import { leer, guardar, hoyStr, tipoDe, nombreTipo, KEY_DIARIO } from './armario';
import { estadoLavado, leerLavado } from './cuidado';
import { MiniFoto } from './Nuevas';

const W = Dimensions.get('window').width;
const DIA = 86400000;

// ---------- 💤 Solo monta una pantalla cuando se abre por primera vez (la app abre más rápido) ----------
export function Perezoso({ v, children }) {
  const visto = useRef(false);
  if (v) visto.current = true;
  return visto.current ? children : null;
}

// ---------- 🔍 Palabras extra para encontrar cada función ----------
export const SIN = {
  'Plan de compras': 'que comprar primero comprar plan lista prioridad conviene outfits nuevos',
  'Revisar mis colores': 'color mal colores equivocados medir corregir revisar arreglar',
  'Comprar ropa': 'comprar tienda tiendas links enlaces precio fotos reales amazon uniqlo target',
  '¿Qué abrigo le pongo?': 'abrigo chaqueta capa blazer cardigan parka frio encima cual queda mejor',
  'Armario Inteligente': 'catalogo tienda fotos estudio outfit de hoy por colores combinaciones familias color elegante',
  'Ropa de trabajo': 'uniforme chaleco botas seguridad trabajo capas',
  '¿Cuál me pongo?': 'comparar dos outfits elegir decidir cual mejor',
  '¿Qué llevo puesto?': 'foto outfit marcar usado hoy reconocer camara',
  'Me hicieron un cumplido': 'cumplidos me dijeron guapo bien elogio',
  'Espejo con IA': 'selfie revisar como me veo nota salir',
  'Cuero que combina': 'cinturon zapatos reloj correa negro cafe',
  'Bolso del día': 'mochila llevar paraguas cargador lista',
  'Outfit sorpresa': 'aleatorio random sacudir',
  'Armar a mano': 'crear outfit manual elegir prendas',
  'Recrear un look': 'copiar foto inspiracion instagram pinterest',
  Favoritos: 'guardados colecciones looks',
  'Perfume y cuidado': 'colonia fragancia olor',
  Combinar: 'con que combina prenda',
  'Varias con foto o video': 'agregar muchas prendas camara ia video closet grabar',
  'Día de lavar': 'lavadora ropa sucia cargas blancos oscuros',
  'Quitar una mancha': 'manchas sucio limpiar vino grasa cafe sangre tinta',
  'Uniforme / trabajo': 'ropa de trabajo uniforme',
  Calendario: 'dias usado historial',
  Álbum: 'fotos diario',
  'Tus colores': 'paleta colorimetria colores rueda',
  'Mi progreso': 'estadisticas logros',
  'Ropa que no usas': 'donar vender vieja limpiar armario',
  'Cuánto vale tu armario': 'dinero gastado costo por uso valor precio',
  'Mis mejores outfits': 'ranking top estrellas mejores looks',
  'Colores para fotos': 'videollamada camara fotos',
  Cápsula: 'basicos esenciales minimalista',
  'Mi semana': 'plan semanal lunes',
  'Planear un día': 'apartar outfit fecha',
  Evento: 'boda fiesta ocasion dress code',
  Maleta: 'viaje equipaje empacar',
  'Preparar un evento': 'entrevista boda cita cuenta regresiva preparar',
  'Viaje en avión': 'aeropuerto vuelo tsa liquidos maleta de mano',
  'Mi calendario': 'agenda eventos',
  'Modo tienda': 'comprar tienda shopping',
  'Lector de color': 'color camara escanear nombre del color',
  Presupuesto: 'gasto dinero limite mes',
  'Revisión en el probador': 'talla queda bien probar probador',
  'Lo que me falta': 'comprar falta necesito',
  '¿Lo compro?': 'comprar vale la pena combina',
  'Lista de deseos': 'quiero comprar deseos wishlist',
  'Mis tallas': 'talla marca medidas',
  'Convertir tallas': 'talla europea usa mexico zapatos conversor',
  Recibos: 'devolver garantia ticket recibo',
  '¿Es de buena calidad?': 'calidad etiqueta tela costuras',
  'Calendario de rebajas': 'ofertas descuentos black friday rebajas',
  'Inglés para comprar': 'ingles frases palabras tienda pronunciacion',
  'Barba y corte': 'barberia pelo corte cara forma barba',
  'Piel y afeitado': 'piel cara granos nariz puntos negros crema rutina afeitar afeitado',
  Barbero: 'barberia peluqueria corte cuando toca recortar fotos',
  'Gafas y gorras': 'lentes gafas sol gorra gorro sombrero',
  'Muñeco con mi cara': 'muneco avatar parecido selfie',
  'Arreglo de pies a cabeza': 'unas cejas nariz pelos dientes olor arreglo',
  'Tu día': 'hoy resumen manana',
};
export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!]/g, '').trim();
export function buscarFunciones(q, secciones) {
  const palabras = norm(q).split(/\s+/).filter(Boolean);
  if (!palabras.length) return [];
  const out = [];
  secciones.forEach((S) => S.l.forEach(([ic, t, fn]) => {
    const nt = norm(t), extra = norm(SIN[t] || ''), todo = nt + ' ' + extra + ' ' + norm(S.t);
    const ws = todo.split(/\s+/);
    // Acepta plurales y variantes: "manchas" encuentra "mancha", "barbería" encuentra "barbero"
    const casa = (p) => todo.includes(p) || (p.length >= 4 && ws.some((w) => w.startsWith(p.slice(0, Math.max(4, p.length - 2)))));
    if (!palabras.every(casa)) return;
    let s = 0;
    palabras.forEach((p) => { if (nt.startsWith(p)) s += 5; else if (nt.split(/\s+/).some((w) => w.startsWith(p))) s += 4; else if (nt.includes(p)) s += 3; else s += 1; });
    out.push({ ic, t, fn, sec: S.t, s });
  }));
  return out.filter((x, i, l) => l.findIndex((y) => y.t === x.t) === i).sort((a, b) => b.s - a.s).slice(0, 12);
}

// ---------- Tarjetita de función ----------
function Mosaico({ ic, t, sub, onPress, onLongPress, fijo, ancho }) {
  return (
    <Press onPress={onPress} onLongPress={onLongPress} style={{ width: ancho, paddingVertical: 12, borderRadius: 14, backgroundColor: C.bg, borderWidth: 1, borderColor: fijo ? C.accent : C.line, alignItems: 'center', gap: 6 }}>
      {/^[a-z]/.test(ic) ? <Icono nombre={ic} color={C.ink} size={24} /> : <RNText style={{ fontSize: 21 }}>{ic}</RNText>}
      <Text selectable={false} style={{ fontSize: 12, color: C.ink, textAlign: 'center', fontWeight: '600' }} numberOfLines={2}>{t}</Text>
      {sub ? <Text selectable={false} style={{ fontSize: 10, color: C.muted }}>{sub}</Text> : null}
      {fijo ? <View style={{ position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: 4, backgroundColor: C.accent }} /> : null}
    </Press>
  );
}

// ---------- 🗂️ Menú con buscador y atajos ----------
export function MenuConBuscador({ secciones }) {
  const [sec, setSec] = useState(0);
  const [q, setQ] = useState('');
  const [uso, setUso] = useState({});
  const [fijos, setFijos] = useState([]);
  const [recientes, setRecientes] = useState([]);
  const [aviso, setAviso] = useState('');
  const anim = useRef(new Animated.Value(1)).current;
  const lupa = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    leer('menu:seccion', 0).then((v) => { if (v < secciones.length) setSec(v); });
    leer('menu:uso', {}).then(setUso); leer('menu:fijos', []).then(setFijos); leer('menu:busquedas', []).then(setRecientes);
  }, []);
  useEffect(() => { Animated.timing(lupa, { toValue: q ? 1 : 0, duration: 200, useNativeDriver: false }).start(); }, [!!q]);
  const todos = useMemo(() => { const m = {}; secciones.forEach((S) => S.l.forEach(([ic, t, fn]) => { if (!m[t]) m[t] = { ic, t, fn, sec: S.t }; })); return m; }, [secciones]);
  const abrir = (t, fn) => {
    const n = { ...uso, [t]: (uso[t] || 0) + 1 }; setUso(n); guardar('menu:uso', n).catch(() => {});
    if (q.trim()) { const r = [q.trim(), ...recientes.filter((x) => norm(x) !== norm(q))].slice(0, 6); setRecientes(r); guardar('menu:busquedas', r).catch(() => {}); setQ(''); Keyboard.dismiss(); }
    fn();
  };
  const fijar = (t) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const n = fijos.includes(t) ? fijos.filter((x) => x !== t) : [t, ...fijos].slice(0, 9);
    setFijos(n); guardar('menu:fijos', n).catch(() => {});
    setAviso(fijos.includes(t) ? `Quitaste "${t}" de tus atajos.` : `"${t}" está en tus atajos.`);
    setTimeout(() => setAviso(''), 2500);
  };
  const elegir = (i) => {
    if (i === sec) return;
    Haptics.selectionAsync().catch(() => {});
    Animated.timing(anim, { toValue: 0, duration: 110, useNativeDriver: true }).start(() => { setSec(i); guardar('menu:seccion', i).catch(() => {}); Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 6 }).start(); });
  };
  const res = useMemo(() => buscarFunciones(q, secciones), [q, secciones]);
  const masUsados = Object.entries(uso).filter(([t, n]) => n >= 2 && todos[t] && !fijos.includes(t)).sort((a, b) => b[1] - a[1]).map(([t]) => t);
  const atajos = [...fijos.filter((t) => todos[t]), ...masUsados].slice(0, 8);
  const S = secciones[sec] || secciones[0];
  const ancho = Math.floor((W - 40 - 24 - 20) / 3);
  return (
    <FadeIn delay={100} style={[card, { padding: 12, marginTop: 14 }]}>
      {/* Buscador */}
      <Animated.View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.bg, borderRadius: 14, borderWidth: 1.5, borderColor: lupa.interpolate({ inputRange: [0, 1], outputRange: [C.line, C.ink] }), paddingHorizontal: 12, marginBottom: 10 }}>
        <Icono nombre="buscar" color={C.muted} size={18} />
        <TextInput value={q} onChangeText={setQ} placeholder="Buscar: mancha, barbero, tallas…" placeholderTextColor={C.muted} returnKeyType="search" onSubmitEditing={() => res[0] && abrir(res[0].t, res[0].fn)} style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 8, color: C.ink, fontSize: 15 }} />
        {q ? <Press onPress={() => setQ('')}><Text selectable={false} style={{ color: C.muted, fontSize: 18, paddingHorizontal: 4 }}>×</Text></Press> : null}
      </Animated.View>
      {q.trim() ? (
        <View>
          {res.length ? (
            <>
              <Text style={[T.small, { marginBottom: 6 }]}>{res.length} {res.length === 1 ? 'resultado' : 'resultados'}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {res.map((x, i) => <FadeIn key={x.t} delay={i * 35}><Mosaico ic={x.ic} t={x.t} sub={x.sec} ancho={ancho} fijo={fijos.includes(x.t)} onPress={() => abrir(x.t, x.fn)} onLongPress={() => fijar(x.t)} /></FadeIn>)}
              </View>
            </>
          ) : <Text style={[T.body, { paddingVertical: 10, textAlign: 'center' }]}>No encontré "{q.trim()}". Prueba con otra palabra.</Text>}
        </View>
      ) : (
        <>
          {atajos.length ? (
            <View style={{ marginBottom: 10 }}>
              <Text style={[T.label, { marginBottom: 6 }]}>Tus atajos</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {atajos.map((t, i) => <FadeIn key={t} delay={i * 40}><Mosaico ic={todos[t].ic} t={t} ancho={ancho * 0.86} fijo={fijos.includes(t)} onPress={() => abrir(t, todos[t].fn)} onLongPress={() => fijar(t)} /></FadeIn>)}
              </ScrollView>
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', backgroundColor: C.chip, borderRadius: 14, padding: 3 }}>
            {secciones.map((x, i) => (
              <Press key={x.k} onPress={() => elegir(i)} style={{ flex: 1, paddingVertical: 8, borderRadius: 11, alignItems: 'center', backgroundColor: i === sec ? C.ink : 'transparent' }}>
                <Text selectable={false} numberOfLines={1} style={{ fontSize: 12.5, fontWeight: '700', color: i === sec ? C.bg : C.ink }}>{x.t}</Text>
              </Press>
            ))}
          </View>
          <Animated.View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12, opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
            {S.l.map(([ic, t, fn]) => <Mosaico key={t} ic={ic} t={t} ancho={ancho} fijo={fijos.includes(t)} onPress={() => abrir(t, fn)} onLongPress={() => fijar(t)} />)}
          </Animated.View>
          <Text style={[T.small, { marginTop: 10, textAlign: 'center' }]}>Deja presionada una función para ponerla en tus atajos.</Text>
          {recientes.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: 6, gap: 6 }}>
              <Text style={T.small}>Buscaste:</Text>
              {recientes.slice(0, 4).map((r) => <Press key={r} onPress={() => setQ(r)} style={{ paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999, backgroundColor: C.chip }}><Text selectable={false} style={{ fontSize: 12, color: C.ink }}>{r}</Text></Press>)}
            </View>
          ) : null}
        </>
      )}
      {aviso ? <FadeIn key={aviso} style={{ marginTop: 8, padding: 8, borderRadius: 10, backgroundColor: C.ink }}><Text style={{ color: C.bg, textAlign: 'center', fontSize: 13 }}>{aviso}</Text></FadeIn> : null}
    </FadeIn>
  );
}

// ---------- ☀️ Tu día ----------
function saludo() { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; }
function Fila({ ic, t, d, color, onPress, i, children }) {
  return (
    <FadeIn delay={80 + i * 70}>
      <Press onPress={onPress} style={[card, { padding: 14, marginTop: 10, flexDirection: 'row', gap: 14, alignItems: 'center' }]}>
        <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}><Icono nombre={ic} size={22} color={color || C.ink} /></View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: C.ink, fontWeight: '800', fontSize: 15 }}>{t}</Text>
          {d ? <Text style={[T.small, color ? { color } : null]}>{d}</Text> : null}
          {children}
        </View>
        {onPress ? <Text selectable={false} style={{ color: C.muted, fontSize: 20 }}>›</Text> : null}
      </Press>
    </FadeIn>
  );
}
export function TuDia({ visible, onClose, items, onAbrir }) {
  const [d, setD] = useState(null);
  const sol = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!visible) return;
    Animated.loop(Animated.timing(sol, { toValue: 1, duration: 6000, easing: Easing.linear, useNativeDriver: true })).start();
    (async () => {
      const hoy = hoyStr();
      const [clima, diario, planes, bolso, piel, barb, evs, arreglo, lavado] = await Promise.all([
        leer('clima:ultimo', null).catch(() => null), leer(KEY_DIARIO, []), leer('planes:lista', []), leer('bolso:' + hoy, null), leer('piel:hecho', {}),
        leer('barbero:datos', null), leer('prep:eventos', []), leer('arreglo:hechos', {}), leerLavado().catch(() => ({})),
      ]);
      const byId = Object.fromEntries(items.map((x) => [x.id, x]));
      const usado = diario.find((x) => x.fecha === hoy);
      const plan = planes.find((p) => p.fecha === hoy);
      const outfit = (usado || plan) ? (usado || plan).ids.map((id) => byId[id]).filter(Boolean) : null;
      const pielN = Object.values(piel[hoy] || {}).filter(Boolean).length;
      let barbero = null;
      if (barb && barb.ultimo) barbero = barb.cada - Math.floor((Date.now() - barb.ultimo) / DIA);
      let barba = null;
      if (barb && barb.barba && barb.ultimoB) barba = barb.cadaB - Math.floor((Date.now() - barb.ultimoB) / DIA);
      const prox = evs.filter((e) => e.fecha > Date.now() - DIA).map((e) => ({ ...e, dias: Math.round((new Date(e.fecha).setHours(12) - new Date().setHours(12, 0, 0, 0)) / DIA) })).filter((e) => e.dias <= 14).sort((a, b) => a.dias - b.dias);
      const devolver = items.filter((x) => x.compraFecha && x.devolverDias).map((x) => ({ x, d: Math.ceil((x.compraFecha + x.devolverDias * DIA - Date.now()) / DIA) })).filter((o) => o.d >= 0 && o.d <= 5);
      let lavar = 0;
      try { lavar = estadoLavado(items, diario, lavado).filter((e) => e && e.toca).length; } catch (e) {}
      const ARR = { cejas: 14, nariz: 10, orejas: 21, 'unas-manos': 7, 'unas-pies': 18, pies: 7, nuca: 7 };
      const arrToca = Object.entries(ARR).filter(([k, c]) => !arreglo[k] || (Date.now() - arreglo[k]) / DIA >= c).length;
      setD({ clima: clima && Date.now() - (clima.fecha || 0) < 18 * 3600000 ? clima : null, outfit, usado: !!usado, bolso, pielN, barbero, barba, prox, devolver, lavar, arrToca });
    })();
    return () => sol.stopAnimation();
  }, [visible]);
  const fecha = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  const ir = (k) => onAbrir && onAbrir(k);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14 }}>
          <View style={{ flex: 1 }}>
            <Text style={T.h1}>{saludo()}</Text>
            <Text style={[T.body, { textTransform: 'capitalize' }]}>{fecha}</Text>
          </View>
          <Animated.View style={{ transform: [{ rotate: sol.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}><Icono nombre="sol" size={40} color={C.accent} /></Animated.View>
        </FadeIn>
        {!d ? null : (
          <>
            {d.clima ? (
              <FadeIn delay={60} style={[card, { padding: 16, marginTop: 14 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                  <Text style={{ fontSize: 40, fontWeight: '800', color: C.ink }}>{d.clima.sens ?? d.clima.temp}°</Text>
                  <Text style={T.body}>sensación · máxima {d.clima.max}°</Text>
                </View>
                <Text style={T.small}>{[d.clima.lluvia ? 'Puede llover: lleva paraguas' : null, d.clima.nieve ? 'Hay nieve: botas impermeables' : null, (d.clima.sens ?? d.clima.temp) < 5 ? 'Mucho frío: capas, gorro y guantes' : null, d.clima.cambio >= 7 ? `La temperatura cambia ${d.clima.cambio}° en el día: lleva una capa extra` : null].filter(Boolean).join(' · ') || 'Buen día para salir.'}</Text>
              </FadeIn>
            ) : <Fila i={0} ic="sol" t="El clima de hoy" d='Abre "Vísteme" para que busque el clima.' onPress={() => ir('visteme')} />}
            <Fila i={1} ic="camisa" t={d.outfit ? (d.usado ? 'Tu outfit de hoy' : 'Tienes un outfit apartado para hoy') : 'Todavía no eliges tu outfit'} d={d.outfit ? null : 'Toca para usar Vísteme.'} onPress={() => ir(d.outfit ? null : 'visteme')}>
              {d.outfit ? <View style={{ flexDirection: 'row', gap: 4, marginTop: 6 }}>{d.outfit.slice(0, 5).map((x) => <MiniFoto key={x.id} it={x} w={38} h={44} />)}</View> : null}
            </Fila>
            <Fila i={2} ic="bolso" t="Bolso del día" d={d.bolso ? `${Object.values(d.bolso.hecho || {}).filter(Boolean).length} cosas listas` : 'Revisa qué llevar hoy.'} onPress={() => ir('bolso')} />
            <Fila i={3} ic="piel" t="Tu rutina de piel" d={d.pielN ? `Hoy llevas ${d.pielN} ${d.pielN === 1 ? 'paso' : 'pasos'}` : 'Todavía no la marcas hoy.'} onPress={() => ir('piel')} />
            {d.barbero != null && d.barbero <= 3 ? <Fila i={4} ic="barbero" t={d.barbero <= 0 ? 'Ya toca ir al barbero' : `Barbero en ${d.barbero} ${d.barbero === 1 ? 'día' : 'días'}`} color={d.barbero <= 0 ? C.bad : C.accent} onPress={() => ir('barbero')} /> : null}
            {d.barba != null && d.barba <= 0 ? <Fila i={5} ic="barba" t="Toca recortar la barba" color={C.accent} onPress={() => ir('barbero')} /> : null}
            {d.prox.map((e, j) => <Fila key={e.id} i={6 + j} ic="prep" t={e.dias <= 0 ? `Hoy: ${e.nombre}` : `${e.nombre} en ${e.dias} ${e.dias === 1 ? 'día' : 'días'}`} d="Mira lo que toca hacer hoy." color={e.dias <= 2 ? C.accent : null} onPress={() => ir('prep')} />)}
            {d.devolver.map((o, j) => <Fila key={o.x.id} i={8 + j} ic="recibo" t={o.d === 0 ? 'Último día para devolver' : `${o.d} ${o.d === 1 ? 'día' : 'días'} para devolver`} d={o.x.nombre || nombreTipo(tipoDe(o.x))} color={C.bad} onPress={() => ir('recibos')} />)}
            {d.lavar ? <Fila i={10} ic="lavar" t={`${d.lavar} ${d.lavar === 1 ? 'prenda necesita' : 'prendas necesitan'} lavarse`} d="Mira cómo separarlas en cargas." onPress={() => ir('lavar')} /> : null}
            {d.arrToca >= 3 ? <Fila i={11} ic="arreglo" t="Arreglo personal" d={`${d.arrToca} cosas ya tocan (uñas, cejas…).`} onPress={() => ir('arreglo')} /> : null}
          </>
        )}
      </ScrollView>
    </Modal>
  );
}
