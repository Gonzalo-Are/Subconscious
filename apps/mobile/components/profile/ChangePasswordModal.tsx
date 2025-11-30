import { Text } from "@/components/Themed";
import { isClerkAPIResponseError } from "@/lib/clerk";
import { useClerk, useSignIn, useUser } from "@clerk/clerk-expo";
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

interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
}

function getPasswordErrorMessage(code: string, longMessage: string): string {
  return longMessage || "Failed to update password. Please try again.";
}

export default function ChangePasswordModal({
  visible,
  onClose,
}: ChangePasswordModalProps): React.ReactElement {
  const { user } = useUser();
  const { signIn, setActive, isLoaded: isSignInLoaded } = useSignIn();
  const clerk = useClerk();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleUpdatePassword = async () => {
    if (!user) return;
    setErrorMessage(null);

    if (!currentPassword) {
      setErrorMessage("Please enter your current password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("New passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    setIsLoading(true);
    try {
      await user.updatePassword({
        currentPassword,
        newPassword,
      });
      resetForm();
      onClose();
    } catch (err: unknown) {
      console.error(JSON.stringify(err, null, 2));
      if (isClerkAPIResponseError(err)) {
        const firstError = err.errors[0];
        const errorCode = firstError?.code;

        // handle reverification by re-authenticating with current password
        if (errorCode === "session_reverification_required") {
          await handleReverificationAndRetry();
          return;
        }

        setErrorMessage(getPasswordErrorMessage(errorCode, firstError?.longMessage || ""));
      } else {
        setErrorMessage("Failed to update password. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleReverificationAndRetry = async () => {
    if (!isSignInLoaded || !user) {
      setErrorMessage("Please try again in a moment.");
      setIsLoading(false);
      return;
    }

    const identifier = user.primaryEmailAddress?.emailAddress ?? user.username ?? null;
    if (!identifier) {
      setErrorMessage("Unable to verify identity. Please sign out and sign in again.");
      setIsLoading(false);
      return;
    }

    try {
      // re-authenticate with current password to elevate session
      const result = await signIn.create({
        identifier,
        password: currentPassword,
      });

      if (result.status === "complete") {
        // activate the new session
        await setActive({ session: result.createdSessionId });

        // wait a moment for session to propagate
        await new Promise((resolve) => setTimeout(resolve, 500));

        // reload user and retry password update
        await clerk.user?.reload();

        try {
          await clerk.user?.updatePassword({
            currentPassword,
            newPassword,
          });
          resetForm();
          onClose();
        } catch (retryErr: unknown) {
          if (isClerkAPIResponseError(retryErr)) {
            const firstError = retryErr.errors[0];
            setErrorMessage(
              getPasswordErrorMessage(firstError?.code, firstError?.longMessage || ""),
            );
          } else {
            setErrorMessage("Failed to update password after verification.");
          }
        }
      } else {
        // mfa or other factors required
        setErrorMessage(
          "Additional verification is required. Please complete sign-in verification first.",
        );
      }
    } catch (reauthErr: unknown) {
      if (isClerkAPIResponseError(reauthErr)) {
        const firstError = reauthErr.errors[0];
        if (firstError?.code === "form_password_incorrect") {
          setErrorMessage("Current password is incorrect.");
        } else {
          setErrorMessage(firstError?.longMessage || "Verification failed. Please try again.");
        }
      } else {
        setErrorMessage("Verification failed. Please sign out and sign in again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setErrorMessage(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 justify-center items-center bg-black/50 px-4"
      >
        <View className="w-full bg-white rounded-2xl p-6 shadow-lg">
          <Text className="text-xl font-bold text-neutral-900 mb-2">Change Password</Text>
          <Text className="text-sm text-neutral-500 mb-6">
            Enter your current password and choose a new one.
          </Text>

          {errorMessage && (
            <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
              <Text className="text-red-600 text-sm">{errorMessage}</Text>
            </View>
          )}

          <View className="gap-4">
            <View>
              <Text className="text-sm font-medium text-neutral-700 mb-1.5">Current Password</Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                secureTextEntry
                placeholder="Enter current password"
                placeholderTextColor="#a3a3a3"
                value={currentPassword}
                onChangeText={setCurrentPassword}
              />
            </View>

            <View>
              <Text className="text-sm font-medium text-neutral-700 mb-1.5">New Password</Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                secureTextEntry
                placeholder="Enter new password (min 8 chars)"
                placeholderTextColor="#a3a3a3"
                value={newPassword}
                onChangeText={setNewPassword}
              />
            </View>

            <View>
              <Text className="text-sm font-medium text-neutral-700 mb-1.5">
                Confirm New Password
              </Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                secureTextEntry
                placeholder="Confirm new password"
                placeholderTextColor="#a3a3a3"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>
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
              onPress={handleUpdatePassword}
              disabled={isLoading}
              className="flex-1 bg-primary-600 py-3.5 rounded-xl items-center justify-center active:opacity-80"
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="font-semibold text-white">Update</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
