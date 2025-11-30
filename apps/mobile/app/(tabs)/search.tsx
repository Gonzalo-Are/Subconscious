import { Text, View, useTheme } from "@/components/Themed";
import DeepSearchPanel from "@/components/deep-search/DeepSearchPanel";
import NoResultsActions from "@/components/deep-search/NoResultsActions";
import { HitsList } from "@/components/search/HitsList";
import { SearchBoxRN } from "@/components/search/SearchBoxRN";
import { TYPESENSE_HOST, TYPESENSE_SEARCH_API_KEY, missingConfig } from "@/constants/env";
import { useDeepSearch } from "@/lib/deep-search";
import { useIsFocused } from "@react-navigation/native";
import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Configure, connectSearchBox, connectStateResults } from "react-instantsearch-core";
import { InstantSearch } from "react-instantsearch-native";
import { StyleSheet, TouchableOpacity } from "react-native";
import type { TextInput } from "react-native";
import TypesenseInstantSearchAdapter from "typesense-instantsearch-adapter";

function shuffle<T>(array: T[]): T[] {
  const copy = array.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function sanitizeSuggestionName(raw: string): string {
  const trimmed = raw.replace(/\s*\((?:monthly|yearly|annual|annually|weekly|biweekly)\)\s*$/i, "");
  return trimmed.replace(/\s+/g, " ").trim();
}

const PopularSearches = connectSearchBox(function PopularSearchesBase({
  refine,
  currentRefinement,
}: {
  refine: (value: string) => void;
  currentRefinement: string;
}): React.ReactElement | null {
  const { colors } = useTheme();
  const query = typeof currentRefinement === "string" ? currentRefinement.trim() : "";
  if (query.length > 0) {
    return null;
  }
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const url = `https://${TYPESENSE_HOST}/multi_search`;
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-TYPESENSE-API-KEY": TYPESENSE_SEARCH_API_KEY,
          },
          body: JSON.stringify({
            searches: [
              {
                collection: "subscriptions",
                q: "*",
                query_by: "name,merchant_slug",
                per_page: 100,
                page: 1,
                include_fields: "name",
              },
            ],
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as
          | {
              results?: Array<{
                hits?: Array<{ document?: { name?: string } }>;
              }>;
            }
          | undefined;
        const rawNames = (
          (data?.results?.[0]?.hits as Array<{ document?: { name?: string } }>) ?? []
        )
          .map((h) => h.document?.name)
          .filter((n): n is string => typeof n === "string" && n.trim().length > 0);

        const sanitizedUnique = Array.from(
          new Set(rawNames.map((n) => sanitizeSuggestionName(n)).filter((n) => n.length > 0)),
        );

        const picked = shuffle(sanitizedUnique).slice(0, 6);
        if (!cancelled) setSuggestions(picked);
      } catch (error) {
        console.warn("Failed to load popular searches", error);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      {suggestions.length > 0 ? (
        <View style={{ gap: 8 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Suggested searches</Text>
          <View style={styles.suggestionGrid}>
            {suggestions.map((term) => (
              <TouchableOpacity
                key={term}
                onPress={() => refine(term)}
                style={[styles.suggestionChip, { borderColor: colors.border }]}
              >
                <Text>{term}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : null}
    </>
  );
});

export default function SearchScreen(): React.ReactElement {
  const typesenseAdapter = useMemo(() => {
    return new TypesenseInstantSearchAdapter({
      server: {
        apiKey: TYPESENSE_SEARCH_API_KEY,
        nodes: [{ host: TYPESENSE_HOST, port: 443, protocol: "https", path: "" }],
        cacheSearchResultsForSeconds: 120,
      },
      additionalSearchParameters: { query_by: "name,merchant_slug" },
    });
  }, []);

  const searchClient = typesenseAdapter.searchClient;
  const inputRef = useRef<TextInput>(null);
  const isFocused = useIsFocused();
  const {
    state: deepSearch,
    start: startDeepSearch,
    retry: retryDeepSearch,
    dismiss: dismissDeepSearch,
  } = useDeepSearch();
  const [instantKey, setInstantKey] = useState(0);

  useEffect(() => {
    if (isFocused) {
      inputRef.current?.focus();
    }
  }, [isFocused]);

  type SearchState = { query?: string } | undefined;
  const ConditionalResults = connectStateResults(function ConditionalResultsBase({
    searchState,
  }: {
    searchState: SearchState;
  }): React.ReactElement | null {
    const query = typeof searchState?.query === "string" ? searchState.query.trim() : "";
    if (query.length === 0) return null;
    return <HitsList />;
  });

  const AutoDismissDeepSearchOnTyping = connectStateResults(
    function AutoDismissDeepSearchOnTypingBase({
      searchState,
    }: {
      searchState: SearchState;
    }): React.ReactElement | null {
      const lastQueryRef = useRef<string | undefined>(undefined);
      useEffect(() => {
        const query = typeof searchState?.query === "string" ? searchState.query.trim() : "";
        if (
          deepSearch.status === "failed" &&
          lastQueryRef.current !== undefined &&
          query !== lastQueryRef.current
        ) {
          dismissDeepSearch();
        }
        lastQueryRef.current = query;
      }, [searchState?.query]);
      return null;
    },
  );

  function refreshResults(): void {
    // force InstantSearch to remount to fetch fresh results
    try {
      // @ts-expect-error typesense adapter exposes clearCache
      searchClient.clearCache?.();
    } catch (err) {
      console.warn("Failed to clear Typesense cache", err);
    }
    setInstantKey((k) => k + 1);
  }

  return (
    <View style={styles.container}>
      {missingConfig ? (
        <Text style={{ opacity: 0.8 }}>
          Missing Typesense/API config. Set EXPO_PUBLIC_TYPESENSE_HOST,
          EXPO_PUBLIC_TYPESENSE_SEARCH_API_KEY and EXPO_PUBLIC_API_BASE_V1.
        </Text>
      ) : (
        <InstantSearch key={instantKey} indexName="subscriptions" searchClient={searchClient}>
          <SearchBoxRN autoFocus inputRef={inputRef} />
          <Configure hitsPerPage={10} />
          <PopularSearches />
          <AutoDismissDeepSearchOnTyping />
          <ConditionalResults />
          <NoResultsActions
            onDeepSearch={startDeepSearch}
            isRunning={deepSearch.status === "running"}
            hidden={deepSearch.status !== "idle"}
          />
        </InstantSearch>
      )}
      {/* Deep search status panel */}
      {deepSearch.status !== "idle" ? (
        <DeepSearchPanel
          state={deepSearch}
          onRetry={retryDeepSearch}
          onRefresh={refreshResults}
          onDismiss={dismissDeepSearch}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { fontSize: 22, fontWeight: "600" },
  sectionTitle: { fontSize: 14, fontWeight: "500", opacity: 0.9 },
  suggestionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  suggestionChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
});
