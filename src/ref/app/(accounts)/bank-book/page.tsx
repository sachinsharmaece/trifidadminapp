// Ported from the reference (app/(accounts)/bank-book/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { DateDisplay } from "@/ref/components/forms/DateDisplay";

interface Entry {
  id: string;
  direction: "IN" | "OUT";
  amountDisplay: string;
  relatedType: string;
  note: string | null;
  createdAt: string;
  reversed: boolean;
}

export default function BankBookPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/bank-book");
    const data = await res.json();
    setEntries(data.entries ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/bank-book")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setEntries(data.entries ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function reverse(id: string) {
    setError(null);
    const reason = reasons[id];
    if (!reason) {
      setError("A reason is required to reverse an entry");
      return;
    }
    const res = await apiFetch(`/api/bank-book/${id}/reverse`, { method: "POST", body: JSON.stringify({ reason }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Bank book (append-only)</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <div className="flex flex-col gap-2">
        {entries.map((e) => (
          <div key={e.id} className="flex items-center justify-between rounded border border-zinc-200 p-3 text-sm">
            <div>
              <span className={e.direction === "IN" ? "text-emerald-700" : "text-red-700"}>{e.direction}</span> {e.amountDisplay} ·{" "}
              {e.relatedType} · <DateDisplay date={e.createdAt} withTime />
              {e.reversed && <span className="ml-2 text-xs text-zinc-400">(reversed)</span>}
              {e.note && <p className="text-xs text-zinc-500">{e.note}</p>}
            </div>
            {!e.reversed && (
              <div className="flex items-center gap-2">
                <input
                  placeholder="Reason"
                  value={reasons[e.id] ?? ""}
                  onChange={(ev) => setReasons({ ...reasons, [e.id]: ev.target.value })}
                  className="w-32 rounded border border-zinc-300 px-2 py-1 text-xs"
                />
                <button onClick={() => reverse(e.id)} className="rounded border border-zinc-300 px-2 py-1 text-xs">
                  Reverse
                </button>
              </div>
            )}
          </div>
        ))}
        {entries.length === 0 && <p className="text-sm text-zinc-500">No entries yet.</p>}
      </div>
    </div>
  );
}
