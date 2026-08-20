import { Redirect, Stack } from "expo-router";
import { authClient } from "../../lib/auth-client";
import { Chargement } from "../../components/etat";

export default function OnboardingLayout() {
  const { data: session, isPending } = authClient.useSession();
  if (isPending) return <Chargement />;
  if (!session) return <Redirect href="/(auth)/connexion" />;
  if (!session.user.emailVerified)
    return <Redirect href="/(auth)/verification" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
