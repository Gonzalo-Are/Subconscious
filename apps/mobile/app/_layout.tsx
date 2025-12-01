import FontAwesome from "@expo/vector-icons/FontAwesome";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFonts } from "expo-font";
import { Slot, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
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
  const [hasLaunched, setHasLaunched] = useState<boolean | null>(null);

  // check if user has seen the intro screen before
  useEffect(() => {
    AsyncStorage.getItem("hasLaunched").then((value) => {
      setHasLaunched(value === "true");
    });
  }, []);

  const isInAuthGroup = segments[0] === "(auth)";
  const isOnIntro = segments[0] === "intro";

  useEffect(() => {
    if (!isLoaded || hasLaunched === null) return;

    // if not signed in and hasn't seen intro, show intro first
    // (but allow navigation to auth pages)
    if (!isSignedIn && !hasLaunched && !isOnIntro && !isInAuthGroup) {
      router.replace("/intro");
      return;
    }

    // allow sign-in, sign-up, and intro pages when NOT signed in
    if (!isSignedIn && !isInAuthGroup && !isOnIntro) {
      router.replace("/(auth)/sign-in");
      return;
    }

    // redirect signed-in users away from auth pages and intro
    if (isSignedIn && (isInAuthGroup || isOnIntro)) {
      router.replace("/(tabs)");
    }
  }, [isSignedIn, isLoaded, hasLaunched, isInAuthGroup, isOnIntro, router.replace]);

  // don't render anything until we know where to send the user
  if (!isLoaded || hasLaunched === null) {
    return null;
  }

  // don't flash protected content while redirecting
  if (!isSignedIn && !isInAuthGroup && !isOnIntro) {
    return null;
  }

  return <Slot />;
}
