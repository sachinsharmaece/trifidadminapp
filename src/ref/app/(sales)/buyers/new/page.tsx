// Ported from the reference (app/(sales)/buyers/new/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/ref/next/navigation";
import Link from "@/ref/next/link";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { tierLabel } from "@/ref/lib/buyerTierLabels";

interface Tehsil {
  id: string;
  name: string;
  district: string;
  state: string;
}
interface Manufacturer {
  id: string;
  name: string;
}

const EMPTY = {
  name: "",
  personName: "",
  gstin: "",
  mobile: "",
  alternateMobile: "",
  tehsilId: "",
  village: "",
  address: "",
  tradePosition: "RETAILER",
  traderFlag: false,
  deliveryLocation: "",
};

export default function NewBuyerPage() {
  const router = useRouter();
  const [tehsils, setTehsils] = useState<Tehsil[]>([]);
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [selectedManufacturerIds, setSelectedManufacturerIds] = useState<Set<string>>(new Set());
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [duplicateLink, setDuplicateLink] = useState<{ id: string; name: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetch("/api/masters/tehsils").then((res) => res.json()), fetch("/api/masters/manufacturers").then((res) => res.json())]).then(
      ([tehsilData, manufacturerData]) => {
        if (!cancelled) {
          setTehsils(tehsilData.tehsils ?? []);
          setManufacturers(manufacturerData.manufacturers ?? []);
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleManufacturer(id: string) {
    setSelectedManufacturerIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const derivedTier = form.traderFlag ? "TRADER" : form.tradePosition;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setDuplicateLink(null);
    setLoading(true);
    try {
      const res = await apiFetch("/api/buyers", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          gstin: form.gstin || undefined,
          alternateMobile: form.alternateMobile || undefined,
          village: form.village || undefined,
          manufacturerIds: Array.from(selectedManufacturerIds),
        }),
      });
      if (!res.ok) {
        const { field, message, meta } = await readApiError(res);
        setFieldErrors({ [field ?? "_form"]: message });
        if (meta?.existingBuyerId) {
          setDuplicateLink({ id: String(meta.existingBuyerId), name: String(meta.existingBuyerName) });
        }
        return;
      }
      router.push("/buyers");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Register buyer</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded border border-zinc-200 p-4">
        <Field label="Firm name">
          <input
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            required
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Person name" error={fieldErrors.personName}>
          <input
            value={form.personName}
            onChange={(e) => set("personName", e.target.value)}
            required
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Mobile" error={fieldErrors.mobile}>
          <input
            value={form.mobile}
            onChange={(e) => set("mobile", e.target.value)}
            required
            maxLength={10}
            inputMode="numeric"
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
          {duplicateLink && fieldErrors.mobile && (
            <Link href={`/buyers/${duplicateLink.id}`} className="text-xs text-zinc-500 underline">
              View {duplicateLink.name}
            </Link>
          )}
        </Field>
        <Field label="Alternate mobile (optional)" error={fieldErrors.alternateMobile}>
          <input
            value={form.alternateMobile}
            onChange={(e) => set("alternateMobile", e.target.value)}
            maxLength={10}
            inputMode="numeric"
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="GSTIN (optional for a B2C buyer)" error={fieldErrors.gstin}>
          <input
            value={form.gstin}
            onChange={(e) => set("gstin", e.target.value.toUpperCase())}
            maxLength={15}
            className="rounded border border-zinc-300 px-3 py-2 text-sm uppercase"
          />
          {duplicateLink && fieldErrors.gstin && (
            <Link href={`/buyers/${duplicateLink.id}`} className="text-xs text-zinc-500 underline">
              View {duplicateLink.name}
            </Link>
          )}
        </Field>
        <Field label="Tehsil">
          <select
            value={form.tehsilId}
            onChange={(e) => set("tehsilId", e.target.value)}
            required
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          >
            <option value="">Select…</option>
            {tehsils.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} — {t.district}, {t.state}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Village (optional, if inside the tehsil)">
          <input
            value={form.village}
            onChange={(e) => set("village", e.target.value)}
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Address" error={fieldErrors.address}>
          <textarea
            value={form.address}
            onChange={(e) => set("address", e.target.value)}
            required
            rows={2}
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Trade position">
          <select
            value={form.tradePosition}
            onChange={(e) => set("tradePosition", e.target.value)}
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          >
            <option value="DISTRIBUTOR">Distributor</option>
            <option value="WHOLESALER">Dealer</option>
            <option value="RETAILER">Retailer</option>
          </select>
        </Field>
        <label className="flex items-center gap-2 text-sm text-zinc-700">
          <input type="checkbox" checked={form.traderFlag} onChange={(e) => set("traderFlag", e.target.checked)} />
          Trader (overrides trade position for rate tier)
        </label>
        <p className="text-xs text-zinc-500">
          Rate tier (derived): <strong>{tierLabel(derivedTier)}</strong>
        </p>
        <Field label="Delivery location">
          <input
            value={form.deliveryLocation}
            onChange={(e) => set("deliveryLocation", e.target.value)}
            required
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>

        <div className="flex flex-col gap-2">
          <label className="text-sm text-zinc-700">Dealership companies</label>
          <div className="flex flex-col gap-2 rounded border border-zinc-200 p-3">
            {manufacturers.map((m) => (
              <label key={m.id} className="flex items-center gap-2 text-sm text-zinc-700">
                <input type="checkbox" checked={selectedManufacturerIds.has(m.id)} onChange={() => toggleManufacturer(m.id)} className="h-5 w-5" />
                {m.name}
              </label>
            ))}
            {manufacturers.length === 0 && <p className="text-sm text-zinc-400">No manufacturers set up yet.</p>}
          </div>
        </div>

        {fieldErrors._form && <p className="text-xs text-red-600">{fieldErrors._form}</p>}

        <button
          type="submit"
          disabled={loading}
          className="self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          Register buyer
        </button>
      </form>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm text-zinc-700">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
