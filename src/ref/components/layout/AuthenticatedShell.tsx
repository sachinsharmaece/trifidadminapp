// Ported from the reference (components/layout/AuthenticatedShell.tsx). The reference reads the session on the
// server; here the shell reads it from the server in the browser (useSession). Same markup.
import { Navigate } from "react-router";
import { RoleNav } from "@/ref/components/layout/RoleNav";
import { RoleProvider } from "@/ref/lib/funnel/RoleContext";
import { useSession } from "@/ref/session";

export function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const { loaded, staff: session } = useSession();
  if (!loaded) return null;
  if (!session) return <Navigate to="/login" replace />;

  return (
    <RoleProvider role={session.user.role} position={session.user.position}>
      <div className="flex h-screen flex-1">
        <RoleNav role={session.user.role} name={session.user.name ?? session.user.email ?? ""} position={session.user.position} />
        <main className="min-w-0 flex-1 overflow-y-auto bg-zinc-50 pt-14 md:pt-0">{children}</main>
      </div>
    </RoleProvider>
  );
}
