import { View as RNView, StyleSheet } from "react-native";

import { Text, View, useTheme } from "@/components/Themed";

export default function OverviewScreen() {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Overview</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>This Month</Text>
        <RNView style={styles.progressTrack}>
          <RNView
            style={[styles.progressFill, { width: "45%", backgroundColor: colors.primary }]}
          />
        </RNView>
        <Text>$450 / $1,000 budget</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Charts</Text>
        <Text>- Category breakdown</Text>
        <Text>- Avg per subscription</Text>
        <Text>- Total subscriptions: 12</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Monthly Spend</Text>
        <Text>Current vs prior months (placeholder)</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { fontSize: 22, fontWeight: "600" },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  cardTitle: { fontSize: 16, fontWeight: "500" },
  progressTrack: {
    height: 12,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: 12,
  },
});
