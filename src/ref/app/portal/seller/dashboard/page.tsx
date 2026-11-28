// Ported from the reference (app/portal/seller/dashboard/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";

interface Listing {
  id: string;
  product: string;
  pack: string;
  rateDisplay: string;
  status: string;
  quantityBoxes: number;
}

interface Confirmation {
  id: string;
  product: string | null;
  pack: string | null;
  status: string;
  quantityBoxes: number;
  confirmedBoxes: number | null;
}

interface PurchaseOrderLine {
  id: string;
  product: string;
  pack: string;
  boxes: number;
}

interface PurchaseOrder {
  id: string;
  humanNumber: string;
  goodsInAt: string | null;
  sellerBillAt: string | null;
  leg2DispatchedAt: string | null;
  paidAt: string | null;
  lines: PurchaseOrderLine[];
}

function poStatus(po: PurchaseOrder): string {
  if (po.paidAt) return "Paid";
  if (po.leg2DispatchedAt) return "Dispatched";
  if (po.sellerBillAt) return "Bill received";
  if (po.goodsInAt) return "Goods received";
  return "Awaiting dispatch";
}

export default function SellerPortalDashboardPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [confirmations, setConfirmations] = useState<Confirmation[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/portal/seller/listings").then((r) => r.json()),
      fetch("/api/portal/seller/confirmations").then((r) => r.json()),
      fetch("/api/portal/seller/purchase-orders").then((r) => r.json()),
    ]).then(([listingsData, confData, poData]) => {
      if (cancelled) return;
      setListings(listingsData.listings ?? []);
      setConfirmations(confData.confirmations ?? []);
      setPurchaseOrders(poData.purchaseOrders ?? []);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <div className="p-8 text-sm text-zinc-400">Loading…</div>;

  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-8">
      <section className="mb-6">
        <h2 className="mb-2 text-sm font-semibold text-zinc-900">My purchase orders</h2>
        <div className="flex flex-col divide-y divide-zinc-100 rounded border border-zinc-200 bg-white">
          {purchaseOrders.map((po) => (
            <div key={po.id} className="px-4 py-3 text-sm">
              <div className="flex items-center justify-between">
                <span>{po.humanNumber}</span>
                <span className="text-zinc-500">{poStatus(po)}</span>
              </div>
              <div className="mt-1 text-xs text-zinc-400">
                {po.lines.map((l) => `${l.product} — ${l.pack} × ${l.boxes}`).join(", ")}
              </div>
            </div>
          ))}
          {purchaseOrders.length === 0 && <p className="px-4 py-3 text-sm text-zinc-400">No purchase orders yet.</p>}
        </div>
      </section>

      <section className="mb-6">
        <h2 className="mb-2 text-sm font-semibold text-zinc-900">My confirmations</h2>
        <div className="flex flex-col divide-y divide-zinc-100 rounded border border-zinc-200 bg-white">
          {confirmations.map((c) => (
            <div key={c.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <span>
                {c.product ?? "—"} {c.pack && `— ${c.pack}`}
              </span>
              <span className="text-zinc-500">{c.status}</span>
              <span>{c.confirmedBoxes ?? c.quantityBoxes} boxes</span>
            </div>
          ))}
          {confirmations.length === 0 && <p className="px-4 py-3 text-sm text-zinc-400">No confirmations yet.</p>}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-zinc-900">My listings</h2>
        <div className="flex flex-col divide-y divide-zinc-100 rounded border border-zinc-200 bg-white">
          {listings.map((l) => (
            <div key={l.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <span>
                {l.product} — {l.pack}
              </span>
              <strong>{l.rateDisplay}</strong>
              <span className="text-xs text-zinc-400">{l.status}</span>
            </div>
          ))}
          {listings.length === 0 && <p className="px-4 py-3 text-sm text-zinc-400">No listings yet.</p>}
        </div>
      </section>
    </div>
  );
}
