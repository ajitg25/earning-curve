import { Reason } from "./stats";

export const REASON_META: Record<Reason, { label: string; icon: string }> = {
  internship: { label: "Internship", icon: "🎓" },
  "full-time": { label: "Full-Time", icon: "🏢" },
  "same-company": { label: "Same company", icon: "" },
  promotion: { label: "Promotion", icon: "🏆" },
  "switched-company": { label: "Switched company", icon: "💼" },
  "additional-income": { label: "Additional income", icon: "💰" },
};

export const REASON_OPTIONS: Reason[] = [
  "internship",
  "full-time",
  "same-company",
  "promotion",
  "switched-company",
  "additional-income",
];
