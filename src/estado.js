// Estado global simple: género y estación de la persona que usa la app
let actual = { genero: 'hombre', estacion: 'otono-profundo' };
export const getEstado = () => actual;
export const esMujer = () => actual.genero === 'mujer';
export function setEstado(p) { actual = { ...actual, ...(p || {}) }; }
