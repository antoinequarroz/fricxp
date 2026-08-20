import type { KeyboardTypeOptions } from "react-native";
import { Text, TextInput, View } from "react-native";

export function FinanceField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  keyboardType = "default",
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
}) {
  return (
    <View className="gap-2">
      <Text className="font-semibold text-nuit-900">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        keyboardType={keyboardType}
        className="min-h-12 rounded-lg border border-brume-200 bg-white px-4 py-3 text-base text-nuit-900"
      />
      {error ? (
        <Text
          accessibilityRole="alert"
          className="text-sm font-semibold text-xp-700"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}
