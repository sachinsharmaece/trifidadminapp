// Ported from the reference (app/(purchase)/listings/new/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/ref/next/navigation";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { NamePicker, type NamePickerOption } from "@/ref/components/forms/NamePicker";
import { CurrencyInput } from "@/ref/components/forms/CurrencyInput";
import { NumberInput } from "@/ref/components/forms/NumberInput";
import { QuantityStepper } from "@/ref/components/forms/QuantityStepper";
import {
  rupeesToPaise,
  computeBoxValuePaise,
  computeLandingRatePaisePerBaseUnit,
  formatPaiseAsINR,
} from "@/ref/lib/money";

interface Seller {
  id: string;
  name: string;
  tehsil: { name: string; district: string; state: string };
}

interface Sku {
  id: string;
  packLabel: string;
  unitsPerBox: number;
  class: string;
  baseUnitsPerBox: number;
  product: { name: string };
}

export default function NewListingPage() {
  const router = useRouter();
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [skus, setSkus] = useState<Sku[]>([]);

  const [sellerId, setSellerId] = useState<string | undefined>(undefined);
  const [skuId, setSkuId] = useState("");
  const [rateType, setRateType] = useState<"FOR" | "EX">("FOR");
  const [rateRupees, setRateRupees] = useState<number | undefined>(undefined);
  const [exRateRupees, setExRateRupees] = useState<number | undefined>(undefined);
  const [colRupeesPerBox, setColRupeesPerBox] = useState<number | undefined>(undefined);
  const [expiryBand, setExpiryBand] = useState("M12_PLUS");
  const [moqBoxes, setMoqBoxes] = useState<number | undefined>(1);
  const [provenance, setProvenance] = useState("OWN_STOCK");
  const [quantityBoxes, setQuantityBoxes] = useState<number | undefined>(undefined);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmPrompt, setConfirmPrompt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetch("/api/sellers").then((r) => r.json()), fetch("/api/masters/skus").then((r) => r.json())]).then(
      ([sellersData, skusData]) => {
        if (cancelled) return;
        setSellers(sellersData.sellers ?? []);
        setSkus(skusData.skus ?? []);
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const sellerOptions: NamePickerOption[] = sellers.map((s) => ({
    id: s.id,
    label: s.name,
    sublabel: `${s.tehsil.name} — ${s.tehsil.district}, ${s.tehsil.state}`,
  }));

  const selectedSku = skus.find((s) => s.id === skuId);
  const landingRatePaise =
    selectedSku && exRateRupees !== undefined && colRupeesPerBox !== undefined
      ? computeLandingRatePaisePerBaseUnit(rupeesToPaise(exRateRupees), rupeesToPaise(colRupeesPerBox), selectedSku.baseUnitsPerBox)
      : undefined;
  const ratePaise = rateType === "EX" ? landingRatePaise : rateRupees !== undefined ? rupeesToPaise(rateRupees) : undefined;
  const boxValueDisplay =
    selectedSku && ratePaise !== undefined
      ? formatPaiseAsINR(computeBoxValuePaise(ratePaise, selectedSku.baseUnitsPerBox))
      : null;
  // L38.6 — the full conversion, shown wherever money is calculated.
  const readBack =
    selectedSku && ratePaise !== undefined
      ? `${formatPaiseAsINR(ratePaise)} per unit × ${selectedSku.baseUnitsPerBox} units per box = ${boxValueDisplay} per box`
      : null;

  function resetForm() {
    setSellerId(undefined);
    setSkuId("");
    setRateType("FOR");
    setRateRupees(undefined);
    setExRateRupees(undefined);
    setColRupeesPerBox(undefined);
    setExpiryBand("M12_PLUS");
    setMoqBoxes(1);
    setProvenance("OWN_STOCK");
    setQuantityBoxes(undefined);
    setConfirmPrompt(null);
  }

  async function submit(confirmed: boolean) {
    setFieldErrors({});
    setSuccessMessage(null);
    setLoading(true);
    const createdLabel = selectedSku ? `${selectedSku.product.name} — ${selectedSku.packLabel}` : "Listing";
    try {
      const res = await apiFetch("/api/listings", {
        method: "POST",
        body: JSON.stringify({
          sellerId,
          skuId,
          rateType,
          rateRupees: rateType === "FOR" ? rateRupees : undefined,
          exRateRupees: rateType === "EX" ? exRateRupees : undefined,
          colRupeesPerBox: rateType === "EX" ? colRupeesPerBox : undefined,
          expiryBand,
          moqBoxes,
          provenance,
          quantityBoxes,
          confirmed,
        }),
      });
      if (!res.ok) {
        const { field, message, meta } = await readApiError(res);
        if (meta?.requiresConfirmation) {
          setConfirmPrompt(message);
          return;
        }
        setFieldErrors({ [field ?? "_form"]: message });
        return;
      }
      resetForm();
      setSuccessMessage(`${createdLabel} listed.`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const rateFilled = rateType === "FOR" ? rateRupees !== undefined : exRateRupees !== undefined && colRupeesPerBox !== undefined;
    if (!sellerId || !skuId || !rateFilled || quantityBoxes === undefined || !moqBoxes) {
      setFieldErrors({ _form: "Fill in every field before submitting." });
      return;
    }
    await submit(false);
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">New listing</h1>
      <p className="mb-4 text-xs text-zinc-400">
        Every listing is visible all-India by default. For the usual flow, open a seller&rsquo;s page and use
        &ldquo;His products&rdquo; instead — this form is for an ad-hoc entry.
      </p>

      {successMessage && <p className="mb-4 rounded bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{successMessage}</p>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded border border-zinc-200 p-4">
        <Field label="Seller">
          <NamePicker options={sellerOptions} value={sellerId} onChange={setSellerId} placeholder="Search sellers…" />
        </Field>

        <Field label="Product / SKU">
          <select value={skuId} onChange={(e) => setSkuId(e.target.value)} required className="rounded border border-zinc-300 px-3 py-2 text-sm">
            <option value="">Select…</option>
            {skus.map((s) => (
              <option key={s.id} value={s.id}>
                {s.product.name} — {s.packLabel} (Class {s.class})
              </option>
            ))}
          </select>
        </Field>

        <div className="flex flex-col gap-2">
          <div className="inline-flex self-start overflow-hidden rounded border border-zinc-300">
            <button
              type="button"
              aria-pressed={rateType === "FOR"}
              onClick={() => setRateType("FOR")}
              className={`px-3 py-1.5 text-xs font-semibold ${rateType === "FOR" ? "bg-zinc-900 text-white" : "bg-white text-zinc-600"}`}
            >
              FOR Indore
            </button>
            <button
              type="button"
              aria-pressed={rateType === "EX"}
              onClick={() => setRateType("EX")}
              className={`px-3 py-1.5 text-xs font-semibold ${rateType === "EX" ? "bg-zinc-900 text-white" : "bg-white text-zinc-600"}`}
            >
              Ex-rate
            </button>
          </div>

          {rateType === "FOR" ? (
            <Field label="Rate (₹ per unit)" error={fieldErrors.rateRupees}>
              <CurrencyInput value={rateRupees} onChange={setRateRupees} required />
            </Field>
          ) : (
            <>
              <Field label="Ex rate (₹ per unit)" error={fieldErrors.exRateRupees}>
                <CurrencyInput value={exRateRupees} onChange={setExRateRupees} required />
              </Field>
              <Field label="COL (₹ per box)" error={fieldErrors.colRupeesPerBox}>
                <CurrencyInput value={colRupeesPerBox} onChange={setColRupeesPerBox} required />
              </Field>
              <div className="rounded border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm">
                Landing rate per unit:{" "}
                <strong className="tabular-nums">{landingRatePaise !== undefined ? `${formatPaiseAsINR(landingRatePaise)} per unit` : "—"}</strong>
              </div>
            </>
          )}
        </div>

        {readBack && (
          <div className="calc rounded border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-700">{readBack}</div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Field label="Expiry band">
            <select value={expiryBand} onChange={(e) => setExpiryBand(e.target.value)} className="rounded border border-zinc-300 px-3 py-2 text-sm">
              <option value="M6_TO_9">6–9 months</option>
              <option value="M9_TO_12">9–12 months</option>
              <option value="M12_PLUS">12+ months</option>
            </select>
          </Field>
          <Field label="MOQ (boxes)">
            <QuantityStepper value={moqBoxes} onChange={setMoqBoxes} />
          </Field>
          <Field label="Provenance">
            <select value={provenance} onChange={(e) => setProvenance(e.target.value)} className="rounded border border-zinc-300 px-3 py-2 text-sm">
              <option value="OWN_STOCK">Own stock</option>
              <option value="SOURCED">Company billing</option>
            </select>
          </Field>
        </div>

        <Field label="Quantity (boxes)">
          <NumberInput value={quantityBoxes} onChange={setQuantityBoxes} min={1} step={1} required />
        </Field>

        {fieldErrors._form && <p className="text-xs text-red-600">{fieldErrors._form}</p>}

        {confirmPrompt && (
          <div className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            <p>{confirmPrompt}</p>
            <button
              type="button"
              onClick={() => submit(true)}
              className="mt-2 rounded bg-amber-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-900"
            >
              Confirm and submit anyway
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          Create listing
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
