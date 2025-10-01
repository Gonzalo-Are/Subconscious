import { StyleSheet, TextInput, TouchableOpacity } from "react-native";

import { Text, View } from "@/components/Themed";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Home</Text>

      <TextInput
        style={styles.input}
        placeholder="Search or type subscription name"
        placeholderTextColor="#888"
      />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>New Subscription</Text>
        <TextInput style={styles.field} placeholder="Name (e.g., Spotify)" />
        <TextInput
          style={styles.field}
          placeholder="Amount (e.g., 9.99)"
          keyboardType="decimal-pad"
        />
        <TextInput style={styles.field} placeholder="Occurrence (e.g., Monthly)" />
        <TextInput style={styles.field} placeholder="Last charge date (YYYY-MM-DD)" />
      </View>

      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Add Subscription</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { fontSize: 22, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  card: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: "500", marginBottom: 4 },
  field: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: { color: "#fff", fontWeight: "600" },
});
