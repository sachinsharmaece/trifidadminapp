// Ported from the reference (app/(sales)/call-screen/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "@/ref/next/navigation";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { NamePicker, type NamePickerOption } from "@/ref/components/forms/NamePicker";
import { QuantityStepper } from "@/ref/components/forms/QuantityStepper";
import { DateDisplay } from "@/ref/components/forms/DateDisplay";
import { PushToPurchaseButton } from "@/ref/components/sellLeads/PushToPurchaseButton";

interface Buyer {
  id: string;
  name: string;
  tehsil: { name: string; district: string; state: string };
}
interface Sku {
  id: string;
  packLabel: string;
  product: { id: string; name: string };
}
interface VisibleListing {
  listingId: string;
  productName: string;
  packLabel: string;
  rateDisplay: string;
  boxValueDisplay: string;
  quantityBoxes: number;
  indicative: boolean;
}
interface CallLogRow {
  id: string;
  buyer: { name: string };
  product: { name: string } | null;
  outcome: string;
  note: string | null;
  by: string;
  createdAt: string;
}

const OUTCOMES = [
  { value: "QUOTED", label: "Quoted" },
  { value: "NO_STOCK", label: "No stock" },
  { value: "PRICE_OBJECTION", label: "Price objection" },
  { value: "ASKED_FOR_RATE", label: "Asked for a rate" },
  { value: "WANTS_IT", label: "He wants it" },
  { value: "CALLBACK_LATER", label: "Callback later" },
  { value: "NOT_INTERESTED", label: "Not interested" },
  // LOCK-34 §4.4 — so every dormancy reason-window outcome can be logged from a real call.
  { value: "ALREADY_HOLDS_STOCK", label: "Already holds stock" },
  { value: "BUYS_DIRECT", label: "Buys direct from the company" },
  { value: "NO_ANSWER", label: "No answer" },
  { value: "WRONG_NUMBER", label: "Wrong number" },
];

const REASON_CODES = [
  { value: "RATE_ABOVE_MARKET", label: "Rate above market" },
  { value: "NO_STOCK_LISTED", label: "No stock listed" },
  { value: "CONDITION_MISMATCH", label: "Condition mismatch" },
  { value: "OTHER", label: "Other" },
];

