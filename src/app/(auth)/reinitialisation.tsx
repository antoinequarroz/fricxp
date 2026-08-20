import { useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { AuthButton } from "../../components/auth/auth-button";
import { AuthField } from "../../components/auth/auth-field";
import { AuthLink } from "../../components/auth/auth-link";
import { AuthShell } from "../../components/auth/auth-shell";
import { authClient } from "../../lib/auth-client";
import { authErrorKey, validatePassword } from "../../lib/auth-validation";

export default function Reinitialisation() {
  const { t } = useTranslation();
  const { token } = useLocalSearchParams<{ token?: string }>();
  const [password, setPassword] = useState("");
  const [fieldError, setFieldError] = useState<string>();
  const [requestError, setRequestError] = useState<string>();
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit() {
    const error = validatePassword(password).password;
    setFieldError(error);
    setRequestError(undefined);
    if (error || !token) return;
    setLoading(true);
    const result = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    setLoading(false);
    if (result.error) return setRequestError(t(authErrorKey(result.error)));
    setPassword("");
    setDone(true);
  }

  return (
    <AuthShell
      title={t("auth.reinitialisation.titre")}
      description={t("auth.reinitialisation.description")}
    >
      <View className="gap-4">
        {!token ? (
          <Text accessibilityRole="alert" className="text-sm text-xp-700">
            {t("auth.reinitialisation.lienInvalide")}
          </Text>
        ) : done ? (
          <Text
            accessibilityRole="alert"
            className="rounded-lg bg-menthe-100 p-4 text-sm text-menthe-700"
          >
            {t("auth.reinitialisation.confirme")}
          </Text>
        ) : (
          <>
            <AuthField
              label={t("auth.reinitialisation.nouveauMotDePasse")}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="new-password"
              error={fieldError ? t(fieldError) : undefined}
            />
            {requestError ? (
              <Text accessibilityRole="alert" className="text-sm text-xp-700">
                {requestError}
              </Text>
            ) : null}
            <AuthButton
              label={t("auth.reinitialisation.action")}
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
