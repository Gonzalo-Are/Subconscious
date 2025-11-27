/**
 * dashboard.test.tsx
 * Tests for dev/apps/mobile/app/(tabs)/dashboard.tsx
 */

import React from "react";
import { render, screen } from "@testing-library/react-native";
// 🚨 CRITICAL FIX RE-APPLIED: The path was reverted to '../app/(tabs)/dashbord' in the last iteration.
// Fixing it back to the correct spelling:
import DashboardScreen from "../app/(tabs)/dashboard";

// ---- Mocks ----

// Mock Themed components (useTheme) used by Dashboard
jest.mock("@/components/Themed", () => {
  const React = require("react");
  const { Text, View } = require("react-native");

  return {
    ThemedView: (props: any) =>
      React.createElement(View, props, props.children),

    ThemedText: (props: any) =>
      React.createElement(Text, props, props.children),

    useTheme: () => ({
      colors: {
        background: "#fff",
        text: "#000",
        primary: "blue",
        card: "white",
      },
    }),
  };
});

// Mock react-native-safe-area-context, a common dependency in Expo/RN screens
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  SafeAreaView: (props: any) => require('react').createElement('View', props, props.children),
}));

// 🚨 AGGRESSIVE MOCK: Mocking as a simple export of primitive types to avoid deep resolution issues.
// This is the most minimal and reliable way to mock native modules in Jest.
jest.mock('react-native-gesture-handler', () => {
  return {
    // Using 'View' string for components
    Swipeable: 'View',
    DrawerLayout: 'View',
    RectButton: 'TouchableOpacity', 
    ScrollView: 'ScrollView',
    GestureHandlerRootView: 'View',
    TapGestureHandler: 'View',
    FlingGestureHandler: 'View',
    PanGestureHandler: 'View',
    PinchGestureHandler: 'View',
    RotationGestureHandler: 'View',
    LongPressGestureHandler: 'View',
    RawButton: 'TouchableOpacity',
    // Mocking functions/constants that might be imported
    State: {
      UNDETERMINED: 0,
      FAILED: 1,
      BEGAN: 2,
      CANCELLED: 3,
      ACTIVE: 4,
      END: 5,
    },
  };
});

// 🚨 CRITICAL MOCK FIX: Completely isolated the mock to prevent module resolution failures.
jest.mock('react-native-reanimated', () => {
  // Use a simple stub component that requires only 'react'
  const ReanimatedComponent = (props: any) => require('react').createElement('View', props, props.children);
  
  return {
    // Hooks
    useSharedValue: jest.fn(() => ({ value: 0 })),
    useAnimatedStyle: jest.fn(() => ({})),
    useAnimatedReaction: jest.fn(),
    Easing: { inOut: jest.fn(() => jest.fn()) },
    
    // Components
    default: ReanimatedComponent, // Exporting as default component
    FadeIn: jest.fn(),
    FadeOut: jest.fn(),
    
    // Animated object exports
    Animated: {
      View: ReanimatedComponent,
      Text: ReanimatedComponent,
      Image: ReanimatedComponent,
      ScrollView: ReanimatedComponent,
      FlatList: ReanimatedComponent,
    },
    // Named component exports
    View: ReanimatedComponent,
    Text: ReanimatedComponent,
    Image: ReanimatedComponent,
    ScrollView: ReanimatedComponent,
    FlatList: ReanimatedComponent,
  };
});


// Mock jazz-tools/expo useAccount
jest.mock("jazz-tools", () => ({
  co: {
    map: jest.fn(() => ({})),
    list: jest.fn(() => ({})),
    profile: jest.fn(() => ({})),
    // FIX: account must return an object with .withMigration()
    account: jest.fn(() => ({
      withMigration: jest.fn(() => ({})),
    })),
  },
}));

// Mock expo-router, which is frequently used in route files
jest.mock("expo-router", () => ({
  useLocalSearchParams: jest.fn(() => ({})),
  useRouter: jest.fn(() => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() })),
  Stack: { Screen: (props: any) => require("react").createElement("View", null, props.children) },
  Link: (props: any) => require("react").createElement("View", props, props.children),
}));


// Mock subscription schema (safeParse)
jest.mock("@/types/subscription", () => ({
  subscriptionSchema: {
    array: () => ({
      safeParse: (data: any) => ({ success: true, data }),
    }),
  },
}));

// Mock recharts with simple placeholders
jest.mock("recharts", () => {
  const React = require("react");
  const { View, Text } = require("react-native");
  const Placeholder = (props: any) => React.createElement(View, props, React.createElement(Text, null, "chart"));
  return {
    __esModule: true,
    PieChart: Placeholder,
    Pie: Placeholder,
    Cell: () => null,
    Tooltip: () => null,
    ResponsiveContainer: (props: any) => React.createElement(View, props, props.children),
    BarChart: Placeholder,
    Bar: Placeholder,
    XAxis: () => null,
    YAxis: () => null,
  };
});

import { useAccount } from "jazz-tools/expo";

function setUseAccountMock(loaded: boolean, subscriptions: any[], budgetCents?: number) {
  (useAccount as jest.Mock).mockReturnValue({
    $isLoaded: loaded,
    root: {
      subscriptions,
      budgetCents,
    },
  });
}

describe("DashboardScreen", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("renders totals and top subscriptions when subscriptions exist", () => {
    setUseAccountMock(true, [
      { name: "Netflix", amountCents: 1200, merchantName: "Netflix", firstChargeDate: "2025-01-05" },
      { name: "Spotify", amountCents: 900, merchantName: "Spotify", firstChargeDate: "2025-02-10" },
      { name: "Gym", amountCents: 500, merchantName: "Local Gym", firstChargeDate: "2025-03-01" },
    ], 5000);

    render(<DashboardScreen />);

    // Expect Total Spending displayed ($26.00)
    expect(screen.getByText(/Total Spending/i)).toBeTruthy();
    expect(screen.queryByText("$26.00")).toBeTruthy();

    // Budget displayed ($50.00)
    expect(screen.queryByText("$50.00")).toBeTruthy();

    // Top subscription names appear
    expect(screen.getByText("Netflix")).toBeTruthy();
    expect(screen.getByText("Spotify")).toBeTruthy();
    expect(screen.getByText("Gym")).toBeTruthy();

    // Utilization presence (approx 52.0%)
    expect(screen.getByText(/Utilization/i)).toBeTruthy();
    expect(screen.getByText(/52\.0%/)).toBeTruthy();
  });

  it("shows no-data messages when there are no subscriptions", () => {
    setUseAccountMock(true, [], 0);
    render(<DashboardScreen />);

    // either pie "No data yet" or "No subscriptions found" should be present
    const noData = screen.queryByText(/No data yet/i) || screen.queryByText(/No subscriptions found/i);
    expect(noData).toBeTruthy();
  });

  it("handles not-loaded account gracefully (shows no data)", () => {
    setUseAccountMock(false, [], 0);
    render(<DashboardScreen />);

    const noData = screen.queryByText(/No data yet/i) || screen.queryByText(/No subscriptions found/i);
    expect(noData).toBeTruthy();
  });
});