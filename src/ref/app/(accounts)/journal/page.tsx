// Ported from the reference (app/(accounts)/journal/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { useRole, usePosition } from "@/ref/lib/funnel/RoleContext";

interface LedgerOpt {
  id: string;
  name: string;
}
interface JournalLine {
  ledgerName: string;
  drDisplay: string | null;
  crDisplay: string | null;
}
interface JournalRow {
  id: string;
  no: string;
  date: string;
  narration: string;
  status: string;
  lines: JournalLine[];
}
interface DraftLine {
  ledgerId: string;
  dr: string;
  cr: string;
}

const RULES = [
  "Debit total = credit total, or it cannot be saved.",
  "At least two lines; each line is either debit or credit, never both.",
  "Narration is required.",
  "Saved by one person, approved by another. A posted JV is never edited — reverse it with a new JV.",
];

export default function JournalPage() {
  const role = useRole();
  const position = usePosition();
  const canApprove = role === "ADMIN" || role === "CONTROLLER" || role === "FOUNDER" || position === "ACCOUNTANT";

  const [ledgers, setLedgers] = useState<LedgerOpt[]>([]);
  const [pending, setPending] = useState<JournalRow[]>([]);
  const [posted, setPosted] = useState<JournalRow[]>([]);
  const [narration, setNarration] = useState("");
  const [lines, setLines] = useState<DraftLine[]>([{ ledgerId: "", dr: "", cr: "" }, { ledgerId: "", dr: "", cr: "" }]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/accounts/journal").then((r) => r.json());
    setLedgers(res.ledgerOptions ?? []);
    setPending(res.pending ?? []);
    setPosted(res.posted ?? []);
  }

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, []);

  const dr = lines.reduce((a, l) => a + (Number(l.dr) || 0), 0);
  const cr = lines.reduce((a, l) => a + (Number(l.cr) || 0), 0);
  const balanced = dr === cr && dr > 0 && lines.every((l) => l.ledgerId);

  function updateLine(i: number, patch: Partial<DraftLine>) {
    setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, ...patch, ...(patch.dr ? { cr: "" } : {}), ...(patch.cr ? { dr: "" } : {}) } : l)));
  }

  async function save() {
    setError("");
    if (!balanced || !narration.trim()) return;
    setBusy(true);
    const res = await apiFetch("/api/accounts/journal", {
      method: "POST",
      body: JSON.stringify({
        narration,
        lines: lines.map((l) => ({ ledgerId: l.ledgerId, drRupees: Number(l.dr) || 0, crRupees: Number(l.cr) || 0 })),
      }),
    });
    setBusy(false);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setNarration("");
    setLines([{ ledgerId: "", dr: "", cr: "" }, { ledgerId: "", dr: "", cr: "" }]);
    await load();
  }

  async function approve(id: string) {
    const res = await apiFetch(`/api/accounts/journal/${id}/approve`, { method: "POST" });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">Journal entry</h1>
      <p className="mb-4 text-sm text-zinc-500">Any double entry: debit one or more ledgers, credit one or more. Debit total must equal credit total.</p>

      <input
        placeholder="Narration (required)"
        value={narration}
        onChange={(e) => setNarration(e.target.value)}
        className="mb-3 min-h-11 w-full rounded border border-zinc-300 px-3 text-sm"
      />

      <div className="overflow-x-auto rounded border border-zinc-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-3 py-2 text-left">Ledger</th>
              <th className="px-3 py-2 text-right">Debit</th>
              <th className="px-3 py-2 text-right">Credit</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i} className="border-t border-zinc-100">
                <td className="px-3 py-2">
                  <select value={l.ledgerId} onChange={(e) => updateLine(i, { ledgerId: e.target.value })} className="min-h-11 w-full rounded border border-zinc-300 px-2 text-sm">
                    <option value="">Choose ledger…</option>
                    {ledgers.map((lg) => (
                      <option key={lg.id} value={lg.id}>
                        {lg.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2 text-right">
                  <input value={l.dr} onChange={(e) => updateLine(i, { dr: e.target.value })} className="w-24 rounded border border-zinc-300 px-2 py-1 text-right" />
                </td>
                <td className="px-3 py-2 text-right">
                  <input value={l.cr} onChange={(e) => updateLine(i, { cr: e.target.value })} className="w-24 rounded border border-zinc-300 px-2 py-1 text-right" />
                </td>
                <td className="px-3 py-2">
                  {lines.length > 2 && (
                    <button type="button" onClick={() => setLines((ls) => ls.filter((_, idx) => idx !== i))} className="text-xs text-zinc-500">
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
            <tr className="border-t-2 border-zinc-900 font-semibold">
              <td className="px-3 py-2">
                <button type="button" onClick={() => setLines((ls) => [...ls, { ledgerId: "", dr: "", cr: "" }])} className="text-sm text-zinc-700">
                  + Add line
                </button>
              </td>
              <td className="px-3 py-2 text-right">₹{dr.toLocaleString("en-IN")}</td>
              <td className="px-3 py-2 text-right">₹{cr.toLocaleString("en-IN")}</td>
              <td className="px-3 py-2">
                {balanced ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">Balanced</span>
                ) : (
                  <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">Difference ₹{Math.abs(dr - cr).toLocaleString("en-IN")}</span>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      <button type="button" disabled={!balanced || !narration.trim() || busy} onClick={save} className="mt-3 min-h-11 rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
        Save JV
      </button>

      {pending.length > 0 && (
        <>
          <h2 className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-zinc-400">Awaiting approval</h2>
          <div className="overflow-x-auto rounded border border-zinc-200 bg-white">
            <table className="w-full text-sm">
              <tbody>
                {pending.map((j) => (
                  <tr key={j.id} className="border-t border-zinc-100">
                    <td className="px-3 py-2 font-mono">{j.no}</td>
                    <td className="px-3 py-2">{j.narration}</td>
                    <td className="px-3 py-2 text-xs text-zinc-500">
                      {j.lines.map((l, i) => (
                        <div key={i}>
                          {l.drDisplay ? `Dr ${l.ledgerName} ${l.drDisplay}` : `Cr ${l.ledgerName} ${l.crDisplay}`}
                        </div>
                      ))}
                    </td>
                    <td className="px-3 py-2">
                      {canApprove && (
                        <button type="button" onClick={() => approve(j.id)} className="min-h-11 rounded border border-zinc-300 px-3 text-sm">
                          Approve
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <h2 className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-zinc-400">Posted journals</h2>
      <div className="overflow-x-auto rounded border border-zinc-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-3 py-2 text-left">No.</th>
              <th className="px-3 py-2 text-left">Date</th>
              <th className="px-3 py-2 text-left">Narration</th>
              <th className="px-3 py-2 text-left">Lines</th>
            </tr>
          </thead>
          <tbody>
            {posted.map((j) => (
              <tr key={j.id} className="border-t border-zinc-100">
                <td className="px-3 py-2 font-mono">{j.no}</td>
                <td className="px-3 py-2">{new Date(j.date).toLocaleDateString("en-IN")}</td>
                <td className="px-3 py-2">{j.narration}</td>
                <td className="px-3 py-2 text-xs text-zinc-500">
                  {j.lines.map((l, i) => (
                    <div key={i}>{l.drDisplay ? `Dr ${l.ledgerName} ${l.drDisplay}` : `Cr ${l.ledgerName} ${l.crDisplay}`}</div>
                  ))}
                </td>
              </tr>
            ))}
            {posted.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-sm text-zinc-400">
                  Nothing posted yet.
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
