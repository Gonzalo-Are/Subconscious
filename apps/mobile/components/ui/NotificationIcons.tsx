import { Text, View } from "@/components/Themed";
import { Bell, Cog } from "lucide-react-native";
import type React from "react";
import { StyleSheet } from "react-native";

interface BellSettingsIconProps {
  color?: string;
  size?: number;
}

export function BellSettingsIcon({
  color = "#000",
  size = 24,
}: BellSettingsIconProps): React.ReactElement {
  return (
    <View style={{ width: size, height: size }}>
      <Bell size={size} color={color} />
      <View style={styles.cogOverlay}>
        <Cog size={size * 0.65} color={color} />
      </View>
    </View>
  );
}

interface AlertsIconProps {
  count: number;
  color: string;
  size?: number;
}

export function AlertsIcon({ count, color, size = 24 }: AlertsIconProps): React.ReactElement {
  return (
    <View style={{ width: size, height: size }}>
      <Bell size={size} color={color} />
      {count > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cogOverlay: {
    position: "absolute",
    right: -2,
    bottom: -1,
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "red",
    borderRadius: 999,
    width: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    color: "white",
    fontSize: 10,
    fontWeight: "700",
  },
});
