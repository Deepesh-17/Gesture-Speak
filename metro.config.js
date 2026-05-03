const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('json', 'ttf', 'otf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg');
config.resolver.sourceExts = [...config.resolver.sourceExts, 'jsx', 'js', 'ts', 'tsx', 'cjs', 'mjs'];
config.transformer.unstable_allowRequireContext = true;
module.exports = config;
