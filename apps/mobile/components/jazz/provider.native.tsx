import AsyncStorage from "@react-native-async-storage/async-storage";
import { JazzProvider } from "jazz-react-native";
import type { KvStore } from "jazz-react-native-core/src/storage/kv-store-context";
import { type PropsWithChildren, useMemo } from "react";

export type Props = PropsWithChildren<{
  peer?: `wss://${string}` | `ws://${string}`;
}>;

class AsyncStorageKvStore implements KvStore {
  async get(key: string): Promise<string | null> {
    return (await AsyncStorage.getItem(key)) ?? null;
  }
  async set(key: string, value: string): Promise<void> {
    await AsyncStorage.setItem(key, value);
  }
  async delete(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
  }
  async clearAll(): Promise<void> {
    await AsyncStorage.clear();
  }
}

export function JazzRootProvider({ children, peer = "wss://cloud.jazz.tools/" as const }: Props) {
  const kvStore = useMemo(() => new AsyncStorageKvStore(), []);
  return (
    <JazzProvider sync={{ peer }} kvStore={kvStore}>
      {children}
    </JazzProvider>
  );
}
