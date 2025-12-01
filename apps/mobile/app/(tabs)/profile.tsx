import ChangeEmailModal from "@/components/profile/ChangeEmailModal";
import ChangePasswordModal from "@/components/profile/ChangePasswordModal";
import { useNotificationSettings } from "@/hooks/useNotificationSettings";
import { useClerk, useUser } from "@clerk/clerk-expo";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import type React from "react";
import { useState } from "react";
import { Image, ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function ProfileScreen(): React.ReactElement {
  const { user } = useUser();
  const { signOut } = useClerk();

  // notification settings
  const {
    isEnabled: notificationsEnabled,
    daysBefore,
    setEnabled: setNotificationsEnabled,
    setDaysBefore: setDaysBeforeValue,
  } = useNotificationSettings();

  const [localDays, setLocalDays] = useState<string>(daysBefore.toString());
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

  function handleDaysChange(text: string): void {
    setLocalDays(text);

    const parsedValue = Number(text);
    const isValidNumber = !Number.isNaN(parsedValue) && parsedValue >= 0;

    if (isValidNumber) {
      setDaysBeforeValue(parsedValue);
    }
  }

  if (!user) {
    return (
      <View className="flex-1 bg-neutral-50 items-center justify-center">
        <Text className="text-neutral-500">Loading profile...</Text>
      </View>
    );
  }

  const primaryEmail = user.primaryEmailAddress?.emailAddress;
  const initial = (user.firstName || user.username || "U").charAt(0).toUpperCase();

  return (
    <ScrollView className="flex-1 bg-neutral-50 px-6 py-4">
      {/* user card */}
      <View className="bg-white rounded-3xl p-6 shadow-sm mb-6 flex-row items-center gap-4">
        <View className="w-16 h-16 rounded-full bg-primary-100 items-center justify-center overflow-hidden">
          {user.imageUrl ? (
            <Image source={{ uri: user.imageUrl }} className="w-full h-full" resizeMode="cover" />
          ) : (
            <Text className="text-2xl font-bold text-primary-600">{initial}</Text>
          )}
        </View>
        <View className="flex-1">
          <Text className="text-xl font-bold text-neutral-900">
            {user.fullName || user.username || "User"}
          </Text>
          <Text className="text-neutral-500 text-sm">{primaryEmail}</Text>
        </View>
      </View>

      {/* security section */}
      <View className="mb-6">
        <Text className="text-lg font-bold text-neutral-900 mb-3">Security</Text>
        <View className="bg-white rounded-3xl p-5 shadow-sm gap-5">
          {/* email row */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="w-8 h-8 bg-neutral-100 rounded-full items-center justify-center">
                <FontAwesome name="envelope" size={14} color="#525252" />
              </View>
              <View>
                <Text className="text-sm font-medium text-neutral-900">Email</Text>
                <Text className="text-xs text-neutral-500">{primaryEmail}</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setIsEmailModalOpen(true)}
              className="bg-neutral-100 px-3 py-1.5 rounded-full"
            >
              <Text className="text-xs font-semibold text-neutral-700">Change</Text>
            </TouchableOpacity>
          </View>

          <View className="h-[1px] bg-neutral-100" />

          {/* password row */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="w-8 h-8 bg-neutral-100 rounded-full items-center justify-center">
                <FontAwesome name="lock" size={14} color="#525252" />
              </View>
              <View>
                <Text className="text-sm font-medium text-neutral-900">Password</Text>
                <Text className="text-xs text-neutral-500">********</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setIsPasswordModalOpen(true)}
              className="bg-neutral-100 px-3 py-1.5 rounded-full"
            >
              <Text className="text-xs font-semibold text-neutral-700">Change</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* notifications section */}
      <View className="mb-8">
        <Text className="text-lg font-bold text-neutral-900 mb-3">Notifications</Text>
        <View className="bg-white rounded-3xl p-5 shadow-sm gap-5">
          {/* enable toggle */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="w-8 h-8 bg-primary-100 rounded-full items-center justify-center">
                <FontAwesome name="bell" size={14} color="#357c68" />
              </View>
              <Text className="text-sm font-medium text-neutral-900">Enable Notifications</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: "#e5e5e5", true: "#bfeedf" }}
              thumbColor={notificationsEnabled ? "#357c68" : "#f4f4f5"}
            />
          </View>

          {notificationsEnabled && (
            <>
              <View className="h-[1px] bg-neutral-100" />

              {/* days before input */}
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <View className="w-8 h-8 bg-primary-100 rounded-full items-center justify-center">
                    <FontAwesome name="calendar" size={14} color="#357c68" />
                  </View>
                  <Text className="text-sm font-medium text-neutral-900">
                    Remind me (days before)
                  </Text>
                </View>
                <TextInput
                  className="bg-neutral-50 border border-neutral-200 rounded-lg w-16 py-1 text-center font-semibold text-neutral-900"
                  keyboardType="numeric"
                  value={localDays}
                  onChangeText={handleDaysChange}
                />
              </View>
            </>
          )}
        </View>
      </View>

      {/* footer */}
      <View className="mb-10">
        <TouchableOpacity
          onPress={() => signOut()}
          className="bg-red-50 p-4 rounded-2xl items-center flex-row justify-center gap-2"
        >
          <FontAwesome name="sign-out" size={16} color="#ef4444" />
          <Text className="text-red-500 font-bold text-base">Sign Out</Text>
        </TouchableOpacity>
        <Text className="text-center text-neutral-400 text-xs mt-4">Version 1.0.0</Text>
      </View>

      {/* modals */}
      <ChangePasswordModal
        visible={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
      <ChangeEmailModal visible={isEmailModalOpen} onClose={() => setIsEmailModalOpen(false)} />
    </ScrollView>
  );
}
