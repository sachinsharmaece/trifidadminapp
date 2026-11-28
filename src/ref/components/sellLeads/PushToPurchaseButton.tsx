// Ported from the reference (components/sellLeads/PushToPurchaseButton.tsx): the code is the reference's; only import paths differ.
"use client";

import { useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

/**
 * LOCK-39 L39.11-13: one button, on the Sales call screen and the buyer profile page.
 * Firm identity is taken from the customer record (passed in as a prop, never typed).
 */
export function PushToPurchaseButton({ firmId, firmName, onPushed }: { firmId: string; firmName: string; onPushed?: () => void }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [existingLeadId, setExistingLeadId] = useState<string | null>(null);
  const [pushed, setPushed] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const trimmedNote = note.trim();
    if (!trimmedNote) return;

    setBusy(true);
    setError(null);
    setExistingLeadId(null);
    try {
      const res = await apiFetch("/api/sell-leads", {
        method: "POST",
        body: JSON.stringify({
          firmId,
          note: trimmedNote,
        }),
      });
      if (!res.ok) {
        const { message, meta } = await readApiError(res);
        setError(message);
        if (meta && typeof meta.existingLeadId === "string") setExistingLeadId(meta.existingLeadId);
        return;
      }
      setPushed(true);
      setOpen(false);
      onPushed?.();
    } finally {
      setBusy(false);
    }
  }

  if (pushed) {
    return <span className="text-xs text-green-700">Pushed to purchase.</span>;
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="rounded border border-zinc-300 px-3 py-2 text-sm text-zinc-700">
        Push to purchase
      </button>
    );
  }

  return (
    <div className="rounded border border-zinc-300 p-3 text-sm">
      <p className="mb-2 font-medium text-zinc-700">Push {firmName} to purchase</p>
      {error && (
        <p className="mb-2 text-xs text-red-600">
          {error}
          {existingLeadId && (
            <>
              {" — "}
              <a href={`/seller-leads/${existingLeadId}`} className="underline">
                view the open lead
              </a>
            </>
          )}
        </p>
      )}
      <div className="flex flex-col gap-2">
        <textarea
          placeholder="Note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="rounded border border-zinc-300 px-2 py-2 text-sm"
          rows={3}
        />
        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy || !note.trim()}
            onClick={submit}
            className="rounded bg-zinc-900 px-3 py-2 text-sm text-white disabled:opacity-40"
          >
            Push
          </button>
          <button type="button" onClick={() => setOpen(false)} className="rounded border border-zinc-300 px-3 py-2 text-sm text-zinc-700">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
