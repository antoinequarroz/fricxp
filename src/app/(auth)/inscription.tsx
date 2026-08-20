import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Link, router } from "expo-router";
import { useTranslation } from "react-i18next";
import { AuthButton } from "../../components/auth/auth-button";
import { AuthField } from "../../components/auth/auth-field";
import { AuthLink } from "../../components/auth/auth-link";
import { AuthShell } from "../../components/auth/auth-shell";
import { authClient } from "../../lib/auth-client";
import {
  authErrorKey,
  type AuthFieldErrors,
  validateSignUp,
} from "../../lib/auth-validation";

export default function Inscription() {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAdult, setIsAdult] = useState(false);
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [requestError, setRequestError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function submit() {
    const nextErrors = validateSignUp(name, email, password, isAdult);
    setErrors(nextErrors);
    setRequestError(undefined);
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    const result = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      callbackURL: "/",
    });
    setLoading(false);
    if (result.error) return setRequestError(t(authErrorKey(result.error)));
    router.replace({
      pathname: "/(auth)/verification",
      params: { email: email.trim() },
    });
  }

  return (
    <AuthShell
      title={t("auth.inscription.titre")}
      description={t("auth.inscription.description")}
    >
      <View className="gap-4">
        <AuthField
          label={t("auth.nom")}
          value={name}
          onChangeText={setName}
          autoComplete="name"
          error={errors.name ? t(errors.name) : undefined}
        />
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
          autoComplete="new-password"
          error={errors.password ? t(errors.password) : undefined}
        />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isAdult }}
          onPress={() => setIsAdult((value) => !value)}
          className="flex-row items-start gap-3 rounded-lg bg-brume-100 p-4"
        >
          <View
            className={
              isAdult
                ? "mt-0.5 h-5 w-5 items-center justify-center rounded-sm border border-menthe-700 bg-menthe-700"
                : "mt-0.5 h-5 w-5 items-center justify-center rounded-sm border border-brume-400 bg-white"
            }
          >
            {isAdult ? <Text className="font-bold text-white">✓</Text> : null}
          </View>
          <Text className="flex-1 text-sm leading-5 text-nuit-900">
            {t("auth.inscription.age")}
          </Text>
        </Pressable>
        {errors.age ? (
          <Text accessibilityRole="alert" className="text-sm text-xp-700">
            {t(errors.age)}
          </Text>
        ) : null}
        <Link href="/(auth)/confidentialite" asChild>
          <Text
            accessibilityRole="link"
            className="text-center text-sm font-bold text-menthe-700"
          >
            {t("auth.inscription.confidentialite")}
          </Text>
        </Link>
        {requestError ? (
          <Text accessibilityRole="alert" className="text-sm text-xp-700">
            {requestError}
          </Text>
        ) : null}
        <AuthButton
          label={t("auth.inscription.action")}
          loading={loading}
          onPress={submit}
        />
        <AuthLink
          href="/(auth)/connexion"
          label={t("auth.inscription.dejaCompte")}
        />
      </View>
    </AuthShell>
  );
}
