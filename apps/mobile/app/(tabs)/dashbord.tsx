import { ScrollView, StyleSheet, View as RNView } from "react-native";
import { Text, View, useTheme } from "@/components/Themed";
import { useMemo } from "react";
import { useSubscriptionsStore } from "@/store/subscriptions";
import { useBudgetStore } from "@/store/budget";

export default function DashboardScreen() {
  const { colors } = useTheme();
  const subscriptions = useSubscriptionsStore((s) => s.subscriptions);
  const { amountCents } = useBudgetStore();

  const spendingByMerchant = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const s of subscriptions) {
      const name = s.merchantName ?? s.name ?? "Other";
      totals[name] = (totals[name] ?? 0) + s.amountCents / 100;
    }
    return Object.entries(totals).map(([name, value]) => ({ name, value }));
  }, [subscriptions]);

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

 

  const totalSpent = subscriptions.reduce((sum, s) => sum + s.amountCents / 100, 0);
  const totalBudget = amountCents / 100 || 0;
  const utilization = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={styles.header}>Dashboard</Text>

      {/* Summary */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={styles.cardTitle}>Quick Summary</Text>
        <Text style={styles.text}>
          Total Spending: <Text style={{ fontWeight: "700" }}>${totalSpent.toFixed(2)}</Text>
        </Text>
        <Text style={styles.text}>Budget: ${totalBudget.toFixed(2)}</Text>
        <Text style={styles.text}>Utilization: {utilization.toFixed(1)}%</Text>
      </View>

     
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 16 },
  header: { fontSize: 24, fontWeight: "700", marginBottom: 8 },
  card: {
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardTitle: { fontSize: 18, fontWeight: "600", marginBottom: 10 },
  text: { fontSize: 14, marginBottom: 3 },
});
