// Ported from the reference (lib/constants.ts): the code is the reference's; only import paths differ.
import type { Role } from "@/ref/client";

export const ALL_ROLES: Role[] = ["ADMIN", "PURCHASE", "SALES", "LOGISTICS", "ACCOUNTS", "CONTROLLER", "FOUNDER"];

/** Roles allowed to see seller identity/data at all (spec rule 9: Sales never sees seller identity). */
export const SELLER_VISIBLE_ROLES: Role[] = ["ADMIN", "PURCHASE", "CONTROLLER", "FOUNDER"];

/**
 * Roles allowed to see buyer identity/data, buyer rate, or margin (spec rule 9: Purchase
 * never sees buyer identity, buyer rate, or margin) — also used to gate margin-matrix
 * visibility, since margin only matters for buyer pricing.
 */
export const BUYER_VISIBLE_ROLES: Role[] = ["ADMIN", "SALES", "CONTROLLER", "FOUNDER"];

/** Roles allowed to create/edit master data (products, SKUs, tehsils, margin matrix, company). */
export const MASTERS_EDIT_ROLES: Role[] = ["ADMIN", "CONTROLLER", "FOUNDER"];

/** Logistics desk roles (goods-in, inspection, leg-2 dispatch) + supervisory. */
export const LOGISTICS_DESK_ROLES: Role[] = ["ADMIN", "LOGISTICS", "CONTROLLER", "FOUNDER"];

/**
 * LOCK-40 v3.1 — who may open the Logistics bill sheet (it shows the buyer firm name) and its Marg
 * PDF. Deliberately not LOGISTICS_DESK_ROLES: Admin is not on the founder's list.
 */
export const BILL_SHEET_ROLES: Role[] = ["LOGISTICS", "CONTROLLER", "FOUNDER"];

/** Accounts desk roles (receipts posting, seller bill, Marg, bank book, payouts, day close) + supervisory. */
export const ACCOUNTS_DESK_ROLES: Role[] = ["ADMIN", "ACCOUNTS", "CONTROLLER", "FOUNDER"];

/** Roles allowed to resolve a dispute (rule: "Controller decides"). */
export const DISPUTE_RESOLVE_ROLES: Role[] = ["ADMIN", "CONTROLLER", "FOUNDER"];

/**
 * ACCOUNTS-DESK (LOCK-41) Part D: releasing a payment batch and reversing a posted
 * voucher are Controller/Founder only — tighter than ACCOUNTS_DESK_ROLES above, which an
 * Accounts position (Jr Accountant or Accountant) is deliberately excluded from here.
 */
export const ACCOUNTS_RELEASE_ROLES: Role[] = ["ADMIN", "CONTROLLER", "FOUNDER"];

/**
 * LOCK-39 L39.7: the SKU matrix screen/API is readable (no buttons) by Admin, Controller,
 * Founder — everyone else gets a not-found response (requireRoleOrNotFound), not 403.
 */
export const SKU_MATRIX_VIEW_ROLES: Role[] = ["ADMIN", "CONTROLLER", "FOUNDER"];

/** Only Admin may draft/submit/end-date a SKU margin cell (maker). */
export const SKU_MATRIX_EDIT_ROLES: Role[] = ["ADMIN"];

/**
 * LOCK-39 L39.21: seller leads are visible to Sales (own pushes), Purchase, Controller,
 * Founder. Admin sees the SLA setting only, not the lead data itself — deliberately
 * excluded from all three groups below. Accounts/Logistics/buyers/sellers: never.
 */
export const SELL_LEAD_VIEW_ROLES: Role[] = ["SALES", "PURCHASE", "CONTROLLER", "FOUNDER"];
/** Sales pushes from the call screen/buyer profile; Purchase adds one by hand (L39.12). */
export const SELL_LEAD_CREATE_ROLES: Role[] = ["SALES", "PURCHASE", "CONTROLLER", "FOUNDER"];
/** Claim/contact/accept/reject/already-seller/onboard — Purchase-side actions (L39.15). */
export const SELL_LEAD_ACT_ROLES: Role[] = ["PURCHASE", "CONTROLLER", "FOUNDER"];
