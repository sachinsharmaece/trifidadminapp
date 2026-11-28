// Ported from the reference (lib/baseUnits.ts): the code is the reference's; only import paths differ.
export const BASE_UNITS = ["LTR", "KG", "PC", "GM", "ML"] as const;

export type BaseUnitValue = (typeof BASE_UNITS)[number];

export const BASE_UNIT_LABELS: Record<BaseUnitValue, string> = {
  LTR: "LTR",
  KG: "KG",
  PC: "PC",
  GM: "GM",
  ML: "ML",
};
