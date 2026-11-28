// Ported from the reference (components/credit/EventLogTable.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";

interface EventRow {
  id: string;
  createdAt: string;
  category: string | null;
  action: string;
  by: string;
  party: string | null;
  oldValue: unknown;
  newValue: unknown;
  reason: string | null;
}

/**
 * FAST-ORDER (LOCK-42) §4/L42.23 — the event-log screen. No generic event-log UI existed
 * anywhere in this repo before this build (confirmed in docs/fast-order/BEFORE.md). It
 * first lived inside the Accounts Today page; the founder's round-3 answer #1 (see
 * docs/fast-order/PLAN.md) moved it OUT to its own dedicated `/credit-log` screen, a
 * fourth new nav entry, visible to Accounts/Controller/Founder (not Sales/Purchase/
 * Logistics/Admin). This component itself is unchanged — same shared `GET /api/eventlog`
 * data, one component, one place it's used (MERGE_RULES M10). "Visible to Accounts,
 * Controller, Founder only" is enforced in the API itself, not just by not linking here.
 */
export function EventLogTable() {
  const [category, setCategory] = useState<"" | "CREDIT" | "LISTING">("CREDIT");
  const [events, setEvents] = useState<EventRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    const res = await fetch(`/api/eventlog?${params.toString()}`);
    if (!res.ok) {
      setError("Could not load the event log.");
      return;
    }
    const data = await res.json();
    setEvents(data.events ?? []);
  }

  useEffect(() => {
    void (async () => {
      await load();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  function download() {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    params.set("format", "csv");
    window.open(`/api/eventlog?${params.toString()}`, "_blank");
  }

  return (
    <div className="rounded border border-zinc-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-900">Credit log</h2>
        <button type="button" onClick={download} className="min-h-11 rounded border border-zinc-300 px-3 text-xs">
          Download
        </button>
      </div>
      <p className="mb-2 text-xs text-zinc-500">Every credit event, permanent. Nobody can edit or delete a line.</p>
      <select value={category} onChange={(e) => setCategory(e.target.value as "" | "CREDIT" | "LISTING")} className="mb-2 min-h-11 rounded border border-zinc-300 px-2 py-1 text-sm">
        <option value="">All (Credit + Listing)</option>
        <option value="CREDIT">Credit</option>
        <option value="LISTING">Listing (auto-confirm)</option>
      </select>
      {error && <p className="mb-2 text-xs text-red-600">{error}</p>}
      <div className="overflow-x-auto rounded border border-zinc-100">
        <table className="w-full text-xs">
          <thead className="bg-zinc-50 text-zinc-400">
            <tr>
              <th className="px-2 py-1 text-left">When</th>
              <th className="px-2 py-1 text-left">Party</th>
              <th className="px-2 py-1 text-left">Event</th>
              <th className="px-2 py-1 text-left">By</th>
              <th className="px-2 py-1 text-left">Detail</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id} className="border-t border-zinc-100">
                <td className="px-2 py-1 font-mono">{new Date(e.createdAt).toLocaleString("en-IN")}</td>
                <td className="px-2 py-1">{e.party ?? "—"}</td>
                <td className="px-2 py-1">{e.action}</td>
                <td className="px-2 py-1">{e.by}</td>
                <td className="px-2 py-1 text-zinc-500">{e.reason ?? (e.newValue ? JSON.stringify(e.newValue) : "")}</td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr>
                <td colSpan={5} className="px-2 py-3 text-center text-zinc-400">
                  No events yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
