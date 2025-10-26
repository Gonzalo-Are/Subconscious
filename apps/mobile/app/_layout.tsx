import React, { useEffect } from "react";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack, Slot, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import "react-native-reanimated";
import "@/polyfills";
import { neobrutalism  } from "@clerk/themes";

import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { useAuth } from "@clerk/clerk-expo";

import { JazzRootProvider, type Props } from "@/components/jazz/provider";
import { useColorScheme } from "@/components/useColorScheme";
import { useSubscriptionsStore } from "@/store/subscriptions";


SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: "/(tabs)",
};

export default function RootLayout() {
  const segments = useSegments();
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
    if (loaded) SplashScreen.hideAsync();
  }, [error, loaded]);

  if (!loaded) return null;

  return (
    <ClerkProvider tokenCache={tokenCache}
    appearance={{
      variables: {
          colorPrimary: '#5fc9ac', // blue
        },
        baseTheme: neobrutalism,
      }}
    >
      <AuthGate segments={segments} />
    </ClerkProvider>
  );
}

// ✅ AuthGate handles routing logic and renders Slot
function AuthGate({ segments }: { segments: string[] }) {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoaded) return;

    const isInAuthGroup = segments[0] === "(auth)";

    // 🔹 Allow sign-in & sign-up pages when NOT signed in
    if (!isSignedIn && !isInAuthGroup) {
      router.replace("/(auth)/sign-in");
      return;
    }

    // 🔹 Redirect signed-in users away from auth pages
    if (isSignedIn && isInAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [isSignedIn, isLoaded, segments]);

  return <Slot />;
}

// Renders the main app content (tabs, modals, etc.)
function AppContent() {
  const colorScheme = useColorScheme();
  const subscriptions = useSubscriptionsStore((s) => s.subscriptions);

  return (
    <JazzRootProvider peer={process.env.JAZZ_PEER as Props["peer"]}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: "modal" }} />
        </Stack>
      </ThemeProvider>
    </JazzRootProvider>
  );
}
