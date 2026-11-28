// Ported from the reference (app/(sales)/sales-orders/[id]/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useParams } from "@/ref/next/navigation";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { ChainStrip } from "@/ref/components/layout/ChainStrip";
import type { ChainStageKey } from "@/ref/lib/chain";

interface Line {
  id: string;
  productName: string;
  packLabel: string;
  boxes: number;
  boxValueDisplay?: string;
}
interface SalesOrder {
  id: string;
  humanNumber: string;
  status: string;
  buyer?: { name: string };
  totalDisplay?: string;
  deliveryLocation: string;
  insuranceElected: boolean;
  paymentWindow: { overdue: boolean; label: string } | null;
  lines: Line[];
  chainStage: ChainStageKey;
  chainCompletedStages: ChainStageKey[];
  purchaseOrderHumanNumber: string | null;
  deliveryConfirmedAt: string | null;
}

export default function SalesOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [so, setSo] = useState<SalesOrder | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/sales-orders");
    const data = await res.json();
    setSo((data.salesOrders ?? []).find((s: SalesOrder) => s.id === id) ?? null);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/sales-orders")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setSo((data.salesOrders ?? []).find((s: SalesOrder) => s.id === id) ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function cancel() {
    setMessage(null);
    const res = await apiFetch(`/api/sales-orders/${id}/cancel`, { method: "POST", body: JSON.stringify({ reason: cancelReason }) });
    if (!res.ok) {
      const { message: msg } = await readApiError(res);
      setMessage(msg);
      return;
    }
    await load();
  }

  async function confirmDelivery() {
    setMessage(null);
    const res = await apiFetch(`/api/sales-orders/${id}/confirm-delivery`, { method: "POST" });
    if (!res.ok) {
      const { message: msg } = await readApiError(res);
      setMessage(msg);
      return;
    }
    await load();
  }

  if (!so) return <div className="p-8 text-sm text-zinc-500">Loading…</div>;

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">{so.humanNumber}</h1>
      <p className="mb-4 text-sm text-zinc-500">
        {so.buyer?.name} · {so.deliveryLocation}
      </p>

      <div className="mb-4">
        <ChainStrip currentStage={so.chainStage} completedStages={so.chainCompletedStages} />
      </div>

      {message && <p className="mb-3 text-sm text-red-600">{message}</p>}

      <div className="mb-4 flex flex-col gap-2">
        {so.lines.map((l) => (
          <div key={l.id} className="rounded border border-zinc-200 p-3 text-sm">
            {l.productName} — {l.packLabel} · {l.boxes} boxes {l.boxValueDisplay && `· ${l.boxValueDisplay}`}
          </div>
        ))}
      </div>

      {so.totalDisplay && <p className="mb-4 text-sm font-medium text-zinc-900">Total: {so.totalDisplay}</p>}

      {so.paymentWindow && (
        <p className={`mb-4 text-sm ${so.paymentWindow.overdue ? "text-red-600" : "text-zinc-600"}`}>
          Payment window: {so.paymentWindow.label}
        </p>
      )}

      {so.purchaseOrderHumanNumber && <p className="mb-4 text-sm text-zinc-600">Purchase order: {so.purchaseOrderHumanNumber}</p>}

      {so.status === "AWAITING_PAYMENT" && (
        <div className="flex flex-col gap-2 rounded border border-zinc-200 p-3">
          <p className="text-sm text-zinc-700">Cancel this overdue order</p>
          <input
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Reason"
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
          <button onClick={cancel} className="self-start rounded border border-red-300 px-3 py-1.5 text-xs text-red-700">
            Cancel overdue order
          </button>
        </div>
      )}

      {so.chainCompletedStages.includes("DISPATCH") && !so.deliveryConfirmedAt && (
        <button onClick={confirmDelivery} className="mt-3 rounded border border-zinc-300 px-3 py-1.5 text-xs text-zinc-700">
          Confirm delivery
        </button>
      )}
    </div>
  );
}
