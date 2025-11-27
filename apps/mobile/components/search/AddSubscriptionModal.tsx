import React, { useMemo, useState } from "react";
import { Image, Modal, StyleSheet, TouchableOpacity, View } from "react-native";
import { Calendar, type DateData } from "react-native-calendars";

import { Text, useTheme } from "@/components/Themed";

// Inline type to avoid runtime cycles; mirrors SubscriptionHit
type SubscriptionHitShape = {
  name: string;
  merchant_slug: string;
  billing: { price: number; interval: "monthly" | "yearly" };
  [key: string]: unknown;
};

type AddSubscriptionModalProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm: (lastChargeDate: string) => void;
  hit: SubscriptionHitShape;
  merchantName?: string;
  logoBase64?: string;
};

export default function AddSubscriptionModal({
  visible,
  onClose,
  onConfirm,
  hit,
  merchantName,
  logoBase64,
}: AddSubscriptionModalProps) {
  const { colors } = useTheme();
  const [selectedDateStr, setSelectedDateStr] = useState<string>(
    new Date().toISOString().split("T")[0],
  );

  const details = useMemo(() => {
    const price = hit.billing.price ?? 0;
    const interval = hit.billing.interval ?? "monthly";
    const merchant = merchantName ?? hit.merchant_slug;
    return `${merchant} • $${price.toFixed(2)} / ${interval}`;
  }, [hit, merchantName]);

  const logoSource = useMemo(() => {
    if (!logoBase64) return undefined;
    return { uri: `data:image/webp;base64,${logoBase64}` } as const;
  }, [logoBase64]);

  const handleConfirm = () => {
    onConfirm(selectedDateStr);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View
          style={[styles.card, { backgroundColor: colors.background, borderColor: colors.border }]}
        >
          <View style={styles.headerRow}>
            {logoSource ? (
              <Image source={logoSource} style={styles.logo} testID="subscription-logo" />
            ) : (
              <View style={[styles.logo, { backgroundColor: colors.surface }]} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{hit.name}</Text>
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>{details}</Text>
            </View>
          </View>

          <View style={{ height: 12 }} />

          <Text style={styles.sectionLabel}>Start date</Text>

          <View style={styles.pickerWrap}>
            <Calendar
              onDayPress={(day: DateData) => setSelectedDateStr(day.dateString)}
              initialDate={selectedDateStr}
              markedDates={{ [selectedDateStr]: { selected: true } }}
              theme={{
                selectedDayBackgroundColor: colors.primary,
                todayTextColor: colors.primary,
                monthTextColor: colors.text,
                dayTextColor: colors.text,
                textDisabledColor: colors.textMuted,
                arrowColor: colors.text,
              }}
            />
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.btn, { backgroundColor: colors.surface }]}
            >
              <Text style={[styles.btnText, { color: colors.text }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleConfirm}
              style={[styles.btn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.btnText, { color: "#fff" }]}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#00000066",
    paddingHorizontal: 12,
  },
  card: {
    width: "100%",
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logo: { width: 40, height: 40, borderRadius: 8 },
  title: { fontSize: 18, fontWeight: "600" },
  subtitle: { fontSize: 12 },
  sectionLabel: { fontSize: 14, fontWeight: "500" },
  pickerWrap: { marginTop: 8, marginBottom: 16 },
  actionsRow: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
  btn: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8 },
  btnText: { fontWeight: "600" },
});
