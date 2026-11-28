// Ported from the reference (app/(accounts)/registers/purchase/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";

interface Row {
  humanNumber: string;
  sellerName: string;
  totalDisplay: string;
  paidAt: string | null;
}

export default function PurchaseRegisterPage() {
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/registers/purchase")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setRows(data.register ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Purchase register</h1>
      <div className="flex flex-col gap-2">
        {rows.map((r) => (
          <div key={r.humanNumber} className="rounded border border-zinc-200 p-3 text-sm">
            {r.humanNumber} · {r.sellerName} · {r.totalDisplay} {r.paidAt && "· paid"}
          </div>
        ))}
        {rows.length === 0 && <p className="text-sm text-zinc-500">No purchase orders yet.</p>}
      </div>
    </div>
  );
}
