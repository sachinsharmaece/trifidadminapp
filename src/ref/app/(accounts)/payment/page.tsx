// Ported from the reference (app/(accounts)/payment/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { useRole } from "@/ref/lib/funnel/RoleContext";

interface PoRow {
  purchaseOrderId: string;
  humanNumber: string;
  sellerName: string;
  boxesAccepted: number;
  inspectedAt: string | null;
  billNumber: string | null;
  amountDisplay: string;
  amountPaise: number;
}
interface RefundRow {
  lineId: string;
  partyName: string;
  reasonCode: string | null;
  amountDisplay: string;
  sourcePoHumanNumber: string;
}
interface BatchItem {
  lineId: string;
  kind: "PAYOUT" | "REFUND";
  poHumanNumber: string;
  partyName: string;
  amountDisplay: string;
  paid: boolean;
  proofUtr: string | null;
}
interface Batch {
  id: string;
  humanNumber: string;
  status: string;
  bankName: string | null;
  items: BatchItem[];
}
interface LedgerOpt {
  id: string;
  name: string;
  groupName: string;
}

const RULES = [
  "Only POs with inspection passed, seller bill on file and Marg purchase entry appear here.",
  "Pay for accepted boxes only. Several POs of one seller can go in one payment.",
  "Create payment → Controller releases → the line sits in Payment proof pending until a UTR is entered or a screenshot uploaded. No proof, not paid.",
  "The person who creates the payment cannot release it.",
];

