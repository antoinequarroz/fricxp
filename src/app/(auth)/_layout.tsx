import { Redirect, Stack } from "expo-router";
import { Chargement } from "../../components/etat";
import { authClient } from "../../lib/auth-client";

export default function AuthLayout() {
  const { data: session, isPending } = authClient.useSession();
  if (isPending) return <Chargement />;
  if (session?.user.emailVerified) return <Redirect href="/(app)" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
