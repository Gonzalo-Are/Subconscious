import { AppAccountSchema } from "@/components/jazz/schema";
import { useAccount } from "@/components/jazz/useAccount";
import AddSubscriptionModal from "@/components/search/AddSubscriptionModal";
import { useMerchantLogo } from "@/hooks/useMerchantLogo";
import type { SubscriptionHit } from "@/types/search";
import { generateId, nowIso, subscriptionSchema } from "@/types/subscription";
import { useState } from "react";
import type React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface HitItemProps {
  hit: SubscriptionHit;
}

export function HitItem({ hit }: HitItemProps): React.ReactElement {
  const { merchantName, logoBase64 } = useMerchantLogo(hit.merchant_slug);
  const [open, setOpen] = useState<boolean>(false);
  const me = useAccount(AppAccountSchema, { resolve: { root: { subscriptions: true } } });

  const price = hit.billing.price;
  const interval = hit.billing.interval;

  function handleSelect(): void {
    setOpen(true);
  }

  function handleConfirm(lastChargeDate: string): void {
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
  }

  const intervalText = interval ?? "monthly";
  const detailText = `${merchantName ?? "————"} • $${price.toFixed(2)} / ${intervalText}`;

  const source = logoBase64
    ? ({ uri: `data:image/webp;base64,${logoBase64}` } as const)
    : undefined;

  return (
    <>
      <TouchableOpacity
        onPress={handleSelect}
        className="flex-row items-center gap-3 py-4 border-b border-neutral-100"
      >
        {source ? (
          <Image source={source} className="w-10 h-10 rounded-xl" />
        ) : (
          <View className="w-10 h-10 rounded-xl bg-neutral-100 items-center justify-center" />
        )}
        <View className="flex-1">
          <Text className="text-base font-medium text-neutral-900">{hit.name}</Text>
          <Text className="text-xs text-neutral-500 mt-0.5">{detailText}</Text>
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
