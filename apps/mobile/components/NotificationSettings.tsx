import { AppAccountSchema } from "@/components/jazz/schema";
import { useAccount } from "@/components/jazz/useAccount";
import { useState } from "react";
import type React from "react";
import { StyleSheet, Switch, Text, TextInput, View } from "react-native";

export default function NotificationSettings(): React.ReactElement {
  const me = useAccount(AppAccountSchema, { resolve: { root: { notificationSettings: true } } });
  const enabled = me.$isLoaded ? !!me.root.notificationSettings?.enabled : false;
  const daysBefore = me.$isLoaded ? (me.root.notificationSettings?.daysBefore ?? 3) : 3;

  const setEnabled = (v: boolean): void => {
    if (!me.$isLoaded) return;
    const next = { enabled: v, daysBefore };
    me.root.$jazz.set("notificationSettings", next);
  };
  const setDaysBefore = (v: number): void => {
    if (!me.$isLoaded) return;
    const next = { enabled, daysBefore: v };
    me.root.$jazz.set("notificationSettings", next);
  };

  const [localDays, setLocalDays] = useState<string>(daysBefore.toString());

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Notification Settings</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Enable Notifications</Text>
        <Switch value={enabled} onValueChange={setEnabled} />
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Remind me (days before):</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={localDays}
          onChangeText={(t: string): void => {
            setLocalDays(t);
            const num = Number(t);
            if (!Number.isNaN(num)) setDaysBefore(num);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#d0f0c4ff",
    margin: 16,
  },
  header: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 8,
  },
  label: {
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#555",
    borderRadius: 8,
    paddingHorizontal: 8,
    width: 60,
    textAlign: "center",
  },
});
