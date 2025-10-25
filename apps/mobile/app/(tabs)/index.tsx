import { StyleSheet, TextInput, TouchableOpacity } from "react-native";

import { Text, View, useTheme } from "@/components/Themed";
import { useSubscriptionsStore } from "@/store/subscriptions";
import type { NewSubscriptionInput } from "@/types/subscription";
import { useMemo, useState } from "react";

import { Ionicons } from "@expo/vector-icons";

export default function HomeScreen() {
  const { colors, tokens } = useTheme();
  const add = useSubscriptionsStore((s) => s.add);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [occurrence, setOccurrence] = useState("");
  const [lastDate, setLastDate] = useState("");

  const canSubmit = useMemo(() => {
    return (
      name.trim().length > 0 &&
      amount.trim().length > 0 &&
      occurrence.trim().length > 0 &&
      lastDate.trim().length > 0
    );
  }, [name, amount, occurrence, lastDate]);

  function parseAmountToCents(value: string): number | undefined {
    const normalized = value.replace(/[^0-9.]/gu, "");
    const num = Number.parseFloat(normalized);
    if (Number.isNaN(num)) return undefined;
    return Math.round(num * 100);
  }

  // VALIDATION RULES
  function validate(): string | null {
    if (name.trim().length === 0) return "Name is required";

    const amountCents = parseAmountToCents(amount);
    if (!amountCents || amountCents <= 0) return "Amount must be a positive number";

    const occ = occurrence.trim().toLowerCase();
    if (occ !== "weekly" && occ !== "monthly" && occ !== "yearly") {
      return "Occurrence must be Weekly, Monthly, or Yearly";
    }

    // Checks date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lastDate.trim())) {
      return "Date must be in YYYY-MM-DD format";
    }

    // Parse date
    const date = new Date(lastDate.trim());
    if (Number.isNaN(date.getTime())) {
      return "Invalid date";
    }

    // Check real date
    const [year, month, day] = lastDate.trim().split("-").map(Number);
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() + 1 !== month ||
      date.getUTCDate() !== day
    ) {
      return "Invalid date";
    }

    // Prevent Future dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date > today) {
      return "Date cannot be in the future";
    }

    return null; // valid
  }

  function onAdd() {
    //CHECK VALIDATION RULES
    const error = validate();
    if (error) {
      alert(error);
      return;
    }

    const amountCents = parseAmountToCents(amount);
    if (!amountCents) return;
    const occ = occurrence.trim().toLowerCase() as "weekly" | "monthly" | "yearly";
    const input: NewSubscriptionInput = {
      name: name.trim(),
      amountCents,
      occurrence: occ,
      lastChargeDate: lastDate.trim(),
    };
    add(input);
    setName("");
    setAmount("");
    setOccurrence("");
    setLastDate("");
  }
  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Home</Text>
        <Ionicons
          name="notifications-outline"
          size={24}
          color={colors.text}
          style={styles.notificationIcon}
          onPress={() => console.log("Notifications pressed")}
        />
      </View>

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
          placeholder="Last charge date (YYYY-MM-DD)"
          placeholderTextColor={colors.textMuted}
          value={lastDate}
          onChangeText={setLastDate}
        />
      </View>

      <TouchableOpacity
        disabled={!canSubmit}
        onPress={onAdd}
        style={[styles.button, { backgroundColor: colors.primary, opacity: canSubmit ? 1 : 0.5 }]}
      >
        <Text style={[styles.buttonText, { color: colors.primaryOn }]}>Add Subscription</Text>
      </TouchableOpacity>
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
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  notificationIcon: {
    padding: 4,
  },
});
