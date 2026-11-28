// Ported from the reference (app/(purchase)/confirmations/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { QuantityStepper } from "@/ref/components/forms/QuantityStepper";

interface Confirmation {
  id: string;
  seller: { name: string };
  source: string;
  status: string;
  productName: string | null;
  packLabel: string | null;
  quantityBoxes: number;
}

const CURRENT_YEAR = new Date().getFullYear();

// "25-27" = produced 2025, expires 2027 (2-year shelf life window); the stored value is
// just the expiry year. Centered on the current year so "26-28" is the default in 2026.
const YEAR_RANGE_OPTIONS = [-2, -1, 0, 1, 2].map((offset) => {
  const producedYear = CURRENT_YEAR + offset;
  const expiryYear = producedYear + 2;
  return {
    value: String(expiryYear),
    label: `${String(producedYear).slice(-2)}-${String(expiryYear).slice(-2)}`,
  };
});
const DEFAULT_EXPIRY_YEAR = String(CURRENT_YEAR + 2);

const MONTH_OPTIONS = [
  { value: "", label: "Any month" },
  { value: "01", label: "Jan" },
  { value: "02", label: "Feb" },
  { value: "03", label: "Mar" },
  { value: "04", label: "Apr" },
  { value: "05", label: "May" },
  { value: "06", label: "Jun" },
  { value: "07", label: "Jul" },
  { value: "08", label: "Aug" },
  { value: "09", label: "Sep" },
  { value: "10", label: "Oct" },
  { value: "11", label: "Nov" },
  { value: "12", label: "Dec" },
];

export default function ConfirmationsPage() {
  const [confirmations, setConfirmations] = useState<Confirmation[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmedBoxes, setConfirmedBoxes] = useState<number | undefined>(undefined);
  const [expiryYear, setExpiryYear] = useState(DEFAULT_EXPIRY_YEAR);
  const [expiryMonth, setExpiryMonth] = useState(""); // blank = any month, optional
  const [fromMyStock, setFromMyStock] = useState(false);
  const [batchNumber, setBatchNumber] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function load() {
    const res = await fetch("/api/confirmations");
    const data = await res.json();
    setConfirmations((data.confirmations ?? []).filter((c: Confirmation) => c.status === "PENDING"));
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/confirmations")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setConfirmations((data.confirmations ?? []).filter((c: Confirmation) => c.status === "PENDING"));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function confirm(id: string) {
    setErrors({});
    if (confirmedBoxes === undefined) {
      setErrors({ confirmedBoxes: "Enter how many boxes the seller can supply." });
      return;
    }
    const confirmedExpiryMonth = expiryMonth ? `${expiryYear}-${expiryMonth}` : expiryYear;
    const res = await apiFetch(`/api/confirmations/${id}/confirm`, {
      method: "POST",
      body: JSON.stringify({
        confirmedBoxes,
        confirmedExpiryMonth,
        batchNumber: batchNumber || undefined,
        fromMyStock,
      }),
    });
    if (!res.ok) {
      const { field, message } = await readApiError(res);
      setErrors({ [field ?? "_form"]: message });
      return;
    }
    setOpenId(null);
    setConfirmedBoxes(undefined);
    setExpiryYear(DEFAULT_EXPIRY_YEAR);
    setExpiryMonth("");
    setBatchNumber("");
    setFromMyStock(false);
    await load();
  }

  function openConfirm(c: Confirmation) {
    setErrors({});
    setOpenId(openId === c.id ? null : c.id);
    setConfirmedBoxes(c.quantityBoxes); // defaults to the full pile — edit down for a short supply
  }

  async function requote(id: string) {
    await apiFetch(`/api/confirmations/${id}/requote`, { method: "POST" });
    await load();
  }

  async function decline(id: string) {
    await apiFetch(`/api/confirmations/${id}/decline`, { method: "POST" });
    await load();
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Confirmations</h1>

      <div className="flex flex-col gap-3">
        {confirmations.map((c) => (
          <div key={c.id} className="rounded border border-zinc-200 p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm">
                <strong>{c.productName ?? "Unknown product"}</strong>
                {c.packLabel ? ` — ${c.packLabel}` : ""} · {c.quantityBoxes} boxes · seller{" "}
                <strong>{c.seller.name}</strong>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => openConfirm(c)}
                  className="rounded bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white"
                >
                  Confirm
                </button>
                <button onClick={() => requote(c.id)} className="rounded border border-zinc-300 px-3 py-1.5 text-xs">
                  Requote
                </button>
                <button onClick={() => decline(c.id)} className="rounded border border-zinc-300 px-3 py-1.5 text-xs">
                  Decline
                </button>
              </div>
            </div>

            {openId === c.id && (
              <div className="mt-3 flex flex-col gap-2 border-t border-zinc-100 pt-3">
                <label className="flex flex-col gap-1 text-sm text-zinc-700">
                  Boxes he can supply (of {c.quantityBoxes} requested)
                  <QuantityStepper value={confirmedBoxes} onChange={setConfirmedBoxes} min={1} max={c.quantityBoxes} />
                  {errors.confirmedBoxes && <p className="text-xs text-red-600">{errors.confirmedBoxes}</p>}
                </label>
                <label className="flex flex-col gap-1 text-sm text-zinc-700">
                  Expiry (produced-expiry years)
                  <select
                    value={expiryYear}
                    onChange={(e) => setExpiryYear(e.target.value)}
                    className="rounded border border-zinc-300 px-3 py-2 text-sm"
                  >
                    {YEAR_RANGE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-sm text-zinc-700">
                  Month (optional)
                  <select
                    value={expiryMonth}
                    onChange={(e) => setExpiryMonth(e.target.value)}
                    className="rounded border border-zinc-300 px-3 py-2 text-sm"
                  >
                    {MONTH_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center gap-2 text-sm text-zinc-700">
                  <input type="checkbox" checked={fromMyStock} onChange={(e) => setFromMyStock(e.target.checked)} />
                  From my stock
                </label>
                {fromMyStock && (
                  <label className="flex flex-col gap-1 text-sm text-zinc-700">
                    Batch number
                    <input
                      value={batchNumber}
                      onChange={(e) => setBatchNumber(e.target.value)}
                      className="rounded border border-zinc-300 px-3 py-2 text-sm"
                    />
                    {errors.batchNumber && <p className="text-xs text-red-600">{errors.batchNumber}</p>}
                  </label>
                )}
                {errors._form && <p className="text-xs text-red-600">{errors._form}</p>}
                <button onClick={() => confirm(c.id)} className="self-start rounded bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white">
                  Submit confirmation
                </button>
              </div>
            )}
          </div>
        ))}
        {confirmations.length === 0 && <p className="text-sm text-zinc-500">Nothing pending.</p>}
      </div>
    </div>
  );
}
