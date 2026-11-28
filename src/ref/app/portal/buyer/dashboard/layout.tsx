// Ported from the reference (app/portal/buyer/dashboard/layout.tsx): the code is the reference's; only import paths differ.
import { PortalHeader } from "@/ref/components/portal/PortalHeader";

export default function BuyerPortalDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <PortalHeader title="TriFid — Buyer Portal" loginPath="/portal/buyer/login" />
      <main className="flex-1">{children}</main>
    </div>
  );
}
