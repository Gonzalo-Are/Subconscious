import { Text, View, useTheme } from "@/components/Themed";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import type React from "react";
import { useMemo } from "react";
import { View as RNView, ScrollView, StyleSheet } from "react-native";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const CHART_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function TrendsScreen(): React.ReactElement {
  const { colors } = useTheme();
  const { subscriptions } = useSubscriptions();

  // spending breakdown by subscription/merchant
  const spendingBreakdown = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const sub of subscriptions) {
      const name = sub.merchantName ?? sub.name ?? "Other";
      totals[name] = (totals[name] ?? 0) + sub.amountCents / 100;
    }
    return Object.entries(totals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [subscriptions]);

  // monthly spending trend
  const monthlyTrend = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const sub of subscriptions) {
      if (!sub.firstChargeDate) continue;
      const d = new Date(sub.firstChargeDate);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      totals[key] = (totals[key] ?? 0) + sub.amountCents / 100;
    }
    return Object.entries(totals)
      .map(([month, total]) => ({ month, total }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6); // Last 6 months
  }, [subscriptions]);

  // top subscriptions by cost
  const topSubscriptions = useMemo(() => {
    return [...subscriptions].sort((a, b) => b.amountCents - a.amountCents).slice(0, 5);
  }, [subscriptions]);

  const totalSpent = subscriptions.reduce((sum, s) => sum + s.amountCents / 100, 0);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={styles.header}>📈 Trends</Text>

      {/* summary */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <RNView style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              ${totalSpent.toFixed(2)}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Total Monthly</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {subscriptions.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Subscriptions</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              ${subscriptions.length > 0 ? (totalSpent / subscriptions.length).toFixed(2) : "0.00"}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Avg Cost</Text>
          </View>
        </RNView>
      </View>

      {/* spending breakdown pie chart */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Spending Breakdown</Text>
        {spendingBreakdown.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={spendingBreakdown}
                dataKey="value"
                nameKey="name"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                label={({ name, percent }) => `${name} ${(Number(percent ?? 0) * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {spendingBreakdown.map((item, i) => (
                  <Cell key={item.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <Text style={{ color: colors.textMuted, textAlign: "center", paddingVertical: 40 }}>
            Add subscriptions to see breakdown
          </Text>
        )}
      </View>

      {/* monthly trend bar chart */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Monthly Trend</Text>
        {monthlyTrend.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyTrend}>
              <XAxis
                dataKey="month"
                stroke={colors.textMuted}
                tickFormatter={(m) => m.slice(5)} // Show only MM
              />
              <YAxis stroke={colors.textMuted} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
              <Bar dataKey="total" fill={colors.primary} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <Text style={{ color: colors.textMuted, textAlign: "center", paddingVertical: 40 }}>
            No trend data yet
          </Text>
        )}
      </View>

      {/* top subscriptions */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Top Subscriptions</Text>
        {topSubscriptions.length > 0 ? (
          topSubscriptions.map((sub, index) => (
            <RNView key={sub.id} style={styles.topItem}>
              <RNView style={styles.topItemLeft}>
                <Text style={[styles.topRank, { color: colors.textMuted }]}>#{index + 1}</Text>
                <Text style={[styles.topName, { color: colors.text }]}>
                  {sub.merchantName ?? sub.name}
                </Text>
              </RNView>
              <Text style={[styles.topAmount, { color: colors.text }]}>
                ${(sub.amountCents / 100).toFixed(2)}
              </Text>
            </RNView>
          ))
        ) : (
          <Text style={{ color: colors.textMuted }}>No subscriptions yet</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { fontSize: 24, fontWeight: "700", marginBottom: 16 },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 18, fontWeight: "600", marginBottom: 12 },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  summaryItem: { alignItems: "center" },
  summaryValue: { fontSize: 22, fontWeight: "700" },
  summaryLabel: { fontSize: 12, marginTop: 4 },
  topItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderColor: "#e5e7eb",
  },
  topItemLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  topRank: { fontSize: 14, fontWeight: "600", width: 24 },
  topName: { fontSize: 15, fontWeight: "500" },
  topAmount: { fontSize: 15, fontWeight: "600" },
});
