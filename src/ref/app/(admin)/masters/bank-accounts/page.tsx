// Ported from the reference (app/(admin)/masters/bank-accounts/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface BankAccount {
  id: string;
  label: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
}

export default function BankAccountsPage() {
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [form, setForm] = useState({ label: "", bankName: "", accountNumber: "", ifsc: "" });
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/masters/bank-accounts");
    const data = await res.json();
    setBankAccounts(data.bankAccounts ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/masters/bank-accounts")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setBankAccounts(data.bankAccounts ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit() {
    setError(null);
    const res = await apiFetch("/api/masters/bank-accounts", { method: "POST", body: JSON.stringify(form) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setForm({ label: "", bankName: "", accountNumber: "", ifsc: "" });
    await load();
  }

  return (
    <div className="mx-auto max-w-xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Bank accounts</h1>

      <div className="mb-6 flex flex-col gap-2 rounded border border-zinc-200 p-4">
        <input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Label (e.g. ICICI — Main)" className="rounded border border-zinc-300 px-3 py-2 text-sm" />
        <input value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} placeholder="Bank name" className="rounded border border-zinc-300 px-3 py-2 text-sm" />
        <input value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} placeholder="Account number" className="rounded border border-zinc-300 px-3 py-2 text-sm" />
        <input value={form.ifsc} onChange={(e) => setForm({ ...form, ifsc: e.target.value.toUpperCase() })} placeholder="IFSC" className="rounded border border-zinc-300 px-3 py-2 text-sm uppercase" />
        {error && <p className="text-xs text-red-600">{error}</p>}
        <button onClick={submit} className="self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white">
          Add bank account
        </button>
      </div>

      <div className="flex flex-col divide-y divide-zinc-100 rounded border border-zinc-200">
        {bankAccounts.map((b) => (
          <div key={b.id} className="px-3 py-2 text-sm">
            <strong>{b.label}</strong> — {b.bankName} · {b.accountNumber} · {b.ifsc}
          </div>
        ))}
      </div>
    </div>
  );
}
