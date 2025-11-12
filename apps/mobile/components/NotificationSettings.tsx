import { useState } from "react";
import { StyleSheet, Switch, Text, TextInput, View } from "react-native";

export default function NotificationSettings() {
  const [enabled, setEnabled] = useState(false);
  const [daysBefore, setDaysBefore] = useState("3");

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
          value={daysBefore}
          onChangeText={setDaysBefore}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#222",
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
