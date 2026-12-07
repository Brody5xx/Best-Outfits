// 💾 Copia de seguridad COMPLETA: armario + fotos, diario, looks, tallas, "Sobre ti", ajustes, logros, calendario, chat…
import AsyncStorage from '@react-native-async-storage/async-storage';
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

export async function exportarTodo() {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => !NO_GUARDAR.includes(k));
  const pares = await AsyncStorage.multiGet(keys);
  const claves = Object.fromEntries(pares.filter(([, v]) => v != null));
  const fotos = {};
  const juntar = async (lista, pre) => {
    for (const it of lista || []) {
      if (it?.uri && !fotos[pre + it.id]) { try { fotos[pre + it.id] = await new File(it.uri).base64(); } catch (e) {} }
    }
  };
  try { await juntar(JSON.parse(claves['armario:items'] || '[]'), ''); } catch (e) {}
  try { await juntar(JSON.parse(claves['looks:lista'] || '[]'), 'look-'); } catch (e) {}
  const data = { app: 'Best Outfits', version: 2, fecha: new Date().toISOString(), claves, fotos };
  const hoy = new Date().toISOString().slice(0, 10);
  const f = new File(Paths.cache, `best-outfits-copia-${hoy}.json`);
  if (f.exists) f.delete();
  f.create();
  await f.write(JSON.stringify(data));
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
      if (b) it.uri = await escribir(pre + it.id + '.jpg', b);
      else if (it.uri) delete it.uri;
    }
    claves[key] = JSON.stringify(l);
    return l.length;
  };
  const prendas = await arreglar('armario:items', '');
  await arreglar('looks:lista', 'look-');
  await AsyncStorage.multiSet(Object.entries(claves).filter(([k]) => !NO_GUARDAR.includes(k)));
  return { prendas, todo: !!data.claves };
}
