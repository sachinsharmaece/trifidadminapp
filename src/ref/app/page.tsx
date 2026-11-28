// Ported from the reference (app/page.tsx): "/" goes to the dashboard when signed in, else to sign-in.
import { Navigate } from "react-router";
import { useSession } from "@/ref/session";

export default function Home() {
  const { loaded, staff: session } = useSession();
  if (!loaded) return null;
  return <Navigate to={session ? "/dashboard" : "/login"} replace />;
}
