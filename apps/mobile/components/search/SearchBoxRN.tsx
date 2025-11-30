import type React from "react";
import { connectSearchBox } from "react-instantsearch-core";
import { TextInput, View } from "react-native";

interface SearchBoxBaseProps {
  currentRefinement: string;
  refine: (value: string) => void;
  autoFocus?: boolean;
  inputRef?: React.RefObject<TextInput>;
}

export const SearchBoxRN = connectSearchBox(function SearchBoxBase({
  currentRefinement,
  refine,
  autoFocus,
  inputRef,
}: SearchBoxBaseProps): React.ReactElement {
  return (
    <View className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-neutral-100 mb-4">
      <TextInput
        ref={inputRef}
        className="text-base text-neutral-900 p-0"
        placeholder="Search subscriptions"
        placeholderTextColor="#9ca3af"
        value={currentRefinement}
        onChangeText={refine}
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        autoFocus={!!autoFocus}
      />
    </View>
  );
});
