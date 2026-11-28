// Ported from the reference (components/credit/ExposureSummaries.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";

interface ExposureRow {
  name: string;
  usedPaise: number;
  usedDisplay: string;
}

/**
 * FAST-ORDER (LOCK-42) L42.23 — "Controller sees two summaries on top: exposure by
 * executive and exposure by reference." Moved here (founder's round-3 answer #1, see
 * docs/fast-order/PLAN.md) from inside ControllerTodayPage, onto the new dedicated
 * `/credit-log` screen. Still fed by the one `GET /api/eventlog/summary` route (MERGE_RULES
 * M10) — the API itself stays Controller/Admin/Founder-only, tighter than the credit log
 * it sits beside (which Accounts also sees), so the page only renders this for a viewer
 * the API will actually answer for.
 */
export function ExposureSummaries() {
  const [byExecutive, setByExecutive] = useState<ExposureRow[]>([]);
  const [byReference, setByReference] = useState<ExposureRow[]>([]);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/eventlog/summary");
      if (!res.ok) return;
      const data = await res.json();
      setByExecutive(data.byExecutive ?? []);
      setByReference(data.byReference ?? []);
    })();
  }, []);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded border border-zinc-200 bg-white p-3">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Exposure by executive</h2>
        {byExecutive.map((r) => (
          <div key={r.name} className="flex justify-between py-1 text-sm">
            <span>{r.name}</span>
            <strong>{r.usedDisplay}</strong>
          </div>
        ))}
        {byExecutive.length === 0 && <p className="text-sm text-zinc-400">No credit used yet.</p>}
      </div>
      <div className="rounded border border-zinc-200 bg-white p-3">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Exposure by reference</h2>
        {byReference.map((r) => (
          <div key={r.name} className="flex justify-between py-1 text-sm">
            <span>{r.name}</span>
            <strong>{r.usedDisplay}</strong>
          </div>
        ))}
        {byReference.length === 0 && <p className="text-sm text-zinc-400">No credit used yet.</p>}
      </div>
    </div>
  );
}
