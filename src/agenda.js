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
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(2)}&longitude=${lo.toFixed(2)}&hourly=temperature_2m,precipitation_probability,weather_code&forecast_days=1&timezone=auto`);
  const j = await r.json();
  const h = j.hourly;
  const parte = (a, b) => {
    const idx = h.time.map((t, i) => [new Date(t).getHours(), i]).filter(([x]) => x >= a && x <= b).map(([, i]) => i);
    if (!idx.length) return null;
    const temps = idx.map((i) => h.temperature_2m[i]);
    const lluv = idx.map((i) => h.precipitation_probability?.[i] ?? 0);
    const max = Math.max(...lluv);
    return { temp: Math.round(temps.reduce((s, x) => s + x, 0) / temps.length), lluvia: max, horaLluvia: max >= 40 ? new Date(h.time[idx[lluv.indexOf(max)]]).getHours() : null };
  };
  const partes = { manana: parte(6, 11), tarde: parte(12, 17), noche: parte(18, 23) };
  const temps = Object.values(partes).filter(Boolean).map((x) => x.temp);
  const lluvia = Object.values(partes).filter(Boolean).some((x) => x.lluvia >= 40);
  const cambio = temps.length ? Math.max(...temps) - Math.min(...temps) : 0;
  const consejos = [];
  if (lluvia) consejos.push('☔ Va a llover: lleva paraguas o chaqueta con capucha. Evita gamuza, alpargatas, tenis blancos de tela y lino claro.');
  if (cambio >= 7) consejos.push(`🧥 La temperatura cambia ${cambio}° en el día: lleva una capa (chaqueta, cárdigan o sobrecamisa) para la noche.`);
  if (partes.tarde && partes.tarde.temp >= 30) consejos.push('🥵 Mucho calor en la tarde: telas frescas (lino, algodón) y colores claros abajo.');
  if (partes.manana && partes.manana.temp <= 12) consejos.push('🥶 Mañana fría: empieza con capas que te puedas quitar.');
  return { partes, lluvia, cambio, consejos };
}
