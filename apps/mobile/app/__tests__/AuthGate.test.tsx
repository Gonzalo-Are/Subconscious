import { render, waitFor } from "@testing-library/react-native";

// mocks for modules used in _layout.tsx
jest.mock("@expo/vector-icons/FontAwesome", () => ({
  __esModule: true,
  default: { font: {} },
}));

jest.mock("expo-font", () => ({
  useFonts: () => [true, undefined],
}));

jest.mock("expo-splash-screen", () => ({
  hideAsync: jest.fn(),
}));

jest.mock("@clerk/clerk-expo", () => {
  return {
    ClerkProvider: ({ children }: { children: unknown }) => <>{children}</>,
    useAuth: jest.fn(),
  };
});

jest.mock("@clerk/clerk-expo/token-cache", () => ({
  tokenCache: {},
}));

jest.mock("@/components/jazz/withClerk", () => ({
  JazzAndAuth: ({ children }: { children: unknown }) => <>{children}</>,
}));

jest.mock("@/constants/global.css", () => ({}));

const mockReplace = jest.fn();
const mockSegments = jest.fn<string[], []>();

jest.mock("expo-router", () => {
  return {
    Slot: () => <></>,
    useRouter: () => ({ replace: mockReplace }),
    useSegments: () => mockSegments(),
  };
});

import { useAuth } from "@clerk/clerk-expo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import RootLayout from "../_layout";

describe("AuthGate in _layout.tsx", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("does nothing until isLoaded is true", async () => {
    (useAuth as jest.Mock).mockReturnValue({ isSignedIn: false, isLoaded: false });
    mockSegments.mockReturnValue(["(tabs)"]);

    render(<RootLayout />);

    await waitFor(() => {
      expect(mockReplace).not.toHaveBeenCalled();
    });
  });

  it("redirects to /intro when not signed in and first launch", async () => {
    (useAuth as jest.Mock).mockReturnValue({ isSignedIn: false, isLoaded: true });
    mockSegments.mockReturnValue(["(tabs)"]);

    render(<RootLayout />);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/intro");
    });
  });

  it("redirects to /(auth)/sign-in when not signed in and has launched", async () => {
    await AsyncStorage.setItem("hasLaunched", "true");
    (useAuth as jest.Mock).mockReturnValue({ isSignedIn: false, isLoaded: true });
    mockSegments.mockReturnValue(["(tabs)"]);

    render(<RootLayout />);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/(auth)/sign-in");
    });
  });

  it("redirects to /(tabs) when signed in and in (auth)", async () => {
    (useAuth as jest.Mock).mockReturnValue({ isSignedIn: true, isLoaded: true });
    mockSegments.mockReturnValue(["(auth)"]);

    render(<RootLayout />);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/(tabs)");
    });
  });

  it("does not redirect when not signed in but already in (auth)", async () => {
    (useAuth as jest.Mock).mockReturnValue({ isSignedIn: false, isLoaded: true });
    mockSegments.mockReturnValue(["(auth)"]);

    render(<RootLayout />);

    await waitFor(() => {
      expect(mockReplace).not.toHaveBeenCalled();
    });
  });
});