export default function CallScreenPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [skus, setSkus] = useState<Sku[]>([]);
  const [callLogs, setCallLogs] = useState<CallLogRow[]>([]);

  const [manualBuyerId, setManualBuyerId] = useState<string | undefined>(undefined);
  const [skuId, setSkuId] = useState("");
  const [visibleListings, setVisibleListings] = useState<VisibleListing[] | null>(null);
  const [takeQuantity, setTakeQuantity] = useState<Record<string, number | undefined>>({});
  const [takeMessage, setTakeMessage] = useState<string | null>(null);

  const [askFormOpen, setAskFormOpen] = useState(false);
  const [askQuantity, setAskQuantity] = useState<number | undefined>(undefined);
  const [askReasonCode, setAskReasonCode] = useState(""); // blank default — known defect fix
  const [askConditionNote, setAskConditionNote] = useState("");
  const [askErrors, setAskErrors] = useState<Record<string, string>>({});
  const [askCreated, setAskCreated] = useState<string | null>(null);

  const [outcome, setOutcome] = useState("");
  const [note, setNote] = useState("");
  const [logQuantity, setLogQuantity] = useState<number | undefined>(undefined);
  const [logReasonCode, setLogReasonCode] = useState("");
  const [logErrors, setLogErrors] = useState<Record<string, string>>({});

  // The URL always wins over a locally-made pick (so jumping here from the global quick
  // search, even while already on this page, takes over immediately).
  const buyerId = searchParams.get("buyerId") ?? manualBuyerId;

  async function loadCallLogs() {
    const res = await fetch("/api/call-logs");
    const data = await res.json();
    setCallLogs(data.callLogs ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/buyers").then((r) => r.json()),
      fetch("/api/masters/skus").then((r) => r.json()),
      fetch("/api/call-logs").then((r) => r.json()),
    ]).then(([buyersData, skusData, callLogsData]) => {
      if (cancelled) return;
      setBuyers(buyersData.buyers ?? []);
      setSkus(skusData.skus ?? []);
      setCallLogs(callLogsData.callLogs ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!buyerId || !skuId) return;
    let cancelled = false;
    fetch(`/api/call-screen/visible-listings?buyerId=${buyerId}&skuId=${skuId}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setVisibleListings(data.listings ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [buyerId, skuId]);

  const effectiveVisibleListings = buyerId && skuId ? visibleListings : null;

  const buyerOptions: NamePickerOption[] = buyers.map((b) => ({
    id: b.id,
    label: b.name,
    sublabel: `${b.tehsil.name} — ${b.tehsil.district}, ${b.tehsil.state}`,
  }));
  const selectedBuyer = buyers.find((b) => b.id === buyerId);
  const selectedSku = skus.find((s) => s.id === skuId);

  function changeBuyer() {
    setManualBuyerId(undefined);
    setSkuId("");
    router.replace("/call-screen");
  }

  // FUNNEL-DASHBOARD b1 Viewing — the buyer is looking at this listing (or, with no
  // listingId, Sales is about to record a demand for an unlisted product). Creates the
  // Trade row and sends Sales straight to its buyer-funnel row to work it from there.
  async function startFunnel(listingId?: string) {
    if (!buyerId || !selectedSku) return;
    const res = await apiFetch("/api/trades", {
      method: "POST",
      body: JSON.stringify({ buyerId, productId: selectedSku.product.id, skuId: selectedSku.id, listingId }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setTakeMessage(message);
      return;
    }
    router.push(`/buyer-funnels/${buyerId}`);
  }

  async function takeListing(listingId: string) {
    const quantityBoxes = takeQuantity[listingId];
    if (!buyerId || !quantityBoxes) return;
    setTakeMessage(null);
    const res = await apiFetch("/api/confirmations", {
      method: "POST",
      body: JSON.stringify({ listingId, buyerId, quantityBoxes }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setTakeMessage(message);
      return;
    }
    setTakeMessage("Sent to Purchase for seller confirmation.");
    setTakeQuantity((q) => ({ ...q, [listingId]: undefined }));
  }

  async function submitAsk(e: React.FormEvent) {
    e.preventDefault();
    setAskErrors({});
    setAskCreated(null);
    if (!buyerId || !selectedSku || askQuantity === undefined || !askReasonCode) {
      setAskErrors({ _form: "Fill in quantity and reason before recording a demand." });
      return;
    }
    const res = await apiFetch("/api/asks", {
      method: "POST",
      body: JSON.stringify({
        buyerId,
        productId: selectedSku.product.id,
        skuId: selectedSku.id,
        quantity: askQuantity,
        reasonCode: askReasonCode,
        conditionNote: askConditionNote || undefined,
      }),
    });
    if (!res.ok) {
      const { field, message } = await readApiError(res);
      setAskErrors({ [field ?? "_form"]: message });
      return;
    }
    const { ask } = await res.json();
    setAskCreated(ask.humanCode);
    setAskFormOpen(false);
    setAskQuantity(undefined);
    setAskReasonCode("");
    setAskConditionNote("");
  }

  async function submitCallLog(e: React.FormEvent) {
    e.preventDefault();
    setLogErrors({});
    if (!buyerId || !outcome) {
      setLogErrors({ _form: "Pick a buyer and an outcome first." });
      return;
    }
    const res = await apiFetch("/api/call-logs", {
      method: "POST",
      body: JSON.stringify({
        buyerId,
        productId: selectedSku?.product.id,
        skuId: selectedSku?.id,
        outcome,
        note: note || undefined,
        quantity: logQuantity,
        reasonCode: logReasonCode || undefined,
      }),
    });
    if (!res.ok) {
      const { field, message } = await readApiError(res);
      setLogErrors({ [field ?? "_form"]: message });
      return;
    }
    setOutcome("");
    setNote("");
    setLogQuantity(undefined);
    setLogReasonCode("");
    await loadCallLogs();
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Call screen</h1>

      <div className="mb-6 flex flex-col gap-3 rounded border border-zinc-200 p-4">
        {selectedBuyer ? (
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-900">
              Calling: <strong>{selectedBuyer.name}</strong>
            </p>
            <div className="flex items-center gap-3">
              <PushToPurchaseButton firmId={selectedBuyer.id} firmName={selectedBuyer.name} />
              <button type="button" onClick={changeBuyer} className="text-xs text-zinc-500 underline hover:text-zinc-900">
                Change buyer
              </button>
            </div>
          </div>
        ) : (
          <Field label="Buyer">
            <NamePicker options={buyerOptions} value={buyerId} onChange={setManualBuyerId} placeholder="Search buyers…" />
          </Field>
        )}

        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-700">Product / SKU</label>
          <div className="flex flex-wrap gap-2">
            {skus.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSkuId(s.id)}
                className={`rounded-lg border px-4 py-3 text-left text-sm ${
                  skuId === s.id ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                <div className="font-medium">{s.product.name}</div>
                <div className={skuId === s.id ? "text-zinc-300" : "text-zinc-400"}>{s.packLabel}</div>
              </button>
            ))}
            {skus.length === 0 && <p className="text-sm text-zinc-400">No products set up yet.</p>}
          </div>
        </div>

        {effectiveVisibleListings && effectiveVisibleListings.length > 0 && (
          <div className="flex flex-col gap-3 rounded border border-zinc-100 bg-zinc-50 p-3">
            {effectiveVisibleListings.map((l) => (
              <div key={l.listingId} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>
                  {l.productName} — {l.packLabel}
                </span>
                <span className="flex items-center gap-2">
                  <strong>{l.rateDisplay}</strong> (box {l.boxValueDisplay}){" "}
                  {l.indicative && <span className="text-xs text-amber-600">indicative</span>}
                  <QuantityStepper value={takeQuantity[l.listingId]} onChange={(v) => setTakeQuantity((q) => ({ ...q, [l.listingId]: v }))} />
                  <button
                    type="button"
                    onClick={() => takeListing(l.listingId)}
                    disabled={!takeQuantity[l.listingId]}
                    className="rounded bg-zinc-900 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
                  >
                    Take
                  </button>
                  <button
                    type="button"
                    onClick={() => startFunnel(l.listingId)}
                    className="rounded border border-zinc-300 px-3 py-2 text-xs text-zinc-700"
                  >
                    Start funnel
                  </button>
                </span>
              </div>
            ))}
            {takeMessage && <p className="text-xs text-green-700">{takeMessage}</p>}
          </div>
        )}

        {effectiveVisibleListings && effectiveVisibleListings.length === 0 && (
          <div className="rounded border border-zinc-100 bg-zinc-50 p-3 text-sm text-zinc-500">
            Nothing listed for this buyer.{" "}
            <button type="button" onClick={() => setAskFormOpen(true)} className="text-zinc-900 underline">
              Record a demand
            </button>{" "}
            or{" "}
            <button type="button" onClick={() => startFunnel()} className="text-zinc-900 underline">
              start a funnel
            </button>
          </div>
        )}

        {askFormOpen && (
          <form onSubmit={submitAsk} className="flex flex-col gap-2 rounded border border-zinc-200 p-3">
            <Field label="Quantity (boxes)">
              <QuantityStepper value={askQuantity} onChange={setAskQuantity} />
            </Field>
            <Field label="Reason" error={askErrors.reasonCode}>
              <select value={askReasonCode} onChange={(e) => setAskReasonCode(e.target.value)} className="rounded border border-zinc-300 px-3 py-2 text-sm">
                <option value="">Select…</option>
                {REASON_CODES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Condition requirement (optional)">
              <input
                value={askConditionNote}
                onChange={(e) => setAskConditionNote(e.target.value)}
                className="rounded border border-zinc-300 px-3 py-2 text-sm"
              />
            </Field>
            {askErrors._form && <p className="text-xs text-red-600">{askErrors._form}</p>}
            <button type="submit" className="self-start rounded bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white">
              Record demand
            </button>
          </form>
        )}
        {askCreated && <p className="text-xs text-green-700">Created {askCreated}.</p>}
      </div>

      <div className="mb-6 flex flex-col gap-3 rounded border border-zinc-200 p-4">
        <h2 className="text-sm font-semibold text-zinc-900">Log this call</h2>
        <form onSubmit={submitCallLog} className="flex flex-col gap-3">
          <Field label="Outcome">
            <select value={outcome} onChange={(e) => setOutcome(e.target.value)} className="rounded border border-zinc-300 px-3 py-2 text-sm">
              <option value="">Select…</option>
              {OUTCOMES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>

          {outcome === "ASKED_FOR_RATE" && (
            <>
              <Field label="Quantity (boxes)" error={logErrors.quantity}>
                <QuantityStepper value={logQuantity} onChange={setLogQuantity} />
              </Field>
              <Field label="Reason" error={logErrors.reasonCode}>
                <select value={logReasonCode} onChange={(e) => setLogReasonCode(e.target.value)} className="rounded border border-zinc-300 px-3 py-2 text-sm">
                  <option value="">Select…</option>
                  {REASON_CODES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          )}
          {outcome === "WANTS_IT" && !skuId && <p className="text-xs text-red-600">Pick a product/SKU above first.</p>}

          <Field label="Note (optional)">
            <input value={note} onChange={(e) => setNote(e.target.value)} className="rounded border border-zinc-300 px-3 py-2 text-sm" />
          </Field>

          {logErrors._form && <p className="text-xs text-red-600">{logErrors._form}</p>}

          <button type="submit" className="self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800">
            Log call
          </button>
        </form>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-semibold text-zinc-900">Call log</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-zinc-500">
              <th className="py-2">Buyer</th>
              <th className="py-2">Product</th>
              <th className="py-2">Outcome</th>
              <th className="py-2">BY</th>
              <th className="py-2">When</th>
            </tr>
          </thead>
          <tbody>
            {callLogs.map((log) => (
              <tr key={log.id} className="border-t border-zinc-100">
                <td className="py-2">{log.buyer.name}</td>
                <td className="py-2">{log.product?.name ?? "—"}</td>
                <td className="py-2">{OUTCOMES.find((o) => o.value === log.outcome)?.label ?? log.outcome}</td>
                <td className="py-2">{log.by}</td>
                <td className="py-2">
                  <DateDisplay date={log.createdAt} withTime />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm text-zinc-700">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
