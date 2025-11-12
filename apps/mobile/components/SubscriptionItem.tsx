import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

export default function SubscriptionItem({
  item,
  bulkMode,
  isSelected,
  onSelect,
  onDelete,
}: any) {
  return (
    <TouchableOpacity
      onPress={bulkMode ? onSelect : undefined}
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
        <Text style={{ fontWeight: "600" }}>{item.name}</Text>
        <Text>
          ${(item.amountCents / 100).toFixed(2)} · {item.occurrence}
        </Text>
      </View>

      {!bulkMode && (
        <TouchableOpacity onPress={onDelete}>
          <Text style={{ color: "red", fontWeight: "600" }}>Delete</Text>
        </TouchableOpacity>
      )}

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
