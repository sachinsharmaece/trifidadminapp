// Ported from the reference (app/portal/seller/dashboard/layout.tsx): the code is the reference's; only import paths differ.
import { PortalHeader } from "@/ref/components/portal/PortalHeader";

export default function SellerPortalDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <PortalHeader title="TriFid — Seller Portal" loginPath="/portal/seller/login" />
      <main className="flex-1">{children}</main>
    </div>
  );
}
