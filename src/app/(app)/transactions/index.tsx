import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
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
  createIdempotencyKey,
  formatMinor,
} from "../../../components/finance/format";
import { parseMontantMineur } from "../../../lib/money";

export default function TransactionsScreen() {
  const { t } = useTranslation();
  const categories = useQuery(api.categories.lister, {
    inclureMasquees: false,
  });
  const { results, status, loadMore } = usePaginatedQuery(
    api.transactions.lister,
    {},
    { initialNumItems: 20 },
  );
  const creer = useMutation(api.transactions.creer);
  const modifier = useMutation(api.transactions.modifier);
  const supprimer = useMutation(api.transactions.supprimer);
  const annuler = useMutation(api.transactions.annulerSuppression);
  const [form, setForm] = useState(false);
  const [type, setType] = useState<"revenu" | "depense">("depense");
  const [montant, setMontant] = useState("");
  const [note, setNote] = useState("");
  const [categorieId, setCategorieId] = useState<Id<"categories"> | null>(null);
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);
  const [undoId, setUndoId] = useState<Id<"transactions"> | null>(null);
  const [editingId, setEditingId] = useState<Id<"transactions"> | null>(null);
  const [editingDate, setEditingDate] = useState<number | null>(null);
  const available = categories?.filter((item) => item.type === type) ?? [];
  const submit = async () => {
    const minor = parseMontantMineur(montant);
    if (!minor || !categorieId)
      return setError(t("finance.validation.required"));
    setSending(true);
    setError(undefined);
    try {
      if (editingId) {
        await modifier({
          transactionId: editingId,
          categorieId,
          type,
          montantMineur: minor,
          dateOperation: editingDate ?? Date.now(),
          note: note.trim() || undefined,
        });
      } else {
        await creer({
          categorieId,
          type,
          montantMineur: minor,
          dateOperation: Date.now(),
          note: note.trim() || undefined,
          cleIdempotence: createIdempotencyKey("transaction"),
        });
      }
      setMontant("");
      setNote("");
      setForm(false);
      setEditingId(null);
      setEditingDate(null);
    } catch {
      setError(t("finance.common.writeError"));
    } finally {
      setSending(false);
    }
  };
  return (
    <FinanceScreen
      title={t("finance.transactions.title")}
      action={
        <PrimaryButton
          label={t("finance.transactions.add")}
          onPress={() => setForm(!form)}
        />
      }
    >
      {form ? (
        <View className="gap-4 rounded-xl bg-brume-100 p-4">
          <View className="flex-row gap-2">
            {(["depense", "revenu"] as const).map((value) => (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ checked: type === value }}
                onPress={() => {
                  setType(value);
                  setCategorieId(null);
                }}
                className={`flex-1 rounded-lg p-3 ${type === value ? "bg-nuit-900" : "bg-white"}`}
              >
                <Text
                  className={`text-center font-bold ${type === value ? "text-white" : "text-nuit-900"}`}
                >
                  {t(`finance.transactions.${value}`)}
                </Text>
              </Pressable>
            ))}
          </View>
          <FinanceField
            label={t("finance.fields.amount")}
            value={montant}
            onChangeText={setMontant}
            keyboardType="decimal-pad"
            placeholder="0,00"
          />
          <Text className="font-semibold text-nuit-900">
            {t("finance.fields.category")}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {available.map((category) => (
              <Pressable
                key={category._id}
                accessibilityRole="radio"
                accessibilityState={{ checked: categorieId === category._id }}
                onPress={() => setCategorieId(category._id)}
                className={`rounded-full px-4 py-2 ${categorieId === category._id ? "bg-menthe-700" : "bg-white"}`}
              >
                <Text
                  className={
                    categorieId === category._id
                      ? "text-white"
                      : "text-nuit-900"
                  }
                >
                  {category.nom}
                </Text>
              </Pressable>
            ))}
          </View>
          <FinanceField
            label={t("finance.fields.note")}
            value={note}
            onChangeText={setNote}
          />
          {error ? <FinanceError message={error} /> : null}
          <PrimaryButton
            label={t("finance.common.save")}
            onPress={submit}
            disabled={sending}
          />
        </View>
      ) : null}
      {status === "LoadingFirstPage" ? (
        <FinanceLoading />
      ) : results.length === 0 ? (
        <FinanceEmpty
          title={t("finance.transactions.emptyTitle")}
          body={t("finance.transactions.emptyBody")}
        />
      ) : (
        <View className="gap-3">
          {results.map((item) => (
            <View
              key={item._id}
              className="flex-row items-center justify-between rounded-xl bg-white p-4"
            >
              <View className="flex-1 gap-1">
                <Text className="font-bold text-nuit-900">
                  {categories?.find(
                    (category) => category._id === item.categorieId,
                  )?.nom ?? t("finance.fields.category")}
                </Text>
                <Text className="text-sm text-brume-600">
                  {new Date(item.dateOperation).toLocaleDateString("fr-CH")}
                </Text>
              </View>
              <Text
                className={`font-black ${item.type === "revenu" ? "text-menthe-700" : "text-nuit-900"}`}
              >
                {item.type === "revenu" ? "+" : "−"}
                {formatMinor(item.montantMineur)}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setEditingId(item._id);
                  setEditingDate(item.dateOperation);
                  setType(item.type);
                  setCategorieId(item.categorieId);
                  setMontant((item.montantMineur / 100).toFixed(2));
                  setNote(item.note ?? "");
                  setForm(true);
                }}
                className="ml-2 p-2"
              >
                <Text className="font-semibold text-menthe-700">
                  {t("finance.common.edit")}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("finance.common.delete")}
                onPress={async () => {
                  await supprimer({ transactionId: item._id });
                  setUndoId(item._id);
                  setTimeout(
                    () => setUndoId((id) => (id === item._id ? null : id)),
                    5_000,
                  );
                }}
                className="ml-3 p-2"
              >
                <Text className="text-xp-700">×</Text>
              </Pressable>
            </View>
          ))}
          {status === "CanLoadMore" ? (
            <PrimaryButton
              label={t("finance.common.more")}
              onPress={() => loadMore(20)}
            />
          ) : null}
        </View>
      )}
      {undoId ? (
        <Pressable
          accessibilityRole="button"
          onPress={async () => {
            await annuler({ transactionId: undoId });
            setUndoId(null);
          }}
          className="rounded-lg bg-nuit-900 p-4"
        >
          <Text className="text-center font-bold text-white">
            {t("finance.transactions.undo")}
          </Text>
        </Pressable>
      ) : null}
    </FinanceScreen>
  );
}
