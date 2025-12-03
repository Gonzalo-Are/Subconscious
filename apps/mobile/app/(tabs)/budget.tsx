import { SubscriptionItem } from "@/components/SubscriptionItem";
import { useNotificationSettings } from "@/hooks/useNotificationSettings";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import { type UpcomingBill, getUpcomingBills } from "@/lib/subscriptions";
import { calculateMonthlySpend } from "@/lib/subscriptions/charges";
import { Stack } from "expo-router";
import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

const BUDGET_WARNING_THRESHOLD = 80; // percent
const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24;

function calculateDaysUntilCharge(nextChargeDate: Date): number {
  const today = new Date();
  const differenceMs = nextChargeDate.getTime() - today.getTime();
  return Math.ceil(differenceMs / MILLISECONDS_PER_DAY);
}

function getProgressBarColorClass(percentUsed: number): string {
  const isOverBudget = percentUsed >= 100;
  const isNearLimit = percentUsed >= 80;

  if (isOverBudget) {
    return "bg-red-500";
  }

  if (isNearLimit) {
    return "bg-orange-500";
  }

  return "bg-primary-600";
}

function getWarningMessage(percentUsed: number): string {
  const isOverBudget = percentUsed >= 100;

  if (isOverBudget) {
    return "Over budget!";
  }

  return "Approaching budget limit";
}

export default function BudgetScreen(): React.ReactElement {
  const { subscriptions, budgetCents, isLoaded, account } = useSubscriptions();
  const { daysBefore } = useNotificationSettings();

  // state
  const [inputBudget, setInputBudget] = useState<string>((budgetCents / 100).toString());
  const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<string | null>(null);
  const [paidBills, setPaidBills] = useState<Record<string, boolean>>({});

  // derived values
  const spentCents = useMemo((): number => {
    const today = new Date();
    return calculateMonthlySpend(subscriptions, today.getMonth(), today.getFullYear());
  }, [subscriptions]);

  const percentUsed = budgetCents > 0 ? Math.min((spentCents / budgetCents) * 100, 100) : 0;
  const upcomingBills = useMemo(
    (): UpcomingBill[] => getUpcomingBills(subscriptions, daysBefore),
    [subscriptions, daysBefore],
  );

  // sync input budget with stored value
  useEffect(() => {
    setInputBudget((budgetCents / 100).toString());
  }, [budgetCents]);

  useEffect(() => {
    if (!isLoaded || !account) return;

    const root = account.root;
    if (!root) return;

    const stored = root.paidBills ?? {};
    setPaidBills(stored);
  }, [isLoaded, account]);

  // handlers
  function handleBudgetChange(text: string): void {
    setInputBudget(text);

    const parsedValue = Number(text);
    const isValidNumber = !Number.isNaN(parsedValue);

    if (isValidNumber && isLoaded) {
      account.root.$jazz.set("budgetCents", parsedValue * 100);
    }
  }

  function handleToggleSubscriptionExpanded(subscriptionId: string): void {
    const isCurrentlyExpanded = expandedSubscriptionId === subscriptionId;

    if (isCurrentlyExpanded) {
      setExpandedSubscriptionId(null);
    } else {
      setExpandedSubscriptionId(subscriptionId);
    }
  }

  function handleMarkPaid(id: string): void {
    if (!isLoaded || !account?.root) return;

    const updated = {
      ...(account.root.paidBills ?? {}),
      [id]: true,
    };

    account.root.$jazz.set("paidBills", updated);
    setPaidBills(updated);
  }

  // computed display values
  const spentDollars = spentCents / 100;
  const budgetDollars = budgetCents / 100;
  const hasBudgetSet = budgetCents > 0;
  const shouldShowWarning = percentUsed >= BUDGET_WARNING_THRESHOLD;
  const progressBarColorClass = getProgressBarColorClass(percentUsed);
  const warningMessage = getWarningMessage(percentUsed);
  const hasUpcomingBills = upcomingBills.length > 0;

  return (
    <>
      <ScrollView className="flex-1 bg-neutral-50 px-4 pt-2">
        {/* budget card */}
        <View className="bg-white rounded-3xl p-6 shadow-sm mb-8 mt-6">
          <Text className="text-lg font-bold text-neutral-900 mb-1">Monthly Budget</Text>
          <Text className="text-sm text-neutral-500 mb-4">Track your subscription spending</Text>

          <TextInput
            className="border border-neutral-200 rounded-xl p-3 mb-4 text-base text-neutral-900 bg-neutral-50"
            keyboardType="numeric"
            placeholder="Enter budget (e.g., 100)"
            placeholderTextColor="#a3a3a3"
            onChangeText={handleBudgetChange}
            value={inputBudget}
          />

          <View className="h-3 bg-neutral-100 rounded-full overflow-hidden mb-2">
            <View
              className={`h-full rounded-full ${progressBarColorClass}`}
              style={{ width: `${percentUsed}%` }}
            />
          </View>

          <View className="flex-row justify-between items-center">
            <Text className="text-base font-medium text-neutral-900">
              ${spentDollars.toFixed(2)}{" "}
              <Text className="text-neutral-400">
                / {hasBudgetSet ? `$${budgetDollars.toFixed(2)}` : "No budget set"}
              </Text>
            </Text>
            {hasBudgetSet && (
              <Text className="text-neutral-500 text-sm font-medium">
                {Math.round(percentUsed)}%
              </Text>
            )}
          </View>

          {shouldShowWarning && (
            <Text className="text-red-500 font-semibold mt-2 text-sm">{warningMessage}</Text>
          )}
        </View>

        {/* upcoming bills */}
        <View className="gap-4 pb-10">
          <Text className="text-lg font-bold text-neutral-900">Upcoming Payments</Text>
          {hasUpcomingBills ? (
            upcomingBills.map((subscription) => {
              const isPaid = paidBills?.[subscription.id] === true;

              return (
                <View
                  key={subscription.id}
                  className="flex-row justify-between items-center bg-white rounded-2xl p-4 shadow-sm"
                >
                  <TouchableOpacity
                    className="flex-1"
                    onPress={() => handleToggleSubscriptionExpanded(subscription.id)}
                  >
                    <SubscriptionItem
                      subscription={subscription}
                      isExpanded={expandedSubscriptionId === subscription.id}
                      onPress={() => handleToggleSubscriptionExpanded(subscription.id)}
                    />
                  </TouchableOpacity>

                  {!isPaid ? (
                    <TouchableOpacity
                      onPress={() => handleMarkPaid(subscription.id)}
                      className="ml-3 bg-primary-600 px-3 py-1.5 rounded-lg"
                    >
                      <Text className="text-white font-medium text-sm">Paid</Text>
                    </TouchableOpacity>
                  ) : (
                    <View className="ml-3 bg-neutral-200 px-3 py-1.5 rounded-lg">
                      <Text className="text-neutral-600 font-medium text-sm">Paid ✓</Text>
                    </View>
                  )}
                </View>
              );
            })
          ) : (
            <Text className="text-neutral-400 text-center py-4">No upcoming bills</Text>
          )}
        </View>
      </ScrollView>
    </>
  );
}
