// Ported from the reference (app/dashboard/page.tsx). The session is read in the browser (useSession). Same markup.
import { AuthenticatedShell } from "@/ref/components/layout/AuthenticatedShell";
import { useSession } from "@/ref/session";

export default function DashboardPage() {
  const session = useSession().staff;

  return (
    <AuthenticatedShell>
      <div className="p-8">
        <h1 className="text-lg font-semibold text-zinc-900">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Signed in as <strong>{session?.user.role}</strong>. Use the links on the left for your area.
        </p>
      </div>
    </AuthenticatedShell>
  );
}
