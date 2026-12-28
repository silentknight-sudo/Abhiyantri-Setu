import type { PartnerLeadStatus, PartnerType } from "@prisma/client";

export const PARTNER_TYPES: { value: PartnerType; label: string; hindi: string }[] = [
  { value: "WORKER", label: "Worker", hindi: "कारीगर" },
  { value: "CONTRACTOR", label: "Contractor", hindi: "ठेकेदार" },
  { value: "SHOP", label: "Shop", hindi: "दुकान" },
];

export const TRADES = [
  { value: "Plumber", hindi: "प्लंबर" },
  { value: "Electrician", hindi: "इलेक्ट्रीशियन" },
  { value: "Painter", hindi: "पेंटर" },
  { value: "Mason", hindi: "राजमिस्त्री" },
  { value: "Carpenter", hindi: "बढ़ई" },
  { value: "Tile Fitter", hindi: "टाइल मिस्त्री" },
  { value: "Civil Work", hindi: "सिविल काम" },
  { value: "Other", hindi: "अन्य" },
];

export const AREAS = ["Alpha", "Beta", "Gamma", "Delta", "Other Greater Noida"];

export const EXPERIENCE = ["0-1 year", "1-3 years", "3-5 years", "5-10 years", "10+ years"];

export const STATUSES: PartnerLeadStatus[] = ["NEW", "VERIFIED", "ACTIVE", "REJECTED"];

export const CHECKS = [
  { key: "idChecked", label: "ID seen and matches" },
  { key: "referenceChecked", label: "Reference called" },
  { key: "workChecked", label: "Work photos seen" },
  { key: "safetyChecked", label: "Safety test passed (electricians)" },
  { key: "backgroundChecked", label: "Background check (before home visits)" },
] as const;

export type CheckKey = (typeof CHECKS)[number]["key"];
export type Checks = Record<CheckKey, boolean>;

/** Checks still missing before a partner may be marked verified or active. */
export function missingChecks(trade: string, checks: Checks): string[] {
  const required: CheckKey[] = ["idChecked", "referenceChecked", "workChecked"];
  if (trade === "Electrician") required.push("safetyChecked");
  return CHECKS.filter((c) => required.includes(c.key) && !checks[c.key]).map((c) => c.label);
}

/** Returns a 10-digit Indian mobile number, or null if it isn't one. */
export function normalisePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "").replace(/^(?:0|91)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function partnerId(serial: number): string {
  return `AS-GN-${String(serial).padStart(5, "0")}`;
}
