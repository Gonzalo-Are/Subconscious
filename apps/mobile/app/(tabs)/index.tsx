import { AlertsIcon } from "@/components/ui/NotificationIcons";
import { useNotificationSettings } from "@/hooks/useNotificationSettings";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import { formatAmountCents } from "@/lib/money";
import { getUpcomingBills } from "@/lib/subscriptions";
import type { UpcomingBill } from "@/lib/subscriptions";
import { calculateMonthlySpend } from "@/lib/subscriptions/charges";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useRouter } from "expo-router";
import { useNavigation } from "expo-router";
import type React from "react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";

const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24;

function calculateDaysUntilCharge(nextChargeDate: Date): number {
  const today = new Date();
  const differenceMs = nextChargeDate.getTime() - today.getTime();
  return Math.ceil(differenceMs / MILLISECONDS_PER_DAY);
}

interface AlertItem {
  name: string;
  diffDays: number;
  amount: number;
}

function buildAlertItem(subscription: UpcomingBill): AlertItem {
  const diffDays = calculateDaysUntilCharge(subscription.nextChargeDate);
  const amountDollars = subscription.amountCents / 100;

  return {
    name: subscription.name,
    diffDays,
    amount: amountDollars,
  };
}

export default function HomeScreen(): React.ReactElement {
  const router = useRouter();
  const { subscriptions, budgetCents } = useSubscriptions();
  const { isEnabled: isNotificationsEnabled, daysBefore } = useNotificationSettings();
  const navigation = useNavigation();

  const currentMonthSpend = useMemo(() => {
    const today = new Date();
    return calculateMonthlySpend(subscriptions, today.getMonth(), today.getFullYear());
  }, [subscriptions]);

  const budgetProgress = useMemo(() => {
    if (budgetCents <= 0) return null;
    const percentage = Math.min((currentMonthSpend / budgetCents) * 100, 100);
    const isOverBudget = currentMonthSpend > budgetCents;
    const isNearLimit = percentage >= 80;

    return {
      percentage,
      isOverBudget,
      isNearLimit,
      limitFormatted: formatAmountCents(budgetCents),
    };
  }, [budgetCents, currentMonthSpend]);

  const momComparison = useMemo(() => {
    const today = new Date();
    const lastMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastMonthSpend = calculateMonthlySpend(
      subscriptions,
      lastMonthDate.getMonth(),
      lastMonthDate.getFullYear(),
    );

    if (lastMonthSpend === 0) return null;

    const diff = currentMonthSpend - lastMonthSpend;
    const isUp = diff > 0;
    const monthName = lastMonthDate.toLocaleString("default", { month: "short" });

    return {
      isUp,
      monthName,
      diffFormatted: formatAmountCents(Math.abs(diff)),
    };
  }, [currentMonthSpend, subscriptions]);

  const upcomingBills = useMemo(() => {
    return getUpcomingBills(subscriptions, daysBefore);
  }, [subscriptions, daysBefore]);

  const [isAlertsModalOpen, setIsAlertsModalOpen] = useState<boolean>(false);
  const [dismissedAlertNames, setDismissedAlertNames] = useState<string[]>([]);

  const alerts = useMemo((): AlertItem[] => {
    if (!isNotificationsEnabled) {
      return [];
    }

    const alertItems: AlertItem[] = [];

    for (const subscription of upcomingBills) {
      console.log(subscription.name, subscription.nextChargeDate);
      const alertItem = buildAlertItem(subscription);
      const isWithinAlertWindow = alertItem.diffDays >= 0 && alertItem.diffDays <= daysBefore;
      const isNotDismissed = !dismissedAlertNames.includes(alertItem.name);

      if (isWithinAlertWindow && isNotDismissed) {
        alertItems.push(alertItem);
      }
    }

    return alertItems;
  }, [isNotificationsEnabled, upcomingBills, daysBefore, dismissedAlertNames]);

  const handleOpenAlertsModal = useCallback(() => {
    setIsAlertsModalOpen(true);
  }, []);

  function handleCloseAlertsModal(): void {
    setIsAlertsModalOpen(false);
  }

  function handleDismissAlert(alertName: string): void {
    setDismissedAlertNames((previousNames) => [...previousNames, alertName]);
  }

  function handleAddPress(): void {
    router.push("/(tabs)/search");
  }

  function handleSubscriptionsPress(): void {
    router.push("/(tabs)/subscriptions");
  }

  function handleTrendsPress(): void {
    router.push("/(tabs)/trends");
  }

  function handleBudgetPress(): void {
    router.push("/(tabs)/budget");
  }

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleOpenAlertsModal} style={{ marginRight: 16 }}>
          <AlertsIcon count={alerts.length} color="#171717" />
        </TouchableOpacity>
      ),
    });
  }, [navigation, handleOpenAlertsModal, alerts]);

  const hasAlerts = alerts.length > 0;
  return (
    <ScrollView className="flex-1 bg-neutral-50 px-6 py-6">
      {/* header section */}
      <View className="mb-8">
        <Text className="text-neutral-500 font-medium text-sm mb-1">Total Spend (This Month)</Text>
        <View className="flex-row items-end gap-2">
          <Text className="text-4xl font-bold text-neutral-900">
            {formatAmountCents(currentMonthSpend)}
          </Text>

          {momComparison && (
            <View
              className={`flex-row items-center mb-1.5 px-2 py-0.5 rounded-full ${
                momComparison.isUp ? "bg-red-100" : "bg-green-100"
              }`}
            >
              <FontAwesome
                name={momComparison.isUp ? "arrow-up" : "arrow-down"}
                size={10}
                color={momComparison.isUp ? "#dc2626" : "#16a34a"}
              />
              <Text
                className={`text-xs font-bold ml-1 ${
                  momComparison.isUp ? "text-red-700" : "text-green-700"
                }`}
              >
                {momComparison.diffFormatted} vs {momComparison.monthName}
              </Text>
            </View>
          )}
        </View>

        {/* budget progress bar */}
        {budgetProgress && (
          <View className="mt-4">
            <View className="flex-row justify-between mb-1.5">
              <TouchableOpacity onPress={handleBudgetPress} className="flex-row items-center">
                <Text
                  className={`text-xs font-medium mr-1 ${
                    budgetProgress.isOverBudget
                      ? "text-red-600"
                      : budgetProgress.isNearLimit
                        ? "text-orange-600"
                        : "text-neutral-500"
                  }`}
                >
                  {budgetProgress.isOverBudget
                    ? "Over Budget"
                    : `${Math.round(budgetProgress.percentage)}% of budget`}
                </Text>
                <FontAwesome
                  name="chevron-right"
                  size={10}
                  style={{ marginTop: 2 }}
                  color={
                    budgetProgress.isOverBudget
                      ? "#dc2626"
                      : budgetProgress.isNearLimit
                        ? "#ea580c"
                        : "#737373"
                  }
                />
              </TouchableOpacity>
              <Text className="text-xs font-medium text-neutral-400">
                {budgetProgress.limitFormatted} limit
              </Text>
            </View>
            <View className="h-2.5 bg-neutral-200 rounded-full overflow-hidden">
              <View
                className={`h-full rounded-full ${
                  budgetProgress.isOverBudget
                    ? "bg-red-500"
                    : budgetProgress.isNearLimit
                      ? "bg-orange-500"
                      : "bg-primary-600"
                }`}
                style={{ width: `${budgetProgress.percentage}%` }}
              />
            </View>
          </View>
        )}
      </View>

      {/* quick actions */}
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

      {/* upcoming payments */}
      <View className="mb-8">
        <Text className="text-lg font-bold text-neutral-900 mb-4">Upcoming Payments</Text>
        <View className="bg-white rounded-3xl p-5 shadow-sm">
          {upcomingBills.length > 0 ? (
            <View className="gap-4">
              {upcomingBills.map((bill, index) => {
                const daysUntil = Math.ceil(
                  (bill.nextChargeDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
                );
                return (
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
                        {daysUntil <= 0
                          ? "Due today"
                          : daysUntil === 1
                            ? "Due tomorrow"
                            : `Due in ${daysUntil} days`}{" "}
                        • {bill.nextChargeDate.toLocaleDateString()}
                      </Text>
                    </View>
                    <Text className="text-neutral-900 font-bold text-base">
                      {formatAmountCents(bill.amountCents)}
                    </Text>
                  </View>
                );
              })}
            </View>
          ) : (
            <View className="py-4 items-center">
              <Text className="text-neutral-400">No upcoming payments</Text>
            </View>
          )}
        </View>
      </View>
      <Modal
        visible={isAlertsModalOpen}
        animationType="fade"
        transparent
        onRequestClose={handleCloseAlertsModal}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="w-[85%] bg-white rounded-3xl p-6">
            <Text className="text-xl font-bold text-neutral-900 mb-4">Alerts</Text>

            {!isNotificationsEnabled && (
              <Text className="text-neutral-500 mb-4">Notifications are turned off.</Text>
            )}

            {isNotificationsEnabled && !hasAlerts && (
              <Text className="text-neutral-500 mb-4">No upcoming alerts.</Text>
            )}

            {isNotificationsEnabled &&
              alerts.map((alertItem) => (
                <View key={alertItem.name} className="mb-4">
                  <Text className="text-base font-semibold text-neutral-900">{alertItem.name}</Text>
                  <Text className="text-sm text-neutral-500">
                    Renews in {alertItem.diffDays} day{alertItem.diffDays !== 1 ? "s" : ""} · $
                    {alertItem.amount.toFixed(2)}
                  </Text>
                  <TouchableOpacity
                    onPress={() => handleDismissAlert(alertItem.name)}
                    className="mt-2 bg-neutral-100 self-start px-3 py-1.5 rounded-lg"
                  >
                    <Text className="text-neutral-900 text-xs font-medium">Dismiss</Text>
                  </TouchableOpacity>
                </View>
              ))}

            <TouchableOpacity
              onPress={handleCloseAlertsModal}
              className="mt-4 bg-primary-600 p-3 rounded-xl"
            >
              <Text className="text-white text-center font-semibold">Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
