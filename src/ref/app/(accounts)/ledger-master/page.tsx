// Ported from the reference (app/(accounts)/ledger-master/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { useRole, usePosition } from "@/ref/lib/funnel/RoleContext";

interface Group {
  id: string;
  name: string;
}
interface LedgerRow {
  id: string;
  name: string;
  groupName: string;
  openingDisplay: string;
}

const RULES = [
  "Buyers go under Sundry Debtors, sellers under Sundry Creditors — created automatically when a buyer or seller is onboarded, with GSTIN.",
  "A firm that both buys and sells gets two ledgers, one in each group.",
  "Opening balances total Dr = Cr before the first entry is posted.",
  "A ledger with entries can be renamed but never deleted.",
];

export default function LedgerMasterPage() {
  const role = useRole();
  const position = usePosition();
  const canEdit = role === "ADMIN" || role === "CONTROLLER" || role === "FOUNDER" || position === "ACCOUNTANT";

  const [groups, setGroups] = useState<Group[]>([]);
  const [ledgers, setLedgers] = useState<LedgerRow[]>([]);
  const [form, setForm] = useState({ name: "", groupId: "", openingRupees: "", openingSide: "DR" as "DR" | "CR" });
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/accounts/ledger-master").then((r) => r.json());
    setGroups(res.groups ?? []);
    setLedgers(res.ledgers ?? []);
  }

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, []);

  const byGroup = useMemo(() => {
    const map = new Map<string, LedgerRow[]>();
    for (const l of ledgers) {
      const list = map.get(l.groupName) ?? [];
      list.push(l);
      map.set(l.groupName, list);
    }
    return map;
  }, [ledgers]);

  async function addLedger() {
    setError("");
    if (!form.name.trim() || !form.groupId) {
      setError("Enter a ledger name and pick a group");
      return;
    }
    const res = await apiFetch("/api/accounts/ledger-master", {
      method: "POST",
      body: JSON.stringify({ name: form.name, groupId: form.groupId, openingRupees: Number(form.openingRupees) || 0, openingSide: form.openingSide }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setForm({ name: "", groupId: "", openingRupees: "", openingSide: "DR" });
    await load();
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">Ledger master</h1>
      <p className="mb-4 text-sm text-zinc-500">Every ledger the system can post to. Each one sits under a group, and each has an opening balance.</p>

      {canEdit && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded border border-zinc-300 bg-white p-3">
          <input placeholder="Ledger name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="min-h-11 flex-1 min-w-44 rounded border border-zinc-300 px-2 text-sm" />
          <select value={form.groupId} onChange={(e) => setForm((f) => ({ ...f, groupId: e.target.value }))} className="min-h-11 rounded border border-zinc-300 px-2 text-sm">
            <option value="">Group…</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
          <input placeholder="Opening ₹" value={form.openingRupees} onChange={(e) => setForm((f) => ({ ...f, openingRupees: e.target.value }))} className="min-h-11 w-28 rounded border border-zinc-300 px-2 text-sm" />
          <select value={form.openingSide} onChange={(e) => setForm((f) => ({ ...f, openingSide: e.target.value as "DR" | "CR" }))} className="min-h-11 rounded border border-zinc-300 px-2 text-sm">
            <option value="DR">Dr</option>
            <option value="CR">Cr</option>
          </select>
          <button type="button" onClick={addLedger} className="min-h-11 rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white">
            + Add ledger
          </button>
          {error && <p className="w-full text-xs text-red-600">{error}</p>}
        </div>
      )}

      <div className="overflow-x-auto rounded border border-zinc-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-3 py-2 text-left">Ledger</th>
              <th className="px-3 py-2 text-left">Group</th>
              <th className="px-3 py-2 text-right">Opening</th>
            </tr>
          </thead>
          <tbody>
            {[...byGroup.entries()].map(([groupName, list]) => (
              <Fragment key={groupName}>
                <tr className="border-t border-zinc-100 bg-zinc-50">
                  <td colSpan={3} className="px-3 py-1 font-semibold">
                    {groupName}
                  </td>
                </tr>
                {list.map((l) => (
                  <tr key={l.id} className="border-t border-zinc-100">
                    <td className="px-3 py-2 pl-6">{l.name}</td>
                    <td className="px-3 py-2 text-xs text-zinc-400">{groupName}</td>
                    <td className="px-3 py-2 text-right font-mono">{l.openingDisplay}</td>
                  </tr>
                ))}
              </Fragment>
            ))}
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
