// Ported from the reference (components/credit/CreditEditPanel.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { useRole } from "@/ref/lib/funnel/RoleContext";

interface EditRow {
  id: string;
  kind: "REDUCE" | "SUSPEND" | "RESUME" | "DAYS" | "CHEQUE";
  oldValue: string;
  newValue: string;
  reason: string;
  madeByUserId: string;
  checkedByUserId: string | null;
  status: "PENDING" | "APPLIED" | "REJECTED";
  createdAt: string;
}

const KIND_LABEL: Record<EditRow["kind"], string> = {
  REDUCE: "Reduce limit",
  SUSPEND: "Suspend",
  RESUME: "Resume",
  DAYS: "Change days (7 / 15)",
  CHEQUE: "Upload cheque / agreement",
};

/**
 * FAST-ORDER (LOCK-42) L42.22 — the ONLY place a credit line is edited. Reduce/Suspend/
 * Resume (manual only)/Days/Cheque, each with a required reason, then a SECOND Accounts
 * person checks it before it applies (maker != checker, enforced server-side). Increase
 * is never offered here — only through a request (RequestLimitForm, Sales side).
 */
export function CreditEditPanel({ partyId, onChanged }: { partyId: string; onChanged?: () => void }) {
  const role = useRole();
  const canEdit = role === "ADMIN" || role === "ACCOUNTS" || role === "CONTROLLER" || role === "FOUNDER";

  const [kind, setKind] = useState<EditRow["kind"]>("REDUCE");
  const [newValue, setNewValue] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<EditRow[]>([]);

  async function load() {
    const res = await fetch(`/api/credit/edits?partyId=${partyId}&status=PENDING`).then((r) => r.json());
    setPending(res.edits ?? []);
  }

  useEffect(() => {
    void (async () => {
      await load();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partyId]);

  async function propose() {
    setError(null);
    if (!newValue.trim() || !reason.trim()) {
      setError("New value and reason are both required");
      return;
    }
    setBusy(true);
    const res = await apiFetch("/api/credit/edits", { method: "POST", body: JSON.stringify({ partyId, kind, newValue: newValue.trim(), reason: reason.trim() }) });
    setBusy(false);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setNewValue("");
    setReason("");
    await load();
    onChanged?.();
  }

  async function check(id: string, apply: boolean) {
    setError(null);
    const res = await apiFetch(`/api/credit/edits/${id}/check`, { method: "POST", body: JSON.stringify({ apply }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
    onChanged?.();
  }

  if (!canEdit) return null;

  return (
    <div className="rounded border border-zinc-200 bg-white p-3">
      <p className="mb-2 text-sm font-medium text-zinc-900">Credit (only edit place)</p>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-zinc-600">
          Action
          <select value={kind} onChange={(e) => setKind(e.target.value as EditRow["kind"])} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-sm">
            {Object.entries(KIND_LABEL).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-zinc-600">
          New value
          <input value={newValue} onChange={(e) => setNewValue(e.target.value)} placeholder="₹ or days" className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-sm" />
        </label>
        <label className="col-span-2 text-xs text-zinc-600">
          Reason (required)
          <input value={reason} onChange={(e) => setReason(e.target.value)} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-sm" />
        </label>
      </div>
      <p className="mt-2 text-xs text-zinc-500">Increase is never done here — only through a request. Edits need a second Accounts person to check.</p>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      <button type="button" onClick={propose} disabled={busy} className="mt-2 min-h-11 rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50">
        Propose edit
      </button>

      {pending.length > 0 && (
        <div className="mt-3 flex flex-col gap-2 border-t border-zinc-100 pt-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Pending a second check</p>
          {pending.map((e) => (
            <div key={e.id} className="rounded border border-amber-200 bg-amber-50 p-2 text-xs">
              <p>
                <strong>{KIND_LABEL[e.kind]}</strong>: {e.oldValue || "—"} → {e.newValue}
              </p>
              <p className="text-zinc-600">Reason: {e.reason}</p>
              <p className="mt-1 text-zinc-400">Needs a different Accounts person to check it (maker ≠ checker, enforced on Apply/Reject).</p>
              <div className="mt-1 flex gap-2">
                <button type="button" onClick={() => check(e.id, true)} className="min-h-11 rounded border border-zinc-300 bg-white px-2 py-1 text-xs">
                  Apply
                </button>
                <button type="button" onClick={() => check(e.id, false)} className="min-h-11 rounded border border-zinc-300 bg-white px-2 py-1 text-xs">
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
