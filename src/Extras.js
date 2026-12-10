// Ajustes (modo oscuro, aviso de la mañana, IA), pantalla de logros y aviso animado de logro ganado
import React, { useEffect, useRef, useState } from 'react';
import { Icono } from './Iconos';
import { Alert, Animated, Modal, Platform, ScrollView, Share, Switch, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Chip, Button, Text , setEscalaLetra, escalaLetra } from './ui';
import { LOGROS, estado, alGanar } from './logros';
import ClaveIA from './ClaveIA';
import { setPerfilMuneco, getPerfilMuneco } from './dibujos';
import { Muneco } from './ui';
import { leerYo, guardarYo, OPCIONES_YO, trabajoDe } from './yo';
import { evitarReservadas, K_PLANES } from './Nuevas';
import { ocTrabajo } from './RopaTrabajo';
import { reiniciarGuias, ReportarProblema } from './Ayudas';
import { setLatitud } from './armario';
import { esMujer } from './estado';
import { tipDelDia } from './Mas';
import { nombreEstilista } from './yo';
import { pronosticoDias, eventosDelDia, eventos, ocasionDe, hora, agendaActiva, conectarAgenda, desconectarAgenda } from './agenda';
import { leerPerfil } from './perfil';
import { ESTACIONES } from './estaciones';
import { MiColorimetria } from './Bienvenida';
import { bloqueoActivo, activarBloqueo } from './Candado';
import { getIdioma, setIdioma } from './idioma';
import { listaPerfiles, perfilActivo, cambiarPerfil, crearPerfil, borrarPerfil, renombrarPerfil, asegurarLista } from './perfiles';
import { elegirCarpeta, carpetaCopia, quitarCarpeta, copiaAutomatica, ultimaCopia, exportarTodo } from './respaldo';
import { leerArmario, leer, guardar, KEY_DIARIO, queMePongo, hoyStr } from './armario';
import { estadoLavado, leerLavado } from './cuidado';

const K_AJ = 'ajustes';
export async function leerAjustes() {
  try { return JSON.parse((await AsyncStorage.getItem(K_AJ)) || '{}'); } catch (e) { return {}; }
}
export async function guardarAjustes(a) { await AsyncStorage.setItem(K_AJ, JSON.stringify(a)); }

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

const HORAS = [null, 6, 6.5, 7, 7.5, 8, 9];
const horaTxt = (h) => { if (h == null) return 'Apagado'; const H = Math.floor(h); return `${H > 12 ? H - 12 : H}:${h % 1 ? '30' : '00'} ${H >= 12 ? 'p. m.' : 'a. m.'}`; };

