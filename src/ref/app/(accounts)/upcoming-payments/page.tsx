// Ported from the reference (app/(accounts)/upcoming-payments/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface OpenSoOption {
  salesOrderId: string;
  label: string;
}
interface Row {
  source: "TRADE" | "HAND";
  id: string;
  version?: number;
  bank: string | null;
  partyName: string;
  amountDisplay: string;
  utr: string | null;
  date: string | null;
  salesOrderId?: string | null;
  salesOrderHumanNumber?: string | null;
  balanceDueDisplay?: string;
  openSos?: OpenSoOption[];
  oldBalanceLabel?: string;
}
interface Party {
  id: string;
  name: string;
}
interface BankAccount {
  label: string;
}

const RULES = [
  "Saving against an order = payment confirmed. The order moves to Paid and the PO opens for the seller.",
  "Less than the order value → saved as advance; the order does not move until the rest comes.",
  "Against “Old balance” clears his oldest unpaid bill first.",
  "One person saves, another checks (maker ≠ checker).",
];

export default function UpcomingPaymentsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [adjust, setAdjust] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<Record<string, boolean>>({});

  const [showAdd, setShowAdd] = useState(false);
  const [buyers, setBuyers] = useState<Party[]>([]);
  const [banks, setBanks] = useState<BankAccount[]>([]);
  const [addForm, setAddForm] = useState({ bankLabel: "", buyerId: "", amountRupees: "", utr: "" });
  const [addError, setAddError] = useState("");

  async function load() {
    const res = await fetch("/api/accounts/upcoming-payments").then((r) => r.json());
    setRows(res.rows ?? []);
  }

  useEffect(() => {
    void (async () => {
      await load();
      const [buyersRes, banksRes] = await Promise.all([fetch("/api/accounts/parties?type=BUYER"), fetch("/api/masters/bank-accounts")]);
      setBuyers((await buyersRes.json()).parties ?? []);
      setBanks((await banksRes.json()).bankAccounts ?? []);
    })();
  }, []);

  async function saveTradeRow(row: Row) {
    setBusyId(row.id);
    setErrors((e) => ({ ...e, [row.id]: "" }));
    const res = await apiFetch(`/api/trades/${row.id}/push`, {
      method: "POST",
      body: JSON.stringify({ actionId: "accounts_confirm", payload: {}, expectedVersion: row.version }),
    });
    setBusyId(null);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setErrors((e) => ({ ...e, [row.id]: message }));
      return;
    }
    setDone((d) => ({ ...d, [row.id]: true }));
    await load();
  }

  async function saveHandRow(row: Row) {
    const choice = adjust[row.id];
    if (!choice) return;
    setBusyId(row.id);
    setErrors((e) => ({ ...e, [row.id]: "" }));
    const body = choice === "OLD_BALANCE" || choice === "ON_ACCOUNT" ? { type: choice } : { type: "SO", salesOrderId: choice };
    const res = await apiFetch(`/api/accounts/upcoming-payments/${row.id}/save`, { method: "POST", body: JSON.stringify(body) });
    setBusyId(null);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setErrors((e) => ({ ...e, [row.id]: message }));
      return;
    }
    setDone((d) => ({ ...d, [row.id]: true }));
    await load();
  }

  async function addRow() {
    setAddError("");
    if (!addForm.bankLabel || !addForm.buyerId || !addForm.amountRupees) {
      setAddError("Bank, party and amount are required");
      return;
    }
    const res = await apiFetch("/api/accounts/upcoming-payments", {
      method: "POST",
      body: JSON.stringify({ bankLabel: addForm.bankLabel, buyerId: addForm.buyerId, amountRupees: Number(addForm.amountRupees), utr: addForm.utr || undefined }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setAddError(message);
      return;
    }
    setAddForm({ bankLabel: "", buyerId: "", amountRupees: "", utr: "" });
    setShowAdd(false);
    await load();
  }

  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">Upcoming payments</h1>
      <p className="mb-4 text-sm text-zinc-500">Money that has come into our bank. Pick what it settles — his order, or his old balance — and save.</p>

      <div className="mb-3 flex justify-end">
        <button type="button" onClick={() => setShowAdd((s) => !s)} className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700">
          {showAdd ? "Cancel" : "+ Add row by hand"}
        </button>
      </div>

      {showAdd && (
        <div className="mb-4 flex flex-col gap-2 rounded border border-zinc-200 bg-white p-4">
          <div className="flex flex-wrap gap-2">
            <select value={addForm.bankLabel} onChange={(e) => setAddForm((f) => ({ ...f, bankLabel: e.target.value }))} className="min-h-11 rounded border border-zinc-300 px-2 text-sm">
              <option value="">Bank…</option>
              {banks.map((b) => (
                <option key={b.label} value={b.label}>
                  {b.label}
                </option>
              ))}
            </select>
            <select value={addForm.buyerId} onChange={(e) => setAddForm((f) => ({ ...f, buyerId: e.target.value }))} className="min-h-11 rounded border border-zinc-300 px-2 text-sm">
              <option value="">Party…</option>
              {buyers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <input placeholder="Amount ₹" value={addForm.amountRupees} onChange={(e) => setAddForm((f) => ({ ...f, amountRupees: e.target.value }))} className="min-h-11 w-28 rounded border border-zinc-300 px-2 text-sm" />
            <input placeholder="UTR" value={addForm.utr} onChange={(e) => setAddForm((f) => ({ ...f, utr: e.target.value }))} className="min-h-11 w-40 rounded border border-zinc-300 px-2 text-sm" />
            <button type="button" onClick={addRow} className="min-h-11 rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white">
              Add
            </button>
          </div>
          {addError && <p className="text-xs text-red-600">{addError}</p>}
        </div>
      )}

      <div className="overflow-x-auto rounded border border-zinc-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-3 py-2 text-left">Bank</th>
              <th className="px-3 py-2 text-left">Party</th>
              <th className="px-3 py-2 text-right">Amount</th>
              <th className="px-3 py-2 text-left">UTR · date</th>
              <th className="px-3 py-2 text-left">Adjust against</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className={`border-t border-zinc-100 ${done[row.id] ? "bg-emerald-50" : ""}`}>
                <td className="px-3 py-2">{row.bank ?? "—"}</td>
                <td className="px-3 py-2 font-medium">{row.partyName}</td>
                <td className="px-3 py-2 text-right">{row.amountDisplay}</td>
                <td className="px-3 py-2 text-xs text-zinc-500">{row.utr ?? "—"}</td>
                <td className="px-3 py-2">
                  {row.source === "TRADE" ? (
                    <span className="text-xs text-zinc-500">{row.salesOrderHumanNumber} — due {row.balanceDueDisplay}</span>
                  ) : done[row.id] ? (
                    <span className="text-xs text-zinc-500">Saved</span>
                  ) : (
                    <select
                      value={adjust[row.id] ?? ""}
                      onChange={(e) => setAdjust((a) => ({ ...a, [row.id]: e.target.value }))}
                      className="min-h-11 rounded border border-zinc-300 px-2 text-sm"
                    >
                      <option value="">Choose…</option>
                      {row.openSos?.map((o) => (
                        <option key={o.salesOrderId} value={o.salesOrderId}>
                          {o.label}
                        </option>
                      ))}
                      <option value="OLD_BALANCE">{row.oldBalanceLabel}</option>
                      <option value="ON_ACCOUNT">On account (advance)</option>
                    </select>
                  )}
                </td>
                <td className="px-3 py-2">
                  {done[row.id] ? (
                    <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">Saved</span>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === row.id || (row.source === "HAND" && !adjust[row.id])}
                      onClick={() => (row.source === "TRADE" ? saveTradeRow(row) : saveHandRow(row))}
                      className="min-h-11 rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
                    >
                      Save
                    </button>
                  )}
                  {errors[row.id] && <p className="mt-1 text-xs text-red-600">{errors[row.id]}</p>}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-sm text-zinc-400">
                  Nothing here.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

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
