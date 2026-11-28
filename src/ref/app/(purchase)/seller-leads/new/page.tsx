// Ported from the reference (app/(purchase)/seller-leads/new/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useState } from "react";
import { useRouter } from "@/ref/next/navigation";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface FirmOption {
  id: string;
  name: string;
  mobile: string;
  tehsilName: string;
}

/** LOCK-39 L39.12: "Add seller lead" — Purchase's own manual entry, no Sales step. */
export default function AddSellerLeadPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<FirmOption[]>([]);
  const [firmId, setFirmId] = useState<string | undefined>(undefined);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [existingLeadId, setExistingLeadId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function search(q: string) {
    setQuery(q);
    setFirmId(undefined);
    if (q.trim().length < 2) {
      setOptions([]);
      return;
    }
    const res = await fetch(`/api/buyers/search-for-sell-lead?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setOptions(data.buyers ?? []);
  }

  async function submit() {
    if (!firmId || !note.trim()) return;
    setBusy(true);
    setError(null);
    setExistingLeadId(null);
    try {
      const res = await apiFetch("/api/sell-leads", {
        method: "POST",
        body: JSON.stringify({
          firmId,
          note: note.trim(),
        }),
      });
      if (!res.ok) {
        const { message, meta } = await readApiError(res);
        setError(message);
        if (meta && typeof meta.existingLeadId === "string") setExistingLeadId(meta.existingLeadId);
        return;
      }
      const { sellLead } = await res.json();
      router.push(`/seller-leads/${sellLead.id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Add seller lead</h1>
      {error && (
        <p className="mb-3 text-sm text-red-600">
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

      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm text-zinc-700">
          Firm
          <input
            value={firmId ? options.find((o) => o.id === firmId)?.name ?? query : query}
            onChange={(e) => search(e.target.value)}
            placeholder="Search by name or mobile…"
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
          {options.length > 0 && !firmId && (
            <div className="rounded border border-zinc-200 text-sm">
              {options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setFirmId(o.id);
                    setQuery(o.name);
                    setOptions([]);
                  }}
                  className="block w-full px-3 py-2 text-left hover:bg-zinc-50"
                >
                  {o.name} — {o.mobile} ({o.tehsilName})
                </button>
              ))}
            </div>
          )}
        </label>

        <label className="flex flex-col gap-1 text-sm text-zinc-700">
          Note
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="rounded border border-zinc-300 px-3 py-2 text-sm" />
        </label>

        <button
          type="button"
          disabled={busy || !firmId || !note.trim()}
          onClick={submit}
          className="rounded bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-40"
        >
          Add lead
        </button>
      </div>
    </div>
  );
}
