import { UserProfile } from "@clerk/clerk-expo/web";
import type React from "react";
import { View } from "react-native";

export default function ProfilePage(): React.ReactElement {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
      }}
    >
      <UserProfile />
    </View>
  );
}
