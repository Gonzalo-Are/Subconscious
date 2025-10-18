import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";

interface BudgetState {
  amountCents: number;
  setBudget: (amount: number) => void;
  clearBudget: () => void;
}

const STORAGE_KEY = "budget:v1";

export const useBudgetStore = create<BudgetState>()(
  devtools(
    persist(
      (set) => ({
        amountCents: 0,
        setBudget: (amount) => set({ amountCents: amount }),
        clearBudget: () => set({ amountCents: 0 }),
      }),
      {
        name: STORAGE_KEY,
        storage: createJSONStorage(() => AsyncStorage),
      },
    ),
  ),
);
