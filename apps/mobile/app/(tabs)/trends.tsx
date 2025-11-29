import { SubscriptionItem } from "@/components/SubscriptionItem";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import type { Subscription } from "@/types/subscription";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useRouter } from "expo-router";
import type React from "react";
import { useMemo, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis } from "recharts";

interface MonthHistoryEntry {
  month: string;
  fullDate: Date;
  total: number;
  isFuture: boolean;
  subscriptions: Subscription[];
  index: number;
}

interface SpendMetrics {
  currentMonthTotal: number;
  nextMonthTotal: number;
}

const BAR_COLOR = "#7dd7bf";
const FUTURE_BAR_COLOR = "#bfeedf";
const SELECTED_BAR_COLOR = "#205545";
const MONTHS_BACK = 5;
const MONTHS_FORWARD = 1;
const MAX_TOP_SUBSCRIPTIONS = 5;

function doesSubscriptionChargeInMonth(
  subscription: Subscription,
  targetMonthIndex: number,
  targetYear: number,
): boolean {
  const startDate = new Date(subscription.firstChargeDate);
  const endOfTargetMonth = new Date(targetYear, targetMonthIndex + 1, 0);

  // subscription must have started before or during the target month
  const hasStartedBeforeOrDuringMonth = startDate <= endOfTargetMonth;

  let chargesInMonth = false;

  if (hasStartedBeforeOrDuringMonth) {
    if (subscription.occurrence === "monthly") {
      chargesInMonth = true;
    } else if (subscription.occurrence === "yearly") {
      // yearly subscriptions charge on the anniversary month, so we check if the start date is in the target month
      const isAnniversaryMonth = startDate.getMonth() === targetMonthIndex;
      chargesInMonth = isAnniversaryMonth;
    }
  }

  return chargesInMonth;
}

function getBarColor(index: number, selectedIndex: number | null, isFuture: boolean): string {
  const isSelected = selectedIndex === index;

  if (isSelected) {
    return SELECTED_BAR_COLOR;
  }

  if (isFuture) {
    return FUTURE_BAR_COLOR;
  }

  return BAR_COLOR;
}

function formatCurrency(amount: number): string {
  return amount.toLocaleString("en-US", { minimumFractionDigits: 2 });
}

