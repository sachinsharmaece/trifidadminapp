// Ported from the reference (app/(sales)/today/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { ClocksGroup } from "@/ref/components/dormancy/ClocksGroup";
import { CreditRequestsForTM } from "@/ref/components/credit/CreditRequestsForTM";

/**
 * LOCK-34 §8 — new page. There is no pre-existing "Today" screen or "Waiting on us"
 * group in this codebase to extend (confirmed in docs/lock-34/PLAN.md §2), so this is
 * the smallest page that holds the one group the spec actually asks for: Clocks.
 *
 * FAST-ORDER (LOCK-42) round-1 founder's answer — TM-routed credit requests land here
 * (content-only extension, no new Sales nav entry; renders nothing for a non-TM viewer).
 */
export default function TodayPage() {
  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Today</h1>
      <ClocksGroup />
      <CreditRequestsForTM />
    </div>
  );
}
