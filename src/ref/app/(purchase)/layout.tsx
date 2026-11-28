// Ported from the reference (app/(purchase)/layout.tsx): the code is the reference's; only import paths differ.
import { AuthenticatedShell } from "@/ref/components/layout/AuthenticatedShell";

export default function PurchaseLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticatedShell>{children}</AuthenticatedShell>;
}
