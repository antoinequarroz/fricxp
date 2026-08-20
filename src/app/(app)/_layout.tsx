import { Redirect, Stack } from "expo-router";
import { Chargement } from "../../components/etat";
import { authClient } from "../../lib/auth-client";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export default function AppLayout() {
  const { data: session, isPending } = authClient.useSession();
  const onboarding = useQuery(
    api.onboarding.obtenirEtat,
    session?.user.emailVerified ? {} : "skip",
  );
  if (isPending) return <Chargement />;
  if (!session) return <Redirect href="/(auth)/connexion" />;
  if (!session.user.emailVerified)
    return <Redirect href="/(auth)/verification" />;
  if (onboarding === undefined) return <Chargement />;
  if (!onboarding.termine) return <Redirect href="/(onboarding)" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
