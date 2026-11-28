// Ported from the reference (app/(accounts)/credit-log/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { EventLogTable } from "@/ref/components/credit/EventLogTable";
import { ExposureSummaries } from "@/ref/components/credit/ExposureSummaries";
import { useRole } from "@/ref/lib/funnel/RoleContext";

/**
 * FAST-ORDER (LOCK-42) L42.23 — the dedicated Credit log screen. Founder's round-3 answer
 * #1 (docs/fast-order/PLAN.md "Founder's answers, round 3") pulls the credit/listing event
 * log and Controller's two exposure summaries OUT of the Accounts/Controller Today pages
 * into this fourth new menu item (an explicit, named exception to MERGE_RULES M2 — the
 * founder chose this over keeping it folded into Today). Visible to Accounts/Controller/
 * Founder only, same as before (L42.23) — moving screens does not change who may see it.
 *
 * The exposure summaries stay Controller/Admin/Founder-only (tighter than the log itself,
 * which Accounts also sees) — enforced server-side by `GET /api/eventlog/summary`
 * (`SUMMARY_VIEW_ROLES`), not re-derived here; this page just avoids rendering a section
 * for a viewer the API would refuse anyway.
 */
export default function CreditLogPage() {
  const role = useRole();
  const canSeeExposure = role === "ADMIN" || role === "CONTROLLER" || role === "FOUNDER";

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Credit log</h1>

      {canSeeExposure && (
        <div className="mb-6">
          <ExposureSummaries />
        </div>
      )}

      <EventLogTable />
    </div>
  );
}
