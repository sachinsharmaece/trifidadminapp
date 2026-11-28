// Ported from the reference (lib/buyerTierLabels.ts): the code is the reference's; only import paths differ.
/**
 * Display labels for `TradePosition`/`BuyerTier` values. The underlying enum value stays
 * `WHOLESALER` (schema/pricing/margin-matrix keys are unchanged) — this only renames what
 * staff see on screen to "Dealer", at the founder's request, to match how the real
 * business actually talks about this tier.
 */
export const TIER_LABELS: Record<string, string> = {
  TRADER: "Trader",
  DISTRIBUTOR: "Distributor",
  WHOLESALER: "Dealer",
  RETAILER: "Retailer",
};

export function tierLabel(value: string): string {
  return TIER_LABELS[value] ?? value;
}
