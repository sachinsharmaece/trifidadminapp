// Ported from the reference (components/dormancy/PoolTab.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { PoolCard, type PoolCardData } from "@/ref/components/dormancy/PoolCard";
import { TeamLeaderQueue } from "@/ref/components/dormancy/TeamLeaderQueue";

/** LOCK-34 §4.6/§4.8 — the Pool: Ordered parties / New leads sections, search, Claim, and
 * (Team Leader only) the "Waiting 3+ days" block above everything else. */
export function PoolTab({ isTeamLeader }: { isTeamLeader: boolean }) {
  const [search, setSearch] = useState("");
  const [ordered, setOrdered] = useState<PoolCardData[]>([]);
  const [leads, setLeads] = useState<PoolCardData[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function fetchSection(section: "ordered" | "leads", q: string): Promise<{ pool: PoolCardData[] } | { errorMessage: string }> {
    const res = await fetch(`/api/dormancy/pool?section=${section}${q}`);
    if (!res.ok) {
      const { message: msg } = await readApiError(res);
      return { errorMessage: msg };
    }
    return res.json();
  }

  function applySectionResults(orderedData: { pool: PoolCardData[] } | { errorMessage: string }, leadsData: { pool: PoolCardData[] } | { errorMessage: string }) {
    if ("errorMessage" in orderedData) setError(orderedData.errorMessage);
    else {
      setOrdered(orderedData.pool ?? []);
      setError(null);
    }
    if ("pool" in leadsData) setLeads(leadsData.pool ?? []);
  }

  async function load() {
    const q = search ? `&search=${encodeURIComponent(search)}` : "";
    const [orderedData, leadsData] = await Promise.all([fetchSection("ordered", q), fetchSection("leads", q)]);
    applySectionResults(orderedData, leadsData);
  }

  useEffect(() => {
    let cancelled = false;
    const q = search ? `&search=${encodeURIComponent(search)}` : "";
    Promise.all([fetchSection("ordered", q), fetchSection("leads", q)]).then(([orderedData, leadsData]) => {
      if (cancelled) return;
      applySectionResults(orderedData, leadsData);
    });
    return () => {
      cancelled = true;
    };
  }, [search]);

  async function onClaim(partyId: string) {
    setMessage(null);
    const res = await apiFetch("/api/dormancy/claim", { method: "POST", body: JSON.stringify({ partyId }) });
    if (!res.ok) {
      const { message: msg } = await readApiError(res);
      setMessage(msg);
      return;
    }
    setMessage("Claimed — it's now in your book.");
    await load();
  }

  return (
    <div className="flex flex-col gap-6">
      {isTeamLeader && <TeamLeaderQueue onChanged={load} />}

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name, tehsil, district…"
        className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-sm"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      {message && <p className="text-xs text-zinc-600">{message}</p>}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-zinc-900">Ordered parties ({ordered.length})</h2>
        {!error && ordered.length === 0 && <p className="text-xs text-zinc-400">Nothing here.</p>}
        {ordered.map((card) => (
          <PoolCard key={card.partyId} card={card} onClaim={onClaim} />
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-zinc-900">New leads ({leads.length})</h2>
        {!error && leads.length === 0 && <p className="text-xs text-zinc-400">Nothing here.</p>}
        {leads.map((card) => (
          <PoolCard key={card.partyId} card={card} onClaim={onClaim} />
        ))}
      </section>
    </div>
  );
}
