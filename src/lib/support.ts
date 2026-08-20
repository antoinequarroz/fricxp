export type TechnicalSupportInfo = {
  technicalId: string;
  appVersion: string;
  platform: string;
  osVersion: string;
};

export function formatTechnicalSupportInfo(info: TechnicalSupportInfo) {
  return [
    `ID: ${info.technicalId}`,
    `App: ${info.appVersion}`,
    `Plateforme: ${info.platform}`,
    `Système: ${info.osVersion}`,
  ].join("\n");
}

export const allowedAnalyticsEvents = [
  "onboarding_started",
  "onboarding_completed",
  "mission_viewed",
  "mission_completed",
  "subscription_activated",
] as const;
