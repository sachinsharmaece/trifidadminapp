// Ported from the reference (proxy.ts, Next's middleware): which pages each role may open, sign-in and forced
// password change, and the buyer/seller portal sign-in. The rules and lists are the reference's; the reference runs
// them on the server before every page, here they run in the browser before every page.
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import type { Role } from "@/ref/client";
import { useSession } from "@/ref/session";

const ROLE_PATH_PREFIXES: Partial<Record<Role, string[]>> = {
  // FAST-ORDER (LOCK-42) round-1 — "/purchase-today" is the one new Today/desk-home page
  // for Purchase (founder's explicit exception to "new menu items: 0").
  PURCHASE: ["/purchase-today", "/sellers", "/listings", "/confirmations", "/purchase-orders", "/seller-funnels", "/seller-leads"],
  SALES: ["/today", "/buyers", "/call-screen", "/asks", "/sales-orders", "/buyer-funnels"],
  LOGISTICS: ["/goods-in", "/inspection", "/dispatch-leg2", "/logistics-trade-queue", "/vehicle-owners", "/dock"],
  // ACCOUNTS-DESK (LOCK-41) — the six-screen desk. The old nine paths (receipts, bank-book,
  // day-close, seller-bills, marg, payouts, registers, ledgers, accounts-trade-queue) still
  // resolve on disk (not deleted) but are deliberately no longer reachable from Accounts'
  // nav or role allowlist — see components/layout/RoleNav.tsx and docs/accounts-desk/REPORT.md.
  // FAST-ORDER round-1 — "/accounts-today" is the one new Today/desk-home page for Accounts.
  // Round-3 answer #1 — "/credit-log" is the fourth new menu item (Accounts/Controller/
  // Founder only); Controller/Founder reach it via SUPERVISORY_ROLES' full bypass below.
  ACCOUNTS: ["/accounts-today", "/upcoming-payments", "/to-be-billed", "/ledger", "/payment", "/journal", "/ledger-master", "/credit-log"],
  ADMIN: ["/masters", "/settings"],
};

const ALWAYS_ALLOWED_PREFIXES = ["/dashboard", "/change-password"];
const SUPERVISORY_ROLES: Role[] = ["ADMIN", "CONTROLLER", "FOUNDER"];

function roleCanAccess(role: Role, pathname: string): boolean {
  if (SUPERVISORY_ROLES.includes(role)) return true;
  if (ALWAYS_ALLOWED_PREFIXES.some((p) => pathname.startsWith(p))) return true;

  const allowed = ROLE_PATH_PREFIXES[role] ?? [];
  return allowed.some((p) => pathname.startsWith(p));
}

const PORTAL_PUBLIC_PREFIXES = ["/portal/buyer/login", "/portal/seller/login"];

/** The reference's middleware, as a wrapper around every page. */
export function Proxy({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  const { loaded, staff, party } = useSession();
  const here = pathname + search;
  const go = (to: string) => (to === here ? <>{children}</> : <Navigate to={to} replace />);

  if (pathname.startsWith("/portal/")) {
    if (PORTAL_PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) return <>{children}</>;
    if (!loaded) return null;

    const wantsBuyer = pathname.startsWith("/portal/buyer");
    const wantsSeller = pathname.startsWith("/portal/seller");
    const ok = !!party && ((wantsBuyer && party.partyType === "BUYER") || (wantsSeller && party.partyType === "SELLER"));

    if (!ok) return go(wantsBuyer ? "/portal/buyer/login" : "/portal/seller/login");
    return <>{children}</>;
  }

  const isPublic = pathname === "/login";
  if (isPublic) return <>{children}</>;
  if (!loaded) return null;

  if (!staff) return go("/login");

  // LOCK-37 §4.7/§9 — a forced password reset blocks every other route, on first login
  // only, until the staff member changes it.
  if (staff.user.mustChangePassword && pathname !== "/change-password") return go("/change-password");

  if (pathname !== "/" && !roleCanAccess(staff.user.role, pathname)) return go("/dashboard");

  return <>{children}</>;
}
