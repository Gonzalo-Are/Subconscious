/**
 * sign-in.test.tsx
 * Tests for dev/apps/mobile/app/(auth)/sign-in.tsx
 */

import React from "react";
import { render } from "@testing-library/react-native";
import SignInPage from "../app/(auth)/sign-in";

// Mock Clerk SignIn
jest.mock("@clerk/clerk-expo/web", () => {
  const React = require("react");
  const { View, Text } = require("react-native");
  return {
    __esModule: true,
    SignIn: (props: any) => React.createElement(View, { testID: "mock-signin" }, React.createElement(Text, null, "SignIn")),
  };
});

describe("SignInPage", () => {
  it("renders SignIn component inside container", () => {
    const { getByTestId } = render(<SignInPage />);
    expect(getByTestId("mock-signin")).toBeTruthy();
  });
});
