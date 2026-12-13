// Carga cada pantalla solo cuando se usa: la app abre más rápido
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const anterior = config.transformer.getTransformOptions;
config.transformer.getTransformOptions = async (...args) => {
  const base = anterior ? await anterior(...args) : {};
  return { ...base, transform: { ...(base && base.transform), experimentalImportSupport: false, inlineRequires: true } };
};
module.exports = config;
