import { FlatList, Image, StyleSheet, TouchableOpacity } from "react-native";
import { Link } from "expo-router";

import { Text, View, useTheme } from "@/components/Themed";
import { AppAccountSchema } from "@/components/jazz/schema";
import { useMerchantLogo } from "@/hooks/useMerchantLogo";
import { formatAmountCents } from "@/lib/money";
import { type Subscription, subscriptionSchema } from "@/types/subscription";
import { useAccount } from "jazz-tools/expo";

export default function SubscriptionsScreen() {
  const { colors } = useTheme();
  const me = useAccount(AppAccountSchema, { resolve: { root: { subscriptions: true } } });
  const parsed = subscriptionSchema.array().safeParse(me.$isLoaded ? me.root.subscriptions : []);
  const items: Subscription[] = parsed.success ? parsed.data : [];

  const removeById = (id: string) => {
    if (!me.$isLoaded) return;
    const next = items.filter((s) => s.id !== id);
    me.root.$jazz.set("subscriptions", next);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Subscriptions</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => (
          <SubscriptionRow item={item} onRemove={() => removeById(item.id)} />
        )}
      />
    </View>
  );
}

function SubscriptionRow({
  item,
  onRemove,
}: {
  item: {
    id: string;
    name: string;
    amountCents: number;
    occurrence: string;
    merchantSlug?: string;
    merchantName?: string;
  };
  onRemove: () => void;
}) {
  const { colors } = useTheme();
  const { merchantName: fetchedName, logoBase64 } = useMerchantLogo(item.merchantSlug ?? "");

  const source = (() => {
    if (logoBase64) return { uri: `data:image/webp;base64,${logoBase64}` } as const;
    return undefined;
  })();

  return (
    <Link
      href={{
        pathname: "/tabs/SubscriptionDetail",
        params: { subscriptionId: item.id },
      }}
      asChild
    >
      <TouchableOpacity style={[styles.row, { borderColor: colors.border }]}>
        {source ? (
          <Image source={source} style={styles.logo} />
        ) : (
          <View style={[styles.logo, { backgroundColor: colors.surface }]} />
        )}
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.merchantName ?? fetchedName ?? item.name}</Text>
          <Text style={[styles.amount, { color: colors.textMuted }]}>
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
      </TouchableOpacity>
    </Link>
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
  amount: {},
  action: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  actionText: { color: "#fff", fontWeight: "600" },
});
