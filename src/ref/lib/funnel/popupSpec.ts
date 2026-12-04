// Ported from the reference (lib/funnel/popupSpec.ts): the code is the reference's; only import paths differ.
import type { Role } from "@/ref/client";
import { ACTION_DESKS, type ActionId } from "@/ref/lib/funnel/actionDesks";
import { houseShortReason } from "@/ref/lib/listing/houseStock";

export interface Sla {
  overdue: boolean;
  amber: boolean;
  label: string;
}

/**
 * The trade shape popupSpec reads — exactly the fields the extended tradeDto (and the
 * client's Trade interface built from it) already carries. Pure data in, pure data out:
 * no React, no Prisma, no I/O, so it can be unit-tested directly.
 */
export interface PopupTrade {
  buyerStage: string;
  sellerStage: string | null;
  buyer?: { id: string; name: string };
  seller?: { id: string; name: string };
  productName: string;
  packLabel: string | null;
  expiryLabel: string;
  moqBoxes: number | null;
  boxes: number | null;
  wantedVsSuppliedNote: string | null;
  unitsTotal: number | null;
  rateDisplay: string | null;
  indicative: boolean;
  ratePerBoxDisplay: string | null;
  lotValueDisplay: string | null;
  provenanceLabel: string | null;
  soValueDisplay: string | null;
  buyerDueAt: string | null;
  buyerSla: Sla | null;
  sellerDueAt: string | null;
  sellerSla: Sla | null;
  complaintResolveBy: string | null;
  complaintResolveBySla: Sla | null;
  salesOrderId: string | null;
  purchaseOrderId: string | null;
  sellerBillFileId?: string | null;
  margBillNumber?: string | null;
  margBillFileId?: string | null;
  margBillOnFile?: boolean;
  paymentBank?: string | null;
  paymentUtr?: string | null;
  paymentAmountDisplay?: string | null;
  paymentEnteredByUserId: string | null;
  paymentConfirmedByUserId: string | null;
  leakageReasonCode: string | null;
  complaintReasonCode: string | null;
  payoutBatchStatus?: "DRAFT" | "RELEASED" | null;
  payoutBatchHumanNumber?: string | null;
  // FAST-ORDER (LOCK-42) Part D.
  isHouse?: boolean;
  /** Set only for a listed TriFid Stock trade: boxes that can still be ordered. */
  houseBoxesLeft?: number | null;
  boxesWanted?: number | null;
  orderOnCallEligible?: boolean;
  listingAutoBoxesLeft?: number | null;
  creditEligible?: { ok: boolean; reason?: string } | null;
  inwardMode: string | null;
  inwardDriverMobile: string | null;
  inwardBusDetails: string | null;
  inwardNote: string | null;
  inwardPhotoFileId?: string | null;
  inwardLrPhotoFileId?: string | null;
  outwardMode: string | null;
  outwardDriverMobile: string | null;
  outwardBusDetails: string | null;
  outwardNote: string | null;
}

export interface FieldSpec {
  name: string;
  label: string;
  type: "text" | "number" | "month" | "currency" | "select" | "file" | "tel";
}

export interface PopupAction {
  actionId: ActionId;
  label: string;
  desk: string;
  enabled: boolean;
  reason?: string;
  fields: FieldSpec[];
  tone: "primary" | "danger";
}

export interface PopupSpecResult {
  header: { label: string; value: string }[];
  timeRow: { label: string; value: string; overdue?: boolean; amber?: boolean } | null;
  notes: string[];
  documents: { kind: "PO" | "SO" | "MARG_BILL" | "SELLER_BILL"; label: string; href: string }[];
  actions: PopupAction[];
}

const DESK_BY_ROLE: Partial<Record<Role, string>> = {
  SALES: "Sales",
  PURCHASE: "Purchase",
  ACCOUNTS: "Accounts",
  LOGISTICS: "Logistics",
};

// §3 point 64 — the funnel's own clock label per stage. A stage not listed here shows no
// time row at all. B2_INQUIRY, B4_SEND_CONFIRMATION, B8_BILLED and S4_BILLED are
// deliberately NOT listed even though the document names clocks for them: no pushTrade
// action sets a fresh buyerDueAt/sellerDueAt on entering any of these stages, so
// trade.buyerDueAt/sellerDueAt there is always a STALE leftover from an earlier stage
// (e.g. b8 would otherwise show b6's payment-window countdown mislabeled "Bill and
// dispatch due" — confirmed live). Showing a real but wrongly-labelled deadline is worse
// than showing nothing, so these stages show no time row until pushTrade itself sets a
// stage-specific due-at (a behaviour change out of this fix's scope — see REPORT).
const BUYER_TIME_LABELS: Record<string, string> = {
  B3_PENDING_SELLER: "Seller reply due", // cross-references sellerDueAt, not buyerDueAt
  B5_BUYERS_CALL: "Hold ends",
  B6_ORDER_CONFIRMED: "Pay within",
  B9_DISPATCH: "Deliver by",
  B11_COMPLAINTS: "Resolve by",
};
const SELLER_TIME_LABELS: Record<string, string> = {
  S0_DEMAND: "Quote due",
  S1_CONFIRMATION: "Confirm by",
  S2_HOLD: "Hold ends",
  S3_PO: "PO due",
  S5_DISPATCHED: "Dock check due",
};

