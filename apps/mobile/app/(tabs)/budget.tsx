import type React from "react";
import {
  Alert,
  Modal,
  View as RNView,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from "react-native";

import NotificationSettings from "@/components/NotificationSettings";
import { Text, View, useTheme } from "@/components/Themed";
import { AppAccountSchema } from "@/components/jazz/schema";
import { useAccount } from "@/components/jazz/useAccount";
import { AlertsIcon, BellSettingsIcon } from "@/components/ui/NotificationIcons";
import { getUpcomingBills } from "@/lib/subscriptions";
import { type Subscription, subscriptionSchema } from "@/types/subscription";
import { useEffect, useMemo, useState } from "react";

const BUDGET_WARNING_THRESHOLD = 80;
const ALERTS_SLICE_MAX = 3;
const DEFAULT_DAYS_BEFORE = 3;

export default function BudgetScreen(): React.ReactElement {
  const { colors } = useTheme();
  const account = useAccount(AppAccountSchema, {
    resolve: {
      root: {
        subscriptions: true,
        notificationSettings: true,
      },
    },
  });

  // subscription data
  const subscriptionsSource = account.$isLoaded ? account.root.subscriptions : undefined;
  const subscriptions: Subscription[] = useMemo(() => {
    const parsed = subscriptionSchema.array().safeParse(subscriptionsSource ?? []);
    return parsed.success ? parsed.data : [];
  }, [subscriptionsSource]);

  // budget
  const budgetCents = account.$isLoaded ? (account.root.budgetCents ?? 0) : 0;
  const setBudget = (amountCents: number): void => {
    if (!account.$isLoaded) return;
    account.root.$jazz.set("budgetCents", amountCents);
  };

  const [inputBudget, setInputBudget] = useState<string>((budgetCents / 100).toString());

  useEffect(() => {
    setInputBudget((budgetCents / 100).toString());
  }, [budgetCents]);

  // calculations
  const spent = subscriptions.reduce((sum, sub) => sum + sub.amountCents / 100, 0);
  const numericBudget = budgetCents / 100 || 0;
  const percentUsed = numericBudget > 0 ? Math.min((spent / numericBudget) * 100, 100) : 0;
  const upcomingBills = useMemo(() => getUpcomingBills(subscriptions), [subscriptions]);

  // notification settings
  const notificationSettings = account.$isLoaded ? account.root.notificationSettings : undefined;
  const enabled = notificationSettings?.$isLoaded ? !!notificationSettings.enabled : false;
  const daysBefore = notificationSettings?.$isLoaded
    ? (notificationSettings.daysBefore ?? DEFAULT_DAYS_BEFORE)
    : DEFAULT_DAYS_BEFORE;

  // modal states
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [alertsOpen, setAlertsOpen] = useState<boolean>(false);
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  // alert notification effect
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

  // build alerts list
  const today = new Date();
  const alerts = enabled
    ? upcomingBills
        .map((sub) => ({
          name: sub.name,
          diffDays: Math.ceil(
            (sub.nextChargeDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
          ),
          amount: sub.amountCents / 100,
        }))
        .filter(
          (a) => a.diffDays >= 0 && a.diffDays <= daysBefore && !dismissedAlerts.includes(a.name),
        )
        .slice(0, ALERTS_SLICE_MAX)
    : [];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <RNView style={styles.headerRow}>
        <Text style={styles.header}>💰 Budget</Text>
        <TouchableOpacity onPress={() => setAlertsOpen(true)}>
          <AlertsIcon count={alerts.length} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setSettingsOpen(true)}>
          <BellSettingsIcon size={24} color={colors.text} />
        </TouchableOpacity>
      </RNView>

      {/* budget card */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={styles.cardTitle}>Monthly Budget</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Track your subscription spending
        </Text>

        <TextInput
          style={[styles.input, { borderColor: colors.border, color: colors.text }]}
          keyboardType="numeric"
          placeholder="Enter budget (e.g., 100)"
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

        {percentUsed >= BUDGET_WARNING_THRESHOLD && (
          <Text style={[styles.warning, { color: colors.danger }]}>
            ⚠️ {percentUsed >= 100 ? "Over budget!" : "Approaching budget limit"}
          </Text>
        )}
      </View>

      {/* upcoming bills */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={styles.cardTitle}>📅 Upcoming Bills</Text>
        {upcomingBills.length > 0 ? (
          upcomingBills.map((sub) => (
            <RNView key={sub.id} style={styles.billItem}>
              <View>
                <Text style={[styles.billName, { color: colors.text }]}>{sub.name}</Text>
                <Text style={[styles.billDate, { color: colors.textMuted }]}>
                  {sub.nextChargeDate.toLocaleDateString()}
                </Text>
              </View>
              <Text style={[styles.billAmount, { color: colors.text }]}>
                ${(sub.amountCents / 100).toFixed(2)}
              </Text>
            </RNView>
          ))
        ) : (
          <Text style={{ color: colors.textMuted }}>No upcoming bills</Text>
        )}
      </View>

      {/* notification settings modal */}
      <Modal
        visible={settingsOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setSettingsOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={styles.modalTitle}>Notification Settings</Text>
            <NotificationSettings />
            <TouchableOpacity
              onPress={() => setSettingsOpen(false)}
              style={[styles.modalButton, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* alerts modal */}
      <Modal
        visible={alertsOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setAlertsOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={styles.modalTitle}>Alerts</Text>

            {!enabled && (
              <Text style={{ color: colors.textMuted }}>Notifications are turned off.</Text>
            )}

            {enabled && alerts.length === 0 && (
              <Text style={{ color: colors.textMuted }}>No upcoming alerts.</Text>
            )}

            {enabled &&
              alerts.map((alert) => (
                <View key={alert.name} style={styles.alertItem}>
                  <Text style={[styles.alertName, { color: colors.text }]}>{alert.name}</Text>
                  <Text style={{ color: colors.textMuted }}>
                    Renews in {alert.diffDays} day{alert.diffDays !== 1 ? "s" : ""} · $
                    {alert.amount.toFixed(2)}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setDismissedAlerts((prev) => [...prev, alert.name])}
                    style={[styles.dismissButton, { backgroundColor: colors.border }]}
                  >
                    <Text style={{ color: colors.text }}>Dismiss</Text>
                  </TouchableOpacity>
                </View>
              ))}

            <TouchableOpacity
              onPress={() => setAlertsOpen(false)}
              style={[styles.modalButton, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { fontSize: 24, fontWeight: "700" },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 18, fontWeight: "600", marginBottom: 4 },
  subtitle: { fontSize: 13, marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  progressTrack: {
    height: 12,
    backgroundColor: "#e5e7eb",
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: { height: "100%", borderRadius: 999 },
  valueText: { fontSize: 16, fontWeight: "500" },
  warning: { marginTop: 8, fontWeight: "600" },
  billItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderColor: "#e5e7eb",
  },
  billName: { fontWeight: "600", fontSize: 15 },
  billDate: { fontSize: 13 },
  billAmount: { fontWeight: "600", fontSize: 15 },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    width: "85%",
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  modalButton: {
    marginTop: 16,
    padding: 12,
    borderRadius: 10,
  },
  modalButtonText: { color: "white", textAlign: "center", fontWeight: "600" },
  alertItem: { marginBottom: 16 },
  alertName: { fontWeight: "600", fontSize: 16 },
  dismissButton: {
    marginTop: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
});