const nombreP = (p) => (p.nombre || p.color || p.cat || '').trim();
// Arma el outfit de cada día de la próxima semana y programa un aviso por día con el outfit escrito
const COLOR_PELO = [[null, 'Negro'], ['#3B2417', 'Castaño oscuro'], ['#6B4426', 'Castaño'], ['#A9794A', 'Castaño claro'], ['#D8B36A', 'Rubio'], ['#9A4A26', 'Pelirrojo'], ['#9A9A9A', 'Canoso']];
const LENTES = [[null, 'Sin lentes'], ['redondos', 'Redondos'], ['cuadrados', 'Cuadrados']];
const ESTATURAS = [['bajo', 'Bajo'], [null, 'Mediano'], ['alto', 'Alto']];
export async function programarAviso(h) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const conAgenda = await agendaActiva();
  const noche = (await leer(K_AJ, {}).catch(() => ({})))?.noche ?? null;
  if (h == null && !conAgenda && noche == null) return true;
  const p = await Notifications.requestPermissionsAsync();
  if (!p.granted) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('manana', { name: 'Outfit de la mañana', importance: Notifications.AndroidImportance.DEFAULT });
  }
  const items = await leerArmario().catch(() => []);
  const diario = await leer(KEY_DIARIO, []).catch(() => []);
  const lav = await leerLavado().catch(() => ({}));
  const sucios = new Set(estadoLavado(items, diario, lav).filter((x) => x.toca && !x.zapato).map((x) => x.it.id));
  const limpios = items.filter((x) => !sucios.has(x.id));
  const ahora = new Date();
  // 🌡️ pronóstico de la semana con tu última ubicación
  let pron = {};
  try { const u = await leer('clima:ultimo', null); if (u && u.la != null) setLatitud(u.la); if (u && u.la != null) pron = await pronosticoDias(u.la, u.lo, 9); } catch (e) {}
  const pDe = (f) => pron[hoyStr(f)] || null;
  const evitar = evitarReservadas(await leer(K_PLANES, []).catch(() => []));
  let n = 0;
  for (let d = 0; d < 8 && n < 7 && h != null; d++) {
    const f = new Date(ahora); f.setDate(f.getDate() + d); f.setHours(Math.floor(h), h % 1 ? 30 : 0, 0, 0);
    if (f <= ahora) continue;
    let body = 'Toca para ver el outfit de hoy según el clima y tu armario.';
    const yo = await leerYo().catch(() => ({}));
    const tr = trabajoDe(f, yo);
    const evs = await eventosDelDia(f).catch(() => []);
    const ev = evs.find((e) => ocasionDe(e.titulo)) || evs[0];
    const ocEv = ev ? ocasionDe(ev.titulo) : null;
    try {
      const conUni = tr.trabaja && limpios.some((x) => x.trabajo);
      const oc = ocEv && !tr.trabaja ? ocEv.oc : conUni ? ocTrabajo(yo) : tr.trabaja ? tr.ocasion : 'casual';
      const pd = pDe(f);
      const o = limpios.length >= 3 && oc ? queMePongo(limpios, oc, null, evitar, diario, { temp: pd?.sens ?? null, lluvia: !!pd?.lluvia, nieve: !!pd?.nieve, fecha: f, trabajo: conUni }) : null;
      if (o) {
        o.piezas.forEach((x) => { evitar[x.id] = (evitar[x.id] || 0) + 1; });
        body = `${pd ? `🌡️ ${pd.min}°–${pd.max}°${pd.lluvia ? ' ☔' : ''} · ` : ''}${ev ? '📅 ' + (ev.todoElDia ? '' : hora(ev.inicio) + ' ') + ev.titulo + ' → ' : ''}${tr.trabaja ? (tr.uniforme && !conUni ? '💼 Trabajas con uniforme. Para ir y volver: ' : '💼 Para el trabajo: ') : '👔 '}${o.piezas.map(nombreP).filter(Boolean).join(' + ')}\n🧦 ${o.rev.medias?.titulo || ''} · Nota ${o.rev.nota}/10`;
      } else if (tr.trabaja && !oc) body = `💼 Hoy trabajas${tr.entrada ? ' a las ' + tr.entrada : ''}. ¡Que tengas un gran día!`;
    } catch (e) {}
    await Notifications.scheduleNotificationAsync({
      content: { title: `${f.getDay() === 1 ? '☀️ ¡Buen lunes' : '☀️ ¡Buenos días'}${yo.nombre ? ', ' + yo.nombre.split(' ')[0] : ''}! · ${nombreEstilista()}`, body: body + `\n💡 ${tipDelDia(f)}`, data: { ir: 'armario' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: f, channelId: 'manana' },
    });
    n += 1;
  }
  // 🌙 Rutina de la noche: el outfit de MAÑANA listo desde la noche anterior
  if (noche != null) {
    const yoN = await leerYo().catch(() => ({}));
    const evitarN = evitarReservadas(await leer(K_PLANES, []).catch(() => []));
    for (let d = 0; d < 7; d++) {
      const f = new Date(ahora); f.setDate(f.getDate() + d); f.setHours(Math.floor(noche), noche % 1 ? 30 : 0, 0, 0);
      if (f <= ahora) continue;
      const man = new Date(f); man.setDate(man.getDate() + 1);
      const pd = pDe(man);
      const tr = trabajoDe(man, yoN);
      let body = 'Toca para dejar listo tu outfit de mañana.';
      try {
        const conUni = tr.trabaja && limpios.some((x) => x.trabajo);
        const oc = conUni ? ocTrabajo(yoN) : tr.trabaja ? tr.ocasion : 'casual';
        const o = limpios.length >= 3 && oc ? queMePongo(limpios, oc, null, evitarN, diario, { temp: pd?.sens ?? null, lluvia: !!pd?.lluvia, nieve: !!pd?.nieve, fecha: man, trabajo: conUni }) : null;
        if (o) {
          o.piezas.forEach((x) => { evitarN[x.id] = (evitarN[x.id] || 0) + 1; });
          body = `${pd ? `Mañana hace ${pd.sens ?? pd.min}°${pd.nieve ? ' y va a nevar' : pd.lluvia ? ' y va a llover' : ''}: te dejé listo este outfit. ` : 'Te dejé listo el outfit de mañana. '}${tr.trabaja ? (tr.uniforme && !conUni ? 'Trabajas con uniforme. Para ir y volver: ' : conUni ? 'Para el trabajo, con tu ropa de trabajo: ' : 'Para el trabajo: ') : ''}${o.piezas.map(nombreP).filter(Boolean).join(' + ')}.`;
        }
      } catch (e) {}
      await Notifications.scheduleNotificationAsync({
        content: { title: `Tu outfit de mañana · ${nombreEstilista()}`, body, data: { ir: 'armario' } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: f, channelId: 'manana' },
      }).catch(() => {});
    }
  }
  // ⏰ Eventos de tu calendario: aviso 2 días antes (y la noche anterior) con el outfit listo
  if (conAgenda) {
    const a = new Date(); const b = new Date(); b.setDate(b.getDate() + 9);
    const evs = (await eventos(a, b).catch(() => [])).filter((e) => ocasionDe(e.titulo)).slice(0, 6);
    const evitarE = {};
    for (const e of evs) {
      const oc = ocasionDe(e.titulo);
      let txt = '';
      try {
        const pe = pDe(e.inicio);
        const o = limpios.length >= 3 ? queMePongo(items, oc.oc, null, evitarE, diario, { temp: pe?.sens ?? null, lluvia: !!pe?.lluvia }) : null;
        if (o) {
          o.piezas.forEach((x) => { evitarE[x.id] = 1; });
          const lavar = o.piezas.filter((x) => sucios.has(x.id)).map(nombreP);
          txt = `👔 ${o.piezas.map(nombreP).filter(Boolean).join(' + ')}${lavar.length ? `\n🧺 Lava antes: ${lavar.join(', ')}` : ''}`;
        }
      } catch (er) {}
      for (const [diasAntes, hh, titulo] of [[2, h != null ? h : 19, `${oc.i} En 2 días: ${e.titulo}`], [1, 20, `${oc.i} Mañana: ${e.titulo}`]]) {
        const f = new Date(e.inicio); f.setDate(f.getDate() - diasAntes); f.setHours(Math.floor(hh), hh % 1 ? 30 : 0, 0, 0);
        if (f <= ahora) continue;
        await Notifications.scheduleNotificationAsync({
          content: { title: titulo, body: txt || 'Toca para preparar tu outfit con tiempo.', data: { ir: 'armario' } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: f, channelId: 'manana' },
        }).catch(() => {});
      }
    }
  }
  return true;
}

