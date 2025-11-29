import { useMerchantLogo } from "@/hooks/useMerchantLogo";
import type { Subscription } from "@/types/subscription";
import type React from "react";
import { Image, Text, View } from "react-native";

interface SubscriptionItemProps {
  subscription: Subscription;
}

export function SubscriptionItem({ subscription }: SubscriptionItemProps): React.ReactElement {
  const { logoBase64 } = useMerchantLogo(subscription.merchantSlug ?? "");
  const initial = (subscription.merchantName ?? subscription.name ?? "S").charAt(0).toUpperCase();

  return (
    <View className="flex-row items-center justify-between bg-white p-4 rounded-2xl shadow-sm">
      <View className="flex-row items-center gap-4">
        <View className="w-12 h-12 rounded-lg bg-neutral-50 items-center justify-center overflow-hidden border border-neutral-100">
          {logoBase64 ? (
            <Image
              source={{ uri: `data:image/png;base64,${logoBase64}` }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <Text className="text-lg font-bold text-primary-600">{initial}</Text>
          )}
        </View>
        <View>
          <Text className="text-base font-bold text-neutral-900">
            {subscription.merchantName ?? subscription.name}
          </Text>
          <Text className="text-neutral-400 text-xs capitalize">{subscription.occurrence}</Text>
        </View>
      </View>
      <View className="items-end">
        <Text className="text-base font-bold text-neutral-900">
          ${(subscription.amountCents / 100).toFixed(2)}
        </Text>
      </View>
    </View>
  );
}
