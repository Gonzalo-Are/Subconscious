import { useTheme } from "@/components/Themed";
import { connectSearchBox } from "react-instantsearch-core";
import { TextInput } from "react-native";

export const SearchBoxRN = connectSearchBox(function SearchBoxBase({
  currentRefinement,
  refine,
}: { currentRefinement: string; refine: (value: string) => void }) {
  const { colors } = useTheme();
  return (
    <TextInput
      style={{
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 4,
        borderColor: colors.border,
        color: colors.text,
      }}
      placeholder="Search subscriptions"
      placeholderTextColor={colors.textMuted}
      value={currentRefinement}
      onChangeText={refine}
      autoCorrect={false}
      autoCapitalize="none"
      clearButtonMode="while-editing"
    />
  );
});
