import { Text, View, useTheme } from "@/components/Themed";
import { useEffect, useState } from "react";
import type React from "react";
import { connectStateResults } from "react-instantsearch-core";
import { StyleSheet, TouchableOpacity } from "react-native";

type SearchState = { query?: string } | undefined;

type BaseProps = {
  onDeepSearch: (query: string) => void;
  isRunning: boolean;
  hidden?: boolean;
};

type ConnectedProps = BaseProps & {
  searchState: SearchState;
  searchResults: { nbHits?: number } | undefined;
  searching: boolean;
};

function NoResultsActionsBase({
  searchState,
  searchResults,
  searching,
  onDeepSearch,
  isRunning,
  hidden,
}: ConnectedProps): React.ReactElement | null {
  const { colors } = useTheme();
  const query = typeof searchState?.query === "string" ? searchState.query.trim() : "";
  const nbHits = typeof searchResults?.nbHits === "number" ? searchResults.nbHits : 0;
  const [visible, setVisible] = useState<boolean>(false);

  const shouldShow = query.length > 0 && !isRunning && !hidden;

  useEffect(() => {
    if (shouldShow) {
      const t = setTimeout(() => setVisible(true), 150);
      return () => clearTimeout(t);
    }
    setVisible(false);
    return undefined;
  }, [shouldShow]);

  if (!visible) return null;

  const disabled = isRunning || query.length === 0;
  const hasResults = nbHits > 0;
  const displayQuery = query.length > 20 ? `${query.slice(0, 19)}…` : query;

  return (
    <View style={[styles.card, { borderColor: colors.border, backgroundColor: colors.surface }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {hasResults ? "Want broader results?" : "No results"}
      </Text>
      <Text style={{ opacity: 0.9, marginBottom: 12, color: colors.text }}>
        {hasResults
          ? "Try a deep search to discover more matches, alternate names, or unindexed merchants."
          : "Didn't find what you were looking for? Try a deep search. We'll look beyond indexed results."}
      </Text>
      <TouchableOpacity
        disabled={disabled}
        onPress={() => onDeepSearch(query)}
        style={[styles.button, { backgroundColor: disabled ? colors.border : colors.tint }]}
      >
        <Text
          style={{ color: "#fff", fontWeight: "600", maxWidth: "100%" }}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {isRunning ? "Deep search running…" : `Deep search “${displayQuery}”`}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
    gap: 8,
  },
  title: { fontSize: 16, fontWeight: "600" },
  button: {
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignSelf: "flex-start",
  },
});

const NoResultsActions = connectStateResults(NoResultsActionsBase);
export default NoResultsActions;
