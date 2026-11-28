// Ported from the reference (app/(accounts)/ledger/[id]/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "@/ref/next/navigation";
import { CreditCard } from "@/ref/components/credit/CreditCard";
import { CreditEditPanel } from "@/ref/components/credit/CreditEditPanel";

interface Row {
  date: string;
  particulars: string;
  debitDisplay: string | null;
  creditDisplay: string | null;
  balanceDisplay: string;
}

export default function LedgerStatementPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [name, setName] = useState("");
  const [buyerId, setBuyerId] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [creditRefreshKey, setCreditRefreshKey] = useState(0);

  async function load() {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const res = await fetch(`/api/accounts/ledger/${id}?${params.toString()}`).then((r) => r.json());
    setName(res.name ?? "");
    setBuyerId(res.buyerId ?? null);
    setRows(res.rows ?? []);
  }

  useEffect(() => {
    void (async () => {
      await load();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function downloadStatement() {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    window.open(`/api/accounts/ledger/${id}/statement-pdf?${params.toString()}`, "_blank");
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <button type="button" onClick={() => router.push("/ledger")} className="mb-3 text-sm text-zinc-500 hover:text-zinc-900">
        ← All parties
      </button>
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">{name}</h1>
      <p className="mb-4 text-sm text-zinc-500">Statement</p>

      {/* FAST-ORDER (LOCK-42) L42.21/L42.22 — the same shared <CreditCard/> the Sales
          single-party view uses, plus the Accounts-only edit panel. A seller ledger has
          no buyerId at all — credit is a buyer-side-only concept. */}
      {buyerId && (
        <div className="mb-4 flex flex-col gap-3">
          <CreditCard partyId={buyerId} refreshKey={creditRefreshKey} />
          <CreditEditPanel partyId={buyerId} onChanged={() => setCreditRefreshKey((k) => k + 1)} />
        </div>
      )}

      <div className="mb-3 flex items-end gap-2">
        <label className="flex flex-col text-xs text-zinc-500">
          From
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="min-h-11 rounded border border-zinc-300 px-2 text-sm" />
        </label>
        <label className="flex flex-col text-xs text-zinc-500">
          To
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="min-h-11 rounded border border-zinc-300 px-2 text-sm" />
        </label>
        <button type="button" onClick={load} className="min-h-11 rounded border border-zinc-300 px-3 text-sm font-medium text-zinc-700">
          Apply
        </button>
      </div>

      <div className="overflow-x-auto rounded border border-zinc-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-3 py-2 text-left">Date</th>
              <th className="px-3 py-2 text-left">Particulars</th>
              <th className="px-3 py-2 text-right">Debit</th>
              <th className="px-3 py-2 text-right">Credit</th>
              <th className="px-3 py-2 text-right">Balance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-zinc-100">
                <td className="px-3 py-2 font-mono text-xs">{new Date(r.date).toLocaleDateString("en-IN")}</td>
                <td className="px-3 py-2">{r.particulars}</td>
                <td className="px-3 py-2 text-right">{r.debitDisplay ?? ""}</td>
                <td className="px-3 py-2 text-right">{r.creditDisplay ?? ""}</td>
                <td className="px-3 py-2 text-right font-semibold">{r.balanceDisplay}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button type="button" onClick={downloadStatement} className="mt-4 min-h-11 rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
        Download statement
      </button>
    </div>
  );
}
