const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.resolveRequest = (context, moduleName, platform) => {
  // @react-three/fiber carga three con require(), y esa variante CommonJS llama a
  // process.emitWarning, que no existe en React Native. Se usa siempre la ESM.
  if (moduleName === 'three') {
    return context.resolveRequest({ ...context, isESMImport: true }, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
