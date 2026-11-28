// Ported from the reference (app/(admin)/masters/sku-margins/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { CurrencyInput } from "@/ref/components/forms/CurrencyInput";
import { rupeesToPaise, paiseToRupees } from "@/ref/lib/money";

const TIERS = ["TRADER", "DISTRIBUTOR", "WHOLESALER", "RETAILER"] as const;
const TIER_LABEL: Record<string, string> = { TRADER: "Trader", DISTRIBUTOR: "Distributor", WHOLESALER: "Dealer", RETAILER: "Retailer" };

interface Cell {
  id: string;
  marginPaisePerUnit: number;
  marginDisplay: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  status: "DRAFT" | "PENDING" | "ACTIVE" | "REJECTED";
  proposedByUserId: string;
  decidedByUserId: string | null;
  rejectReason: string | null;
}
interface TierColumn {
  buyerTier: string;
  label: string;
  cells: Cell[];
  resolved: { source: "PARENT" | "SKU"; ratePaisePerUnit: number; rateDisplay: string; boxDisplay: string; marginBp: number } | null;
}
interface Row {
  skuId: string;
  productName: string;
  packLabel: string;
  class: string;
  unitsPerBox: number;
  landedPaisePerUnit: number | null;
  landedDisplay: string;
  tiers: TierColumn[];
}
interface ProductGroup {
  productName: string;
  rows: Row[];
}