export const ENLACE_APK = 'https://github.com/Brody5xx/Best-Outfits/releases/download/apk/BestOutfits.apk';
export function compartirApp() {
  return Share.share({ message: '👗👔 Te recomiendo Best Outfits: una estilista con IA que con una selfie te dice tus colores (tu paleta) y te arma outfits con tu propia ropa. Es gratis para Android. Descárgala aquí:\n' + ENLACE_APK + '\n\nCuando la abras: toca "Instalar" (si te pide permiso, activa "Permitir de esta fuente").\nSi tu teléfono es muy viejo y no se instala, usa esta: ' + ENLACE_APK.replace('BestOutfits.apk', 'BestOutfits-telefonos-viejos.apk') });
}
export function Ajustes({ visible, onClose, onTema, onPerfil, onCambiarPerfil }) {
  const [a, setA] = useState({});
  const [color, setColor] = useState(false);
  const cambioPerfil = useRef(false);
  const [perfilTxt, setPerfilTxt] = useState('');
  useEffect(() => { if (visible) leerPerfil().then((p) => setPerfilTxt(p ? `${(ESTACIONES[p.estacion] || {}).nombre || ''} · ${p.genero === 'mujer' ? 'Mujer' : 'Hombre'}` : '')); }, [visible, color]);
  const [msg, setMsg] = useState('');
  useEffect(() => { if (visible) { leerAjustes().then(setA); setMsg(''); } }, [visible]);

  const cambiar = async (k, v) => {
    const n = { ...a, [k]: v };
    setA(n);
    await guardarAjustes(n);
    Haptics.selectionAsync().catch(() => {});
    if (k === 'oscuro') onTema(v);
    if (k === 'perfil') { setPerfilMuneco(v); onTema(n.oscuro); }
    if (k === 'noche') {
      const ok = await programarAviso(n.aviso ?? null).catch(() => false);
      setMsg(ok ? (v == null ? 'Rutina de la noche apagada.' : `Listo: cada noche a las ${horaTxt(v)} te mando el outfit de mañana.`) : 'Necesito permiso para mandarte notificaciones.');
    }
    if (k === 'aviso') {
      const ok = await programarAviso(v).catch(() => false);
      setMsg(ok ? (v == null ? 'Aviso apagado.' : `Listo: te aviso todos los días a las ${horaTxt(v)}`) : 'Necesito permiso para mandarte notificaciones.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 320 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <Text style={[T.h1, { marginTop: 14 }]}>⚙️ Ajustes</Text>
        <Perfiles visible={visible} onCambiar={(desde) => { onClose(); setTimeout(() => onCambiarPerfil && onCambiarPerfil(desde), 250); }} />
        <Press onPress={() => setColor(true)} style={[card, { padding: 16, marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
          <Icono nombre="paleta" color={C.ink} size={28} />
          <View style={{ flex: 1 }}>
            <Text selectable={false} style={T.h3}>Mi colorimetría</Text>
            <Text selectable={false} style={T.small}>{perfilTxt || 'Tu estación y cómo te visto'} · Toca para cambiar o repetir el análisis</Text>
          </View>
          <Text style={{ color: C.muted, fontSize: 20 }}>›</Text>
        </Press>
        <Press onPress={() => compartirApp().catch(() => {})} style={[card, { padding: 16, marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.panel, borderColor: C.panel }]}>
          <Icono nombre="compartir" color={C.ink} size={28} />
          <View style={{ flex: 1 }}>
            <Text selectable={false} style={[T.h3, { color: C.panelText }]}>Comparte Best Outfits</Text>
            <Text selectable={false} style={{ color: C.panelMuted, fontSize: 13 }}>Mándale la app a quien quieras. Cada persona hace su propio análisis con una selfie.</Text>
          </View>
        </Press>
        <SeguridadIdioma visible={visible} />
        <MiColorimetria visible={color} onClose={() => { setColor(false); if (cambioPerfil.current) { cambioPerfil.current = false; onPerfil && setTimeout(onPerfil, 50); } }} onCambio={() => { cambioPerfil.current = true; }} />

        <View style={[card, { padding: 16, marginTop: 16, flexDirection: 'row', alignItems: 'center' }]}>
          <View style={{ flex: 1 }}>
            <Text style={T.h3}>🌙 Modo oscuro</Text>
            <Text style={T.small}>Colores oscuros para usarla de noche.</Text>
          </View>
          <Switch value={!!a.oscuro} onValueChange={(v) => cambiar('oscuro', v)} trackColor={{ true: C.accent }} />
        </View>

        <CopiaAuto visible={visible} />
        <SobreTi visible={visible} />

        <View style={[card, { padding: 16, marginTop: 14 }]}>
          <Text style={T.h3}>🧍 Tu muñeco</Text>
          <Text style={[T.small, { marginBottom: 8 }]}>Hazlo parecido a ti: aparece en todos los outfits.</Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ backgroundColor: C.bg, borderRadius: 14, padding: 6 }}>
              <Muneco ropa={{ arriba: { tipo: 'camiseta', hex: '#1B2A4A' }, abajo: { tipo: 'chino', hex: '#C8B38A' }, zapatos: { tipo: 'tenis', hex: '#FFFFFF' } }} height={170} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={T.label}>Piel</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                {['#F6D7BE', '#F1C9A5', '#E8BC94', '#E0B48C', '#D3A077', '#C68E62', '#B57B52', '#A86E4A', '#8A5A3C', '#714630', '#5E3B26', '#47291A'].map((p) => (
                  <Press key={p} onPress={() => cambiar('perfil', { ...getPerfilMuneco(), piel: p })} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: p, borderWidth: getPerfilMuneco().piel === p ? 3 : 1, borderColor: getPerfilMuneco().piel === p ? C.ink : C.line }}><View /></Press>
                ))}
              </View>
            </View>
          </View>
          {(esMujer() ? [['pelo', 'Pelo', [['largo', 'Largo liso'], ['ondulado', 'Largo ondulado'], ['rizado', 'Largo rizado'], ['recogido', 'Recogido'], ['bob', 'Corto (bob)']]], ['colorPelo', 'Color del pelo', COLOR_PELO], ['lentes', 'Lentes', LENTES], ['estatura', 'Estatura', ESTATURAS], ['cuerpo', 'Cuerpo', [['delgado', 'Delgada'], ['normal', 'Normal'], ['robusto', 'Con curvas']]]] : [['pelo', 'Pelo', [['rizado', 'Rizado corto'], ['fade', 'Fade'], ['corto', 'Corto liso'], ['atras', 'Peinado hacia atrás'], ['afro', 'Afro'], ['twists', 'Twists / dreads'], ['rapado', 'Rapado'], ['calvo', 'Calvo'], ['largo', 'Largo']]], ['colorPelo', 'Color del pelo', COLOR_PELO], ['barba', 'Barba', [['candado', 'Candado'], ['completa', 'Completa'], ['larga', 'Larga'], ['sombra', 'Sombra'], ['chivo', 'Chivo'], ['bigote', 'Bigote'], ['ninguna', 'Sin barba']]], ['cuerpo', 'Cuerpo', [['delgado', 'Delgado'], ['normal', 'Normal'], ['atletico', 'Atlético'], ['robusto', 'Robusto']]], ['estatura', 'Estatura', ESTATURAS], ['lentes', 'Lentes', LENTES]]).map(([k, t, ops]) => (
            <View key={k} style={{ marginTop: 10 }}>
              <Text style={[T.label, { marginBottom: 6 }]}>{t}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {ops.map(([v, n]) => <Chip key={String(v)} label={n} active={(getPerfilMuneco()[k] ?? null) === v} onPress={() => cambiar('perfil', { ...getPerfilMuneco(), [k]: v })} />)}
              </View>
            </View>
          ))}
        </View>

        <View style={[card, { padding: 16, marginTop: 14 }]}>
          <Text style={T.h3}>⏰ Aviso cada mañana</Text>
          <Text style={[T.small, { marginBottom: 10 }]}>Te mando una notificación para que veas el outfit del día.</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {HORAS.map((h) => <Chip key={String(h)} label={horaTxt(h)} active={(a.aviso ?? null) === h} onPress={() => cambiar('aviso', h)} />)}
          </View>
          {msg ? <Text style={[T.body, { color: C.good, fontWeight: '600' }]}>{msg}</Text> : null}
        </View>

        <View style={[card, { padding: 16, marginTop: 14 }]}>
          <Text style={T.h3}>Tamaño de letra</Text>
          <Text style={[T.small, { marginBottom: 10 }]}>Cambia el tamaño de las letras de toda la app.</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {[[0.9, 'Pequeña'], [1, 'Normal'], [1.15, 'Grande'], [1.3, 'Muy grande']].map(([v, n]) => <Chip key={n} label={n} active={escalaLetra() === v} onPress={() => { setEscalaLetra(v); guardar('ajustes:letra', v).catch(() => {}); Haptics.selectionAsync().catch(() => {}); }} />)}
          </View>
          <Button title="Ver otra vez la guía de cada pantalla" kind="light" onPress={() => reiniciarGuias().then(() => setMsg('Listo: la guía vuelve a salir en cada pestaña.'))} style={{ marginTop: 12 }} />
        </View>

        <ReportarProblema />

        <View style={[card, { padding: 16, marginTop: 14 }]}>
          <Text style={T.h3}>Rutina de la noche</Text>
          <Text style={[T.small, { marginBottom: 10 }]}>Cada noche te mando el outfit de mañana (con el clima de mañana), para que lo dejes listo y no pierdas tiempo en la mañana.</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {[null, 19, 20, 21, 22, 23].map((h) => <Chip key={String(h)} label={horaTxt(h)} active={(a.noche ?? null) === h} onPress={() => cambiar('noche', h)} />)}
          </View>
        </View>

        <View style={[card, { padding: 16, marginTop: 14 }]}>
          <Text style={T.h3}>✨ Inteligencia artificial</Text>
          <ClaveIA compacto />
        </View>
      </ScrollView>
    </Modal>
  );
}

export function Logros({ visible, onClose }) {
  const [e, setE] = useState(null);
  const barra = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!visible) return;
    estado().then((x) => {
      setE(x);
      const n = x.nivel;
      const pct = n.sig ? (x.puntos - n.min) / (n.sig.min - n.min) : 1;
      barra.setValue(0);
      Animated.timing(barra, { toValue: pct, duration: 900, useNativeDriver: false }).start();
    });
  }, [visible]);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        {e ? (
          <>
            <FadeIn style={[card, { padding: 20, marginTop: 16, alignItems: 'center', backgroundColor: C.panel, borderColor: C.panel }]}>
              <Text style={{ fontSize: 56 }}>{e.nivel.i}</Text>
              <Text style={{ color: C.panelMuted, fontSize: 12, letterSpacing: 1.4, fontWeight: '700' }}>TU NIVEL</Text>
              <Text style={{ color: C.panelText, fontSize: 30, fontWeight: '700', fontFamily: T.h1.fontFamily }}>{e.nivel.t}</Text>
              <Text style={{ color: C.panelMuted, marginTop: 4 }}>{e.puntos} puntos · {e.ganados.length} de {LOGROS.length} logros</Text>
              <View style={{ alignSelf: 'stretch', height: 12, borderRadius: 6, backgroundColor: C.line, marginTop: 14, overflow: 'hidden' }}>
                <Animated.View style={{ height: 12, backgroundColor: '#C9A24A', width: barra.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
              </View>
              <Text style={{ color: C.panelMuted, fontSize: 12, marginTop: 6 }}>{e.nivel.sig ? `Te faltan ${e.nivel.sig.min - e.puntos} puntos para ${e.nivel.sig.i} ${e.nivel.sig.t}` : '¡Llegaste al nivel más alto!'}</Text>
            </FadeIn>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 16 }}>
              {LOGROS.map((l, i) => {
                const ok = e.ganados.includes(l.id);
                return (
                  <FadeIn key={l.id} delay={i * 40} style={[card, { width: '48.5%', padding: 12, marginBottom: 10, alignItems: 'center', opacity: ok ? 1 : 0.55, borderColor: ok ? '#C9A24A' : C.line }]}>
                    <Text style={{ fontSize: 32 }}>{ok ? l.i : '🔒'}</Text>
                    <Text style={{ fontWeight: '700', color: C.ink, textAlign: 'center', marginTop: 4 }}>{l.t}</Text>
                    <Text style={[T.small, { textAlign: 'center' }]}>{l.d}</Text>
                    <Text style={{ fontSize: 12, color: ok ? C.good : C.muted, fontWeight: '700', marginTop: 4 }}>+{l.p} pts</Text>
                  </FadeIn>
                );
              })}
            </View>
          </>
        ) : null}
      </ScrollView>
    </Modal>
  );
}

