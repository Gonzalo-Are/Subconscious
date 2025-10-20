import * as React from "react";
import { Text, TextInput, TouchableOpacity, View, Alert } from "react-native";
import { useSignUp } from "@clerk/clerk-expo";
import { Link, useRouter } from "expo-router";

export default function SignUpScreen() {
  const { isLoaded, signUp } = useSignUp();
  const router = useRouter();

  const [name, setName] = React.useState("");
  const [emailAddress, setEmailAddress] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [code, setCode] = React.useState(""); // ✅ faltaba este estado
  const [pendingVerification, setPendingVerification] = React.useState(false);

  // 🔹 Sign Up button
  const onSignUpPress = async () => {
    console.log("✅ Continue button pressed");
    if (!isLoaded) return;

    if (!name || !emailAddress || !password || !confirmPassword) {
      Alert.alert("All fields are required.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Passwords do not match.");
      return;
    }

    try {
      // Crear usuario en Clerk
      const result = await signUp.create({
        emailAddress,
        password,
        firstName: name,
      });

      console.log("✅ signUp.create result:", result);

      // Intentar enviar email de verificación
      try {
        await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
        setPendingVerification(true);
        console.log("📨 Verification email sent");
      } catch (verificationErr) {
        console.error("⚠️ Email verification error:", verificationErr);
        Alert.alert(
          "Verification setup failed",
          "The account was created, but the verification email could not be sent."
        );
      }
    } catch (err) {
      console.error("❌ Sign-up error:", JSON.stringify(err, null, 2));
      Alert.alert("Sign-up failed", "Please check your details or configuration.");
    }
  };

  // 🔹 Verify email code
  const onVerifyPress = async () => {
    if (!isLoaded) return;

    try {
      const signUpAttempt = await signUp.attemptEmailAddressVerification({ code });

      if (signUpAttempt.status === "complete") {
        console.log("✅ Verification complete");
        Alert.alert("Email verified!", "You can now sign in.");
        router.replace("/(auth)/sign-in");
      } else {
        console.warn("⚠️ Verification incomplete:", JSON.stringify(signUpAttempt, null, 2));
      }
    } catch (err) {
      console.error("❌ Verification error:", JSON.stringify(err, null, 2));
      Alert.alert("Invalid code", "Please double check and try again.");
    }
  };

  // 🔹 Screen for verifying email
  if (pendingVerification) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
        <Text style={{ fontSize: 22, marginBottom: 15, textAlign: "center" }}>
          Verify your email
        </Text>

        <TextInput
          value={code}
          placeholder="Enter verification code"
          onChangeText={setCode}
          keyboardType="number-pad"
          style={{
            borderWidth: 1,
            borderColor: "#ccc",
            padding: 10,
            borderRadius: 8,
            marginBottom: 12,
          }}
        />

        <TouchableOpacity
          onPress={onVerifyPress}
          style={{
            backgroundColor: "#007AFF",
            padding: 12,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#fff", textAlign: "center", fontWeight: "bold" }}>
            Verify
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 🔹 Screen for creating account
  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <Text style={{ fontSize: 24, marginBottom: 20, textAlign: "center" }}>
        Create an Account
      </Text>

      <TextInput
        placeholder="Full name"
        value={name}
        onChangeText={setName}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          borderRadius: 8,
          marginBottom: 10,
        }}
      />

      <TextInput
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={emailAddress}
        onChangeText={setEmailAddress}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          borderRadius: 8,
          marginBottom: 10,
        }}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          borderRadius: 8,
          marginBottom: 10,
        }}
      />

      <TextInput
        placeholder="Confirm Password"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          borderRadius: 8,
          marginBottom: 10,
        }}
      />

      <TouchableOpacity
        onPress={onSignUpPress}
        style={{
          backgroundColor: "#007AFF",
          padding: 12,
          borderRadius: 8,
          marginTop: 10,
        }}
      >
        <Text style={{ color: "#fff", textAlign: "center", fontWeight: "bold" }}>
          Continue
        </Text>
      </TouchableOpacity>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          marginTop: 20,
        }}
      >
        <Text>Already have an account?</Text>
        <Link href="/(auth)/sign-in">
          <Text style={{ color: "#007AFF", marginLeft: 5 }}>Sign in</Text>
        </Link>
      </View>
    </View>
  );
}
