const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// Watch the whole workspace
config.watchFolders = [workspaceRoot];

// Ensure Metro can resolve modules from the workspace root
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules")
];

// Make Metro follow pnpm/Yarn symlinks
config.resolver.unstable_enableSymlinks = true;

module.exports = config;