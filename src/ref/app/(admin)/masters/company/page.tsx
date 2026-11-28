// Ported from the reference (app/(admin)/masters/company/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface Company {
  name: string;
  gstin: string;
  address: string;
  bankAccountNumber: string;
  ifsc: string;
}

const EMPTY: Company = { name: "", gstin: "", address: "", bankAccountNumber: "", ifsc: "" };

export default function CompanyPage() {
  const [form, setForm] = useState<Company>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/masters/company")
      .then((r) => r.json())
      .then((data) => {
        if (data.company) setForm(data.company);
      });
  }, []);

  function set<K extends keyof Company>(key: K, value: Company[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await apiFetch("/api/masters/company", { method: "PUT", body: JSON.stringify(form) });
      if (!res.ok) {
        const { field, message } = await readApiError(res);
        setFieldErrors({ [field ?? "_form"]: message });
        return;
      }
      setSaved(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Company</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded border border-zinc-200 p-4">
        {(["name", "gstin", "address", "bankAccountNumber", "ifsc"] as const).map((key) => (
          <div key={key} className="flex flex-col gap-1">
            <label className="text-sm text-zinc-700 capitalize">
              {key === "ifsc" || key === "gstin" ? key.toUpperCase() : key.replace(/([A-Z])/g, " $1")}
            </label>
            <input
              value={form[key]}
              onChange={(e) => set(key, e.target.value)}
              required
              className="rounded border border-zinc-300 px-3 py-2 text-sm"
            />
            {fieldErrors[key] && <p className="text-xs text-red-600">{fieldErrors[key]}</p>}
          </div>
        ))}
        {fieldErrors._form && <p className="text-xs text-red-600">{fieldErrors._form}</p>}
        {saved && <p className="text-xs text-green-700">Saved.</p>}
        <button
          type="submit"
          disabled={loading}
          className="self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          Save
        </button>
      </form>
    </div>
  );
}
