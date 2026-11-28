// Ported from the reference (app/(admin)/masters/reason-codes/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface ReasonCode {
  id: string;
  code: string;
  label: string;
  context: string;
}

export default function ReasonCodesPage() {
  const [reasonCodes, setReasonCodes] = useState<ReasonCode[]>([]);
  const [code, setCode] = useState("");
  const [label, setLabel] = useState("");
  const [context, setContext] = useState<"BUYER_NO_OR_LEAKAGE" | "B6_LEAK">("BUYER_NO_OR_LEAKAGE");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/masters/reason-codes");
    const data = await res.json();
    setReasonCodes(data.reasonCodes ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/masters/reason-codes")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setReasonCodes(data.reasonCodes ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit() {
    setError(null);
    const res = await apiFetch("/api/masters/reason-codes", { method: "POST", body: JSON.stringify({ code, label, context }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setCode("");
    setLabel("");
    await load();
  }

  return (
    <div className="mx-auto max-w-xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Reason codes</h1>

      <div className="mb-6 flex flex-col gap-2 rounded border border-zinc-200 p-4">
        <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="CODE" className="rounded border border-zinc-300 px-3 py-2 text-sm" />
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label" className="rounded border border-zinc-300 px-3 py-2 text-sm" />
        <select value={context} onChange={(e) => setContext(e.target.value as typeof context)} className="rounded border border-zinc-300 px-3 py-2 text-sm">
          <option value="BUYER_NO_OR_LEAKAGE">Buyer no / leakage (standard 12)</option>
          <option value="B6_LEAK">b6 leak (extra 6)</option>
        </select>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <button onClick={submit} className="self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white">
          Add reason code
        </button>
      </div>

      <div className="flex flex-col divide-y divide-zinc-100 rounded border border-zinc-200">
        {reasonCodes.map((r) => (
          <div key={r.id} className="px-3 py-2 text-sm">
            <strong>{r.code}</strong> — {r.label} <span className="text-xs text-zinc-400">({r.context})</span>
          </div>
        ))}
      </div>
    </div>
  );
}
