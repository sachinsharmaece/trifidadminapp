// Ported from the reference (components/sales/BuyerQuickSearch.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/ref/next/navigation";
import { NamePicker, type NamePickerOption } from "@/ref/components/forms/NamePicker";

interface Buyer {
  id: string;
  name: string;
  tehsil: { name: string; district: string; state: string };
}

/**
 * Persistent buyer search, mounted above every Sales-desk screen (app/(sales)/layout.tsx)
 * so an incoming call can be picked up from anywhere — not just a field buried in the
 * call-screen page. Selecting a buyer jumps straight into the call screen for them.
 */
export function BuyerQuickSearch() {
  const router = useRouter();
  const [buyers, setBuyers] = useState<Buyer[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/buyers")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setBuyers(data.buyers ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const options: NamePickerOption[] = buyers.map((b) => ({
    id: b.id,
    label: b.name,
    sublabel: `${b.tehsil.name} — ${b.tehsil.district}, ${b.tehsil.state}`,
  }));

  return (
    <div className="border-b border-zinc-200 bg-white px-4 py-3">
      <div className="mx-auto max-w-3xl">
        <NamePicker
          options={options}
          value={undefined}
          onChange={(id) => {
            if (id) router.push(`/call-screen?buyerId=${id}`);
          }}
          placeholder="Search a buyer to take a call…"
        />
      </div>
    </div>
  );
}
