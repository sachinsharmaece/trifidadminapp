// Ported from the reference (app/(accounts)/marg/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

export default function MargPage() {
  const [purchaseOrders, setPurchaseOrders] = useState<
    { id: string; humanNumber: string; salesOrderHumanNumber: string; sellerBillAt: string | null; margBill: { matched: boolean } | null }[]
  >([]);
  const [poId, setPoId] = useState<string | undefined>(undefined);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [ewayBillNumber, setEwayBillNumber] = useState("");
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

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

  async function submit() {
    setError(null);
    setSuccess(null);
    if (!poId || !invoiceNumber || !ewayBillNumber || !value) {
      setError("Fill in PO, invoice number, e-way bill number, and value");
      return;
    }
    const res = await apiFetch(`/api/purchase-orders/${poId}/marg`, {
      method: "POST",
      body: JSON.stringify({ invoiceNumber, ewayBillNumber, valueRupees: Number(value) }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setSuccess("Matched and booked");
    setInvoiceNumber("");
    setEwayBillNumber("");
    setValue("");
    await load();
  }

  const eligible = purchaseOrders.filter((po) => po.sellerBillAt && !po.margBill?.matched);

  return (
    <div className="mx-auto max-w-md p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Marg</h1>

      <div className="flex flex-col gap-3">
        <select value={poId ?? ""} onChange={(e) => setPoId(e.target.value || undefined)} className="rounded border border-zinc-300 px-3 py-2 text-sm">
          <option value="">Select PO (seller bill must be on file)</option>
          {eligible.map((po) => (
            <option key={po.id} value={po.id}>
              {po.humanNumber} — {po.salesOrderHumanNumber}
            </option>
          ))}
        </select>
        <input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="Invoice number" className="rounded border border-zinc-300 px-3 py-2 text-sm" />
        <input value={ewayBillNumber} onChange={(e) => setEwayBillNumber(e.target.value)} placeholder="E-way bill number" className="rounded border border-zinc-300 px-3 py-2 text-sm" />
        <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Value ₹" className="rounded border border-zinc-300 px-3 py-2 text-sm" />
        {error && <p className="text-xs text-red-600">{error}</p>}
        {success && <p className="text-xs text-emerald-700">{success}</p>}
        <button onClick={submit} className="self-start rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
          Key invoice
        </button>
      </div>
    </div>
  );
}
