// Ported from the reference (app/(purchase)/sellers/[id]/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import Link from "@/ref/next/link";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { DateDisplay } from "@/ref/components/forms/DateDisplay";
import { CurrencyInput } from "@/ref/components/forms/CurrencyInput";
import { QuantityStepper } from "@/ref/components/forms/QuantityStepper";
import { PortalLoginPanel } from "@/ref/components/forms/PortalLoginPanel";

interface Seller {
  id: string;
  name: string;
  gstin: string;
  mobile: string;
  bankAccountNumber: string;
  ifsc: string;
  tehsil: { name: string; district: string; state: string };
  dispatchCutoffTime: string;
  createdAt: string;
  // FAST-ORDER (LOCK-42) Part A/B.
  isHouse: boolean;
  tier: "NEW" | "VERIFIED" | "TRUSTED";
}

interface Manufacturer {
  id: string;
  name: string;
}

interface Dealership {
  id: string;
  manufacturer: Manufacturer;
}

interface Sku {
  id: string;
  packLabel: string;
  class: "A" | "B" | "C";
}

interface Product {
  id: string;
  name: string;
  manufacturer: Manufacturer;
  skus: Sku[];
}

interface Listing {
  id: string;
  sku: { packLabel: string; productName: string };
  rateDisplay: string;
  boxValueDisplay: string;
  quantityBoxes: number;
  status: string;
  createdAt: string;
  // FAST-ORDER (LOCK-42) Part A.
  autoConfirm: boolean;
  autoBoxesLeft: number;
  autoConfirmToggleLocked: boolean;
  sellerIsHouse: boolean;
}

const AUTO_OFF_REASONS = [
  { value: "SOLD_ELSEWHERE", label: "Sold elsewhere" },
  { value: "STOCK_SHORT", label: "Stock short" },
  { value: "RATE_CHANGING", label: "Rate changing" },
  { value: "OTHER", label: "Other" },
] as const;

// Quick-add defaults — the full /listings/new form still exposes these for ad-hoc entry.
const QUICK_ADD_DEFAULTS = {
  expiryBand: "M12_PLUS",
  moqBoxes: 1,
  provenance: "OWN_STOCK",
} as const;

