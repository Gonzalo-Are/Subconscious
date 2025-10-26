import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";

import type {
  NewSubscriptionInput,
  Subscription,
  UpdateSubscriptionInput,
} from "@/types/subscription";
import { generateId, nowIso, subscriptionSchema } from "@/types/subscription";

type SubscriptionsState = {
  subscriptions: Subscription[];
  add: (input: NewSubscriptionInput) => Subscription;
  update: (id: string, changes: UpdateSubscriptionInput) => Subscription | undefined;
  remove: (id: string) => void;
  clearAll: () => void;
};

const STORAGE_KEY = "subscriptions:v1";

export const useSubscriptionsStore = create<SubscriptionsState>()(
  devtools(
    persist(
      (set, get) => ({
        subscriptions: [],

        add: (input) => {
          const newItem: Subscription = {
            id: generateId(),
            name: input.name,
            merchantSlug: input.merchantSlug,
            merchantName: input.merchantName,
            amountCents: input.amountCents,
            occurrence: input.occurrence,
            lastChargeDate: input.lastChargeDate,
            createdAt: nowIso(),
            updatedAt: nowIso(),
          };
          // Validate new item
          subscriptionSchema.parse(newItem);
          set((state) => ({ subscriptions: [newItem, ...state.subscriptions] }));
          return newItem;
        },

        update: (id, changes) => {
          let updated: Subscription | undefined;
          set((state) => {
            const next = state.subscriptions.map((s) => {
              if (s.id !== id) return s;
              const candidate: Subscription = {
                ...s,
                ...changes,
                merchantSlug: changes.merchantSlug ?? s.merchantSlug,
                merchantName: changes.merchantName ?? s.merchantName,
                updatedAt: nowIso(),
              } as Subscription;
              subscriptionSchema.parse(candidate);
              updated = candidate;
              return candidate;
            });
            return { subscriptions: next };
          });
          return updated;
        },

        remove: (id) =>
          set((state) => ({ subscriptions: state.subscriptions.filter((s) => s.id !== id) })),

        clearAll: () => set({ subscriptions: [] }),
      }),
      {
        name: STORAGE_KEY,
        storage: createJSONStorage(() => AsyncStorage),
        version: 1,
        migrate: async (persisted /*, version*/) => {
          return persisted as unknown as { state: SubscriptionsState };
        },
      },
    ),
    { name: "subscriptions" },
  ),
);

export function formatAmountCents(amountCents: number): string {
  const dollars = (amountCents / 100).toFixed(2);
  return `$${dollars}`;
}
