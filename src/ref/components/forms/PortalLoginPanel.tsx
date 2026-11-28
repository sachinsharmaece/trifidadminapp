// Ported from the reference (components/forms/PortalLoginPanel.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface PortalAccount {
  id: string;
  mobile: string;
  personName: string | null;
  active: boolean;
}

/**
 * Staff-side "enable portal login" panel, shared by the buyer and seller detail pages —
 * the mechanics (enable/suspend/reactivate) are identical, only the API path differs.
 * Enablement is always a deliberate staff action here, never automatic — see
 * docs/buyer-seller-portal/PLAN.md §6.
 */
export function PortalLoginPanel({
  partyType,
  partyId,
  defaultMobile,
}: {
  partyType: "BUYER" | "SELLER";
  partyId: string;
  defaultMobile: string;
}) {
  const apiBase = partyType === "BUYER" ? `/api/buyers/${partyId}/portal-account` : `/api/sellers/${partyId}/portal-account`;

  const [accounts, setAccounts] = useState<PortalAccount[]>([]);
  const [mobile, setMobile] = useState(defaultMobile);
  const [personName, setPersonName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    const res = await fetch(apiBase);
    const data = await res.json();
    setAccounts(data.accounts ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    fetch(apiBase)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setAccounts(data.accounts ?? []);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partyId]);

  async function enable(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch(apiBase, {
        method: "POST",
        body: JSON.stringify({ mobile, personName: personName || undefined }),
      });
      if (!res.ok) {
        const { message } = await readApiError(res);
        setError(message);
        return;
      }
      setPersonName("");
      await load();
    } finally {
      setLoading(false);
    }
  }

  async function toggleActive(accountId: string, active: boolean) {
    await apiFetch(`/api/portal-accounts/${accountId}`, { method: "PATCH", body: JSON.stringify({ active }) });
    await load();
  }

  return (
    <div className="rounded border border-zinc-200 p-4">
      <h2 className="mb-2 text-sm font-semibold text-zinc-900">Portal login</h2>
      {accounts.length === 0 && <p className="mb-3 text-sm text-zinc-500">No portal login enabled yet.</p>}
      {accounts.map((a) => (
        <div key={a.id} className="flex items-center justify-between border-b border-zinc-100 py-2 text-sm last:border-0">
          <span>
            {a.mobile}
            {a.personName && ` — ${a.personName}`}
            {!a.active && <span className="ml-2 text-xs text-amber-600">(suspended)</span>}
          </span>
          <button
            type="button"
            onClick={() => toggleActive(a.id, !a.active)}
            className="rounded border border-zinc-300 px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-50"
          >
            {a.active ? "Suspend" : "Reactivate"}
          </button>
        </div>
      ))}
      <form onSubmit={enable} className="mt-3 flex flex-wrap items-end gap-2">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-zinc-500">Login mobile</label>
          <input
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            inputMode="numeric"
            className="w-36 rounded border border-zinc-300 px-2 py-1 text-sm"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-zinc-500">Person (optional)</label>
          <input
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            className="w-40 rounded border border-zinc-300 px-2 py-1 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
        >
          Enable portal login
        </button>
      </form>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
