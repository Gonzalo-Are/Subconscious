import { SubscriptionItem } from "@/components/SubscriptionItem";
import { Text, View } from "@/components/Themed";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import { formatAmountCents } from "@/lib/money";
import { calculateYearlySpend } from "@/lib/subscriptions/charges";
import type React from "react";
import { useMemo, useState } from "react";
import { ScrollView } from "react-native";

export default function SubscriptionsScreen(): React.ReactElement {
  const { subscriptions } = useSubscriptions();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const currentYearTotal = useMemo(() => {
    const now = new Date();
    return calculateYearlySpend(subscriptions);
  }, [subscriptions]);

  const sortedSubscriptions = useMemo(() => {
    return [...subscriptions].sort((a, b) => b.amountCents - a.amountCents);
  }, [subscriptions]);

  return (
    <View className="flex-1 bg-neutral-50">
      <ScrollView className="flex-1 px-4 pt-2">
        {/* header Summary */}
        <View className="mb-6">
          <View className="bg-white rounded-3xl p-6 mt-2 shadow-sm">
            <View className="flex-row justify-between items-start">
              <View>
                <Text className="text-neutral-500 text-sm font-medium mb-1">Average Monthly</Text>
                <Text className="text-3xl font-bold text-neutral-900">
                  {formatAmountCents(currentYearTotal / 12)}
                </Text>
                <Text className="text-neutral-400 text-xs mt-2">Based on yearly spend</Text>
              </View>
              <View className="items-end">
                <Text className="text-neutral-500 text-sm mb-1 font-medium">Yearly Total</Text>
                <Text className="text-xl font-bold text-primary-600">
                  {formatAmountCents(currentYearTotal)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* list of subscriptions */}
        <View className="gap-4 pb-10">
          {sortedSubscriptions.map((item) => (
            <SubscriptionItem
              key={item.id}
              subscription={item}
              isExpanded={expandedId === item.id}
              onPress={() => setExpandedId(expandedId === item.id ? null : item.id)}
            />
          ))}

          {sortedSubscriptions.length === 0 && (
            <Text className="text-neutral-400 text-center py-8">No subscriptions found.</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
