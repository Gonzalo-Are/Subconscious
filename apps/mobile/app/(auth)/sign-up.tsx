import { AuthButton } from "@/components/auth/AuthButton";
import { AuthInput } from "@/components/auth/AuthInput";
import { isClerkAPIResponseError } from "@/lib/clerk";
import { useSignUp } from "@clerk/clerk-expo";
import { Link } from "expo-router";
import { useState } from "react";
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";

export default function SignUpPage() {
  const { isLoaded, signUp, setActive } = useSignUp();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    code?: string;
    general?: string;
  }>({});

  const onSignUpPress = async () => {
    if (!isLoaded) {
      return;
    }
    setIsLoading(true);
    setErrors({});

    try {
      await signUp.create({
        firstName,
        lastName,
        emailAddress,
        password,
      });

      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });

      setPendingVerification(true);
    } catch (err: unknown) {
      console.error(JSON.stringify(err, null, 2));
      if (isClerkAPIResponseError(err)) {
        const newErrors: typeof errors = {};
        for (const error of err.errors) {
          if (error.code === "form_password_pwned") {
            newErrors.password =
              "Password has been found in a data breach. Please use a different password.";
          } else if (error.code === "form_password_length_too_short") {
            newErrors.password = "Password must be at least 8 characters long.";
          } else if (error.code === "form_identifier_exists") {
            newErrors.email = "This email is already taken. Please sign in.";
          } else if (error.code === "form_param_format_invalid") {
            const message = error.message.toLowerCase();
            if (message.includes("first name")) {
              newErrors.firstName = "First name is invalid.";
            } else if (message.includes("last name")) {
              newErrors.lastName = "Last name is invalid.";
            } else {
              newErrors.general = error.message;
            }
          } else {
            newErrors.general = error.longMessage || error.message;
          }
        }
        setErrors(newErrors);
      } else {
        setErrors({ general: "An error occurred. Please try again." });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const onPressVerify = async () => {
    if (!isLoaded) {
      return;
    }
    setIsLoading(true);
    setErrors({});

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      await setActive({ session: completeSignUp.createdSessionId });
      // Navigation handled by AuthGate
    } catch (err: unknown) {
      console.error(JSON.stringify(err, null, 2));
      if (isClerkAPIResponseError(err)) {
        const newErrors: typeof errors = {};
        for (const error of err.errors) {
          if (error.code === "form_code_incorrect") {
            newErrors.code = "Incorrect verification code";
          } else {
            newErrors.general = error.longMessage || error.message;
          }
        }
        setErrors(newErrors);
      } else {
        setErrors({ general: "Verification failed. Please try again." });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-neutral-50"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-6 py-10 justify-center">
        <View className="bg-white rounded-3xl p-6 shadow-sm">
          <View className="items-center mb-6">
            <Image
              source={require("../../assets/images/logo-sm.png")}
              style={{ width: 100, height: 100 }}
              resizeMode="contain"
            />
          </View>
          {!pendingVerification ? (
            <>
              <View className="mb-8 items-center">
                <Text className="text-2xl font-bold text-neutral-900">Create account</Text>
                <Text className="text-neutral-500 mt-2 text-center">
                  Start tracking your subscriptions today
                </Text>
              </View>

              {errors.general && (
                <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                  <Text className="text-red-600 text-sm text-center">{errors.general}</Text>
                </View>
              )}

              <View className="flex-row gap-4">
                <View className="flex-1">
                  <AuthInput
                    label="First Name"
                    placeholder="First Name"
                    value={firstName}
                    onChangeText={setFirstName}
                    error={errors.firstName}
                  />
                </View>
                <View className="flex-1">
                  <AuthInput
                    label="Last Name"
                    placeholder="Last Name"
                    value={lastName}
                    onChangeText={setLastName}
                    error={errors.lastName}
                  />
                </View>
              </View>

              <AuthInput
                label="Email"
                placeholder="Enter your email"
                autoCapitalize="none"
                value={emailAddress}
                onChangeText={setEmailAddress}
                keyboardType="email-address"
                error={errors.email}
              />

              <AuthInput
                label="Password"
                placeholder="Create a password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                error={errors.password}
              />

              <AuthButton onPress={onSignUpPress} isLoading={isLoading}>
                Create Account
              </AuthButton>

              <View className="flex-row justify-center mt-6">
                <Text className="text-neutral-500">Already have an account? </Text>
                <Link href="/sign-in" asChild>
                  <Text className="text-primary-600 font-bold">Sign In</Text>
                </Link>
              </View>
            </>
          ) : (
            <>
              <View className="mb-8 items-center">
                <Text className="text-2xl font-bold text-neutral-900">Verify Email</Text>
                <Text className="text-neutral-500 mt-2 text-center">
                  We sent a verification code to {emailAddress}
                </Text>
              </View>

              {errors.general && (
                <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                  <Text className="text-red-600 text-sm text-center">{errors.general}</Text>
                </View>
              )}

              <AuthInput
                label="Verification Code"
                placeholder="Enter code"
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                error={errors.code}
              />

              <AuthButton onPress={onPressVerify} isLoading={isLoading}>
                Verify Email
              </AuthButton>

              <View className="mt-4 items-center">
                <Text
                  className="text-primary-600 font-medium"
                  onPress={() => setPendingVerification(false)}
                >
                  Back to Sign Up
                </Text>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
