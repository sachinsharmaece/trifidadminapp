// Ported from the reference (app/(purchase)/purchase-orders/new/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/ref/next/navigation";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { QuantityStepper } from "@/ref/components/forms/QuantityStepper";
import { CurrencyInput } from "@/ref/components/forms/CurrencyInput";

interface SalesOrder {
  id: string;
  humanNumber: string;
  status: string;
  purchaseOrderHumanNumber: string | null;
  lines: { seller?: { name: string } }[];
}
interface Seller {
  id: string;
  name: string;
  isHouse: boolean;
}
interface Sku {
  id: string;
  packLabel: string;
  unitsPerBox: number;
  product: { name: string };
}
interface StockLine {
  skuId: string;
  sellerNetRupeesPerUnit: number | undefined;
  boxes: number | undefined;
}

// FAST-ORDER (LOCK-42) L42.12 — "the existing PO create screen" gains a type selector:
// TRADE (unchanged, against a paid SO) or STOCK (buys into TriFid Stock, no SO, Controller
// approval before it issues).
export default function NewPurchaseOrderPage() {
  const router = useRouter();
  const [type, setType] = useState<"TRADE" | "STOCK">("TRADE");

  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [salesOrderId, setSalesOrderId] = useState<string | undefined>(undefined);

  const [sellers, setSellers] = useState<Seller[]>([]);
  const [skus, setSkus] = useState<Sku[]>([]);
  const [stockSellerId, setStockSellerId] = useState<string | undefined>(undefined);
  const [dispatchDueDate, setDispatchDueDate] = useState("");
  const [lines, setLines] = useState<Record<string, StockLine>>({});

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/sales-orders")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setSalesOrders((data.salesOrders ?? []).filter((s: SalesOrder) => s.status === "PAID" && !s.purchaseOrderHumanNumber));
      });
    fetch("/api/sellers")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setSellers((data.sellers ?? []).filter((s: Seller) => !s.isHouse));
      });
    fetch("/api/masters/skus")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setSkus(data.skus ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function lineFor(skuId: string): StockLine {
    return lines[skuId] ?? { skuId, sellerNetRupeesPerUnit: undefined, boxes: undefined };
  }
  function setLine(skuId: string, patch: Partial<StockLine>) {
    setLines((ls) => ({ ...ls, [skuId]: { ...lineFor(skuId), ...patch } }));
  }

  async function submitTrade() {
    setError(null);
    if (!salesOrderId) {
      setError("Select a paid sales order");
      return;
    }
    setSubmitting(true);
    const res = await apiFetch("/api/purchase-orders", { method: "POST", body: JSON.stringify({ type: "TRADE", salesOrderId }) });
    setSubmitting(false);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    const data = await res.json();
    router.push(`/purchase-orders/${data.purchaseOrder.id}`);
  }

  async function submitStock() {
    setError(null);
    const activeLines = Object.values(lines).filter((l) => l.boxes && l.sellerNetRupeesPerUnit);
    if (!stockSellerId || !dispatchDueDate || activeLines.length === 0) {
      setError("Select a seller, a dispatch due date, and at least one line with a rate and boxes.");
      return;
    }
    setSubmitting(true);
    const res = await apiFetch("/api/purchase-orders", {
      method: "POST",
      body: JSON.stringify({
        type: "STOCK",
        sellerId: stockSellerId,
        dispatchDueDate,
        lines: activeLines.map((l) => {
          const sku = skus.find((s) => s.id === l.skuId)!;
          return { skuId: l.skuId, sellerNetRupeesPerUnit: l.sellerNetRupeesPerUnit, unitsPerBoxAtOrder: sku.unitsPerBox, boxes: l.boxes };
        }),
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    const data = await res.json();
    router.push(`/purchase-orders/${data.purchaseOrder.id}`);
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Raise a purchase order</h1>

      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={() => setType("TRADE")}
          className={`min-h-11 rounded border px-3 py-2 text-sm ${type === "TRADE" ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 text-zinc-700"}`}
        >
          Trade (against an SO)
        </button>
        <button
          type="button"
          onClick={() => setType("STOCK")}
          className={`min-h-11 rounded border px-3 py-2 text-sm ${type === "STOCK" ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 text-zinc-700"}`}
        >
          Stock (into TriFid Stock)
        </button>
      </div>

      {type === "TRADE" ? (
        <div className="flex flex-col gap-2">
          {salesOrders.map((so) => (
            <label key={so.id} className="flex items-center gap-3 rounded border border-zinc-200 p-3 text-sm">
              <input type="radio" name="so" checked={salesOrderId === so.id} onChange={() => setSalesOrderId(so.id)} className="h-5 w-5" />
              <span>
                {so.humanNumber} {so.lines[0]?.seller && `· ${so.lines[0].seller.name}`}
              </span>
            </label>
          ))}
          {salesOrders.length === 0 && <p className="text-sm text-zinc-500">No paid SOs without a PO yet.</p>}
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button onClick={submitTrade} disabled={submitting} className="self-start rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
            {submitting ? "Raising…" : "Raise purchase order"}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-zinc-500">
            A Stock PO buys into TriFid Stock from an outside seller, with no sale order behind it. The Controller approves it (maker ≠ creator) before it
            issues, then it follows the normal seller dispatch → dock → inspection.
          </p>
          <label className="text-xs text-zinc-600">
            Seller
            <select value={stockSellerId ?? ""} onChange={(e) => setStockSellerId(e.target.value || undefined)} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-sm">
              <option value="">Select…</option>
              {sellers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-zinc-600">
            Dispatch due date
            <input type="date" value={dispatchDueDate} onChange={(e) => setDispatchDueDate(e.target.value)} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-sm" />
          </label>

          <div className="rounded border border-zinc-200">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-2 py-1 text-left">SKU</th>
                  <th className="px-2 py-1 text-right">Rate (₹/unit)</th>
                  <th className="px-2 py-1 text-right">Boxes</th>
                </tr>
              </thead>
              <tbody>
                {skus.map((sku) => {
                  const line = lineFor(sku.id);
                  return (
                    <tr key={sku.id} className="border-t border-zinc-100">
                      <td className="px-2 py-1">
                        {sku.product.name} — {sku.packLabel}
                      </td>
                      <td className="px-2 py-1 text-right">
                        <CurrencyInput value={line.sellerNetRupeesPerUnit} onChange={(v) => setLine(sku.id, { sellerNetRupeesPerUnit: v })} />
                      </td>
                      <td className="px-2 py-1 text-right">
                        <QuantityStepper value={line.boxes} onChange={(v) => setLine(sku.id, { boxes: v })} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}
          <button onClick={submitStock} disabled={submitting} className="self-start rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
            {submitting ? "Raising…" : "Raise Stock PO"}
          </button>
        </div>
      )}
    </div>
  );
}
