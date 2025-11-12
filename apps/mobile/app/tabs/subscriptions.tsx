import React from "react";
import { View, StyleSheet, Alert } from "react-native";
import SubscriptionList from "../../components/SubscriptionList";
import { useSubscriptionsStore } from "@/store/subscriptions";

export default function SubscriptionsScreen() {
  const items = useSubscriptionsStore((s) => s.subscriptions);
  const remove = useSubscriptionsStore((s) => s.remove);

  const handleDelete = (id: string) => {
    Alert.alert("Confirm Deletion", "Are you sure you want to delete this subscription?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => remove(id) },
    ]);
  };

  const handleBulkDelete = (ids: string[]) => {
    ids.forEach((id) => remove(id));
  };

  return (
    <View style={styles.container}>
      <SubscriptionList
        subscriptions={items}
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
});
