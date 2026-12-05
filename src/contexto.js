// Lo que el usuario está viendo en la pantalla ahora mismo (para que la estilista lo sepa)
let actual = { pantalla: '', detalle: '', foto: null };
const oyentes = new Set();
export function setPantalla(pantalla, detalle = '', foto = null) {
  actual = { pantalla, detalle: String(detalle || '').slice(0, 3500), foto };
  oyentes.forEach((f) => f(actual));
}
export function agregarDetalle(extra) {
  actual = { ...actual, detalle: (actual.detalle + '\n' + extra).slice(0, 3500) };
}
export const getPantalla = () => actual;
let captura = null;
export const setCaptura = (u) => { captura = u; };
export const getCaptura = () => captura;
export function alCambiarPantalla(fn) { oyentes.add(fn); return () => oyentes.delete(fn); }

export const ropaTxt = (r) => {
  if (!r) return '';
  const p = (k, x) => (x ? `${k}: ${x.tipo} ${x.hex}${x.hex2 ? '+' + x.hex2 : ''}` : '');
  return [p('encima', r.encima), p('arriba', r.arriba), p('abajo', r.abajo), p('zapatos', r.zapatos), r.cinturon ? 'cinturón ' + r.cinturon : '', r.gorra ? 'gorra ' + r.gorra : ''].filter(Boolean).join(', ');
};
