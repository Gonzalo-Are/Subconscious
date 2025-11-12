import { StyleSheet, TextInput, TouchableOpacity } from "react-native";
import { Text, View, useTheme } from "@/components/Themed";
import { useSubscriptionsStore } from "@/store/subscriptions";
import type { NewSubscriptionInput } from "@/types/subscription";
import { useMemo, useState } from "react";
import SubscriptionList from "../components/SubscriptionList";



export default function HomeScreen() {
  const { colors, tokens } = useTheme();
  const add = useSubscriptionsStore((s) => s.add);
  const subscriptions = useSubscriptionsStore((s) => s.subscriptions);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [occurrence, setOccurrence] = useState("");
  const [firstDate, setFirstDate] = useState(""); // ✅ renamed for consistency

  const canSubmit = useMemo(() => {
    return (
      name.trim().length > 0 &&
      amount.trim().length > 0 &&
      occurrence.trim().length > 0 &&
      firstDate.trim().length > 0
    );
  }, [name, amount, occurrence, firstDate]);

  // ---------------- HELPER FUNCTIONS ----------------

  function parseAmountToCents(value: string): number | undefined {
    const normalized = value.replace(/[^0-9.]/gu, "");
    const num = Number.parseFloat(normalized);
    if (Number.isNaN(num)) return undefined;
    return Math.round(num * 100);
  }

  // ✅ Helper: calculate next billing date based on occurrence
  function getNextBillingDate(firstDate: string, occurrence: string): Date | null {
    const date = new Date(firstDate);
    if (Number.isNaN(date.getTime())) return null;
    const next = new Date(date);
    switch (occurrence.toLowerCase()) {
      case "weekly":
        next.setDate(date.getDate() + 7);
        break;
      case "monthly":
        next.setMonth(date.getMonth() + 1);
        break;
      case "yearly":
        next.setFullYear(date.getFullYear() + 1);
        break;
      default:
        return null;
    }
    return next;
  }

  // ✅ Filter upcoming subscriptions (within next 30 days)
  const upcomingSubscriptions = useMemo(() => {
    const now = new Date();
    const future = new Date();
    future.setDate(future.getDate() + 30);

    return subscriptions.filter((s) => {
      const nextDate = getNextBillingDate(s.firstChargeDate, s.occurrence);
      return nextDate && nextDate > now && nextDate <= future;
    });
  }, [subscriptions]);

  // ---------------- VALIDATION ----------------
  function validate(): string | null {
    if (name.trim().length === 0) return "Name is required";

    const amountCents = parseAmountToCents(amount);
    if (!amountCents || amountCents <= 0) return "Amount must be a positive number";

    const occ = occurrence.trim().toLowerCase();
    if (occ !== "weekly" && occ !== "monthly" && occ !== "yearly") {
      return "Occurrence must be Weekly, Monthly, or Yearly";
    }

    // Check date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(firstDate.trim())) {
      return "Date must be in YYYY-MM-DD format";
    }

    const date = new Date(firstDate.trim());
    if (Number.isNaN(date.getTime())) return "Invalid date";

    const [year, month, day] = firstDate.trim().split("-").map(Number);
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() + 1 !== month ||
      date.getUTCDate() !== day
    ) {
      return "Invalid date";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date > today) return "Date cannot be in the future";

    return null;
  }

  // ---------------- ADD SUBSCRIPTION ----------------
  function onAdd() {
    const error = validate();
    if (error) {
      alert(error);
      return;
    }

    const amountCents = parseAmountToCents(amount);
    if (!amountCents) return;
    const occ = occurrence.trim().toLowerCase() as "weekly" | "monthly" | "yearly";

    // ✅ Use firstChargeDate instead of lastChargeDate
    const input: NewSubscriptionInput = {
      name: name.trim(),
      amountCents,
      occurrence: occ,
      firstChargeDate: firstDate.trim(),
    };

    add(input);
    setName("");
    setAmount("");
    setOccurrence("");
    setFirstDate("");
  }

  // ---------------- RENDER ----------------
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Home</Text>

      {/* Existing "New Subscription" section */}
      <TextInput
        style={[
          styles.input,
          {
            borderColor: colors.border,
            color: colors.text,
          },
        ]}
        placeholder="Search or type subscription name"
        placeholderTextColor={colors.textMuted}
        value={name}
        onChangeText={setName}
      />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>New Subscription</Text>
        <TextInput
          style={[styles.field, { borderColor: colors.border, color: colors.text }]}
          placeholder="Name (e.g., Spotify)"
          placeholderTextColor={colors.textMuted}
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={[styles.field, { borderColor: colors.border, color: colors.text }]}
          placeholder="Amount (e.g., 9.99)"
          keyboardType="decimal-pad"
          placeholderTextColor={colors.textMuted}
          value={amount}
          onChangeText={setAmount}
        />
        <TextInput
          style={[styles.field, { borderColor: colors.border, color: colors.text }]}
          placeholder="Occurrence (e.g., Monthly)"
          placeholderTextColor={colors.textMuted}
          value={occurrence}
          onChangeText={setOccurrence}
        />
        <TextInput
          style={[styles.field, { borderColor: colors.border, color: colors.text }]}
          placeholder="First charge date (YYYY-MM-DD)"
          placeholderTextColor={colors.textMuted}
          value={firstDate}
          onChangeText={setFirstDate}
        />
      </View>

      <TouchableOpacity
        disabled={!canSubmit}
        onPress={onAdd}
        style={[styles.button, { backgroundColor: colors.primary, opacity: canSubmit ? 1 : 0.5 }]}
      >
        <Text style={[styles.buttonText, { color: colors.primaryOn }]}>Add Subscription</Text>
      </TouchableOpacity>

      {/* ✅ NEW SECTION: Upcoming Subscriptions */}
      {upcomingSubscriptions.length > 0 && (
        <View style={{ marginTop: 24 }}>
          <Text style={{ fontSize: 18, fontWeight: "600", marginBottom: 8 }}>
            Upcoming Subscriptions (Next 30 Days)
          </Text>

          <SubscriptionList
            subscriptions={upcomingSubscriptions}
            onEdit={() => {}}
            onDelete={() => {}}
            bulkMode={false}
            toggleBulkMode={() => {}}
            selectedIds={[]}
            onSelect={() => {}}
            onBulkDelete={() => {}}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { fontSize: 22, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: "500", marginBottom: 4 },
  field: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  button: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: { fontWeight: "600" },
});
