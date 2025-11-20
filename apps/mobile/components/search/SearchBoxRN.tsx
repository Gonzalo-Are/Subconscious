import { useTheme } from "@/components/Themed";
import { connectSearchBox } from "react-instantsearch-core";
import { TextInput } from "react-native";

export const SearchBoxRN = connectSearchBox(function SearchBoxBase({
  currentRefinement,
  refine,
  autoFocus,
  inputRef,
}: {
  currentRefinement: string;
  refine: (value: string) => void;
  autoFocus?: boolean;
  inputRef?: React.RefObject<TextInput>;
}) {
  const { colors } = useTheme();
  return (
    <TextInput
      ref={inputRef}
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
      autoFocus={!!autoFocus}
    />
  );
});
