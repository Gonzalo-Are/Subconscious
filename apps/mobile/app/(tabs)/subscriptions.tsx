import { FlatList, Image, StyleSheet, TouchableOpacity } from "react-native";

import { Text, View, useTheme } from "@/components/Themed";
import { useLogosStore } from "@/store/logos";
import { formatAmountCents, useSubscriptionsStore } from "@/store/subscriptions";
import { FlatList, StyleSheet, TouchableOpacity } from "react-native";

export default function SubscriptionsScreen() {
  const { colors } = useTheme();
  const items = useSubscriptionsStore((s) => s.subscriptions);
  const remove = useSubscriptionsStore((s) => s.remove);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Subscriptions</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => <SubscriptionRow item={item} onRemove={() => remove(item.id)} />}
      />

      <EditSubscriptionModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        onSave={onSave}
        existingSubs={subscriptions}
        initialData={selectedSub}
        saving={saving}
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
  const logosBySlug = useLogosStore((s) => s.bySlug);

  const source = (() => {
    const slug = item.merchantSlug;
    const entry = slug ? logosBySlug[slug] : undefined;
    if (entry?.logoBase64) return { uri: `data:image/webp;base64,${entry.logoBase64}` } as const;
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
        <Text style={styles.name}>
          {item.merchantName ??
            (item.merchantSlug ? logosBySlug[item.merchantSlug]?.name : undefined) ??
            item.name}
        </Text>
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
  amount: {},
  action: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  actionText: { color: "#fff", fontWeight: "600" },
});
