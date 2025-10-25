import { Text, View, useTheme } from "@/components/Themed";
import { useSubscriptionsStore } from "@/store/subscriptions";
import { useEffect, useMemo, useState } from "react";
import { Configure, connectHits, connectSearchBox } from "react-instantsearch-core";
import { InstantSearch } from "react-instantsearch-native";
import { FlatList, Image, StyleSheet, TextInput, TouchableOpacity } from "react-native";
import TypesenseInstantSearchAdapter from "typesense-instantsearch-adapter";

const TYPESENSE_HOST = process.env.EXPO_PUBLIC_TYPESENSE_HOST ?? "";
const TYPESENSE_SEARCH_API_KEY = process.env.EXPO_PUBLIC_TYPESENSE_SEARCH_API_KEY ?? "";
const API_BASE_V1 = process.env.EXPO_PUBLIC_API_BASE_V1 ?? "";

console.log({ TYPESENSE_HOST, TYPESENSE_SEARCH_API_KEY: !!TYPESENSE_SEARCH_API_KEY, API_BASE_V1 });

const logoCache = new Map<string, string>();
const merchantNameCache = new Map<string, string>();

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

  const missingConfig = !TYPESENSE_HOST || !TYPESENSE_SEARCH_API_KEY || !API_BASE_V1;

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
          <HitsList />
        </InstantSearch>
      )}
    </View>
  );
}

type SubscriptionHit = {
  name: string;
  merchant_slug?: string;
  billing?: { price?: number; interval?: "weekly" | "monthly" | "yearly" };
  [key: string]: unknown;
};

function HitItem({ hit }: { hit: SubscriptionHit }) {
  const { colors } = useTheme();
  const add = useSubscriptionsStore((s) => s.add);
  const [logoUri, setLogoUri] = useState<string | undefined>();
  const [merchantName, setMerchantName] = useState<string | undefined>();

  // Resolve billing fields robustly (nested or flattened)
  const price: number | undefined = (() => {
    if (typeof hit?.billing?.price === "number") return hit.billing.price;
    const v = (hit && (hit["billing.price"] as unknown)) as unknown;
    if (typeof v === "number") return v;
    if (typeof v === "string") {
      const n = Number.parseFloat(v);
      return Number.isFinite(n) ? n : undefined;
    }
    return undefined;
  })();

  const interval: "weekly" | "monthly" | "yearly" | undefined = (() => {
    const v = hit?.billing?.interval ?? hit?.["billing.interval"];
    if (v === "weekly" || v === "monthly" || v === "yearly") return v;
    return undefined;
  })();

  useEffect(() => {
    const slug: string | undefined = hit?.merchant_slug;
    if (!slug || !API_BASE_V1) return;
    const cached = logoCache.get(slug);
    if (cached) {
      setLogoUri(cached);
      const cachedName = merchantNameCache.get(slug);
      if (cachedName) setMerchantName(cachedName);
      // don't return; still attempt to populate missing pieces if needed
    }
    let isActive = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_V1}/merchants/${slug}`);
        if (!res.ok) return;
        const data = await res.json();
        const path = data?.merchant?.logoPath as string | undefined;
        const mname = data?.merchant?.name as string | undefined;
        if (isActive && path) {
          const uri = `${API_BASE_V1}${path}`;
          logoCache.set(slug, uri);
          setLogoUri(uri);
        }
        if (isActive && mname) {
          merchantNameCache.set(slug, mname);
          setMerchantName(mname);
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      isActive = false;
    };
  }, [hit?.merchant_slug]);

  const onSelect = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const lastChargeDate = `${yyyy}-${mm}-${dd}`;
    const amountCents = typeof price === "number" ? Math.round(price * 100) : 0;
    const occ = interval ?? "monthly";
    add({ name: hit?.name ?? "", amountCents, occurrence: occ, lastChargeDate });
  };

  const priceText = (() => {
    if (typeof price === "number") {
      const p = price.toFixed(2);
      return interval ? `$${p} / ${interval}` : `$${p}`;
    }
    return "";
  })();

  const metaText = (() => {
    if (merchantName && priceText) return `${merchantName} • ${priceText}`;
    if (merchantName) return merchantName;
    return priceText;
  })();

  return (
    <TouchableOpacity onPress={onSelect} style={[styles.hitRow, { borderColor: colors.border }]}>
      {logoUri ? (
        <Image source={{ uri: logoUri }} style={styles.logo} />
      ) : (
        <View style={[styles.logo, { backgroundColor: colors.surface }]} />
      )}
      <View style={styles.hitTextWrap}>
        <Text style={styles.hitTitle}>{hit?.name}</Text>
        {!!metaText && (
          <Text style={[styles.hitSubtitle, { color: colors.textMuted }]}>{metaText}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const SearchBoxRN = connectSearchBox(function SearchBoxBase({
  currentRefinement,
  refine,
}: { currentRefinement: string; refine: (value: string) => void }) {
  const { colors } = useTheme();
  return (
    <TextInput
      style={[styles.searchInput, { borderColor: colors.border, color: colors.text }]}
      placeholder="Search subscriptions"
      placeholderTextColor={colors.textMuted}
      value={currentRefinement}
      onChangeText={refine}
      autoCorrect={false}
      autoCapitalize="none"
      clearButtonMode="while-editing"
    />
  );
});

const HitsList = connectHits(function HitsBase({ hits }: { hits: SubscriptionHit[] }) {
  return (
    <FlatList
      data={hits}
      keyExtractor={(item, index) => {
        const objectID = (item as unknown as { objectID?: string }).objectID;
        const id = (item as unknown as { id?: string }).id;
        if (typeof objectID === "string") return objectID;
        if (typeof id === "string") return id;
        return String(index);
      }}
      renderItem={({ item }) => <HitItem hit={item} />}
      keyboardShouldPersistTaps="handled"
    />
  );
});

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
