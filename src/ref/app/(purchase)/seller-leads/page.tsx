// Ported from the reference (app/(purchase)/seller-leads/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import Link from "@/ref/next/link";
import { DateDisplay } from "@/ref/components/forms/DateDisplay";

interface SellLeadRow {
  id: string;
  firm: { name: string; tehsil: { name: string } };
  productText: string;
  status: string;
  ownerUserId: string | null;
  createdAt: string;
  dueAt: string;
  pastSla: boolean;
}

/** LOCK-39 L39.15/L39.18: Purchase's "Seller leads" queue — newest first, owner, status, SLA clock. */
export default function SellerLeadsPage() {
  const [leads, setLeads] = useState<SellLeadRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/sell-leads", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setLeads(data.sellLeads ?? []);
        setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-4xl p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-zinc-900">Seller leads</h1>
        <Link href="/seller-leads/new" className="rounded bg-zinc-900 px-3 py-2 text-sm text-white">
          Add seller lead
        </Link>
      </div>

      {loaded && leads.length === 0 && <p className="text-sm text-zinc-400">No seller leads yet.</p>}

      <div className="flex flex-col divide-y divide-zinc-100 rounded border border-zinc-200">
        {leads.map((lead) => (
          <Link
            key={lead.id}
            href={`/seller-leads/${lead.id}`}
            className="flex items-center justify-between px-4 py-3 text-sm hover:bg-zinc-50"
          >
            <div>
              <p className="font-medium text-zinc-900">
                {lead.firm.name} — {lead.productText}
              </p>
              <p className="text-xs text-zinc-500">
                {lead.firm.tehsil.name} · owner: {lead.ownerUserId ? "assigned" : "unclaimed"} ·{" "}
                <DateDisplay date={lead.createdAt} />
              </p>
            </div>
            <div className="flex items-center gap-2">
              {lead.pastSla && <span className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700">Past SLA</span>}
              <span className="rounded-full border border-zinc-300 px-2 py-1 text-xs text-zinc-700">{lead.status}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
