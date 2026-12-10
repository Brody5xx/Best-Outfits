// Íconos de línea (sin emojis) para la barra de abajo y botones
import React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

const P = { fill: 'none', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
export function Icono({ nombre, color = '#2B1E16', size = 24 }) {
  const s = { ...P, stroke: color };
  let d;
  switch (nombre) {
    case 'aprende': d = [<Path key="a" d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5z" {...s} />, <Path key="b" d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5z" {...s} />]; break;
    case 'paleta': d = [<Path key="a" d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.9 1.2-1.8-.5-1.1.2-2.2 1.4-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z" {...s} />, <Circle key="b" cx="7.5" cy="11" r="1.2" fill={color} />, <Circle key="c" cx="10" cy="7" r="1.2" fill={color} />, <Circle key="d" cx="15" cy="7.5" r="1.2" fill={color} />]; break;
    case 'outfits': d = [<Path key="a" d="M12 6a2 2 0 1 1 2-2" {...s} />, <Path key="b" d="M12 6v1.5L3 14h18l-9-6.5" {...s} />, <Path key="c" d="M5 14v5h14v-5" {...s} />]; break;
    case 'ia': d = [<Path key="a" d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" {...s} />, <Path key="b" d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" {...s} />]; break;
    case 'armario': d = [<Rect key="a" x="4" y="3" width="16" height="18" rx="2" {...s} />, <Path key="b" d="M12 3v18M9.5 11v2M14.5 11v2" {...s} />]; break;
    case 'test': d = [<Path key="a" d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3" {...s} />, <Path key="b" d="M7 15h10" {...s} />]; break;
    case 'estilista': d = [<Path key="a" d="M4 5h16v11H9l-4 4v-4H4z" {...s} />, <Path key="b" d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" {...s} strokeWidth={2.6} />]; break;
    case 'guardar': d = [<Path key="a" d="M5 4h11l3 3v13H5z" {...s} />, <Path key="b" d="M8 4v5h7V4M8 20v-6h8v6" {...s} />]; break;
    case 'lavar': d = [<Rect key="a" x="4" y="3" width="16" height="18" rx="2" {...s} />, <Circle key="b" cx="12" cy="13" r="4.5" {...s} />, <Path key="c" d="M9.5 13.5q1.25-1.5 2.5 0t2.5 0" {...s} />, <Path key="d" d="M7 6.5h4" {...s} />]; break;
    case 'varias': d = [<Rect key="a" x="3" y="6" width="18" height="14" rx="2" {...s} />, <Path key="b" d="M7 6V4h10v2M8 11l2 2-2 2M16 11l-2 2 2 2" {...s} />]; break;
    case 'bolso': d = [<Rect key="a" x="4" y="8" width="16" height="12" rx="2.5" {...s} />, <Path key="b" d="M9 8V6a3 3 0 0 1 6 0v2M4 13h16" {...s} />]; break;
    case 'espejo2': d = [<Rect key="a" x="6" y="3" width="12" height="16" rx="6" {...s} />, <Path key="b" d="M9 9l3-3M10 12l5-5M12 19v2M9 21h6" {...s} />]; break;
    case 'vieja': d = [<Path key="a" d="M4 7h16l-1.5 13h-13z" {...s} />, <Path key="b" d="M9 7V5h6v2M10 11l4 4M14 11l-4 4" {...s} />]; break;
    case 'fotoc': d = [<Rect key="a" x="3" y="7" width="18" height="13" rx="2" {...s} />, <Path key="b" d="M8 7l1.5-3h5L16 7" {...s} />, <Circle key="c" cx="12" cy="13.5" r="3.5" {...s} />]; break;
    case 'tallas': d = [<Path key="a" d="M3 9h18v7H3z" {...s} />, <Path key="b" d="M7 9v3M11 9v4M15 9v3M19 9v4" {...s} />]; break;
    case 'gotero': d = [<Path key="a" d="M14.5 4.5l5 5M17 7l-9.5 9.5L5 19l2.5-2.5" {...s} />, <Path key="b" d="M13 6l5 5" {...s} />, <Circle key="c" cx="17.5" cy="6.5" r="2.2" {...s} />]; break;
    case 'recibo': d = [<Path key="a" d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z" {...s} />, <Path key="b" d="M9 8h6M9 12h6M9 16h3" {...s} />]; break;
    case 'conversor': d = [<Path key="a" d="M4 8h13l-3-3M20 16H7l3 3" {...s} />]; break;
    case 'tienda': d = [<Path key="a" d="M5 8h14l-1 12H6z" {...s} />, <Path key="b" d="M9 8V6a3 3 0 0 1 6 0v2" {...s} />]; break;
    case 'presupuesto': d = [<Rect key="a" x="3" y="6" width="18" height="13" rx="2" {...s} />, <Path key="b" d="M3 10h18M15 14.5h3" {...s} />]; break;
    case 'probador': d = [<Path key="a" d="M12 5a1.6 1.6 0 1 1 1.6 1.6c-.9 0-1.6.6-1.6 1.4L4 13.5h16L12 8" {...s} />, <Path key="b" d="M4 13.5V19h16v-5.5" {...s} />]; break;
    case 'cuero': d = [<Rect key="a" x="2.5" y="9.5" width="19" height="5" rx="1" {...s} />, <Rect key="b" x="8" y="8" width="5" height="8" rx="1" {...s} />, <Path key="c" d="M10.5 12h6" {...s} />]; break;
    case 'valor': d = [<Path key="a" d="M6 4h12l3 5-9 11L3 9z" {...s} />, <Path key="b" d="M3 9h18M9 4l3 16M15 4l-3 16" {...s} />]; break;
    case 'barba': d = [<Path key="a" d="M5 9c0 7 3 11 7 11s7-4 7-11" {...s} />, <Path key="b" d="M5 9c2 2 4 2 7 2s5 0 7-2M9.5 14.5q2.5-1.5 5 0" {...s} />, <Path key="c" d="M7 6.5q5-4 10 0" {...s} />]; break;
    case 'gafas2': d = [<Circle key="a" cx="7" cy="13" r="3.5" {...s} />, <Circle key="b" cx="17" cy="13" r="3.5" {...s} />, <Path key="c" d="M10.5 13q1.5-1.5 3 0M3.5 13L2 9M20.5 13L22 9" {...s} />]; break;
    case 'barbero': d = [<Path key="a" d="M9 3h6v18H9z" {...s} />, <Path key="b" d="M9 7l6 3M9 12l6 3M9 17l6 3" {...s} />]; break;
    case 'piel': d = [<Path key="a" d="M9 3h6v3H9zM8 6h8l1 3v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9z" {...s} />, <Path key="b" d="M10 13h4" {...s} />]; break;
    case 'trabajo': d = [<Path key="a" d="M4 14a8 8 0 0 1 16 0" {...s} />, <Path key="b" d="M2.5 14h19v2.5h-19z" {...s} />, <Path key="c" d="M10 6.2V4h4v2.2M12 6v8" {...s} />]; break;
    case 'sorpresa': d = [<Rect key="a" x="4" y="9" width="16" height="11" rx="1.5" {...s} />, <Path key="b" d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z" {...s} />]; break;
    case 'mano': d = [<Path key="a" d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10m0-5.5a1.5 1.5 0 0 1 3 0V10m0-3.5a1.5 1.5 0 0 1 3 0V12m0-3a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L4.5 14a1.5 1.5 0 0 1 2.5-1.6L7 13" {...s} />]; break;
    case 'recrear': d = [<Rect key="a" x="3" y="5" width="18" height="14" rx="2" {...s} />, <Circle key="b" cx="9" cy="10" r="2" {...s} />, <Path key="c" d="M21 16l-5-5-8 8" {...s} />]; break;
    case 'favoritos': d = [<Path key="a" d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" {...s} />]; break;
    case 'perfume': d = [<Rect key="a" x="6" y="9" width="12" height="12" rx="2.5" {...s} />, <Path key="b" d="M10 9V6h4v3M12 6V3M9 3h5" {...s} />]; break;
    case 'combinar': d = [<Circle key="a" cx="8" cy="8" r="3" {...s} />, <Circle key="b" cx="16" cy="8" r="3" {...s} />, <Path key="c" d="M3 20c0-3 2.2-5 5-5s5 2 5 5M11 20c0-3 2.2-5 5-5s5 2 5 5" {...s} />]; break;
    case 'cuidado': d = [<Rect key="a" x="4" y="3" width="16" height="18" rx="2" {...s} />, <Circle key="b" cx="12" cy="13" r="4.5" {...s} />, <Path key="c" d="M7 6.5h.01M10 6.5h.01" {...s} strokeWidth={2.4} />]; break;
    case 'calendario': d = [<Rect key="a" x="3.5" y="5" width="17" height="15" rx="2" {...s} />, <Path key="b" d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" {...s} />]; break;
    case 'album': d = [<Rect key="a" x="3" y="6" width="18" height="14" rx="2" {...s} />, <Circle key="b" cx="12" cy="13" r="3.5" {...s} />, <Path key="c" d="M8 6l1.5-2h5L16 6" {...s} />]; break;
    case 'colores': d = [<Circle key="a" cx="12" cy="12" r="8.5" {...s} />, <Circle key="b" cx="12" cy="12" r="3" {...s} />, <Path key="c" d="M12 3.5V9M12 15v5.5M3.5 12H9M15 12h5.5" {...s} />]; break;
    case 'progreso': d = [<Path key="a" d="M4 20h16M6 16l4-5 3 3 5-7" {...s} />, <Path key="b" d="M15 7h3v3" {...s} />]; break;
    case 'capsula': d = [<Path key="a" d="M4 8l8-4 8 4v8l-8 4-8-4z" {...s} />, <Path key="b" d="M4 8l8 4 8-4M12 12v8" {...s} />]; break;
    case 'semana': d = [<Rect key="a" x="3.5" y="5" width="17" height="15" rx="2" {...s} />, <Path key="b" d="M3.5 10h17M8 3v4M16 3v4M7 14h10" {...s} />]; break;
    case 'planear': d = [<Path key="a" d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" {...s} />, <Circle key="b" cx="12" cy="10" r="2.3" {...s} />]; break;
    case 'evento': d = [<Path key="a" d="M5 20l3.5-11L15 15.5z" {...s} />, <Path key="b" d="M14 4l.5 2M19 6l-1.5 1.5M20 11l-2-.5M11 6.5c1.5 1 2 2.5 1.5 4" {...s} />]; break;
    case 'maleta': d = [<Rect key="a" x="4" y="7" width="16" height="12" rx="2" {...s} />, <Path key="b" d="M9 7V5h6v2M4 12h16" {...s} />]; break;
    case 'compras': d = [<Path key="a" d="M5 8h14l-1 12H6z" {...s} />, <Path key="b" d="M9 8V6a3 3 0 0 1 6 0v2" {...s} />]; break;
    case 'compro': d = [<Path key="a" d="M4 4h2l2.5 11h10L21 7H7" {...s} />, <Circle key="b" cx="10" cy="19" r="1.3" {...s} />, <Circle key="c" cx="17" cy="19" r="1.3" {...s} />, <Path key="d" d="M11 10.5l2 2 3.5-3.5" {...s} />]; break;
    case 'deseos': d = [<Path key="a" d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" {...s} />]; break;
    case 'espejo': d = [<Path key="a" d="M12 3c3.6 0 6 3.4 6 8s-2.4 8-6 8-6-3.4-6-8 2.4-8 6-8z" {...s} />, <Path key="b" d="M9.5 8.5l3-2M9 12l5-4M12 21v-2M9 21h6" {...s} />]; break;
    case 'compartir': d = [<Path key="a" d="M12 15V3M8 7l4-4 4 4" {...s} />, <Path key="b" d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" {...s} />]; break;
    case 'tijeras': d = [<Circle key="a" cx="6" cy="17" r="3" {...s} />, <Circle key="b" cx="6" cy="7" r="3" {...s} />, <Path key="c" d="M8.5 8.8L20 18M8.5 15.2L20 6" {...s} />]; break;
    case 'buscar': d = [<Circle key="a" cx="10.5" cy="10.5" r="6.5" {...s} />, <Path key="b" d="M15.5 15.5L21 21" {...s} />]; break;
    case 'camara': d = [<Path key="a" d="M4 8h3.5l1.5-2.5h6L16.5 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" {...s} />, <Circle key="b" cx="12" cy="13" r="3.5" {...s} />]; break;
    default: d = [<Circle key="a" cx="12" cy="12" r="8" {...s} />];
  }
  return <Svg width={size} height={size} viewBox="0 0 24 24">{d}</Svg>;
}
