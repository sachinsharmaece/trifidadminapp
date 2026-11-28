// Ported from the reference (app/(controller)/layout.tsx): the code is the reference's; only import paths differ.
import { AuthenticatedShell } from "@/ref/components/layout/AuthenticatedShell";

export default function ControllerLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticatedShell>{children}</AuthenticatedShell>;
}
