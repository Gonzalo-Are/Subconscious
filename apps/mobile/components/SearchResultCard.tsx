// apps/mobile/app/tabs/components/SearchResultCard.tsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useThemeColor } from "@/components/Themed";

type Props = {
  id: string;
  name: string;
  category?: string;
  price?: number | null;
  logo?: string | null;
  onAdd: (payload: { name: string; price?: number | null }) => void;
};

export default function SearchResultCard({ id, name, category, price, logo, onAdd }: Props) {
  const bg = useThemeColor({}, "background");
  const border = useThemeColor({}, "border");
  const text = useThemeColor({}, "text");
  return (
    <View style={[styles.container, { backgroundColor: bg, borderColor: border }]}>
      <View style={styles.left}>
        {logo ? (
          <Image source={{ uri: logo }} style={styles.logo} />
        ) : (
          <View style={[styles.logoPlaceholder, { backgroundColor: border }]}>
            <Text style={{ color: text, fontWeight: "700" }}>{name.charAt(0)}</Text>
          </View>
        )}
      </View>
      <View style={styles.mid}>
        <Text style={[styles.name, { color: text }]}>{name}</Text>
        {category ? <Text style={styles.meta}>{category}</Text> : null}
      </View>
      <View style={styles.right}>
        {price != null ? <Text style={styles.price}>${price.toFixed(2)}</Text> : null}
        <TouchableOpacity onPress={() => onAdd({ name, price })} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  left: { marginRight: 12 },
  logo: { width: 44, height: 44, borderRadius: 8 },
  logoPlaceholder: { width: 44, height: 44, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  mid: { flex: 1 },
  name: { fontSize: 16, fontWeight: "600" },
  meta: { fontSize: 12, color: "#666", marginTop: 4 },
  right: { alignItems: "flex-end", justifyContent: "center" },
  price: { fontSize: 14, marginBottom: 6 },
  addBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#047857", // will be overridden by theme if you want; keep simple for now
  },
  addBtnText: { color: "#fff", fontWeight: "700" },
});
