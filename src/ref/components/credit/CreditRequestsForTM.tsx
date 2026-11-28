// Ported from the reference (components/credit/CreditRequestsForTM.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { usePosition } from "@/ref/lib/funnel/RoleContext";

interface CreditRequestRow {
  id: string;
  no: string;
  party: { id: string; name: string };
  fromLimitPaise: number;
  toLimitPaise: number;
  days: number;
  reference: { name: string; mobile: string };
  route: "TM" | "CONTROLLER" | "ADMIN_CONTROLLER";
  tmNote: string | null;
}

function rupees(paise: number) {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

/**
 * FAST-ORDER (LOCK-42) round-1 founder's answer (S2) — "TM-routed credit requests → the
 * natural home for a TM, Sales-side." Added to the existing Sales `/today` page (LOCK-34's
 * own home, content-only extension — no new nav entry for Sales). `GET /api/credit/
 * requests?scope=toApprove` already returns [] for anyone who isn't a TM, so this renders
 * nothing for a plain Jr/Sr Executive.
 *
 * LOCK-42A L42A.5 — a TM no longer approves or rejects anything here (that power moved to
 * Admin/Controller's queue on `/controller-today`). This is now read-only: his team's OPEN
 * requests plus a note box per request. Submitting a note hits a TM-only endpoint
 * (`POST /api/credit/requests/[id]/note`) that 403s for anyone who isn't a TM, or whose
 * team the request isn't from.
 */
export function CreditRequestsForTM() {
  const position = usePosition();
  const [requests, setRequests] = useState<CreditRequestRow[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/credit/requests?scope=toApprove").then((r) => r.json());
    setRequests(res.requests ?? []);
  }

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, []);

  async function addNote(id: string) {
    setError(null);
    const note = (drafts[id] ?? "").trim();
    if (!note) {
      setError("A note is required");
      return;
    }
    const res = await apiFetch(`/api/credit/requests/${id}/note`, { method: "POST", body: JSON.stringify({ note }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setDrafts((d) => ({ ...d, [id]: "" }));
    await load();
  }

  if (position !== "TM" || requests.length === 0) return null;

  return (
    <div className="mt-4 rounded border border-zinc-200 bg-white p-4">
      <h2 className="mb-2 text-sm font-semibold text-zinc-900">Credit requests — your team</h2>
      <p className="mb-2 text-xs text-zinc-400">Read-only — Admin or Controller approves. You may add a note.</p>
      {error && <p className="mb-2 text-xs text-red-600">{error}</p>}
      <div className="flex flex-col gap-2">
        {requests.map((r) => (
          <div key={r.id} className="rounded border border-amber-200 bg-amber-50 p-2 text-sm">
            <span>
              <strong>{r.party.name}</strong> · {rupees(r.fromLimitPaise)} → {rupees(r.toLimitPaise)} · {r.days} days
            </span>
            {r.tmNote && (
              <p className="mt-1 text-xs text-zinc-600">
                <span className="font-semibold">Your note:</span> {r.tmNote}
              </p>
            )}
            {!r.tmNote && (
              <div className="mt-2 flex gap-2">
                <input
                  value={drafts[r.id] ?? ""}
                  onChange={(e) => setDrafts((d) => ({ ...d, [r.id]: e.target.value }))}
                  placeholder="Add a note"
                  className="min-h-11 flex-1 rounded border border-zinc-300 px-2 text-sm"
                />
                <button type="button" onClick={() => addNote(r.id)} className="min-h-11 rounded bg-zinc-900 px-3 text-xs font-medium text-white">
                  Save note
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