export default function PaymentPage() {
  const role = useRole();
  const canRelease = role === "ADMIN" || role === "CONTROLLER" || role === "FOUNDER";

  const [pos, setPos] = useState<PoRow[]>([]);
  const [refunds, setRefunds] = useState<RefundRow[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [banks, setBanks] = useState<LedgerOpt[]>([]);
  const [ticked, setTicked] = useState<Record<string, boolean>>({});
  const [bankId, setBankId] = useState("");
  const [proofInput, setProofInput] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/accounts/payment").then((r) => r.json());
    setPos(res.pos ?? []);
    setRefunds(res.refunds ?? []);
    setBatches(res.batches ?? []);
  }

  useEffect(() => {
    void (async () => {
      await load();
      const res = await fetch("/api/accounts/ledger-master");
      const data = await res.json();
      setBanks((data.ledgers ?? []).filter((l: LedgerOpt) => l.groupName === "Bank Accounts"));
    })();
  }, []);

  const bySeller = useMemo(() => {
    const map = new Map<string, PoRow[]>();
    for (const po of pos) {
      const list = map.get(po.sellerName) ?? [];
      list.push(po);
      map.set(po.sellerName, list);
    }
    return map;
  }, [pos]);

  const selected = pos.filter((p) => ticked[p.purchaseOrderId]);
  const selectedTotal = selected.reduce((a, p) => a + p.amountPaise, 0);

  async function createPayment() {
    setError("");
    if (!bankId || selected.length === 0) {
      setError("Tick at least one PO and pick a bank");
      return;
    }
    const res = await apiFetch("/api/accounts/payment/batches", {
      method: "POST",
      body: JSON.stringify({ purchaseOrderIds: selected.map((p) => p.purchaseOrderId), bankLedgerId: bankId }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setTicked({});
    await load();
  }

  async function release(batchId: string) {
    setBusy(batchId);
    const res = await apiFetch(`/api/accounts/payment/batches/${batchId}/release`, { method: "POST" });
    setBusy(null);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  async function addProof(lineId: string) {
    const utr = proofInput[lineId]?.trim();
    setBusy(lineId);
    const res = await apiFetch(`/api/accounts/payment/lines/${lineId}/proof`, { method: "POST", body: JSON.stringify({ utr: utr || undefined }) });
    setBusy(null);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  async function uploadScreenshot(lineId: string, file: File) {
    setBusy(lineId);
    const form = new FormData();
    form.append("file", file);
    const uploadRes = await apiFetch("/api/uploads", { method: "POST", body: form });
    if (!uploadRes.ok) {
      setBusy(null);
      const { message } = await readApiError(uploadRes);
      setError(message);
      return;
    }
    const { fileId } = await uploadRes.json();
    const res = await apiFetch(`/api/accounts/payment/lines/${lineId}/proof`, { method: "POST", body: JSON.stringify({ fileRef: fileId }) });
    setBusy(null);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">Payment</h1>
      <p className="mb-4 text-sm text-zinc-500">
        Sellers whose goods passed inspection. Tick one or many POs, create the payment, then add the UTR or a screenshot for each once the bank has paid it.
      </p>

      <div className="mb-4 flex flex-wrap items-center gap-3 rounded border border-zinc-300 bg-white p-3">
        <span className="text-sm">
          <b>{selected.length}</b> PO ticked
        </span>
        <span className="text-sm font-semibold">{(selectedTotal / 100).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })}</span>
        <select value={bankId} onChange={(e) => setBankId(e.target.value)} className="min-h-11 rounded border border-zinc-300 px-2 text-sm">
          <option value="">Bank…</option>
          {banks.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <button type="button" disabled={selected.length === 0} onClick={createPayment} className="min-h-11 rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50">
          Create payment
        </button>
      </div>
      {error && <p className="mb-3 text-xs text-red-600">{error}</p>}

      {[...bySeller.entries()].map(([seller, list]) => (
        <div key={seller} className="mb-3 overflow-x-auto rounded border border-zinc-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-xs">
              <tr>
                <th className="w-9 px-3 py-2" />
                <th colSpan={4} className="px-3 py-2 text-left font-semibold">
                  {seller} · {list.length} PO · {list.reduce((a, p) => a + p.amountPaise, 0) / 100} rupees
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((po) => (
                <tr key={po.purchaseOrderId} className="border-t border-zinc-100">
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={!!ticked[po.purchaseOrderId]}
                      onChange={(e) => setTicked((t) => ({ ...t, [po.purchaseOrderId]: e.target.checked }))}
                    />
                  </td>
                  <td className="px-3 py-2 font-mono font-medium">{po.humanNumber}</td>
                  <td className="px-3 py-2 text-xs text-zinc-500">{po.boxesAccepted} boxes accepted</td>
                  <td className="px-3 py-2 text-xs text-zinc-500">bill {po.billNumber ?? "—"}</td>
                  <td className="px-3 py-2 text-right font-semibold">{po.amountDisplay}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {refunds.length > 0 && (
        <div className="mb-3 overflow-x-auto rounded border border-zinc-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-xs">
              <tr>
                <th colSpan={3} className="px-3 py-2 text-left font-semibold">
                  Refunds
                </th>
              </tr>
            </thead>
            <tbody>
              {refunds.map((r) => (
                <tr key={r.lineId} className="border-t border-zinc-100">
                  <td className="px-3 py-2 font-medium">{r.partyName}</td>
                  <td className="px-3 py-2 text-xs text-zinc-500">{r.sourcePoHumanNumber} · {r.reasonCode ?? "—"}</td>
                  <td className="px-3 py-2 text-right font-semibold">{r.amountDisplay}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-zinc-400">Payment proof pending</h2>
      {batches.length === 0 && <p className="text-sm text-zinc-400">Nothing created yet. Tick POs above and press Create payment.</p>}
      {batches.map((b) => (
        <div key={b.id} className="mb-3 overflow-x-auto rounded border border-zinc-200 bg-white">
          <div className="flex items-center justify-between bg-zinc-50 px-3 py-2 text-sm">
            <span>
              {b.humanNumber} · {b.bankName ?? "—"} · <span className="font-semibold">{b.status}</span>
            </span>
            {b.status === "DRAFT" && canRelease && (
              <button type="button" disabled={busy === b.id} onClick={() => release(b.id)} className="min-h-11 rounded bg-zinc-900 px-3 py-1 text-sm font-medium text-white disabled:opacity-50">
                Release
              </button>
            )}
          </div>
          {b.status !== "DRAFT" && (
            <table className="w-full text-sm">
              <tbody>
                {b.items.map((it) => (
                  <tr key={it.lineId} className={`border-t border-zinc-100 ${it.paid ? "bg-emerald-50" : ""}`}>
                    <td className="px-3 py-2 font-mono">{it.poHumanNumber}</td>
                    <td className="px-3 py-2">{it.partyName}</td>
                    <td className="px-3 py-2 text-right">{it.amountDisplay}</td>
                    <td className="px-3 py-2">
                      {it.paid ? (
                        <span className="font-mono text-xs">{it.proofUtr}</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <input
                            placeholder="UTR"
                            value={proofInput[it.lineId] ?? ""}
                            onChange={(e) => setProofInput((p) => ({ ...p, [it.lineId]: e.target.value }))}
                            className="min-h-11 w-32 rounded border border-zinc-300 px-2 font-mono text-sm"
                          />
                          <button type="button" disabled={busy === it.lineId} onClick={() => addProof(it.lineId)} className="min-h-11 rounded border border-zinc-300 px-2 text-sm">
                            Save UTR
                          </button>
                          <span className="text-xs text-zinc-400">or</span>
                          <label className="min-h-11 cursor-pointer rounded border border-zinc-300 px-2 py-2 text-sm text-zinc-700">
                            Screenshot
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => e.target.files?.[0] && uploadScreenshot(it.lineId, e.target.files[0])}
                            />
                          </label>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ))}

      <div className="mt-4 rounded border border-zinc-200 border-l-4 border-l-emerald-700 bg-white p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Rules</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-zinc-700">
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
