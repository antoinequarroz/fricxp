import { ActivityIndicator, Pressable, Text } from "react-native";

export function AuthButton({
  label,
  loading = false,
  onPress,
}: {
  label: string;
  loading?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: loading }}
      disabled={loading}
      onPress={onPress}
      className="min-h-12 flex-row items-center justify-center gap-2 rounded-lg bg-menthe-700 px-5 py-3 active:bg-menthe-900 disabled:opacity-60"
    >
      {loading ? <ActivityIndicator color="white" /> : null}
      <Text className="text-base font-bold text-white">{label}</Text>
    </Pressable>
  );
}
