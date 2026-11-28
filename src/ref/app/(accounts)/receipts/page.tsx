// Ported from the reference (app/(accounts)/receipts/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface UpcomingPayment {
  id: string;
  version: number;
  buyer?: { id: string; name: string };
  salesOrderHumanNumber?: string | null;
  paymentBank?: string | null;
  paymentAmountDisplay?: string | null;
}

// Accounts' direct match queue for b6 — Sales has already punched the payment
// (payment_details), so there is nothing here to search for or pick: every row is one
// trade waiting on accounts_confirm. Rejecting a buyer who dropped after yes stays a
// Sales-side action (b6_leak is Sales-only, see lib/funnel/actionDesks.ts) — it is not
// offered here.
export default function ReceiptsPage() {
  const [payments, setPayments] = useState<UpcomingPayment[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function load() {
    const res = await fetch("/api/trades?side=buyer").then((r) => r.json());
    setPayments(
      (res.trades ?? []).filter((t: { buyerStage: string; paymentEnteredByUserId: string | null }) => t.buyerStage === "B6_ORDER_CONFIRMED" && t.paymentEnteredByUserId)
    );
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/trades?side=buyer")
      .then((r) => r.json())
      .then((res) => {
        if (cancelled) return;
        setPayments(
          (res.trades ?? []).filter((t: { buyerStage: string; paymentEnteredByUserId: string | null }) => t.buyerStage === "B6_ORDER_CONFIRMED" && t.paymentEnteredByUserId)
        );
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function match(payment: UpcomingPayment) {
    setBusyId(payment.id);
    setErrors((e) => ({ ...e, [payment.id]: "" }));
    const res = await apiFetch(`/api/trades/${payment.id}/push`, {
      method: "POST",
      body: JSON.stringify({ actionId: "accounts_confirm", payload: {}, expectedVersion: payment.version }),
    });
    setBusyId(null);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setErrors((e) => ({ ...e, [payment.id]: message }));
      return;
    }
    await load();
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Receipts</h1>

      <div className="flex flex-col divide-y divide-zinc-100 rounded border border-zinc-200 bg-white">
        {payments.map((p) => (
          <div key={p.id} className="flex flex-col gap-1 px-4 py-3">
            <div className="flex items-center justify-between text-sm">
              <span>
                {p.buyer?.name ?? "—"} · {p.salesOrderHumanNumber ?? "—"} · {p.paymentBank ?? "—"} · {p.paymentAmountDisplay ?? "—"}
              </span>
              <button
                type="button"
                disabled={busyId === p.id}
                onClick={() => match(p)}
                className="min-h-11 rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                Match
              </button>
            </div>
            {errors[p.id] && <p className="text-xs text-red-600">{errors[p.id]}</p>}
          </div>
        ))}
        {payments.length === 0 && <p className="px-4 py-3 text-sm text-zinc-400">Nothing here.</p>}
      </div>
    </div>
  );
}
