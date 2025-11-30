import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { create } from "zustand";
import { type StateStorage, createJSONStorage, devtools, persist } from "zustand/middleware";

type MerchantLogo = {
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
const MAX_LOGOS_STORED = 100;

// Use a safe web storage on web to avoid throwing QuotaExceededError.
// We swallow write errors and simply skip persistence when quota is exceeded.
const safeWebStorage =
  typeof window !== "undefined"
    ? {
        getItem: (name: string) => {
          try {
            return window.localStorage.getItem(name);
          } catch {
            return null;
          }
        },
        setItem: (name: string, value: string) => {
          try {
            window.localStorage.setItem(name, value);
          } catch {
            // ignore quota or access errors on web; state remains in-memory
          }
        },
        removeItem: (name: string) => {
          try {
            window.localStorage.removeItem(name);
          } catch {
            // ignore
          }
        },
      }
    : undefined;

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
          set((state) => {
            const nextBySlug: Record<string, MerchantLogo> = { ...state.bySlug, [slug]: next };
            // remove least recently updated entries to cap total storage size
            const entries = Object.values(nextBySlug);
            if (entries.length > MAX_LOGOS_STORED) {
              entries.sort((a, b) =>
                a.updatedAt < b.updatedAt ? -1 : a.updatedAt > b.updatedAt ? 1 : 0,
              );
              const toKeep = entries.slice(entries.length - MAX_LOGOS_STORED);
              const trimmed: Record<string, MerchantLogo> = {};
              for (const item of toKeep) {
                trimmed[item.slug] = item;
              }
              return { bySlug: trimmed };
            }
            return { bySlug: nextBySlug };
          });
          return next;
        },
        clearAll: () => set({ bySlug: {} }),
      }),
      {
        name: STORAGE_KEY,
        storage: createJSONStorage(() =>
          Platform.OS === "web" && safeWebStorage ? (safeWebStorage as StateStorage) : AsyncStorage,
        ),
        version: 1,
      },
    ),
    { name: "logos" },
  ),
);
