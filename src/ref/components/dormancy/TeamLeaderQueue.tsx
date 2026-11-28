// Ported from the reference (components/dormancy/TeamLeaderQueue.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { NamePicker, type NamePickerOption } from "@/ref/components/forms/NamePicker";
import { DateDisplay } from "@/ref/components/forms/DateDisplay";

interface QueueRow {
  partyId: string;
  partyName: string;
  tehsil: string | null;
  district: string;
  poolEnteredAt: string;
}

interface StaffRow {
  id: string;
  name: string;
  receivingLeads: boolean;
}

/** LOCK-34 §4.8 — the Sales Team Leader's "Waiting 3+ days" block, with Assign and Leave. */
export function TeamLeaderQueue({ onChanged }: { onChanged: () => void }) {
  const [rows, setRows] = useState<QueueRow[]>([]);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [callerOptions, setCallerOptions] = useState<NamePickerOption[]>([]);
  const [chosenCallerId, setChosenCallerId] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [staff, setStaff] = useState<StaffRow[]>([]);

  async function load() {
    const res = await fetch("/api/dormancy/team-leader/queue");
    if (!res.ok) return;
    const data = await res.json();
    setRows(data.queue ?? []);
  }

  async function loadStaff() {
    const res = await fetch("/api/dormancy/team-leader/staff");
    if (!res.ok) return;
    const data = await res.json();
    setStaff(data.staff ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/dormancy/team-leader/queue").then((r) => (r.ok ? r.json() : { queue: [] })),
      fetch("/api/dormancy/team-leader/staff").then((r) => (r.ok ? r.json() : { staff: [] })),
    ]).then(([queueData, staffData]) => {
      if (cancelled) return;
      setRows(queueData.queue ?? []);
      setStaff(staffData.staff ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function toggleReceivingLeads(staffId: string, on: boolean) {
    setError(null);
    const res = await apiFetch(`/api/admin/staff/${staffId}/receiving-leads`, { method: "PATCH", body: JSON.stringify({ on }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await loadStaff();
  }

  async function openAssign(partyId: string) {
    setError(null);
    setAssigning(partyId);
    setChosenCallerId(undefined);
    const res = await fetch(`/api/dormancy/team-leader/callers?partyId=${partyId}`);
    const data = await res.json();
    setCallerOptions(
      (data.callers ?? []).map((c: { id: string; name: string; uncalledCount: number; cap: number; canAssign: boolean }) => ({
        id: c.id,
        label: c.name,
        sublabel: `uncalled ${c.uncalledCount} / ${c.cap}${c.canAssign ? "" : " — over cap"}`,
      }))
    );
  }

  async function confirmAssign() {
    if (!assigning || !chosenCallerId) return;
    const res = await apiFetch("/api/dormancy/team-leader/assign", {
      method: "POST",
      body: JSON.stringify({ partyId: assigning, callerId: chosenCallerId }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setAssigning(null);
    await load();
    onChanged();
  }

  async function leave(partyId: string) {
    setError(null);
    const res = await apiFetch("/api/dormancy/team-leader/leave", { method: "POST", body: JSON.stringify({ partyId }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  return (
    <div className="mb-6 flex flex-col gap-4">
      <div className="flex flex-col gap-2 rounded border border-zinc-200 p-4">
        <h2 className="text-sm font-semibold text-zinc-900">Receiving leads</h2>
        {staff.map((s) => (
          <label key={s.id} className="flex items-center justify-between gap-2 text-sm text-zinc-700">
            {s.name}
            <input type="checkbox" checked={s.receivingLeads} onChange={(e) => toggleReceivingLeads(s.id, e.target.checked)} className="h-5 w-5" />
          </label>
        ))}
      </div>

      {rows.length > 0 && (
        <div className="flex flex-col gap-3 rounded border border-amber-200 bg-amber-50 p-4">
          <h2 className="text-sm font-semibold text-zinc-900">Waiting 3+ days</h2>
          {error && <p className="text-xs text-red-600">{error}</p>}
          {rows.map((row) => (
            <div key={row.partyId} className="flex flex-col gap-2 rounded border border-amber-200 bg-white p-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm text-zinc-900">{row.partyName}</p>
                  <p className="text-xs text-zinc-500">
                    {row.tehsil ? `${row.tehsil} — ` : ""}
                    {row.district} · in Pool since <DateDisplay date={row.poolEnteredAt} />
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => openAssign(row.partyId)} className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-xs">
                    Assign
                  </button>
                  <button type="button" onClick={() => leave(row.partyId)} className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-xs">
                    Leave
                  </button>
                </div>
              </div>
              {assigning === row.partyId && (
                <div className="flex items-center gap-2 border-t border-amber-100 pt-2">
                  <NamePicker options={callerOptions} value={chosenCallerId} onChange={setChosenCallerId} placeholder="Search callers…" />
                  <button
                    type="button"
                    onClick={confirmAssign}
                    disabled={!chosenCallerId}
                    className="min-h-11 rounded bg-zinc-900 px-3 py-2 text-xs text-white disabled:opacity-50"
                  >
                    Confirm
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
