import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Props = {
  item: { id: number | string; name: string; merchant: string; price?: string };
  onEdit: (item: any) => void;
  onDelete?: (id: number | string) => void;
  onSelect?: (id: number | string) => void;
  isSelected?: boolean;
  bulkMode?: boolean;
};

export default function SubscriptionItem({
  item,
  onEdit,
  onDelete,
  onSelect,
  isSelected,
  bulkMode,
}: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => bulkMode && onSelect && onSelect(item.id)}
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 12,
        backgroundColor: "#fff",
        marginBottom: 8,
        borderRadius: 8,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: "600" }}>{item.name}</Text>
        <Text style={{ color: "#6b7280" }}>{item.merchant}</Text>
      </View>

      {bulkMode ? (
        <Ionicons
          name={isSelected ? "checkbox" : "square-outline"}
          size={24}
          color="#2563eb"
        />
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity onPress={() => onEdit(item)} style={{ marginRight: 12 }}>
            <Ionicons name="create-outline" size={22} color="#2563eb" />
          </TouchableOpacity>
          {onDelete && (
            <TouchableOpacity onPress={() => onDelete(item.id)}>
              <Ionicons name="trash-outline" size={22} color="#ef4444" />
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}
