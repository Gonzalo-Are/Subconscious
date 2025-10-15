import { FlatList, StyleSheet, TouchableOpacity } from "react-native";

import { Text, View, useTheme } from "@/components/Themed";
import { formatAmountCents, useSubscriptionsStore } from "@/store/subscriptions";

export default function SubscriptionsScreen() {
  const { colors } = useTheme();
  const items = useSubscriptionsStore((s) => s.subscriptions);
  const remove = useSubscriptionsStore((s) => s.remove);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Subscriptions</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => (
          <View style={[styles.row, { borderColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={[styles.amount, { color: colors.textMuted }]}>
                {formatAmountCents(item.amountCents)} · {item.occurrence}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => remove(item.id)}
              style={[styles.action, { backgroundColor: colors.danger }]}
            >
              <Text style={styles.actionText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { fontSize: 22, fontWeight: "600" },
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
