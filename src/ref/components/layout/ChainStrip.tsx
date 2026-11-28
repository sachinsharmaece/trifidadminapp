// Ported from the reference (components/layout/ChainStrip.tsx): the code is the reference's; only import paths differ.
import { CHAIN_STAGES, type ChainStageKey } from "@/ref/lib/chain";

const STAGE_LABELS: Record<ChainStageKey, string> = {
  SO: "SO",
  PAYMENT: "Payment",
  PO: "PO",
  LEG1: "Leg 1",
  MARG: "Marg",
  DISPATCH: "Dispatch",
};

/** The six-stage chain strip every SO/PO document screen shows — driven by lib/chain.ts, never re-derived per screen. */
export function ChainStrip({ currentStage, completedStages }: { currentStage: ChainStageKey; completedStages: ChainStageKey[] }) {
  return (
    <div className="flex gap-1">
      {CHAIN_STAGES.map((stage) => {
        const done = completedStages.includes(stage);
        const current = stage === currentStage;
        return (
          <div
            key={stage}
            className={`flex-1 rounded px-2 py-2 text-center text-xs font-medium ${
              current
                ? "bg-zinc-900 text-white"
                : done
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-zinc-100 text-zinc-400"
            }`}
          >
            {STAGE_LABELS[stage]}
          </div>
        );
      })}
    </div>
  );
}
