import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { fetchSubscriptionById } from "./subscriptions";


export default function SubscriptionDetail() {
  const { subscriptionId } = useLocalSearchParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetchSubscriptionById(subscriptionId);
        setData(res);
      } catch (e) {
        console.log("Error loading subscription", e);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [subscriptionId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.center}>
        <Text>Failed to load subscription.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{data.name}</Text>
      <Text>Next Renewal: {data.nextRenewalAt}</Text>
      <Text>Price: {data.price}</Text>
      <Text>Billing: {data.billingCycle}</Text>
      {data.notes ? <Text>Notes: {data.notes}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 24, fontWeight: "600", marginBottom: 10 },
});
