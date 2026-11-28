// Ported from the reference (components/credit/RequestLimitForm.tsx): the code is the reference's; only import paths differ.
"use client";

import { useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { paidBillsLine } from "@/ref/lib/credit/paidBillsLine";

interface CheckRow {
  label: string;
  detail: string;
  result: "ok" | "warn" | "blk";
}
interface CheckResult {
  checks: CheckRow[];
  blocks: string[];
  warnings: string[];
  info: { paidBills: number; avgBillPaise: number };
  blocked: boolean;
  route: "ADMIN_CONTROLLER";
  cheque: boolean;
}

const RESULT_PILL: Record<CheckRow["result"], string> = {
  ok: "bg-emerald-100 text-emerald-700",
  warn: "bg-amber-100 text-amber-700",
  blk: "bg-red-100 text-red-700",
};
const RESULT_LABEL: Record<CheckRow["result"], string> = { ok: "OK", warn: "Warning", blk: "Stop" };

/**
 * FAST-ORDER (LOCK-42) Part C — "Request limit" form on the Sales single-party view.
 * Round-2 Q2 (21 Nov 2026): the requester sees the full check table (label/detail/result)
 * before Send, live — via `POST /api/credit/requests/check` (a dry run, no DB write) on
 * every field change, matching the mock's "New request — try it" section. The actual
 * `POST /api/credit/requests` (createRequest) only runs on Send, and refuses if any row
 * is a Stop.
 *
 * LOCK-42A — no route line any more (section 0: "Request form: no route line"). The
 * banner always reads "Goes to Admin / Controller" unless blocked; the check table keeps
 * showing every row (OK/Warning/Stop) for full transparency, same live-check-table pattern
 * as before.
 */
export function RequestLimitForm({ partyId, onSent }: { partyId: string; onSent?: () => void }) {
  const [open, setOpen] = useState(false);
  const [toLimit, setToLimit] = useState<string>("");
  const [days, setDays] = useState<7 | 15>(7);
  const [referenceMobile, setReferenceMobile] = useState("");
  const [referenceName, setReferenceName] = useState("");
  const [note, setNote] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  const amountOk = Number(toLimit) > 0;
  const refMobileOk = referenceMobile.trim().length >= 10;

  async function runCheck() {
    setError(null);
    if (!amountOk || !refMobileOk) {
      setResult(null);
      return;
    }
    setChecking(true);
    const res = await fetch("/api/credit/requests/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partyId, toLimitRupees: Number(toLimit), days, referenceMobile: referenceMobile.trim() }),
    });
    setChecking(false);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      setResult(null);
      return;
    }
    const data = await res.json();
    setResult(data.result);
  }

  async function send() {
    setError(null);
    setSent(null);
    if (!result || result.blocked || !referenceName.trim()) {
      setError(!referenceName.trim() ? "Reference name is required" : "Fix the item marked Stop first");
      return;
    }
    const res = await apiFetch("/api/credit/requests", {
      method: "POST",
      body: JSON.stringify({
        partyId,
        toLimitRupees: Number(toLimit),
        days,
        referenceMobile: referenceMobile.trim(),
        referenceName: referenceName.trim(),
        note: note.trim() || undefined,
      }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    const data = await res.json();
    setSent(`${data.request.no} sent — goes to Admin / Controller`);
    setToLimit("");
    setReferenceMobile("");
    setReferenceName("");
    setNote("");
    setResult(null);
    onSent?.();
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700">
        Request limit
      </button>
    );
  }

  return (
    <div className="rounded border border-zinc-200 bg-white p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-medium text-zinc-900">Request a credit limit</p>
        <button type="button" onClick={() => setOpen(false)} className="text-xs text-zinc-400">
          Close
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-zinc-600">
          New total limit (₹)
          <input
            type="number"
            value={toLimit}
            onChange={(e) => setToLimit(e.target.value)}
            onBlur={runCheck}
            className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-sm"
          />
        </label>
        <label className="text-xs text-zinc-600">
          Days
          <select
            value={days}
            onChange={(e) => {
              setDays(Number(e.target.value) as 7 | 15);
              runCheck();
            }}
            className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-sm"
          >
            <option value={7}>7</option>
            <option value={15}>15</option>
          </select>
        </label>
        <label className="text-xs text-zinc-600">
          Reference mobile
          <input value={referenceMobile} onChange={(e) => setReferenceMobile(e.target.value)} onBlur={runCheck} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-sm" />
        </label>
        <label className="text-xs text-zinc-600">
          Reference name
          <input value={referenceName} onChange={(e) => setReferenceName(e.target.value)} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-sm" />
        </label>
        <label className="col-span-2 text-xs text-zinc-600">
          Note (optional)
          <input value={note} onChange={(e) => setNote(e.target.value)} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-sm" />
        </label>
      </div>

      {checking && <p className="mt-2 text-xs text-zinc-400">Checking…</p>}

      {result && (
        <>
          <div
            className={`mt-3 rounded border-2 p-2 text-sm font-semibold ${
              result.blocked ? "border-red-600 bg-red-50 text-red-700" : "border-emerald-600 bg-emerald-50 text-emerald-700"
            }`}
          >
            {result.blocked ? `Cannot be sent — ${result.blocks[0] ?? "a check failed"}` : "Goes to Admin / Controller"}
          </div>

          <p className="mt-2 text-xs text-zinc-500">
            {paidBillsLine(result.info.paidBills, result.info.avgBillPaise)}
          </p>

          <div className="mt-2 overflow-x-auto rounded border border-zinc-200">
            <table className="w-full text-xs">
              <thead className="bg-zinc-50 text-zinc-400">
                <tr>
                  <th className="px-2 py-1 text-left">Check</th>
                  <th className="px-2 py-1 text-left">Detail</th>
                  <th className="px-2 py-1 text-left">Result</th>
                </tr>
              </thead>
              <tbody>
                {result.checks.map((c, i) => (
                  <tr key={i} className="border-t border-zinc-100">
                    <td className="px-2 py-1 font-medium">{c.label}</td>
                    <td className="px-2 py-1 text-zinc-600">{c.detail}</td>
                    <td className="px-2 py-1">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${RESULT_PILL[c.result]}`}>{RESULT_LABEL[c.result]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {result.warnings.length > 0 && (
            <ul className="mt-2 list-disc pl-4 text-xs text-amber-700">
              {result.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          )}
          {result.cheque && <p className="mt-2 text-xs text-zinc-500">Security cheque / agreement photo field available (optional).</p>}
        </>
      )}

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      {sent && <p className="mt-2 text-xs text-emerald-700">{sent}</p>}

      <button
        type="button"
        onClick={send}
        disabled={!result || result.blocked || !referenceName.trim()}
        className="mt-3 min-h-11 w-full rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        Send
      </button>
    </div>
  );
}
