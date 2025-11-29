import type React from "react";
import { FlatList, Image, StyleSheet, TouchableOpacity } from "react-native";

import { Text, View, useTheme } from "@/components/Themed";
import { useMerchantLogo } from "@/hooks/useMerchantLogo";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import { formatAmountCents } from "@/lib/money";

export default function SubscriptionsScreen(): React.ReactElement {
  const { colors } = useTheme();
  const { subscriptions, isLoaded, account } = useSubscriptions();

  function removeById(id: string): void {
    if (!isLoaded) return;
    const next = subscriptions.filter((s) => s.id !== id);
    account.root.$jazz.set("subscriptions", next);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Subscriptions</Text>
      <FlatList
        data={subscriptions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => (
          <SubscriptionRow item={item} onRemove={() => removeById(item.id)} />
        )}
      />
    </View>
  );
}

interface SubscriptionRowProps {
  item: {
    id: string;
    name: string;
    amountCents: number;
    occurrence: string;
    merchantSlug?: string;
    merchantName?: string;
  };
  onRemove: () => void;
}

function SubscriptionRow({ item, onRemove }: SubscriptionRowProps): React.ReactElement {
  const { colors } = useTheme();
  const { merchantName: fetchedName, logoBase64 } = useMerchantLogo(item.merchantSlug ?? "");

  const source = (() => {
    if (logoBase64) return { uri: `data:image/webp;base64,${logoBase64}` } as const;
    return undefined;
  })();

  return (
    <View style={[styles.row, { borderColor: colors.border }]}>
      {source ? (
        <Image source={source} style={styles.logo} />
      ) : (
        <View style={[styles.logo, { backgroundColor: colors.surface }]} />
      )}
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.merchantName ?? fetchedName ?? item.name}</Text>
        <Text style={{ color: colors.textMuted }}>
          {item.merchantName ? `${item.name} · ` : ""}
          {formatAmountCents(item.amountCents)} · {item.occurrence}
        </Text>
      </View>
      <TouchableOpacity
        onPress={onRemove}
        style={[styles.action, { backgroundColor: colors.danger }]}
      >
        <Text style={styles.actionText}>Remove</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { fontSize: 22, fontWeight: "600" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  logo: { width: 32, height: 32, borderRadius: 6 },
  name: { fontSize: 16, fontWeight: "500" },
  action: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  actionText: { color: "#fff", fontWeight: "600" },
});