/**
 * Whether `stage` has its own real clock at all (regardless of whether buyerDueAt/
 * sellerDueAt happens to be set right now) — used both for the popup's time row and to
 * stop the row list showing a stale leftover SLA next to a stage that has no clock of
 * its own (acceptance test 6: "the right-hand time only when it exists").
 */
export function hasTimeRow(side: "buyer" | "seller", stage: string | null): boolean {
  if (!stage) return false;
  return side === "buyer" ? stage in BUYER_TIME_LABELS : stage in SELLER_TIME_LABELS;
}

function timeRow(side: "buyer" | "seller", trade: PopupTrade): PopupSpecResult["timeRow"] {
  if (side === "buyer") {
    const label = BUYER_TIME_LABELS[trade.buyerStage];
    if (!label) return null;
    if (trade.buyerStage === "B3_PENDING_SELLER") {
      if (!trade.sellerSla) return null;
      return { label, value: trade.sellerSla.label, overdue: trade.sellerSla.overdue, amber: trade.sellerSla.amber };
    }
    if (trade.buyerStage === "B11_COMPLAINTS") {
      if (!trade.complaintResolveBySla) return null;
      return { label, value: trade.complaintResolveBySla.label, overdue: trade.complaintResolveBySla.overdue, amber: trade.complaintResolveBySla.amber };
    }
    if (!trade.buyerSla) return null;
    return { label, value: trade.buyerSla.label, overdue: trade.buyerSla.overdue, amber: trade.buyerSla.amber };
  }
  const label = SELLER_TIME_LABELS[trade.sellerStage ?? ""];
  if (!label || !trade.sellerSla) return null;
  return { label, value: trade.sellerSla.label, overdue: trade.sellerSla.overdue, amber: trade.sellerSla.amber };
}

/**
 * §3 — the shared header, every funnel, both sides. Only the page's own side (buyer
 * fields on the Sales page, seller fields on the Purchase page), even for a supervisor
 * role that could see both — tradeDto already built the right one into `rateDisplay`
 * etc. for the `side` it was asked for.
 */
function header(side: "buyer" | "seller", trade: PopupTrade): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = [];
  const party = side === "buyer" ? trade.buyer?.name : trade.seller?.name;
  rows.push({ label: "Party / product", value: `${party ?? "—"} · ${trade.productName}${trade.packLabel ? ` — ${trade.packLabel}` : ""}` });
  rows.push({ label: "Expiry", value: trade.expiryLabel });
  rows.push({ label: "MOQ", value: trade.moqBoxes !== null ? `${trade.moqBoxes} boxes` : "Not given yet" });
  rows.push({ label: "Boxes", value: trade.boxes !== null ? `${trade.boxes}${trade.wantedVsSuppliedNote ? ` (${trade.wantedVsSuppliedNote})` : ""}` : "Not given yet" });
  rows.push({ label: "Units", value: trade.unitsTotal !== null ? `${trade.unitsTotal} units` : "Not given yet" });

  const rateLabel = side === "buyer" ? "Our offer rate" : "Seller net rate";
  rows.push({ label: rateLabel, value: trade.rateDisplay ? `${trade.rateDisplay}${side === "buyer" && trade.indicative ? " (indicative)" : ""}` : "No rate yet" });

  if (trade.ratePerBoxDisplay && trade.lotValueDisplay) {
    rows.push({ label: "Per-box rate", value: trade.ratePerBoxDisplay });
    rows.push({ label: "Lot value", value: trade.lotValueDisplay });
  }

  if (side === "seller" && trade.provenanceLabel) {
    rows.push({ label: "Provenance", value: trade.provenanceLabel });
  }

  return rows;
}

