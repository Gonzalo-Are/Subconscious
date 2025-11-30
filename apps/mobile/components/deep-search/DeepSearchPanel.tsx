import { Text, View, useTheme } from "@/components/Themed";
import type { DeepSearchState } from "@/lib/deep-search";
import type React from "react";
import { StyleSheet, TouchableOpacity } from "react-native";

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
}: DeepSearchPanelProps): React.ReactElement {
  const { colors } = useTheme();
  const rawQuery =
    state.status === "running" || state.status === "succeeded" || state.status === "failed"
      ? state.query
      : "";
  const displayQuery = rawQuery.length > 60 ? `${rawQuery.slice(0, 59)}…` : rawQuery;
  return (
    <View
      style={[styles.deepPanel, { borderColor: colors.border, backgroundColor: colors.surface }]}
    >
      {state.status === "running" ? (
        <>
          <Text style={[styles.panelTitle, { color: colors.text }]}>Deep search in progress</Text>
          <Text style={{ opacity: 0.9, color: colors.text }} numberOfLines={2} ellipsizeMode="tail">
            Searching and indexing for “{displayQuery}”… You can continue searching meanwhile.
          </Text>
        </>
      ) : null}
      {state.status === "succeeded" ? (
        <>
          <Text style={[styles.panelTitle, { color: colors.text }]}>Deep search complete</Text>
          <Text style={{ opacity: 0.9, color: colors.text }} numberOfLines={2} ellipsizeMode="tail">
            We found and indexed new data for “{displayQuery}”. Refresh to see updated results.
          </Text>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
            <TouchableOpacity
              onPress={onRefresh}
              style={[styles.panelButton, { backgroundColor: colors.tint }]}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>Refresh results</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onDismiss}
              style={[styles.panelButton, { backgroundColor: colors.border }]}
            >
              <Text style={{ color: colors.text, fontWeight: "600" }}>Dismiss</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : null}
      {state.status === "failed" ? (
        <>
          <Text style={[styles.panelTitle, { color: colors.text }]}>Deep search failed</Text>
          <Text style={{ opacity: 0.9, color: colors.text }}>{state.error}</Text>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
            <TouchableOpacity
              onPress={onRetry}
              style={[styles.panelButton, { backgroundColor: colors.tint }]}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onDismiss}
              style={[styles.panelButton, { backgroundColor: colors.border }]}
            >
              <Text style={{ color: colors.text, fontWeight: "600" }}>Dismiss</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  deepPanel: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 16,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  panelTitle: { fontSize: 16, fontWeight: "600" },
  panelButton: {
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
});