export default function TrendsScreen(): React.ReactElement {
  const { subscriptions } = useSubscriptions();
  const router = useRouter();

  // tracks which bar on the chart is currently selected
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number | null>(null);

  // calculates the total spend for the current and next month
  const spendMetrics = useMemo((): SpendMetrics => {
    const today = new Date();
    const currentMonthIndex = today.getMonth();
    const currentYear = today.getFullYear();

    const nextMonthDate = new Date(currentYear, currentMonthIndex + 1, 1);
    const nextMonthIndex = nextMonthDate.getMonth();
    const nextMonthYear = nextMonthDate.getFullYear();

    let currentMonthTotal = 0;
    let nextMonthTotal = 0;

    for (const subscription of subscriptions) {
      const amountDollars = subscription.amountCents / 100;

      const chargesThisMonth = doesSubscriptionChargeInMonth(
        subscription as Subscription,
        currentMonthIndex,
        currentYear,
      );

      const chargesNextMonth = doesSubscriptionChargeInMonth(
        subscription as Subscription,
        nextMonthIndex,
        nextMonthYear,
      );

      if (chargesThisMonth) {
        currentMonthTotal += amountDollars;
      }

      if (chargesNextMonth) {
        nextMonthTotal += amountDollars;
      }
    }

    return { currentMonthTotal, nextMonthTotal };
  }, [subscriptions]);

  const hasSubscriptions = subscriptions.length > 0;
  const averageCost = hasSubscriptions ? spendMetrics.currentMonthTotal / subscriptions.length : 0;

  // calculates a list of monthly history entries, each containing the total spend for the month and the subscriptions that charge in that month
  const monthlyHistory = useMemo((): MonthHistoryEntry[] => {
    const history: MonthHistoryEntry[] = [];
    const today = new Date();

    for (let monthOffset = MONTHS_BACK; monthOffset >= -MONTHS_FORWARD; monthOffset--) {
      // starts at 5 months ago going to this month (0) and then next month (-1)
      const targetMonthDate = new Date(today.getFullYear(), today.getMonth() - monthOffset, 1);
      const monthName = targetMonthDate.toLocaleString("default", { month: "short" });
      const targetYear = targetMonthDate.getFullYear();
      const targetMonthIndex = targetMonthDate.getMonth();
      const isFuture = monthOffset < 0;

      let monthTotal = 0;
      const monthSubscriptions: Subscription[] = [];

      for (const subscription of subscriptions as Subscription[]) {
        if (!subscription.firstChargeDate) {
          continue;
        }

        const chargesThisMonth = doesSubscriptionChargeInMonth(
          subscription,
          targetMonthIndex,
          targetYear,
        );

        if (chargesThisMonth) {
          const amountDollars = subscription.amountCents / 100;
          monthTotal += amountDollars;
          monthSubscriptions.push(subscription);
        }
      }

      history.push({
        month: monthName,
        fullDate: targetMonthDate,
        total: monthTotal,
        isFuture,
        subscriptions: monthSubscriptions,
        index: history.length,
      });
    }

    return history;
  }, [subscriptions]);

  // calculates the top 5 subscriptions by amount
  const topSubscriptions = useMemo((): Subscription[] => {
    const sortedByAmount = [...subscriptions].sort((a, b) => b.amountCents - a.amountCents);
    return sortedByAmount.slice(0, MAX_TOP_SUBSCRIPTIONS);
  }, [subscriptions]);

  // calculates the subscriptions to display in the list, either the top 5 or the subscriptions for the selected month
  const displaySubscriptions = useMemo((): Subscription[] => {
    const isMonthSelected = selectedMonthIndex !== null;
    const selectedMonth = isMonthSelected ? monthlyHistory[selectedMonthIndex] : null;

    if (selectedMonth) {
      const subscriptionsForMonth = selectedMonth.subscriptions ?? [];
      return [...subscriptionsForMonth].sort((a, b) => b.amountCents - a.amountCents);
    }

    return topSubscriptions;
  }, [topSubscriptions, selectedMonthIndex, monthlyHistory]);

  const selectedMonthData = selectedMonthIndex !== null ? monthlyHistory[selectedMonthIndex] : null;

  function handleBarClick(index: number): void {
    const isAlreadySelected = selectedMonthIndex === index;

    if (isAlreadySelected) {
      setSelectedMonthIndex(null);
    } else {
      setSelectedMonthIndex(index);
    }
  }

  function handleClearSelection(): void {
    setSelectedMonthIndex(null);
  }

  function handleSeeAllPress(): void {
    router.push("/(tabs)/subscriptions");
  }

  const currentMonthSpendFormatted = formatCurrency(spendMetrics.currentMonthTotal);
  const nextMonthSpendFormatted = formatCurrency(spendMetrics.nextMonthTotal);

  const highestSubscriptionAmount = topSubscriptions[0]?.amountCents
    ? (topSubscriptions[0].amountCents / 100).toFixed(0)
    : "0";

  const subscriptionListLabel = selectedMonthData ? selectedMonthData.month.toUpperCase() : "TOP";

  const hasMonthlyHistoryData = monthlyHistory.length > 0;
  const hasDisplaySubscriptions = displaySubscriptions.length > 0;
  const isMonthSelected = selectedMonthIndex !== null;

  return (
    <ScrollView className="flex-1 bg-neutral-50 px-6 py-4">
      {/* monthly totals header */}
      <View className="mb-8 mt-2">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-neutral-500 text-sm mb-1 font-medium">This Month</Text>
            <Text className="text-3xl font-bold text-neutral-900">
              ${currentMonthSpendFormatted}
            </Text>
          </View>
          <View className="items-end">
            <Text className="text-neutral-500 text-sm mb-1 font-medium">Next Month</Text>
            <Text className="text-2xl font-bold text-primary-600">${nextMonthSpendFormatted}</Text>
          </View>
        </View>
      </View>

      {/* stats cards */}
      <View className="flex-row justify-between gap-4 mb-8">
        <View className="bg-white rounded-3xl p-5 flex-1 shadow-sm">
          <View className="w-8 h-8 bg-primary-100 rounded-full items-center justify-center mb-3">
            <FontAwesome name="list" size={14} color="#357c68" />
          </View>
          <Text className="text-neutral-500 text-xs mb-1 font-medium">Active Subs</Text>
          <Text className="text-xl font-bold text-neutral-900">{subscriptions.length}</Text>
        </View>

        <View className="bg-white rounded-3xl p-5 flex-1 shadow-sm">
          <View className="w-8 h-8 bg-primary-100 rounded-full items-center justify-center mb-3">
            <FontAwesome name="dollar" size={14} color="#357c68" />
          </View>
          <Text className="text-neutral-500 text-xs mb-1 font-medium">Avg Cost</Text>
          <Text className="text-xl font-bold text-neutral-900">${averageCost.toFixed(0)}</Text>
        </View>

        <View className="bg-white rounded-3xl p-5 flex-1 shadow-sm">
          <View className="w-8 h-8 bg-primary-100 rounded-full items-center justify-center mb-3">
            <FontAwesome name="arrow-up" size={14} color="#357c68" />
          </View>
          <Text className="text-neutral-500 text-xs mb-1 font-medium">Highest</Text>
          <Text className="text-xl font-bold text-neutral-900">${highestSubscriptionAmount}</Text>
        </View>
      </View>

      {/* spend history chart */}
      <View className="mb-8">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-lg font-bold text-neutral-900">Spend History</Text>
          {selectedMonthData && (
            <View className="bg-primary-100 px-3 py-1 rounded-full">
              <Text className="text-primary-700 font-bold text-xs">
                {selectedMonthData.month}: ${formatCurrency(selectedMonthData.total)}
              </Text>
            </View>
          )}
        </View>

        <View className="bg-white rounded-3xl p-6 shadow-sm h-64">
          {hasMonthlyHistoryData ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyHistory} barSize={24}>
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  dy={10}
                />
                <Bar dataKey="total" radius={[6, 6, 6, 6]}>
                  {monthlyHistory.map((entry, index) => (
                    <Cell
                      key={`bar-${entry.fullDate.getTime()}`}
                      fill={getBarColor(index, selectedMonthIndex, entry.isFuture)}
                      onClick={() => handleBarClick(index)}
                      cursor="pointer"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-neutral-400">No data available</Text>
            </View>
          )}
        </View>
      </View>

      {/* subscriptions list */}
      <View className="gap-4 pb-10">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Text className="text-lg font-bold text-neutral-900">Subscriptions</Text>
            <View className="border border-neutral-200 px-2 py-0.5 rounded-md">
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                {subscriptionListLabel}
              </Text>
            </View>
          </View>

          {isMonthSelected ? (
            <TouchableOpacity onPress={handleClearSelection}>
              <FontAwesome name="times-circle" size={20} color="#9ca3af" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={handleSeeAllPress}>
              <Text className="text-primary-600 font-medium text-sm">See All</Text>
            </TouchableOpacity>
          )}
        </View>

        {displaySubscriptions.map((subscription) => (
          <SubscriptionItem key={subscription.id} subscription={subscription} />
        ))}

        {!hasDisplaySubscriptions && (
          <Text className="text-neutral-400 text-center py-8">No subscriptions found.</Text>
        )}
      </View>
    </ScrollView>
  );
}
