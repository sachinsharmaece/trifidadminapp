// Ported from the reference (lib/funnel/orderNowEligibility.ts): the code is the reference's; only import paths differ.
/**
 * ORDER-NOW — why the board's "Order now" (order on call, on credit) is not offered. Pure and
 * for display only: pushTrade's order_on_call remains the guard.
 */
import { houseShortReason } from "@/ref/lib/listing/houseStock";
import { formatPaiseAsINR } from "@/ref/lib/money";

/** The buyer's credit as the board route sends it, from getCredit. */
export interface BoardCredit {
  hasLine: boolean;
  status: "ACTIVE" | "SUSPENDED" | "NONE";
  blocked: boolean;
  overdueDays: number;
  availablePaise: number;
}

export interface OrderNowInput {
  rateUnavailable: boolean;
  askQty: number | undefined;
  moqBoxes: number;
  /** null for any listing that is not TriFid Stock. */
  houseBoxesLeft: number | null;
  autoConfirm: boolean;
  autoBoxesLeft: number;
  boxValuePaise: number | null;
  credit: BoardCredit | null;
}

/** What "Order now" would put on credit: quantity x box value. Null when there is nothing to price. */
export function orderValuePaise(askQty: number | undefined, boxValuePaise: number | null): number | null {
  if (askQty === undefined || !Number.isInteger(askQty) || askQty < 1 || boxValuePaise === null) return null;
  return askQty * boxValuePaise;
}

/** The first failing condition's text, or null when the button is enabled. */
export function orderNowReason(input: OrderNowInput): string | null {
  const { askQty, houseBoxesLeft, credit, boxValuePaise } = input;
  const isHouse = houseBoxesLeft !== null;

  if (input.rateUnavailable || boxValuePaise === null) return "Rate unavailable";
  if (askQty === undefined || !Number.isInteger(askQty) || askQty < input.moqBoxes) return `Below MOQ — minimum ${input.moqBoxes} boxes`;
  if (!isHouse && !input.autoConfirm) return "Auto-confirm is off for this listing";
  const short = houseShortReason(houseBoxesLeft, askQty);
  if (short) return short;
  if (!isHouse && askQty > input.autoBoxesLeft) return `Auto-confirm covers only ${input.autoBoxesLeft} boxes`;
  if (!credit?.hasLine) return "No credit limit";
  if (credit.status !== "ACTIVE") return "Credit suspended";
  if (credit.blocked) return `Credit blocked: bill overdue ${credit.overdueDays} days`;
  const orderPaise = orderValuePaise(askQty, boxValuePaise)!;
  if (credit.availablePaise < orderPaise) return `Credit available ${formatPaiseAsINR(credit.availablePaise)}, order ${formatPaiseAsINR(orderPaise)}`;
  return null;
}
