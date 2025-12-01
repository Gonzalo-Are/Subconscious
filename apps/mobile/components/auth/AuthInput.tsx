import { Text, TextInput, View } from "react-native";

interface AuthInputProps {
  label: string;
  error?: string;
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad" | "number-pad";
  className?: string;
}

export function AuthInput({
  label,
  error,
  className,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  autoCapitalize,
  keyboardType,
}: AuthInputProps) {
  return (
    <View className="mb-4">
      <Text className="text-neutral-900 font-medium mb-2">{label}</Text>
      <TextInput
        className={`bg-white border rounded-xl p-4 text-neutral-900 ${
          error ? "border-red-500" : "border-neutral-200"
        } ${className ?? ""}`}
        placeholderTextColor="#9ca3af"
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
      />
      {error && <Text className="text-red-500 text-sm mt-1">{error}</Text>}
    </View>
  );
}
