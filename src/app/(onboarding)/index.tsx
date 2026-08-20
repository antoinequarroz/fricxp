import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { useTranslation } from "react-i18next";
import { api } from "../../../convex/_generated/api";
import { AuthButton } from "../../components/auth/auth-button";
import { AuthField } from "../../components/auth/auth-field";
import { Chargement } from "../../components/etat";
import { OnboardingShell } from "../../components/onboarding-shell";
import {
  formatMontantSaisie,
  parseMontantMineur,
  validateMontant,
} from "../../lib/money";

type Rhythm = "mensuel" | "bimensuel" | "hebdomadaire" | "irregulier";
const rhythms: Rhythm[] = [
  "mensuel",
  "bimensuel",
  "hebdomadaire",
  "irregulier",
];

export default function Onboarding() {
  const { t } = useTranslation();
  const state = useQuery(api.onboarding.obtenirEtat);
  const saveStep = useMutation(api.onboarding.enregistrerEtape);
  const [step, setStep] = useState(1);
  const [rhythm, setRhythm] = useState<Rhythm>("mensuel");
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState("");
  const [savings, setSavings] = useState("");
  const [wealth, setWealth] = useState("");
  const [goal, setGoal] = useState("");
  const [goalAmount, setGoalAmount] = useState("");
  const [error, setError] = useState<string>();
  const [fieldError, setFieldError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!state || initialized) return;
    if (state.termine) return router.replace("/(app)");
    if (state.etape === 5) return router.replace("/(onboarding)/resultat");
    // Le formulaire crée ici son brouillon éditable une seule fois depuis la reprise Convex.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStep(Math.min(state.etape + 1, 5));
    if (state.rythmeRevenu) setRhythm(state.rythmeRevenu);
    setIncome(formatMontantSaisie(state.revenuNetMineur));
    setExpenses(formatMontantSaisie(state.depensesFixesMineures));
    setSavings(formatMontantSaisie(state.epargneActuelleMineure));
    setWealth(formatMontantSaisie(state.patrimoineActuelMineur));
    setGoal(state.objectifPrioritaire ?? "");
    setGoalAmount(formatMontantSaisie(state.objectifPrioritaireMineur));
    setInitialized(true);
  }, [initialized, state]);

  if (!state || !initialized) return <Chargement />;

  async function next(skipOptional = false) {
    setError(undefined);
    let validation: string | undefined;
    if (step === 2) validation = validateMontant(income);
    if (step === 3) validation = validateMontant(expenses);
    if (step === 4 && !skipOptional)
      validation =
        validateMontant(savings, { optional: true }) ??
        validateMontant(wealth, { optional: true });
    if (step === 5)
      validation = !goal.trim()
        ? "onboarding.validation.objectif"
        : validateMontant(goalAmount, { positive: true });
    setFieldError(validation);
    if (validation) return;

    const args =
      step === 1
        ? { etape: 1, majeurConfirme: true, rythmeRevenu: rhythm }
        : step === 2
          ? { etape: 2, revenuNetMineur: parseMontantMineur(income)! }
          : step === 3
            ? { etape: 3, depensesFixesMineures: parseMontantMineur(expenses)! }
            : step === 4
              ? {
                  etape: 4,
                  ...(!skipOptional && savings.trim()
                    ? { epargneActuelleMineure: parseMontantMineur(savings)! }
                    : {}),
                  ...(!skipOptional && wealth.trim()
                    ? { patrimoineActuelMineur: parseMontantMineur(wealth)! }
                    : {}),
                }
              : {
                  etape: 5,
                  objectifPrioritaire: goal.trim(),
                  objectifPrioritaireMineur: parseMontantMineur(goalAmount)!,
                };
    setSaving(true);
    try {
      await saveStep(args);
      if (step === 5) router.replace("/(onboarding)/resultat");
      else setStep((current) => current + 1);
    } catch {
      setError(t("onboarding.erreur"));
    } finally {
      setSaving(false);
    }
  }

  const titles = [
    "onboarding.etapes.devise.titre",
    "onboarding.etapes.revenu.titre",
    "onboarding.etapes.depenses.titre",
    "onboarding.etapes.patrimoine.titre",
    "onboarding.etapes.objectif.titre",
  ];
  return (
    <OnboardingShell step={step}>
      <View className="gap-2">
        <Text className="text-3xl font-black text-nuit-900">
          {t(titles[step - 1])}
        </Text>
        <Text className="text-base leading-6 text-brume-600">
          {t(
            `onboarding.etapes.${["devise", "revenu", "depenses", "patrimoine", "objectif"][step - 1]}.description`,
          )}
        </Text>
      </View>
      <View className="gap-4">
        {step === 1 ? (
          <>
            <View className="rounded-lg border border-brume-200 bg-white p-4">
              <Text className="text-sm font-bold text-nuit-900">
                {t("onboarding.devise")}
              </Text>
              <Text className="mt-1 text-base text-brume-600">
                {t("onboarding.chf")}
              </Text>
            </View>
            <Text className="text-sm font-bold text-nuit-900">
              {t("onboarding.rythme")}
            </Text>
            <View className="gap-2">
              {rhythms.map((item) => (
                <Pressable
                  key={item}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: rhythm === item }}
                  onPress={() => setRhythm(item)}
                  className={`rounded-lg border p-4 ${rhythm === item ? "border-menthe-700 bg-menthe-100" : "border-brume-200 bg-white"}`}
                >
                  <Text className="font-semibold text-nuit-900">
                    {t(`onboarding.rythmes.${item}`)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}
        {step === 2 ? (
          <AuthField
            label={t("onboarding.revenu")}
            value={income}
            onChangeText={setIncome}
            keyboardType="decimal-pad"
            placeholder={t("onboarding.exempleMontant")}
            error={fieldError ? t(fieldError) : undefined}
          />
        ) : null}
        {step === 3 ? (
          <AuthField
            label={t("onboarding.depenses")}
            value={expenses}
            onChangeText={setExpenses}
            keyboardType="decimal-pad"
            placeholder={t("onboarding.exempleMontant")}
            error={fieldError ? t(fieldError) : undefined}
          />
        ) : null}
        {step === 4 ? (
          <>
            <AuthField
              label={t("onboarding.epargne")}
              value={savings}
              onChangeText={setSavings}
              keyboardType="decimal-pad"
              placeholder={t("onboarding.facultatif")}
              error={fieldError ? t(fieldError) : undefined}
            />
            <AuthField
              label={t("onboarding.patrimoine")}
              value={wealth}
              onChangeText={setWealth}
              keyboardType="decimal-pad"
              placeholder={t("onboarding.facultatif")}
            />
          </>
        ) : null}
        {step === 5 ? (
          <>
            <AuthField
              label={t("onboarding.objectif")}
              value={goal}
              onChangeText={setGoal}
              placeholder={t("onboarding.exempleObjectif")}
              error={
                fieldError === "onboarding.validation.objectif"
                  ? t(fieldError)
                  : undefined
              }
            />
            <AuthField
              label={t("onboarding.cible")}
              value={goalAmount}
              onChangeText={setGoalAmount}
              keyboardType="decimal-pad"
              placeholder={t("onboarding.exempleMontant")}
              error={
                fieldError && fieldError !== "onboarding.validation.objectif"
                  ? t(fieldError)
                  : undefined
              }
            />
          </>
        ) : null}
        <Text className="rounded-lg bg-brume-100 p-3 text-sm leading-5 text-brume-600">
          {t("onboarding.donneesFictives")}
        </Text>
        {error ? (
          <Text accessibilityRole="alert" className="text-sm text-xp-700">
            {error}
          </Text>
        ) : null}
        <AuthButton
          label={t(step === 5 ? "onboarding.terminer" : "onboarding.continuer")}
          loading={saving}
          onPress={() => next()}
        />
        {step === 4 ? (
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={() => next(true)}
          >
            <Text className="py-2 text-center text-sm font-bold text-menthe-700">
              {t("onboarding.passer")}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </OnboardingShell>
  );
}
