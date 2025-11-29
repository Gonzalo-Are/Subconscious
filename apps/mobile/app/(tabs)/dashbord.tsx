import { Text, View, useTheme } from "@/components/Themed";
import { AppAccountSchema } from "@/components/jazz/schema";
import { type Subscription, subscriptionSchema } from "@/types/subscription";
import { useAccount } from "jazz-tools/expo";
import { useMemo } from "react";
import {
  View as RNView,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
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

export default function DashboardScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 600; // mobile breakpoint

  const me = useAccount(AppAccountSchema, {
    resolve: { root: { subscriptions: true } },
  });
  const parsed = subscriptionSchema.array().safeParse(
    me.$isLoaded ? me.root.subscriptions : []
  );
  const subscriptions: Subscription[] = parsed.success ? parsed.data : [];
  const budgetCents = me.$isLoaded ? me.root.budgetCents ?? 0 : 0;

  const spendingByMerchant = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const s of subscriptions) {
      const name = s.merchantName ?? s.name ?? "Other";
      totals[name] = (totals[name] ?? 0) + s.amountCents / 100;
    }
    return Object.entries(totals).map(([name, value]) => ({ name, value }));
  }, [subscriptions]);

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

  const monthlyTrend = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const s of subscriptions) {
      if (!s.firstChargeDate) continue;
      const d = new Date(s.firstChargeDate);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}`;
      totals[key] = (totals[key] ?? 0) + s.amountCents / 100;
    }
    return Object.entries(totals)
      .map(([month, total]) => ({ month, total }))
      .sort((a, b) => (a.month > b.month ? 1 : -1));
  }, [subscriptions]);

  const topSubs = [...subscriptions]
    .sort((a, b) => b.amountCents - a.amountCents)
    .slice(0, 5);

  const totalSpent = subscriptions.reduce(
    (sum, s) => sum + s.amountCents / 100,
    0
  );
  const totalBudget = budgetCents / 100 || 0;
  const utilization =
    totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={[
          styles.grid,
          {
            flexDirection: isSmallScreen ? "column" : "row",
          },
        ]}
      >
        <View
          style={[
            styles.card,
            {
              width: isSmallScreen ? "100%" : "48%",
              backgroundColor: colors.surface,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Quick Summary
          </Text>

          <Text style={styles.text}>
            Total Spending:{" "}
            <Text style={{ fontWeight: "700", color: colors.text }}>
              ${totalSpent.toFixed(2)}
            </Text>
          </Text>

          <Text style={styles.text}>Budget: ${totalBudget.toFixed(2)}</Text>
          <Text style={styles.text}>Utilization: {utilization.toFixed(1)}%</Text>
        </View>

        <View
          style={[
            styles.card,
            {
              width: isSmallScreen ? "100%" : "48%",
              backgroundColor: colors.surface,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Spending by Subscription
          </Text>

          {spendingByMerchant.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={spendingByMerchant}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  label
                >
                  {spendingByMerchant.map((slice, i) => (
                    <Cell
                      key={slice.name}
                      fill={COLORS[i % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <Text style={{ color: colors.textMuted }}>No data yet</Text>
          )}
        </View>

        <View
          style={[
            styles.card,
            {
              width: isSmallScreen ? "100%" : "48%",
              backgroundColor: colors.surface,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Monthly Spending Trend
          </Text>

          {monthlyTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyTrend}>
                <XAxis dataKey="month" stroke={colors.textMuted} />
                <YAxis stroke={colors.textMuted} />
                <Tooltip />
                <Bar dataKey="total" fill={colors.primary} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Text style={{ color: colors.textMuted }}>No spending data</Text>
          )}
        </View>

        <View
          style={[
            styles.card,
            {
              width: isSmallScreen ? "100%" : "48%",
              backgroundColor: colors.surface,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Top Subscriptions
          </Text>

          {topSubs.length > 0 ? (
            topSubs.map((sub) => (
              <RNView key={sub.name} style={styles.row}>
                <Text style={[styles.subName, { color: colors.text }]}>
                  {sub.name}
                </Text>
                <Text style={[styles.subValue, { color: colors.textMuted }]}>
                  ${(sub.amountCents / 100).toFixed(2)}
                </Text>
              </RNView>
            ))
          ) : (
            <Text style={{ color: colors.textMuted }}>
              No subscriptions found
            </Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingTop: 20,
    gap: 20,
  },

  card: {
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 12,
  },

  text: {
    fontSize: 15,
    marginBottom: 6,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 0.6,
    borderColor: "#e5e7eb",
    paddingVertical: 10,
  },

  subName: {
    fontSize: 16,
    fontWeight: "500",
  },

  subValue: {
    fontSize: 16,
  },
});
