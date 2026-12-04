// Ported from the reference (components/logistics/Card.tsx): the code is the reference's; only import paths differ.
export function Card({ children, highlight }: { children: React.ReactNode; highlight?: boolean }) {
  return <div className={`mb-3 flex flex-col gap-2 rounded-xl border bg-white p-3 ${highlight ? "border-blue-400 border-2" : "border-zinc-200"}`}>{children}</div>;
}

export function Pill({ children, tone = "mu" }: { children: React.ReactNode; tone?: "mu" | "ok" | "warn" | "bad" | "info" }) {
  const tones: Record<string, string> = {
    mu: "bg-zinc-100 text-zinc-600",
    ok: "bg-emerald-50 text-emerald-700",
    warn: "bg-amber-50 text-amber-800",
    bad: "bg-red-50 text-red-700",
    info: "bg-blue-50 text-blue-700",
  };
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${tones[tone]}`}>{children}</span>;
}
