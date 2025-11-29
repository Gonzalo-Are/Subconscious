import { SignIn } from "@clerk/clerk-expo/web";
import { StyleSheet, View } from "react-native";

const AUTH_BACKGROUND_COLOR: string = "#5fc9ac";

export default function SignInPage() {
  return (
    <View style={styles.container}>
      <SignIn signUpUrl="/sign-up" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: AUTH_BACKGROUND_COLOR,
  },
});
