// Ported from the reference (lib/funnel/RoleContext.tsx): the code is the reference's; only import paths differ.
"use client";

import { createContext, useContext } from "react";
import type { Role, StaffPosition } from "@/ref/client";

/**
 * FUNNEL-POPUP-FIX §9 item 2 — FunnelBoard/ActionForm/the two queue pages didn't know
 * the logged-in role at all before this. The smallest way to pass it down: AuthenticatedShell
 * is already a server component that calls auth() and wraps every authenticated page, so
 * it provides the role once here instead of threading a prop through six separate page
 * files.
 *
 * LOCK-34 — extended to also carry `position`, for the same reason (the Buyers screen's
 * tabs and the Team Leader's Pool-queue block need to tell a caller from the Team Leader
 * client-side). Kept as one context/provider rather than a second sibling one, since a
 * second `createContext` in this file was observed, live, to resolve to `undefined` for
 * a page-level client component under Turbopack dev — one provider avoids relying on
 * that nesting.
 */
interface ViewerInfo {
  role: Role;
  position: StaffPosition | null;
}

const RoleContext = createContext<ViewerInfo | null>(null);

export function RoleProvider({ role, position, children }: { role: Role; position: StaffPosition | null; children: React.ReactNode }) {
  return <RoleContext.Provider value={{ role, position }}>{children}</RoleContext.Provider>;
}

export function useRole(): Role {
  const viewer = useContext(RoleContext);
  if (!viewer) throw new Error("useRole() called outside RoleProvider — every authenticated page is wrapped by AuthenticatedShell, which provides it");
  return viewer.role;
}

/** LOCK-34 — the viewer's position (null for Controller/Admin/Founder). */
export function usePosition(): StaffPosition | null {
  const viewer = useContext(RoleContext);
  if (!viewer) throw new Error("usePosition() called outside RoleProvider — every authenticated page is wrapped by AuthenticatedShell, which provides it");
  return viewer.position;
}
