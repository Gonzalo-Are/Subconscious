import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useFonts } from "expo-font";
import { Slot, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "react-native-reanimated";
import "@/polyfills";
import { JazzAndAuth } from "@/components/jazz/withClerk";
import { ClerkProvider } from "@clerk/clerk-expo";
import { useAuth } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import "@/constants/global.css";
import { CLERK_PUBLISHABLE_KEY } from "@/constants/env";

export const unstable_settings = {
  initialRouteName: "(tabs)",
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
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} tokenCache={tokenCache}>
      <JazzAndAuth>
        <AuthGate segments={segments} />
      </JazzAndAuth>
    </ClerkProvider>
  );
}

function AuthGate({ segments }: { segments: string[] }) {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoaded) return;

    const isInAuthGroup = segments[0] === "(auth)";

    // allow sign-in & sign-up pages when NOT signed in
    if (!isSignedIn && !isInAuthGroup) {
      router.replace("/(auth)/sign-in");
      return;
    }

    // redirect signed-in users away from auth pages
    if (isSignedIn && isInAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [isSignedIn, isLoaded, segments, router.replace]);

  return <Slot />;
}
