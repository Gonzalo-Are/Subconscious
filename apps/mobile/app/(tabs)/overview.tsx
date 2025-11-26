import {
  Alert,
  Modal,
  View as RNView,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from "react-native";

import { Text, View, useTheme } from "@/components/Themed";

import { useEffect, useMemo, useState } from "react";

import { AppAccountSchema } from "@/components/jazz/schema";
import { useAccount } from "@/components/jazz/useAccount";
import { type Subscription, subscriptionSchema } from "@/types/subscription";

import NotificationSettings from "@/components/NotificationSettings";
import { Bell, Cog } from "lucide-react-native";

//charts
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function OverviewScreen() {
  const { colors } = useTheme();
  const me = useAccount(AppAccountSchema, {
    resolve: {
      root: {
        subscriptions: true,
        notificationSettings: true,
      },
    },
  });

  const budgetCents = me.$isLoaded ? (me.root.budgetCents ?? 0) : 0;
  const setBudget = (amount: number) => {
    if (!me.$isLoaded) return;
    me.root.$jazz.set("budgetCents", amount);
  };

  const [inputBudget, setInputBudget] = useState((budgetCents / 100).toString());

  useEffect(() => {
    // Keep input in sync if budget changes elsewhere
    setInputBudget((budgetCents / 100).toString());
  }, [budgetCents]);

  const numericBudget = budgetCents / 100 || 0;

  const subscriptionsSource = me.$isLoaded ? me.root.subscriptions : undefined;
  const subscriptions: Subscription[] = useMemo(() => {
    const parsed = subscriptionSchema.array().safeParse(subscriptionsSource ?? []);
    return parsed.success ? parsed.data : [];
  }, [subscriptionsSource]);
  const spent = subscriptions.reduce((sum, sub) => sum + sub.amountCents / 100, 0);
  const percentUsed = numericBudget > 0 ? Math.min((spent / numericBudget) * 100, 100) : 0;

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  // Spending by date
  const chartData = useMemo(() => {
    const totalsByDate: Record<string, { total: number; subs: string[] }> = {};

    for (const sub of subscriptions) {
      if (!sub.firstChargeDate) continue;

      const date = new Date(sub.firstChargeDate);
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

  // Calculate upcoming bills
  const upcomingBills = useMemo(() => {
    return subscriptions
      .filter((s) => s.firstChargeDate && s.occurrence)
      .map((s) => ({
        ...s,
        nextChargeDate: getNextChargeDate(s.firstChargeDate, s.occurrence),
      }))
      .sort((a, b) => a.nextChargeDate.getTime() - b.nextChargeDate.getTime())
      .slice(0, 3);
  }, [subscriptions]);

  // Notification Settings
  const notificationSettings = me.$isLoaded ? me.root.notificationSettings : undefined;
  const enabled = notificationSettings?.$isLoaded ? !!notificationSettings.enabled : false;
  const daysBefore = notificationSettings?.$isLoaded ? (notificationSettings.daysBefore ?? 3) : 3;

  useEffect(() => {
    if (!enabled) return;

    const today = new Date();

    for (const bill of upcomingBills) {
      const diffDays = (bill.nextChargeDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);

      if (diffDays <= daysBefore && diffDays >= 0) {
        Alert.alert("Upcoming Subscription", `${bill.name} renews in ${Math.ceil(diffDays)} days`);
        break;
      }
    }
  }, [enabled, daysBefore, upcomingBills]);

  const today = new Date();

  const alerts = enabled
    ? upcomingBills
        .map((sub) => {
          const diffDays = Math.ceil(
            (sub.nextChargeDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
          );

          return {
            name: sub.name,
            diffDays,
            amount: sub.amountCents / 100,
          };
        })
        .filter((a) => a.diffDays >= 0 && a.diffDays <= daysBefore)
        .slice(0, 3)
    : [];
  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <RNView style={styles.headerRow}>
        <Text style={styles.header}>📊 Overview</Text>

        <TouchableOpacity onPress={() => setAlertsOpen(true)}>
          <AlertsIcon count={alerts.length} color={colors.text} />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setSettingsOpen(true)}>
          <BellSettingsIcon size={24} />
        </TouchableOpacity>
      </RNView>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={styles.cardTitle}>💰 This Month</Text>
        <Text style={styles.subtitle}>Spending progress for your set budget</Text>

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
        <Text style={styles.valueText}>
          ${spent.toFixed(2)} /{" "}
          {budgetCents > 0 ? `$${(budgetCents / 100).toFixed(2)}` : "No budget set"}
        </Text>
      </View>

      {/* Charts Section */}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>📈 Spending Over Time</Text>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <XAxis
                dataKey="date"
                tickFormatter={(d) => d.slice(5)} // MM-DD only
                stroke={colors.textMuted}
              />
              <YAxis stroke={colors.textMuted} />

              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload || !payload.length) return null;
                  const data = payload[0].payload;
                  return (
                    <RNView style={styles.tooltipContainer}>
                      <Text style={{ fontWeight: "600" }}>📅 {label}</Text>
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
                strokeWidth={2.5}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <Text style={{ color: colors.textMuted }}>No data</Text>
        )}
      </View>

      {/* Stats Card */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={styles.cardTitle}>Stats</Text>
        <RNView style={styles.statsRow}>
          <RNView style={styles.statItem}>
            <Text style={styles.statIcon}>💵</Text>
            <Text style={styles.statLabel}>Total Spending</Text>
            <Text style={styles.statValue}>${spent.toFixed(2)}</Text>
          </RNView>
          <RNView style={[styles.divider, { backgroundColor: colors.border, opacity: 0.2 }]} />
          <RNView style={styles.statItem}>
            <Text style={styles.statIcon}>🧾</Text>
            <Text style={styles.statLabel}>Avg / Billing</Text>
            <Text style={styles.statValue}>${avgPerPeriod}</Text>
          </RNView>
          <RNView style={[styles.divider, { backgroundColor: colors.border, opacity: 0.2 }]} />
          <RNView style={styles.statItem}>
            <Text style={styles.statIcon}>🔄</Text>
            <Text style={styles.statLabel}>Active Subs</Text>
            <Text style={styles.statValue}>{totalSubs}</Text>
          </RNView>
        </RNView>
      </View>

      {/*Upcoming bills card*/}

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>📅 Upcoming Bills</Text>
        {upcomingBills.length > 0 ? (
          upcomingBills.map((sub) => (
            <RNView key={sub.name} style={styles.upcomingItem}>
              <Text style={[styles.upcomingName, { color: colors.text }]}>{sub.name}</Text>
              <Text style={[styles.upcomingDate, { color: colors.textMuted }]}>
                {sub.nextChargeDate.toLocaleDateString()} - ${(sub.amountCents / 100).toFixed(2)}
              </Text>
            </RNView>
          ))
        ) : (
          <Text style={{ color: colors.textMuted }}>No upcoming bills found</Text>
        )}
      </View>

      {/* Notification Settings Popup */}

      <Modal
        visible={settingsOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSettingsOpen(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(0,0,0,0.5)",
          }}
        >
          <View
            style={{
              width: "85%",
              backgroundColor: colors.surface,
              borderRadius: 16,
              padding: 20,
            }}
          >
            <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 16 }}>
              Notification Settings
            </Text>

            <NotificationSettings />

            <TouchableOpacity
              onPress={() => setSettingsOpen(false)}
              style={{
                marginTop: 16,
                padding: 12,
                backgroundColor: colors.primary,
                borderRadius: 10,
              }}
            >
              <Text style={{ color: "white", textAlign: "center", fontWeight: "600" }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={alertsOpen}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setAlertsOpen(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(0,0,0,0.5)",
          }}
        >
          <View
            style={{
              width: "85%",
              backgroundColor: colors.surface,
              borderRadius: 16,
              padding: 20,
            }}
          >
            <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 16 }}>Alerts</Text>

            {!enabled && (
              <Text style={{ color: colors.textMuted }}>Notifications are turned off.</Text>
            )}

            {enabled && alerts.length === 0 && (
              <Text style={{ color: colors.textMuted }}>Notifications are turned off.</Text>
            )}

            {enabled &&
              alerts.map((alert) => (
                <View key={alert.name} style={{ marginBottom: 12 }}>
                  <Text
                    style={{
                      fontWeight: "600",
                      color: colors.text,
                      fontSize: 16,
                    }}
                  >
                    {alert.name}
                  </Text>
                  <Text style={{ color: colors.textMuted }}>
                    Renews in {alert.diffDays} day
                    {alert.diffDays !== 1 ? "s" : ""}
                  </Text>

                  <TouchableOpacity
                    onPress={() => setDismissedAlerts((prev) => [...prev, alert.name])}
                    style={{
                      marginTop: 6,
                      backgroundColor: "#eee",
                      paddingVertical: 6,
                      paddingHorizontal: 10,
                      borderRadius: 6,
                      alignSelf: "flex-start",
                    }}
                  >
                    <Text style={{ color: colors.text }}>Dismiss</Text>
                  </TouchableOpacity>
                </View>
              ))}

            {enabled && alerts.length > 0 && (
              <TouchableOpacity
                onPress={() => setDismissedAlerts([])}
                style={{
                  marginTop: 12,
                  padding: 10,
                  backgroundColor: "red",
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{
                    color: "white",
                    textAlign: "center",
                    fontWeight: "600",
                  }}
                >
                  Clear All Alerts
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => setAlertsOpen(false)}
              style={{
                marginTop: 16,
                padding: 12,
                backgroundColor: colors.primary,
                borderRadius: 10,
              }}
            >
              <Text style={{ color: "white", textAlign: "center", fontWeight: "600" }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 16 },
  header: { fontSize: 24, fontWeight: "700" },
  card: {
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.26,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardTitle: { fontSize: 18, fontWeight: "600", marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    fontSize: 16,
  },
  progressTrack: {
    height: 12,
    backgroundColor: "#e5e7eb",
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: 6,
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  valueText: {
    fontSize: 16,
    fontWeight: "500",
  },
  tooltipContainer: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 14,
    color: "#6b7280",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 13,
    marginBottom: 6,
  },
  divider: {
    width: 1,
  },
  statIcon: { fontSize: 18, marginBottom: 2 },
  upcomingItem: {
    marginTop: 6,
    paddingVertical: 4,
    borderBottomWidth: 0.5,
  },
  upcomingName: {
    fontWeight: "600",
    fontSize: 15,
  },
  upcomingDate: {
    fontSize: 13,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
});

function getNextChargeDate(firstChargeDate: string, occurrence: string): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = firstChargeDate.split("-").map(Number);
  const candidate = new Date(year, month - 1, day);
  candidate.setHours(0, 0, 0, 0);

  const period = (d: Date) => {
    const occ = (occurrence || "monthly").toLowerCase();
    if (occ === "weekly") {
      d.setDate(d.getDate() + 7);
    } else if (occ === "yearly") {
      d.setFullYear(d.getFullYear() + 1);
    } else {
      d.setMonth(d.getMonth() + 1);
    }
  };

  // Advance in steps until we reach today or later
  // For typical app data, this loop will be small (weeks/months/years)
  while (candidate.getTime() < today.getTime()) {
    period(candidate);
  }
  return candidate;
}

export function BellSettingsIcon({ color = "#000", size = 24 }) {
  return (
    <View style={{ width: size, height: size }}>
      <Bell size={size} />
      <View
        style={{
          position: "absolute",
          right: -2,
          bottom: -1,
        }}
      >
        <Cog size={size * 0.65} />
      </View>
    </View>
  );
}

function AlertsIcon({ count, color, size = 24 }) {
  return (
    <View style={{ width: size, height: size }}>
      <Bell size={size} color={color} />

      {count > 0 && (
        <View
          style={{
            position: "absolute",
            top: -4,
            right: -4,
            backgroundColor: "red",
            borderRadius: 999,
            width: 16,
            height: 16,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: "white",
              fontSize: 10,
              fontWeight: "700",
            }}
          >
            {count}
          </Text>
        </View>
      )}
    </View>
  );
}
