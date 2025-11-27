jest.mock("react-native-reanimated", () => {
  const Reanimated = require("react-native-reanimated/mock");
  Reanimated.default.call = jest.fn();
  return Reanimated;
});

export {};
