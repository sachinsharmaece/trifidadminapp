// Ported from the reference (components/layout/RoleNav.tsx): the code is the reference's; only import paths differ.
"use client";

import { useState } from "react";
import Link from "@/ref/next/link";
import type { Role, StaffPosition } from "@/ref/client";
import { logoutAction } from "@/ref/app/logout-action";

interface NavLink {
  href: string;
  label: string;
}
interface NavSection {
  section: string;
  links: NavLink[];
}

const MASTERS_SECTION: NavSection = {
  section: "Masters",
  links: [
    { href: "/masters/company", label: "Company" },
    { href: "/masters/products", label: "Products & SKUs" },
    { href: "/masters/margin-matrix", label: "Margin matrix" },
    { href: "/masters/sku-margins", label: "SKU price matrix" },
    { href: "/masters/tehsils", label: "Tehsils" },
    { href: "/masters/manufacturers", label: "Manufacturers" },
    { href: "/masters/technicals", label: "Technicals" },
    { href: "/masters/hsn", label: "HSN codes" },
    { href: "/masters/reason-codes", label: "Reason codes" },
    { href: "/masters/bank-accounts", label: "Bank accounts" },
    { href: "/masters/staff", label: "Staff" },
    { href: "/settings", label: "Settings" },
  ],
};

// FAST-ORDER (LOCK-42) round-1 founder's answer (S2) — one new Today page per desk,
// an explicit exception to "new menu items: 0" (no desk-home page existed for Purchase/
// Accounts/Controller before this build).
const PURCHASE_DESK_SECTION: NavSection = {
  section: "Purchase desk",
  links: [
    { href: "/purchase-today", label: "Today" },
    { href: "/sellers", label: "Sellers" },
    { href: "/listings/new", label: "New listing" },
    { href: "/confirmations", label: "Confirmations" },
    { href: "/purchase-orders", label: "Purchase orders" },
    { href: "/seller-funnels", label: "Seller funnels" },
    { href: "/seller-leads", label: "Seller leads" },
  ],
};

const SALES_DESK_SECTION: NavSection = {
  section: "Sales desk",
  links: [
    { href: "/today", label: "Today" },
    { href: "/buyers", label: "Buyers" },
    { href: "/call-screen", label: "Call screen" },
    { href: "/asks", label: "Asks" },
    { href: "/sales-orders", label: "Sales orders" },
    { href: "/buyer-funnels", label: "Buyer funnels" },
  ],
};

const LOGISTICS_DESK_SECTION: NavSection = {
  section: "Logistics desk",
  links: [
    { href: "/dock", label: "Dock (new)" },
    { href: "/goods-in", label: "Goods-in" },
    { href: "/inspection", label: "Inspection" },
    { href: "/dispatch-leg2", label: "Dispatch (leg 2)" },
    { href: "/logistics-trade-queue", label: "Trade queue" },
  ],
};

// ACCOUNTS-DESK (LOCK-41) — replaces the nine-link pre-LOCK-41 Accounts nav (Receipts,
// Bank book, Day close, Seller bills, Marg, Payouts, Sales register, Purchase register,
// Trade queue). Those nine pages still exist on disk (not deleted — LOCK-41 Part C's six
// screens don't cover Day close, Bank book or the two registers, and Marg/Seller bills/
// Payouts/Receipts/Trade queue are superseded by To be billed/Payment/Upcoming payments
// — see docs/accounts-desk/REPORT.md "what was not built") but are no longer linked from
// here, per LOCK-41's explicit side menu order.
// FAST-ORDER (LOCK-42) round-3 founder's answer #1 — "/credit-log" is a fourth new menu
// item, pulled OUT of the Accounts/Controller Today pages (the credit/listing event log
// and Controller's two exposure summaries). Visible to Accounts/Controller/Founder only
// (L42.23) — same component/API as before (MERGE_RULES M10), just its own screen now.
const CREDIT_LOG_LINK = { href: "/credit-log", label: "Credit log" };

const ACCOUNTS_DESK_SECTION: NavSection = {
  section: "Accounts desk",
  links: [
    { href: "/accounts-today", label: "Today" },
    { href: "/upcoming-payments", label: "Upcoming payments" },
    { href: "/to-be-billed", label: "To be billed" },
    { href: "/ledger", label: "Ledger" },
    { href: "/payment", label: "Payment" },
    { href: "/journal", label: "Journal entry" },
    { href: "/ledger-master", label: "Ledger master" },
    CREDIT_LOG_LINK,
  ],
};

