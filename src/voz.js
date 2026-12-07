// 🎙️ Hablar con la estilista: tu voz → texto (Groq Whisper) y su respuesta en voz alta
import * as Speech from 'expo-speech';
import { leerClave, SIN_CLAVE } from './ia';
import { enIngles } from './idioma';

export async function transcribir(uri) {
  const clave = await leerClave();
  if (!clave) throw new Error(SIN_CLAVE);
  const fd = new FormData();
  fd.append('file', { uri, name: 'voz.m4a', type: 'audio/m4a' });
  fd.append('language', enIngles() ? 'en' : 'es');
  let ultimo = 'No pude entender el audio.';
  for (const model of ['whisper-large-v3-turbo', 'whisper-large-v3']) {
    fd.set ? fd.set('model', model) : fd.append('model', model);
    try {
      const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + clave }, body: fd });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.text) return j.text.trim();
      ultimo = j.error?.message || ultimo;
    } catch (e) { ultimo = 'Sin internet o la IA no contestó.'; }
  }
  throw new Error(ultimo);
}

let vozElegida;
let vozIngles = false;
async function vozEs() {
  if (vozElegida !== undefined) return vozElegida;
  try {
    const l = (await Speech.getAvailableVoicesAsync()).filter((v) => (v.language || '').toLowerCase().startsWith(enIngles() ? 'en' : 'es'));
    const fem = l.find((v) => /female|mujer|f\d|esf|esc|-x-es[a-z]?f/i.test(v.identifier + ' ' + v.name) && !/network/i.test(v.identifier))
      || l.find((v) => (enIngles() ? /en-us/i : /es-(us|mx|419)/i).test(v.language) && !/network/i.test(v.identifier)) || l[0];
    vozElegida = fem ? fem.identifier : null;
  } catch (e) { vozElegida = null; }
  return vozElegida;
}

// Quita bloques de outfit, enlaces y emojis para que suene natural
export function limpiarParaVoz(t) {
  return (t || '')
    .replace(/\[\[[\s\S]*?\]\]/g, ' ')
    .replace(/#[0-9a-f]{6}/gi, '')
    .replace(/[*_`#>]/g, '')
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function hablar(t, alTerminar) {
  const texto = limpiarParaVoz(t);
  if (!texto) return;
  await Speech.stop().catch(() => {});
  if (enIngles() !== vozIngles) { vozElegida = undefined; vozIngles = enIngles(); }
  const voice = await vozEs();
  Speech.speak(texto.slice(0, 3800), { language: enIngles() ? 'en-US' : 'es-US', voice: voice || undefined, pitch: 1.05, rate: 1.0, onDone: alTerminar, onStopped: alTerminar, onError: alTerminar });
}
export const callar = () => Speech.stop().catch(() => {});
