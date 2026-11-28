// Ported from the reference (app/(purchase)/purchase-today/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import Link from "@/ref/next/link";

interface PurchaseOrder {
  id: string;
  humanNumber: string;
  type: "TRADE" | "STOCK";
  status: "PENDING_APPROVAL" | "ISSUED";
  seller?: { name: string };
}

/**
 * FAST-ORDER (LOCK-42) round-1 founder's answer (S2) — one new Today page per desk, an
 * explicit exception to "new menu items: 0" (no Purchase desk-home page existed at all
 * before this build). Purchase's own view of its Stock POs — raising is still done from
 * the existing "Raise PO" flow; approving is the Controller's job (see /controller-today).
 */
export default function PurchaseTodayPage() {
  const [stockPos, setStockPos] = useState<PurchaseOrder[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/purchase-orders?type=STOCK")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setStockPos(data.purchaseOrders ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const pending = stockPos.filter((p) => p.status === "PENDING_APPROVAL");
  const issued = stockPos.filter((p) => p.status === "ISSUED");

  return (
    <div className="mx-auto max-w-3xl p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-zinc-900">Today</h1>
        <Link href="/purchase-orders/new" className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
          Raise Stock PO
        </Link>
      </div>

      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Stock POs — waiting for Controller approval</h2>
      <div className="mb-6 flex flex-col gap-2">
        {pending.map((po) => (
          <Link key={po.id} href={`/purchase-orders/${po.id}`} className="flex items-center justify-between rounded border border-amber-200 bg-amber-50 p-3 text-sm">
            <span>
              <strong>{po.humanNumber}</strong> · {po.seller?.name}
            </span>
            <span className="rounded bg-amber-100 px-2 py-1 text-xs text-amber-800">Pending approval</span>
          </Link>
        ))}
        {pending.length === 0 && <p className="text-sm text-zinc-400">Nothing waiting.</p>}
      </div>

      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Stock POs — issued</h2>
      <div className="flex flex-col gap-2">
        {issued.map((po) => (
          <Link key={po.id} href={`/purchase-orders/${po.id}`} className="flex items-center justify-between rounded border border-zinc-200 p-3 text-sm">
            <span>
              <strong>{po.humanNumber}</strong> · {po.seller?.name}
            </span>
            <span className="rounded bg-emerald-100 px-2 py-1 text-xs text-emerald-800">Issued</span>
          </Link>
        ))}
        {issued.length === 0 && <p className="text-sm text-zinc-400">None yet.</p>}
      </div>
    </div>
  );
}
