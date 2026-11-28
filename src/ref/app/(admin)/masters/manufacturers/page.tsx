// Ported from the reference (app/(admin)/masters/manufacturers/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface Manufacturer {
  id: string;
  name: string;
}

export default function ManufacturersPage() {
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [name, setName] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  async function load() {
    const res = await fetch("/api/masters/manufacturers");
    const data = await res.json();
    setManufacturers(data.manufacturers ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/masters/manufacturers")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setManufacturers(data.manufacturers ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await apiFetch("/api/masters/manufacturers", { method: "POST", body: JSON.stringify({ name }) });
      if (!res.ok) {
        const { field, message } = await readApiError(res);
        setFieldErrors({ [field ?? "_form"]: message });
        return;
      }
      setName("");
      await load();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Manufacturers</h1>

      <form onSubmit={handleSubmit} className="mb-8 flex flex-col gap-3 rounded border border-zinc-200 p-4">
        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-700">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
          {fieldErrors.name && <p className="text-xs text-red-600">{fieldErrors.name}</p>}
        </div>
        {fieldErrors._form && <p className="text-xs text-red-600">{fieldErrors._form}</p>}
        <button
          type="submit"
          disabled={loading}
          className="self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          Add manufacturer
        </button>
      </form>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-left text-zinc-500">
            <th className="py-2">Name</th>
          </tr>
        </thead>
        <tbody>
          {manufacturers.map((m) => (
            <tr key={m.id} className="border-b border-zinc-100">
              <td className="py-2">{m.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