export default function SkuMarginsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [overriddenSharePct, setOverriddenSharePct] = useState(0);
  const [warnSharePct, setWarnSharePct] = useState(20);
  const [warn, setWarn] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<Record<string, number | undefined>>({}); // key `${skuId}:${tier}` -> rupees
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  async function load() {
    const res = await fetch("/api/masters/sku-margins", { cache: "no-store" });
    if (!res.ok) {
      if (res.status === 404) setError("Not found.");
      return;
    }
    const data = await res.json();
    setRows(data.rows);
    setOverriddenSharePct(data.overriddenSharePct);
    setWarnSharePct(data.warnSharePct);
    setWarn(data.warn);
    setCurrentUserId(data.currentUserId);
    setCurrentUserRole(data.currentUserRole);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/masters/sku-margins", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(data?.error?.message ?? "Could not load the SKU matrix.");
          return;
        }
        setRows(data.rows);
        setOverriddenSharePct(data.overriddenSharePct);
        setWarnSharePct(data.warnSharePct);
        setWarn(data.warn);
        setCurrentUserId(data.currentUserId);
        setCurrentUserRole(data.currentUserRole);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const canEdit = currentUserRole === "ADMIN";
  const key = (skuId: string, tier: string) => `${skuId}:${tier}`;

  const productGroups: ProductGroup[] = useMemo(() => {
    const map = new Map<string, Row[]>();
    for (const row of rows) {
      if (!map.has(row.productName)) map.set(row.productName, []);
      map.get(row.productName)!.push(row);
    }
    return Array.from(map.entries()).map(([productName, groupRows]) => ({ productName, rows: groupRows }));
  }, [rows]);

  const searchTerm = search.trim().toLowerCase();
  const filteredGroups = searchTerm ? productGroups.filter((g) => g.productName.toLowerCase().includes(searchTerm)) : productGroups;
  const searching = searchTerm.length > 0;

  function isExpanded(productName: string) {
    return searching || expanded.has(productName);
  }

  function toggleExpanded(productName: string) {
    setExpanded((e) => {
      const next = new Set(e);
      if (next.has(productName)) next.delete(productName);
      else next.add(productName);
      return next;
    });
  }

  function defaultEffectiveFrom(): string {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }

  function draftCellFor(groupRows: Row[], skuId: string, tier: string): Cell | undefined {
    const row = groupRows.find((r) => r.skuId === skuId);
    const col = row?.tiers.find((t) => t.buyerTier === tier);
    return col?.cells.find((c) => c.status === "DRAFT");
  }

  function editingEntriesFor(groupRows: Row[]): Array<{ skuId: string; tier: string; rupees: number }> {
    const skuIds = new Set(groupRows.map((r) => r.skuId));
    const out: Array<{ skuId: string; tier: string; rupees: number }> = [];
    for (const [k, rupees] of Object.entries(editing)) {
      if (rupees === undefined) continue;
      const [skuId, tier] = k.split(":");
      if (skuIds.has(skuId)) out.push({ skuId, tier, rupees });
    }
    return out;
  }

  function draftCellsFor(groupRows: Row[]): Cell[] {
    const out: Cell[] = [];
    for (const row of groupRows) {
      for (const col of row.tiers) {
        const draft = col.cells.find((c) => c.status === "DRAFT");
        if (draft) out.push(draft);
      }
    }
    return out;
  }

  async function saveProduct(group: ProductGroup) {
    const entries = editingEntriesFor(group.rows);
    if (entries.length === 0) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    const failures: string[] = [];
    try {
      const effectiveFrom = new Date(defaultEffectiveFrom() + "T00:00:00.000Z").toISOString();
      for (const entry of entries) {
        const existingDraftId = draftCellFor(group.rows, entry.skuId, entry.tier)?.id;
        const res = await apiFetch("/api/masters/sku-margins", {
          method: "POST",
          body: JSON.stringify({
            action: "draft",
            id: existingDraftId,
            skuId: entry.skuId,
            buyerTier: entry.tier,
            marginPaisePerUnit: rupeesToPaise(entry.rupees),
            effectiveFrom,
          }),
        });
        if (!res.ok) {
          const { message } = await readApiError(res);
          failures.push(`${TIER_LABEL[entry.tier] ?? entry.tier}: ${message}`);
          continue;
        }
        setEditing((e) => {
          const next = { ...e };
          delete next[key(entry.skuId, entry.tier)];
          return next;
        });
      }
      if (failures.length > 0) setError(`Some cells in ${group.productName} could not be saved — ${failures.join("; ")}`);
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function submitProduct(group: ProductGroup) {
    const drafts = draftCellsFor(group.rows);
    if (drafts.length === 0) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    const failures: string[] = [];
    const notices: string[] = [];
    try {
      for (const draft of drafts) {
        const res = await apiFetch("/api/masters/sku-margins", { method: "POST", body: JSON.stringify({ action: "submit", id: draft.id }) });
        if (!res.ok) {
          const { message } = await readApiError(res);
          failures.push(message);
          continue;
        }
        const body = await res.json();
        if (body.notice) notices.push(body.notice);
      }
      if (failures.length > 0) setError(`Some drafts in ${group.productName} could not be submitted — ${failures.join("; ")}`);
      if (notices.length > 0) setNotice(notices.join(" "));
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function act(action: "approve" | "reject" | "end-date", cellId: string, body?: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/masters/sku-margins/${cellId}/${action}`, { method: "POST", body: JSON.stringify(body ?? {}) });
      if (!res.ok) {
        const { message } = await readApiError(res);
        setError(message);
        return;
      }
      await load();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl p-8">
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">SKU price matrix</h1>
      <p className="mb-4 text-sm text-zinc-500">
        Margin ₹ per unit by SKU and buyer tier. Blank follows the Parent matrix. Changes need a different
        Admin to approve before they go live, and only apply from a future date.
      </p>
      {warn && (
        <p className="mb-3 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {overriddenSharePct}% of SKUs have at least one active SKU cell (above {warnSharePct}%) — this is
          becoming a per-SKU price list rather than a matrix with exceptions.
        </p>
      )}
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {notice && <p className="mb-3 text-sm text-zinc-600">{notice}</p>}

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search product…"
        className="mb-4 w-full max-w-sm rounded border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
      />

      <div className="flex flex-col gap-2">
        {filteredGroups.map((group) => {
          const expandedNow = isExpanded(group.productName);
          const entries = editingEntriesFor(group.rows);
          const drafts = draftCellsFor(group.rows);
          return (
            <div key={group.productName} className="rounded border border-zinc-200">
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleExpanded(group.productName)}
                  className="flex items-center gap-2 text-left text-sm font-medium text-zinc-800"
                >
                  <span className={`inline-block transition-transform ${expandedNow ? "rotate-90" : ""}`}>›</span>
                  {group.productName}
                  <span className="text-xs font-normal text-zinc-400">
                    {group.rows.length} pack{group.rows.length === 1 ? "" : "s"}
                  </span>
                </button>
                {canEdit && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busy || entries.length === 0}
                      className="whitespace-nowrap rounded bg-zinc-900 px-3 py-1.5 text-xs text-white disabled:opacity-40"
                      onClick={() => saveProduct(group)}
                    >
                      Save {entries.length > 0 ? `(${entries.length})` : ""}
                    </button>
                    <button
                      type="button"
                      disabled={busy || drafts.length === 0}
                      className="whitespace-nowrap rounded border border-zinc-900 px-3 py-1.5 text-xs text-zinc-900 disabled:opacity-40"
                      onClick={() => submitProduct(group)}
                    >
                      Submit for approval {drafts.length > 0 ? `(${drafts.length})` : ""}
                    </button>
                  </div>
                )}
              </div>

              {expandedNow && (
                <div className="overflow-x-auto border-t border-zinc-100 px-4 py-3">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-zinc-500">
                        <th className="py-2 pr-4">Pack</th>
                        <th className="py-2 pr-4">Landed</th>
                        {TIERS.map((t) => (
                          <th key={t} className="py-2 pr-4">
                            {TIER_LABEL[t]}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {group.rows.map((row) => (
                        <tr key={row.skuId} className="border-t border-zinc-100 align-top">
                          <td className="py-2 pr-4 font-medium text-zinc-700">
                            {row.packLabel}
                            <div className="text-xs font-normal text-zinc-400">Class {row.class}</div>
                          </td>
                          <td className="py-2 pr-4 text-zinc-600">{row.landedDisplay}</td>
                          {row.tiers.map((col) => {
                            const active = col.cells.find((c) => c.status === "ACTIVE");
                            const pending = col.cells.find((c) => c.status === "PENDING");
                            const draft = col.cells.find((c) => c.status === "DRAFT");
                            const k = key(row.skuId, col.buyerTier);

                            return (
                              <td key={col.buyerTier} className="py-2 pr-4">
                                {col.resolved ? (
                                  <div className="text-xs text-zinc-500">
                                    {col.resolved.rateDisplay} ({col.resolved.source === "SKU" ? "SKU" : "Parent"})
                                  </div>
                                ) : (
                                  <div className="text-xs text-zinc-400">No Parent cell set</div>
                                )}
                                {active && (
                                  <div className="text-zinc-800">
                                    {active.marginDisplay}{" "}
                                    <span className="text-xs text-zinc-400">
                                      active from {new Date(active.effectiveFrom).toLocaleDateString("en-IN")}
                                      {active.effectiveTo ? ` to ${new Date(active.effectiveTo).toLocaleDateString("en-IN")}` : ""}
                                    </span>
                                    {canEdit && (
                                      <button
                                        type="button"
                                        disabled={busy}
                                        className="ml-2 text-xs text-red-600 underline"
                                        onClick={() => {
                                          const to = prompt("End-date (YYYY-MM-DD):");
                                          if (to) act("end-date", active.id, { effectiveTo: new Date(to + "T00:00:00.000Z").toISOString() });
                                        }}
                                      >
                                        End-date
                                      </button>
                                    )}
                                  </div>
                                )}
                                {pending && (
                                  <div className="text-amber-700">
                                    {pending.marginDisplay} <span className="text-xs">pending</span>
                                    {canEdit && currentUserId && pending.proposedByUserId !== currentUserId && (
                                      <div className="mt-1 flex gap-2 text-xs">
                                        <button type="button" disabled={busy} className="text-green-700 underline" onClick={() => act("approve", pending.id)}>
                                          Approve
                                        </button>
                                        <button
                                          type="button"
                                          disabled={busy}
                                          className="text-red-600 underline"
                                          onClick={() => {
                                            const reason = prompt("Reason for rejecting:");
                                            if (reason) act("reject", pending.id, { reason });
                                          }}
                                        >
                                          Reject
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}
                                {draft && !pending && <div className="mb-1 text-xs text-zinc-500">Draft {draft.marginDisplay}</div>}
                                {canEdit && !pending && (
                                  <div className="mt-1 flex items-center gap-1">
                                    <CurrencyInput
                                      value={editing[k] ?? (draft ? paiseToRupees(draft.marginPaisePerUnit) : undefined)}
                                      onChange={(v) => setEditing((e) => ({ ...e, [k]: v }))}
                                    />
                                  </div>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
        {filteredGroups.length === 0 && <p className="px-2 py-3 text-sm text-zinc-400">No products match.</p>}
      </div>
    </div>
  );
}
