// Ported from the reference (components/dormancy/MyBookTab.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import Link from "@/ref/next/link";
import { DateDisplay } from "@/ref/components/forms/DateDisplay";
import { formatWindowStatus } from "@/ref/lib/dates";
import { readApiError } from "@/ref/lib/client/apiError";

interface HoldingRow {
  id: string;
  partyId: string;
  partyName: string;
  tehsil: string | null;
  district: string;
  kind: "LEAD" | "CLAIM" | "BOOK";
  via: string;
  startedAt: string;
  windowOpenedAt: string | null;
  uncalled: boolean;
  firstCallDueAt: string | null;
  releasingInDays: number | null;
}

const KIND_LABEL: Record<HoldingRow["kind"], string> = { LEAD: "Lead", CLAIM: "Claimed", BOOK: "Book" };

/** LOCK-34 §8 "In the book" — everything the caller holds, uncalled first, each with a
 * kind badge and its clock. */
export function MyBookTab() {
  const [rows, setRows] = useState<HoldingRow[]>([]);
  const [uncalled, setUncalled] = useState<{ count: number; cap: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/dormancy/holdings")
      .then(async (r) => {
        if (!r.ok) {
          const { message } = await readApiError(r);
          if (!cancelled) setError(message);
          return null;
        }
        return r.json();
      })
      .then((data) => {
        if (cancelled || !data) return;
        setRows(data.holdings ?? []);
        setUncalled(data.uncalled ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex flex-col gap-3">
      {error && <p className="text-sm text-red-600">{error}</p>}
      {uncalled && (
        <p className="text-sm text-zinc-600">
          Uncalled {uncalled.count} / {uncalled.cap}
        </p>
      )}
      {!error && rows.length === 0 && <p className="text-sm text-zinc-400">Nothing in your book yet.</p>}
      {rows.map((h) => (
        <div key={h.id} className="flex items-center justify-between gap-3 rounded border border-zinc-200 p-3">
          <div>
            <Link href={`/buyers/${h.partyId}`} className="text-sm font-medium text-zinc-900">
              {h.partyName}
            </Link>
            <p className="text-xs text-zinc-500">
              {h.tehsil ? `${h.tehsil} — ` : ""}
              {h.district} · started <DateDisplay date={h.startedAt} />
            </p>
          </div>
          <div className="flex flex-col items-end gap-1 text-xs">
            <span className="rounded bg-zinc-100 px-2 py-0.5 font-medium text-zinc-700">{KIND_LABEL[h.kind]}</span>
            {h.uncalled && h.firstCallDueAt && <span className="text-amber-600">{formatWindowStatus(new Date(h.firstCallDueAt)).label}</span>}
            {h.releasingInDays !== null && <span className="text-red-600">Releasing in {h.releasingInDays} days</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
