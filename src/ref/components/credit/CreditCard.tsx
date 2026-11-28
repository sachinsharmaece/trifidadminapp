// Ported from the reference (components/credit/CreditCard.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";

export interface CreditCardShape {
  partyId: string;
  hasLine: boolean;
  status: "ACTIVE" | "SUSPENDED" | "NONE";
  suspendReason: "MANUAL" | "UNUSED" | null;
  limitPaise: number;
  limitDisplay: string;
  usedPaise: number;
  usedDisplay: string;
  availablePaise: number;
  availableDisplay: string;
  usedPct: number;
  days: number;
  blocked: boolean;
  overdueDays: number;
  reference: { id: string; name: string; mobile: string } | null;
  chequeFileRef: string | null;
}

/**
 * FAST-ORDER (LOCK-42) L42.21 — one shared component, fed by one `getCredit()`-backed API
 * call (`GET /api/credit/card`), used on both the Sales single-party view and the
 * Accounts party statement (MERGE_RULES M10 — never a second formula). Sales cannot edit;
 * no edit affordance exists on this component at all, by design.
 */
export function CreditCard({ partyId, refreshKey }: { partyId: string; refreshKey?: number }) {
  const [card, setCard] = useState<CreditCardShape | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/credit/card?partyId=${partyId}`)
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json().catch(() => ({})))?.error?.message ?? "Could not load credit");
        return r.json();
      })
      .then((data) => {
        if (!cancelled) setCard(data.card);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [partyId, refreshKey]);

  if (error) return <p className="rounded border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</p>;
  if (!card) return <div className="rounded border border-zinc-200 bg-white p-3 text-xs text-zinc-400">Loading credit…</div>;

  if (!card.hasLine) {
    return (
      <div className="rounded border border-zinc-200 bg-white p-3 text-sm">
        <p className="font-medium text-zinc-900">Credit line</p>
        <p className="mt-1 text-xs text-zinc-500">No credit limit set.</p>
      </div>
    );
  }

  const statusLabel = card.blocked
    ? `Blocked · overdue ${card.overdueDays} d`
    : card.status === "SUSPENDED"
      ? `Suspended${card.suspendReason === "UNUSED" ? " (unused)" : " (manual)"}`
      : "Active";
  const statusClass = card.blocked || card.status === "SUSPENDED" ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700";

  return (
    <div className="rounded border border-zinc-200 bg-white p-3 text-sm">
      <div className="flex items-center justify-between">
        <p className="font-medium text-zinc-900">Credit line</p>
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusClass}`}>{statusLabel}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100">
        <div className="h-full bg-zinc-900" style={{ width: `${card.usedPct}%` }} />
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-y-1 text-xs text-zinc-600">
        <dt>Limit</dt>
        <dd className="text-right font-semibold text-zinc-900">{card.limitDisplay}</dd>
        <dt>Used</dt>
        <dd className="text-right">{card.usedDisplay}</dd>
        <dt>Available</dt>
        <dd className="text-right font-semibold text-zinc-900">{card.availableDisplay}</dd>
        <dt>Days</dt>
        <dd className="text-right">{card.days}</dd>
        <dt>Reference</dt>
        <dd className="text-right">{card.reference?.name ?? "—"}</dd>
      </dl>
    </div>
  );
}
