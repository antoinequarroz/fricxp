import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { useTranslation } from "react-i18next";
import { api } from "../../../../convex/_generated/api";
import { AuthButton } from "../../../components/auth/auth-button";
import { AuthField } from "../../../components/auth/auth-field";
import { Chargement } from "../../../components/etat";
import {
  formatMontantSaisie,
  parseMontantMineur,
  validateMontant,
} from "../../../lib/money";

type Rhythm = "mensuel" | "bimensuel" | "hebdomadaire" | "irregulier";
const rhythms: Rhythm[] = [
  "mensuel",
  "bimensuel",
  "hebdomadaire",
  "irregulier",
];

export default function ProfilFinancier() {
  const { t } = useTranslation();
  const profile = useQuery(api.profil.obtenirMonProfil);
  const currency = useQuery(api.profil.verifierChangementDevise);
  const update = useMutation(api.profil.mettreAJourHypotheses);
  const [rhythm, setRhythm] = useState<Rhythm>("mensuel");
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState("");
  const [savings, setSavings] = useState("");
  const [wealth, setWealth] = useState("");
  const [goal, setGoal] = useState("");
  const [goalAmount, setGoalAmount] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!profile || initialized) return;
    // Le profil serveur initialise une seule fois un brouillon local, sans écraser les saisies.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRhythm(profile.rythmeRevenu ?? "mensuel");
    setIncome(formatMontantSaisie(profile.revenuNetMineur));
    setExpenses(formatMontantSaisie(profile.depensesFixesMineures));
    setSavings(formatMontantSaisie(profile.epargneActuelleMineure));
    setWealth(formatMontantSaisie(profile.patrimoineActuelMineur));
    setGoal(profile.objectifPrioritaire ?? "");
    setGoalAmount(formatMontantSaisie(profile.objectifPrioritaireMineur));
    setInitialized(true);
  }, [initialized, profile]);

  if (!profile || !currency || !initialized) return <Chargement />;

  async function save() {
    const invalid =
      [income, expenses].some((value) => validateMontant(value)) ||
      [savings, wealth, goalAmount].some((value) =>
        validateMontant(value, { optional: true }),
      );
    if (invalid) return setError(t("finance.validation.montant"));
    setSaving(true);
    setError(undefined);
    setMessage(undefined);
    try {
      await update({
        rythmeRevenu: rhythm,
        revenuNetMineur: parseMontantMineur(income)!,
        depensesFixesMineures: parseMontantMineur(expenses)!,
        ...(savings.trim()
          ? { epargneActuelleMineure: parseMontantMineur(savings)! }
          : {}),
        ...(wealth.trim()
          ? { patrimoineActuelMineur: parseMontantMineur(wealth)! }
          : {}),
        ...(goal.trim() ? { objectifPrioritaire: goal.trim() } : {}),
        ...(goalAmount.trim()
          ? { objectifPrioritaireMineur: parseMontantMineur(goalAmount)! }
          : {}),
      });
      setMessage(t("profil.confirme"));
    } catch {
      setError(t("profil.erreur"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-brume-50">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-6 px-5 pb-10 pt-4"
      >
        <Pressable accessibilityRole="button" onPress={() => router.back()}>
          <Text className="font-bold text-menthe-700">
            {t("profil.retour")}
          </Text>
        </Pressable>
        <View className="gap-2">
          <Text className="text-3xl font-black text-nuit-900">
            {t("profil.titre")}
          </Text>
          <Text className="text-base leading-6 text-brume-600">
            {t("profil.description")}
          </Text>
        </View>
        <View className="gap-3">
          <Pressable onPress={() => router.push("/(app)/reglages/pro")} className="rounded-lg bg-nuit-900 px-4 py-4">
            <Text className="font-bold text-white">{t("abonnement.gerer")}</Text>
          </Pressable>
          <Pressable onPress={() => router.push("/(app)/reglages/confidentialite")} className="rounded-lg bg-brume-100 px-4 py-4">
            <Text className="font-bold text-nuit-900">{t("confidentialite.ouvrir")}</Text>
          </Pressable>
        </View>
        <View className="gap-3 rounded-lg bg-brume-100 p-4">
          <Text className="font-bold text-nuit-900">
            {t("profil.devise", { devise: currency.devise })}
          </Text>
          <Text className="text-sm leading-5 text-brume-600">
            {t(
              currency.historiquePresent
                ? "profil.deviseHistorique"
                : "profil.deviseSansHistorique",
            )}
          </Text>
          <Text className="text-sm font-semibold text-nuit-700">
            {t("profil.pasConversion")}
          </Text>
        </View>
        <View className="gap-4">
          <Text className="text-sm font-bold text-nuit-900">
            {t("onboarding.rythme")}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {rhythms.map((item) => (
              <Pressable
                key={item}
                onPress={() => setRhythm(item)}
                className={`rounded-lg border px-3 py-2 ${rhythm === item ? "border-menthe-700 bg-menthe-100" : "border-brume-200 bg-white"}`}
              >
                <Text className="font-semibold text-nuit-900">
                  {t(`onboarding.rythmes.${item}`)}
                </Text>
              </Pressable>
            ))}
          </View>
          <AuthField
            label={t("onboarding.revenu")}
            value={income}
            onChangeText={setIncome}
            keyboardType="decimal-pad"
          />
          <AuthField
            label={t("onboarding.depenses")}
            value={expenses}
            onChangeText={setExpenses}
            keyboardType="decimal-pad"
          />
          <AuthField
            label={t("onboarding.epargne")}
            value={savings}
            onChangeText={setSavings}
            keyboardType="decimal-pad"
            placeholder={t("profil.nonRenseigne")}
          />
          <AuthField
            label={t("onboarding.patrimoine")}
            value={wealth}
            onChangeText={setWealth}
            keyboardType="decimal-pad"
            placeholder={t("profil.nonRenseigne")}
          />
          <AuthField
            label={t("onboarding.objectif")}
            value={goal}
            onChangeText={setGoal}
            placeholder={t("profil.nonRenseigne")}
          />
          <AuthField
            label={t("onboarding.cible")}
            value={goalAmount}
            onChangeText={setGoalAmount}
            keyboardType="decimal-pad"
            placeholder={t("profil.nonRenseigne")}
          />
          {message ? (
            <Text
              accessibilityRole="alert"
              className="rounded-lg bg-menthe-100 p-3 text-sm text-menthe-700"
            >
              {message}
            </Text>
          ) : null}
          {error ? (
            <Text accessibilityRole="alert" className="text-sm text-xp-700">
              {error}
            </Text>
          ) : null}
          <AuthButton
            label={t("profil.enregistrer")}
            loading={saving}
            onPress={save}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
