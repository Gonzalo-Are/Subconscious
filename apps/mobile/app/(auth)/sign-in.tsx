import { AuthButton } from "@/components/auth/AuthButton";
import { AuthInput } from "@/components/auth/AuthInput";
import { isClerkAPIResponseError } from "@/lib/clerk";
import { useSignIn } from "@clerk/clerk-expo";
import { Link } from "expo-router";
import { useState } from "react";
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";

export default function SignInPage() {
  const { signIn, setActive, isLoaded } = useSignIn();

  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [isResetFlow, setIsResetFlow] = useState(false);
  const [resetStep, setResetStep] = useState<"request" | "verify">("request");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    resetCode?: string;
    general?: string;
  }>({});

  const onSignInPress = async () => {
    if (!isLoaded) {
      return;
    }
    setIsLoading(true);
    setErrors({});

    try {
      const completeSignIn = await signIn.create({
        identifier: emailAddress,
        password,
      });

      // This is an important step that checks to make sure the user is active
      await setActive({ session: completeSignIn.createdSessionId });
      // Navigation is handled by the AuthGate in _layout.tsx, but we can ensure redirection here if needed
      // router.replace("/(tabs)");
    } catch (err: unknown) {
      console.error(JSON.stringify(err, null, 2));
      if (isClerkAPIResponseError(err)) {
        const newErrors: typeof errors = {};
        for (const error of err.errors) {
          if (error.code === "form_password_incorrect") {
            newErrors.password = "Incorrect password";
          } else if (error.code === "form_identifier_not_found") {
            newErrors.email = "Account not found";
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

  async function handleForgotPasswordRequest(): Promise<void> {
    if (!isLoaded) {
      return;
    }
    setIsLoading(true);
    setErrors({});
    try {
      if (emailAddress.trim().length === 0) {
        setErrors({ email: "Please enter your email first" });
        return;
      }
      await signIn.create({
        strategy: "reset_password_email_code",
        identifier: emailAddress,
      });
      setResetStep("verify");
    } catch (err: unknown) {
      console.error(JSON.stringify(err, null, 2));
      if (isClerkAPIResponseError(err)) {
        const newErrors: typeof errors = {};
        for (const error of err.errors) {
          if (error.code === "form_identifier_not_found") {
            newErrors.email = "Account not found";
          } else {
            newErrors.general = error.longMessage || error.message;
          }
        }
        setErrors(newErrors);
      } else {
        setErrors({ general: "Failed to start password reset. Please try again." });
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResetPassword(): Promise<void> {
    if (!isLoaded) {
      return;
    }
    setIsLoading(true);
    setErrors({});
    try {
      const result = await signIn.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code: resetCode,
        password: newPassword,
      });

      if (result?.status === "complete") {
        if (result.createdSessionId) {
          await setActive({ session: result.createdSessionId });
        }
        setIsResetFlow(false);
        setResetStep("request");
        setResetCode("");
        setNewPassword("");
        setErrors({});
      } else {
        setErrors({ general: "Failed to reset password. Please try again." });
      }
    } catch (err: unknown) {
      console.error(JSON.stringify(err, null, 2));
      if (isClerkAPIResponseError(err)) {
        const newErrors: typeof errors = {};
        for (const error of err.errors) {
          if (error.code === "form_code_incorrect") {
            newErrors.resetCode = "Incorrect verification code";
          } else if (error.code === "form_password_length_too_short") {
            newErrors.password = "Password must be at least 8 characters long.";
          } else {
            newErrors.general = error.longMessage || error.message;
          }
        }
        setErrors(newErrors);
      } else {
        setErrors({ general: "Failed to reset password. Please try again." });
      }
    } finally {
      setIsLoading(false);
    }
  }

  function switchToResetFlow(): void {
    setIsResetFlow(true);
    setResetStep("request");
    setResetCode("");
    setNewPassword("");
    setErrors({});
  }

  function backToSignIn(): void {
    setIsResetFlow(false);
    setResetStep("request");
    setResetCode("");
    setNewPassword("");
    setErrors({});
  }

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
          {!isResetFlow ? (
            <>
              <View className="mb-8 items-center">
                <Text className="text-2xl font-bold text-neutral-900">Welcome back</Text>
                <Text className="text-neutral-500 mt-2 text-center">
                  Sign in to continue tracking your subscriptions
                </Text>
              </View>

              {errors.general && (
                <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                  <Text className="text-red-600 text-sm text-center">{errors.general}</Text>
                </View>
              )}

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
                placeholder="Enter your password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                error={errors.password}
              />

              <View className="items-end mb-6">
                <Text className="text-primary-600 font-medium" onPress={switchToResetFlow}>
                  Forgot Password?
                </Text>
              </View>

              <AuthButton onPress={onSignInPress} isLoading={isLoading}>
                Sign In
              </AuthButton>

              <View className="flex-row justify-center mt-6">
                <Text className="text-neutral-500">Don't have an account? </Text>
                <Link href="/sign-up" asChild>
                  <Text className="text-primary-600 font-bold">Sign Up</Text>
                </Link>
              </View>
            </>
          ) : (
            <>
              <View className="mb-8 items-center">
                <Text className="text-2xl font-bold text-neutral-900">Reset Password</Text>
                <Text className="text-neutral-500 mt-2 text-center">
                  {resetStep === "request"
                    ? "Enter your email to receive a verification code"
                    : `Enter the code sent to ${emailAddress} and your new password`}
                </Text>
              </View>

              {errors.general && (
                <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                  <Text className="text-red-600 text-sm text-center">{errors.general}</Text>
                </View>
              )}

              {resetStep === "request" ? (
                <>
                  <AuthInput
                    label="Email"
                    placeholder="Enter your email"
                    autoCapitalize="none"
                    value={emailAddress}
                    onChangeText={setEmailAddress}
                    keyboardType="email-address"
                    error={errors.email}
                  />
                  <AuthButton onPress={handleForgotPasswordRequest} isLoading={isLoading}>
                    Send Reset Code
                  </AuthButton>
                </>
              ) : (
                <>
                  <AuthInput
                    label="Verification Code"
                    placeholder="Enter code"
                    value={resetCode}
                    onChangeText={setResetCode}
                    keyboardType="number-pad"
                    error={errors.resetCode}
                  />
                  <AuthInput
                    label="New Password"
                    placeholder="Create a new password"
                    secureTextEntry
                    value={newPassword}
                    onChangeText={setNewPassword}
                    error={errors.password}
                  />
                  <AuthButton onPress={handleResetPassword} isLoading={isLoading}>
                    Reset Password
                  </AuthButton>
                </>
              )}

              <View className="mt-4 items-center">
                <Text className="text-primary-600 font-medium" onPress={backToSignIn}>
                  Back to Sign In
                </Text>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
