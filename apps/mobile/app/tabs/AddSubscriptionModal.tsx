// apps/mobile/app/tabs/AddSubscriptionModal.tsx
import React, { useState } from "react";
import { Modal, View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from "react-native";
import { useThemeColor } from "@/components/Themed";
import { useSubscriptionsStore } from "@/store/subscriptions";
import type { NewSubscriptionInput } from "@/types/subscription";

type Props = {
  visible: boolean;
  onClose: () => void;
  initialName?: string;
  initialPrice?: number | null;
};

export default function AddSubscriptionModal({ visible, onClose, initialName = "", initialPrice = null }: Props) {
  const bg = useThemeColor({}, "background");
  const border = useThemeColor({}, "border");
  const text = useThemeColor({}, "text");

  const add = useSubscriptionsStore((s) => s.add);
  const [name, setName] = useState(initialName);
  const [price, setPrice] = useState(initialPrice != null ? String(initialPrice) : "");
  const [occurrence, setOccurrence] = useState("monthly");
  const [lastChargeDate, setLastChargeDate] = useState(""); // YYYY-MM-DD

  // reset when opened/closed
  React.useEffect(() => {
    if (visible) {
      setName(initialName);
      setPrice(initialPrice != null ? String(initialPrice) : "");
      setOccurrence("monthly");
      setLastChargeDate("");
    }
  }, [visible, initialName, initialPrice]);

  function parseAmountToCents(value: string): number | undefined {
    const normalized = value.replace(/[^0-9.]/gu, "");
    const num = Number.parseFloat(normalized);
    if (Number.isNaN(num)) return undefined;
    return Math.round(num * 100);
  }

  function onAdd() {
    if (name.trim().length === 0) {
      Alert.alert("Validation", "Name is required");
      return;
    }
    const amtCents = parseAmountToCents(price);
    if (!amtCents) {
      Alert.alert("Validation", "Enter a valid amount like 9.99");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lastChargeDate) || Number.isNaN(new Date(lastChargeDate).getTime())) {
      Alert.alert("Validation", "Enter last charge date in YYYY-MM-DD");
      return;
    }

    const input: NewSubscriptionInput = {
      name: name.trim(),
      amountCents: amtCents,
      occurrence: occurrence as "weekly" | "monthly" | "yearly",
      lastChargeDate: lastChargeDate.trim(),
    };

    add(input);
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: bg, borderColor: border }]}>
          <Text style={[styles.title, { color: text }]}>Add Subscription</Text>

          <TextInput placeholder="Name" value={name} onChangeText={setName} style={[styles.field, { borderColor: border, color: text }]} placeholderTextColor="#888" />
          <TextInput placeholder="Price (e.g., 9.99)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" style={[styles.field, { borderColor: border, color: text }]} placeholderTextColor="#888" />
          <TextInput placeholder="Occurrence (monthly/weekly/yearly)" value={occurrence} onChangeText={setOccurrence} style={[styles.field, { borderColor: border, color: text }]} placeholderTextColor="#888" />
          <TextInput placeholder="Last charge date (YYYY-MM-DD)" value={lastChargeDate} onChangeText={setLastChargeDate} style={[styles.field, { borderColor: border, color: text }]} placeholderTextColor="#888" />

          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <TouchableOpacity onPress={onClose} style={[styles.btn, { backgroundColor: "#e5e7eb" }]}>
              <Text>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onAdd} style={[styles.btn, { backgroundColor: "#064e3b" }]}>
              <Text style={{ color: "#fff" }}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.35)" },
  sheet: { padding: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16, borderWidth: 1 },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 8 },
  field: { borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 8 },
  btn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, alignItems: "center", flex: 1 },
});