function documents(side: "buyer" | "seller", trade: PopupTrade): PopupSpecResult["documents"] {
  const docs: PopupSpecResult["documents"] = [];
  if (side === "seller") {
    if (trade.purchaseOrderId && ["S3_PO", "S4_BILLED", "S5_DISPATCHED", "S6_PAYMENT"].includes(trade.sellerStage ?? "")) {
      docs.push({ kind: "PO", label: "Download PO", href: "" });
    }
    if (trade.sellerBillFileId) docs.push({ kind: "SELLER_BILL", label: "Seller bill", href: "" });
    return docs;
  }
  if (trade.salesOrderId && ["B6_ORDER_CONFIRMED", "B7_PAID", "B8_BILLED", "B9_DISPATCH", "B10_DELIVERED", "B11_COMPLAINTS"].includes(trade.buyerStage)) {
    docs.push({ kind: "SO", label: "Download SO", href: "" });
  }
  if (trade.margBillFileId && ["B8_BILLED", "B9_DISPATCH", "B10_DELIVERED", "B11_COMPLAINTS"].includes(trade.buyerStage)) {
    docs.push({ kind: "MARG_BILL", label: "Marg bill", href: "" });
  }
  return docs;
}

/** HOUSE-FIX H2 — an otherwise-enabled action is disabled with the house refusal as its reason. */
function refuseIfShort(spec: PopupAction, reason: string | null): PopupAction {
  return spec.enabled && reason ? { ...spec, enabled: false, reason } : spec;
}

function action(actionId: ActionId, label: string, role: Role, gateReady: boolean, waitingReason?: string): PopupAction {
  const roles = ACTION_DESKS[actionId];
  const desk = DESK_BY_ROLE[roles.find((r) => r !== "ADMIN" && r !== "CONTROLLER" && r !== "FOUNDER") ?? "SALES"] ?? "";
  // Gate readiness (waiting on another step) is independent of who's looking — checked
  // first, so e.g. b6's "Accounts waits for payment details" shows to every role, not
  // just Accounts, until payment details actually exist.
  if (!gateReady) {
    return { actionId, label: `${desk}: ${label}`, desk, enabled: false, reason: waitingReason, fields: [], tone: "primary" };
  }
  if (!roles.includes(role)) {
    return { actionId, label: `${desk}: ${label}`, desk, enabled: false, reason: `${desk} presses this`, fields: [], tone: "primary" };
  }
  return { actionId, label, desk, enabled: true, fields: [], tone: "primary" };
}

/**
 * §2 — the one pure function FunnelBoard/ActionForm read role-aware popup content from.
 * Enablement always matches lib/funnel/actionDesks.ts exactly (same ACTION_DESKS map), so
 * a wrong-desk click from this output is structurally impossible.
 */
