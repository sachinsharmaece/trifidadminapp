// Ported from the reference (app/(purchase)/sellers/new/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "@/ref/next/navigation";
import Link from "@/ref/next/link";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface Tehsil {
  id: string;
  name: string;
  district: string;
  state: string;
}

const EMPTY = {
  name: "",
  gstin: "",
  mobile: "",
  bankAccountNumber: "",
  ifsc: "",
  tehsilId: "",
  dispatchCutoffTime: "",
};

export default function NewSellerPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sellLeadId = searchParams.get("sellLeadId") ?? undefined;
  const [tehsils, setTehsils] = useState<Tehsil[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [duplicateLink, setDuplicateLink] = useState<{ id: string; name: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/masters/tehsils")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setTehsils(data.tehsils ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // SKU-MATRIX Part B (L39.15): "Start seller onboarding" lands here with ?sellLeadId=,
  // prefilled from the lead's own firm identity. The lead itself carries no bank details
  // (Sales/Purchase never collect those) — Purchase still fills those in by hand.
  useEffect(() => {
    if (!sellLeadId) return;
    let cancelled = false;
    apiFetch(`/api/sell-leads/${sellLeadId}/onboard`, { method: "POST", body: "{}" })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || !data.prefill) return;
        setForm((f) => ({ ...f, name: data.prefill.name, gstin: data.prefill.gstin, mobile: data.prefill.mobile, tehsilId: data.prefill.tehsilId }));
      });
    return () => {
      cancelled = true;
    };
  }, [sellLeadId]);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setDuplicateLink(null);
    setLoading(true);
    try {
      const res = await apiFetch("/api/sellers", { method: "POST", body: JSON.stringify({ ...form, sellLeadId }) });
      if (!res.ok) {
        const { field, message, meta } = await readApiError(res);
        setFieldErrors({ [field ?? "_form"]: message });
        if (meta?.existingSellerId) {
          setDuplicateLink({ id: String(meta.existingSellerId), name: String(meta.existingSellerName) });
        }
        return;
      }
      router.push("/sellers");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">{sellLeadId ? "Onboard seller from lead" : "Register seller"}</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded border border-zinc-200 p-4">
        <Field label="Name">
          <input
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            required
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="GSTIN" error={fieldErrors.gstin}>
          <input
            value={form.gstin}
            onChange={(e) => set("gstin", e.target.value.toUpperCase())}
            required
            maxLength={15}
            className="rounded border border-zinc-300 px-3 py-2 text-sm uppercase"
          />
          {duplicateLink && fieldErrors.gstin && (
            <Link href={`/sellers/${duplicateLink.id}`} className="text-xs text-zinc-500 underline">
              View {duplicateLink.name}
            </Link>
          )}
        </Field>
        <Field label="Mobile" error={fieldErrors.mobile}>
          <input
            value={form.mobile}
            onChange={(e) => set("mobile", e.target.value)}
            required
            maxLength={10}
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
          {duplicateLink && fieldErrors.mobile && (
            <Link href={`/sellers/${duplicateLink.id}`} className="text-xs text-zinc-500 underline">
              View {duplicateLink.name}
            </Link>
          )}
        </Field>
        <Field label="Bank account number">
          <input
            value={form.bankAccountNumber}
            onChange={(e) => set("bankAccountNumber", e.target.value)}
            required
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="IFSC" error={fieldErrors.ifsc}>
          <input
            value={form.ifsc}
            onChange={(e) => set("ifsc", e.target.value.toUpperCase())}
            required
            className="rounded border border-zinc-300 px-3 py-2 text-sm uppercase"
          />
        </Field>
        <Field label="Area (tehsil)">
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
        <Field label="Dispatch cut-off (HH:mm)" error={fieldErrors.dispatchCutoffTime}>
          <input
            type="time"
            value={form.dispatchCutoffTime}
            onChange={(e) => set("dispatchCutoffTime", e.target.value)}
            required
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
        </Field>

        {fieldErrors._form && <p className="text-xs text-red-600">{fieldErrors._form}</p>}

        <button
          type="submit"
          disabled={loading}
          className="self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          Register seller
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
