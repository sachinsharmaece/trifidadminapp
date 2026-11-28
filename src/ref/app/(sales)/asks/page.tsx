// Ported from the reference (app/(sales)/asks/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { DateDisplay } from "@/ref/components/forms/DateDisplay";

interface AskRow {
  id: string;
  humanCode: string;
  buyer?: { name: string };
  product: { name: string };
  sku: { packLabel: string } | null;
  quantity: number;
  reasonCode: string | null;
  status: string;
  createdAt: string;
}

export default function AsksPage() {
  const [asks, setAsks] = useState<AskRow[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/asks")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setAsks(data.asks ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Asks</h1>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-zinc-500">
            <th className="py-2">Code</th>
            <th className="py-2">Buyer</th>
            <th className="py-2">Product</th>
            <th className="py-2">Qty (boxes)</th>
            <th className="py-2">Status</th>
            <th className="py-2">Created</th>
          </tr>
        </thead>
        <tbody>
          {asks.map((a) => (
            <tr key={a.id} className="border-t border-zinc-100">
              <td className="py-2">{a.humanCode}</td>
              <td className="py-2">{a.buyer?.name ?? "—"}</td>
              <td className="py-2">
                {a.product.name}
                {a.sku ? ` — ${a.sku.packLabel}` : ""}
              </td>
              <td className="py-2">{a.quantity}</td>
              <td className="py-2">{a.status}</td>
              <td className="py-2">
                <DateDisplay date={a.createdAt} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
