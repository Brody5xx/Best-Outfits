// "Sobre ti": lo que la estilista sabe de la persona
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
  dias: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
  uniforme: ['Sí, uso uniforme', 'No, me visto yo'],
  outfitTrabajo: ['Ármame el outfit del trabajo', 'Solo para ir y volver', 'No hace falta'],
  codigo: ['Formal', 'Smart casual', 'Casual', 'Deportivo / campo'],
};

// ¿Trabaja este día? (0 = domingo … 6 = sábado)
export function trabajoDe(fecha = new Date(), y = cache) {
  const dia = OPCIONES_YO.dias[(fecha.getDay() + 6) % 7];
  const trabaja = (y.trabajoDias || []).includes(dia);
  if (!trabaja) return { trabaja: false };
  const uniforme = y.uniforme === 'Sí, uso uniforme';
  const quiere = y.outfitTrabajo || (uniforme ? 'Solo para ir y volver' : 'Ármame el outfit del trabajo');
  const ocasion = quiere === 'No hace falta' ? null : uniforme || quiere === 'Solo para ir y volver' ? 'casual' : y.codigo === 'Deportivo / campo' ? 'street' : y.codigo === 'Casual' ? 'casual' : 'trabajo';
  return { trabaja: true, uniforme, quiere, ocasion, entrada: y.entrada || '', salida: y.salida || '', codigo: y.codigo || '', desc: y.uniformeDesc || '' };
}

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
  if (y.cuerpoTipo) p.push(`tipo de cuerpo: ${y.cuerpoTipo}${y.cuerpoTips ? ' (' + y.cuerpoTips + ')' : ''}`);
  if ((y.trabajoDias || []).length) {
    p.push(`trabaja ${y.trabajoDias.join(', ')}${y.entrada ? ' de ' + y.entrada : ''}${y.salida ? ' a ' + y.salida : ''}`);
    if (y.uniforme === 'Sí, uso uniforme') p.push(`en el trabajo usa UNIFORME${y.uniformeDesc ? ' (' + y.uniformeDesc + ')' : ''}: los días de trabajo arma ropa para ir y volver (cómoda, fácil de cambiar) o para después del trabajo, no para el trabajo`);
    else if (y.codigo) p.push(`código de vestimenta en el trabajo: ${y.codigo}`);
    if (y.outfitTrabajo) p.push(`sobre outfits de trabajo quiere: ${y.outfitTrabajo}`);
  }
  const t = trabajoDe(new Date(), y);
  if (t.trabaja) p.push(`HOY trabaja${t.entrada ? ' (' + t.entrada + (t.salida ? '–' + t.salida : '') + ')' : ''}${t.uniforme ? ' con uniforme' : ''}`);
  return p.join('; ');
}
