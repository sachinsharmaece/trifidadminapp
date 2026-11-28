// Ported from the reference (app/(accounts)/ledger/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/ref/next/navigation";

interface Party {
  ledgerId: string;
  name: string;
  type: string;
  balanceDisplay: string;
  side: "DR" | "CR" | "NIL";
  days: number | null;
}

const RULES = [
  "Balance comes only from posted entries — receipts, bills, payments and journals.",
  "Days = days since the oldest unpaid entry in his balance.",
  "Touch a party to open his statement; download it from there for any date range.",
  "A party is added in Ledger master, not here.",
];

export default function LedgerPage() {
  const router = useRouter();
  const [parties, setParties] = useState<Party[]>([]);
  const [q, setQ] = useState("");
  const [type, setType] = useState<"" | "BUYER" | "SELLER">("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (type) params.set("type", type);
    fetch(`/api/accounts/ledger?${params.toString()}`)
      .then((r) => r.json())
      .then((r) => setParties(r.parties ?? []));
  }, [q, type]);

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">Ledger</h1>
      <p className="mb-4 text-sm text-zinc-500">Every party with his balance and how many days it has been pending. Touch a row to open his statement.</p>

      <div className="mb-3 flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search party"
          className="min-h-11 flex-1 max-w-xs rounded border border-zinc-300 px-3 text-sm"
        />
        <select value={type} onChange={(e) => setType(e.target.value as "" | "BUYER" | "SELLER")} className="min-h-11 rounded border border-zinc-300 px-2 text-sm">
          <option value="">All</option>
          <option value="BUYER">Buyers</option>
          <option value="SELLER">Sellers</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded border border-zinc-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-3 py-2 text-left">Party</th>
              <th className="px-3 py-2 text-left">Type</th>
              <th className="px-3 py-2 text-right">Balance</th>
              <th className="px-3 py-2 text-right">Days</th>
            </tr>
          </thead>
          <tbody>
            {parties.map((p) => (
              <tr
                key={p.ledgerId}
                tabIndex={0}
                onClick={() => router.push(`/ledger/${p.ledgerId}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") router.push(`/ledger/${p.ledgerId}`);
                }}
                className="cursor-pointer border-t border-zinc-100 hover:bg-zinc-50"
              >
                <td className="px-3 py-2 font-medium">{p.name}</td>
                <td className="px-3 py-2">{p.type}</td>
                <td className="px-3 py-2 text-right">
                  {p.balanceDisplay} {p.side !== "NIL" ? p.side : ""}
                </td>
                <td className="px-3 py-2 text-right">
                  {p.days === null ? (
                    "—"
                  ) : (
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${p.days > 15 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
                      {p.days} days
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {parties.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-sm text-zinc-400">
                  Nothing here.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 rounded border border-zinc-200 border-l-4 border-l-emerald-700 bg-white p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Rules</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-zinc-700">
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