// Aviso que baja desde arriba cuando ganas un logro
export function AvisoLogro({ top }) {
  const [l, setL] = useState(null);
  const y = useRef(new Animated.Value(-160)).current;
  const cola = useRef([]);
  const mostrando = useRef(false);
  useEffect(() => alGanar((x) => { cola.current.push(x); siguiente(); }), []);
  const siguiente = () => {
    if (mostrando.current || !cola.current.length) return;
    mostrando.current = true;
    setL(cola.current.shift());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    Animated.sequence([
      Animated.spring(y, { toValue: 0, useNativeDriver: true, speed: 12, bounciness: 10 }),
      Animated.delay(2600),
      Animated.timing(y, { toValue: -160, duration: 260, useNativeDriver: true }),
    ]).start(() => { mostrando.current = false; siguiente(); });
  };
  if (!l) return null;
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', top: top + 8, left: 16, right: 16, transform: [{ translateY: y }], zIndex: 99, elevation: 12 }}>
      <View style={{ backgroundColor: C.panel, borderRadius: 18, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 2, borderColor: '#C9A24A' }}>
        <Text style={{ fontSize: 34 }}>{l.i}</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#C9A24A', fontWeight: '700', fontSize: 12, letterSpacing: 1.2 }}>🏆 ¡LOGRO DESBLOQUEADO!</Text>
          <Text style={{ color: C.panelText, fontWeight: '700', fontSize: 16 }}>{l.t}</Text>
          <Text style={{ color: C.panelMuted, fontSize: 12 }}>+{l.p} puntos</Text>
        </View>
      </View>
    </Animated.View>
  );
}

