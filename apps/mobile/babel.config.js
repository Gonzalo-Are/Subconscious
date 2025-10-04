module.exports = (api) => {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      // Needed for expo-router web require.context
      "expo-router/babel",
    ],
  };
};
