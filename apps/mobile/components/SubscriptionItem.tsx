import EditSubscriptionDateModal from "@/components/subscriptions/EditSubscriptionDateModal";
import { useMerchantLogo } from "@/hooks/useMerchantLogo";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import { getNextChargeDate } from "@/lib/subscriptions";
import type { Subscription } from "@/types/subscription";
import { Pencil, Trash2 } from "lucide-react-native";
import type React from "react";
import { useState } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface SubscriptionItemProps {
  subscription: Subscription;
  onPress?: () => void;
  isExpanded?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function SubscriptionItem({
  subscription,
  onPress,
  isExpanded = false,
  onEdit,
  onDelete,
}: SubscriptionItemProps): React.ReactElement {
  const { account, isLoaded } = useSubscriptions();
  const { logoBase64 } = useMerchantLogo(subscription.merchantSlug ?? "");
  const initial = (subscription.merchantName ?? subscription.name ?? "S").charAt(0).toUpperCase();

  const nextChargeDate = getNextChargeDate(subscription.firstChargeDate, subscription.occurrence);
  const nextChargeDateFormatted = nextChargeDate.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const subscriptionName = subscription.name.replace(/\(monthly\)|\(yearly\)/g, "");

  const [isDateModalOpen, setIsDateModalOpen] = useState<boolean>(false);

  function handleDeleteInternal(): void {
    if (onDelete) {
      onDelete();
      return;
    }
    if (!isLoaded) return;
    account.root.subscriptions.$jazz.remove((s) => s.id === subscription.id);
  }

  function handleEditInternal(): void {
    if (onEdit) {
      onEdit();
      return;
    }
    setIsDateModalOpen(true);
  }

  function handleConfirmNewDate(newDate: string): void {
    if (!isLoaded) return;
    const index = account.root.subscriptions.findIndex((s) => s.id === subscription.id);
    if (index !== -1) {
      account.root.subscriptions.$jazz.set(index, {
        ...subscription,
        firstChargeDate: newDate,
      });
    }
    setIsDateModalOpen(false);
  }

  return (
    <View className="bg-white rounded-2xl shadow-sm overflow-hidden">
      <TouchableOpacity
        className="flex-row items-center justify-between p-4"
        onPress={onPress}
        activeOpacity={0.7}
        disabled={!onPress}
      >
        <View className="flex-row items-center gap-4 flex-1 overflow-hidden">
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
          <View className="flex-1 overflow-hidden">
            <Text className="text-base font-bold text-neutral-900 pr-2">{subscriptionName}</Text>
            <Text className="text-neutral-400 text-xs capitalize">
              {subscription.merchantName} • {subscription.occurrence}
            </Text>
          </View>
        </View>
        <View className="items-end shrink-0 ml-4">
          <Text className="text-base font-bold text-neutral-900">
            ${(subscription.amountCents / 100).toFixed(2)}
          </Text>
        </View>
      </TouchableOpacity>

      {isExpanded && (
        <View className="px-4 pb-4 pt-0 border-t border-neutral-100">
          <View className="flex-row justify-between items-center mt-3">
            <View>
              <Text className="text-xs text-neutral-500 font-medium">Next Payment</Text>
              <Text className="text-sm text-neutral-900 mt-0.5">{nextChargeDateFormatted}</Text>
            </View>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={handleEditInternal}
                className="w-10 h-10 bg-neutral-100 rounded-full items-center justify-center"
              >
                <Pencil size={18} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDeleteInternal}
                className="w-10 h-10 bg-red-50 rounded-full items-center justify-center"
              >
                <Trash2 size={18} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
      <EditSubscriptionDateModal
        visible={isDateModalOpen}
        onClose={() => setIsDateModalOpen(false)}
        onConfirm={handleConfirmNewDate}
        subscription={subscription}
      />
    </View>
  );
}
