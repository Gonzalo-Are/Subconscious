import React, { useEffect, useState } from "react";
import { Modal, View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from "react-native";

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  existingSubs: any[];
  initialData?: any | null;
  saving?: boolean;
};

export default function EditSubscriptionModal({
  visible,
  onClose,
  onSave,
  existingSubs,
  initialData,
  saving,
}: Props) {
  const [form, setForm] = useState({
    id: null,
    name: "",
    merchant: "",
    price: "",
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        id: initialData.id ?? null,
        name: initialData.name ?? "",
        merchant: initialData.merchant ?? "",
        price: initialData.price ?? "",
      });
    } else {
      setForm({ id: null, name: "", merchant: "", price: "" });
    }
  }, [initialData, visible]);

  const handleSave = () => {
    if (!form.name.trim() || !form.merchant.trim()) {
      Alert.alert("Missing info", "Please fill in both name and merchant.");
      return;
    }

    // Prevent duplicate subscription names (case-insensitive)
    const duplicate = existingSubs.find(
      (s) =>
        s.name.toLowerCase() === form.name.toLowerCase() &&
        s.id !== form.id
    );

    if (duplicate) {
      Alert.alert("Duplicate", "A subscription with that name already exists.");
      return;
    }

    onSave(form);
  };

  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.4)",
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        <View
          style={{
            backgroundColor: "#fff",
            width: "100%",
            borderRadius: 10,
            padding: 20,
          }}
        >
          <Text style={{ fontSize: 20, fontWeight: "700", marginBottom: 16 }}>
            {form.id ? "Edit Subscription" : "Add Subscription"}
          </Text>

          <TextInput
            placeholder="Name"
            value={form.name}
            onChangeText={(text) => setForm({ ...form, name: text })}
            style={{
              borderWidth: 1,
              borderColor: "#e5e7eb",
              borderRadius: 8,
              padding: 10,
              marginBottom: 12,
            }}
          />

          <TextInput
            placeholder="Merchant"
            value={form.merchant}
            onChangeText={(text) => setForm({ ...form, merchant: text })}
            style={{
              borderWidth: 1,
              borderColor: "#e5e7eb",
              borderRadius: 8,
              padding: 10,
              marginBottom: 12,
            }}
          />

          <TextInput
            placeholder="Price (optional)"
            value={form.price}
            onChangeText={(text) => setForm({ ...form, price: text })}
            keyboardType="numeric"
            style={{
              borderWidth: 1,
              borderColor: "#e5e7eb",
              borderRadius: 8,
              padding: 10,
              marginBottom: 20,
            }}
          />

          <View
            style={{
              flexDirection: "row",
              justifyContent: "flex-end",
            }}
          >
            <TouchableOpacity
              onPress={onClose}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 16,
                backgroundColor: "#e5e7eb",
                borderRadius: 8,
                marginRight: 10,
              }}
              disabled={saving}
            >
              <Text>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSave}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 16,
                backgroundColor: "#2563eb",
                borderRadius: 8,
                flexDirection: "row",
                alignItems: "center",
              }}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={{ color: "#fff", fontWeight: "600" }}>
                  {form.id ? "Save Changes" : "Add"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