export function describePopup({ side, role, trade }: { side: "buyer" | "seller"; role: Role; trade: PopupTrade }): PopupSpecResult {
  const notes: string[] = [];
  const actions: PopupAction[] = [];
  const stage = side === "buyer" ? trade.buyerStage : trade.sellerStage;

  if (side === "seller") {
    switch (stage) {
      case "S0_DEMAND":
        actions.push(action("quote_given", "give quote", role, true));
        break;
      case "S1_CONFIRMATION":
        actions.push(action("seller_confirm", "confirm quantity", role, true));
        break;
      case "S2_HOLD":
        notes.push("Stock held, waits for buyer payment (Gate A).");
        break;
      case "S3_PO":
        actions.push(action("seller_billed", "mark billed", role, true));
        break;
      case "S4_BILLED":
        actions.push(action("dispatch_info", "dispatch", role, true));
        actions.push(action("update_seller_bill", "attach seller bill", role, true));
        break;
      case "S5_DISPATCHED": {
        const parts = [trade.inwardMode, trade.inwardDriverMobile, trade.inwardBusDetails, trade.inwardNote].filter(Boolean);
        notes.push(parts.length ? `Inward dispatch: ${parts.join(", ")}` : "Inward dispatch details not given yet.");
        actions.push(action("dock_pass", "dock check", role, true));
        actions.push(action("update_seller_bill", "attach seller bill", role, true));
        break;
      }
      case "S6_PAYMENT":
        actions.push(action("update_seller_bill", "attach seller bill", role, true));
        if (!trade.payoutBatchStatus) {
          actions.push(action("build_seller_payout", "build payout", role, Boolean(trade.sellerBillFileId), "Upload the seller bill first"));
        } else if (trade.payoutBatchStatus === "DRAFT") {
          notes.push(`${trade.payoutBatchHumanNumber} built — release from a different login (maker is never checker).`);
          actions.push(action("release_seller_payout", "release payout", role, true));
        } else {
          notes.push(`${trade.payoutBatchHumanNumber} released — seller paid.`);
        }
        break;
      default:
        break;
    }
    return { header: header(side, trade), timeRow: timeRow(side, trade), notes, documents: documents(side, trade), actions };
  }

  switch (stage) {
    case "B1_VIEWING":
      // Boxes are typed into the popup at b1, so only "nothing left" is decided here.
      actions.push(refuseIfShort(action("raise_inquiry", "raise inquiry", role, true), houseShortReason(trade.houseBoxesLeft, undefined)));
      if (trade.orderOnCallEligible) {
        actions.push(action("order_on_call", "order on call — buyer said yes now", role, true));
      }
      break;
    case "B2_INQUIRY":
      actions.push(refuseIfShort(action("send_to_seller", "send to seller", role, true), houseShortReason(trade.houseBoxesLeft, trade.boxesWanted ?? undefined)));
      if (trade.orderOnCallEligible) {
        actions.push(action("order_on_call", "order on call — buyer said yes now", role, true));
      }
      break;
    case "B3_PENDING_SELLER":
      notes.push("Waiting on Purchase (s0 quote or s1 confirm).");
      break;
    case "B4_SEND_CONFIRMATION":
      actions.push(action("sent_to_buyer", "sent to buyer", role, true));
      break;
    case "B5_BUYERS_CALL": {
      actions.push(action("buyer_yes", "yes", role, true));
      // FAST-ORDER (LOCK-42) L42.26/27/28 — labelled by where the order goes; disabled with
      // the guard's own reason (never a generic message) when not eligible.
      const creditLabel = trade.isHouse ? "Confirm on credit → Marg billing" : "Confirm on credit → PO";
      const creditAction = action("credit_confirm", creditLabel, role, true);
      if (creditAction.enabled && !trade.creditEligible?.ok) {
        creditAction.enabled = false;
        creditAction.reason = trade.creditEligible?.reason ?? "No credit limit";
        creditAction.label = `Confirm on credit — blocked: ${creditAction.reason}`;
      }
      actions.push(creditAction);
      actions.push({ ...action("buyer_no", "no", role, true), tone: "danger" });
      break;
    }
    case "B6_ORDER_CONFIRMED": {
      if (!trade.paymentEnteredByUserId) {
        actions.push(action("payment_details", "save payment details", role, true));
      } else {
        notes.push(
          `Payment details: ${trade.paymentBank ?? "—"}, ${trade.paymentUtr ?? "—"}, ${trade.paymentAmountDisplay ?? "—"}, entered by ${trade.paymentEnteredByUserId}`
        );
      }
      actions.push(action("accounts_confirm", "receipt confirmed", role, Boolean(trade.paymentEnteredByUserId), "Accounts waits for payment details"));
      actions.push({ ...action("b6_leak", "buyer dropped after yes", role, true), tone: "danger" });
      break;
    }
    case "B7_PAID":
      notes.push("Waits for Logistics dock check (Gate B).");
      break;
    case "B8_BILLED": {
      if (!trade.margBillFileId && !trade.margBillOnFile) {
        // Sales NEVER gets the Marg-bill form, even though it's a buyer-stage popup.
        actions.push(action("marg_bill", "save Marg bill", role, true));
        actions.push(action("dispatch_to_buyer", "dispatch to buyer", role, false, "Logistics waits for the Accounts bill"));
      } else {
        notes.push(trade.margBillNumber ? `Marg bill ${trade.margBillNumber} on file.` : "Marg bill on file.");
        actions.push(action("dispatch_to_buyer", "dispatch to buyer", role, true));
      }
      break;
    }
    case "B9_DISPATCH":
      if (trade.margBillNumber) notes.push(`Marg bill: ${trade.margBillNumber}`);
      {
        const parts = [trade.outwardMode, trade.outwardDriverMobile, trade.outwardBusDetails, trade.outwardNote].filter(Boolean);
        if (parts.length) notes.push(`Outward dispatch: ${parts.join(", ")}`);
      }
      actions.push(action("delivery_confirmed", "confirm delivery", role, true));
      break;
    case "B10_DELIVERED":
      actions.push({ ...action("raise_complaint", "raise complaint", role, true), tone: "danger" });
      break;
    case "B11_COMPLAINTS":
      if (trade.complaintReasonCode) notes.push(`Complaint reason: ${trade.complaintReasonCode}`);
      actions.push(action("close_complaint", "close complaint", role, true));
      break;
    case "X_LEAKAGE":
      notes.push(`Reason: ${trade.leakageReasonCode ?? "—"}`);
      actions.push(action("reopen", "reopen as inquiry", role, true));
      break;
    default:
      break;
  }

  return { header: header(side, trade), timeRow: timeRow(side, trade), notes, documents: documents(side, trade), actions };
}
