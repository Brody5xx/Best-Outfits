// 🏆 Logros y niveles
import AsyncStorage from '@react-native-async-storage/async-storage';

const K_CONT = 'logros:cont';
const K_GANADOS = 'logros:ganados';

export const LOGROS = [
  { id: 'primera-prenda', i: '👕', t: 'Primera prenda', d: 'Guarda tu primera prenda en el armario.', p: 10, ok: (c) => c.prendas >= 1 },
  { id: 'armario-10', i: '🧺', t: 'Armario en marcha', d: 'Ten 10 prendas en tu armario.', p: 20, ok: (c) => c.prendas >= 10 },
  { id: 'armario-25', i: '🏬', t: 'Armario completo', d: 'Ten 25 prendas en tu armario.', p: 40, ok: (c) => c.prendas >= 25 },
  { id: 'compras-5', i: '🛍️', t: 'Buen comprador', d: 'Marca 5 artículos de la lista de compras.', p: 15, ok: (c) => c.compras >= 5 },
  { id: 'compras-todo', i: '💳', t: 'Fondo de armario', d: 'Ten todos los artículos de la lista de compras.', p: 50, ok: (c) => c.compras >= 19 },
  { id: 'clases-3', i: '📚', t: 'Buen alumno', d: 'Mira 3 clases de Aprende.', p: 10, ok: (c) => (c.clases || []).length >= 3 },
  { id: 'clases-todas', i: '🎓', t: 'Graduado', d: 'Mira todas las clases de Aprende.', p: 30, ok: (c) => (c.clases || []).length >= 10 },
  { id: 'test', i: '🧪', t: 'Me conozco', d: 'Termina el test de colorimetría.', p: 15, ok: (c) => c.test >= 1 },
  { id: 'pregunta-1', i: '💬', t: 'Hola, estilista', d: 'Hazle tu primera pregunta al estilista.', p: 10, ok: (c) => c.preguntas >= 1 },
  { id: 'pregunta-20', i: '🗣️', t: 'Cliente frecuente', d: 'Hazle 20 preguntas al estilista.', p: 25, ok: (c) => c.preguntas >= 20 },
  { id: 'look-1', i: '📸', t: 'Primer look', d: 'Guarda un look analizado por la IA.', p: 10, ok: (c) => c.looks >= 1 },
  { id: 'look-10', i: '🖼️', t: 'Coleccionista', d: 'Guarda 10 looks.', p: 30, ok: (c) => c.looks >= 10 },
  { id: 'nota-8', i: '⭐', t: 'Bien vestido', d: 'Saca 8 o más en un look analizado.', p: 20, ok: (c) => c.mejorNota >= 8 },
  { id: 'nota-10', i: '🌟', t: 'Perfecto', d: 'Saca 10/10 en un look analizado.', p: 40, ok: (c) => c.mejorNota >= 10 },
  { id: 'vestidor-10', i: '🪞', t: 'Diseñador', d: 'Arma un 10/10 en el vestidor virtual.', p: 15, ok: (c) => c.vestidor10 >= 1 },
  { id: 'diario-1', i: '✅', t: 'Lo usé hoy', d: 'Anota tu primer outfit en el diario.', p: 10, ok: (c) => c.usos >= 1 },
  { id: 'racha-3', i: '🔥', t: 'Racha de 3', d: 'Anota tu outfit 3 días seguidos.', p: 20, ok: (c) => c.racha >= 3 },
  { id: 'racha-7', i: '🔥', t: 'Semana perfecta', d: 'Anota tu outfit 7 días seguidos.', p: 40, ok: (c) => c.racha >= 7 },
  { id: 'semana', i: '🗓️', t: 'Organizado', d: 'Planea los outfits de tu semana.', p: 15, ok: (c) => c.semana >= 1 },
  { id: 'maleta', i: '🧳', t: 'Viajero', d: 'Arma una maleta de viaje.', p: 15, ok: (c) => c.maleta >= 1 },
  { id: 'reto-1', i: '🏆', t: 'Retador', d: 'Cumple tu primer reto de la semana.', p: 20, ok: (c) => c.retos >= 1 },
  { id: 'reto-5', i: '🥇', t: 'Campeón de estilo', d: 'Cumple 5 retos de la semana.', p: 50, ok: (c) => c.retos >= 5 },
  { id: 'espejo-1', i: '🪞', t: 'Listo para salir', d: 'Revisa tu outfit en el espejo con la IA.', p: 10, ok: (c) => c.espejo >= 1 },
  { id: 'evento-1', i: '🎉', t: 'De fiesta', d: 'Arma un outfit para un evento.', p: 10, ok: (c) => c.eventos >= 1 },
];

export const NIVELES = [
  { min: 0, t: 'Principiante', i: '🌱' },
  { min: 40, t: 'Aprendiz', i: '📘' },
  { min: 100, t: 'Con estilo', i: '😎' },
  { min: 200, t: 'Elegante', i: '🎩' },
  { min: 330, t: 'Old Money', i: '👑' },
];

export function nivelDe(puntos) {
  let n = NIVELES[0], sig = null;
  NIVELES.forEach((x, i) => { if (puntos >= x.min) { n = x; sig = NIVELES[i + 1] || null; } });
  return { ...n, sig };
}

const oyentes = new Set();
export function alGanar(fn) { oyentes.add(fn); return () => oyentes.delete(fn); }

async function leerJ(k, d) { try { const t = await AsyncStorage.getItem(k); return t ? JSON.parse(t) : d; } catch (e) { return d; } }

export async function estado() {
  const c = await leerJ(K_CONT, {});
  const g = await leerJ(K_GANADOS, []);
  const puntos = LOGROS.filter((l) => g.includes(l.id)).reduce((s, l) => s + l.p, 0);
  return { c, ganados: g, puntos, nivel: nivelDe(puntos) };
}

// cambios: { preguntas: +1 } suma; { prendas: {set: 12} } fija; { mejorNota: {max: 9} } guarda el mayor; { clases: {add: 3} } agrega a lista
let cola = Promise.resolve();
export function anotar(cambios) {
  cola = cola.then(async () => {
    const c = await leerJ(K_CONT, {});
    Object.entries(cambios).forEach(([k, v]) => {
      if (typeof v === 'number') c[k] = (c[k] || 0) + v;
      else if (v && 'set' in v) c[k] = v.set;
      else if (v && 'max' in v) c[k] = Math.max(c[k] || 0, v.max || 0);
      else if (v && 'add' in v) { const l = c[k] || []; if (!l.includes(v.add)) l.push(v.add); c[k] = l; }
    });
    await AsyncStorage.setItem(K_CONT, JSON.stringify(c));
    const g = await leerJ(K_GANADOS, []);
    const nuevos = LOGROS.filter((l) => !g.includes(l.id) && l.ok(c));
    if (nuevos.length) {
      await AsyncStorage.setItem(K_GANADOS, JSON.stringify([...g, ...nuevos.map((n) => n.id)]));
      nuevos.forEach((n) => oyentes.forEach((f) => f(n)));
    }
  }).catch(() => {});
  return cola;
}
