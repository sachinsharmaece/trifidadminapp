// Ported from the reference (app/(accounts)/payouts/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface Po {
  id: string;
  humanNumber: string;
  seller?: { name: string };
  payable: { payable: boolean };
  paidAt: string | null;
}
interface Batch {
  id: string;
  humanNumber: string;
  status: string;
  totalDisplay: string;
}

export default function PayoutsPage() {
  const [pos, setPos] = useState<Po[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const [poRes, batchRes] = await Promise.all([fetch("/api/purchase-orders").then((r) => r.json()), fetch("/api/payouts").then((r) => r.json())]);
    setPos(poRes.purchaseOrders ?? []);
    setBatches(batchRes.batches ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetch("/api/purchase-orders").then((r) => r.json()), fetch("/api/payouts").then((r) => r.json())]).then(([poRes, batchRes]) => {
      if (!cancelled) {
        setPos(poRes.purchaseOrders ?? []);
        setBatches(batchRes.batches ?? []);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const payablePos = pos.filter((po) => po.payable.payable && !po.paidAt);

  function toggle(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  async function build() {
    setError(null);
    if (selected.size === 0) {
      setError("Select at least one payable PO");
      return;
    }
    const res = await apiFetch("/api/payouts", { method: "POST", body: JSON.stringify({ purchaseOrderIds: Array.from(selected) }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setSelected(new Set());
    await load();
  }

  async function release(id: string) {
    setError(null);
    const res = await apiFetch(`/api/payouts/${id}/release`, { method: "POST" });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Payouts</h1>

      <div className="mb-6 flex flex-col gap-2 rounded border border-zinc-200 p-4">
        <p className="text-sm font-medium text-zinc-900">Build a payout batch</p>
        {payablePos.map((po) => (
          <label key={po.id} className="flex items-center gap-3 text-sm">
            <input type="checkbox" checked={selected.has(po.id)} onChange={() => toggle(po.id)} className="h-5 w-5" />
            {po.humanNumber} {po.seller && `— ${po.seller.name}`}
          </label>
        ))}
        {payablePos.length === 0 && <p className="text-sm text-zinc-500">No payable, unpaid POs right now.</p>}
        {error && <p className="text-xs text-red-600">{error}</p>}
        <button onClick={build} className="self-start rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
          Build batch
        </button>
      </div>

      <div className="flex flex-col gap-2">
        {batches.map((b) => (
          <div key={b.id} className="flex items-center justify-between rounded border border-zinc-200 p-3 text-sm">
            <span>
              {b.humanNumber} · {b.totalDisplay}
            </span>
            {b.status === "DRAFT" ? (
              <button onClick={() => release(b.id)} className="rounded border border-zinc-300 px-3 py-1.5 text-xs">
                Release (must be a different user)
              </button>
            ) : (
              <span className="rounded bg-emerald-100 px-2 py-1 text-xs text-emerald-800">Released</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
