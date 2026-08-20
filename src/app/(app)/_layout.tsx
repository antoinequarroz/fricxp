import { Redirect, Stack, router, useSegments } from "expo-router";
import { useEffect } from "react";
import * as Notifications from "expo-notifications";
import { Chargement } from "../../components/etat";
import { authClient } from "../../lib/auth-client";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { resolveNotificationDeepLink } from "../../lib/safe-deep-link";

export default function AppLayout() {
  const segments = useSegments();
  const { data: session, isPending } = authClient.useSession();
  const etatCompte = useQuery(
    api.confidentialite.obtenirEtatCompte,
    session?.user.emailVerified ? {} : "skip",
  );
  const onboarding = useQuery(
    api.onboarding.obtenirEtat,
    session?.user.emailVerified && etatCompte === null ? {} : "skip",
  );
  useEffect(() => {
    const open = (response: Notifications.NotificationResponse | null) => {
      if (!response) return;
      const url = response?.notification.request.content.data?.url;
      router.replace(
        resolveNotificationDeepLink(typeof url === "string" ? url : ""),
      );
      void Notifications.clearLastNotificationResponseAsync();
    };
    void Notifications.getLastNotificationResponseAsync().then(open);
    const subscription =
      Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, []);
  if (isPending) return <Chargement />;
  if (!session) return <Redirect href="/(auth)/connexion" />;
  if (!session.user.emailVerified)
    return <Redirect href="/(auth)/verification" />;
  if (etatCompte === undefined) return <Chargement />;
  if (etatCompte && segments.at(-1) !== "compte-suspendu")
    return <Redirect href="/(app)/compte-suspendu" />;
  if (etatCompte) return <Stack screenOptions={{ headerShown: false }} />;
  if (onboarding === undefined) return <Chargement />;
  if (!onboarding.termine) return <Redirect href="/(onboarding)" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