export function alAbrirAviso(fn) {
  Notifications.getLastNotificationResponseAsync().then((r) => { if (r?.notification?.request?.content?.data?.ir) fn(r.notification.request.content.data.ir); }).catch(() => {});
  const s = Notifications.addNotificationResponseReceivedListener((r) => { const ir = r?.notification?.request?.content?.data?.ir; if (ir) fn(ir); });
  return () => s.remove();
}

// 🙋 Sobre ti: para que la estilista te conozca
function Campo({ t, v, on, ph, num, multi }) {
  return (
    <View style={{ marginTop: 10, flex: 1 }}>
      <Text style={[T.label, { marginBottom: 4 }]}>{t}</Text>
      <TextInput value={v || ''} onChangeText={on} placeholder={ph} placeholderTextColor={C.muted} keyboardType={num ? 'numeric' : 'default'} multiline={multi}
        style={{ backgroundColor: C.bg, borderRadius: 12, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12, paddingVertical: 9, color: C.ink, fontSize: 15, minHeight: multi ? 64 : undefined, textAlignVertical: multi ? 'top' : 'center' }} />
    </View>
  );
}
function SobreTi({ visible }) {
  const [y, setY] = useState({});
  const [ok, setOk] = useState(false);
  const t = useRef(null);
  useEffect(() => { if (visible) leerYo().then(setY); }, [visible]);
  const cambiar = (k, v) => {
    const n = { ...y, [k]: v };
    setY(n); setOk(false);
    clearTimeout(t.current);
    t.current = setTimeout(() => { guardarYo(n).then(() => setOk(true)); }, 500);
  };
  const toggle = (k, v) => { const l = y[k] || []; cambiar(k, l.includes(v) ? l.filter((x) => x !== v) : [...l, v]); Haptics.selectionAsync().catch(() => {}); };
  const chips = (k, multi, campo = k) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
      {OPCIONES_YO[k].map((v) => <Chip key={v} label={v} active={multi ? (y[campo] || []).includes(v) : y[campo] === v} onPress={() => (multi ? toggle(campo, v) : cambiar(campo, y[campo] === v ? '' : v))} />)}
    </View>
  );
  const est = (y.estilista || '').trim() || 'Valeria';
  return (
    <View style={[card, { padding: 16, marginTop: 14 }]}>
      <Text style={T.h3}>🙋 Sobre ti</Text>
      <Text style={T.small}>Así {est}, tu estilista, te conoce mejor y te da consejos hechos para ti. Se guarda solo en tu teléfono.</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Campo t="Tu nombre" v={y.nombre} on={(v) => cambiar('nombre', v)} ph="Ej. Carlos" />
        <View style={{ width: 90 }}><Campo t="Edad" v={y.edad} on={(v) => cambiar('edad', v.replace(/[^0-9]/g, ''))} ph="25" num /></View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Campo t="Estatura" v={y.altura} on={(v) => cambiar('altura', v)} ph={"5'9\" o 1.75 m"} />
        <Campo t="Peso (opcional)" v={y.peso} on={(v) => cambiar('peso', v)} ph="170 lb" />
      </View>
      <Campo t="¿A qué te dedicas?" v={y.dedica} on={(v) => cambiar('dedica', v)} ph="Ej. técnico, estudiante…" />
      <Text style={[T.label, { marginTop: 12 }]}>¿Para qué te vistes más?</Text>
      {chips('ocasiones', true)}
      <Text style={[T.label, { marginTop: 8 }]}>Estilos que más te gustan</Text>
      {chips('estilos', true)}
      <Text style={[T.label, { marginTop: 8 }]}>Clima donde vives</Text>
      {chips('clima')}
      <Text style={[T.label, { marginTop: 8 }]}>¿Cómo te gusta que te quede la ropa?</Text>
      {chips('ajuste')}
      <Text style={[T.label, { marginTop: 8 }]}>Presupuesto para comprar ropa</Text>
      {chips('presupuesto')}
      <Campo t="Colores o prendas favoritas" v={y.favoritos} on={(v) => cambiar('favoritos', v)} ph="Ej. lino, verde oliva, mis tenis Jordan" />
      <Campo t="Lo que NO te gusta" v={y.noGusta} on={(v) => cambiar('noGusta', v)} ph="Ej. ropa muy apretada, el color rosado" />
      <Campo t="¿Qué quieres lograr con tu estilo?" v={y.metas} on={(v) => cambiar('metas', v)} ph="Ej. verme más elegante en citas" multi />
      <Campo t="Algo más que deba saber" v={y.notas} on={(v) => cambiar('notas', v)} ph="Lo que quieras contarle" multi />
      <View style={{ height: 1, backgroundColor: C.line, marginTop: 16 }} />
      <Text style={[T.h3, { marginTop: 12 }]}>💼 Tu trabajo</Text>
      <Text style={T.small}>Así, los días que trabajas te armo el outfit correcto (o ropa para ir y volver si usas uniforme).</Text>
      <Text style={[T.label, { marginTop: 8 }]}>¿Qué días trabajas?</Text>
      {chips('dias', true, 'trabajoDias')}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Campo t="Entras a las" v={y.entrada} on={(v) => cambiar('entrada', v)} ph="7:00 a. m." />
        <Campo t="Sales a las" v={y.salida} on={(v) => cambiar('salida', v)} ph="3:30 p. m." />
      </View>
      <Text style={[T.label, { marginTop: 10 }]}>¿Usas uniforme?</Text>
      {chips('uniforme')}
      {y.uniforme === 'Sí, uso uniforme' ? <Campo t="¿Cómo es tu uniforme?" v={y.uniformeDesc} on={(v) => cambiar('uniformeDesc', v)} ph="Ej. pantalón negro y polo azul con logo" /> : (
        <>
          <Text style={[T.label, { marginTop: 10 }]}>¿Cómo se visten en tu trabajo?</Text>
          {chips('codigo')}
        </>
      )}
      <Text style={[T.label, { marginTop: 10 }]}>Los días de trabajo…</Text>
      {chips('outfitTrabajo')}
      <View style={{ height: 1, backgroundColor: C.line, marginTop: 16 }} />
      <Campo t="Nombre de tu estilista" v={y.estilista} on={(v) => cambiar('estilista', v)} ph="Valeria" />
      {ok ? <Text style={{ color: C.good, fontWeight: '600', marginTop: 8 }}>✓ Guardado</Text> : null}
    </View>
  );
}

