// Ported from the reference (components/funnel/FunnelBoard.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/ref/next/navigation";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { NamePicker, type NamePickerOption } from "@/ref/components/forms/NamePicker";
import { QuantityStepper } from "@/ref/components/forms/QuantityStepper";
import { CurrencyInput } from "@/ref/components/forms/CurrencyInput";
import { useRole } from "@/ref/lib/funnel/RoleContext";
import { describePopup, hasTimeRow, type PopupTrade, type PopupSpecResult } from "@/ref/lib/funnel/popupSpec";
import { houseShortReason } from "@/ref/lib/listing/houseStock";
import { formatPaiseAsINR } from "@/ref/lib/money";
import { orderNowReason, orderValuePaise, type BoardCredit } from "@/ref/lib/funnel/orderNowEligibility";

export interface BoardRow {
  listingId: string;
  productId: string;
  skuId: string;
  productName: string;
  packLabel: string;
  rateUnavailable: boolean;
  ratePaisePerBaseUnit: number | null;
  rateDisplay: string;
  boxValueDisplay: string | null;
  expiryBand: string;
  expiryBandLabel: string;
  moqBoxes: number;
  boxesAvailable: number;
  houseBoxesLeft: number | null;
  autoConfirm: boolean;
  autoBoxesLeft: number;
  boxValuePaise: number | null;
  indicative: boolean;
  viewing: boolean;
  inInquiry: boolean;
  tradeId: string | null;
}

export interface Sla {
  overdue: boolean;
  amber: boolean;
  label: string;
}
export interface Trade {
  id: string;
  humanNumber: string;
  demandSource: "LISTED" | "NOT_LISTED";
  buyerStage: string;
  sellerStage: string | null;
  productName: string;
  packLabel: string | null;
  expiryMonth: string | null;
  expiryLabel: string;
  moqBoxes: number | null;
  boxesWanted: number | null;
  boxesSupplied: number | null;
  boxesAvailable: number | null;
  boxes: number | null;
  wantedVsSuppliedNote: string | null;
  unitsPerBox: number | null;
  unitsTotal: number | null;
  rateDisplay: string | null;
  indicative: boolean;
  ratePerBoxDisplay: string | null;
  lotValueDisplay: string | null;
  provenanceLabel: string | null;
  soValuePaise: number | null;
  soValueDisplay: string | null;
  buyer?: { id: string; name: string };
  buyerRateDisplay?: string;
  seller?: { id: string; name: string };
  sellerNetDisplay?: string;
  buyerDueAt: string | null;
  buyerSla: Sla | null;
  sellerDueAt: string | null;
  sellerSla: Sla | null;
  salesOrderId: string | null;
  salesOrderHumanNumber?: string | null;
  purchaseOrderId: string | null;
  sellerBillFileId?: string | null;
  margBillNumber?: string | null;
  margBillFileId?: string | null;
  margBillOnFile?: boolean;
  leakageReasonCode: string | null;
  complaintReasonCode: string | null;
  complaintResolveBy: string | null;
  complaintResolveBySla: Sla | null;
  paymentBank?: string | null;
  paymentUtr?: string | null;
  paymentAmountDisplay?: string | null;
  paymentEnteredByUserId: string | null;
  paymentConfirmedByUserId: string | null;
  inwardMode: string | null;
  inwardDriverMobile: string | null;
  inwardBusDetails: string | null;
  inwardNote: string | null;
  outwardMode: string | null;
  outwardDriverMobile: string | null;
  outwardBusDetails: string | null;
  outwardNote: string | null;
  version: number;
  payoutBatchStatus?: "DRAFT" | "RELEASED" | null;
  payoutBatchHumanNumber?: string | null;
  // FAST-ORDER (LOCK-42) Part D.
  isHouse?: boolean;
  houseBoxesLeft?: number | null;
  orderOnCallEligible?: boolean;
  listingAutoBoxesLeft?: number | null;
  creditEligible?: { ok: boolean; reason?: string } | null;
}
export interface Party {
  id: string;
  name: string;
}
export interface ReasonCode {
  code: string;
  label: string;
  context: string;
}
export interface BankAccount {
  id: string;
  label: string;
}

const BUYER_FUNNELS: { key: string; label: string; subtitle: string }[] = [
  { key: "B1_VIEWING", label: "b1 Viewing", subtitle: "Looking at a listing" },
  { key: "B2_INQUIRY", label: "b2 Inquiry", subtitle: "Ask recorded" },
  { key: "B3_PENDING_SELLER", label: "b3 Pending seller", subtitle: "Waiting on Purchase" },
  { key: "B4_SEND_CONFIRMATION", label: "b4 Send confirmation", subtitle: "Ready to send to buyer" },
  { key: "B5_BUYERS_CALL", label: "b5 Buyer's call", subtitle: "Waiting for yes/no" },
  { key: "B6_ORDER_CONFIRMED", label: "b6 Order confirmed", subtitle: "Payment window open" },
  { key: "B7_PAID", label: "b7 Paid", subtitle: "Waiting for dock" },
  { key: "B8_BILLED", label: "b8 Billed", subtitle: "Marg bill / dispatch" },
  { key: "B9_DISPATCH", label: "b9 Dispatch", subtitle: "On the way to buyer" },
  { key: "B10_DELIVERED", label: "b10 Delivered", subtitle: "Confirm or complain" },
  { key: "B11_COMPLAINTS", label: "b11 Complaints", subtitle: "Open complaint" },
  { key: "X_LEAKAGE", label: "x Leakage", subtitle: "Lost — can reopen" },
];

const SELLER_FUNNELS: { key: string; label: string; subtitle: string }[] = [
  { key: "S0_DEMAND", label: "s0 Demand", subtitle: "Not listed — quote due" },
  { key: "S1_CONFIRMATION", label: "s1 Confirmation", subtitle: "Listed pile — confirm quantity" },
  { key: "S2_HOLD", label: "s2 Hold", subtitle: "Holding stock 24h" },
  { key: "S3_PO", label: "s3 PO", subtitle: "PO raised" },
  { key: "S4_BILLED", label: "s4 Billed", subtitle: "Enter dispatch details" },
  { key: "S5_DISPATCHED", label: "s5 Dispatched", subtitle: "At dock — awaiting check" },
  { key: "S6_PAYMENT", label: "s6 Payment", subtitle: "Seller payable" },
];

