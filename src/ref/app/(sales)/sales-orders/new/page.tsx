// Ported from the reference (app/(sales)/sales-orders/new/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/ref/next/navigation";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { NamePicker, type NamePickerOption } from "@/ref/components/forms/NamePicker";

interface Buyer {
  id: string;
  name: string;
}
interface AvailableConfirmation {
  id: string;
  productName: string | null;
  packLabel: string | null;
  boxes: number;
}

export default function NewSalesOrderPage() {
  const router = useRouter();
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [buyerId, setBuyerId] = useState<string | undefined>(undefined);
  const [available, setAvailable] = useState<AvailableConfirmation[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [insuranceElected, setInsuranceElected] = useState(true);
  const [insuranceDeclineReason, setInsuranceDeclineReason] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/buyers")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setBuyers(data.buyers ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const data = await (buyerId
        ? fetch(`/api/sales-orders/available-confirmations?buyerId=${buyerId}`).then((res) => res.json())
        : Promise.resolve({ confirmations: [] }));
      if (!cancelled) {
        setSelected(new Set());
        setAvailable(data.confirmations ?? []);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [buyerId]);

  const buyerOptions: NamePickerOption[] = buyers.map((b) => ({ id: b.id, label: b.name }));

  function toggle(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  async function submit() {
    setErrors({});
    if (!buyerId) {
      setErrors({ buyerId: "Select a buyer" });
      return;
    }
    if (selected.size === 0) {
      setErrors({ confirmationIds: "Select at least one confirmed take" });
      return;
    }
    if (!insuranceElected && !insuranceDeclineReason) {
      setErrors({ insuranceDeclineReason: "A reason is required when insurance is declined" });
      return;
    }

    setSubmitting(true);
    const res = await apiFetch("/api/sales-orders", {
      method: "POST",
      body: JSON.stringify({
        buyerId,
        confirmationIds: Array.from(selected),
        insuranceElected,
        insuranceDeclineReason: insuranceElected ? undefined : insuranceDeclineReason,
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const { field, message } = await readApiError(res);
      setErrors({ [field ?? "_form"]: message });
      return;
    }
    const data = await res.json();
    router.push(`/sales-orders/${data.salesOrder.id}`);
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Raise a sales order</h1>

      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-zinc-700">
          Buyer
          <NamePicker options={buyerOptions} value={buyerId} onChange={setBuyerId} placeholder="Search buyer…" />
          {errors.buyerId && <p className="text-xs text-red-600">{errors.buyerId}</p>}
        </label>

        {buyerId && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-zinc-700">Confirmed takes for this buyer</p>
            {available.length === 0 && <p className="text-sm text-zinc-500">Nothing confirmed and unordered for this buyer yet.</p>}
            {available.map((c) => (
              <label key={c.id} className="flex items-center gap-3 rounded border border-zinc-200 p-3 text-sm">
                <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggle(c.id)} className="h-5 w-5" />
                <span>
                  {c.productName ?? "Unknown product"} {c.packLabel ? `— ${c.packLabel}` : ""} · {c.boxes} boxes
                </span>
              </label>
            ))}
            {errors.confirmationIds && <p className="text-xs text-red-600">{errors.confirmationIds}</p>}
          </div>
        )}

        <label className="flex items-center gap-2 text-sm text-zinc-700">
          <input type="checkbox" checked={insuranceElected} onChange={(e) => setInsuranceElected(e.target.checked)} className="h-5 w-5" />
          Insurance elected
        </label>
        {!insuranceElected && (
          <label className="flex flex-col gap-1 text-sm text-zinc-700">
            Reason for declining insurance
            <input
              value={insuranceDeclineReason}
              onChange={(e) => setInsuranceDeclineReason(e.target.value)}
              className="rounded border border-zinc-300 px-3 py-2 text-sm"
            />
            {errors.insuranceDeclineReason && <p className="text-xs text-red-600">{errors.insuranceDeclineReason}</p>}
          </label>
        )}

        {errors._form && <p className="text-xs text-red-600">{errors._form}</p>}

        <button
          onClick={submit}
          disabled={submitting}
          className="self-start rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {submitting ? "Raising…" : "Raise sales order"}
        </button>
      </div>
    </div>
  );
}
