// Ported from the reference (lib/chain.ts): the code is the reference's; only import paths differ.
import type { SalesOrderStatus } from "@/ref/client";

export const CHAIN_STAGES = ["SO", "PAYMENT", "PO", "LEG1", "MARG", "DISPATCH"] as const;
export type ChainStageKey = (typeof CHAIN_STAGES)[number];

export interface ChainStagePo {
  goodsInAt: Date | null;
  hasInspection: boolean;
  sellerBillAt: Date | null;
  margMatched: boolean;
  leg2DispatchedAt: Date | null;
}

export interface ChainStageResult {
  currentStage: ChainStageKey;
  completedStages: ChainStageKey[];
}

/**
 * The single function every SO/PO screen's chain strip renders from — never re-derived
 * per screen (same reuse discipline as lib/pricing.ts and lib/visibility.ts).
 */
export function computeChainStage(
  soStatus: SalesOrderStatus,
  po: ChainStagePo | null
): ChainStageResult {
  const completed: ChainStageKey[] = ["SO"];

  if (soStatus !== "PAID" && !po) {
    return { currentStage: soStatus === "CANCELLED" ? "SO" : "PAYMENT", completedStages: completed };
  }

  completed.push("PAYMENT");
  if (!po) {
    return { currentStage: "PO", completedStages: completed };
  }
  completed.push("PO");

  const leg1Done = Boolean(po.goodsInAt && po.hasInspection && po.sellerBillAt);
  if (!leg1Done) {
    return { currentStage: "LEG1", completedStages: completed };
  }
  completed.push("LEG1");

  if (!po.margMatched) {
    return { currentStage: "MARG", completedStages: completed };
  }
  completed.push("MARG");

  if (!po.leg2DispatchedAt) {
    return { currentStage: "DISPATCH", completedStages: completed };
  }
  completed.push("DISPATCH");

  return { currentStage: "DISPATCH", completedStages: completed };
}
