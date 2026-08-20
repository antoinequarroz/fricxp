import { Text, View } from "react-native";

export function ProgressCard({
  title,
  current,
  target,
  detail,
  ratio,
}: {
  title: string;
  current: string;
  target: string;
  detail: string;
  ratio: number;
}) {
  const width = `${Math.min(100, Math.max(0, ratio * 100))}%` as `${number}%`;
  return (
    <View className="gap-3 rounded-xl border border-brume-200 bg-white p-5">
      <Text className="text-lg font-bold text-nuit-900">{title}</Text>
      <View className="flex-row justify-between gap-3">
        <Text className="font-semibold text-nuit-700">{current}</Text>
        <Text className="font-bold text-nuit-900">{target}</Text>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{
          min: 0,
          max: 100,
          now: Math.round(Math.min(1, ratio) * 100),
        }}
        className="h-3 overflow-hidden rounded-full bg-brume-200"
      >
        <View className="h-full rounded-full bg-menthe-500" style={{ width }} />
      </View>
      <Text className="text-sm text-brume-600">{detail}</Text>
    </View>
  );
}
