import { View } from "react-native";
import { pourcentageProgression } from "./format";

export function ProgressBar({
  actuel,
  cible,
  label,
}: {
  actuel: number;
  cible: number;
  label: string;
}) {
  const pourcentage = pourcentageProgression(actuel, cible);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: pourcentage }}
      className="h-3 overflow-hidden rounded-full bg-brume-200"
    >
      <View
        className="h-full rounded-full bg-menthe-500"
        style={{ width: `${pourcentage}%` }}
      />
    </View>
  );
}
