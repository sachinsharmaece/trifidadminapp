// Ported from the reference (app/(purchase)/purchase-orders/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import Link from "@/ref/next/link";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { useRole } from "@/ref/lib/funnel/RoleContext";

interface PurchaseOrder {
  id: string;
  humanNumber: string;
  salesOrderHumanNumber: string | null;
  type: "TRADE" | "STOCK";
  status: "PENDING_APPROVAL" | "ISSUED";
  seller?: { name: string };
  payable: { payable: boolean; reasons: string[] };
}

// FAST-ORDER (LOCK-42) L42.12 — Stock POs show their approval state (PENDING_APPROVAL /
// ISSUED) and have no SO field at all.
export default function PurchaseOrdersPage() {
  const role = useRole();
  const canApproveStock = role === "ADMIN" || role === "CONTROLLER" || role === "FOUNDER";
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/purchase-orders").then((r) => r.json());
    setPurchaseOrders(res.purchaseOrders ?? []);
  }

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, []);

  async function approve(id: string) {
    setError(null);
    const res = await apiFetch(`/api/purchase-orders/${id}/approve`, { method: "POST" });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-zinc-900">Purchase orders</h1>
        <Link href="/purchase-orders/new" className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
          Raise PO
        </Link>
      </div>
      {error && <p className="mb-3 text-xs text-red-600">{error}</p>}

      <div className="flex flex-col gap-2">
        {purchaseOrders.map((po) => (
          <div key={po.id} className="flex items-center justify-between gap-2 rounded border border-zinc-200 p-4 hover:bg-zinc-50">
            <Link href={`/purchase-orders/${po.id}`} className="flex-1 text-sm">
              <strong>{po.humanNumber}</strong>
              {po.type === "STOCK" ? (
                <span className="ml-1 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">Stock</span>
              ) : (
                <> · {po.salesOrderHumanNumber}</>
              )}
              {po.seller && <> · {po.seller.name}</>}
            </Link>
            {po.type === "STOCK" ? (
              <span className={`rounded px-2 py-1 text-xs ${po.status === "ISSUED" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                {po.status === "ISSUED" ? "Issued" : "Pending approval"}
              </span>
            ) : (
              <span className={`rounded px-2 py-1 text-xs ${po.payable.payable ? "bg-emerald-100 text-emerald-800" : "bg-zinc-100 text-zinc-600"}`}>
                {po.payable.payable ? "Payable" : po.payable.reasons.join(", ")}
              </span>
            )}
            {po.type === "STOCK" && po.status === "PENDING_APPROVAL" && canApproveStock && (
              <button type="button" onClick={() => approve(po.id)} className="min-h-11 rounded border border-zinc-300 px-3 text-xs">
                Approve
              </button>
            )}
          </div>
        ))}
        {purchaseOrders.length === 0 && <p className="text-sm text-zinc-500">No purchase orders yet.</p>}
      </div>
    </div>
  );
}
