import React from "react";
import { useSignIn, useOAuth, useAuth } from "@clerk/clerk-expo";
import { Link, useRouter } from "expo-router";
import { Text, TextInput, TouchableOpacity, View, Alert } from "react-native";


export default function SignInScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();

  // OAuth providers
  const { startOAuthFlow: googleOAuth } = useOAuth({ strategy: "oauth_google" });
  const { startOAuthFlow: appleOAuth } = useOAuth({ strategy: "oauth_apple" });

  const [emailAddress, setEmailAddress] = React.useState("");
  const [password, setPassword] = React.useState("");

  const onSignInPress = async () => {
    if (!isLoaded || !setActive) return;
    try {
      const signInAttempt = await signIn.create({
        identifier: emailAddress,
        password,
      });

      if (signInAttempt.status === "complete" && signInAttempt.createdSessionId) {
        await setActive({ session: signInAttempt.createdSessionId });
        router.replace("/(tabs)");
      } else {
        console.error("Sign-in not complete:", JSON.stringify(signInAttempt, null, 2));
      }
    } catch (err) {
      console.error("Error in sign-in:", JSON.stringify(err, null, 2));
      Alert.alert("Sign-in error", "Please check your credentials or try again.");
    }
  };

  const handleOAuth = async (providerFlow: () => Promise<any>) => {
    if (!setActive) return;

    try {
      const { createdSessionId, signIn, signUp } = await providerFlow();

      if (createdSessionId) {
        await setActive({ session: createdSessionId });
        router.replace("/(tabs)");
      } else {
        console.warn("OAuth sign-in incomplete", { signIn, signUp });
      }
    } catch (err) {
      console.error("OAuth error:", JSON.stringify(err, null, 2));
      Alert.alert("OAuth error", "Something went wrong during OAuth sign-in.");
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
          onPress={() => handleOAuth(googleOAuth)}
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
          onPress={() => handleOAuth(appleOAuth)}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            Continue with Apple
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ flexDirection: "row", marginTop: 20 }}>
        <Text>Don't have an account?</Text>
        <TouchableOpacity onPress={() => router.push('/(auth)/sign-up')}>
          <Text style={{ color: "#007AFF", marginLeft: 5 }}>Sign up</Text>
        </TouchableOpacity>   
      </View>
    </View>
  );
}
