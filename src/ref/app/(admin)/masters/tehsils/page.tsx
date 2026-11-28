// Ported from the reference (app/(admin)/masters/tehsils/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { INDIAN_STATES } from "@/ref/lib/indianStates";

interface Tehsil {
  id: string;
  state: string;
  district: string;
  name: string;
  pincodes: { id: string; code: string }[];
}

export default function TehsilsPage() {
  const [tehsils, setTehsils] = useState<Tehsil[]>([]);

  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [name, setName] = useState("");
  const [pincodeInputs, setPincodeInputs] = useState<string[]>([""]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const [newPincode, setNewPincode] = useState<Record<string, string>>({});
  const [pincodeErrors, setPincodeErrors] = useState<Record<string, string>>({});

  async function load() {
    const res = await fetch("/api/masters/tehsils");
    const data = await res.json();
    setTehsils(data.tehsils ?? []);
  }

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

  function updatePincodeInput(index: number, value: string) {
    setPincodeInputs((inputs) => inputs.map((p, i) => (i === index ? value : p)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setLoading(true);
    try {
      const pincodes = pincodeInputs.map((p) => p.trim()).filter(Boolean);
      const res = await apiFetch("/api/masters/tehsils", {
        method: "POST",
        body: JSON.stringify({ state, district, name, pincodes }),
      });
      if (!res.ok) {
        const { field, message } = await readApiError(res);
        setFieldErrors({ [field ?? "_form"]: message });
        return;
      }
      setState("");
      setDistrict("");
      setName("");
      setPincodeInputs([""]);
      await load();
    } finally {
      setLoading(false);
    }
  }

  async function addPincode(tehsilId: string) {
    const code = (newPincode[tehsilId] ?? "").trim();
    if (!code) return;
    setPincodeErrors((errs) => ({ ...errs, [tehsilId]: "" }));
    const res = await apiFetch(`/api/masters/tehsils/${tehsilId}/pincodes`, {
      method: "POST",
      body: JSON.stringify({ code }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setPincodeErrors((errs) => ({ ...errs, [tehsilId]: message }));
      return;
    }
    setNewPincode((p) => ({ ...p, [tehsilId]: "" }));
    await load();
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Tehsils</h1>

      <form onSubmit={handleSubmit} className="mb-8 flex flex-col gap-3 rounded border border-zinc-200 p-4">
        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-700">State</label>
          <select
            value={state}
            onChange={(e) => setState(e.target.value)}
            required
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          >
            <option value="">Select…</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {fieldErrors.state && <p className="text-xs text-red-600">{fieldErrors.state}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-700">District</label>
          <input
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            required
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
          {fieldErrors.district && <p className="text-xs text-red-600">{fieldErrors.district}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-700">Tehsil name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
          {fieldErrors.name && <p className="text-xs text-red-600">{fieldErrors.name}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-700">Pincode(s)</label>
          {pincodeInputs.map((p, i) => (
            <input
              key={i}
              value={p}
              onChange={(e) => updatePincodeInput(i, e.target.value)}
              placeholder="e.g. 452001"
              maxLength={6}
              required={i === 0}
              className="rounded border border-zinc-300 px-3 py-2 text-sm"
            />
          ))}
          <button
            type="button"
            onClick={() => setPincodeInputs((inputs) => [...inputs, ""])}
            className="self-start text-xs text-zinc-500 underline hover:text-zinc-900"
          >
            + add another pincode
          </button>
          {fieldErrors.pincodes && <p className="text-xs text-red-600">{fieldErrors.pincodes}</p>}
        </div>
        {fieldErrors._form && <p className="text-xs text-red-600">{fieldErrors._form}</p>}
        <button
          type="submit"
          disabled={loading}
          className="self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          Add tehsil
        </button>
      </form>

      <div className="flex flex-col gap-3">
        {tehsils.map((t) => (
          <div key={t.id} className="rounded border border-zinc-200 p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-900">
                {t.name} <span className="font-normal text-zinc-500">— {t.district}, {t.state}</span>
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {t.pincodes.map((p) => (
                <span key={p.id} className="rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700">
                  {p.code}
                </span>
              ))}
              <input
                value={newPincode[t.id] ?? ""}
                onChange={(e) => setNewPincode((n) => ({ ...n, [t.id]: e.target.value }))}
                placeholder="Add pincode"
                maxLength={6}
                className="w-28 rounded border border-zinc-300 px-2 py-1 text-xs"
              />
              <button
                type="button"
                onClick={() => addPincode(t.id)}
                className="text-xs text-zinc-500 underline hover:text-zinc-900"
              >
                add
              </button>
            </div>
            {pincodeErrors[t.id] && <p className="mt-1 text-xs text-red-600">{pincodeErrors[t.id]}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
