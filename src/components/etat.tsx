import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

// Les quatre états d'une interface. Aucun écran n'est fini sans eux.
// Sur mobile il y en a un cinquième : hors ligne.

export function Chargement() {
  const { t } = useTranslation();
  return (
    <View className="flex-1 items-center justify-center gap-3">
      <ActivityIndicator />
      <Text className="text-brume-600">{t("etats.chargement")}</Text>
    </View>
  );
}

export function Vide() {
  const { t } = useTranslation();
  return (
    <View className="flex-1 items-center justify-center gap-2 px-8">
      <Text className="text-lg text-nuit-900">{t("etats.vide.titre")}</Text>
      <Text className="text-center text-brume-600">
        {t("etats.vide.corps")}
      </Text>
    </View>
  );
}

export function Erreur({ onReessayer }: { onReessayer?: () => void }) {
  const { t } = useTranslation();
  return (
    <View className="flex-1 items-center justify-center gap-3 px-8">
      <Text className="text-lg text-nuit-900">{t("etats.erreur.titre")}</Text>
      <Text className="text-center text-brume-600">
        {t("etats.erreur.corps")}
      </Text>
      {onReessayer && (
        // Un état d'erreur dit ce qui a échoué ET ce qu'on peut faire ensuite.
        <Pressable
          accessibilityRole="button"
          className="rounded bg-menthe-700 px-5 py-3"
          onPress={onReessayer}
        >
          <Text className="text-white">{t("etats.erreur.reessayer")}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function HorsLigne() {
  const { t } = useTranslation();
  return (
    <View className="bg-brume-100 px-4 py-2">
      <Text className="text-sm text-brume-600">
        {t("etats.horsLigne.titre")}
      </Text>
    </View>
  );
}

export function Interdit() {
  const { t } = useTranslation();
  return (
    <View className="flex-1 items-center justify-center gap-2 px-8">
      <Text className="text-lg font-bold text-nuit-900">
        {t("etats.interdit.titre")}
      </Text>
      <Text className="text-center text-brume-600">
        {t("etats.interdit.corps")}
      </Text>
    </View>
  );
}
