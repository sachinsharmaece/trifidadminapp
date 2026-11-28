// Ported from the reference (app/(admin)/masters/technicals/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface Technical {
  id: string;
  name: string;
  description: string | null;
}

export default function TechnicalsPage() {
  const [technicals, setTechnicals] = useState<Technical[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  async function load() {
    const res = await fetch("/api/masters/technicals");
    const data = await res.json();
    setTechnicals(data.technicals ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/masters/technicals")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setTechnicals(data.technicals ?? []);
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
      const res = await apiFetch("/api/masters/technicals", {
        method: "POST",
        body: JSON.stringify({ name, description: description || undefined }),
      });
      if (!res.ok) {
        const { field, message } = await readApiError(res);
        setFieldErrors({ [field ?? "_form"]: message });
        return;
      }
      setName("");
      setDescription("");
      await load();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Technicals</h1>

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
        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-700">Description (optional)</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Azadirachtin 0.03% EC"
            className="rounded border border-zinc-300 px-3 py-2 text-sm"
          />
        </div>
        {fieldErrors._form && <p className="text-xs text-red-600">{fieldErrors._form}</p>}
        <button
          type="submit"
          disabled={loading}
          className="self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          Add technical
        </button>
      </form>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-left text-zinc-500">
            <th className="py-2">Name</th>
            <th className="py-2">Description</th>
          </tr>
        </thead>
        <tbody>
          {technicals.map((t) => (
            <tr key={t.id} className="border-b border-zinc-100">
              <td className="py-2">{t.name}</td>
              <td className="py-2 text-zinc-500">{t.description ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
