import { Text, View, useTheme } from "@/components/Themed";
import { AppAccountSchema } from "@/components/jazz/schema";
import { useAccount } from "@/components/jazz/useAccount";
import AddSubscriptionModal from "@/components/search/AddSubscriptionModal";
import { useMerchantLogo } from "@/hooks/useMerchantLogo";
import type { SubscriptionHit } from "@/types/search";
import { generateId, nowIso, subscriptionSchema } from "@/types/subscription";
import { useState } from "react";
import type React from "react";
import { Image, StyleSheet, TouchableOpacity } from "react-native";

export function HitItem({ hit }: { hit: SubscriptionHit }): React.ReactElement {
  const { colors } = useTheme();
  const { merchantName, logoBase64 } = useMerchantLogo(hit.merchant_slug);
  const [open, setOpen] = useState<boolean>(false);
  const me = useAccount(AppAccountSchema, { resolve: { root: { subscriptions: true } } });

  const price = hit.billing.price;
  const interval = hit.billing.interval;

  const onSelect = (): void => setOpen(true);

  const handleConfirm = (lastChargeDate: string): void => {
    const amountCents = Math.round(price * 100);
    const occ = interval ?? "monthly";

    const newItem = {
      id: generateId(),
      name: hit.name,
      merchantSlug: hit.merchant_slug,
      merchantName: merchantName,
      amountCents,
      occurrence: occ,
      firstChargeDate: lastChargeDate,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    subscriptionSchema.parse(newItem);

    if (me.$isLoaded) {
      me.root.subscriptions.$jazz.push(newItem);
    }

    setOpen(false);
  };

  const intervalText = interval ?? "monthly";
  const detailText = `${merchantName ?? "————"} • $${price.toFixed(2)} / ${intervalText}`;

  const source = logoBase64
    ? ({ uri: `data:image/webp;base64,${logoBase64}` } as const)
    : undefined;

  return (
    <>
      <TouchableOpacity onPress={onSelect} style={[styles.hitRow, { borderColor: colors.border }]}>
        {source ? (
          <Image source={source} style={styles.logo} />
        ) : (
          <View style={[styles.logo, { backgroundColor: colors.surface }]} />
        )}
        <View style={styles.hitTextWrap}>
          <Text style={styles.hitTitle}>{hit.name}</Text>
          <Text style={[styles.hitSubtitle, { color: colors.textMuted }]}>{detailText}</Text>
        </View>
      </TouchableOpacity>

      <AddSubscriptionModal
        visible={open}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirm}
        hit={hit}
        merchantName={merchantName}
        logoBase64={logoBase64}
      />
    </>
  );
}

const styles = StyleSheet.create({
  hitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  logo: { width: 32, height: 32, borderRadius: 6 },
  hitTextWrap: { flex: 1 },
  hitTitle: { fontSize: 16, fontWeight: "500" },
  hitSubtitle: { fontSize: 12 },
});
