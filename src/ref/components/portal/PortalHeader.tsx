// Ported from the reference (components/portal/PortalHeader.tsx): the code is the reference's; only import paths differ.
"use client";

import { useRouter } from "@/ref/next/navigation";

export function PortalHeader({ title, loginPath }: { title: string; loginPath: string }) {
  const router = useRouter();

  async function signOut() {
    await fetch("/api/portal/logout", { method: "POST" });
    router.push(loginPath);
    router.refresh();
  }

  return (
    <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3">
      <h1 className="text-sm font-semibold text-zinc-900">{title}</h1>
      <button type="button" onClick={signOut} className="min-h-11 rounded border border-zinc-300 px-3 text-xs text-zinc-600 hover:bg-zinc-50">
        Sign out
      </button>
    </div>
  );
}
