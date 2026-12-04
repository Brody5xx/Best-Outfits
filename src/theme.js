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
};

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
