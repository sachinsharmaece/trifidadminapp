// Ported from the reference (app/(controller)/controller-today/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import Link from "@/ref/next/link";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { paidBillsLine } from "@/ref/lib/credit/paidBillsLine";

interface CreditRequestRow {
  id: string;
  no: string;
  party: { id: string; name: string };
  fromLimitPaise: number;
  toLimitPaise: number;
  days: number;
  reference: { name: string; mobile: string };
  route: "TM" | "CONTROLLER" | "ADMIN_CONTROLLER";
  checks: { label: string; detail: string; result: "ok" | "warn" | "blk" }[];
  requestedPosition: string | null;
  tmNote: string | null;
  snapshot: { paidBills: number; avgBillPaise: number };
}
interface PurchaseOrder {
  id: string;
  humanNumber: string;
  type: "TRADE" | "STOCK";
  status: "PENDING_APPROVAL" | "ISSUED";
  seller?: { name: string };
}
function rupees(paise: number) {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

/**
 * FAST-ORDER (LOCK-42) round-1 founder's answer (S2) — one new Today page per desk. This
 * is Controller's own desk home (none existed before — only the SUPERVISORY_ROLES nav
 * bypass into every other desk). Hosts the two approval queues that are genuinely
 * Controller's job: credit requests, and Stock PO approvals (L42.12).
 *
 * LOCK-42A — every credit request is now one Admin/Controller queue (dropped the old
 * "Controller route only" client-side filter: `GET ?scope=toApprove` already returns every
 * OPEN request to an Admin/Controller/Founder actor — see lib/credit/requests.ts). This is
 * also where this build's own S2 resolution lands: Admin has no Today page of its own, but
 * reaches this exact page today via the pre-existing SUPERVISORY_ROLES nav/proxy bypass —
 * extending this page in place (not cloning a second "Admin Today") is this build's
 * Admin-queue presence, per docs/fast-order/42A_BEFORE.md's S2 note.
 *
 * The credit/listing event log and the two exposure summaries previously lived here too —
 * moved out to the new `/credit-log` screen per the founder's round-3 answer #1 (see
 * docs/fast-order/PLAN.md), a fourth new menu item.
 */
export default function ControllerTodayPage() {
  const [requests, setRequests] = useState<CreditRequestRow[]>([]);
  const [stockPos, setStockPos] = useState<PurchaseOrder[]>([]);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const [reqData, poData] = await Promise.all([
      fetch("/api/credit/requests?scope=toApprove").then((r) => r.json()),
      fetch("/api/purchase-orders?type=STOCK").then((r) => r.json()),
    ]);
    setRequests(reqData.requests ?? []);
    setStockPos((poData.purchaseOrders ?? []).filter((p: PurchaseOrder) => p.status === "PENDING_APPROVAL"));
  }

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, []);

  async function approveRequest(id: string) {
    setError(null);
    const res = await apiFetch(`/api/credit/requests/${id}/approve`, { method: "POST" });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  async function rejectRequest(id: string) {
    setError(null);
    if (!rejectReason.trim()) {
      setError("A reason is required");
      return;
    }
    const res = await apiFetch(`/api/credit/requests/${id}/reject`, { method: "POST", body: JSON.stringify({ reason: rejectReason.trim() }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    setRejecting(null);
    setRejectReason("");
    await load();
  }

  async function approveStockPo(id: string) {
    setError(null);
    const res = await apiFetch(`/api/purchase-orders/${id}/approve`, { method: "POST" });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Today</h1>
      {error && <p className="mb-3 text-xs text-red-600">{error}</p>}

      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Credit requests — Admin / Controller</h2>
      <div className="mb-6 flex flex-col gap-2">
        {requests.map((r) => (
          <div key={r.id} className="rounded border border-zinc-200 bg-white p-3 text-sm">
            <div className="flex items-center justify-between">
              <strong>{r.party.name}</strong>
              <span className="font-mono text-xs text-zinc-400">{r.no}</span>
            </div>
            <p className="text-xs text-zinc-600">
              {rupees(r.fromLimitPaise)} → {rupees(r.toLimitPaise)} · {r.days} days · Reference {r.reference.name}
            </p>
            <p className="text-xs text-zinc-500">{paidBillsLine(r.snapshot.paidBills, r.snapshot.avgBillPaise)}</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {r.checks
                // Requests raised before LOCK-42A still store rows for the two removed checks.
                .filter((c) => c.result !== "ok" && c.label !== "Paid cash bills" && c.label !== "First limit vs suggested")
                .map((c, i) => (
                  <span key={i} className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-700">
                    {c.label}: {c.detail}
                  </span>
                ))}
            </div>
            {r.tmNote && (
              <p className="mt-1 rounded bg-zinc-50 px-2 py-1 text-xs text-zinc-600">
                <span className="font-semibold">TM note:</span> {r.tmNote}
              </p>
            )}
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => approveRequest(r.id)} className="min-h-11 rounded bg-zinc-900 px-3 text-xs font-medium text-white">
                Approve
              </button>
              <button type="button" onClick={() => setRejecting(rejecting === r.id ? null : r.id)} className="min-h-11 rounded border border-zinc-300 px-3 text-xs">
                Reject
              </button>
            </div>
            {rejecting === r.id && (
              <div className="mt-2 flex gap-2">
                <input value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Reason (required)" className="min-h-11 flex-1 rounded border border-zinc-300 px-2 text-sm" />
                <button type="button" onClick={() => rejectRequest(r.id)} className="min-h-11 rounded bg-red-700 px-3 text-xs font-medium text-white">
                  Confirm reject
                </button>
              </div>
            )}
          </div>
        ))}
        {requests.length === 0 && <p className="text-sm text-zinc-400">Nothing waiting.</p>}
      </div>

      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Stock POs — waiting for approval</h2>
      <div className="flex flex-col gap-2">
        {stockPos.map((po) => (
          <div key={po.id} className="flex items-center justify-between rounded border border-zinc-200 bg-white p-3 text-sm">
            <Link href={`/purchase-orders/${po.id}`}>
              <strong>{po.humanNumber}</strong> · {po.seller?.name}
            </Link>
            <button type="button" onClick={() => approveStockPo(po.id)} className="min-h-11 rounded bg-zinc-900 px-3 text-xs font-medium text-white">
              Approve
            </button>
          </div>
        ))}
        {stockPos.length === 0 && <p className="text-sm text-zinc-400">Nothing waiting.</p>}
      </div>
    </div>
  );
}
