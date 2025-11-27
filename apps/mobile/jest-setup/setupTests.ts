/**
 * setupTests.ts
 * Jest setup for Expo SDK 50
 */

import "@testing-library/jest-native/extend-expect";

// ----------------------
//  Expo Router Mock
// ----------------------
jest.mock("expo-router", () => {
  return {
    useRouter: () => ({
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
    }),
    useSegments: () => [],
    Link: (props: any) => props.children || null,
  };
});

// ----------------------
//  jazz-tools/expo mock
// ----------------------
jest.mock("jazz-tools/expo", () => ({
  useAccount: jest.fn(() => ({
    $isLoaded: false,
    root: {
      subscriptions: [],
      budgetCents: 0,
    },
  })),
}));

// ----------------------
//  Clerk web mocks
// ----------------------
jest.mock("@clerk/clerk-expo/web", () => {
  const React = require("react");
  const { View, Text } = require("react-native");

  return {
    __esModule: true,
    SignIn: () =>
      React.createElement(
        View,
        { testID: "clerk-signin" },
        React.createElement(Text, null, "SignIn")
      ),

    SignUp: () =>
      React.createElement(
        View,
        { testID: "clerk-signup" },
        React.createElement(Text, null, "SignUp")
      ),

    UserProfile: () =>
      React.createElement(
        View,
        { testID: "clerk-userprofile" },
        React.createElement(Text, null, "UserProfile")
      ),
  };
});

// ----------------------
//  Recharts + SVG mocks
// ----------------------
jest.mock("react-native-svg", () => {
  const React = require("react");
  return {
    __esModule: true,
    Svg: (props: any) => React.createElement("svg", props, props.children),
    Circle: (props: any) => React.createElement("circle", props),
    Rect: (props: any) => React.createElement("rect", props),
  };
});

jest.mock("recharts", () => {
  const React = require("react");
  const { View, Text } = require("react-native");
  const Placeholder = () =>
    React.createElement(
      View,
      { testID: "chart-placeholder" },
      React.createElement(Text, null, "chart")
    );

  return {
    __esModule: true,
    PieChart: Placeholder,
    Pie: Placeholder,
    Cell: () => null,
    Tooltip: () => null,
    ResponsiveContainer: (props: any) =>
      React.createElement(View, props, props.children),
    BarChart: Placeholder,
    Bar: Placeholder,
    XAxis: () => null,
    YAxis: () => null,
  };
});

// ----------------------
//  IMPORTANT: removed deprecated mock
// ----------------------
// ❌ DO NOT USE THIS ANYMORE:
// jest.mock("react-native/Libraries/Animated/NativeAnimatedHelper");
