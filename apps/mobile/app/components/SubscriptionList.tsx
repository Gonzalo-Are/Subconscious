import React from "react";
import { FlatList, View, TouchableOpacity, Text } from "react-native";
import SubscriptionItem from "./SubscriptionItem";

export default function SubscriptionList({
  subscriptions,
  onEdit,
  onDelete,
  bulkMode,
  toggleBulkMode,
  selectedIds,
  onSelect,
  onBulkDelete,
}: any) {
  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={subscriptions}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <SubscriptionItem
            item={item}
            onEdit={onEdit}
            onDelete={onDelete}
            bulkMode={bulkMode}
            isSelected={selectedIds.includes(item.id)}
            onSelect={onSelect}
          />
        )}
      />

      <View style={{ flexDirection: "row", justifyContent: "flex-end", padding: 12 }}>
        <TouchableOpacity
          onPress={toggleBulkMode}
          style={{
            backgroundColor: "#e5e7eb",
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 8,
            marginRight: 8,
          }}
        >
          <Text>{bulkMode ? "Cancel" : "Bulk Select"}</Text>
        </TouchableOpacity>

        {bulkMode && (
          <TouchableOpacity
            onPress={onBulkDelete}
            style={{
              backgroundColor: "#ef4444",
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 8,
            }}
          >
            <Text style={{ color: "#fff" }}>Delete Selected</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
