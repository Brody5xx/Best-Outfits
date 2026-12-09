// 📅 Tu calendario del teléfono (incluye Google Calendar) y 🌦️ clima por horas
import * as Calendar from 'expo-calendar';
import AsyncStorage from '@react-native-async-storage/async-storage';

const K = 'agenda:on';
export const agendaActiva = async () => (await AsyncStorage.getItem(K).catch(() => null)) === '1';
export async function conectarAgenda() {
  const p = await Calendar.requestCalendarPermissionsAsync();
  if (!p.granted) return false;
  await AsyncStorage.setItem(K, '1');
  return true;
}
export async function desconectarAgenda() { await AsyncStorage.removeItem(K); }

export async function eventos(desde, hasta) {
  if (!(await agendaActiva())) return [];
  try {
    const p = await Calendar.getCalendarPermissionsAsync();
    if (!p.granted) return [];
    const cals = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
    const ev = await Calendar.getEventsAsync(cals.map((c) => c.id), desde, hasta);
    return ev
      .filter((e) => e.title)
      .map((e) => ({ titulo: e.title, inicio: new Date(e.startDate), fin: new Date(e.endDate), todoElDia: !!e.allDay, lugar: e.location || '' }))
      .sort((a, b) => a.inicio - b.inicio);
  } catch (e) { return []; }
}
export function eventosDelDia(fecha = new Date()) {
  const a = new Date(fecha); a.setHours(0, 0, 0, 0);
  const b = new Date(fecha); b.setHours(23, 59, 59, 999);
  return eventos(a, b);
}
export const hora = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

// ¿Qué ocasión es ese evento? (por las palabras del título)
const REGLAS = [
  [/boda|wedding|matrimonio|gala|graduaci|quincea|bautizo/i, 'cita', '💍'],
  [/cita|date|aniversario|novi[oa]/i, 'cita', '❤️'],
  [/cena|dinner|fiesta|party|cumple|birthday|discoteca|club|concierto|concert|bar\b|cocktail|c[oó]ctel/i, 'noche', '🎉'],
  [/entrevista|interview|reuni[oó]n|meeting|presentaci|oficina|office|cliente|junta|conferencia/i, 'trabajo', '💼'],
  [/gym|gimnasio|entren|workout|correr|run\b|f[uú]tbol|basket|partido|yoga|pilates/i, 'gym', '🏋️'],
  [/iglesia|church|misa|culto/i, 'trabajo', '⛪'],
  [/playa|beach|piscina|pool|picnic|parque|paseo|brunch|almuerzo|lunch/i, 'casual', '☀️'],
];
export function ocasionDe(titulo) {
  for (const [re, oc, i] of REGLAS) if (re.test(titulo)) return { oc, i };
  return null;
}
export async function textoAgenda() {
  const hoy = await eventosDelDia(new Date());
  const m = new Date(); m.setDate(m.getDate() + 1);
  const man = await eventosDelDia(m);
  const f = (l) => l.map((e) => `${e.todoElDia ? 'todo el día' : hora(e.inicio)} ${e.titulo}${e.lugar ? ' (' + e.lugar + ')' : ''}`).join('; ');
  return [hoy.length ? `HOY tiene: ${f(hoy)}` : '', man.length ? `MAÑANA tiene: ${f(man)}` : ''].filter(Boolean).join('. ');
}

