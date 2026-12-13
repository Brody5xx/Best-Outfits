// 💾 Copia de seguridad COMPLETA: armario + fotos, diario, looks, tallas, "Sobre ti", ajustes, logros, calendario, chat…
import AsyncStorage from '@react-native-async-storage/async-storage';
import { perfilActivo } from './perfiles';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { File, Directory, Paths } from 'expo-file-system';

const NO_GUARDAR = ['ia:groq']; // la clave de la IA no va en el archivo (por seguridad)
export const KEY_ULTIMA = 'respaldo:ultima';

export async function ultimaCopia() {
  const t = await AsyncStorage.getItem(KEY_ULTIMA).catch(() => null);
  if (!t) return null;
  return Math.floor((Date.now() - new Date(t).getTime()) / 86400000);
}

// Arma el texto de la copia (todo + fotos)
async function armarCopia() {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => !NO_GUARDAR.includes(k));
  const pares = await AsyncStorage.multiGet(keys);
  const claves = Object.fromEntries(pares.filter(([, v]) => v != null));
  const fotos = {};
  const yaGuardadas = new Set();
  const juntar = async (lista, pre) => {
    for (const it of lista || []) {
      if (it?.uri && !fotos[pre + it.id]) { try { fotos[pre + it.id] = await new File(it.uri).base64(); yaGuardadas.add(it.uri); } catch (e) {} }
    }
  };
  try { await juntar(JSON.parse(claves['armario:items'] || '[]'), ''); } catch (e) {}
  try { await juntar(JSON.parse(claves['looks:lista'] || '[]'), 'look-'); } catch (e) {}
  try { await juntar(JSON.parse(claves['espejo:historial'] || '[]'), 'esp-'); } catch (e) {}
  try { await juntar(JSON.parse(claves['escaner:deseos'] || '[]'), 'des-'); } catch (e) {}
  try {
    const m = JSON.parse(claves['diario:fotos'] || '{}');
    await juntar(Object.entries(m).map(([f, uri]) => ({ id: f, uri })), 'dia-');
  } catch (e) {}
  // Todas las demás fotos guardadas por la app (recibos, cortes, escaneos de piel, perfiles…)
  const RE = /file:\/\/[^"\\\s]+\.(?:jpe?g|png|webp)/gi;
  const extra = new Set();
  Object.values(claves).forEach((v) => { (String(v).match(RE) || []).forEach((u) => { if (!yaGuardadas.has(u)) extra.add(u); }); });
  for (const u of extra) { try { fotos['x:' + u] = await new File(u).base64(); } catch (e) {} }
  return { texto: JSON.stringify({ app: 'Best Outfits', version: 2, fecha: new Date().toISOString(), claves, fotos }), claves, fotos };
}

export async function exportarTodo() {
  const { texto, claves, fotos } = await armarCopia();
  const hoy = new Date().toISOString().slice(0, 10);
  const f = new File(Paths.cache, `best-outfits-copia-${hoy}.json`);
  if (f.exists) f.delete();
  f.create();
  await f.write(texto);
  await Sharing.shareAsync(f.uri, { mimeType: 'application/json', dialogTitle: 'Guarda la copia (Google Drive o Archivos)' });
  await AsyncStorage.setItem(KEY_ULTIMA, new Date().toISOString());
  return { prendas: JSON.parse(claves['armario:items'] || '[]').length, fotos: Object.keys(fotos).length };
}

