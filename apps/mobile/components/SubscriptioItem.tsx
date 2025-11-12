// apps/mobile/components/SubscriptionItem.tsx
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

interface SubscriptionItemProps {
  item: {
    id: string;
    name: string;
    amountCents: number;
    occurrence: "weekly" | "monthly" | "yearly";
  };
  bulkMode: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

export default function SubscriptionItem({
  item,
  bulkMode,
  isSelected,
  onSelect,
  onDelete,
}: SubscriptionItemProps) {
  return (
    <TouchableOpacity
      onPress={bulkMode ? onSelect : undefined}
      activeOpacity={0.8}
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 12,
        marginBottom: 8,
        backgroundColor: isSelected ? "#f3f4f6" : "#fff",
      }}
    >
      <View>
        <Text style={{ fontWeight: "600", fontSize: 16 }}>{item.name}</Text>
        <Text style={{ fontSize: 14, color: "#555" }}>
          ${(item.amountCents / 100).toFixed(2)} · {item.occurrence}
        </Text>
      </View>

      {/* If not in bulk mode, show delete button */}
      {!bulkMode && (
        <TouchableOpacity onPress={onDelete}>
          <Text style={{ color: "red", fontWeight: "600" }}>Delete</Text>
        </TouchableOpacity>
      )}

      {/* If in bulk mode, show checkbox */}
      {bulkMode && (
        <View
          style={{
            width: 20,
            height: 20,
            borderWidth: 2,
            borderColor: "#333",
            borderRadius: 4,
            backgroundColor: isSelected ? "#333" : "transparent",
          }}
        />
      )}
    </TouchableOpacity>
  );
}
