import Theme from "@/constants/Colors";
import { useAuth } from "@clerk/clerk-expo";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useRouter } from "expo-router";
import { Alert, Pressable } from "react-native";

const ICON_SIZE: number = 25;
const PRESSED_OPACITY: number = 0.5;

export function SignOutButton() {
  const router = useRouter();
  const { isSignedIn, signOut, isLoaded } = useAuth();

  const handleSignOut = async (): Promise<void> => {
    try {
      await signOut();
      router.replace("/(auth)/sign-in");
    } catch (error) {
      Alert.alert("Sign Out Failed", "Unable to sign out. Please try again.", [{ text: "OK" }]);
    }
  };

  const handleNavigateToSignIn = (): void => {
    router.replace("/(auth)/sign-in");
  };

  if (isLoaded && isSignedIn) {
    return (
      <Pressable onPress={handleSignOut}>
        {({ pressed }) => (
          <FontAwesome
            name="sign-out"
            size={ICON_SIZE}
            color={Theme.light.text}
            style={{ opacity: pressed ? PRESSED_OPACITY : 1 }}
          />
        )}
      </Pressable>
    );
  }

  return (
    <Pressable onPress={handleNavigateToSignIn}>
      {({ pressed }) => (
        <FontAwesome
          name="sign-in"
          size={ICON_SIZE}
          color={Theme.light.text}
          style={{ opacity: pressed ? PRESSED_OPACITY : 1 }}
        />
      )}
    </Pressable>
  );
}
