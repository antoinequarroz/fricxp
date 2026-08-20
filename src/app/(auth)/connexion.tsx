import { useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { AuthButton } from "../../components/auth/auth-button";
import { AuthField } from "../../components/auth/auth-field";
import { AuthLink } from "../../components/auth/auth-link";
import { AuthShell } from "../../components/auth/auth-shell";
import { authClient } from "../../lib/auth-client";
import {
  authErrorKey,
  type AuthFieldErrors,
  validateSignIn,
} from "../../lib/auth-validation";

export default function Connexion() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [requestError, setRequestError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function submit() {
    const nextErrors = validateSignIn(email, password);
    setErrors(nextErrors);
    setRequestError(undefined);
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    const result = await authClient.signIn.email({
      email: email.trim(),
      password,
      callbackURL: "/",
    });
    setLoading(false);
    if (result.error) return setRequestError(t(authErrorKey(result.error)));
    router.replace("/(app)");
  }

  return (
    <AuthShell
      title={t("auth.connexion.titre")}
      description={t("auth.connexion.description")}
    >
      <View className="gap-4">
        <AuthField
          label={t("auth.email")}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={errors.email ? t(errors.email) : undefined}
        />
        <AuthField
          label={t("auth.motdepasse")}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          error={errors.password ? t(errors.password) : undefined}
        />
        {requestError ? (
          <Text accessibilityRole="alert" className="text-sm text-xp-700">
            {requestError}
          </Text>
        ) : null}
        <AuthButton
          label={t("auth.seConnecter")}
          loading={loading}
          onPress={submit}
        />
        <AuthLink
          href="/(auth)/recuperation"
          label={t("auth.connexion.motDePasseOublie")}
        />
        <AuthLink
          href="/(auth)/inscription"
          label={t("auth.connexion.creerCompte")}
        />
      </View>
    </AuthShell>
  );
}
