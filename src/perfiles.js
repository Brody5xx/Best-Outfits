// 👥 Varios perfiles en un mismo teléfono. Cada perfil guarda sus datos aparte (con un prefijo).
// IMPORTANTE: este archivo se importa primero en App.js para que TODO lo guardado use el perfil activo.
import AsyncStorage from '@react-native-async-storage/async-storage';

const GLOBALES = new Set(['ia:groq', 'idioma', 'idioma:en', 'perfiles:lista', 'perfiles:activo', 'seguridad:bloqueo']);
const orig = {
  getItem: AsyncStorage.getItem.bind(AsyncStorage), setItem: AsyncStorage.setItem.bind(AsyncStorage), removeItem: AsyncStorage.removeItem.bind(AsyncStorage),
  mergeItem: AsyncStorage.mergeItem ? AsyncStorage.mergeItem.bind(AsyncStorage) : null, getAllKeys: AsyncStorage.getAllKeys.bind(AsyncStorage),
  multiGet: AsyncStorage.multiGet.bind(AsyncStorage), multiSet: AsyncStorage.multiSet.bind(AsyncStorage), multiRemove: AsyncStorage.multiRemove.bind(AsyncStorage),
};
let activo = 'principal';
const pre = () => (activo === 'principal' ? '' : `p:${activo}:`);
const k = (key) => (GLOBALES.has(key) ? key : pre() + key);
const mio = (key) => (activo === 'principal' ? !key.startsWith('p:') : key.startsWith(pre()));

AsyncStorage.getItem = (key, ...r) => orig.getItem(k(key), ...r);
AsyncStorage.setItem = (key, v, ...r) => orig.setItem(k(key), v, ...r);
AsyncStorage.removeItem = (key, ...r) => orig.removeItem(k(key), ...r);
if (orig.mergeItem) AsyncStorage.mergeItem = (key, v, ...r) => orig.mergeItem(k(key), v, ...r);
AsyncStorage.multiGet = async (keys, ...r) => { const l = await orig.multiGet(keys.map(k), ...r); return l.map(([, v], i) => [keys[i], v]); };
AsyncStorage.multiSet = (pares, ...r) => orig.multiSet(pares.map(([a, b]) => [k(a), b]), ...r);
AsyncStorage.multiRemove = (keys, ...r) => orig.multiRemove(keys.map(k), ...r);
AsyncStorage.getAllKeys = async (...r) => {
  const all = await orig.getAllKeys(...r);
  return all.filter((x) => !GLOBALES.has(x) && mio(x)).map((x) => x.slice(pre().length));
};

export const perfilActivo = () => activo;
export async function cargarPerfiles() {
  activo = (await orig.getItem('perfiles:activo')) || 'principal';
  return listaPerfiles();
}
export async function listaPerfiles() {
  try { const t = await orig.getItem('perfiles:lista'); const l = t ? JSON.parse(t) : []; return l.length ? l : [{ id: 'principal', nombre: 'Yo', emoji: '🙂' }]; } catch (e) { return [{ id: 'principal', nombre: 'Yo', emoji: '🙂' }]; }
}
async function guardarLista(l) { await orig.setItem('perfiles:lista', JSON.stringify(l)); }
export async function cambiarPerfil(id) { activo = id; await orig.setItem('perfiles:activo', id); }
export async function crearPerfil(nombre, emoji) {
  const l = await listaPerfiles();
  const id = Date.now().toString(36);
  await guardarLista([...l, { id, nombre: nombre.trim() || 'Nuevo perfil', emoji: emoji || '🙂' }]);
  return id;
}
export async function renombrarPerfil(id, nombre, emoji) {
  const l = await listaPerfiles();
  await guardarLista(l.map((p) => (p.id === id ? { ...p, nombre: nombre || p.nombre, emoji: emoji || p.emoji } : p)));
}
export async function borrarPerfil(id) {
  if (id === 'principal') return false;
  const all = await orig.getAllKeys();
  await orig.multiRemove(all.filter((x) => x.startsWith(`p:${id}:`)));
  const l = await listaPerfiles();
  await guardarLista(l.filter((p) => p.id !== id));
  if (activo === id) await cambiarPerfil('principal');
  return true;
}
// Lista inicial: el perfil principal toma el nombre de "Sobre ti"
export async function asegurarLista(nombre) {
  const t = await orig.getItem('perfiles:lista');
  if (!t) await guardarLista([{ id: 'principal', nombre: nombre || 'Yo', emoji: '🙂' }]);
}

// Leer un dato guardado de OTRO perfil (para combinar outfits entre perfiles)
export async function leerDePerfil(id, key) {
  try { const t = await orig.getItem((id === 'principal' ? '' : `p:${id}:`) + key); return t ? JSON.parse(t) : null; } catch (e) { return null; }
}
