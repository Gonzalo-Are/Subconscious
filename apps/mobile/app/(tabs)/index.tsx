import { Text, View, useTheme } from "@/components/Themed";
import UpcomingSubscriptions from "@/components/UpcomingSubscriptions"; // ✅ Added
import { HitsList } from "@/components/search/HitsList";
import { SearchBoxRN } from "@/components/search/SearchBoxRN";
import {
  API_BASE_V1,
  JAZZ_API_KEY,
  TYPESENSE_HOST,
  TYPESENSE_SEARCH_API_KEY,
  missingConfig,
} from "@/constants/env";
import { useMemo } from "react";
import { Configure, connectStateResults } from "react-instantsearch-core";
import { InstantSearch } from "react-instantsearch-native";
import { StyleSheet } from "react-native";
import TypesenseInstantSearchAdapter from "typesense-instantsearch-adapter";

console.log({
  TYPESENSE_HOST,
  TYPESENSE_SEARCH_API_KEY: !!TYPESENSE_SEARCH_API_KEY,
  API_BASE_V1,
  JAZZ_API_KEY: !!JAZZ_API_KEY,
});

export default function HomeScreen() {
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

  type SearchState = { query?: string } | undefined;
  const ConditionalHits = connectStateResults(function ConditionalHitsBase({
    searchState,
  }: { searchState: SearchState }) {
    const query = typeof searchState?.query === "string" ? searchState.query.trim() : "";
    if (query.length === 0) {
      return (
        <View style={{ paddingVertical: 8 }}>
          <Text style={{ opacity: 0.8 }}>Start typing to search for subscriptions.</Text>
        </View>
      );
    }
    return <HitsList />;
  });

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Add subscription</Text>
      {missingConfig ? (
        <Text style={{ opacity: 0.8 }}>
          Missing Typesense/API config. Set EXPO_PUBLIC_TYPESENSE_HOST,
          EXPO_PUBLIC_TYPESENSE_SEARCH_API_KEY and EXPO_PUBLIC_API_BASE_V1.
        </Text>
      ) : (
        <InstantSearch indexName="subscriptions" searchClient={searchClient}>
          <SearchBoxRN />
          <Configure hitsPerPage={10} />
          <ConditionalHits />
        </InstantSearch>
      )}
      <Text>CircleCI Test</Text>
      {/* ✅ New polished section */}
      <UpcomingSubscriptions />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { fontSize: 22, fontWeight: "600" },
  hitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 4,
  },
  logo: { width: 32, height: 32, borderRadius: 6 },
  hitTextWrap: { flex: 1 },
  hitTitle: { fontSize: 16, fontWeight: "500" },
  hitSubtitle: { fontSize: 12 },
});