export function FunnelBoard({ side, partyId: initialPartyId }: { side: "buyer" | "seller"; partyId?: string }) {
  const router = useRouter();
  const isFixedParty = Boolean(initialPartyId);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [partyId, setPartyId] = useState<string | undefined>(initialPartyId);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [openRowId, setOpenRowId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Record<string, unknown>>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reasonCodes, setReasonCodes] = useState<ReasonCode[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);

  // b0 "On the board" (FUNNEL-B0) — buyer side only, not a Trade stage, so its state is
  // kept separate from the stage-keyed funnels above.
  const [boardRows, setBoardRows] = useState<BoardRow[]>([]);
  const [boardCredit, setBoardCredit] = useState<BoardCredit | null>(null);
  const [boardExpanded, setBoardExpanded] = useState(false);
  const [boardSearch, setBoardSearch] = useState("");
  const [boardOpenListingId, setBoardOpenListingId] = useState<string | null>(null);
  const [boardAskQty, setBoardAskQty] = useState<Record<string, number | undefined>>({});
  const [boardTradeByListing, setBoardTradeByListing] = useState<Record<string, { id: string; version: number }>>({});
  const [boardError, setBoardError] = useState<string | null>(null);
  const [notOnBoardOpen, setNotOnBoardOpen] = useState(false);
  const [notOnBoardSkuId, setNotOnBoardSkuId] = useState("");
  const [notOnBoardQty, setNotOnBoardQty] = useState<number | undefined>(undefined);
  const [notOnBoardSkus, setNotOnBoardSkus] = useState<{ id: string; packLabel: string; product: { id: string; name: string } }[]>([]);
  const [notOnBoardError, setNotOnBoardError] = useState<string | null>(null);

  async function loadBoard() {
    if (side !== "buyer" || !partyId) return;
    const res = await fetch(`/api/buyers/${partyId}/board`);
    const data = await res.json();
    setBoardRows(data.rows ?? []);
    setBoardCredit(data.credit ?? null);
  }

  useEffect(() => {
    if (side !== "buyer" || !partyId) return;
    let cancelled = false;
    fetch(`/api/buyers/${partyId}/board`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setBoardRows(data.rows ?? []);
        setBoardCredit(data.credit ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [side, partyId]);

  useEffect(() => {
    if (side !== "buyer") return;
    let cancelled = false;
    fetch("/api/masters/skus")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setNotOnBoardSkus(data.skus ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [side]);

  const partyLabel = side === "buyer" ? "buyers" : "sellers";
  const funnels = side === "buyer" ? BUYER_FUNNELS : SELLER_FUNNELS;

  async function load() {
    const url = new URL("/api/trades", window.location.origin);
    url.searchParams.set("side", side);
    if (partyId) url.searchParams.set("partyId", partyId);
    const res = await fetch(url.toString());
    const data = await res.json();
    setTrades(data.trades ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(side === "buyer" ? "/api/buyers" : "/api/sellers").then((r) => r.json()),
      fetch("/api/masters/reason-codes").then((r) => r.json()),
      fetch("/api/masters/bank-accounts").then((r) => r.json()),
    ]).then(([partyData, reasonData, bankData]) => {
      if (cancelled) return;
      setParties(partyData.buyers ?? partyData.sellers ?? []);
      setReasonCodes(reasonData.reasonCodes ?? []);
      setBankAccounts(bankData.bankAccounts ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, [side]);

  useEffect(() => {
    let cancelled = false;
    const url = new URL("/api/trades", window.location.origin);
    url.searchParams.set("side", side);
    if (partyId) url.searchParams.set("partyId", partyId);
    fetch(url.toString())
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setTrades(data.trades ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [side, partyId]);

  const partyOptions: NamePickerOption[] = parties.map((p) => ({ id: p.id, label: p.name }));
  const selectedParty = parties.find((p) => p.id === partyId);

  function toggleExpanded(key: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function draft(tradeId: string) {
    return drafts[tradeId] ?? {};
  }
  function setDraft(tradeId: string, patch: Record<string, unknown>) {
    setDrafts((d) => ({ ...d, [tradeId]: { ...draft(tradeId), ...patch } }));
  }

  async function uploadFile(trade: Trade, field: string, file: File) {
    const form = new FormData();
    form.append("file", file);
    form.append("field", field);
    const res = await fetch(`/api/trades/${trade.id}/documents`, { method: "POST", body: form });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setErrors((e) => ({ ...e, [trade.id]: message }));
      return;
    }
    const data = await res.json();
    setDraft(trade.id, { [field]: data.fileId });
  }

  async function push(trade: Trade, actionId: string, payload: Record<string, unknown>) {
    setErrors((e) => ({ ...e, [trade.id]: "" }));
    const res = await apiFetch(`/api/trades/${trade.id}/push?side=${side}`, {
      method: "POST",
      body: JSON.stringify({ actionId, payload, expectedVersion: trade.version }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setErrors((e) => ({ ...e, [trade.id]: message }));
      return;
    }
    const data = await res.json();
    setStatusMessage(data.statusMessage);
    setOpenRowId(null);
    setDrafts((d) => ({ ...d, [trade.id]: {} }));
    await load();
  }

  const stageOf = (t: Trade) => (side === "buyer" ? t.buyerStage : t.sellerStage);
  // A stage with no clock of its own must never show a stale SLA left over from an
  // earlier stage (found live: b8 rows showed b6's payment-window countdown) — see
  // lib/funnel/popupSpec.ts#hasTimeRow.
  const dueOf = (t: Trade) => {
    const stage = side === "buyer" ? t.buyerStage : t.sellerStage;
    if (!hasTimeRow(side, stage)) return null;
    return side === "buyer" ? t.buyerSla : t.sellerSla;
  };

  // b0 move A — opening the popup = b1 Viewing. createTrade dedupes/restores server-side,
  // so a double-tap or reopening the same row never creates a second trade.
  async function openBoardRow(row: BoardRow) {
    if (boardOpenListingId === row.listingId) {
      setBoardOpenListingId(null);
      return;
    }
    setBoardError(null);
    const res = await apiFetch("/api/trades", {
      method: "POST",
      body: JSON.stringify({ buyerId: partyId, productId: row.productId, skuId: row.skuId, listingId: row.listingId }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setBoardError(message);
      return;
    }
    const { trade } = await res.json();
    setBoardAskQty((q) => ({ ...q, [row.listingId]: undefined }));
    setBoardTradeByListing((m) => ({ ...m, [row.listingId]: { id: trade.id, version: trade.version } }));
    setBoardOpenListingId(row.listingId);
    await Promise.all([loadBoard(), load()]);
  }

  // b0 move B — "He wants it" = b2 Inquiry. Runs raise_inquiry with the ask quantity.
  async function wantsIt(row: BoardRow) {
    const tradeInfo = boardTradeByListing[row.listingId];
    const boxesWanted = boardAskQty[row.listingId];
    if (!tradeInfo || !boxesWanted) return;
    setBoardError(null);
    const res = await apiFetch(`/api/trades/${tradeInfo.id}/push`, {
      method: "POST",
      body: JSON.stringify({ actionId: "raise_inquiry", payload: { boxesWanted }, expectedVersion: tradeInfo.version }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setBoardError(message);
      return;
    }
    setBoardOpenListingId(null);
    setStatusMessage(`Sent to inquiry: ${boxesWanted} boxes of ${row.productName}`);
    setExpanded((prev) => new Set(prev).add("B2_INQUIRY"));
    await Promise.all([loadBoard(), load()]);
  }

  // ORDER-NOW — the buyer's yes on the call, on credit: the existing order_on_call action on
  // the card's trade. The server is the only guard; its refusal is shown like any other.
  async function orderNow(row: BoardRow) {
    const tradeInfo = boardTradeByListing[row.listingId];
    const boxes = boardAskQty[row.listingId];
    if (!tradeInfo || !boxes) return;
    setBoardError(null);
    const res = await apiFetch(`/api/trades/${tradeInfo.id}/push`, {
      method: "POST",
      body: JSON.stringify({ actionId: "order_on_call", payload: { boxes, payMode: "CREDIT" }, expectedVersion: tradeInfo.version }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setBoardError(message);
      return;
    }
    setBoardOpenListingId(null);
    setStatusMessage(`Ordered on credit: ${boxes} boxes of ${row.productName}`);
    await Promise.all([loadBoard(), load()]);
  }

  // §4 "Not on the board? Ask for it" — creates a NOT_LISTED trade and immediately runs
  // raise_inquiry in one step. createTrade's own dedupe (keyed on buyer+product when
  // there is no listingId) makes a retry of this whole submit safe.
  async function submitNotOnBoard() {
    setNotOnBoardError(null);
    const sku = notOnBoardSkus.find((s) => s.id === notOnBoardSkuId);
    if (!sku || !notOnBoardQty) {
      setNotOnBoardError("Pick a product and a quantity.");
      return;
    }
    const createRes = await apiFetch("/api/trades", {
      method: "POST",
      body: JSON.stringify({ buyerId: partyId, productId: sku.product.id, skuId: sku.id }),
    });
    if (!createRes.ok) {
      const { message } = await readApiError(createRes);
      setNotOnBoardError(message);
      return;
    }
    const { trade } = await createRes.json();
    const pushRes = await apiFetch(`/api/trades/${trade.id}/push`, {
      method: "POST",
      body: JSON.stringify({ actionId: "raise_inquiry", payload: { boxesWanted: notOnBoardQty }, expectedVersion: trade.version }),
    });
    if (!pushRes.ok) {
      const { message } = await readApiError(pushRes);
      // The trade already exists (created or reused) even though the push failed — most
      // likely it was already past b1 from an earlier submit. Say so plainly.
      setNotOnBoardError(`${sku.product.name}: ${message}`);
      return;
    }
    setNotOnBoardOpen(false);
    setNotOnBoardSkuId("");
    setNotOnBoardQty(undefined);
    setStatusMessage(`Sent to inquiry: ${notOnBoardQty} boxes of ${sku.product.name} (not on the board)`);
    setExpanded((prev) => new Set(prev).add("B2_INQUIRY"));
    await load();
  }

  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-8">
      <div className="mb-4 flex flex-col gap-2">
        {!isFixedParty && (
          <NamePicker
            options={partyOptions}
            value={partyId}
            onChange={setPartyId}
            placeholder={`Search ${partyLabel} by name…`}
          />
        )}
        {selectedParty && (
          <div className="flex items-center justify-between rounded bg-zinc-100 px-3 py-2 text-sm">
            <span>
              Showing: <strong>{selectedParty.name}</strong>
            </span>
            <button
              onClick={() => (isFixedParty ? router.push(`/${side}-funnels`) : setPartyId(undefined))}
              className="flex min-h-11 items-center px-2 text-xs text-zinc-500 underline"
            >
              Clear — all {partyLabel}
            </button>
          </div>
        )}
      </div>

      {statusMessage && <p className="mb-3 rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{statusMessage}</p>}

      <div className="flex flex-col gap-3">
        {side === "buyer" && (
          <BoardCard
            rows={partyId ? boardRows : []}
            disabled={!partyId}
            expanded={boardExpanded}
            onToggle={() => setBoardExpanded((e) => !e)}
            search={boardSearch}
            onSearch={setBoardSearch}
            openListingId={boardOpenListingId}
            onOpenRow={openBoardRow}
            askQty={boardAskQty}
            onAskQtyChange={(listingId, v) => setBoardAskQty((q) => ({ ...q, [listingId]: v }))}
            onWantsIt={wantsIt}
            onOrderNow={orderNow}
            credit={boardCredit}
            error={boardError}
            notOnBoardOpen={notOnBoardOpen}
            onToggleNotOnBoard={() => setNotOnBoardOpen((o) => !o)}
            notOnBoardSkus={notOnBoardSkus}
            notOnBoardSkuId={notOnBoardSkuId}
            onNotOnBoardSkuChange={setNotOnBoardSkuId}
            notOnBoardQty={notOnBoardQty}
            onNotOnBoardQtyChange={setNotOnBoardQty}
            notOnBoardError={notOnBoardError}
            onSubmitNotOnBoard={submitNotOnBoard}
          />
        )}
        {funnels.map((f) => {
          const rows = trades.filter((t) => stageOf(t) === f.key);
          const lateCount = rows.filter((t) => dueOf(t)?.overdue).length;
          const isOpen = expanded.has(f.key);
          return (
            <div key={f.key} className="rounded border border-zinc-200 bg-white">
              <button type="button" onClick={() => toggleExpanded(f.key)} className="flex w-full items-center justify-between px-4 py-3 text-left">
                <span>
                  <span className="block text-sm font-medium text-zinc-900">
                    {f.label} {lateCount > 0 && <span className="ml-1 text-xs font-semibold text-red-600">{lateCount} late</span>}
                  </span>
                  <span className="text-xs text-zinc-400">{f.subtitle}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">{rows.length}</span>
                  <span className={`text-zinc-400 transition-transform ${isOpen ? "rotate-90" : ""}`}>▶</span>
                </span>
              </button>

              {isOpen && (
                <div className="flex flex-col divide-y divide-zinc-100 border-t border-zinc-100">
                  {rows.length === 0 && <p className="px-4 py-3 text-sm text-zinc-400">Nothing here.</p>}
                  {rows.map((t) => {
                    const sla = dueOf(t);
                    return (
                      <div key={t.id}>
                        <button type="button" onClick={() => setOpenRowId(openRowId === t.id ? null : t.id)} className="flex min-h-11 w-full items-center justify-between px-4 py-3 text-left text-sm">
                          <span>
                            {side === "buyer" && t.buyer && <strong>{t.buyer.name}</strong>}
                            {side === "seller" && t.seller && <strong>{t.seller.name}</strong>}
                            {(t.buyer || t.seller) && " · "}
                            {t.productName}
                            {t.packLabel ? ` — ${t.packLabel}` : ""} · {t.expiryLabel}
                          </span>
                          {sla && <span className={sla.overdue ? "text-xs text-red-600" : sla.amber ? "text-xs text-amber-600" : "text-xs text-zinc-500"}>{sla.label}</span>}
                        </button>

                        {openRowId === t.id && (
                          <div className="px-4 pb-3">
                            <div className="flex flex-col gap-2 rounded bg-zinc-50 p-3">
                              <ActionForm
                                side={side}
                                trade={t}
                                draft={draft(t.id)}
                                setDraft={(patch) => setDraft(t.id, patch)}
                                onUpload={(field, file) => uploadFile(t, field, file)}
                                onPush={(actionId, payload) => push(t, actionId, payload)}
                                reasonCodes={reasonCodes}
                                bankAccounts={bankAccounts}
                              />
                              {errors[t.id] && <p className="text-xs text-red-600">{errors[t.id]}</p>}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * FUNNEL-B0 — b0 "On the board": a live catalogue of the listings visible to one buyer,
 * shown as the first card on the buyer funnels page (not a Trade stage, no SLA). Disabled
 * with "Pick a buyer first" on the all-buyers view.
 */
function BoardCard({
  rows,
  disabled,
  expanded,
  onToggle,
  search,
  onSearch,
  openListingId,
  onOpenRow,
  askQty,
  onAskQtyChange,
  onWantsIt,
  onOrderNow,
  credit,
  error,
  notOnBoardOpen,
  onToggleNotOnBoard,
  notOnBoardSkus,
  notOnBoardSkuId,
  onNotOnBoardSkuChange,
  notOnBoardQty,
  onNotOnBoardQtyChange,
  notOnBoardError,
  onSubmitNotOnBoard,
}: {
  rows: BoardRow[];
  disabled: boolean;
  expanded: boolean;
  onToggle: () => void;
  search: string;
  onSearch: (v: string) => void;
  openListingId: string | null;
  onOpenRow: (row: BoardRow) => void;
  askQty: Record<string, number | undefined>;
  onAskQtyChange: (listingId: string, v: number | undefined) => void;
  onWantsIt: (row: BoardRow) => void;
  onOrderNow: (row: BoardRow) => void;
  credit: BoardCredit | null;
  error: string | null;
  notOnBoardOpen: boolean;
  onToggleNotOnBoard: () => void;
  notOnBoardSkus: { id: string; packLabel: string; product: { id: string; name: string } }[];
  notOnBoardSkuId: string;
  onNotOnBoardSkuChange: (id: string) => void;
  notOnBoardQty: number | undefined;
  onNotOnBoardQtyChange: (v: number | undefined) => void;
  notOnBoardError: string | null;
  onSubmitNotOnBoard: () => void;
}) {
  const filtered = search.trim()
    ? rows.filter((r) => r.productName.toLowerCase().includes(search.trim().toLowerCase()))
    : rows;

  return (
    <div className="rounded border border-zinc-200 bg-white">
      <button type="button" onClick={() => !disabled && onToggle()} disabled={disabled} className="flex w-full items-center justify-between px-4 py-3 text-left disabled:opacity-50">
        <span>
          <span className="block text-sm font-medium text-zinc-900">b0 On the board</span>
          <span className="text-xs text-zinc-400">{disabled ? "Pick a buyer first" : "Live catalogue for this buyer"}</span>
        </span>
        {!disabled && (
          <span className="flex items-center gap-2">
            <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">{rows.length}</span>
            <span className={`text-zinc-400 transition-transform ${expanded ? "rotate-90" : ""}`}>▶</span>
          </span>
        )}
      </button>

      {expanded && !disabled && (
        <div className="flex flex-col gap-2 border-t border-zinc-100 p-3">
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search product…"
            className="w-full rounded border border-zinc-300 px-3 py-2 text-sm"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex flex-col divide-y divide-zinc-100">
            {filtered.length === 0 && <p className="py-3 text-sm text-zinc-400">Nothing listed.</p>}
            {filtered.map((row) => (
              <div key={row.listingId} className="py-3">
                <button type="button" onClick={() => onOpenRow(row)} className="flex w-full items-center justify-between gap-2 text-left text-sm">
                  <span>
                    {row.productName} — {row.packLabel}
                    {row.viewing && <span className="ml-2 text-xs text-amber-600">Viewing</span>}
                    {row.inInquiry && <span className="ml-2 text-xs text-emerald-600">In inquiry</span>}
                  </span>
                  <span className="flex flex-col items-end text-xs text-zinc-500">
                    <span className={row.rateUnavailable ? "text-zinc-400" : "font-medium text-zinc-900"}>
                      {row.rateDisplay} {row.indicative && !row.rateUnavailable && <span className="text-amber-600">(indicative)</span>}
                    </span>
                    <span>{row.expiryBandLabel}</span>
                  </span>
                </button>

                {openListingId === row.listingId && (
                  <div className="mt-3 flex flex-col gap-2 rounded bg-zinc-50 p-3 text-sm">
                    <p className="text-xs text-zinc-500">
                      {row.productName} — {row.packLabel}
                    </p>
                    <p>
                      Our offer rate: <strong>{row.rateDisplay}</strong>
                      {askQty[row.listingId] && !row.rateUnavailable && row.ratePaisePerBaseUnit && (
                        <span className="text-zinc-500"> · lot value {row.boxValueDisplay} × {askQty[row.listingId]} boxes</span>
                      )}
                    </p>
                    <p className="text-xs text-zinc-500">Expiry: {row.expiryBandLabel}</p>
                    <p className="text-xs text-zinc-500">
                      MOQ: {row.moqBoxes} boxes · Boxes available: {row.houseBoxesLeft ?? row.boxesAvailable}
                    </p>
                    <label className="text-xs text-zinc-600">
                      Ask quantity (boxes)
                      <QuantityStepper value={askQty[row.listingId]} onChange={(v) => onAskQtyChange(row.listingId, v)} min={row.moqBoxes} />
                    </label>
                    {askQty[row.listingId] !== undefined && askQty[row.listingId]! < row.moqBoxes && (
                      <p className="text-xs text-red-600">Below MOQ — minimum {row.moqBoxes} boxes</p>
                    )}
                    {houseShortReason(row.houseBoxesLeft, askQty[row.listingId]) && (
                      <p className="text-xs text-red-600">{houseShortReason(row.houseBoxesLeft, askQty[row.listingId])}</p>
                    )}
                    {row.houseBoxesLeft === null && askQty[row.listingId] !== undefined && askQty[row.listingId]! > row.boxesAvailable && (
                      <p className="text-xs text-amber-600">Above listed stock, seller may supply less</p>
                    )}
                    {(() => {
                      const orderNowBlocked = orderNowReason({ ...row, askQty: askQty[row.listingId], credit });
                      const orderNowValue = row.rateUnavailable ? null : orderValuePaise(askQty[row.listingId], row.boxValuePaise);
                      return (
                        <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => onWantsIt(row)}
                              disabled={
                                row.rateUnavailable ||
                                !Number.isInteger(askQty[row.listingId]) ||
                                (askQty[row.listingId] ?? 0) < row.moqBoxes ||
                                houseShortReason(row.houseBoxesLeft, askQty[row.listingId]) !== null
                              }
                              className="shrink-0 rounded bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                            >
                              He wants it
                            </button>
                          <div className="flex min-w-0 flex-col items-start gap-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onOrderNow(row)}
                                disabled={orderNowBlocked !== null}
                                className="rounded border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                              >
                                Order now
                              </button>
                              {orderNowValue !== null && (
                                <span className="text-xs text-zinc-700">
                                  <strong>{formatPaiseAsINR(orderNowValue)}</strong> on credit
                                </span>
                              )}
                            </div>
                            {orderNowBlocked && <p className="text-xs text-zinc-500">{orderNowBlocked}</p>}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            ))}
          </div>

          <button type="button" onClick={onToggleNotOnBoard} className="self-start text-xs text-zinc-500 underline">
            Not on the board? Ask for it
          </button>

          {notOnBoardOpen && (
            <div className="flex flex-col gap-2 rounded border border-zinc-100 bg-zinc-50 p-3 text-sm">
              <label className="text-xs text-zinc-600">
                Product
                <div className="mt-1 flex flex-wrap gap-2">
                  {notOnBoardSkus.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onNotOnBoardSkuChange(s.id)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs ${
                        notOnBoardSkuId === s.id ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 bg-white text-zinc-700"
                      }`}
                    >
                      <div className="font-medium">{s.product.name}</div>
                      <div className={notOnBoardSkuId === s.id ? "text-zinc-300" : "text-zinc-400"}>{s.packLabel}</div>
                    </button>
                  ))}
                </div>
              </label>
              <label className="text-xs text-zinc-600">
                Ask quantity (boxes)
                <QuantityStepper value={notOnBoardQty} onChange={onNotOnBoardQtyChange} />
              </label>
              {notOnBoardError && <p className="text-xs text-red-600">{notOnBoardError}</p>}
              <button
                type="button"
                onClick={onSubmitNotOnBoard}
                disabled={!notOnBoardSkuId || !notOnBoardQty}
                className="self-start rounded bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
              >
                Send
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function toPopupTrade(trade: Trade): PopupTrade {
  return {
    buyerStage: trade.buyerStage,
    sellerStage: trade.sellerStage,
    buyer: trade.buyer,
    seller: trade.seller,
    productName: trade.productName,
    packLabel: trade.packLabel,
    expiryLabel: trade.expiryLabel,
    moqBoxes: trade.moqBoxes,
    boxes: trade.boxes,
    wantedVsSuppliedNote: trade.wantedVsSuppliedNote,
    unitsTotal: trade.unitsTotal,
    rateDisplay: trade.rateDisplay,
    indicative: trade.indicative,
    ratePerBoxDisplay: trade.ratePerBoxDisplay,
    lotValueDisplay: trade.lotValueDisplay,
    provenanceLabel: trade.provenanceLabel,
    soValueDisplay: trade.soValueDisplay,
    buyerDueAt: trade.buyerDueAt,
    buyerSla: trade.buyerSla,
    sellerDueAt: trade.sellerDueAt,
    sellerSla: trade.sellerSla,
    complaintResolveBy: trade.complaintResolveBy,
    complaintResolveBySla: trade.complaintResolveBySla,
    salesOrderId: trade.salesOrderId,
    purchaseOrderId: trade.purchaseOrderId,
    sellerBillFileId: trade.sellerBillFileId,
    margBillNumber: trade.margBillNumber,
    margBillFileId: trade.margBillFileId,
    margBillOnFile: trade.margBillOnFile,
    paymentBank: trade.paymentBank,
    paymentUtr: trade.paymentUtr,
    paymentAmountDisplay: trade.paymentAmountDisplay,
    paymentEnteredByUserId: trade.paymentEnteredByUserId,
    paymentConfirmedByUserId: trade.paymentConfirmedByUserId,
    leakageReasonCode: trade.leakageReasonCode,
    complaintReasonCode: trade.complaintReasonCode,
    payoutBatchStatus: trade.payoutBatchStatus,
    payoutBatchHumanNumber: trade.payoutBatchHumanNumber,
    isHouse: trade.isHouse,
    houseBoxesLeft: trade.houseBoxesLeft,
    boxesWanted: trade.boxesWanted,
    orderOnCallEligible: trade.orderOnCallEligible,
    listingAutoBoxesLeft: trade.listingAutoBoxesLeft,
    creditEligible: trade.creditEligible,
    inwardMode: trade.inwardMode,
    inwardDriverMobile: trade.inwardDriverMobile,
    inwardBusDetails: trade.inwardBusDetails,
    inwardNote: trade.inwardNote,
    outwardMode: trade.outwardMode,
    outwardDriverMobile: trade.outwardDriverMobile,
    outwardBusDetails: trade.outwardBusDetails,
    outwardNote: trade.outwardNote,
  };
}

const PRIMARY_BTN = "min-h-11 w-full rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50 sm:w-auto sm:self-start";
const DANGER_BTN = "min-h-11 w-full rounded border border-red-300 px-3 py-2 text-sm text-red-700 disabled:opacity-50 sm:ml-4 sm:w-auto sm:self-start";

/**
 * §4 — a disabled action never shows its form fields, only the desk-prefixed label and
 * the one-line reason (e.g. "Accounts presses this", "Logistics waits for the Marg bill").
 */
function DisabledAction({ spec }: { spec: PopupSpecResult["actions"][number] }) {
  return (
    <div className="flex min-h-11 w-full flex-col justify-center rounded border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-500 sm:w-auto sm:self-start">
      <span>{spec.label}</span>
      {spec.reason && <span className="text-xs text-zinc-400">{spec.reason}</span>}
    </div>
  );
}

function Header({ spec }: { spec: PopupSpecResult }) {
  return (
    <div className="flex flex-col gap-1 rounded border border-zinc-200 bg-white p-2 text-xs">
      {spec.header.map((row) => (
        <div key={row.label} className="flex justify-between gap-3">
          <span className="text-zinc-500">{row.label}</span>
          <span className="text-right text-zinc-900">{row.value}</span>
        </div>
      ))}
      {spec.timeRow && (
        <div className="flex justify-between gap-3 border-t border-zinc-100 pt-1">
          <span className="text-zinc-500">{spec.timeRow.label}</span>
          <span className={spec.timeRow.overdue ? "text-red-600" : spec.timeRow.amber ? "text-amber-600" : "text-zinc-900"}>{spec.timeRow.value}</span>
        </div>
      )}
      {spec.notes.map((note, i) => (
        <p key={i} className="text-zinc-500">
          {note}
        </p>
      ))}
      {spec.documents.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {spec.documents.map((d) => (
            <a
              key={d.kind}
              href={d.href}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-11 items-center rounded border border-zinc-300 px-3 py-2 text-xs"
            >
              {d.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export function ActionForm({
  side,
  trade,
  draft,
  setDraft,
  onUpload,
  onPush,
  reasonCodes,
  bankAccounts,
}: {
  side: "buyer" | "seller";
  trade: Trade;
  draft: Record<string, unknown>;
  setDraft: (patch: Record<string, unknown>) => void;
  onUpload: (field: string, file: File) => void;
  onPush: (actionId: string, payload: Record<string, unknown>) => void;
  reasonCodes: ReasonCode[];
  bankAccounts: BankAccount[];
}) {
  const role = useRole();
  const stage = side === "buyer" ? trade.buyerStage : trade.sellerStage;
  const popupTrade = toPopupTrade(trade);
  const spec = describePopup({ side, role, trade: popupTrade });
  const docHrefs: Record<string, string> = {
    SO: `/api/trades/${trade.id}/documents/so`,
    PO: `/api/trades/${trade.id}/documents/po`,
    MARG_BILL: trade.margBillFileId ? `/api/files/${trade.margBillFileId}` : "",
    SELLER_BILL: trade.sellerBillFileId ? `/api/files/${trade.sellerBillFileId}` : "",
  };
  const specWithHrefs: PopupSpecResult = { ...spec, documents: spec.documents.map((d) => ({ ...d, href: docHrefs[d.kind] })) };
  const actionFor = (actionId: string) => spec.actions.find((a) => a.actionId === actionId);
  // b6's leak reasons: B6_LEAK codes first, then the standard BUYER_NO_OR_LEAKAGE ones,
  // nothing else — no distinct "complaint" ReasonCode context exists in the data today.
  const b6LeakReasons = [...reasonCodes.filter((r) => r.context === "B6_LEAK"), ...reasonCodes.filter((r) => r.context === "BUYER_NO_OR_LEAKAGE")];

  const header = <Header spec={specWithHrefs} />;

  switch (stage) {
    case "S0_DEMAND": {
      const a = actionFor("quote_given")!;
      if (!a.enabled) return (<>{header}<DisabledAction spec={a} /></>);
      return (
        <>
          {header}
          <label className="text-xs text-zinc-600">
            Seller net rate ₹
            <CurrencyInput value={draft.sellerNetRupees as number | undefined} onChange={(v) => setDraft({ sellerNetRupees: v })} />
          </label>
          <label className="text-xs text-zinc-600">
            Expiry (month, not in the past)
            <input type="month" value={(draft.expiryMonth as string) ?? ""} onChange={(e) => setDraft({ expiryMonth: e.target.value })} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm" />
          </label>
          <label className="text-xs text-zinc-600">
            MOQ (boxes)
            <QuantityStepper value={draft.moqBoxes as number | undefined} onChange={(v) => setDraft({ moqBoxes: v })} />
          </label>
          <label className="text-xs text-zinc-600">
            Boxes available
            <QuantityStepper value={draft.boxesAvailable as number | undefined} onChange={(v) => setDraft({ boxesAvailable: v })} />
          </label>
          <button onClick={() => onPush("quote_given", draft)} className={PRIMARY_BTN}>
            Give quote
          </button>
        </>
      );
    }

    case "S1_CONFIRMATION": {
      const a = actionFor("seller_confirm")!;
      if (!a.enabled) return (<>{header}<DisabledAction spec={a} /></>);
      return (
        <>
          {header}
          <p className="text-xs text-zinc-600">Wanted: {trade.boxesWanted ?? "—"}</p>
          <label className="text-xs text-zinc-600">
            Boxes you can supply now
            <QuantityStepper value={draft.boxesSupplied as number | undefined} onChange={(v) => setDraft({ boxesSupplied: v })} max={trade.boxesWanted ?? undefined} />
          </label>
          <button onClick={() => onPush("seller_confirm", draft)} className={PRIMARY_BTN}>
            Confirm
          </button>
        </>
      );
    }

    case "S2_HOLD":
      return (
        <>
          {header}
        </>
      );

    case "S3_PO": {
      const a = actionFor("seller_billed")!;
      if (!a.enabled) return (<>{header}<DisabledAction spec={a} /></>);
      return (
        <>
          {header}
          <FileField label="Seller bill (optional)" accept="image/jpeg,image/png,application/pdf" onFile={(f) => onUpload("sellerBillFileId", f)} fileName={draft.sellerBillFileId ? "File selected" : null} />
          <button onClick={() => onPush("seller_billed", { sellerBillFileId: draft.sellerBillFileId })} className={PRIMARY_BTN}>
            Mark billed
          </button>
        </>
      );
    }

    case "S4_BILLED": {
      const a = actionFor("dispatch_info")!;
      if (!a.enabled) return (<>{header}<DisabledAction spec={a} /></>);
      return (
        <>
          {header}
          <SellerBillUpload trade={trade} draft={draft} onUpload={onUpload} onPush={onPush} />
          <DispatchForm draft={draft} setDraft={setDraft} onUpload={onUpload} onPush={(p) => onPush("dispatch_info", p)} />
        </>
      );
    }

    case "S5_DISPATCHED": {
      const a = actionFor("dock_pass")!;
      return (
        <>
          {header}
          <SellerBillUpload trade={trade} draft={draft} onUpload={onUpload} onPush={onPush} />
          {!a.enabled ? (
            <DisabledAction spec={a} />
          ) : (
            <>
              <label className="text-xs text-zinc-600">
                Cases received
                <QuantityStepper value={draft.casesReceived as number | undefined} onChange={(v) => setDraft({ casesReceived: v })} />
              </label>
              <label className="text-xs text-zinc-600">
                Cases accepted
                <QuantityStepper value={draft.casesAccepted as number | undefined} onChange={(v) => setDraft({ casesAccepted: v })} />
              </label>
              <label className="text-xs text-zinc-600">
                Cases rejected
                <QuantityStepper min={0} value={draft.casesRejected as number | undefined} onChange={(v) => setDraft({ casesRejected: v })} />
              </label>
              <label className="text-xs text-zinc-600">
                Batch number
                <input value={(draft.batchNumber as string) ?? ""} onChange={(e) => setDraft({ batchNumber: e.target.value })} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm" />
              </label>
              <label className="text-xs text-zinc-600">
                Expiry
                <input type="month" value={(draft.expiryMonth as string) ?? trade.expiryMonth ?? ""} onChange={(e) => setDraft({ expiryMonth: e.target.value })} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm" />
              </label>
              <button onClick={() => onPush("dock_pass", draft)} className={PRIMARY_BTN}>
                Received + inspection passed
              </button>
            </>
          )}
        </>
      );
    }

    case "S6_PAYMENT": {
      const buildA = actionFor("build_seller_payout");
      const releaseA = actionFor("release_seller_payout");
      return (
        <>
          {header}
          <SellerBillUpload trade={trade} draft={draft} onUpload={onUpload} onPush={onPush} />
          {!trade.payoutBatchStatus && buildA && (buildA.enabled ? (
            <button onClick={() => onPush("build_seller_payout", {})} className={PRIMARY_BTN}>
              Build payout
            </button>
          ) : (
            <DisabledAction spec={buildA} />
          ))}
          {trade.payoutBatchStatus === "DRAFT" && releaseA && (releaseA.enabled ? (
            <button onClick={() => onPush("release_seller_payout", {})} className={PRIMARY_BTN}>
              Release payout
            </button>
          ) : (
            <DisabledAction spec={releaseA} />
          ))}
          {trade.payoutBatchStatus === "RELEASED" && <p className="text-xs text-emerald-700">{trade.payoutBatchHumanNumber} released — seller paid.</p>}
        </>
      );
    }

    case "B1_VIEWING": {
      const a = actionFor("raise_inquiry")!;
      const orderOnCallA = actionFor("order_on_call");
      if (!a.enabled) return (<>{header}<DisabledAction spec={a} /></>);
      const short = houseShortReason(trade.houseBoxesLeft, draft.boxesWanted as number | undefined);
      return (
        <>
          {header}
          <label className="text-xs text-zinc-600">
            Ask quantity (boxes)
            <QuantityStepper value={draft.boxesWanted as number | undefined} onChange={(v) => setDraft({ boxesWanted: v })} />
          </label>
          <button
            onClick={() => onPush("raise_inquiry", { boxesWanted: draft.boxesWanted })}
            disabled={!Number.isInteger(draft.boxesWanted) || (draft.boxesWanted as number) < 1 || short !== null}
            className={PRIMARY_BTN}
          >
            Raise inquiry
          </button>
          {short && <p className="text-xs text-red-600">{short}</p>}
          {orderOnCallA && <OrderOnCallBlock trade={trade} action={orderOnCallA} draft={draft} setDraft={setDraft} onPush={onPush} />}
        </>
      );
    }

    case "B2_INQUIRY": {
      const a = actionFor("send_to_seller")!;
      const orderOnCallA = actionFor("order_on_call");
      if (!a.enabled && !orderOnCallA?.enabled) return (<>{header}<DisabledAction spec={a} /></>);
      return (
        <>
          {header}
          {a.enabled ? (
            <button onClick={() => onPush("send_to_seller", {})} className={PRIMARY_BTN}>
              Send to seller
            </button>
          ) : (
            <DisabledAction spec={a} />
          )}
          {orderOnCallA && <OrderOnCallBlock trade={trade} action={orderOnCallA} draft={draft} setDraft={setDraft} onPush={onPush} />}
        </>
      );
    }

    case "B3_PENDING_SELLER":
      return <>{header}</>;

    case "B4_SEND_CONFIRMATION": {
      const a = actionFor("sent_to_buyer")!;
      if (!a.enabled) return (<>{header}<DisabledAction spec={a} /></>);
      return (
        <>
          {header}
          <button onClick={() => onPush("sent_to_buyer", {})} className={PRIMARY_BTN}>
            Sent to buyer
          </button>
        </>
      );
    }

    case "B5_BUYERS_CALL": {
      const yesA = actionFor("buyer_yes")!;
      const noA = actionFor("buyer_no")!;
      const creditA = actionFor("credit_confirm");
      return (
        <>
          {header}
          {yesA.enabled ? (
            <button onClick={() => onPush("buyer_yes", {})} className={PRIMARY_BTN}>
              Yes · pay first
            </button>
          ) : (
            <DisabledAction spec={yesA} />
          )}
          {creditA && (creditA.enabled ? (
            <button onClick={() => onPush("credit_confirm", {})} className={PRIMARY_BTN}>
              {creditA.label}
            </button>
          ) : (
            <DisabledAction spec={creditA} />
          ))}
          {noA.enabled ? (
            <>
              <ReasonPicker reasonCodes={reasonCodes.filter((r) => r.context === "BUYER_NO_OR_LEAKAGE")} value={draft.reasonCode as string | undefined} onChange={(v) => setDraft({ reasonCode: v })} />
              <button onClick={() => onPush("buyer_no", draft)} className={DANGER_BTN}>
                No
              </button>
            </>
          ) : (
            <DisabledAction spec={noA} />
          )}
        </>
      );
    }

    case "B6_ORDER_CONFIRMED": {
      const paymentA = actionFor("payment_details");
      const accountsA = actionFor("accounts_confirm")!;
      const leakA = actionFor("b6_leak")!;
      return (
        <>
          {header}
          {paymentA && (paymentA.enabled ? (
            <>
              <label className="text-xs text-zinc-600">
                Bank
                <select value={(draft.bank as string) ?? ""} onChange={(e) => setDraft({ bank: e.target.value })} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm">
                  <option value="">Select…</option>
                  {bankAccounts.map((b) => (
                    <option key={b.id} value={b.label}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs text-zinc-600">
                UTR
                <input value={(draft.utr as string) ?? ""} onChange={(e) => setDraft({ utr: e.target.value })} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm" />
              </label>
              <label className="text-xs text-zinc-600">
                Amount ₹
                <CurrencyInput value={(draft.amountRupees as number | undefined) ?? (trade.soValuePaise ? trade.soValuePaise / 100 : undefined)} onChange={(v) => setDraft({ amountRupees: v })} />
              </label>
              <button onClick={() => onPush("payment_details", draft)} className={PRIMARY_BTN}>
                Save payment details
              </button>
            </>
          ) : null)}
          {accountsA.enabled ? (
            <button onClick={() => onPush("accounts_confirm", {})} className={PRIMARY_BTN}>
              Receipt confirmed
            </button>
          ) : (
            <DisabledAction spec={accountsA} />
          )}
          {leakA.enabled && (
            <>
              <ReasonPicker reasonCodes={b6LeakReasons} value={draft.leakReasonCode as string | undefined} onChange={(v) => setDraft({ leakReasonCode: v })} />
              <button onClick={() => onPush("b6_leak", { reasonCode: draft.leakReasonCode })} className={DANGER_BTN}>
                Buyer dropped after yes
              </button>
            </>
          )}
        </>
      );
    }

    case "B7_PAID":
      return <>{header}</>;

    case "B8_BILLED": {
      // Not listed once the Marg bill is on file: only the dispatch is left.
      const margA = actionFor("marg_bill");
      const dispatchA = actionFor("dispatch_to_buyer")!;
      return (
        <>
          {header}
          {margA && (margA.enabled ? (
            <>
              <label className="text-xs text-zinc-600">
                Marg bill number
                <input value={(draft.margBillNumber as string) ?? ""} onChange={(e) => setDraft({ margBillNumber: e.target.value })} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm" />
              </label>
              <FileField label="Marg bill file" accept="image/jpeg,image/png,application/pdf" onFile={(f) => onUpload("margBillFileId", f)} fileName={draft.margBillFileId ? "File selected" : null} />
              <button
                onClick={() => onPush("marg_bill", { margBillNumber: draft.margBillNumber, margBillFileId: draft.margBillFileId ?? trade.margBillFileId })}
                className={PRIMARY_BTN}
              >
                Save Marg bill
              </button>
            </>
          ) : (
            <DisabledAction spec={margA} />
          ))}
          <div className="mt-1 border-t border-zinc-200 pt-2">
            {dispatchA.enabled ? (
              <DispatchForm draft={draft} setDraft={setDraft} onUpload={onUpload} onPush={(p) => onPush("dispatch_to_buyer", p)} depotLabel="Self delivery" />
            ) : (
              <DisabledAction spec={dispatchA} />
            )}
          </div>
        </>
      );
    }

    case "B9_DISPATCH": {
      const a = actionFor("delivery_confirmed")!;
      if (!a.enabled) return (<>{header}<DisabledAction spec={a} /></>);
      return (
        <>
          {header}
          <button onClick={() => onPush("delivery_confirmed", {})} className={PRIMARY_BTN}>
            Confirm delivery
          </button>
        </>
      );
    }

    case "B10_DELIVERED": {
      const a = actionFor("raise_complaint")!;
      if (!a.enabled) return (<>{header}<DisabledAction spec={a} /></>);
      return (
        <>
          {header}
          <label className="text-xs text-zinc-600">
            Reason (optional)
            <input value={(draft.reasonCode as string) ?? ""} onChange={(e) => setDraft({ reasonCode: e.target.value })} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm" />
          </label>
          <button onClick={() => onPush("raise_complaint", { reasonCode: draft.reasonCode })} className={DANGER_BTN}>
            Raise complaint
          </button>
        </>
      );
    }

    case "B11_COMPLAINTS": {
      const a = actionFor("close_complaint")!;
      if (!a.enabled) return (<>{header}<DisabledAction spec={a} /></>);
      return (
        <>
          {header}
          <button onClick={() => onPush("close_complaint", {})} className={PRIMARY_BTN}>
            Close complaint
          </button>
        </>
      );
    }

    case "X_LEAKAGE": {
      const a = actionFor("reopen")!;
      if (!a.enabled) return (<>{header}<DisabledAction spec={a} /></>);
      return (
        <>
          {header}
          <button onClick={() => onPush("reopen", {})} className={PRIMARY_BTN}>
            Reopen as inquiry
          </button>
        </>
      );
    }

    default:
      return (
        <>
          {header}
          <p className="text-xs text-zinc-400">No action here.</p>
        </>
      );
  }
}

/**
 * FAST-ORDER (LOCK-42) L42.25 — "Order on call": product, boxes, rate and the buyer's yes
 * in one step. Offered at b1/b2 only when the listing's auto-confirm covers at least one
 * box (`orderOnCallEligible`); the exact whole-order credit check still runs server-side
 * at press time (L42.27) when "On credit" is chosen — this is a convenience default, not
 * a second guard.
 */
function OrderOnCallBlock({
  trade,
  action,
  draft,
  setDraft,
  onPush,
}: {
  trade: Trade;
  action: PopupSpecResult["actions"][number];
  draft: Record<string, unknown>;
  setDraft: (patch: Record<string, unknown>) => void;
  onPush: (actionId: string, payload: Record<string, unknown>) => void;
}) {
  if (!action.enabled) return <DisabledAction spec={action} />;
  const boxes = draft.callBoxes as number | undefined;
  const payMode = (draft.callPayMode as string) ?? "PAY_FIRST";
  const left = trade.listingAutoBoxesLeft ?? undefined;
  const short = houseShortReason(trade.houseBoxesLeft, boxes);
  return (
    <div className="mt-1 flex flex-col gap-2 rounded border border-emerald-200 bg-emerald-50 p-2">
      <p className="text-xs font-medium text-emerald-800">Order on call — auto-confirm covers up to {left ?? "—"} boxes</p>
      <label className="text-xs text-zinc-600">
        Boxes
        {/* A house listing is not capped here, so the refusal below can say why. */}
        <QuantityStepper value={boxes} onChange={(v) => setDraft({ callBoxes: v })} max={trade.houseBoxesLeft != null ? undefined : left} />
      </label>
      <label className="text-xs text-zinc-600">
        Pay
        <select value={payMode} onChange={(e) => setDraft({ callPayMode: e.target.value })} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm">
          <option value="PAY_FIRST">Pay first</option>
          <option value="CREDIT">On credit</option>
        </select>
      </label>
      <button
        onClick={() => onPush("order_on_call", { boxes, payMode })}
        disabled={!Number.isInteger(boxes) || (boxes as number) < 1 || (left !== undefined && (boxes as number) > left)}
        className={PRIMARY_BTN}
      >
        Order on call — buyer said yes now
      </button>
      {short && <p className="text-xs text-red-600">{short}</p>}
    </div>
  );
}

// Attach or replace the seller bill any time from s4 through s6 (not just s3) — s6's
// payout build hard-blocks without one and there was previously no later entry point.
// §8 — a labelled, button-style control at least 44px tall, replacing the bare native
// file picker; shows the chosen file name once picked. `capture` opens the camera
// directly on phones for photo fields (bus photo, LR copy).
function FileField({ label, accept, onFile, fileName, capture }: { label: string; accept: string; onFile: (file: File) => void; fileName: string | null; capture?: boolean }) {
  return (
    <label className="flex flex-col gap-1 text-xs text-zinc-600">
      {label}
      <span className="relative flex min-h-11 w-full items-center justify-between rounded border border-zinc-300 px-3 py-2 text-sm text-zinc-700">
        <span>{fileName ?? "Choose file…"}</span>
        <input
          type="file"
          accept={accept}
          capture={capture ? "environment" : undefined}
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </span>
    </label>
  );
}

function SellerBillUpload({
  trade,
  draft,
  onUpload,
  onPush,
}: {
  trade: Trade;
  draft: Record<string, unknown>;
  onUpload: (field: string, file: File) => void;
  onPush: (actionId: string, payload: Record<string, unknown>) => void;
}) {
  const fileId = (draft.sellerBillFileId as string | undefined) ?? trade.sellerBillFileId;
  return (
    <div className="flex flex-col gap-1 rounded border border-zinc-200 p-2">
      <FileField
        label={`Seller bill ${fileId ? "(on file)" : "(required before payout)"}`}
        accept="image/jpeg,image/png,application/pdf"
        onFile={(f) => onUpload("sellerBillFileId", f)}
        fileName={draft.sellerBillFileId ? "File selected" : fileId ? "On file" : null}
      />
      {Boolean(draft.sellerBillFileId) && draft.sellerBillFileId !== trade.sellerBillFileId && (
        <button
          onClick={() => onPush("update_seller_bill", { sellerBillFileId: draft.sellerBillFileId })}
          className="min-h-11 self-start rounded border border-zinc-300 px-3 py-2 text-sm text-zinc-700"
        >
          Save seller bill
        </button>
      )}
    </div>
  );
}

function ReasonPicker({ reasonCodes, value, onChange }: { reasonCodes: ReasonCode[]; value: string | undefined; onChange: (v: string) => void }) {
  return (
    <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm">
      <option value="">Select a reason…</option>
      {reasonCodes.map((r) => (
        <option key={r.code} value={r.code}>
          {r.label}
        </option>
      ))}
    </select>
  );
}

function DispatchForm({
  draft,
  setDraft,
  onUpload,
  onPush,
  disabled,
  depotLabel = "Company depot",
}: {
  draft: Record<string, unknown>;
  setDraft: (patch: Record<string, unknown>) => void;
  onUpload: (field: string, file: File) => void;
  onPush: (payload: Record<string, unknown>) => void;
  disabled?: boolean;
  depotLabel?: string;
}) {
  const mode = (draft.mode as string) ?? "TRANSPORT";
  return (
    <div className="flex flex-col gap-2">
      <select value={mode} onChange={(e) => setDraft({ mode: e.target.value })} className="min-h-11 w-full rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm">
        <option value="BUS">Bus</option>
        <option value="TRANSPORT">Transport</option>
        <option value="DEPOT">{depotLabel}</option>
      </select>
      {mode === "BUS" && (
        <>
          <input
            type="tel"
            inputMode="numeric"
            placeholder="Driver mobile (10 digits)"
            value={(draft.driverMobile as string) ?? ""}
            onChange={(e) => setDraft({ driverMobile: e.target.value })}
            className="min-h-11 rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm"
          />
          <input placeholder="Bus details" value={(draft.busDetails as string) ?? ""} onChange={(e) => setDraft({ busDetails: e.target.value })} className="min-h-11 rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm" />
          <FileField label="Bus photo" accept="image/jpeg,image/png" onFile={(f) => onUpload("photoFileId", f)} fileName={draft.photoFileId ? "File selected" : null} capture />
        </>
      )}
      {mode === "TRANSPORT" && (
        <FileField label="LR copy" accept="image/jpeg,image/png,application/pdf" onFile={(f) => onUpload("lrPhotoFileId", f)} fileName={draft.lrPhotoFileId ? "File selected" : null} capture />
      )}
      {mode === "DEPOT" && <input placeholder="Note" value={(draft.note as string) ?? ""} onChange={(e) => setDraft({ note: e.target.value })} className="min-h-11 rounded border border-zinc-300 px-2 py-1 text-base sm:text-sm" />}
      <button onClick={() => onPush(draft)} disabled={disabled} className="min-h-11 w-full self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50 sm:w-auto">
        Record dispatch
      </button>
    </div>
  );
}
