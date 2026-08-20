import { Redirect } from "expo-router";
import { Chargement } from "../components/etat";
import { authClient } from "../lib/auth-client";

export default function Index() {
  const { data: session, isPending } = authClient.useSession();
  if (isPending) return <Chargement />;
  if (!session) return <Redirect href="/(auth)/connexion" />;
  return (
    <Redirect
      href={session.user.emailVerified ? "/(app)" : "/(auth)/verification"}
    />
  );
}
