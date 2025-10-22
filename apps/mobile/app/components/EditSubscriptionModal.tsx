import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";

export default function EditSubscriptionModal({
  visible,
  onClose,
  onSave,
  existingSubs = [],
  initialData = null,
  saving = false,
}: any) {
  const [form, setForm] = useState({ id: null, name: "", merchant: "", price: "" });

  useEffect(() => {
    if (initialData) setForm(initialData);
    else setForm({ id: null, name: "", merchant: "", price: "" });
  }, [initialData, visible]);

  const handleSave = () => {
    // duplicate check (same name + merchant, case-insensitive)
    const duplicate = existingSubs.find(
      (s: any) =>
        String(s.id) !== String(form.id) &&
        s.name.trim().toLowerCase() === form.name.trim().toLowerCase() &&
        s.merchant.trim().toLowerCase() === form.merchant.trim().toLowerCase()
    );
    if (duplicate) {
      Alert.alert(
        "Duplicate subscription",
        "Another subscription with the same name and merchant exists. Please confirm or change the details."
      );
      return;
    }

    if (!form.name.trim() || !form.merchant.trim()) {
      Alert.alert("Validation", "Name and merchant are required.");
      return;
    }

    onSave(form);
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#00000066" }}>
        <View style={{ width: "92%", backgroundColor: "#fff", padding: 16, borderRadius: 12 }}>
          <Text style={{ fontSize: 18, fontWeight: "700", marginBottom: 8 }}>Edit Subscription</Text>

          <TextInput
            placeholder="Name"
            value={form.name}
            onChangeText={(t) => setForm((p) => ({ ...p, name: t }))}
            style={{ borderWidth: 1, borderColor: "#e5e7eb", padding: 10, borderRadius: 6, marginBottom: 8 }}
          />

          <TextInput
            placeholder="Merchant"
            value={form.merchant}
            onChangeText={(t) => setForm((p) => ({ ...p, merchant: t }))}
            style={{ borderWidth: 1, borderColor: "#e5e7eb", padding: 10, borderRadius: 6, marginBottom: 8 }}
          />

          <TextInput
            placeholder="Price (optional)"
            value={form.price}
            onChangeText={(t) => setForm((p) => ({ ...p, price: t }))}
            keyboardType="numeric"
            style={{ borderWidth: 1, borderColor: "#e5e7eb", padding: 10, borderRadius: 6, marginBottom: 10 }}
          />

          <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
            <TouchableOpacity onPress={onClose} disabled={saving} style={{ marginRight: 12 }}>
              <Text style={{ color: "#6b7280" }}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSave}
              disabled={saving}
              style={{
                backgroundColor: saving ? "#9ca3af" : "#2563eb",
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 8,
              }}
            >
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={{ color: "#fff", fontWeight: "600" }}>Save</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