// 🌦️ Clima por partes del día (Open-Meteo, gratis)
export async function climaPorHoras(la, lo) {
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(2)}&longitude=${lo.toFixed(2)}&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code&forecast_days=2&timezone=auto`);
  const j = await r.json();
  const h = j.hourly;
  const hoy = h.time[0].slice(0, 10);
  const sensDe = (i) => (h.apparent_temperature ? h.apparent_temperature[i] : h.temperature_2m[i]);
  const parte = (a, b) => {
    const idx = h.time.map((t, i) => [t, i]).filter(([t]) => t.slice(0, 10) === hoy).map(([t, i]) => [Number(t.slice(11, 13)), i]).filter(([x]) => x >= a && x <= b).map(([, i]) => i);
    if (!idx.length) return null;
    const temps = idx.map((i) => h.temperature_2m[i]);
    const sens = idx.map(sensDe);
    const lluv = idx.map((i) => h.precipitation_probability?.[i] ?? 0);
    const max = Math.max(...lluv);
    return { temp: Math.round(temps.reduce((s, x) => s + x, 0) / temps.length), sens: Math.round(Math.min(...sens)), lluvia: max, horaLluvia: max >= 40 ? new Date(h.time[idx[lluv.indexOf(max)]]).getHours() : null };
  };
  const partes = { manana: parte(6, 11), tarde: parte(12, 17), noche: parte(18, 23) };
  const temps = Object.values(partes).filter(Boolean).map((x) => x.temp);
  const lluvia = Object.values(partes).filter(Boolean).some((x) => x.lluvia >= 40);
  const cambio = temps.length ? Math.max(...temps) - Math.min(...temps) : 0;
  // 🌡️ Sensación más fría mientras estás fuera (desde ahora hasta las 10 pm)
  const ahoraH = new Date().getHours();
  const fuera = h.time.map((t, i) => [t, i]).filter(([t]) => t.slice(0, 10) === hoy).map(([t, i]) => [Number(t.slice(11, 13)), i]).filter(([x]) => x >= Math.max(7, ahoraH < 22 ? ahoraH : 7) && x <= 22);
  const sensL = fuera.map(([, i]) => sensDe(i));
  const sensMin = sensL.length ? Math.round(Math.min(...sensL)) : null;
  const cuandoMin = sensL.length ? fuera[sensL.indexOf(Math.min(...sensL))][0] : null;
  const consejos = [];
  if (lluvia) consejos.push('☔ Va a llover: lleva paraguas o chaqueta con capucha. Evita gamuza, alpargatas, tenis blancos de tela y lino claro.');
  if (cambio >= 7) consejos.push(`🧥 La temperatura cambia ${cambio}° en el día: lleva una capa (chaqueta, cárdigan o sobrecamisa) para la noche.`);
  if (partes.tarde && partes.tarde.temp >= 30) consejos.push('🥵 Mucho calor en la tarde: telas frescas (lino, algodón) y colores claros abajo.');
  if (partes.manana && partes.manana.temp <= 12) consejos.push('🥶 Mañana fría: empieza con capas que te puedas quitar.');
  if (sensMin != null && sensMin < 18) consejos.push('🚫 Con este frío no te sugiero lino, shorts, sandalias ni telas finas.');
  // 🧥 ¿A qué hora te puedes quitar la capa (y cuándo ponértela otra vez)?
  const fmt = (x) => (x === 12 ? '12 pm' : x > 12 ? x - 12 + ' pm' : x + ' am');
  let capas = null;
  if (fuera.length >= 4) {
    const fr = fuera.map(([x, i]) => [x, Math.round(sensDe(i))]);
    const fria = Math.min(...fr.filter(([x]) => x <= Math.max(fr[0][0], 11)).map(([, v]) => v));
    if (fria < 14) {
      const q = fr.find(([x, v]) => x > fr[0][0] && v >= 16 && v - fria >= 5);
      if (q) {
        const p = fr.find(([x, v]) => x > q[0] && v <= Math.min(13, q[1] - 5));
        capas = { quitar: q[0], sensQ: q[1], poner: p ? p[0] : null, sensP: p ? p[1] : null };
        consejos.push(`🧥 Cerca de las ${fmt(q[0])} sube a ${q[1]}°: te puedes quitar el suéter o la chaqueta.` + (p ? ` A las ${fmt(p[0])} baja a ${p[1]}°: vuelve a ponértela.` : ''));
      }
    }
  }
  return { partes, lluvia, cambio, consejos, sensMin, cuandoMin, capas };
}

// Pronóstico de varios días (para avisos y widget): sensación aproximada cuando estás fuera
export async function pronosticoDias(la, lo, dias = 8) {
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(2)}&longitude=${lo.toFixed(2)}&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,snowfall_sum,weather_code&forecast_days=${dias}&timezone=auto`);
  const j = await r.json();
  const d = j.daily;
  const out = {};
  d.time.forEach((t, i) => {
    const mn = d.apparent_temperature_min?.[i] ?? d.temperature_2m_min[i], mx = d.apparent_temperature_max?.[i] ?? d.temperature_2m_max[i];
    out[t] = { sens: Math.round(mn + (mx - mn) * 0.2), max: Math.round(d.temperature_2m_max[i]), min: Math.round(d.temperature_2m_min[i]), lluvia: (d.precipitation_probability_max?.[i] ?? 0) >= 50, nieve: (d.snowfall_sum?.[i] || 0) >= 0.5 || [71, 73, 75, 77, 85, 86].includes(d.weather_code?.[i]) };
  });
  return out;
}

// 🔔 Avisos de quitarte / ponerte la capa (solo hoy, si tienes los avisos activados)
export async function avisarCapas(capas) {
  try {
    const N = require('expo-notifications');
    await N.cancelScheduledNotificationAsync('capas-quitar').catch(() => {});
    await N.cancelScheduledNotificationAsync('capas-poner').catch(() => {});
    if (!capas) return;
    const p = await N.getPermissionsAsync();
    if (!p.granted) return;
    const hoy = (h) => { const d = new Date(); d.setHours(h, 0, 0, 0); return d; };
    const q = hoy(capas.quitar);
    if (q.getTime() > Date.now() + 60000) await N.scheduleNotificationAsync({ identifier: 'capas-quitar', content: { title: `Ya subió a ${capas.sensQ}°`, body: 'Te puedes quitar el suéter o la chaqueta. Guárdala, que la vas a necesitar más tarde.', data: { ir: 'armario' } }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: q, channelId: 'manana' } });
    if (capas.poner != null) {
      const pp = hoy(capas.poner);
      if (pp.getTime() > Date.now() + 60000) await N.scheduleNotificationAsync({ identifier: 'capas-poner', content: { title: `Está bajando a ${capas.sensP}°`, body: 'Vuelve a ponerte la capa que te quitaste.', data: { ir: 'armario' } }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: pp, channelId: 'manana' } });
    }
  } catch (e) {}
}
