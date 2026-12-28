export const PLANS = {
  free: { label: "Free", monthlyRequests: 10 },
  paid: { label: "StudyFlow Plus", monthlyRequests: 100 },
} as const;

export type PlanName = keyof typeof PLANS;

export function currentPeriodStart(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)).toISOString().slice(0, 10);
}

export function nextResetLabel(date = new Date()) {
  const next = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));
  return next.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
}
