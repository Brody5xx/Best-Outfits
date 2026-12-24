import { Platform } from 'react-native';

// Estilo "liquid": gris plateado, tarjetas de vidrio y naranja
export const C = {
  bg: '#E6E6EB',
  card: '#F7F7F9',
  line: '#FFFFFF',
  chip: '#ECECF0',
  ink: '#1C1C21',
  soft: '#3B3B44',
  muted: '#85858F',
  accent: '#F0702E',
  accent2: '#FBA56B',
  good: '#2F9E6B',
  bad: '#E5484D',
  white: '#FFFFFF',
  panel: '#1C1C21',
  panelText: '#FFFFFF',
  panelMuted: '#A9A9B3',
  tip: '#FDEADB',
  tipLine: '#F8CBA8',
  okBg: '#E3F3EA',
  okLine: '#A6D8BC',
  badBg: '#FBE4E2',
  badLine: '#F1B0AA',
  warnBg: '#FDEFDF',
  warn: '#C9721C',
  sombra: '#7D7D93',
};

const CLARO = { ...C };
const OSCURO = {
  bg: '#121214', card: '#1E1E22', line: '#2E2E34', chip: '#2A2A30', ink: '#F3F3F6', soft: '#D0D0D8', muted: '#8E8E9A',
  accent: '#F5813F', accent2: '#FBA56B', good: '#5CC98F', bad: '#FF7A7A', white: '#FFFFFF', panel: '#2A2A30', panelText: '#F3F3F6', panelMuted: '#A9A9B3',
  tip: '#33241A', tipLine: '#6A4126', okBg: '#18281F', okLine: '#2F5A40', badBg: '#2E1A1A', badLine: '#6A3333', warnBg: '#30261A', warn: '#F0A55A', sombra: '#000000',
};
export let oscuro = false;
// Cambia todos los colores de la app (después se vuelve a dibujar todo)
export function aplicarTema(o) {
  oscuro = !!o;
  Object.assign(C, o ? OSCURO : CLARO);
  T.h1.color = C.ink; T.h2.color = C.ink; T.h3.color = C.ink;
  T.body.color = C.soft; T.small.color = C.muted; T.label.color = C.muted;
  card.backgroundColor = C.card; card.borderColor = C.line; card.shadowColor = C.sombra;
}

// letras limpias y modernas (como en las apps de vidrio)
export const serif = Platform.select({ android: 'sans-serif', ios: 'System', default: undefined });

export const T = {
  h1: { fontFamily: serif, fontSize: 32, fontWeight: '600', color: C.ink, letterSpacing: -0.6 },
  h2: { fontFamily: serif, fontSize: 23, fontWeight: '600', color: C.ink, letterSpacing: -0.3 },
  h3: { fontFamily: serif, fontSize: 18, fontWeight: '600', color: C.ink },
  body: { fontSize: 15, lineHeight: 22, color: C.soft },
  small: { fontSize: 13, lineHeight: 18, color: C.muted },
  label: { fontSize: 12, letterSpacing: 0.2, color: C.muted, fontWeight: '600' },
};

export const card = {
  backgroundColor: C.card,
  borderRadius: 24,
  borderWidth: 1,
  borderColor: C.line,
  shadowColor: C.sombra,
  shadowOpacity: 0.16,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
};
