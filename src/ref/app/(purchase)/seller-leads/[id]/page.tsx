// Ported from the reference (app/(purchase)/seller-leads/[id]/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "@/ref/next/navigation";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { DateDisplay } from "@/ref/components/forms/DateDisplay";

interface SellLead {
  id: string;
  firm: {
    name: string;
    personName: string;
    mobile: string;
    alternateMobile: string | null;
    gstin: string;
    tehsil: { name: string; district: string; state: string };
    tradePosition: string;
    dealerships: string[];
  };
  skuId: string | null;
  productText: string;
  approxQty: number | null;
  qtyUnit: string | null;
  expectedRatePaisePerUnit: number | null;
  expectedRateDisplay: string | null;
  note: string | null;
  status: string;
  ownerUserId: string | null;
  rejectCode: string | null;
  rejectNote: string | null;
  sellerId: string | null;
  createdAt: string;
  dueAt: string;
  firstActionAt: string | null;
  closedAt: string | null;
  pastSla: boolean;
}
interface ReasonCode {
  code: string;
  label: string;
  context: string;
}

const CLOSED_STATUSES = ["ONBOARDED", "REJECTED", "ALREADY_SELLER"];

export default function SellerLeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [lead, setLead] = useState<SellLead | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [rejectCodes, setRejectCodes] = useState<ReasonCode[]>([]);
  const [showReject, setShowReject] = useState(false);
  const [rejectCode, setRejectCode] = useState("");
  const [rejectNote, setRejectNote] = useState("");
  const [contactNote, setContactNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch(`/api/sell-leads/${id}`, { cache: "no-store" });
    if (!res.ok) {
      setNotFound(true);
      return;
    }
    const data = await res.json();
    setLead(data.sellLead);
  }

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/sell-leads/${id}`, { cache: "no-store" })
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          setNotFound(true);
          return;
        }
        const data = await res.json();
        setLead(data.sellLead);
      });
    fetch("/api/masters/reason-codes")
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setRejectCodes((d.reasonCodes ?? []).filter((c: ReasonCode) => c.context === "SELL_LEAD_REJECT"));
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function act(action: string, body?: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/sell-leads/${id}/${action}`, { method: "POST", body: JSON.stringify(body ?? {}) });
      if (!res.ok) {
        const { message } = await readApiError(res);
        setError(message);
        return;
      }
      await load();
      setShowReject(false);
    } finally {
      setBusy(false);
    }
  }

  if (notFound) return <div className="p-8 text-sm text-zinc-500">Seller lead not found.</div>;
  if (!lead) return <div className="p-8 text-sm text-zinc-400">Loading…</div>;

  const closed = CLOSED_STATUSES.includes(lead.status);

  return (
    <div className="mx-auto max-w-2xl p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-zinc-900">{lead.firm.name} — {lead.productText}</h1>
        <div className="flex items-center gap-2">
          {lead.pastSla && <span className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700">Past SLA</span>}
          <span className="rounded-full border border-zinc-300 px-2 py-1 text-xs text-zinc-700">{lead.status}</span>
        </div>
      </div>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      <dl className="mb-6 grid grid-cols-[160px_1fr] gap-y-2 rounded border border-zinc-200 p-4 text-sm">
        <dt className="text-zinc-500">Contact person</dt>
        <dd>{lead.firm.personName}</dd>
        <dt className="text-zinc-500">Mobile</dt>
        <dd>
          {lead.firm.mobile}
          {lead.firm.alternateMobile && <span className="ml-2 text-zinc-500">alt: {lead.firm.alternateMobile}</span>}
        </dd>
        <dt className="text-zinc-500">GSTIN</dt>
        <dd>{lead.firm.gstin}</dd>
        <dt className="text-zinc-500">Tehsil</dt>
        <dd>
          {lead.firm.tehsil.name} — {lead.firm.tehsil.district}, {lead.firm.tehsil.state}
        </dd>
        <dt className="text-zinc-500">Trade position</dt>
        <dd>{lead.firm.tradePosition}</dd>
        <dt className="text-zinc-500">Dealerships</dt>
        <dd>{lead.firm.dealerships.length > 0 ? lead.firm.dealerships.join(", ") : "—"}</dd>
        <dt className="text-zinc-500">Offered</dt>
        <dd>
          {lead.productText}
          {lead.approxQty && ` — approx ${lead.approxQty} ${lead.qtyUnit ?? ""}`}
        </dd>
        <dt className="text-zinc-500">Expected rate</dt>
        <dd>{lead.expectedRateDisplay ?? "Not given"}</dd>
        <dt className="text-zinc-500">Note</dt>
        <dd>{lead.note ?? "—"}</dd>
        <dt className="text-zinc-500">Pushed</dt>
        <dd>
          <DateDisplay date={lead.createdAt} />
        </dd>
        <dt className="text-zinc-500">Due</dt>
        <dd>
          <DateDisplay date={lead.dueAt} />
        </dd>
        {lead.rejectCode && (
          <>
            <dt className="text-zinc-500">Reject reason</dt>
            <dd>
              {lead.rejectCode}
              {lead.rejectNote && ` — ${lead.rejectNote}`}
            </dd>
          </>
        )}
      </dl>

      {!closed && (
        <div className="flex flex-col gap-3 rounded border border-zinc-200 p-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => act("claim")} className="rounded border border-zinc-300 px-3 py-2 text-sm">
              Claim
            </button>
            <button type="button" disabled={busy} onClick={() => act("accept")} className="rounded border border-zinc-300 px-3 py-2 text-sm">
              Accept
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => router.push(`/sellers/new?sellLeadId=${lead.id}`)}
              className="rounded bg-zinc-900 px-3 py-2 text-sm text-white"
            >
              Start seller onboarding
            </button>
            <button type="button" disabled={busy} onClick={() => act("already-seller")} className="rounded border border-zinc-300 px-3 py-2 text-sm">
              Already a seller
            </button>
            <button type="button" disabled={busy} onClick={() => setShowReject((v) => !v)} className="rounded border border-red-300 px-3 py-2 text-sm text-red-700">
              Reject
            </button>
          </div>

          <div className="flex gap-2">
            <input
              value={contactNote}
              onChange={(e) => setContactNote(e.target.value)}
              placeholder="Contact note (optional)"
              className="flex-1 rounded border border-zinc-300 px-2 py-2 text-sm"
            />
            <button type="button" disabled={busy} onClick={() => act("contact", { note: contactNote || undefined })} className="rounded border border-zinc-300 px-3 py-2 text-sm">
              Log contact
            </button>
          </div>

          {showReject && (
            <div className="flex flex-col gap-2 rounded border border-red-200 p-3">
              <select value={rejectCode} onChange={(e) => setRejectCode(e.target.value)} className="rounded border border-zinc-300 px-2 py-2 text-sm">
                <option value="">Select a reason…</option>
                {rejectCodes.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              {rejectCode === "OTHER" && (
                <input value={rejectNote} onChange={(e) => setRejectNote(e.target.value)} placeholder="Note (required for Other)" className="rounded border border-zinc-300 px-2 py-2 text-sm" />
              )}
              <button
                type="button"
                disabled={busy || !rejectCode}
                onClick={() => act("reject", { code: rejectCode, note: rejectNote || undefined })}
                className="rounded bg-red-600 px-3 py-2 text-sm text-white disabled:opacity-40"
              >
                Confirm reject
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
