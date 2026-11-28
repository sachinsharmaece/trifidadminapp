// Ported from the reference (app/(sales)/layout.tsx): the code is the reference's; only import paths differ.
import { AuthenticatedShell } from "@/ref/components/layout/AuthenticatedShell";
import { BuyerQuickSearch } from "@/ref/components/sales/BuyerQuickSearch";

export default function SalesLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthenticatedShell>
      <div className="flex min-h-full flex-col">
        <BuyerQuickSearch />
        <div className="flex-1">{children}</div>
      </div>
    </AuthenticatedShell>
  );
}
