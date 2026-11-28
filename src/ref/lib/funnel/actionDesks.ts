// Ported from the reference (lib/funnel/actionDesks.ts): the code is the reference's; only import paths differ.
import type { Role } from "@/ref/client";

export type ActionId =
  | "raise_inquiry"
  | "send_to_seller"
  | "quote_given"
  | "seller_confirm"
  | "sent_to_buyer"
  | "buyer_yes"
  | "buyer_no"
  | "payment_details"
  | "accounts_confirm"
  | "b6_leak"
  | "seller_billed"
  | "update_seller_bill"
  | "dispatch_info"
  | "dock_pass"
  | "build_seller_payout"
  | "release_seller_payout"
  | "marg_bill"
  | "dispatch_to_buyer"
  | "delivery_confirmed"
  | "raise_complaint"
  | "close_complaint"
  | "reopen"
  // FAST-ORDER (LOCK-42) Part D — fast moves, all through pushTrade.
  | "order_on_call"
  | "credit_confirm";

const SALES_DESK: Role[] = ["ADMIN", "SALES", "CONTROLLER", "FOUNDER"];
const PURCHASE_DESK: Role[] = ["ADMIN", "PURCHASE", "CONTROLLER", "FOUNDER"];
const ACCOUNTS_DESK: Role[] = ["ADMIN", "ACCOUNTS", "CONTROLLER", "FOUNDER"];
const LOGISTICS_DESK: Role[] = ["ADMIN", "LOGISTICS", "CONTROLLER", "FOUNDER"];

/**
 * FUNNEL-POPUP-FIX §2 — the single map of which roles may press each pushTrade action.
 * Imported by BOTH lib/services/pushTrade.ts (the server guard, maker-checker enforced
 * there too) and lib/funnel/popupSpec.ts (so the UI never offers a button the server
 * would 403). tests/unit/actionDesks.test.ts proves the two can never drift.
 */
export const ACTION_DESKS: Record<ActionId, Role[]> = {
  raise_inquiry: SALES_DESK,
  send_to_seller: SALES_DESK,
  quote_given: PURCHASE_DESK,
  seller_confirm: PURCHASE_DESK,
  sent_to_buyer: SALES_DESK,
  buyer_yes: SALES_DESK,
  buyer_no: SALES_DESK,
  payment_details: SALES_DESK,
  accounts_confirm: ACCOUNTS_DESK,
  b6_leak: SALES_DESK,
  seller_billed: PURCHASE_DESK,
  update_seller_bill: [...PURCHASE_DESK, ...ACCOUNTS_DESK],
  dispatch_info: PURCHASE_DESK,
  dock_pass: LOGISTICS_DESK,
  build_seller_payout: ACCOUNTS_DESK,
  release_seller_payout: ACCOUNTS_DESK,
  marg_bill: ACCOUNTS_DESK,
  dispatch_to_buyer: LOGISTICS_DESK,
  delivery_confirmed: SALES_DESK,
  raise_complaint: SALES_DESK,
  close_complaint: SALES_DESK,
  reopen: SALES_DESK,
  // FAST-ORDER (LOCK-42) Part D/Part E — Sales (Jr/Sr Exec, TM, Controller, Founder); not
  // Purchase/Accounts/Logistics/Admin (Part E's table excludes Admin from this row too).
  order_on_call: SALES_DESK,
  credit_confirm: SALES_DESK,
};

export function isActionAllowed(actionId: ActionId, role: Role): boolean {
  return ACTION_DESKS[actionId].includes(role);
}
