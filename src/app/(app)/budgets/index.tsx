import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useMutation, useQuery } from "convex/react";
import { useTranslation } from "react-i18next";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import {
  FinanceEmpty,
  FinanceError,
  FinanceLoading,
  FinanceScreen,
  PrimaryButton,
} from "../../../components/finance/finance-screen";
import { FinanceField } from "../../../components/finance/finance-field";
import {
  currentMonthKey,
  formatMinor,
} from "../../../components/finance/format";
import { ProgressCard } from "../../../components/finance/progress-card";
import { parseMontantMineur } from "../../../lib/money";

export default function BudgetsScreen() {
  const { t } = useTranslation();
  const mois = currentMonthKey();
  const budgets = useQuery(api.budgets.listerParMois, { mois });
  const categories = useQuery(api.categories.lister, {
    type: "depense",
    inclureMasquees: false,
  });
  const enregistrer = useMutation(api.budgets.enregistrer);
  const [form, setForm] = useState(false);
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState<Id<"categories"> | null>(null);
  const [error, setError] = useState<string>();
  const submit = async () => {
    const minor = parseMontantMineur(amount);
    if (!minor || !categoryId)
      return setError(t("finance.validation.required"));
    try {
      await enregistrer({
        categorieId: categoryId,
        mois,
        plafondMineur: minor,
      });
      setForm(false);
      setAmount("");
    } catch {
      setError(t("finance.common.writeError"));
    }
  };
  return (
    <FinanceScreen
      title={t("finance.budgets.title")}
      action={
        <PrimaryButton
          label={t("finance.budgets.add")}
          onPress={() => setForm(!form)}
        />
      }
    >
      {form ? (
        <View className="gap-4 rounded-xl bg-brume-100 p-4">
          <FinanceField
            label={t("finance.fields.limit")}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
          <View className="flex-row flex-wrap gap-2">
            {categories?.map((category) => (
              <Pressable
                key={category._id}
                accessibilityRole="radio"
                accessibilityState={{ checked: categoryId === category._id }}
                onPress={() => setCategoryId(category._id)}
                className={`rounded-full px-4 py-2 ${categoryId === category._id ? "bg-menthe-700" : "bg-white"}`}
              >
                <Text
                  className={
                    categoryId === category._id ? "text-white" : "text-nuit-900"
                  }
                >
                  {category.nom}
                </Text>
              </Pressable>
            ))}
          </View>
          {error ? <FinanceError message={error} /> : null}
          <PrimaryButton label={t("finance.common.save")} onPress={submit} />
        </View>
      ) : null}
      {budgets === undefined ? (
        <FinanceLoading />
      ) : budgets.length === 0 ? (
        <FinanceEmpty
          title={t("finance.budgets.emptyTitle")}
          body={t("finance.budgets.emptyBody")}
        />
      ) : (
        <View className="gap-3">
          {budgets.map((budget) => (
            <ProgressCard
              key={budget._id}
              title={
                categories?.find((c) => c._id === budget.categorieId)?.nom ??
                mois
              }
              current={formatMinor(budget.progression.spentMinor)}
              target={formatMinor(budget.plafondMineur)}
              ratio={budget.progression.ratio}
              detail={t(
                `finance.budgets.threshold.${budget.progression.threshold}`,
                { percentage: budget.progression.percentage },
              )}
            />
          ))}
        </View>
      )}
    </FinanceScreen>
  );
}
