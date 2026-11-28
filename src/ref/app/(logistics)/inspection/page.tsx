// Ported from the reference (app/(logistics)/inspection/page.tsx): the code is the reference's; only import paths differ.
// DOCK-FLOW (LOCK-40 v3) — this screen's backing route is superseded (returns 410); the
// per-PO-line Inspect screen this is replaced by is DOCK-FLOW's A6, not built this phase.
// See docs/dock-flow/REPORT.md "What was not built". Left as a notice, not a broken form,
// so nobody lands on a page that silently fails to save.
export default function InspectionPage() {
  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Inspection</h1>
      <p className="text-sm text-zinc-500">
        This screen is being replaced by a new per-line Inspect flow (DOCK-FLOW, LOCK-40) and
        is not live yet. The old outer-box-only form has been retired so it cannot record an
        inspection that no longer matches how payouts and return notes are computed.
      </p>
    </div>
  );
}
