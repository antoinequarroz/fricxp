import { useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { AuthButton } from "../../components/auth/auth-button";
import { AuthLink } from "../../components/auth/auth-link";
import { AuthShell } from "../../components/auth/auth-shell";
import { authClient } from "../../lib/auth-client";
import { authErrorKey } from "../../lib/auth-validation";

export default function Verification() {
  const { t } = useTranslation();
  const { email } = useLocalSearchParams<{ email?: string }>();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();

  async function resend() {
    if (!email) return;
    setLoading(true);
    setError(undefined);
    const result = await authClient.sendVerificationEmail({
      email,
      callbackURL: "/",
    });
    setLoading(false);
    if (result.error) return setError(t(authErrorKey(result.error)));
    setMessage(t("auth.verification.renvoye"));
  }

  return (
    <AuthShell
      title={t("auth.verification.titre")}
      description={t("auth.verification.description", {
        email: email ?? t("auth.verification.tonAdresse"),
      })}
    >
      <View className="gap-4">
        {message ? (
          <Text
            accessibilityRole="alert"
            className="rounded-lg bg-menthe-100 p-4 text-sm text-menthe-700"
          >
            {message}
          </Text>
        ) : null}
        {error ? (
          <Text accessibilityRole="alert" className="text-sm text-xp-700">
            {error}
          </Text>
        ) : null}
        {email ? (
          <AuthButton
            label={t("auth.verification.renvoyer")}
            loading={loading}
            onPress={resend}
          />
        ) : null}
        <AuthLink href="/(auth)/connexion" label={t("auth.retourConnexion")} />
      </View>
    </AuthShell>
  );
}
