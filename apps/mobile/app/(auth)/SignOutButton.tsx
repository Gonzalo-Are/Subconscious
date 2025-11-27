import Theme from "@/constants/Colors";
import { useAuth } from "@clerk/clerk-expo";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useRouter } from "expo-router";
import { Alert, Pressable } from "react-native";

export function SignOutButton() {
  const router = useRouter();
  const { isSignedIn, signOut, isLoaded } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace("/(auth)/sign-in");
    } catch (error) {
      Alert.alert("Sign Out Failed", "Unable to sign out. Please try again.", [{ text: "OK" }]);
    }
  };

  const navigateToSignIn = () => {
    router.replace("/(auth)/sign-in");
  };

  if (isLoaded && isSignedIn) {
    return (
      <Pressable onPress={handleSignOut}>
        {({ pressed }) => (
          <FontAwesome
            name="sign-out"
            size={25}
            color={Theme.light.text}
            style={{ opacity: pressed ? 0.5 : 1 }}
          />
        )}
      </Pressable>
    );
  }

  return (
    <Pressable onPress={navigateToSignIn}>
      {({ pressed }) => (
        <FontAwesome
          name="sign-in"
          size={25}
          color={Theme.light.text}
          style={{ opacity: pressed ? 0.5 : 1 }}
        />
      )}
    </Pressable>
  );
}
