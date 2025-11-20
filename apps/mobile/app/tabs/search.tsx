// apps/mobile/app/tabs/search.tsx
import React, { useState, useCallback } from "react";
import { View, Text, StyleSheet, TextInput, FlatList, ActivityIndicator } from "react-native";
import { Text as ThemedText, View as ThemedView, useTheme } from "@/components/Themed";
import SearchResultCard from "./components/SearchResultCard";
import AddSubscriptionModal from "./AddSubscriptionModal";
import { searchSubscriptions, SearchResult } from "./api/searchSubscriptions";
import debounce from "lodash.debounce";

export default function SearchScreen() {
  const { colors } = useTheme();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitial, setModalInitial] = useState<{ name: string; price?: number | null } | null>(null);

  const doSearch = async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await searchSubscriptions(q);
      setResults(res);
    } finally {
      setLoading(false);
    }
  };

  // debounce so we don't spam API on every keystroke
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(debounce((q: string) => doSearch(q), 300), []);

  function onChange(q: string) {
    setQuery(q);
    debouncedSearch(q);
  }

  function openAddModal(payload: { name: string; price?: number | null }) {
    setModalInitial(payload);
    setModalOpen(true);
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.header}>Search Subscriptions</ThemedText>
      <TextInput
        value={query}
        onChangeText={onChange}
        placeholder="Search (e.g., Netflix, Spotify)"
        placeholderTextColor={colors.textMuted}
        style={[styles.searchInput, { borderColor: colors.border, color: colors.text }]}
      />

      {loading ? <ActivityIndicator style={{ marginTop: 12 }} /> : null}

      {!loading && results.length === 0 && query.trim().length === 0 ? (
        <View style={{ marginTop: 16 }}>
          <Text style={{ opacity: 0.85 }}>Start typing to search for subscription services.</Text>
        </View>
      ) : null}

      <FlatList
        style={{ marginTop: 12 }}
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SearchResultCard id={item.id} name={item.name} category={item.category} price={item.price} logo={item.logo} onAdd={openAddModal} />
        )}
        contentContainerStyle={{ paddingBottom: 120 }}
      />

      <AddSubscriptionModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        initialName={modalInitial?.name}
        initialPrice={modalInitial?.price ?? null}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { fontSize: 22, fontWeight: "600" },
  searchInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