export default function SellerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [seller, setSeller] = useState<Seller | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [dealerships, setDealerships] = useState<Dealership[]>([]);
  const [allManufacturers, setAllManufacturers] = useState<Manufacturer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);

  const [dealershipError, setDealershipError] = useState<string | null>(null);
  const [addingManufacturerId, setAddingManufacturerId] = useState<string | null>(null);

  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [drafts, setDrafts] = useState<Record<string, { rate: number | undefined; qty: number | undefined }>>({});
  const [skuErrors, setSkuErrors] = useState<Record<string, string>>({});
  const [skuConfirming, setSkuConfirming] = useState<Record<string, boolean>>({});

  // FAST-ORDER (LOCK-42) Part A — the auto-confirm toggle's inline edit state, per listing.
  const [autoEdit, setAutoEdit] = useState<{ listingId: string; mode: "on" | "off" } | null>(null);
  const [autoBoxes, setAutoBoxes] = useState<number | undefined>(undefined);
  const [autoOffReason, setAutoOffReason] = useState<string>("SOLD_ELSEWHERE");
  const [autoOffNote, setAutoOffNote] = useState("");
  const [autoError, setAutoError] = useState<string | null>(null);
  const [tierSaving, setTierSaving] = useState(false);
  const [tierError, setTierError] = useState<string | null>(null);

  async function loadSellerData() {
    const [dealershipsRes, listingsRes] = await Promise.all([
      fetch(`/api/sellers/${id}/manufacturers`).then((r) => r.json()),
      fetch(`/api/listings?sellerId=${id}`).then((r) => r.json()),
    ]);
    setDealerships(dealershipsRes.dealerships ?? []);
    setListings(listingsRes.listings ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const sellerRes = await fetch(`/api/sellers/${id}`);
      if (!sellerRes.ok) {
        if (!cancelled) setNotFound(true);
        return;
      }
      const [sellerData, dealershipsData, manufacturersData, productsData, listingsData] = await Promise.all([
        sellerRes.json(),
        fetch(`/api/sellers/${id}/manufacturers`).then((r) => r.json()),
        fetch("/api/masters/manufacturers").then((r) => r.json()),
        fetch("/api/masters/products").then((r) => r.json()),
        fetch(`/api/listings?sellerId=${id}`).then((r) => r.json()),
      ]);
      if (cancelled) return;
      setSeller(sellerData.seller);
      setDealerships(dealershipsData.dealerships ?? []);
      setAllManufacturers(manufacturersData.manufacturers ?? []);
      setProducts(productsData.products ?? []);
      setListings(listingsData.listings ?? []);
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const dealerManufacturerIds = new Set(dealerships.map((d) => d.manufacturer.id));

  // Group this seller's product range by company, in dealership order.
  const manufacturerGroups = dealerships.map((d) => ({
    manufacturer: d.manufacturer,
    products: products.filter((p) => p.manufacturer.id === d.manufacturer.id),
  }));

  function toggleExpanded(manufacturerId: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(manufacturerId)) next.delete(manufacturerId);
      else next.add(manufacturerId);
      return next;
    });
  }

  async function addDealership(manufacturerId: string) {
    setDealershipError(null);
    setAddingManufacturerId(manufacturerId);
    const res = await apiFetch(`/api/sellers/${id}/manufacturers`, {
      method: "POST",
      body: JSON.stringify({ manufacturerId }),
    });
    setAddingManufacturerId(null);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setDealershipError(message);
      return;
    }
    await loadSellerData();
  }

  function draftFor(skuId: string) {
    return drafts[skuId] ?? { rate: undefined, qty: undefined };
  }

  async function addToList(skuId: string, confirmed: boolean) {
    const draft = draftFor(skuId);
    setSkuErrors((e) => ({ ...e, [skuId]: "" }));
    if (draft.rate === undefined || draft.qty === undefined) {
      setSkuErrors((e) => ({ ...e, [skuId]: "Enter a rate and quantity first." }));
      return;
    }
    const res = await apiFetch("/api/listings", {
      method: "POST",
      body: JSON.stringify({
        sellerId: id,
        skuId,
        rateRupees: draft.rate,
        quantityBoxes: draft.qty,
        ...QUICK_ADD_DEFAULTS,
        confirmed,
      }),
    });
    if (!res.ok) {
      const { message, meta } = await readApiError(res);
      setSkuErrors((e) => ({ ...e, [skuId]: message }));
      setSkuConfirming((c) => ({ ...c, [skuId]: !!meta?.requiresConfirmation }));
      return;
    }
    setDrafts((d) => ({ ...d, [skuId]: { rate: undefined, qty: undefined } }));
    setSkuConfirming((c) => ({ ...c, [skuId]: false }));
    await loadSellerData();
  }

  // FAST-ORDER (LOCK-42) L42.1/L42.2/L42.3 — one toggle per listing: ON asks boxes inline
  // (1 to the listing's own stock), OFF asks a reason inline (OTHER needs a note).
  function openAutoEdit(listing: Listing) {
    setAutoError(null);
    if (listing.autoConfirm) {
      setAutoEdit({ listingId: listing.id, mode: "off" });
    } else {
      setAutoBoxes(listing.quantityBoxes);
      setAutoEdit({ listingId: listing.id, mode: "on" });
    }
  }

  async function submitAutoOn(listing: Listing) {
    setAutoError(null);
    if (!Number.isInteger(autoBoxes) || (autoBoxes as number) < 1) {
      setAutoError("Enter boxes to accept automatically (at least 1).");
      return;
    }
    const res = await apiFetch(`/api/listings/${listing.id}/auto-confirm`, { method: "POST", body: JSON.stringify({ action: "on", boxes: autoBoxes }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setAutoError(message);
      return;
    }
    setAutoEdit(null);
    await loadSellerData();
  }

  async function submitAutoOff(listing: Listing) {
    setAutoError(null);
    if (autoOffReason === "OTHER" && !autoOffNote.trim()) {
      setAutoError("A note is required when the reason is Other.");
      return;
    }
    const res = await apiFetch(`/api/listings/${listing.id}/auto-confirm`, {
      method: "POST",
      body: JSON.stringify({ action: "off", reason: autoOffReason, note: autoOffReason === "OTHER" ? autoOffNote.trim() : undefined }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setAutoError(message);
      return;
    }
    setAutoEdit(null);
    setAutoOffNote("");
    await loadSellerData();
  }

  // FAST-ORDER (LOCK-42) L42.5 — "changed manually by Purchase or Controller."
  async function changeTier(tier: Seller["tier"]) {
    setTierError(null);
    setTierSaving(true);
    const res = await apiFetch(`/api/sellers/${id}`, { method: "PATCH", body: JSON.stringify({ tier }) });
    setTierSaving(false);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setTierError(message);
      return;
    }
    const data = await res.json();
    setSeller(data.seller);
  }

  if (notFound) {
    return <div className="p-8 text-sm text-zinc-500">Seller not found.</div>;
  }
  if (!seller) {
    return <div className="p-8 text-sm text-zinc-400">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-3xl p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
          {seller.name}
          {/* FAST-ORDER (LOCK-42) L42.9 — never shown to buyers by name; this badge is
              Purchase-desk-only, same as the rest of this page. */}
          {seller.isHouse && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">TriFid Stock</span>}
        </h1>
        <Link href={`/seller-funnels/${id}`} className="rounded border border-zinc-300 px-3 py-2 text-sm text-zinc-700">
          Open funnel
        </Link>
      </div>

      <dl className="mb-6 grid grid-cols-[160px_1fr] gap-y-2 rounded border border-zinc-200 p-4 text-sm">
        <dt className="text-zinc-500">GSTIN</dt>
        <dd>{seller.gstin}</dd>
        <dt className="text-zinc-500">Mobile</dt>
        <dd>{seller.mobile}</dd>
        <dt className="text-zinc-500">Bank account</dt>
        <dd>{seller.bankAccountNumber}</dd>
        <dt className="text-zinc-500">IFSC</dt>
        <dd>{seller.ifsc}</dd>
        <dt className="text-zinc-500">Area</dt>
        <dd>
          {seller.tehsil.name} — {seller.tehsil.district}, {seller.tehsil.state}
        </dd>
        <dt className="text-zinc-500">Dispatch cut-off</dt>
        <dd>{seller.dispatchCutoffTime}</dd>
        <dt className="text-zinc-500">Registered</dt>
        <dd>
          <DateDisplay date={seller.createdAt} />
        </dd>
        {!seller.isHouse && (
          <>
            <dt className="text-zinc-500">Tier</dt>
            <dd>
              <select
                value={seller.tier}
                disabled={tierSaving}
                onChange={(e) => changeTier(e.target.value as Seller["tier"])}
                className="min-h-11 rounded border border-zinc-300 px-2 py-1 text-sm"
              >
                <option value="NEW">New</option>
                <option value="VERIFIED">Verified</option>
                <option value="TRUSTED">Trusted</option>
              </select>
              {tierError && <span className="ml-2 text-xs text-red-600">{tierError}</span>}
            </dd>
          </>
        )}
      </dl>

      {/* Companies (dealership) */}
      <div className="mb-6 rounded border border-zinc-200 p-4">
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

      {/* His products */}
      <div className="mb-6 rounded border border-zinc-200 p-4">
        <h2 className="mb-2 text-sm font-semibold text-zinc-900">His products</h2>
        {manufacturerGroups.length === 0 && (
          <p className="text-sm text-zinc-400">Assign a company above to see its product range here.</p>
        )}
        <div className="flex flex-col gap-2">
          {manufacturerGroups.map((group) => {
            const isOpen = expanded.has(group.manufacturer.id);
            const skuCount = group.products.reduce((n, p) => n + p.skus.length, 0);
            return (
              <div key={group.manufacturer.id} className="rounded border border-zinc-100">
                <button
                  type="button"
                  onClick={() => toggleExpanded(group.manufacturer.id)}
                  className="flex w-full items-center justify-between px-3 py-3 text-left"
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-zinc-900">
                    <span
                      className={`inline-block text-zinc-400 transition-transform ${isOpen ? "rotate-90" : ""}`}
                    >
                      ▶
                    </span>
                    {group.manufacturer.name}
                  </span>
                  <span className="text-xs text-zinc-400">{skuCount} product{skuCount === 1 ? "" : "s"}</span>
                </button>

                {isOpen && (
                  <div className="flex flex-col divide-y divide-zinc-100 border-t border-zinc-100 px-3">
                    {group.products.flatMap((product) =>
                      product.skus.map((sku) => {
                        const draft = draftFor(sku.id);
                        return (
                          <div key={sku.id} className="flex flex-wrap items-center gap-2 py-3">
                            <span className="min-w-[160px] flex-1 text-sm text-zinc-700">
                              {product.name} — {sku.packLabel}
                              <span className="ml-1 text-xs text-zinc-400">Class {sku.class}</span>
                            </span>
                            <CurrencyInput
                              value={draft.rate}
                              onChange={(v) => setDrafts((d) => ({ ...d, [sku.id]: { ...draft, rate: v } }))}
                            />
                            <QuantityStepper
                              value={draft.qty}
                              onChange={(v) => setDrafts((d) => ({ ...d, [sku.id]: { ...draft, qty: v } }))}
                            />
                            <button
                              type="button"
                              onClick={() => addToList(sku.id, false)}
                              className="rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
                            >
                              Add to list
                            </button>
                            {skuErrors[sku.id] && (
                              <div className="w-full text-xs text-amber-700">
                                {skuErrors[sku.id]}
                                {skuConfirming[sku.id] && (
                                  <button
                                    type="button"
                                    onClick={() => addToList(sku.id, true)}
                                    className="ml-2 rounded bg-amber-800 px-2 py-1 text-xs font-medium text-white hover:bg-amber-900"
                                  >
                                    Confirm anyway
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                    {skuCount === 0 && <p className="py-3 text-sm text-zinc-400">No SKUs set up for this company yet.</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Listings — FAST-ORDER (LOCK-42) L42.1 adds one Auto-confirm column: ON asks boxes
          inline (1 to the listing's stock), OFF asks a reason inline (OTHER needs a note).
          Disabled with a label for New-tier sellers; the house seller shows a plain badge
          (always on, no toggle needed, L42.11). */}
      <div className="rounded border border-zinc-200 p-4">
        <h2 className="mb-2 text-sm font-semibold text-zinc-900">Listings</h2>
        <div className="flex flex-col divide-y divide-zinc-100">
          {listings.map((l) => (
            <div key={l.id} className="flex flex-col gap-2 py-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span>
                  {l.sku.productName} — {l.sku.packLabel}
                </span>
                <span className="text-zinc-500">{l.quantityBoxes} boxes</span>
                <strong>{l.rateDisplay}</strong>
                <span className="text-xs text-zinc-400">{l.status}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500">Auto-confirm:</span>
                {l.sellerIsHouse ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">Always on · own stock</span>
                ) : l.autoConfirmToggleLocked ? (
                  <span className="text-xs text-zinc-400">New seller — not allowed</span>
                ) : (
                  <>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={l.autoConfirm}
                      onClick={() => openAutoEdit(l)}
                      className={`relative h-6 w-11 flex-none rounded-full transition-colors ${l.autoConfirm ? "bg-emerald-600" : "bg-zinc-300"}`}
                    >
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${l.autoConfirm ? "translate-x-5" : "translate-x-0.5"}`} />
                    </button>
                    <span className="text-xs text-zinc-600">{l.autoConfirm ? `${l.autoBoxesLeft} of ${l.quantityBoxes} boxes left` : "Off"}</span>
                  </>
                )}
              </div>

              {autoEdit?.listingId === l.id && autoEdit.mode === "on" && (
                <div className="flex flex-wrap items-center gap-2 rounded bg-zinc-50 p-2">
                  <label className="text-xs text-zinc-600">
                    Boxes to accept automatically (1–{l.quantityBoxes})
                    <input
                      type="number"
                      min={1}
                      max={l.quantityBoxes}
                      value={autoBoxes ?? ""}
                      onChange={(e) => setAutoBoxes(e.target.value ? Number(e.target.value) : undefined)}
                      className="ml-2 w-20 rounded border border-zinc-300 px-2 py-1 text-sm"
                    />
                  </label>
                  <button type="button" onClick={() => submitAutoOn(l)} className="min-h-11 rounded bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white">
                    Turn on
                  </button>
                  <button type="button" onClick={() => setAutoEdit(null)} className="min-h-11 rounded border border-zinc-300 px-3 py-1.5 text-xs">
                    Cancel
                  </button>
                  {autoError && <p className="w-full text-xs text-red-600">{autoError}</p>}
                </div>
              )}
              {autoEdit?.listingId === l.id && autoEdit.mode === "off" && (
                <div className="flex flex-wrap items-center gap-2 rounded bg-zinc-50 p-2">
                  <select value={autoOffReason} onChange={(e) => setAutoOffReason(e.target.value)} className="min-h-11 rounded border border-zinc-300 px-2 py-1 text-sm">
                    {AUTO_OFF_REASONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  {autoOffReason === "OTHER" && (
                    <input
                      value={autoOffNote}
                      onChange={(e) => setAutoOffNote(e.target.value)}
                      placeholder="Note (required)"
                      className="min-h-11 rounded border border-zinc-300 px-2 py-1 text-sm"
                    />
                  )}
                  <button type="button" onClick={() => submitAutoOff(l)} className="min-h-11 rounded bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white">
                    Turn off
                  </button>
                  <button type="button" onClick={() => setAutoEdit(null)} className="min-h-11 rounded border border-zinc-300 px-3 py-1.5 text-xs">
                    Cancel
                  </button>
                  {autoError && <p className="w-full text-xs text-red-600">{autoError}</p>}
                </div>
              )}
            </div>
          ))}
          {listings.length === 0 && <p className="py-2 text-sm text-zinc-400">No listings yet.</p>}
        </div>
      </div>

      <div className="mt-4">
        <PortalLoginPanel partyType="SELLER" partyId={id} defaultMobile={seller.mobile} />
      </div>
    </div>
  );
}
