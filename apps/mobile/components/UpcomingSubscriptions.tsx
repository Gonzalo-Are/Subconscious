import { useTheme } from "@/components/Themed";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import { formatAmountCents } from "@/lib/money";
import { type UpcomingBill, getUpcomingBills } from "@/lib/subscriptions";
import type React from "react";
import { useMemo } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

export default function UpcomingSubscriptions(): React.ReactElement {
  const { colors } = useTheme();
  const { subscriptions } = useSubscriptions();

  const upcoming = useMemo(() => {
    return getUpcomingBills(subscriptions);
  }, [subscriptions]);

  if (upcoming.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>
          No upcoming subscriptions.
        </Text>
      </View>
    );
  }

  const renderItem = ({ item }: { item: UpcomingBill }): React.ReactElement => (
    <View style={[styles.item, { borderColor: colors.border }]}>
      <View>
        <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.date, { color: colors.textMuted }]}>
          Next: {item.nextChargeDate.toLocaleDateString()}
        </Text>
      </View>
      <Text style={[styles.amount, { color: colors.text }]}>
        {formatAmountCents(item.amountCents)}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={[styles.header, { color: colors.text }]}>Upcoming Subscriptions</Text>
      <FlatList
        data={upcoming}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 8 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 20, gap: 8 },
  header: { fontSize: 18, fontWeight: "600", marginBottom: 4 },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  name: { fontSize: 15, fontWeight: "500" },
  date: { fontSize: 13 },
  amount: { fontWeight: "600" },
  emptyContainer: { marginTop: 8 },
  emptyText: { fontSize: 14, opacity: 0.7, textAlign: "center" },
});