export async function importarTodo() {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', '*/*'], copyToCacheDirectory: true });
  if (r.canceled || !r.assets?.[0]) return null;
  const data = JSON.parse(await new File(r.assets[0].uri).text());
  if (data.app !== 'Best Outfits') throw new Error('Ese archivo no es una copia de Best Outfits.');
  // Copias viejas (versión 1) solo traían armario, tallas y looks
  const claves = data.claves || {
    'armario:items': JSON.stringify(data.items || []),
    'armario:tallas': JSON.stringify(data.tallas || {}),
    'looks:lista': JSON.stringify(data.looks || []),
  };
  const dir = new Directory(Paths.document, 'armario');
  if (!dir.exists) dir.create({ intermediates: true });
  const escribir = async (nombre, b64) => {
    const f = new File(dir, nombre);
    if (f.exists) f.delete();
    f.create();
    await f.write(b64, { encoding: 'base64' });
    return f.uri;
  };
  const arreglar = async (key, pre) => {
    if (!claves[key]) return 0;
    const l = JSON.parse(claves[key]);
    for (const it of l) {
      const b = data.fotos?.[pre + it.id];
      it.mini = false;
      if (b) it.uri = await escribir(pre + it.id + '.jpg', b);
      else if (it.uri) delete it.uri;
    }
    claves[key] = JSON.stringify(l);
    return l.length;
  };
  const prendas = await arreglar('armario:items', '');
  await arreglar('looks:lista', 'look-');
  await arreglar('espejo:historial', 'esp-');
  await arreglar('escaner:deseos', 'des-');
  if (claves['diario:fotos']) {
    const m = JSON.parse(claves['diario:fotos']);
    for (const f of Object.keys(m)) {
      const b = data.fotos?.['dia-' + f];
      if (b) m[f] = await escribir('dia-' + f + '.jpg', b); else delete m[f];
    }
    claves['diario:fotos'] = JSON.stringify(m);
  }
  // Las demás fotos: las escribo y cambio la dirección vieja por la nueva en todos los datos
  const cambios = [];
  let n = 0;
  for (const [k, b64] of Object.entries(data.fotos || {})) {
    if (!k.startsWith('x:')) continue;
    const viejo = k.slice(2);
    const ext = (viejo.match(/\.(jpe?g|png|webp)$/i) || ['.jpg'])[0];
    try { const nuevo = await escribir('x-' + Date.now().toString(36) + '-' + (n++) + ext, b64); cambios.push([viejo, nuevo]); } catch (e) {}
  }
  if (cambios.length) Object.keys(claves).forEach((k) => { let v = claves[k]; cambios.forEach(([a, b]) => { if (v.includes(a)) v = v.split(a).join(b); }); claves[k] = v; });
  await AsyncStorage.multiSet(Object.entries(claves).filter(([k]) => !NO_GUARDAR.includes(k)));
  return { prendas, todo: !!data.claves };
}

// ---------- 🔒 Copia automática semanal en una carpeta del teléfono ----------
export const KEY_CARPETA = 'respaldo:carpeta';
const nombreAuto = () => (perfilActivo() === 'principal' ? 'best-outfits-copia-automatica.json' : `best-outfits-copia-automatica-${perfilActivo()}.json`);
export async function elegirCarpeta() {
  const dir = await Directory.pickDirectoryAsync();
  if (!dir?.uri) return null;
  await AsyncStorage.setItem(KEY_CARPETA, dir.uri);
  await copiaAutomatica(true);
  return dir.uri;
}
export const carpetaCopia = () => AsyncStorage.getItem(KEY_CARPETA).catch(() => null);
export async function quitarCarpeta() { await AsyncStorage.removeItem(KEY_CARPETA); }
let corriendo = false;
export async function copiaAutomatica(forzar = false) {
  if (corriendo) return false;
  const uri = await carpetaCopia();
  if (!uri) return false;
  const dias = await ultimaCopia();
  if (!forzar && dias !== null && dias < 7) return false;
  corriendo = true;
  try {
    const { texto } = await armarCopia();
    const dir = new Directory(uri);
    try { dir.list().forEach((x) => { if (x.name === nombreAuto() && x instanceof File) x.delete(); }); } catch (e) {}
    const f = dir.createFile(nombreAuto(), 'application/json');
    await f.write(texto);
    await AsyncStorage.setItem(KEY_ULTIMA, new Date().toISOString());
    return true;
  } catch (e) {
    return false;
  } finally { corriendo = false; }
}
