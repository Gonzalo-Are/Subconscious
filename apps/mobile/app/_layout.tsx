import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useFonts } from "expo-font";
import { Slot, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "react-native-reanimated";
import "@/polyfills";
import { JazzAndAuth } from "@/components/jazz/withClerk";
import Theme from "@/constants/Colors";
import { ClerkProvider, useClerk } from "@clerk/clerk-expo";
import { useAuth } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { JazzExpoProviderWithClerk } from "jazz-tools/expo";

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: "/(tabs)",
};

function JazzAndAuth({ children }: { children: React.ReactNode }) {
  const clerk = useClerk();

  return (
    <JazzExpoProviderWithClerk
      clerk={clerk}
      sync={{
        peer: `wss://cloud.jazz.tools/?key=${process.env.EXPO_JAZZ_API_KEY}`,
      }}
    >
      {children}
    </JazzExpoProviderWithClerk>
  );
}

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
    <ClerkProvider
      tokenCache={tokenCache}
      appearance={{
        variables: {
          colorPrimary: Theme.light.primary,
          fontFamily:
            "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif",
        },
        baseTheme: "simple",
      }}
    >
      <JazzAndAuth>
        <AuthGate segments={segments} />
      </JazzAndAuth>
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
  }, [isSignedIn, isLoaded, segments, router.replace]);

  return <Slot />;
}
