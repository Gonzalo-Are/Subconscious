import { AppAccountSchema } from "@/components/jazz/schema";
import { useAccount } from "@/components/jazz/useAccount";

const DEFAULT_DAYS_BEFORE = 7;

type Account = ReturnType<typeof useAccount<typeof AppAccountSchema>>;

// Type for when account is fully loaded with resolved notification settings.
// This represents the narrowed state where all data is available.
type LoadedAccount = Account & { $isLoaded: true } & {
  root: { $isLoaded: true } & {
    notificationSettings: { $isLoaded: true };
  };
};

interface LoadedResult {
  isLoaded: true;
  isEnabled: boolean;
  daysBefore: number;
  setEnabled: (enabled: boolean) => void;
  setDaysBefore: (days: number) => void;
  account: LoadedAccount;
}

interface LoadingResult {
  isLoaded: false;
  isEnabled: boolean;
  daysBefore: number;
  setEnabled: (enabled: boolean) => void;
  setDaysBefore: (days: number) => void;
  account: Account;
}

export type UseNotificationSettingsResult = LoadedResult | LoadingResult;

// hook to access and manage the user's notification settings
export function useNotificationSettings(): UseNotificationSettingsResult {
  const account = useAccount(AppAccountSchema, {
    resolve: { root: { notificationSettings: true } },
  });

  const rootIsLoaded = account.$isLoaded && account.root.$isLoaded;
  const notificationSettingsIsLoaded = rootIsLoaded && account.root.notificationSettings.$isLoaded;

  const notificationSettings = account.$isLoaded ? account.root.notificationSettings : undefined;
  const isEnabled = notificationSettings?.$isLoaded ? !!notificationSettings.enabled : false;
  const daysBefore = notificationSettings?.$isLoaded
    ? (notificationSettings.daysBefore ?? DEFAULT_DAYS_BEFORE)
    : DEFAULT_DAYS_BEFORE;

  function setEnabled(enabled: boolean): void {
    if (!account.$isLoaded) {
      return;
    }

    account.root.$jazz.set("notificationSettings", {
      enabled,
      daysBefore,
    });
  }

  function setDaysBefore(days: number): void {
    if (!account.$isLoaded) {
      return;
    }

    account.root.$jazz.set("notificationSettings", {
      enabled: isEnabled,
      daysBefore: days,
    });
  }

  if (notificationSettingsIsLoaded) {
    return {
      isLoaded: true,
      isEnabled,
      daysBefore,
      setEnabled,
      setDaysBefore,
      account: account as LoadedAccount,
    };
  }

  return {
    isLoaded: false,
    isEnabled,
    daysBefore,
    setEnabled,
    setDaysBefore,
    account,
  };
}
