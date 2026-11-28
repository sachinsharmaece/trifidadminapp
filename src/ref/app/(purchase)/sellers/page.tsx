// Ported from the reference (app/(purchase)/sellers/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/ref/next/navigation";
import Link from "@/ref/next/link";
import { DateDisplay } from "@/ref/components/forms/DateDisplay";

interface Seller {
  id: string;
  name: string;
  gstin: string;
  mobile: string;
  tehsil: { name: string; district: string; state: string };
  dispatchCutoffTime: string;
  createdAt: string;
}

export default function SellersPage() {
  const router = useRouter();
  const [sellers, setSellers] = useState<Seller[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/sellers")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setSellers(data.sellers ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-zinc-900">Sellers</h1>
        <Link href="/sellers/new" className="rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800">
          Register seller
        </Link>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-zinc-500">
            <th className="py-2">Name</th>
            <th className="py-2">Area</th>
            <th className="py-2">Mobile</th>
            <th className="py-2">Dispatch cut-off</th>
            <th className="py-2">Registered</th>
          </tr>
        </thead>
        <tbody>
          {sellers.map((s) => (
            <tr
              key={s.id}
              onClick={() => router.push(`/sellers/${s.id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") router.push(`/sellers/${s.id}`);
              }}
              className="cursor-pointer border-t border-zinc-100 hover:bg-zinc-50 active:bg-zinc-100"
            >
              <td className="py-3">{s.name}</td>
              <td className="py-3">
                {s.tehsil.name} — {s.tehsil.district}, {s.tehsil.state}
              </td>
              <td className="py-3">{s.mobile}</td>
              <td className="py-3">{s.dispatchCutoffTime}</td>
              <td className="py-3">
                <DateDisplay date={s.createdAt} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
