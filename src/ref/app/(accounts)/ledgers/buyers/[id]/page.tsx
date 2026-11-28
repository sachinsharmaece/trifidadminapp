// Ported from the reference (app/(accounts)/ledgers/buyers/[id]/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useParams } from "@/ref/next/navigation";

interface Ledger {
  buyerName: string;
  openingDisplay: string;
  billedDisplay: string;
  receiptsDisplay: string;
  closingDisplay: string;
}

export default function BuyerLedgerPage() {
  const { id } = useParams<{ id: string }>();
  const [ledger, setLedger] = useState<Ledger | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/ledgers/buyers/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setLedger(data);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!ledger) return <div className="p-8 text-sm text-zinc-500">Loading…</div>;

  return (
    <div className="mx-auto max-w-md p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">{ledger.buyerName} — ledger</h1>
      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex justify-between"><dt>Opening</dt><dd>{ledger.openingDisplay}</dd></div>
        <div className="flex justify-between"><dt>Billed (matched Marg)</dt><dd>{ledger.billedDisplay}</dd></div>
        <div className="flex justify-between"><dt>Receipts</dt><dd>{ledger.receiptsDisplay}</dd></div>
        <div className="flex justify-between border-t border-zinc-200 pt-2 font-medium"><dt>Closing</dt><dd>{ledger.closingDisplay}</dd></div>
      </dl>
    </div>
  );
}
