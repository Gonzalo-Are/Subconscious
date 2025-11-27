/**
 * profile.test.tsx
 * Tests for dev/apps/mobile/app/(tabs)/profile.tsx
 */

import React from "react";
import { render } from "@testing-library/react-native";
import ProfilePage from "../app/(tabs)/profile";

// Mock Clerk UserProfile
jest.mock("@clerk/clerk-expo/web", () => {
  const React = require("react");
  const { View, Text } = require("react-native");
  return {
    __esModule: true,
    UserProfile: () => React.createElement(View, { testID: "mock-userprofile" }, React.createElement(Text, null, "UserProfile")),
  };
});

describe("ProfilePage", () => {
  it("renders the Clerk UserProfile component", () => {
    const { getByTestId } = render(<ProfilePage />);
    expect(getByTestId("mock-userprofile")).toBeTruthy();
  });
});
