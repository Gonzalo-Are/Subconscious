import type { DeepSearchState } from "@/lib/deep-search";
import type React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

interface DeepSearchPanelProps {
  state: DeepSearchState;
  onRetry: () => void;
  onRefresh: () => void;
  onDismiss: () => void;
}

export default function DeepSearchPanel({
  state,
  onRetry,
  onRefresh,
  onDismiss,
}: DeepSearchPanelProps): React.ReactElement | null {
  const rawQuery =
    state.status === "running" || state.status === "succeeded" || state.status === "failed"
      ? state.query
      : "";
  const displayQuery = rawQuery.length > 60 ? `${rawQuery.slice(0, 59)}…` : rawQuery;

  if (state.status === "idle") return null;

  return (
    <View className="absolute bottom-8 left-4 right-4 bg-white rounded-3xl p-5 shadow-xl border border-neutral-100">
      {state.status === "running" ? (
        <>
          <View className="flex-row items-center gap-3 mb-2">
            <ActivityIndicator size="small" color="#0f172a" />
            <Text className="text-lg font-bold text-neutral-900">Deep search in progress</Text>
          </View>
          <Text className="text-neutral-500 text-sm leading-5">
            Searching and indexing for “{displayQuery}”… You can continue searching meanwhile.
          </Text>
        </>
      ) : null}

      {state.status === "succeeded" ? (
        <>
          <Text className="text-lg font-bold text-neutral-900 mb-2">Deep search complete</Text>
          <Text className="text-neutral-500 text-sm leading-5 mb-4">
            We found and indexed new data for “{displayQuery}”. Refresh to see updated results.
          </Text>
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={onRefresh}
              className="bg-primary-600 rounded-full px-5 py-2.5"
            >
              <Text className="text-white font-semibold text-sm">Refresh results</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onDismiss}
              className="bg-neutral-100 rounded-full px-5 py-2.5"
            >
              <Text className="text-neutral-700 font-semibold text-sm">Dismiss</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : null}

      {state.status === "failed" ? (
        <>
          <Text className="text-lg font-bold text-neutral-900 mb-2">Deep search failed</Text>
          <Text className="text-neutral-500 text-sm leading-5 mb-4">{state.error}</Text>
          <View className="flex-row gap-3">
            <TouchableOpacity onPress={onRetry} className="bg-primary-600 rounded-full px-5 py-2.5">
              <Text className="text-white font-semibold text-sm">Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onDismiss}
              className="bg-neutral-100 rounded-full px-5 py-2.5"
            >
              <Text className="text-neutral-700 font-semibold text-sm">Dismiss</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : null}
    </View>
  );
}
