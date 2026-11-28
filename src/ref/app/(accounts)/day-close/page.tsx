// Ported from the reference (app/(accounts)/day-close/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { DateDisplay } from "@/ref/components/forms/DateDisplay";

interface Close {
  date: string;
  statementDisplay: string;
  bankBookDisplay: string;
  matched: boolean;
}

export default function DayClosePage() {
  const [closes, setCloses] = useState<Close[]>([]);
  const [statement, setStatement] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/day-close");
    const data = await res.json();
    setCloses(data.closes ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/day-close")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setCloses(data.closes ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit() {
    setError(null);
    const res = await apiFetch("/api/day-close", { method: "POST", body: JSON.stringify({ statementClosingRupees: Number(statement || 0) }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setStatement("");
    await load();
  }

  return (
    <div className="mx-auto max-w-md p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Day close</h1>

      <div className="mb-6 flex flex-col gap-3">
        <input
          value={statement}
          onChange={(e) => setStatement(e.target.value)}
          placeholder="Today's bank statement closing ₹"
          className="rounded border border-zinc-300 px-3 py-2 text-sm"
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
        <button onClick={submit} className="self-start rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
          Close the day
        </button>
      </div>

      <div className="flex flex-col gap-2">
        {closes.map((c) => (
          <div key={c.date} className="rounded border border-zinc-200 p-3 text-sm">
            <DateDisplay date={c.date} /> — statement {c.statementDisplay}, bank book {c.bankBookDisplay} —{" "}
            <span className={c.matched ? "text-emerald-700" : "text-red-700"}>{c.matched ? "matched" : "mismatch"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
