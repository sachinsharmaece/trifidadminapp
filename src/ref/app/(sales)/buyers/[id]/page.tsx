// Ported from the reference (app/(sales)/buyers/[id]/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import Link from "@/ref/next/link";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { DateDisplay } from "@/ref/components/forms/DateDisplay";
import { PortalLoginPanel } from "@/ref/components/forms/PortalLoginPanel";
import { tierLabel } from "@/ref/lib/buyerTierLabels";
import { PushToPurchaseButton } from "@/ref/components/sellLeads/PushToPurchaseButton";

interface Buyer {
  id: string;
  name: string;
  personName: string;
  gstin: string | null;
  mobile: string;
  alternateMobile: string | null;
  village: string | null;
  address: string;
  tehsil: { name: string; district: string; state: string };
  tradePosition: string;
  traderFlag: boolean;
  deliveryLocation: string;
  rateTier: string;
  classified: boolean;
  createdAt: string;
}

interface Manufacturer {
  id: string;
  name: string;
}

interface Dealership {
  id: string;
  manufacturer: Manufacturer;
}

export default function BuyerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [buyer, setBuyer] = useState<Buyer | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [dealerships, setDealerships] = useState<Dealership[]>([]);
  const [allManufacturers, setAllManufacturers] = useState<Manufacturer[]>([]);
  const [dealershipError, setDealershipError] = useState<string | null>(null);
  const [addingManufacturerId, setAddingManufacturerId] = useState<string | null>(null);
  const [ownSellLeads, setOwnSellLeads] = useState<{ id: string; productText: string; status: string; rejectCode: string | null }[]>([]);

  async function loadDealerships() {
    const res = await fetch(`/api/buyers/${id}/manufacturers`);
    const data = await res.json();
    setDealerships(data.dealerships ?? []);
  }

  async function loadOwnSellLeads() {
    const res = await fetch(`/api/sell-leads?firmId=${id}`, { cache: "no-store" });
    if (!res.ok) return; // not every role can see this — fine, the button still works via POST
    const data = await res.json();
    setOwnSellLeads(data.sellLeads ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const buyerRes = await fetch(`/api/buyers/${id}`);
      if (!buyerRes.ok) {
        if (!cancelled) setNotFound(true);
        return;
      }
      const [buyerData, dealershipsData, manufacturersData] = await Promise.all([
        buyerRes.json(),
        fetch(`/api/buyers/${id}/manufacturers`).then((r) => r.json()),
        fetch("/api/masters/manufacturers").then((r) => r.json()),
      ]);
      if (cancelled) return;
      setBuyer(buyerData.buyer);
      setDealerships(dealershipsData.dealerships ?? []);
      setAllManufacturers(manufacturersData.manufacturers ?? []);
    })();
    (async () => {
      const res = await fetch(`/api/sell-leads?firmId=${id}`, { cache: "no-store" });
      if (!res.ok || cancelled) return;
      const data = await res.json();
      setOwnSellLeads(data.sellLeads ?? []);
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const dealerManufacturerIds = new Set(dealerships.map((d) => d.manufacturer.id));

  async function addDealership(manufacturerId: string) {
    setDealershipError(null);
    setAddingManufacturerId(manufacturerId);
    const res = await apiFetch(`/api/buyers/${id}/manufacturers`, {
      method: "POST",
      body: JSON.stringify({ manufacturerId }),
    });
    setAddingManufacturerId(null);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setDealershipError(message);
      return;
    }
    await loadDealerships();
  }

  if (notFound) {
    return <div className="p-8 text-sm text-zinc-500">Buyer not found.</div>;
  }
  if (!buyer) {
    return <div className="p-8 text-sm text-zinc-400">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-zinc-900">{buyer.name}</h1>
        <div className="flex items-center gap-2">
          <PushToPurchaseButton firmId={id} firmName={buyer.name} onPushed={loadOwnSellLeads} />
          <Link href={`/buyer-funnels/${id}`} className="rounded border border-zinc-300 px-3 py-2 text-sm text-zinc-700">
            Open funnel
          </Link>
        </div>
      </div>

      {ownSellLeads.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {ownSellLeads.map((l) => (
            <span key={l.id} className="rounded-full border border-zinc-300 px-3 py-1 text-xs text-zinc-700">
              {l.productText}: {l.status}
              {l.rejectCode && ` (${l.rejectCode})`}
            </span>
          ))}
        </div>
      )}

      <dl className="mb-6 grid grid-cols-[160px_1fr] gap-y-2 rounded border border-zinc-200 p-4 text-sm">
        <dt className="text-zinc-500">Contact person</dt>
        <dd>{buyer.personName}</dd>
        <dt className="text-zinc-500">GSTIN</dt>
        <dd>{buyer.gstin ?? <span className="text-zinc-400">No GSTIN (B2C)</span>}</dd>
        <dt className="text-zinc-500">Mobile</dt>
        <dd>
          {buyer.mobile}
          {buyer.alternateMobile && <span className="ml-2 text-zinc-500">alt: {buyer.alternateMobile}</span>}
        </dd>
        <dt className="text-zinc-500">Tehsil</dt>
        <dd>
          {buyer.tehsil.name} — {buyer.tehsil.district}, {buyer.tehsil.state}
        </dd>
        {buyer.village && (
          <>
            <dt className="text-zinc-500">Village</dt>
            <dd>{buyer.village}</dd>
          </>
        )}
        <dt className="text-zinc-500">Address</dt>
        <dd>{buyer.address}</dd>
        <dt className="text-zinc-500">Trade position</dt>
        <dd>{tierLabel(buyer.tradePosition)}</dd>
        <dt className="text-zinc-500">Trader</dt>
        <dd>{buyer.traderFlag ? "Yes" : "No"}</dd>
        <dt className="text-zinc-500">Rate tier</dt>
        <dd>
          {tierLabel(buyer.rateTier)} {!buyer.classified && <span className="text-xs text-amber-600">(indicative)</span>}
        </dd>
        <dt className="text-zinc-500">Delivery location</dt>
        <dd>{buyer.deliveryLocation}</dd>
        <dt className="text-zinc-500">Registered</dt>
        <dd>
          <DateDisplay date={buyer.createdAt} />
        </dd>
      </dl>

      <div className="rounded border border-zinc-200 p-4">
        <h2 className="mb-2 text-sm font-semibold text-zinc-900">Companies (dealership)</h2>
        <div className="flex flex-col divide-y divide-zinc-100">
          {allManufacturers.map((m) => {
            const assigned = dealerManufacturerIds.has(m.id);
            return (
              <label key={m.id} className="flex items-center gap-3 py-2 text-sm text-zinc-700">
                <input
                  type="checkbox"
                  checked={assigned}
                  disabled={assigned || addingManufacturerId === m.id}
                  onChange={() => !assigned && addDealership(m.id)}
                  className="h-5 w-5"
                />
                {m.name}
              </label>
            );
          })}
          {allManufacturers.length === 0 && <p className="py-2 text-sm text-zinc-400">No manufacturers set up yet.</p>}
        </div>
        {dealershipError && <p className="mt-1 text-xs text-red-600">{dealershipError}</p>}
      </div>

      <div className="mt-4">
        <PortalLoginPanel partyType="BUYER" partyId={id} defaultMobile={buyer.mobile} />
      </div>
    </div>
  );
}
