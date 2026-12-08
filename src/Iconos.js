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
    default: d = [<Circle key="a" cx="12" cy="12" r="8" {...s} />];
  }
  return <Svg width={size} height={size} viewBox="0 0 24 24">{d}</Svg>;
}
