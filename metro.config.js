const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add packages that are causing the 'import.meta' issue here
const nodeModulesPaths = [
  'zustand', 
  '@react-navigation'
];

config.resolver.nodeModulesPaths = nodeModulesPaths;

module.exports = config;