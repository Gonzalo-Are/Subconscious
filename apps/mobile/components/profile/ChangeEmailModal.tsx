import { Text } from "@/components/Themed";
import { isClerkAPIResponseError } from "@/lib/clerk";
import { useClerk, useSignIn, useUser } from "@clerk/clerk-expo";
import type { EmailAddressResource } from "@clerk/types";
import type React from "react";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface ChangeEmailModalProps {
  visible: boolean;
  onClose: () => void;
}

type Step = "input" | "verify" | "confirm_password";

export default function ChangeEmailModal({
  visible,
  onClose,
}: ChangeEmailModalProps): React.ReactElement {
  const { user } = useUser();
  const { signIn, setActive, isLoaded: isSignInLoaded } = useSignIn();
  const clerk = useClerk();

  const [step, setStep] = useState<Step>("input");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingEmailObj, setPendingEmailObj] = useState<EmailAddressResource | null>(null);
  const [oldEmailId, setOldEmailId] = useState<string | null>(null);

  // delete the old email address after setting the new one as primary
  const deleteOldEmail = async (emailIdToDelete: string | null, currentUser: typeof user) => {
    if (!emailIdToDelete || !currentUser) return;

    try {
      const oldEmailObj = currentUser.emailAddresses.find((e) => e.id === emailIdToDelete);
      if (oldEmailObj) {
        await oldEmailObj.destroy();
      }
    } catch (deleteErr) {
      // log but don't fail - the primary email was already changed successfully
      console.warn("Failed to delete old email address:", deleteErr);
    }
  };

  const handleAddEmail = async () => {
    if (!user) return;
    setErrorMessage(null);

    if (!email) {
      setErrorMessage("Please enter an email address.");
      return;
    }

    setIsLoading(true);
    try {
      const currentPrimaryId = user.primaryEmailAddress?.id ?? null;
      setOldEmailId(currentPrimaryId);

      const emailResource = await user.createEmailAddress({ email });

      await emailResource.prepareVerification({ strategy: "email_code" });

      setPendingEmailObj(emailResource);
      setStep("verify");
    } catch (err: unknown) {
      console.error(JSON.stringify(err, null, 2));
      if (isClerkAPIResponseError(err)) {
        setErrorMessage(err.errors[0].longMessage || err.errors[0].message);
      } else {
        setErrorMessage("Failed to add email. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!user || !pendingEmailObj) return;
    setErrorMessage(null);

    if (!code) {
      setErrorMessage("Please enter the verification code.");
      return;
    }

    setIsLoading(true);
    try {
      const completeVerification = await pendingEmailObj.attemptVerification({
        code,
      });

      if (completeVerification.verification.status !== "verified") {
        setErrorMessage("Verification failed. Please check the code.");
        return;
      }

      // try to set as primary email (so we can delete the old one)
      await user.update({
        primaryEmailAddressId: pendingEmailObj.id,
      });

      await deleteOldEmail(oldEmailId, user);

      handleClose();
    } catch (err: unknown) {
      console.error(JSON.stringify(err, null, 2));
      if (isClerkAPIResponseError(err)) {
        const firstError = err.errors[0];
        if (firstError?.code === "session_reverification_required") {
          // need password to reverify
          setStep("confirm_password");
          setErrorMessage(null);
        } else {
          setErrorMessage(firstError?.longMessage || firstError?.message || "Verification failed.");
        }
      } else {
        setErrorMessage("Failed to verify email. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmWithPassword = async () => {
    if (!user || !pendingEmailObj || !isSignInLoaded) return;
    setErrorMessage(null);

    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    const identifier = user.primaryEmailAddress?.emailAddress ?? user.username ?? null;
    if (!identifier) {
      setErrorMessage("Unable to verify identity. Please sign out and sign in again.");
      return;
    }

    setIsLoading(true);
    try {
      // re-authenticate
      const result = await signIn.create({
        identifier,
        password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        await new Promise((resolve) => setTimeout(resolve, 500));
        await clerk.user?.reload();

        // retry setting primary email
        await clerk.user?.update({
          primaryEmailAddressId: pendingEmailObj.id,
        });

        await deleteOldEmail(oldEmailId, clerk.user);

        handleClose();
      } else {
        setErrorMessage("Additional verification required. Please complete sign-in first.");
      }
    } catch (err: unknown) {
      console.error(JSON.stringify(err, null, 2));
      if (isClerkAPIResponseError(err)) {
        const firstError = err.errors[0];
        if (firstError?.code === "form_password_incorrect") {
          setErrorMessage("Password is incorrect.");
        } else {
          setErrorMessage(firstError?.longMessage || "Verification failed.");
        }
      } else {
        setErrorMessage("Failed to verify. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setStep("input");
    setEmail("");
    setCode("");
    setPassword("");
    setErrorMessage(null);
    setPendingEmailObj(null);
    setOldEmailId(null);
    onClose();
  };

  const getTitle = (): string => {
    switch (step) {
      case "input":
        return "Change Email";
      case "verify":
        return "Verify Email";
      case "confirm_password":
        return "Confirm Your Password";
    }
  };

  const getSubtitle = (): string => {
    switch (step) {
      case "input":
        return "Enter your new email address. We'll send you a verification code.";
      case "verify":
        return `Enter the verification code sent to ${email}`;
      case "confirm_password":
        return "Enter your password to confirm this change.";
    }
  };

  const handlePrimaryAction = () => {
    switch (step) {
      case "input":
        return handleAddEmail();
      case "verify":
        return handleVerifyEmail();
      case "confirm_password":
        return handleConfirmWithPassword();
    }
  };

  const getPrimaryButtonText = (): string => {
    switch (step) {
      case "input":
        return "Send Code";
      case "verify":
        return "Verify";
      case "confirm_password":
        return "Confirm & Update";
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 justify-center items-center bg-black/50 px-4"
      >
        <View className="w-full bg-white rounded-2xl p-6 shadow-lg">
          <Text className="text-xl font-bold text-neutral-900 mb-2">{getTitle()}</Text>
          <Text className="text-sm text-neutral-500 mb-6">{getSubtitle()}</Text>

          {errorMessage && (
            <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
              <Text className="text-red-600 text-sm">{errorMessage}</Text>
            </View>
          )}

          <View className="gap-4">
            {step === "input" && (
              <View>
                <Text className="text-sm font-medium text-neutral-700 mb-1.5">
                  New Email Address
                </Text>
                <TextInput
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                  placeholder="name@example.com"
                  placeholderTextColor="#a3a3a3"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            )}

            {step === "verify" && (
              <View>
                <Text className="text-sm font-medium text-neutral-700 mb-1.5">
                  Verification Code
                </Text>
                <TextInput
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                  placeholder="Enter 6-digit code"
                  placeholderTextColor="#a3a3a3"
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                />
              </View>
            )}

            {step === "confirm_password" && (
              <View>
                <Text className="text-sm font-medium text-neutral-700 mb-1.5">Password</Text>
                <TextInput
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                  placeholder="Enter your password"
                  placeholderTextColor="#a3a3a3"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>
            )}
          </View>

          <View className="flex-row gap-3 mt-8">
            <TouchableOpacity
              onPress={handleClose}
              disabled={isLoading}
              className="flex-1 bg-neutral-100 py-3.5 rounded-xl items-center justify-center active:opacity-80"
            >
              <Text className="font-semibold text-neutral-900">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handlePrimaryAction}
              disabled={isLoading}
              className="flex-1 bg-primary-600 py-3.5 rounded-xl items-center justify-center active:opacity-80"
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="font-semibold text-white">{getPrimaryButtonText()}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
