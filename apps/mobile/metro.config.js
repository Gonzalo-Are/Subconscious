const { withNativeWind } = require("nativewind/metro");
const { getDefaultConfig } = require("expo/metro-config");
const path = require("node:path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// Enable require.context for expo-router compatibility
config.transformer = config.transformer || {};
config.transformer.unstable_allowRequireContext = true;

// Enable package exports and force CJS resolution for zustand (ESM uses import.meta)
config.resolver = config.resolver || {};
config.resolver.unstable_enablePackageExports = true;
const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "zustand" || moduleName.startsWith("zustand/")) {
    return {
      type: "sourceFile",
      filePath: require.resolve(moduleName),
    };
  }
  if (typeof originalResolveRequest === "function") {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

// Watch the whole workspace
// config.watchFolders = [workspaceRoot];

// Optimize watchFolders for Windows performance
// Only watch the root node_modules and specific local packages
config.watchFolders = [
  path.resolve(workspaceRoot, "node_modules"),
  path.resolve(workspaceRoot, "packages/schemas"),
];

// Ensure Metro can resolve modules from the workspace root
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

// Make Metro follow pnpm/Yarn symlinks
config.resolver.unstable_enableSymlinks = true;

config.resolver.sourceExts = Array.from(new Set([...(config.resolver.sourceExts || []), "mjs"]));

// Resolve MMKV to a JS shim
config.resolver.extraNodeModules = {
  ...(config.resolver.extraNodeModules || {}),
  "react-native-mmkv": path.resolve(projectRoot, "shims/react-native-mmkv.js"),
};

// Handle WebAssembly on web
config.resolver.assetExts = Array.from(new Set([...(config.resolver.assetExts || []), "wasm"]));

module.exports = withNativeWind(config, { input: "./constants/global.css" });
