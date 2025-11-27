
import React from "react";
import { render, screen } from "@testing-library/react-native";


jest.mock("jazz-tools", () => ({
  co: {
    map: jest.fn(),
    list: jest.fn(),
    profile: jest.fn(),
    account: jest.fn(() => ({
      withMigration: jest.fn(() => ({})),
    })),
  },
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  SafeAreaView: (props: any) => require('react').createElement('View', props, props.children),
}));

jest.mock("jazz-tools/expo", () => ({
  useAccount: jest.fn(),
}));

const { useAccount } = require("jazz-tools/expo");

import Dashboard from "../app/(tabs)/dashboard";



describe("Dashboard Screen", () => {
  beforeEach(() => {
    useAccount.mockReturnValue({
      user: { id: "123", name: "Test User" },
      root: {}, 
    });
  });

  it("renders dashboard correctly", () => {
    render(<Dashboard />);

    expect(screen.getByText(/Total Spending/i)).toBeTruthy();
  });
});