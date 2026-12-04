// Ported from the reference (app/(logistics)/logistics-trade-queue/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { ActionForm, type Trade, type ReasonCode, type BankAccount } from "@/ref/components/funnel/FunnelBoard";

// Logistics' own queue view: s5 dock check, b9 outward dispatch — movement only, no
// rates (the ActionForm pieces reused here never render seller/buyer money for this role
// since the API already redacts it before it reaches the browser).
export default function LogisticsTradeQueuePage() {
  const [sellerTrades, setSellerTrades] = useState<Trade[]>([]);
  const [buyerTrades, setBuyerTrades] = useState<Trade[]>([]);
  const [openRowId, setOpenRowId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Record<string, unknown>>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reasonCodes, setReasonCodes] = useState<ReasonCode[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);

  async function load() {
    const [sellerRes, buyerRes] = await Promise.all([fetch("/api/trades?side=seller").then((r) => r.json()), fetch("/api/trades?side=buyer").then((r) => r.json())]);
    setSellerTrades((sellerRes.trades ?? []).filter((t: Trade) => t.sellerStage === "S5_DISPATCHED"));
    setBuyerTrades((buyerRes.trades ?? []).filter((t: Trade) => t.buyerStage === "B8_BILLED"));
  }

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/trades?side=seller").then((r) => r.json()),
      fetch("/api/trades?side=buyer").then((r) => r.json()),
      fetch("/api/masters/reason-codes").then((r) => r.json()),
      fetch("/api/masters/bank-accounts").then((r) => r.json()),
    ]).then(([sellerRes, buyerRes, reasonRes, bankRes]) => {
      if (cancelled) return;
      setSellerTrades((sellerRes.trades ?? []).filter((t: Trade) => t.sellerStage === "S5_DISPATCHED"));
      setBuyerTrades((buyerRes.trades ?? []).filter((t: Trade) => t.buyerStage === "B8_BILLED"));
      setReasonCodes(reasonRes.reasonCodes ?? []);
      setBankAccounts(bankRes.bankAccounts ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function draft(tradeId: string) {
    return drafts[tradeId] ?? {};
  }
  function setDraft(tradeId: string, patch: Record<string, unknown>) {
    setDrafts((d) => ({ ...d, [tradeId]: { ...draft(tradeId), ...patch } }));
  }

  async function uploadFile(trade: Trade, field: string, file: File) {
    const form = new FormData();
    form.append("file", file);
    form.append("field", field);
    const res = await fetch(`/api/trades/${trade.id}/documents`, { method: "POST", body: form });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setErrors((e) => ({ ...e, [trade.id]: message }));
      return;
    }
    const data = await res.json();
    setDraft(trade.id, { [field]: data.fileId });
  }

  async function push(trade: Trade, actionId: string, payload: Record<string, unknown>) {
    setErrors((e) => ({ ...e, [trade.id]: "" }));
    const res = await apiFetch(`/api/trades/${trade.id}/push`, { method: "POST", body: JSON.stringify({ actionId, payload, expectedVersion: trade.version }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setErrors((e) => ({ ...e, [trade.id]: message }));
      return;
    }
    const data = await res.json();
    setStatusMessage(data.statusMessage);
    setOpenRowId(null);
    await load();
  }

  function row(t: Trade, side: "buyer" | "seller") {
    return (
      <div key={t.id} className="px-4 py-3">
        <button type="button" onClick={() => setOpenRowId(openRowId === t.id ? null : t.id)} className="flex w-full items-center justify-between text-left text-sm">
          <span>
            {t.productName} {t.packLabel && `— ${t.packLabel}`} · PO {t.purchaseOrderId ? "on file" : "—"}
          </span>
        </button>
        {openRowId === t.id && (
          <div className="mt-3 flex flex-col gap-2 rounded bg-zinc-50 p-3">
            <ActionForm
              side={side}
              trade={t}
              draft={draft(t.id)}
              setDraft={(patch) => setDraft(t.id, patch)}
              onUpload={(field, file) => uploadFile(t, field, file)}
              onPush={(actionId, payload) => push(t, actionId, payload)}
              reasonCodes={reasonCodes}
              bankAccounts={bankAccounts}
            />
            {errors[t.id] && <p className="text-xs text-red-600">{errors[t.id]}</p>}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Logistics — trade queue</h1>
      {statusMessage && <p className="mb-3 rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{statusMessage}</p>}

      <h2 className="mb-2 text-sm font-semibold text-zinc-700">s5 dock check</h2>
      <div className="mb-6 flex flex-col divide-y divide-zinc-100 rounded border border-zinc-200 bg-white">
        {sellerTrades.map((t) => row(t, "seller"))}
        {sellerTrades.length === 0 && <p className="px-4 py-3 text-sm text-zinc-400">Nothing here.</p>}
      </div>

      <h2 className="mb-2 text-sm font-semibold text-zinc-700">b9 outward dispatch (needs Marg bill)</h2>
      <div className="flex flex-col divide-y divide-zinc-100 rounded border border-zinc-200 bg-white">
        {buyerTrades.map((t) => row(t, "buyer"))}
        {buyerTrades.length === 0 && <p className="px-4 py-3 text-sm text-zinc-400">Nothing here.</p>}
      </div>
    </div>
  );
}
