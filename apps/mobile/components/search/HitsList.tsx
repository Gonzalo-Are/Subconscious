import { HitItem } from "@/components/search/HitItem";
import type { SubscriptionHit } from "@/types/search";
import type React from "react";
import { connectHits } from "react-instantsearch-core";
import { FlatList } from "react-native";

interface HitsBaseProps {
  hits: SubscriptionHit[];
}

function getHitKey(hit: SubscriptionHit, index: number): string {
  const candidate = hit as unknown as { objectID?: string; id?: string };
  if (typeof candidate.objectID === "string") {
    return candidate.objectID;
  }
  if (typeof candidate.id === "string") {
    return candidate.id;
  }
  return String(index);
}

export const HitsList = connectHits(function HitsBase({ hits }: HitsBaseProps): React.ReactElement {
  return (
    <FlatList
      data={hits}
      keyExtractor={getHitKey}
      renderItem={({ item }) => <HitItem hit={item} />}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerClassName="pb-32"
    />
  );
});
