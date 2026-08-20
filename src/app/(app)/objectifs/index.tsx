import { useState } from "react";
import { Text, View } from "react-native";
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
import { ProgressCard } from "../../../components/finance/progress-card";
import { parseMontantMineur } from "../../../lib/money";

export default function ObjectifsScreen() {
  const { t } = useTranslation();
  const objectifs = useQuery(api.objectifs.lister, {});
  const creer = useMutation(api.objectifs.creer);
  const [form, setForm] = useState(false);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [initial, setInitial] = useState("0");
  const [error, setError] = useState<string>();
  const submit = async () => {
    const cible = parseMontantMineur(target);
    const depart = parseMontantMineur(initial);
    if (!name.trim() || !cible || depart === null)
      return setError(t("finance.validation.required"));
    try {
      await creer({
        nom: name,
        cibleMineure: cible,
        montantInitialMineur: depart,
      });
      setForm(false);
      setName("");
      setTarget("");
      setInitial("0");
    } catch {
      setError(t("finance.objectifs.limitError"));
    }
  };
  return (
    <FinanceScreen
      title={t("finance.objectifs.title")}
      action={
        <PrimaryButton
          label={t("finance.objectifs.add")}
          onPress={() => setForm(!form)}
        />
      }
    >
      {form ? (
        <View className="gap-4 rounded-xl bg-brume-100 p-4">
          <FinanceField
            label={t("finance.fields.name")}
            value={name}
            onChangeText={setName}
          />
          <FinanceField
            label={t("finance.fields.target")}
            value={target}
            onChangeText={setTarget}
            keyboardType="decimal-pad"
          />
          <FinanceField
            label={t("finance.fields.initial")}
            value={initial}
            onChangeText={setInitial}
            keyboardType="decimal-pad"
          />
          {error ? <FinanceError message={error} /> : null}
          <PrimaryButton label={t("finance.common.save")} onPress={submit} />
        </View>
      ) : null}
      {objectifs === undefined ? (
        <FinanceLoading />
      ) : objectifs.length === 0 ? (
        <FinanceEmpty
          title={t("finance.objectifs.emptyTitle")}
          body={t("finance.objectifs.emptyBody")}
        />
      ) : (
        <View className="gap-3">
          {objectifs.map((goal) => (
            <ProgressCard
              key={goal._id}
              title={goal.nom}
              current={formatMinor(goal.montantAtteintMineur)}
              target={formatMinor(goal.cibleMineure)}
              ratio={goal.montantAtteintMineur / goal.cibleMineure}
              detail={t(`finance.objectifs.status.${goal.statut}`)}
            />
          ))}
        </View>
      )}
      <Text className="text-sm text-brume-600">
        {t("finance.objectifs.positive")}
      </Text>
    </FinanceScreen>
  );
}
