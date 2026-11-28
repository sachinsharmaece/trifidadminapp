// Ported from the reference (app/(logistics)/dispatch-leg2/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { isValidMobile } from "@/ref/lib/mobile";

interface PurchaseOrder {
  id: string;
  humanNumber: string;
  salesOrderHumanNumber: string;
  lines: { productName: string; packLabel: string; boxes: number }[];
  margBill: { matched: boolean; invoiceNumber: string } | null;
  leg2: { dispatchedAt: string | null };
}

interface Draft {
  mode: "TRANSPORT" | "BUS";
  transporterName: string;
  lrNumber: string;
  busNumber: string;
  driverName: string;
  driverMobile: string;
}

function emptyDraft(): Draft {
  return { mode: "TRANSPORT", transporterName: "", lrNumber: "", busNumber: "", driverName: "", driverMobile: "" };
}

export default function DispatchLeg2Page() {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [error, setError] = useState<string | null>(null);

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

  const pending = purchaseOrders.filter((po) => po.margBill?.matched && !po.leg2.dispatchedAt);

  function draftFor(id: string) {
    return drafts[id] ?? emptyDraft();
  }
  function updateDraft(id: string, patch: Partial<Draft>) {
    setDrafts((d) => ({ ...d, [id]: { ...draftFor(id), ...patch } }));
  }

  async function submit(id: string) {
    setError(null);
    const draft = draftFor(id);
    if (draft.mode === "BUS") {
      if (!draft.busNumber || !draft.driverName || !isValidMobile(draft.driverMobile)) {
        setError("Fill in bus number, driver name, and a 10-digit driver mobile");
        return;
      }
    } else if (!draft.transporterName || !draft.lrNumber) {
      setError("Fill in transporter name and LR number");
      return;
    }
    const res = await apiFetch(`/api/purchase-orders/${id}/leg2-dispatch`, {
      method: "POST",
      body: JSON.stringify({
        mode: draft.mode,
        transporterName: draft.transporterName || undefined,
        lrNumber: draft.lrNumber || undefined,
        busNumber: draft.busNumber || undefined,
        driverName: draft.driverName || undefined,
        driverMobile: draft.driverMobile || undefined,
      }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setOpenId(null);
    setDrafts((d) => ({ ...d, [id]: emptyDraft() }));
    await load();
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Dispatch (leg 2)</h1>

      <div className="flex flex-col gap-2">
        {pending.map((po) => {
          const draft = draftFor(po.id);
          return (
            <div key={po.id} className="rounded border border-zinc-200">
              <button
                type="button"
                onClick={() => setOpenId(openId === po.id ? null : po.id)}
                className="flex w-full items-center justify-between px-4 py-4 text-left"
              >
                <span className="text-sm">
                  <strong>{po.humanNumber}</strong> · {po.salesOrderHumanNumber}
                  <div className="text-xs text-zinc-500">{po.lines.map((l) => `${l.productName} — ${l.packLabel}`).join(", ")} · Marg matched</div>
                </span>
                <span className="text-zinc-400">▶</span>
              </button>
              {openId === po.id && (
                <div className="flex flex-col gap-2 border-t border-zinc-100 p-4">
                  <select
                    value={draft.mode}
                    onChange={(e) => updateDraft(po.id, { mode: e.target.value as "TRANSPORT" | "BUS" })}
                    className="rounded border border-zinc-300 px-3 py-2 text-sm"
                  >
                    <option value="TRANSPORT">Transport</option>
                    <option value="BUS">Bus</option>
                  </select>
                  {draft.mode === "TRANSPORT" ? (
                    <>
                      <input
                        placeholder="Transporter name"
                        value={draft.transporterName}
                        onChange={(e) => updateDraft(po.id, { transporterName: e.target.value })}
                        className="rounded border border-zinc-300 px-3 py-2 text-sm"
                      />
                      <input
                        placeholder="LR number"
                        value={draft.lrNumber}
                        onChange={(e) => updateDraft(po.id, { lrNumber: e.target.value })}
                        className="rounded border border-zinc-300 px-3 py-2 text-sm"
                      />
                    </>
                  ) : (
                    <>
                      <input
                        placeholder="Bus number"
                        value={draft.busNumber}
                        onChange={(e) => updateDraft(po.id, { busNumber: e.target.value })}
                        className="rounded border border-zinc-300 px-3 py-2 text-sm"
                      />
                      <input
                        placeholder="Driver name"
                        value={draft.driverName}
                        onChange={(e) => updateDraft(po.id, { driverName: e.target.value })}
                        className="rounded border border-zinc-300 px-3 py-2 text-sm"
                      />
                      <input
                        placeholder="Driver mobile (10 digits)"
                        value={draft.driverMobile}
                        onChange={(e) => updateDraft(po.id, { driverMobile: e.target.value })}
                        className="rounded border border-zinc-300 px-3 py-2 text-sm"
                      />
                    </>
                  )}
                  <p className="text-xs text-zinc-500">Freight is always to-pay for leg 2.</p>
                  {error && <p className="text-xs text-red-600">{error}</p>}
                  <button onClick={() => submit(po.id)} className="self-start rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
                    Record leg-2 dispatch
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {pending.length === 0 && <p className="text-sm text-zinc-500">Nothing Marg-matched and awaiting leg-2 dispatch right now.</p>}
      </div>
    </div>
  );
}
