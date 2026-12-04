import { Platform } from 'react-native';

export const C = {
  bg: '#F7F2E8',
  card: '#FFFDF8',
  line: '#E3D9C6',
  chip: '#EDE3D0',
  ink: '#2B1E16',
  soft: '#4A3A2E',
  muted: '#6B5A4C',
  accent: '#6D1A2A',
  good: '#1F4D2B',
  bad: '#8B1E1E',
  white: '#FFFFFF',
  panel: '#2B1E16',
  panelText: '#F7F2E8',
  panelMuted: '#CBBBA4',
  tip: '#FFF7E6',
  tipLine: '#EED9B0',
  okBg: '#E8F0E4',
  okLine: '#9FB89F',
  badBg: '#F6E1DD',
  badLine: '#D9A3A3',
  warnBg: '#F6ECD6',
  warn: '#9A6B14',
};

const CLARO = { ...C };
const OSCURO = {
  bg: '#16110D', card: '#211A15', line: '#3A2F27', chip: '#2F2620', ink: '#F2E9DC', soft: '#D8CBB8', muted: '#A8998A',
  accent: '#B8485A', good: '#8CC49A', bad: '#E8857A', white: '#FFFFFF', panel: '#2E241D', panelText: '#F2E9DC', panelMuted: '#B8A890',
  tip: '#2E2618', tipLine: '#5A4A2A', okBg: '#1E2A1F', okLine: '#3F5F45', badBg: '#2E1C1A', badLine: '#6A3A35', warnBg: '#2E2616', warn: '#D9AE5A',
};
export let oscuro = false;
// Cambia todos los colores de la app (después se vuelve a dibujar todo)
export function aplicarTema(o) {
  oscuro = !!o;
  Object.assign(C, o ? OSCURO : CLARO);
  T.h1.color = C.ink; T.h2.color = C.ink; T.h3.color = C.ink;
  T.body.color = C.soft; T.small.color = C.muted; T.label.color = C.muted;
  card.backgroundColor = C.card; card.borderColor = C.line;
}

export const serif = Platform.select({ android: 'serif', ios: 'Georgia', default: 'serif' });

export const T = {
  h1: { fontFamily: serif, fontSize: 34, fontWeight: '700', color: C.ink },
  h2: { fontFamily: serif, fontSize: 24, fontWeight: '700', color: C.ink },
  h3: { fontFamily: serif, fontSize: 19, fontWeight: '700', color: C.ink },
  body: { fontSize: 15, lineHeight: 22, color: C.soft },
  small: { fontSize: 13, lineHeight: 18, color: C.muted },
  label: { fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase', color: C.muted, fontWeight: '600' },
};

export const card = {
  backgroundColor: C.card,
  borderRadius: 18,
  borderWidth: 1,
  borderColor: C.line,
};
