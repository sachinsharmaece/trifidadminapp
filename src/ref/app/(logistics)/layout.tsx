// Ported from the reference (app/(logistics)/layout.tsx): the code is the reference's; only import paths differ.
import { AuthenticatedShell } from "@/ref/components/layout/AuthenticatedShell";

export default function LogisticsLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticatedShell>{children}</AuthenticatedShell>;
}
