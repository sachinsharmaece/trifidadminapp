// Ported from the reference (app/(purchase)/purchase-orders/[id]/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useParams } from "@/ref/next/navigation";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { ChainStrip } from "@/ref/components/layout/ChainStrip";
import type { ChainStageKey } from "@/ref/lib/chain";

interface PurchaseOrder {
  id: string;
  humanNumber: string;
  salesOrderHumanNumber: string;
  seller?: { name: string };
  payable: { payable: boolean; gates: { arrived: boolean; inspected: boolean; billed: boolean }; reasons: string[] };
  lines: { id: string; productName: string; packLabel: string; boxes: number; sellerNetDisplay?: string }[];
  leg1: { dispatchedAt: string | null; mode: string | null };
  goodsInAt: string | null;
  sellerBillAt: string | null;
  margBill: { matched: boolean; invoiceNumber: string } | null;
  leg2: { dispatchedAt: string | null };
  chainStage: ChainStageKey;
  chainCompletedStages: ChainStageKey[];
}

export default function PurchaseOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [po, setPo] = useState<PurchaseOrder | null>(null);
  const [mode, setMode] = useState<"TRANSPORT" | "BUS">("TRANSPORT");
  const [transporterName, setTransporterName] = useState("");
  const [lrNumber, setLrNumber] = useState("");
  const [busNumber, setBusNumber] = useState("");
  const [driverName, setDriverName] = useState("");
  const [driverMobile, setDriverMobile] = useState("");
  const [freightTerms, setFreightTerms] = useState<"PAID" | "TO_PAY">("PAID");
  const [freightAmount, setFreightAmount] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/purchase-orders");
    const data = await res.json();
    setPo((data.purchaseOrders ?? []).find((p: PurchaseOrder) => p.id === id) ?? null);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/purchase-orders")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setPo((data.purchaseOrders ?? []).find((p: PurchaseOrder) => p.id === id) ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function dispatchLeg1() {
    setError(null);
    const res = await apiFetch(`/api/purchase-orders/${id}/leg1-dispatch`, {
      method: "POST",
      body: JSON.stringify({
        mode,
        transporterName: transporterName || undefined,
        lrNumber: lrNumber || undefined,
        busNumber: busNumber || undefined,
        driverName: driverName || undefined,
        driverMobile: driverMobile || undefined,
        freightTerms,
        freightAmountRupees: Number(freightAmount || 0),
      }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  if (!po) return <div className="p-8 text-sm text-zinc-500">Loading…</div>;

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">{po.humanNumber}</h1>
      <p className="mb-4 text-sm text-zinc-500">
        {po.salesOrderHumanNumber} {po.seller && `· ${po.seller.name}`}
      </p>

      <div className="mb-4">
        <ChainStrip currentStage={po.chainStage} completedStages={po.chainCompletedStages} />
      </div>

      <div className="mb-4 flex flex-col gap-2">
        {po.lines.map((l) => (
          <div key={l.id} className="rounded border border-zinc-200 p-3 text-sm">
            {l.productName} — {l.packLabel} · {l.boxes} boxes {l.sellerNetDisplay && `· ${l.sellerNetDisplay}`}
          </div>
        ))}
      </div>

      <div className="mb-4 rounded border border-zinc-200 p-3 text-sm">
        <p className="mb-1 font-medium text-zinc-900">Is this PO payable?</p>
        <p className={po.payable.payable ? "text-emerald-700" : "text-zinc-600"}>
          {po.payable.payable ? "Yes" : `No: ${po.payable.reasons.join(", ")}`}
        </p>
      </div>

      {!po.leg1.dispatchedAt ? (
        <div className="flex flex-col gap-2 rounded border border-zinc-200 p-3">
          <p className="text-sm font-medium text-zinc-900">Leg 1 dispatch</p>
          <select value={mode} onChange={(e) => setMode(e.target.value as "TRANSPORT" | "BUS")} className="rounded border border-zinc-300 px-3 py-2 text-sm">
            <option value="TRANSPORT">Transport</option>
            <option value="BUS">Bus</option>
          </select>
          {mode === "TRANSPORT" ? (
            <>
              <input placeholder="Transporter name" value={transporterName} onChange={(e) => setTransporterName(e.target.value)} className="rounded border border-zinc-300 px-3 py-2 text-sm" />
              <input placeholder="LR number" value={lrNumber} onChange={(e) => setLrNumber(e.target.value)} className="rounded border border-zinc-300 px-3 py-2 text-sm" />
            </>
          ) : (
            <>
              <input placeholder="Bus number" value={busNumber} onChange={(e) => setBusNumber(e.target.value)} className="rounded border border-zinc-300 px-3 py-2 text-sm" />
              <input placeholder="Driver name" value={driverName} onChange={(e) => setDriverName(e.target.value)} className="rounded border border-zinc-300 px-3 py-2 text-sm" />
              <input placeholder="Driver mobile (10 digits)" value={driverMobile} onChange={(e) => setDriverMobile(e.target.value)} className="rounded border border-zinc-300 px-3 py-2 text-sm" />
            </>
          )}
          <select value={freightTerms} onChange={(e) => setFreightTerms(e.target.value as "PAID" | "TO_PAY")} className="rounded border border-zinc-300 px-3 py-2 text-sm">
            <option value="PAID">Freight paid</option>
            <option value="TO_PAY">Freight to-pay</option>
          </select>
          <input placeholder="Freight amount ₹" value={freightAmount} onChange={(e) => setFreightAmount(e.target.value)} className="rounded border border-zinc-300 px-3 py-2 text-sm" />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button onClick={dispatchLeg1} className="self-start rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
            Record leg-1 dispatch
          </button>
        </div>
      ) : (
        <p className="text-sm text-zinc-600">Leg 1 dispatched ({po.leg1.mode})</p>
      )}

      {po.margBill && <p className="mt-3 text-sm text-zinc-600">Marg: {po.margBill.invoiceNumber} {po.margBill.matched ? "(matched)" : ""}</p>}
      {po.leg2.dispatchedAt && <p className="mt-1 text-sm text-zinc-600">Leg 2 dispatched</p>}
    </div>
  );
}
