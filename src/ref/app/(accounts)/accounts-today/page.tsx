// Ported from the reference (app/(accounts)/accounts-today/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import Link from "@/ref/next/link";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface EditRow {
  id: string;
  party: { id: string; name: string };
  kind: "REDUCE" | "SUSPEND" | "RESUME" | "DAYS" | "CHEQUE";
  oldValue: string;
  newValue: string;
  reason: string;
  createdAt: string;
}

const KIND_LABEL: Record<EditRow["kind"], string> = {
  REDUCE: "Reduce limit",
  SUSPEND: "Suspend",
  RESUME: "Resume",
  DAYS: "Change days",
  CHEQUE: "Upload cheque / agreement",
};

/**
 * FAST-ORDER (LOCK-42) round-1 founder's answer (S2) — one new Today page per desk. For
 * Accounts: credit edits pending a second Accounts check (L42.22, maker ≠ checker). Each
 * row links to the party's own statement page, where the Apply/Reject buttons actually
 * live (CreditEditPanel) — this page is the queue, not a second writer.
 *
 * The credit/listing event log previously lived here too — moved out to its own
 * `/credit-log` screen per the founder's round-3 answer #1 (see
 * docs/fast-order/PLAN.md), a fourth new menu item.
 */
export default function AccountsTodayPage() {
  const [edits, setEdits] = useState<EditRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/credit/edits?status=PENDING").then((r) => r.json());
    setEdits(res.edits ?? []);
  }

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, []);

  async function check(id: string, apply: boolean) {
    setError(null);
    const res = await apiFetch(`/api/credit/edits/${id}/check`, { method: "POST", body: JSON.stringify({ apply }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Today</h1>
      {error && <p className="mb-3 text-xs text-red-600">{error}</p>}

      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Credit edits — waiting for a second check</h2>
      <div className="flex flex-col gap-2">
        {edits.map((e) => (
          <div key={e.id} className="rounded border border-amber-200 bg-amber-50 p-3 text-sm">
            <div className="flex items-center justify-between">
              <Link href={`/ledger`} className="font-medium text-zinc-900">
                {e.party.name}
              </Link>
              <span className="text-xs text-zinc-500">{new Date(e.createdAt).toLocaleString("en-IN")}</span>
            </div>
            <p className="mt-1">
              <strong>{KIND_LABEL[e.kind]}</strong>: {e.oldValue || "—"} → {e.newValue}
            </p>
            <p className="text-xs text-zinc-600">Reason: {e.reason}</p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => check(e.id, true)} className="min-h-11 rounded border border-zinc-300 bg-white px-3 text-xs">
                Apply
              </button>
              <button type="button" onClick={() => check(e.id, false)} className="min-h-11 rounded border border-zinc-300 bg-white px-3 text-xs">
                Reject
              </button>
            </div>
          </div>
        ))}
        {edits.length === 0 && <p className="text-sm text-zinc-400">Nothing waiting.</p>}
      </div>
    </div>
  );
}
