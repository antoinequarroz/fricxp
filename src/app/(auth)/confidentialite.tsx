import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { AuthLink } from "../../components/auth/auth-link";
import { AuthShell } from "../../components/auth/auth-shell";

export default function Confidentialite() {
  const { t } = useTranslation();
  return (
    <AuthShell
      title={t("auth.confidentialite.titre")}
      description={t("auth.confidentialite.description")}
    >
      <View className="gap-4 rounded-lg bg-brume-100 p-4">
        <Text className="text-sm leading-6 text-nuit-900">
          {t("auth.confidentialite.resume")}
        </Text>
        <AuthLink
          href="/(auth)/inscription"
          label={t("auth.confidentialite.retour")}
        />
      </View>
    </AuthShell>
  );
}
