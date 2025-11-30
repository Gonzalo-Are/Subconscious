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
  const account = useAccount(AppAccountSchema, {
    resolve: { root: { subscriptions: true } },
  });

  const rawSubscriptions = account.$isLoaded ? account.root.subscriptions : undefined;

  const subscriptions = useMemo(() => {
    const validatedSubscriptions = subscriptionSchema.array().safeParse(rawSubscriptions ?? []);
    return validatedSubscriptions.success ? validatedSubscriptions.data : [];
  }, [rawSubscriptions]);

  const budgetCents = account.$isLoaded ? (account.root.budgetCents ?? 0) : 0;

  return {
    subscriptions,
    isLoaded: account.$isLoaded,
    budgetCents,
    account,
  };
}
