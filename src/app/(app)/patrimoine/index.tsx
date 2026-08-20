import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useMutation, useQuery } from "convex/react";
import { useTranslation } from "react-i18next";
import { api } from "../../../../convex/_generated/api";
import {
  FinanceEmpty,
  FinanceError,
  FinanceLoading,
  FinanceScreen,
  PrimaryButton,
} from "../../../components/finance/finance-screen";
import { FinanceField } from "../../../components/finance/finance-field";
import { formatMinor } from "../../../components/finance/format";
import { parseMontantMineur } from "../../../lib/money";

export default function PatrimoineScreen() {
  const { t } = useTranslation();
  const summary = useQuery(api.patrimoine.obtenirSynthese, {});
  const save = useMutation(api.patrimoine.enregistrerPoste);
  const [form, setForm] = useState(false);
  const [type, setType] = useState<"actif" | "dette">("actif");
  const [category, setCategory] = useState("");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string>();
  const submit = async () => {
    const minor = parseMontantMineur(amount);
    if (!category.trim() || !label.trim() || minor === null)
      return setError(t("finance.validation.required"));
    try {
      await save({
        type,
        categorie: category,
        libelle: label,
        valeurMineure: minor,
      });
      setForm(false);
      setCategory("");
      setLabel("");
      setAmount("");
    } catch {
      setError(t("finance.common.writeError"));
    }
  };
  return (
    <FinanceScreen
      title={t("finance.patrimoine.title")}
      action={
        <PrimaryButton
          label={t("finance.patrimoine.add")}
          onPress={() => setForm(!form)}
        />
      }
    >
      {summary ? (
        <View className="gap-2 rounded-xl bg-nuit-900 p-5">
          <Text className="text-sm font-semibold text-nuit-100">
            {t("finance.patrimoine.net")}
          </Text>
          <Text className="text-3xl font-black text-white">
            {formatMinor(summary.patrimoineNetMineur, summary.devise)}
          </Text>
          <Text className="text-sm text-nuit-100">
            {t("finance.patrimoine.summary", {
              assets: formatMinor(summary.totalActifsMineur),
              debts: formatMinor(summary.totalDettesMineur),
            })}
          </Text>
        </View>
      ) : null}
      {form ? (
        <View className="gap-4 rounded-xl bg-brume-100 p-4">
          <View className="flex-row gap-2">
            {(["actif", "dette"] as const).map((value) => (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ checked: type === value }}
                onPress={() => setType(value)}
                className={`flex-1 rounded-lg p-3 ${type === value ? "bg-nuit-900" : "bg-white"}`}
              >
                <Text
                  className={`text-center font-bold ${type === value ? "text-white" : "text-nuit-900"}`}
                >
                  {t(`finance.patrimoine.${value}`)}
                </Text>
              </Pressable>
            ))}
          </View>
          <FinanceField
            label={t("finance.fields.category")}
            value={category}
            onChangeText={setCategory}
          />
          <FinanceField
            label={t("finance.fields.label")}
            value={label}
            onChangeText={setLabel}
          />
          <FinanceField
            label={t("finance.fields.value")}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
          {error ? <FinanceError message={error} /> : null}
          <PrimaryButton label={t("finance.common.save")} onPress={submit} />
        </View>
      ) : null}
      {summary === undefined ? (
        <FinanceLoading />
      ) : summary.postes.length === 0 ? (
        <FinanceEmpty
          title={t("finance.patrimoine.emptyTitle")}
          body={t("finance.patrimoine.emptyBody")}
        />
      ) : (
        <View className="gap-3">
          {summary.postes.map((item) => (
            <View
              key={item._id}
              className="flex-row justify-between rounded-xl bg-white p-4"
            >
              <View>
                <Text className="font-bold text-nuit-900">{item.libelle}</Text>
                <Text className="text-sm text-brume-600">
                  {item.categorie} · {t(`finance.patrimoine.${item.type}`)}
                </Text>
              </View>
              <Text className="font-black text-nuit-900">
                {formatMinor(item.valeurMineure, summary.devise)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </FinanceScreen>
  );
}
