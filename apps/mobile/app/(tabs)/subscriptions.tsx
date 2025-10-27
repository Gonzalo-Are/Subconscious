import { Text, View, useTheme } from "@/components/Themed";
import { formatAmountCents, useSubscriptionsStore } from "@/store/subscriptions";
import React, { useState } from "react";
import { Alert, FlatList, StyleSheet, TouchableOpacity } from "react-native";

export default function SubscriptionsScreen() {
  const { colors } = useTheme();
  const items = useSubscriptionsStore((s) => s.subscriptions);
  const remove = useSubscriptionsStore((s) => s.remove);

  // 🆕 New state for bulk delete
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  // 🆕 Toggle selection
  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((x) => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // 🆕 Bulk delete function
  const onBulkDelete = async () => {
    if (!selectedIds.length) {
      Alert.alert("No selection", "Please select subscriptions to delete.");
      return;
    }

    Alert.alert(
      "Confirm delete",
      `Delete ${selectedIds.length} subscription${selectedIds.length > 1 ? "s" : ""}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setBulkDeleting(true);
            try {
              await new Promise((res) => setTimeout(res, 1000));

              // ✅ Using for...of (Biome-safe)
              for (const id of selectedIds) {
                remove(id);
              }

              setSelectedIds([]);
              setBulkMode(false);
              Alert.alert("Deleted", "Selected subscriptions removed.");
            } catch (err) {
              Alert.alert("Error", "Could not delete subscriptions.");
            } finally {
              setBulkDeleting(false);
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Subscriptions</Text>

      {/* 🆕 Bulk mode controls */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={() => setBulkMode(!bulkMode)}
        >
          <Text style={styles.actionText}>
            {bulkMode ? "Cancel Bulk Mode" : "Bulk Delete Mode"}
          </Text>
        </TouchableOpacity>

        {bulkMode && (
          <TouchableOpacity
            disabled={bulkDeleting}
            style={[
              styles.actionButton,
              { backgroundColor: colors.danger, opacity: bulkDeleting ? 0.6 : 1 },
            ]}
            onPress={onBulkDelete}
          >
            <Text style={styles.actionText}>
              {bulkDeleting ? "Deleting..." : "Delete Selected"}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 🧾 Subscription List */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => {
          const selected = selectedIds.includes(item.id);
          return (
            <TouchableOpacity onPress={() => (bulkMode ? toggleSelect(item.id) : remove(item.id))}>
              <View
                style={[
                  styles.row,
                  {
                    backgroundColor: selected ? `${colors.primary}20` : "transparent",
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={[styles.amount, { color: colors.textMuted }]}>
                    {formatAmountCents(item.amountCents)} · {item.occurrence}
                  </Text>
                </View>
                {!bulkMode && (
                  <TouchableOpacity
                    onPress={() => remove(item.id)}
                    style={[styles.action, { backgroundColor: colors.danger }]}
                  >
                    <Text style={styles.actionText}>Remove</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { fontSize: 22, fontWeight: "600" },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  actionButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  name: { fontSize: 16, fontWeight: "500" },
  amount: {},
  action: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  actionText: { color: "#fff", fontWeight: "600" },
});
