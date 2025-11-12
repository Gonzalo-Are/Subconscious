import React from "react";
import { FlatList, View, TouchableOpacity, Text, Alert } from "react-native";
import SubscriptionItem from "./SubscriptionItem";

interface Subscription {
  id: string;
  name: string;
  amountCents: number;
  occurrence: "weekly" | "monthly" | "yearly";
}

interface Props {
  subscriptions: Subscription[];
  onDelete: (id: string) => void;
  onBulkDelete: (ids: string[]) => void;
}

export default function SubscriptionList({ subscriptions, onDelete, onBulkDelete }: Props) {
  const [bulkMode, setBulkMode] = React.useState(false);
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);

  function toggleSelect(id: string) {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  }

  function handleBulkDelete() {
    if (selectedIds.length === 0) return;
    Alert.alert(
      "Confirm Deletion",
      `Delete ${selectedIds.length} subscription(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            onBulkDelete(selectedIds);
            setSelectedIds([]);
            setBulkMode(false);
          },
        },
      ]
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={subscriptions}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <SubscriptionItem
            item={item}
            bulkMode={bulkMode}
            isSelected={selectedIds.includes(item.id)}
            onSelect={() => toggleSelect(item.id)}
            onDelete={() => onDelete(item.id)}
          />
        )}
      />

      <View style={{ flexDirection: "row", justifyContent: "flex-end", padding: 12 }}>
        <TouchableOpacity
          onPress={() => setBulkMode(!bulkMode)}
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
            onPress={handleBulkDelete}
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

