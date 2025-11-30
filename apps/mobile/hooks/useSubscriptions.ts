import { AppAccountSchema } from "@/components/jazz/schema";
import { useAccount } from "@/components/jazz/useAccount";
import { type Subscription, subscriptionSchema } from "@/types/subscription";
import { useMemo } from "react";

type Account = ReturnType<typeof useAccount<typeof AppAccountSchema>>;

// type for when account is fully loaded with resolved subscriptions
// this represents the narrowed state where all data is available
type LoadedAccount = Account & { $isLoaded: true } & {
  root: { $isLoaded: true } & {
    subscriptions: { $isLoaded: true };
    budgetCents: number;
  };
};

interface LoadedResult {
  isLoaded: true;
  subscriptions: Subscription[];
  budgetCents: number;
  account: LoadedAccount;
}

interface LoadingResult {
  isLoaded: false;
  subscriptions: Subscription[];
  budgetCents: number;
  account: Account;
}

export type UseSubscriptionsResult = LoadedResult | LoadingResult;

// hook to access the user's subscriptions with parsed and validated data.
// consolidates the common pattern of loading and parsing subscriptions.
export function useSubscriptions(): UseSubscriptionsResult {
  const account = useAccount(AppAccountSchema, {
    resolve: { root: { subscriptions: true } },
  });

  const rootIsLoaded = account.$isLoaded && account.root.$isLoaded;
  const subscriptionsIsLoaded = rootIsLoaded && account.root.subscriptions.$isLoaded;

  const rawSubscriptions = account.$isLoaded ? account.root.subscriptions : undefined;

  const subscriptions = useMemo(() => {
    const validatedSubscriptions = subscriptionSchema.array().safeParse(rawSubscriptions ?? []);
    return validatedSubscriptions.success ? validatedSubscriptions.data : [];
  }, [rawSubscriptions]);

  const budgetCents = rootIsLoaded ? (account.root.budgetCents ?? 0) : 0;

  if (subscriptionsIsLoaded) {
    return {
      subscriptions,
      isLoaded: true,
      budgetCents,
      account: account as LoadedAccount,
    };
  }

  return {
    subscriptions,
    isLoaded: false,
    budgetCents,
    account,
  };
}
