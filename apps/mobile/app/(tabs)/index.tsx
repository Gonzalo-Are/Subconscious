import { useSubscriptions } from "@/hooks/useSubscriptions";
import { formatAmountCents } from "@/lib/money";
import { getUpcomingBills } from "@/lib/subscriptions";
import { calculateMonthlySpend } from "@/lib/subscriptions/charges";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useRouter } from "expo-router";
import type React from "react";
import { useMemo } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

export default function HomeScreen(): React.ReactElement {
  const router = useRouter();
  const { subscriptions } = useSubscriptions();

  const currentMonthSpend = useMemo(() => {
    const today = new Date();
    return calculateMonthlySpend(subscriptions, today.getMonth(), today.getFullYear());
  }, [subscriptions]);

  const upcomingBills = useMemo(() => {
    return getUpcomingBills(subscriptions);
  }, [subscriptions]);

  function handleAddPress(): void {
    router.push("/(tabs)/search");
  }

  function handleSubscriptionsPress(): void {
    router.push("/(tabs)/subscriptions");
  }

  function handleTrendsPress(): void {
    router.push("/(tabs)/trends");
  }

  return (
    <ScrollView className="flex-1 bg-neutral-50 px-6 py-6">
      {/* Header Section */}
      <View className="mb-8">
        <Text className="text-neutral-500 font-medium text-sm mb-1">Total Spend (This Month)</Text>
        <Text className="text-4xl font-bold text-neutral-900">
          {formatAmountCents(currentMonthSpend)}
        </Text>
      </View>

      {/* Quick Actions */}
      <View className="flex-row justify-between gap-4 mb-8">
        <TouchableOpacity
          onPress={handleAddPress}
          className="flex-1 bg-white p-4 rounded-2xl shadow-sm items-center gap-2 active:opacity-80"
        >
          <View className="w-10 h-10 bg-primary-100 rounded-full items-center justify-center">
            <FontAwesome name="search" size={18} color="#357c68" />
          </View>
          <Text className="text-neutral-700 font-semibold text-sm">Add New</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSubscriptionsPress}
          className="flex-1 bg-white p-4 rounded-2xl shadow-sm items-center gap-2 active:opacity-80"
        >
          <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
            <FontAwesome name="list" size={18} color="#3b82f6" />
          </View>
          <Text className="text-neutral-700 font-semibold text-sm">My Subs</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleTrendsPress}
          className="flex-1 bg-white p-4 rounded-2xl shadow-sm items-center gap-2 active:opacity-80"
        >
          <View className="w-10 h-10 bg-purple-100 rounded-full items-center justify-center">
            <FontAwesome name="line-chart" size={18} color="#a855f7" />
          </View>
          <Text className="text-neutral-700 font-semibold text-sm">Trends</Text>
        </TouchableOpacity>
      </View>

      {/* Upcoming Payments */}
      <View className="mb-8">
        <Text className="text-lg font-bold text-neutral-900 mb-4">Upcoming Payments</Text>
        <View className="bg-white rounded-3xl p-5 shadow-sm">
          {upcomingBills.length > 0 ? (
            <View className="gap-4">
              {upcomingBills.map((bill, index) => (
                <View
                  key={bill.id}
                  className={`flex-row justify-between items-center ${
                    index !== upcomingBills.length - 1 ? "border-b border-neutral-100 pb-4" : ""
                  }`}
                >
                  <View className="flex-1 mr-4">
                    <Text
                      className="text-neutral-900 font-semibold text-base mb-0.5"
                      numberOfLines={1}
                    >
                      {bill.name}
                    </Text>
                    <Text className="text-neutral-500 text-xs">
                      Due {bill.nextChargeDate.toLocaleDateString()}
                    </Text>
                  </View>
                  <Text className="text-neutral-900 font-bold text-base">
                    {formatAmountCents(bill.amountCents)}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View className="py-4 items-center">
              <Text className="text-neutral-400">No upcoming payments</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
