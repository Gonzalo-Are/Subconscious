import { useTheme } from "@/components/Themed";
import { AppAccountSchema } from "@/components/jazz/schema";
import { formatAmountCents } from "@/lib/money";
import { subscriptionSchema } from "@/types/subscription";
import { useAccount } from "jazz-tools/expo";
import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

interface Subscription {
  id: string;
  name: string;
  amountCents: number;
  occurrence: string;
  firstChargeDate: string;
}

export default function UpcomingSubscriptions() {
  const { colors } = useTheme();
  const me = useAccount(AppAccountSchema, { resolve: { root: { subscriptions: true } } });
  const parsed = subscriptionSchema.array().safeParse(me.$isLoaded ? me.root.subscriptions : []);
  const subscriptions: Subscription[] = parsed.success ? parsed.data : [];
  const [upcoming, setUpcoming] = useState<Subscription[]>([]);

  useEffect(() => {
    // Sort and take the next few subscriptions
    const sorted = [...subscriptions].sort((a, b) => {
      return new Date(a.firstChargeDate).getTime() - new Date(b.firstChargeDate).getTime();
    });
    setUpcoming(sorted.slice(0, 5));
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

  const renderItem = ({ item }: { item: Subscription }) => (
    <View style={[styles.item, { borderColor: colors.border }]}>
      <View>
        <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.date, { color: colors.textMuted }]}>
          Next: {new Date(item.firstChargeDate).toLocaleDateString()}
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
