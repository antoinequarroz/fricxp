import { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { AuthButton } from "../../components/auth/auth-button";
import { AuthField } from "../../components/auth/auth-field";
import { AuthLink } from "../../components/auth/auth-link";
import { AuthShell } from "../../components/auth/auth-shell";
import { authClient } from "../../lib/auth-client";
import { authErrorKey, validateEmail } from "../../lib/auth-validation";

export default function Recuperation() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState<string>();
  const [requestError, setRequestError] = useState<string>();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit() {
    const error = validateEmail(email).email;
    setFieldError(error);
    setRequestError(undefined);
    if (error) return;
    setLoading(true);
    const result = await authClient.requestPasswordReset({
      email: email.trim(),
      redirectTo: "/reinitialisation",
    });
    setLoading(false);
    if (result.error) return setRequestError(t(authErrorKey(result.error)));
    setSent(true);
  }

  return (
    <AuthShell
      title={t("auth.recuperation.titre")}
      description={t("auth.recuperation.description")}
    >
      <View className="gap-4">
        {sent ? (
          <Text
            accessibilityRole="alert"
            className="rounded-lg bg-menthe-100 p-4 text-sm leading-5 text-menthe-700"
          >
            {t("auth.recuperation.confirme")}
          </Text>
        ) : (
          <>
            <AuthField
              label={t("auth.email")}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={fieldError ? t(fieldError) : undefined}
            />
            {requestError ? (
              <Text accessibilityRole="alert" className="text-sm text-xp-700">
                {requestError}
              </Text>
            ) : null}
            <AuthButton
              label={t("auth.recuperation.action")}
              loading={loading}
              onPress={submit}
            />
          </>
        )}
        <AuthLink href="/(auth)/connexion" label={t("auth.retourConnexion")} />
      </View>
    </AuthShell>
  );
}
