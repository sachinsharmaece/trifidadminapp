// Ported from the reference (app/(sales)/buyers/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import Link from "@/ref/next/link";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { DateDisplay } from "@/ref/components/forms/DateDisplay";
import { MyBookTab } from "@/ref/components/dormancy/MyBookTab";
import { PoolTab } from "@/ref/components/dormancy/PoolTab";
import { usePosition } from "@/ref/lib/funnel/RoleContext";
import { tierLabel } from "@/ref/lib/buyerTierLabels";

interface Buyer {
  id: string;
  name: string;
  tehsil: { name: string; district: string; state: string };
  tradePosition: string;
  traderFlag: boolean;
  rateTier: string;
  classified: boolean;
  createdAt: string;
}

type Tab = "book" | "pool";

export default function BuyersPage() {
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [dormancyEnabled, setDormancyEnabled] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("book");
  const position = usePosition();
  const isTeamLeader = position === "TM";

  async function load() {
    const res = await fetch("/api/buyers");
    const data = await res.json();
    setBuyers(data.buyers ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/buyers")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setBuyers(data.buyers ?? []);
      });
    // LOCK-34 — the switch gates the tab UI below; the plain list above stays the
    // fallback (and the only thing rendered) when it's off, byte-for-byte unchanged.
    fetch("/api/masters/settings")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const row = (data.settings ?? []).find((s: { key: string; value: string }) => s.key === "DORMANCY_ENABLED");
        setDormancyEnabled(row?.value === "true");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function classify(id: string) {
    await apiFetch(`/api/buyers/${id}/classify`, { method: "POST" });
    await load();
  }

  if (dormancyEnabled) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-zinc-900">Buyers</h1>
          <Link href="/buyers/new" className="rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800">
            Register buyer
          </Link>
        </div>

        <div className="mb-4 flex gap-2 border-b border-zinc-200">
          <button
            type="button"
            onClick={() => setTab("book")}
            className={`min-h-11 px-3 py-2 text-sm font-medium ${tab === "book" ? "border-b-2 border-zinc-900 text-zinc-900" : "text-zinc-500"}`}
          >
            In the book
          </button>
          <button
            type="button"
            onClick={() => setTab("pool")}
            className={`min-h-11 px-3 py-2 text-sm font-medium ${tab === "pool" ? "border-b-2 border-zinc-900 text-zinc-900" : "text-zinc-500"}`}
          >
            Pool
          </button>
        </div>

        {tab === "book" ? <MyBookTab /> : <PoolTab isTeamLeader={isTeamLeader} />}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-zinc-900">Buyers</h1>
        <Link href="/buyers/new" className="rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800">
          Register buyer
        </Link>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-zinc-500">
            <th className="py-2">Name</th>
            <th className="py-2">Tehsil</th>
            <th className="py-2">Rate tier</th>
            <th className="py-2">Registered</th>
            <th className="py-2"></th>
          </tr>
        </thead>
        <tbody>
          {buyers.map((b) => (
            <tr key={b.id} className="border-t border-zinc-100 hover:bg-zinc-50">
              <td className="py-2">
                <Link href={`/buyers/${b.id}`} className="block text-zinc-900">
                  {b.name}
                </Link>
              </td>
              <td className="py-2">
                {b.tehsil.name} — {b.tehsil.district}, {b.tehsil.state}
              </td>
              <td className="py-2">
                {tierLabel(b.rateTier)}
                {!b.classified && <span className="ml-1 text-xs text-amber-600">(indicative)</span>}
              </td>
              <td className="py-2">
                <DateDisplay date={b.createdAt} />
              </td>
              <td className="py-2">
                {!b.classified && (
                  <button onClick={() => classify(b.id)} className="text-xs text-zinc-500 underline hover:text-zinc-900">
                    Classify now
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
