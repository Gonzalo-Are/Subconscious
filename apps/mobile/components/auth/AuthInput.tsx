import { Text, TextInput, type TextInputProps, View } from "react-native";

interface AuthInputProps extends TextInputProps {
  label: string;
  error?: string;
}

export function AuthInput({ label, error, className, ...props }: AuthInputProps) {
  return (
    <View className="mb-4">
      <Text className="text-neutral-900 font-medium mb-2">{label}</Text>
      <TextInput
        className={`bg-white border rounded-xl p-4 text-neutral-900 ${
          error ? "border-red-500" : "border-neutral-200"
        } ${className}`}
        placeholderTextColor="#9ca3af"
        {...props}
      />
      {error && <Text className="text-red-500 text-sm mt-1">{error}</Text>}
    </View>
  );
}
