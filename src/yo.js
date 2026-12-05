// "Sobre ti": lo que la estilista sabe de él
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'yo:perfil';
let cache = {};
export const getYo = () => cache;
export const nombreEstilista = () => (cache.estilista || '').trim() || 'Valeria';

export async function leerYo() {
  try { const t = await AsyncStorage.getItem(KEY); cache = t ? JSON.parse(t) : {}; } catch (e) { cache = {}; }
  return cache;
}
export async function guardarYo(v) {
  cache = v;
  await AsyncStorage.setItem(KEY, JSON.stringify(v));
}

export const OPCIONES_YO = {
  ocasiones: ['Trabajo', 'Universidad', 'Citas', 'Fiestas', 'Gym', 'Iglesia', 'Playa', 'Viajes', 'Reuniones', 'Salir con amigos'],
  estilos: ['Casual', 'Old Money', 'Sport/Street', 'Verano/Lino', 'Elegante', 'Invierno'],
  clima: ['Calor todo el año', 'Calor y lluvia', 'Templado', 'Con invierno frío'],
  ajuste: ['Ajustado', 'A la medida', 'Holgado / oversize'],
  presupuesto: ['Económico', 'Medio', 'Me gusta invertir'],
};

// Texto para la IA
export function textoYo(y = cache) {
  const p = [];
  if (y.nombre) p.push(`Se llama ${y.nombre} (llámalo por su nombre)`);
  if (y.edad) p.push(`tiene ${y.edad} años`);
  if (y.altura) p.push(`mide ${y.altura}`);
  if (y.peso) p.push(`pesa ${y.peso}`);
  if (y.cuerpo) p.push(`cuerpo: ${y.cuerpo}`);
  if (y.dedica) p.push(`se dedica a: ${y.dedica}`);
  if (y.ocasiones?.length) p.push(`suele vestirse para: ${y.ocasiones.join(', ')}`);
  if (y.estilos?.length) p.push(`estilos que más le gustan: ${y.estilos.join(', ')}`);
  if (y.clima) p.push(`clima donde vive: ${y.clima}`);
  if (y.ajuste) p.push(`le gusta la ropa: ${y.ajuste}`);
  if (y.presupuesto) p.push(`presupuesto: ${y.presupuesto}`);
  if (y.favoritos) p.push(`colores/prendas favoritas: ${y.favoritos}`);
  if (y.noGusta) p.push(`NO le gusta: ${y.noGusta} (no se lo recomiendes)`);
  if (y.metas) p.push(`lo que quiere lograr con su estilo: ${y.metas}`);
  if (y.notas) p.push(`otras cosas: ${y.notas}`);
  return p.join('; ');
}
