import { HitItem } from "@/components/search/HitItem";
import type { SubscriptionHit } from "@/types/search";
import { connectHits } from "react-instantsearch-core";
import { FlatList } from "react-native";

export const HitsList = connectHits(function HitsBase({ hits }: { hits: SubscriptionHit[] }) {
  return (
    <FlatList
      data={hits}
      keyExtractor={(item, index) => {
        const objectID = (item as unknown as { objectID?: string }).objectID;
        const id = (item as unknown as { id?: string }).id;
        if (typeof objectID === "string") return objectID;
        if (typeof id === "string") return id;
        return String(index);
      }}
      renderItem={({ item }) => <HitItem hit={item} />}
      keyboardShouldPersistTaps="handled"
    />
  );
});
