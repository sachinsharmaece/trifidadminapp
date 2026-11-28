// Ported from the reference (app/(logistics)/goods-in/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { QuantityStepper } from "@/ref/components/forms/QuantityStepper";

interface PurchaseOrder {
  id: string;
  humanNumber: string;
  salesOrderHumanNumber: string;
  lines: { productName: string; packLabel: string; boxes: number }[];
  leg1: { dispatchedAt: string | null };
  goodsInAt: string | null;
}

export default function GoodsInPage() {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [cases, setCases] = useState<Record<string, number | undefined>>({});
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/purchase-orders");
    const data = await res.json();
    setPurchaseOrders(data.purchaseOrders ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/purchase-orders")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setPurchaseOrders(data.purchaseOrders ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const pending = purchaseOrders.filter((po) => po.leg1.dispatchedAt && !po.goodsInAt);

  async function submit(id: string) {
    setError(null);
    const casesReceived = cases[id];
    if (!casesReceived) {
      setError("Enter the number of cases received");
      return;
    }
    const res = await apiFetch(`/api/purchase-orders/${id}/goods-in`, { method: "POST", body: JSON.stringify({ casesReceived }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setOpenId(null);
    setCases((c) => ({ ...c, [id]: undefined }));
    await load();
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Goods-in at Indore</h1>

      <div className="flex flex-col gap-2">
        {pending.map((po) => (
          <div key={po.id} className="rounded border border-zinc-200">
            <button
              type="button"
              onClick={() => setOpenId(openId === po.id ? null : po.id)}
              className="flex w-full items-center justify-between px-4 py-4 text-left"
            >
              <span className="text-sm">
                <strong>{po.humanNumber}</strong> · {po.salesOrderHumanNumber}
                <div className="text-xs text-zinc-500">
                  {po.lines.map((l) => `${l.productName} — ${l.packLabel} · ${l.boxes} boxes`).join(", ")}
                </div>
              </span>
              <span className="text-zinc-400">▶</span>
            </button>
            {openId === po.id && (
              <div className="flex flex-col gap-2 border-t border-zinc-100 p-4">
                <label className="flex flex-col gap-1 text-sm text-zinc-700">
                  Cases received
                  <QuantityStepper value={cases[po.id]} onChange={(v) => setCases((c) => ({ ...c, [po.id]: v }))} />
                </label>
                {error && <p className="text-xs text-red-600">{error}</p>}
                <button onClick={() => submit(po.id)} className="self-start rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
                  Record goods-in
                </button>
              </div>
            )}
          </div>
        ))}
        {pending.length === 0 && <p className="text-sm text-zinc-500">Nothing dispatched and awaiting goods-in right now.</p>}
      </div>
    </div>
  );
}
