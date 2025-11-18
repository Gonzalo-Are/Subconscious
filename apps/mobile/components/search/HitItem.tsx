import { Text, View, useTheme } from "@/components/Themed";
import { AppAccountSchema } from "@/components/jazz/schema";
import AddSubscriptionModal from "@/components/search/AddSubscriptionModal";
import { useMerchantLogo } from "@/hooks/useMerchantLogo";
import { useSubscriptionsStore } from "@/store/subscriptions";
import { useAccount } from "jazz-tools/expo";
import { useState } from "react";
import { Image, StyleSheet, TouchableOpacity } from "react-native";

export type SubscriptionHit = {
  name: string;
  merchant_slug: string;
  billing: { price: number; interval: "monthly" | "yearly" };
  [key: string]: unknown;
};

export function HitItem({ hit }: { hit: SubscriptionHit }) {
  const { colors } = useTheme();
  const add = useSubscriptionsStore((s) => s.add);
  const { merchantName, logoBase64 } = useMerchantLogo(hit.merchant_slug);
  const [open, setOpen] = useState(false);
  const me = useAccount(AppAccountSchema, { resolve: { root: { subscriptions: true } } });

  const price = hit.billing.price;
  const interval = hit.billing.interval;

  const onSelect = () => setOpen(true);

  const handleConfirm = (lastChargeDate: string) => {
    const amountCents = Math.round(price * 100);
    const occ = interval ?? "monthly";
    const newItem = add({
      name: hit.name,
      merchantSlug: hit.merchant_slug,
      merchantName: merchantName,
      amountCents,
      occurrence: occ,
      firstChargeDate: lastChargeDate,
    });

    try {
      if (me.$isLoaded) {
        const list = me.root.subscriptions;
        const exists = list.findIndex((s) => s.id === newItem.id) !== -1;
        if (!exists) {
          console.log("[Jazz] Pushing subscription to Jazz:", {
            id: newItem.id,
            name: newItem.name,
            amountCents: newItem.amountCents,
            occurrence: newItem.occurrence,
            firstChargeDate: newItem.firstChargeDate,
          });
          list.$jazz.push(newItem);
          console.log("[Jazz] Push complete");
        } else {
          console.log("[Jazz] Subscription already present in Jazz, skipping push:", newItem.id);
        }
        console.log(
          "[Jazz] Current subscriptions in Jazz:",
          list.map((s) => ({ id: s.id, name: s.name })),
        );
      } else {
        console.log("[Jazz] Account not loaded yet, skipping push for now");
      }
    } catch (e) {
      console.error("[Jazz] Error pushing subscription to Jazz", e);
    }

    setOpen(false);
  };

  const detailText = `${merchantName ?? "————"} • $${price.toFixed(2)} / ${interval}`;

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
