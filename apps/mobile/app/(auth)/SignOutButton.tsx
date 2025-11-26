import Theme from "@/constants/Colors";
import { useAuth } from "@clerk/clerk-expo";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useRouter } from "expo-router";
import { Pressable } from "react-native";

export function SignOutButton() {
  const router = useRouter();
  const { isSignedIn, signOut, isLoaded } = useAuth();

  if (isLoaded && isSignedIn) {
    return (
      <Pressable
        onPress={async () => {
          await signOut();
          router.replace("/(auth)/sign-in");
        }}
      >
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
    <Pressable onPress={() => router.push("/(auth)/sign-in")}>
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
