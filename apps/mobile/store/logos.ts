import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";

export type MerchantLogo = {
  slug: string;
  name?: string;
  logoUri?: string;
  logoBase64?: string;
  updatedAt: string;
};

type LogosState = {
  bySlug: Record<string, MerchantLogo>;
  upsert: (slug: string, data: Partial<Omit<MerchantLogo, "slug" | "updatedAt">>) => MerchantLogo;
  clearAll: () => void;
};

const STORAGE_KEY = "logos:v1";

export const useLogosStore = create<LogosState>()(
  devtools(
    persist(
      (set, get) => ({
        bySlug: {},
        upsert: (slug, data) => {
          const prev = get().bySlug[slug];
          const proposed = {
            slug,
            name: data.name ?? prev?.name,
            logoUri: data.logoUri ?? prev?.logoUri,
            logoBase64: data.logoBase64 ?? prev?.logoBase64,
          } satisfies Omit<MerchantLogo, "updatedAt">;
          const changed =
            (data.name !== undefined && data.name !== prev?.name) ||
            (data.logoUri !== undefined && data.logoUri !== prev?.logoUri) ||
            (data.logoBase64 !== undefined && data.logoBase64 !== prev?.logoBase64) ||
            !prev;
          if (!changed && prev) return prev;
          const next: MerchantLogo = { ...proposed, updatedAt: new Date().toISOString() };
          set((state) => ({ bySlug: { ...state.bySlug, [slug]: next } }));
          return next;
        },
        clearAll: () => set({ bySlug: {} }),
      }),
      {
        name: STORAGE_KEY,
        storage: createJSONStorage(() => AsyncStorage),
        version: 1,
      },
    ),
    { name: "logos" },
  ),
);
