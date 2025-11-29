import { AppAccountSchema } from "@/components/jazz/schema";
import { useAccount } from "@/components/jazz/useAccount";
import { type Subscription, subscriptionSchema } from "@/types/subscription";
import { useMemo } from "react";

interface UseSubscriptionsResult {
  subscriptions: Subscription[];
  isLoaded: boolean;
  budgetCents: number;
  account: ReturnType<typeof useAccount<typeof AppAccountSchema>>;
}

// hook to access the user's subscriptions with parsed and validated data.
// consolidates the common pattern of loading and parsing subscriptions.
export function useSubscriptions(): UseSubscriptionsResult {
  const me = useAccount(AppAccountSchema, {
    resolve: { root: { subscriptions: true } },
  });

  const subscriptionsSource = me.$isLoaded ? me.root.subscriptions : undefined;

  const subscriptions = useMemo(() => {
    const parsed = subscriptionSchema.array().safeParse(subscriptionsSource ?? []);
    return parsed.success ? parsed.data : [];
  }, [subscriptionsSource]);

  const budgetCents = me.$isLoaded ? (me.root.budgetCents ?? 0) : 0;

  return {
    subscriptions,
    isLoaded: me.$isLoaded,
    budgetCents,
    account: me,
  };
}
