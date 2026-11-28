// Ported from the reference (app/(sales)/sales-orders/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import Link from "@/ref/next/link";

interface SalesOrder {
  id: string;
  humanNumber: string;
  status: string;
  buyer?: { name: string };
  totalDisplay?: string;
  paymentWindow: { overdue: boolean; label: string } | null;
}

export default function SalesOrdersPage() {
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/sales-orders")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setSalesOrders(data.salesOrders ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-zinc-900">Sales orders</h1>
        <Link href="/sales-orders/new" className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
          Raise SO
        </Link>
      </div>

      <div className="flex flex-col gap-2">
        {salesOrders.map((so) => (
          <Link
            key={so.id}
            href={`/sales-orders/${so.id}`}
            className="flex items-center justify-between rounded border border-zinc-200 p-4 hover:bg-zinc-50"
          >
            <div className="text-sm">
              <strong>{so.humanNumber}</strong>
              {so.buyer && <> · {so.buyer.name}</>}
              {so.totalDisplay && <> · {so.totalDisplay}</>}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded bg-zinc-100 px-2 py-1 text-zinc-600">{so.status}</span>
              {so.paymentWindow && (
                <span className={so.paymentWindow.overdue ? "text-red-600" : "text-zinc-500"}>{so.paymentWindow.label}</span>
              )}
            </div>
          </Link>
        ))}
        {salesOrders.length === 0 && <p className="text-sm text-zinc-500">No sales orders yet.</p>}
      </div>
    </div>
  );
}
