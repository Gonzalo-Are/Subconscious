import { StyleSheet, TextInput, TouchableOpacity } from "react-native";

import { Text, View, useTheme } from "@/components/Themed";

export default function HomeScreen() {
  const { colors, tokens } = useTheme();
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Home</Text>

      <TextInput
        style={[
          styles.input,
          {
            borderColor: colors.border,
            color: colors.text,
          },
        ]}
        placeholder="Search or type subscription name"
        placeholderTextColor={colors.textMuted}
      />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>New Subscription</Text>
        <TextInput
          style={[styles.field, { borderColor: colors.border, color: colors.text }]}
          placeholder="Name (e.g., Spotify)"
          placeholderTextColor={colors.textMuted}
        />
        <TextInput
          style={[styles.field, { borderColor: colors.border, color: colors.text }]}
          placeholder="Amount (e.g., 9.99)"
          keyboardType="decimal-pad"
          placeholderTextColor={colors.textMuted}
        />
        <TextInput
          style={[styles.field, { borderColor: colors.border, color: colors.text }]}
          placeholder="Occurrence (e.g., Monthly)"
          placeholderTextColor={colors.textMuted}
        />
        <TextInput
          style={[styles.field, { borderColor: colors.border, color: colors.text }]}
          placeholder="Last charge date (YYYY-MM-DD)"
          placeholderTextColor={colors.textMuted}
        />
      </View>

      <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]}>
        <Text style={[styles.buttonText, { color: colors.primaryOn }]}>Add Subscription</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { fontSize: 22, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: "500", marginBottom: 4 },
  field: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  button: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: { fontWeight: "600" },
});
