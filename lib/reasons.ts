import { Reason } from "./stats";

export const REASON_META: Record<Reason, { label: string; icon: string }> = {
  starting: { label: "Starting point", icon: "📍" },
  "same-company": { label: "Same company", icon: "" },
  promotion: { label: "Promotion", icon: "🏆" },
  "switched-company": { label: "Switched company", icon: "💼" },
  "additional-income": { label: "Additional income", icon: "💰" },
};

export const REASON_OPTIONS: Reason[] = [
  "starting",
  "same-company",
  "promotion",
  "switched-company",
  "additional-income",
];
