// 🌎 Idioma: español (original) o inglés. Los textos se traducen solos con la IA y se guardan en el teléfono.
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const K = 'idioma';
const KD = 'idioma:en';
let lang = 'es';
let dic = {};
const oyentes = new Set();
let version = 0;
let traductor = null;
const pendientes = new Set();
let timer = null;
let guardarTimer = null;

// Lo más importante ya viene traducido (sirve sin IA)
const BASE_EN = {
  'Aprende': 'Learn', 'Paleta': 'Palette', 'Outfits': 'Outfits', 'IA': 'AI', 'Armario': 'Closet', 'Test': 'Test',
  'Empezar →': 'Get started →', 'Siguiente →': 'Next →', '¿Cómo te llamas?': 'What is your name?', '¿Te visto como…?': 'Dress me as…',
  'Hombre': 'Man', 'Mujer': 'Woman', 'Conecta la IA (gratis)': 'Connect the AI (free)', 'Lo hago después': "I'll do it later",
  'Tu colorimetría': 'Your color analysis', '🤳 Tomarme una selfie': '🤳 Take a selfie', '🖼️ Galería': '🖼️ Gallery',
  'Ya sé mi estación / elegir a mano': 'I know my season / choose manually', '✅ Esta es mi estación': '✅ This is my season',
  '📷 Tomar otra foto': '📷 Take another photo', 'Entrar a mi app →': 'Open my app →', 'Conectar la IA': 'Connect the AI',
  '← Volver': '← Back', 'Cancelar': 'Cancel', 'Guardar': 'Save', 'Listo': 'Done', 'OK': 'OK', 'Sí': 'Yes', 'No': 'No',
  '⚙️ Ajustes': '⚙️ Settings', 'Mi colorimetría': 'My color analysis', 'Comparte Best Outfits': 'Share Best Outfits',
  'Mi armario': 'My closet', '☀️ ¿Qué me pongo hoy?': '☀️ What should I wear today?', '✨ Vísteme': '✨ Dress me', '🔄 Otro outfit': '🔄 Another outfit',
  '✅ Me lo pongo hoy': "✅ I'm wearing it today", 'Primavera': 'Spring', 'Verano': 'Summer', 'Otoño': 'Autumn', 'Invierno': 'Winter',
  'Tu tienda de colores': 'Your colors', 'Analizando tu piel, ojos, cabello y contraste… 🔍': 'Analyzing your skin, eyes, hair and contrast… 🔍',
  'Tu estilista personal con inteligencia artificial. Descubre los colores que te favorecen, organiza tu ropa y vístete increíble todos los días.':
    'Your personal AI stylist. Discover the colors that flatter you, organize your clothes and look amazing every day.',
  '🎨 Tu paleta de colores con una selfie': '🎨 Your color palette from a selfie', '👕 Tu armario con fotos': '👕 Your closet with photos',
  '✨ Outfits del día según el clima y tu agenda': '✨ Daily outfits based on weather and your schedule', '👩‍🎨 Una estilista que te conoce': '👩‍🎨 A stylist who knows you',
  'La IA es la que mira tus fotos y te da consejos. Es gratis: solo necesitas una clave. Sigue los pasos, toma 2 minutos.':
    'The AI looks at your photos and gives you advice. It is free: you only need a key. Follow the steps, it takes 2 minutes.',
  'Con una selfie, la IA mira tu piel, ojos y cabello y te dice tu estación: los colores que te hacen ver mejor.':
    'With a selfie, the AI looks at your skin, eyes and hair and tells you your season: the colors that make you look your best.',
};

export const getIdioma = () => lang;
export const enIngles = () => lang === 'en';
export function setTraductor(fn) { traductor = fn; }
function avisar() { version += 1; oyentes.forEach((f) => f(version)); }

export async function cargarIdioma() {
  try {
    lang = (await AsyncStorage.getItem(K)) || 'es';
    const t = await AsyncStorage.getItem(KD);
    dic = { ...BASE_EN, ...(t ? JSON.parse(t) : {}) };
  } catch (e) { dic = { ...BASE_EN }; }
  avisar();
  return lang;
}
export async function setIdioma(l) {
  lang = l === 'en' ? 'en' : 'es';
  await AsyncStorage.setItem(K, lang);
  avisar();
}

const traducible = (s) => typeof s === 'string' && s.trim().length > 1 && /[a-záéíóúñ¿¡]/i.test(s) && s.length < 900;

function encolar(s) {
  if (!traductor || pendientes.has(s)) return;
  pendientes.add(s);
  clearTimeout(timer);
  timer = setTimeout(procesar, 500);
}
let ocupado = false;
async function procesar() {
  if (ocupado || !pendientes.size) return;
  ocupado = true;
  const lote = [...pendientes].slice(0, 50);
  try {
    const r = await traductor(lote);
    lote.forEach((s, i) => { if (r && typeof r[i] === 'string' && r[i].trim()) dic[s] = r[i]; pendientes.delete(s); });
    clearTimeout(guardarTimer);
    guardarTimer = setTimeout(() => {
      const propio = Object.fromEntries(Object.entries(dic).filter(([k]) => !(k in BASE_EN)).slice(-4000));
      AsyncStorage.setItem(KD, JSON.stringify(propio)).catch(() => {});
    }, 1500);
    avisar();
  } catch (e) {
    lote.forEach((s) => pendientes.delete(s));
  } finally {
    ocupado = false;
    if (pendientes.size) timer = setTimeout(procesar, 800);
  }
}

// Traduce un texto (si está en inglés y aún no se tradujo, lo pide y devuelve el original mientras tanto)
export function t(s) {
  if (lang === 'es' || !traducible(s)) return s;
  // conserva espacios al inicio/final (ej. "Nota ")
  const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const core = m[2];
  if (dic[core]) return m[1] + dic[core] + m[3];
  encolar(core);
  return s;
}
export function tHijos(children) {
  if (lang === 'es') return children;
  if (typeof children === 'string') return t(children);
  if (Array.isArray(children)) return children.map((c) => (typeof c === 'string' ? t(c) : c));
  return children;
}
// Hook: vuelve a pintar cuando llegan traducciones
export function useIdioma() {
  const [, setV] = useState(version);
  useEffect(() => { oyentes.add(setV); return () => oyentes.delete(setV); }, []);
  return lang;
}
