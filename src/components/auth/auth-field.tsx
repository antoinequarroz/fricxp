import { Text, TextInput, View } from "react-native";
import { theme } from "../../lib/theme";

export function AuthField({
  label,
  error,
  ...props
}: React.ComponentProps<typeof TextInput> & { label: string; error?: string }) {
  return (
    <View className="gap-2">
      <Text className="text-sm font-bold text-nuit-900">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={theme.brume[600]}
        className="min-h-12 rounded-lg border border-brume-200 bg-white px-4 py-3 text-base text-nuit-900"
        {...props}
      />
      {error ? (
        <Text accessibilityRole="alert" className="text-sm text-xp-700">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
