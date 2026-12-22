import type { Prefs } from "./types";

/** Fictional demonstration pricing. */
export const plans: { name: Prefs["plan"]; price: string; per: string; line: string; features: string[]; cta: string }[] = [
  { name: "Starter", price: "Free", per: "", line: "For freelancers getting organised.", features: ["Up to 3 projects", "Unlimited tasks", "List and board views", "1 workspace"], cta: "Start free" },
  { name: "Professional", price: "PKR 2,999", per: "/month", line: "For agencies and growing teams.", features: ["Unlimited projects", "Client directory", "Team workload", "Analytics and CSV export", "3 workspaces"], cta: "Choose Professional" },
  { name: "Business", price: "PKR 7,999", per: "/month", line: "For companies running several teams.", features: ["Everything in Professional", "Unlimited workspaces", "Roles and permissions", "Priority support", "Onboarding help"], cta: "Choose Business" },
];

export const comparison: [string, string, string, string][] = [
  ["Projects", "3", "Unlimited", "Unlimited"],
  ["Tasks and board view", "Included", "Included", "Included"],
  ["Client management", "Not included", "Included", "Included"],
  ["Analytics and reporting", "Not included", "Included", "Included"],
  ["Workspaces", "1", "3", "Unlimited"],
  ["Roles and permissions", "Not included", "Basic", "Advanced"],
  ["Support", "Help guides", "Email", "Priority"],
];
