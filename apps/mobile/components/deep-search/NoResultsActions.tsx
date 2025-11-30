import { useEffect, useState } from "react";
import type React from "react";
import { connectStateResults } from "react-instantsearch-core";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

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
    <View className="bg-white rounded-3xl p-6 mt-4 shadow-sm border border-neutral-100 gap-3">
      <Text className="text-lg font-bold text-neutral-900">
        {hasResults ? "Want broader results?" : "No results"}
      </Text>
      <Text className="text-neutral-500 mb-2 leading-5">
        {hasResults
          ? "Try a deep search to discover more matches, alternate names, or unindexed merchants."
          : "Didn't find what you were looking for? Try a deep search. We'll look beyond indexed results."}
      </Text>
      <TouchableOpacity
        disabled={disabled}
        onPress={() => onDeepSearch(query)}
        className={`rounded-full py-3 px-5 self-start flex-row items-center gap-2 ${
          disabled ? "bg-neutral-200" : "bg-primary-600"
        }`}
      >
        {isRunning && <ActivityIndicator size="small" color={disabled ? "#737373" : "white"} />}
        <Text
          className={`font-semibold max-w-full ${disabled ? "text-neutral-500" : "text-white"}`}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {isRunning ? "Deep search running…" : `Deep search “${displayQuery}”`}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const NoResultsActions = connectStateResults(NoResultsActionsBase);
export default NoResultsActions;
