// Ported from the reference (app/(admin)/masters/margin-matrix/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { NumberInput } from "@/ref/components/forms/NumberInput";
import { tierLabel } from "@/ref/lib/buyerTierLabels";

const SKU_CLASSES = ["A", "B", "C"] as const;
const BUYER_TIERS = ["TRADER", "DISTRIBUTOR", "WHOLESALER", "RETAILER"] as const;

interface Cell {
  skuClass: string;
  buyerTier: string;
  marginPct: number | null;
}

export default function MarginMatrixPage() {
  const [grid, setGrid] = useState<Cell[]>([]);
  const [overridesByClass, setOverridesByClass] = useState<Record<string, number>>({});
  const [drafts, setDrafts] = useState<Record<string, number | undefined>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function load() {
    const res = await fetch("/api/masters/margin-matrix");
    const data = await res.json();
    setGrid(data.grid);
    setOverridesByClass(data.overridesByClass ?? {});
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/masters/margin-matrix")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setGrid(data.grid);
          setOverridesByClass(data.overridesByClass ?? {});
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function key(skuClass: string, buyerTier: string) {
    return `${skuClass}:${buyerTier}`;
  }

  function cellValue(skuClass: string, buyerTier: string): number | undefined {
    const k = key(skuClass, buyerTier);
    if (k in drafts) return drafts[k];
    return grid.find((c) => c.skuClass === skuClass && c.buyerTier === buyerTier)?.marginPct ?? undefined;
  }

  function setCell(skuClass: string, buyerTier: string, value: number | undefined) {
    setSaved(false);
    setDrafts((d) => ({ ...d, [key(skuClass, buyerTier)]: value }));
  }

  // Only cells whose draft actually differs from the loaded grid count as a pending change.
  const pendingEntries = Object.entries(drafts).filter(([k, v]) => {
    if (v === undefined) return false;
    const [skuClass, buyerTier] = k.split(":");
    const current = grid.find((c) => c.skuClass === skuClass && c.buyerTier === buyerTier)?.marginPct ?? undefined;
    return v !== current;
  });

  async function saveAll() {
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      for (const [k, marginPct] of pendingEntries) {
        const [skuClass, buyerTier] = k.split(":");
        const res = await apiFetch("/api/masters/margin-matrix", {
          method: "POST",
          body: JSON.stringify({ skuClass, buyerTier, marginPct }),
        });
        if (!res.ok) {
          const { message } = await readApiError(res);
          setError(`${skuClass} × ${buyerTier}: ${message}`);
          return;
        }
      }
      setDrafts({});
      setSaved(true);
      await load();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">Margin matrix</h1>
      <p className="mb-4 text-sm text-zinc-500">
        Margin % by SKU class and buyer tier. Edit any cells you need, then save once — saving records a
        new effective-dated row per changed cell, it never overwrites history.
      </p>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {saved && <p className="mb-3 text-sm text-green-700">Saved.</p>}

      <table className="mb-4 w-full text-sm">
        <thead>
          <tr className="text-left text-zinc-500">
            <th className="py-2">Class \ Tier</th>
            {BUYER_TIERS.map((t) => (
              <th key={t} className="py-2">
                {tierLabel(t)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SKU_CLASSES.map((skuClass) => (
            <tr key={skuClass} className="border-t border-zinc-100">
              <td className="py-2 font-medium text-zinc-700">
                {skuClass}
                <div className="text-xs font-normal text-zinc-400">
                  {overridesByClass[skuClass] ?? 0} SKU{(overridesByClass[skuClass] ?? 0) === 1 ? "" : "s"} override this class
                </div>
              </td>
              {BUYER_TIERS.map((buyerTier) => (
                <td key={buyerTier} className="py-2 pr-4">
                  <NumberInput
                    value={cellValue(skuClass, buyerTier)}
                    onChange={(v) => setCell(skuClass, buyerTier, v)}
                    min={0}
                    step={0.1}
                    className="w-20 rounded border border-zinc-300 px-2 py-1 text-sm"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <button
        type="button"
        onClick={saveAll}
        disabled={saving || pendingEntries.length === 0}
        className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
      >
        {saving ? "Saving…" : pendingEntries.length > 0 ? `Save ${pendingEntries.length} change${pendingEntries.length === 1 ? "" : "s"}` : "Save"}
      </button>
    </div>
  );
}
