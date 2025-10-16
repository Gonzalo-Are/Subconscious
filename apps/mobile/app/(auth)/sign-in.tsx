import React from "react";
import { useSignIn, useOAuth } from "@clerk/clerk-expo";
import { Link, useRouter } from "expo-router";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

export default function SignInScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();

  // OAuth providers
  const { startOAuthFlow: googleOAuth } = useOAuth({ strategy: "oauth_google" });
  const { startOAuthFlow: appleOAuth } = useOAuth({ strategy: "oauth_apple" });

  const [emailAddress, setEmailAddress] = React.useState("");
  const [password, setPassword] = React.useState("");

  const onSignInPress = async () => {
    if (!isLoaded) return;
    try {
      const signInAttempt = await signIn.create({
        identifier: emailAddress,
        password,
      });

      if (signInAttempt.status === "complete") {
        await setActive({ session: signInAttempt.createdSessionId });
        router.replace("/(tabs)");
      } else {
        console.error(JSON.stringify(signInAttempt, null, 2));
      }
    } catch (err) {
      console.error(JSON.stringify(err, null, 2));
    }
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
        backgroundColor: "#fff",
      }}
    >
      <Text style={{ fontSize: 24, marginBottom: 20, fontWeight: "600" }}>
        Sign in
      </Text>

      <TextInput
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 10,
          width: "100%",
          marginVertical: 8,
        }}
        autoCapitalize="none"
        value={emailAddress}
        placeholder="Email address"
        onChangeText={(email) => setEmailAddress(email)}
      />

      <TextInput
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 10,
          width: "100%",
          marginVertical: 8,
        }}
        value={password}
        placeholder="Password"
        secureTextEntry
        onChangeText={(password) => setPassword(password)}
      />

      <TouchableOpacity
        style={{
          backgroundColor: "#007AFF",
          padding: 12,
          borderRadius: 8,
          marginTop: 10,
          width: "100%",
          alignItems: "center",
        }}
        onPress={onSignInPress}
      >
        <Text style={{ color: "#fff", fontWeight: "bold" }}>Continue</Text>
      </TouchableOpacity>

      {/* Social sign-in buttons */}
      <View style={{ marginTop: 20, width: "100%" }}>
        <TouchableOpacity
          style={{
            backgroundColor: "#DB4437",
            padding: 12,
            borderRadius: 8,
            marginBottom: 10,
            alignItems: "center",
          }}
          onPress={() => googleOAuth()}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            Continue with Google
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            backgroundColor: "#000",
            padding: 12,
            borderRadius: 8,
            alignItems: "center",
          }}
          onPress={() => appleOAuth()}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            Continue with Apple
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ flexDirection: "row", marginTop: 20 }}>
        <Text>Don't have an account?</Text>
        <Link href="/sign-up">
          <Text style={{ color: "#007AFF", marginLeft: 5 }}>Sign up</Text>
        </Link>
      </View>
    </View>
  );
}