// FAST-ORDER (LOCK-42) round-1 — Controller had no desk of its own at all before this
// build (only the SUPERVISORY_ROLES bypass into every other desk's nav). One Today page,
// shown alongside every other desk for Admin/Controller/Founder (same bypass convention).
// Round-3 answer #1's Credit log link is NOT duplicated here — Controller is a
// SUPERVISORY_ROLES member and already gets the Accounts desk section (which carries
// CREDIT_LOG_LINK) rendered in its own sidebar below, same bypass convention this file
// already uses for every other desk link.
const CONTROLLER_SECTION: NavSection = {
  section: "Controller",
  links: [{ href: "/controller-today", label: "Today" }],
};

const SINGLE_SECTION_BY_ROLE: Partial<Record<Role, NavSection>> = {
  ADMIN: MASTERS_SECTION,
  PURCHASE: PURCHASE_DESK_SECTION,
  SALES: SALES_DESK_SECTION,
  LOGISTICS: LOGISTICS_DESK_SECTION,
  ACCOUNTS: ACCOUNTS_DESK_SECTION,
};

const SUPERVISORY_ROLES: Role[] = ["ADMIN", "CONTROLLER", "FOUNDER"];

export function RoleNav({ role, name, position }: { role: Role; name: string; position?: StaffPosition | null }) {
  // LOCK-37 §9 — "Vehicle owners" is visible only to a Logistics Head (position, not just
  // role === LOGISTICS); supervisory roles have no position at all and see it regardless,
  // same as every other desk link they already bypass the role gate for.
  const logisticsSection: NavSection =
    role !== "LOGISTICS" || position === "LOGISTICS_HEAD"
      ? { ...LOGISTICS_DESK_SECTION, links: [...LOGISTICS_DESK_SECTION.links, { href: "/vehicle-owners", label: "Vehicle owners" }] }
      : LOGISTICS_DESK_SECTION;

  // Supervisory roles already bypass the page-level role gate in proxy.ts — this just
  // makes every desk reachable from the sidebar too, purely for one-login testing.
  const sections: NavSection[] = SUPERVISORY_ROLES.includes(role)
    ? [CONTROLLER_SECTION, MASTERS_SECTION, PURCHASE_DESK_SECTION, SALES_DESK_SECTION, logisticsSection, ACCOUNTS_DESK_SECTION]
    : [role === "LOGISTICS" ? logisticsSection : (SINGLE_SECTION_BY_ROLE[role] ?? { section: role, links: [] })];

  // Below md, the sidebar is an off-canvas drawer (fixed, translated out of view) rather
  // than a flex sibling that squeezes page content — a w-64 flex child at tablet/phone
  // widths was crushing the sidebar and throwing off where the expand arrow's actual tap
  // target landed versus where it was drawn, so taps on the arrow silently missed.
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
        className="fixed left-3 top-3 z-30 flex min-h-11 min-w-11 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-700 shadow-sm md:hidden"
      >
        ☰
      </button>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 transform flex-col border-r border-zinc-200 bg-white transition-transform duration-200 md:relative md:z-0 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-4">
          <Link href="/dashboard" className="text-sm font-semibold text-zinc-900" onClick={() => setMobileOpen(false)}>
            TriFid Admin
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="flex min-h-11 min-w-11 items-center justify-center text-zinc-400 md:hidden"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3">
          {sections.map((section) => (
            <details key={section.section} className="group mb-4">
              <summary className="flex min-h-11 w-full list-none items-center justify-between rounded px-2 py-2 marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400">{section.section}</span>
                <span className="text-sm text-zinc-400 transition-transform group-open:rotate-90">▶</span>
              </summary>
              {section.links.length === 0 ? (
                <p className="px-2 py-2 text-sm text-zinc-300">No screens yet</p>
              ) : (
                section.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block min-h-11 rounded px-2 py-2 text-sm text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                  >
                    {link.label}
                  </Link>
                ))
              )}
            </details>
          ))}
        </nav>

        <div className="border-t border-zinc-200 px-4 py-3 text-sm text-zinc-500">
          <p className="mb-2">
            {name} · {role}
          </p>
          <form action={logoutAction}>
            <button type="submit" className="min-h-11 text-zinc-500 hover:text-zinc-900">
              Sign out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