// 🔒 Copia automática semanal
function CopiaAuto({ visible }) {
  const [carpeta, setCarpeta] = useState(null);
  const [dias, setDias] = useState(null);
  const [msg, setMsg] = useState('');
  const cargar = () => { carpetaCopia().then(setCarpeta); ultimaCopia().then(setDias); };
  useEffect(() => { if (visible) { cargar(); setMsg(''); } }, [visible]);
  const nombre = carpeta ? decodeURIComponent(carpeta).split(/[:/]/).filter(Boolean).pop() : '';
  return (
    <View style={[card, { padding: 16, marginTop: 14 }]}>
      <Text style={T.h3}>🔒 Copia automática</Text>
      <Text style={T.small}>Elige una carpeta de tu teléfono (por ejemplo Documentos o Descargas). Cada semana guardo sola una copia de TODO ahí. Si desinstalas la app, la copia se queda.</Text>
      {carpeta ? <Text style={{ color: C.good, fontWeight: '600', marginTop: 8 }}>✓ Carpeta: {nombre}{dias != null ? ` · última copia: ${dias === 0 ? 'hoy' : 'hace ' + dias + ' días'}` : ''}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
        <Button title={carpeta ? '📁 Cambiar carpeta' : '📁 Elegir carpeta'} onPress={async () => { try { const u = await elegirCarpeta(); if (u) { setMsg('✓ Listo: ya guardé la primera copia.'); cargar(); } } catch (e) { setMsg('No pude usar esa carpeta. Prueba con otra (Documentos).'); } }} />
        {carpeta ? <Button title="💾 Copia ahora" kind="light" onPress={async () => { const ok = await copiaAutomatica(true); setMsg(ok ? '✓ Copia guardada.' : 'No pude guardar. Elige la carpeta otra vez.'); cargar(); }} /> : null}
        {carpeta ? <Button title="Apagar" kind="light" onPress={async () => { await quitarCarpeta(); cargar(); setMsg('Copia automática apagada.'); }} /> : null}
      </View>
      {msg ? <Text style={{ color: C.ink, marginTop: 8 }}>{msg}</Text> : null}
      <Text style={[T.small, { marginTop: 8 }]}>Para recuperar: Armario → 💾 Copia → Recuperar, y eliges el archivo "best-outfits-copia-automatica".</Text>
    </View>
  );
}

// 🔐 Bloqueo, 🌎 idioma y 📅 calendario
function SeguridadIdioma({ visible }) {
  const [bloq, setBloq] = useState(false);
  const [cal, setCal] = useState(false);
  const [lang, setLang] = useState(getIdioma());
  const [msg, setMsg] = useState('');
  useEffect(() => { if (visible) { bloqueoActivo().then(setBloq); agendaActiva().then(setCal); setLang(getIdioma()); setMsg(''); } }, [visible]);
  return (
    <View style={[card, { padding: 16, marginTop: 10 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={T.h3}>🔐 Bloquear con huella</Text>
          <Text style={T.small}>Pide tu huella, cara o PIN para abrir la app y proteger tus fotos.</Text>
        </View>
        <Switch value={bloq} onValueChange={async (v) => { const r = await activarBloqueo(v); if (r.ok) setBloq(v); else setMsg(r.msg); }} />
      </View>
      <View style={{ height: 1, backgroundColor: C.line, marginVertical: 12 }} />
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={T.h3}>📅 Mi calendario</Text>
          <Text style={T.small}>Leo tus eventos (también los de Google Calendar del teléfono) para vestirte según tu agenda.</Text>
        </View>
        <Switch value={cal} onValueChange={async (v) => { if (v) { const ok = await conectarAgenda(); setCal(ok); if (!ok) setMsg('Sin permiso del calendario.'); } else { await desconectarAgenda(); setCal(false); } }} />
      </View>
      <View style={{ height: 1, backgroundColor: C.line, marginVertical: 12 }} />
      <Text style={T.h3}>🌎 Idioma / Language</Text>
      <View style={{ flexDirection: 'row', marginTop: 6 }}>
        <Chip label="🇪🇸 Español" active={lang === 'es'} onPress={async () => { await setIdioma('es'); setLang('es'); }} />
        <Chip label="🇺🇸 English" active={lang === 'en'} onPress={async () => { await setIdioma('en'); setLang('en'); }} />
      </View>
      {lang === 'en' ? <Text style={[T.small, { marginTop: 4 }]}>English is translated automatically by the AI the first time you open each screen (it needs your AI key). After that it stays saved.</Text> : null}
      {msg ? <Text style={{ color: C.bad, marginTop: 8 }}>{msg}</Text> : null}
    </View>
  );
}

// 👥 Perfiles: varias personas en un mismo teléfono
const EMOJIS = ['🙂', '😎', '👩', '👨', '👧', '👦', '👵', '👴', '💃', '🕺', '🦸', '🌸'];
function Perfiles({ visible, onCambiar }) {
  const [l, setL] = useState([]);
  const [nuevo, setNuevo] = useState(false);
  const [nombre, setNombre] = useState('');
  const [emoji, setEmoji] = useState('🙂');
  const cargar = async () => { const y = await leerYo(); await asegurarLista(y.nombre); setL(await listaPerfiles()); };
  useEffect(() => { if (visible) { cargar(); setNuevo(false); } }, [visible]);
  const act = perfilActivo();
  const ir = async (id) => { if (id === act) return; const desde = act; await cambiarPerfil(id); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); onCambiar(desde); };
  const crear = async () => { const id = await crearPerfil(nombre, emoji); setNombre(''); setNuevo(false); await ir(id); };
  const opciones = (p) => Alert.alert(`${p.emoji} ${p.nombre}`, '¿Qué quieres hacer con este perfil?', [
    { text: 'Cancelar', style: 'cancel' },
    ...(p.id !== 'principal' ? [{ text: '🗑️ Borrar perfil', style: 'destructive', onPress: () => Alert.alert('¿Borrar el perfil?', `Se borra todo lo de ${p.nombre}: ropa, diario, análisis y ajustes. No se puede deshacer.`, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Borrar', style: 'destructive', onPress: async () => { await borrarPerfil(p.id); cargar(); } }]) }] : []),
    { text: '🎭 Cambiar emoji', onPress: async () => { await renombrarPerfil(p.id, null, EMOJIS[(EMOJIS.indexOf(p.emoji) + 1) % EMOJIS.length]); cargar(); } },
  ]);
  return (
    <View style={[card, { padding: 16, marginTop: 14 }]}>
      <Text style={T.h3}>👥 Perfiles</Text>
      <Text style={T.small}>Cada persona tiene su propia ropa, colores, diario y estilista. Toca uno para cambiar. Mantén presionado para opciones.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
        {l.map((p) => (
          <Press key={p.id} onPress={() => ir(p.id)} onLongPress={() => opciones(p)} style={{ alignItems: 'center', marginRight: 14, width: 70 }}>
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: p.id === act ? C.accent : C.chip, alignItems: 'center', justifyContent: 'center', borderWidth: p.id === act ? 3 : 0, borderColor: C.ink }}>
              <Text style={{ fontSize: 30 }}>{p.emoji}</Text>
            </View>
            <Text selectable={false} numberOfLines={1} style={{ fontSize: 12, color: C.ink, marginTop: 4, fontWeight: p.id === act ? '700' : '400' }}>{p.nombre}</Text>
          </Press>
        ))}
        <Press onPress={() => setNuevo(!nuevo)} style={{ alignItems: 'center', width: 70 }}>
          <View style={{ width: 60, height: 60, borderRadius: 30, borderWidth: 2, borderStyle: 'dashed', borderColor: C.muted, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 26, color: C.muted }}>+</Text></View>
          <Text selectable={false} style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>Nuevo</Text>
        </Press>
      </ScrollView>
      {nuevo ? (
        <FadeIn style={{ marginTop: 10 }}>
          <TextInput value={nombre} onChangeText={setNombre} placeholder="Nombre (ej. Ana, mi hermano…)" placeholderTextColor={C.muted}
            style={{ backgroundColor: C.bg, borderRadius: 12, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12, paddingVertical: 9, color: C.ink, fontSize: 15 }} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
            {EMOJIS.map((e) => <Press key={e} onPress={() => setEmoji(e)} style={{ padding: 6, borderRadius: 10, backgroundColor: emoji === e ? C.chip : 'transparent' }}><Text style={{ fontSize: 26 }}>{e}</Text></Press>)}
          </ScrollView>
          <Button title="✨ Crear y empezar su análisis" onPress={crear} disabled={!nombre.trim()} style={{ marginTop: 8 }} />
          <Text style={[T.small, { marginTop: 4 }]}>La clave de la IA se comparte entre perfiles. Cada perfil hace su propia selfie.</Text>
        </FadeIn>
      ) : null}
    </View>
  );
}
