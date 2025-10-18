import { View as RNView, StyleSheet, TextInput } from "react-native";

import { Text, View, useTheme } from "@/components/Themed";

import { useSubscriptionsStore } from "@/store/subscriptions";
import { useEffect, useMemo, useState } from "react";

import { useBudgetStore } from "@/store/budget";

//charts
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function OverviewScreen() {
  const { colors } = useTheme();
  const { amountCents, setBudget } = useBudgetStore();
  const [inputBudget, setInputBudget] = useState((amountCents / 100).toString());

  const numericBudget = amountCents / 100 || 0;

  const subscriptions = useSubscriptionsStore((s) => s.subscriptions);
  const spent = subscriptions.reduce((sum, sub) => sum + sub.amountCents / 100, 0);
  const percentUsed = numericBudget > 0 ? Math.min((spent / numericBudget) * 100, 100) : 0;

  // Spending by date
  const chartData = useMemo(() => {
    const totalsByDate: Record<string, { total: number; subs: string[] }> = {};

    for (const sub of subscriptions) {
      if (!sub.lastChargeDate) continue;

      const date = new Date(sub.lastChargeDate);
      const key = date.toISOString().split("T")[0];
      if (!totalsByDate[key]) {
        totalsByDate[key] = { total: 0, subs: [] };
      }

      totalsByDate[key].total += sub.amountCents / 100;
      totalsByDate[key].subs.push(sub.name);
    }

    const sorted = Object.entries(totalsByDate)
      .map(([date, { total, subs }]) => ({ date, total, subs }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let runningTotal = 0;
    const cumulative = sorted.map((entry) => {
      runningTotal += entry.total;
      return { date: entry.date, total: runningTotal, subs: entry.subs };
    });

    return cumulative;
  }, [subscriptions]);

  const totalSubs = subscriptions.length;
  const avgPerPeriod =
    chartData.length > 0
      ? (subscriptions.reduce((sum, s) => sum + s.amountCents / 100, 0) / chartData.length).toFixed(
          2,
        )
      : "0.00";

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Overview</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>This Month</Text>

        {/* Adds input for budget*/}

        <TextInput
          style={[styles.input, { borderColor: colors.border, color: colors.text }]}
          keyboardType="numeric"
          placeholder="Enter budget (e.g., 1000)"
          placeholderTextColor={colors.textMuted}
          onChangeText={(text) => {
            setInputBudget(text);
            const parsed = Number(text);
            if (!Number.isNaN(parsed)) setBudget(parsed * 100);
          }}
          value={inputBudget}
        />

        <RNView style={styles.progressTrack}>
          <RNView
            style={[
              styles.progressFill,
              { width: `${percentUsed}%`, backgroundColor: colors.primary },
            ]}
          />
        </RNView>
        <Text>
          ${spent.toFixed(2)} /{" "}
          {amountCents > 0 ? `$${(amountCents / 100).toFixed(2)}` : "No budget set"}
        </Text>
      </View>

      {/* Charts Section */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Spending Over Time</Text>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <XAxis
                dataKey="date"
                tickFormatter={(d) => d.slice(5)} // MM-DD only
                interval="preserveStartEnd"
              />
              <YAxis />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload || !payload.length) return null;

                  const data = payload[0].payload;

                  return (
                    <RNView
                      style={{
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                        borderWidth: 1,
                        borderRadius: 8,
                        padding: 8,
                      }}
                    >
                      <Text style={{ fontWeight: "bold" }}>Date: {label}</Text>
                      <Text>Total: ${data.total.toFixed(2)}</Text>
                      <Text>New Subscriptions:</Text>
                      {data.subs.map((name: string) => (
                        <Text key={name}>• {name}</Text>
                      ))}
                    </RNView>
                  );
                }}
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke={colors.primary}
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <Text style={{ color: colors.textMuted }}>No data</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Stats</Text>
        <Text>- Total spending: ${spent.toFixed(2)}</Text>
        <Text>- Avg per billing date: ${avgPerPeriod}</Text>
        <Text>- Active subscriptions: {totalSubs}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { fontSize: 22, fontWeight: "600" },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  cardTitle: { fontSize: 16, fontWeight: "500" },
  progressTrack: {
    height: 12,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: 12,
  },
});
