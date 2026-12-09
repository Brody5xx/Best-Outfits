import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { File, Directory, Paths } from 'expo-file-system';

// Abre la cámara o la galería. Devuelve la dirección de la foto o null.
export async function tomarFoto(desde) {
  const cam = desde === 'camara' || desde === 'selfie';
  try {
    if (cam) {
      const p = await ImagePicker.requestCameraPermissionsAsync();
      if (!p.granted) { Alert.alert('Permiso', 'Necesito permiso para usar la cámara.'); return null; }
    }
    const opts = { mediaTypes: ['images'], quality: 0.85, allowsEditing: desde !== 'selfie' };
    if (desde === 'selfie') opts.cameraType = ImagePicker.CameraType.front;
    const r = cam ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (r.canceled || !r.assets || !r.assets[0]) return null;
    return r.assets[0].uri;
  } catch (e) {
    Alert.alert('Ups', 'No se pudo abrir la ' + (cam ? 'cámara' : 'galería') + '.');
    return null;
  }
}

// Achica la foto (más rápida para la IA y ocupa menos espacio)
export async function achicar(uri, ancho = 720, base64 = false) {
  const ctx = ImageManipulator.manipulate(uri);
  ctx.resize({ width: ancho });
  const img = await ctx.renderAsync();
  return img.saveAsync({ compress: 0.7, format: SaveFormat.JPEG, base64 });
}

// ✂️ Recorta un pedazo de la foto. caja = [x, y, ancho, alto] en fracciones de 0 a 1
export async function recortar(uri, caja, ancho = 720) {
  const img0 = await ImageManipulator.manipulate(uri).renderAsync();
  const W = img0.width, H = img0.height;
  const [x, y, w, h] = caja;
  const ctx = ImageManipulator.manipulate(uri);
  ctx.crop({ originX: Math.round(x * W), originY: Math.round(y * H), width: Math.max(10, Math.round(w * W)), height: Math.max(10, Math.round(h * H)) });
  ctx.resize({ width: ancho });
  const img = await ctx.renderAsync();
  return img.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
}

// Guarda la foto para siempre dentro de la app (carpeta "armario")
// ⚡ Miniatura para que el armario cargue rápido
export const miniDe = (uri) => (uri ? uri.replace(/(\.(jpg|jpeg|png))$/i, '-t$1') : uri);
export async function crearMini(uri) {
  try {
    const png = /\.png$/i.test(uri);
    const ctx = ImageManipulator.manipulate(uri);
    ctx.resize({ width: 260 });
    const r = await (await ctx.renderAsync()).saveAsync({ format: png ? SaveFormat.PNG : SaveFormat.JPEG, compress: 0.7 });
    const dest = new File(miniDe(uri));
    if (dest.exists) dest.delete();
    new File(r.uri).copySync(dest);
    return dest.uri;
  } catch (e) { return null; }
}
export async function guardarFoto(uri, id, png = false) {
  let chica;
  if (png) { const ctx = ImageManipulator.manipulate(uri); ctx.resize({ width: 900 }); chica = await (await ctx.renderAsync()).saveAsync({ format: SaveFormat.PNG }); }
  else chica = await achicar(uri, 900);
  const dir = new Directory(Paths.document, 'armario');
  if (!dir.exists) dir.create({ intermediates: true });
  const dest = new File(dir, id + (png ? '.png' : '.jpg'));
  if (dest.exists) dest.delete();
  new File(chica.uri).copySync(dest);
  return dest.uri;
}

export function borrarFoto(uri) {
  try { const f = new File(uri); if (f.exists) f.delete(); } catch (e) {}
  try { const m = new File(miniDe(uri)); if (m.exists) m.delete(); } catch (e) {}
}

// ✂️ Quita el fondo de la foto de una prenda (inteligencia del teléfono, sin internet). Devuelve null si no se pudo.
export async function quitarFondo(uri) {
  try {
    const { removeBackground } = require('@six33/react-native-bg-removal');
    const r = await removeBackground(uri, { trim: true });
    return typeof r === 'string' && r ? r : null;
  } catch (e) {
    return null;
  }
}

// Varias fotos de la galería de una vez
export async function tomarFotos(max = 20) {
  try {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) return [];
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85, allowsMultipleSelection: true, selectionLimit: max });
    if (r.canceled || !r.assets) return [];
    return r.assets.map((a) => a.uri);
  } catch (e) { return []; }
}
