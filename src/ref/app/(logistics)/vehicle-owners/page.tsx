// Ported from the reference (app/(logistics)/vehicle-owners/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface VehicleOwner {
  id: string;
  name: string;
  mobile: string;
  vehicleNumber: string;
  vehicleType: string;
  capacity: string | null;
  homeArea: { id: string; name: string; district: string; state: string } | null;
  status: string;
}

interface Tehsil {
  id: string;
  name: string;
  district: string;
  state: string;
}

export default function VehicleOwnersPage() {
  const [vehicleOwners, setVehicleOwners] = useState<VehicleOwner[]>([]);
  const [tehsils, setTehsils] = useState<Tehsil[]>([]);
  const [canCreate, setCanCreate] = useState(false);
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [capacity, setCapacity] = useState("");
  const [homeAreaId, setHomeAreaId] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  async function load() {
    const res = await fetch("/api/logistics/vehicle-owners");
    const data = await res.json();
    setVehicleOwners(data.vehicleOwners ?? []);
    setCanCreate(Boolean(data.canCreate));
  }

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetch("/api/logistics/vehicle-owners").then((r) => r.json()), fetch("/api/masters/tehsils").then((r) => r.json())]).then(([vehicleData, tehsilData]) => {
      if (cancelled) return;
      setVehicleOwners(vehicleData.vehicleOwners ?? []);
      setCanCreate(Boolean(vehicleData.canCreate));
      setTehsils(tehsilData.tehsils ?? []);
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
      const res = await apiFetch("/api/logistics/vehicle-owners", {
        method: "POST",
        body: JSON.stringify({ name, mobile, vehicleNumber, vehicleType, capacity: capacity || undefined, homeAreaId: homeAreaId || undefined }),
      });
      if (!res.ok) {
        const { field, message } = await readApiError(res);
        setFieldErrors({ [field ?? "_form"]: message });
        return;
      }
      setName("");
      setMobile("");
      setVehicleNumber("");
      setVehicleType("");
      setCapacity("");
      setHomeAreaId("");
      await load();
    } finally {
      setLoading(false);
    }
  }

  const filtered = search.trim()
    ? vehicleOwners.filter((v) => {
        const q = search.trim().toLowerCase();
        return (
          v.name.toLowerCase().includes(q) ||
          v.mobile.includes(q) ||
          v.vehicleNumber.toLowerCase().includes(q) ||
          v.vehicleType.toLowerCase().includes(q) ||
          (v.homeArea && `${v.homeArea.name} ${v.homeArea.district} ${v.homeArea.state}`.toLowerCase().includes(q))
        );
      })
    : vehicleOwners;

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">Vehicle owners</h1>
      <p className="mb-4 text-xs text-zinc-400">
        Not staff — no login. Pickup/drop instructions are sent outside the system (WhatsApp, phone call).
      </p>

      {canCreate ? (
        <form onSubmit={handleSubmit} className="mb-8 flex flex-col gap-3 rounded border border-zinc-200 p-4">
          <label className="flex flex-col gap-1 text-sm text-zinc-700">
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-sm text-zinc-700">
            Mobile
            <input type="tel" inputMode="numeric" value={mobile} onChange={(e) => setMobile(e.target.value)} required className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm" />
            {fieldErrors.mobile && <p className="text-xs text-red-600">{fieldErrors.mobile}</p>}
          </label>
          <label className="flex flex-col gap-1 text-sm text-zinc-700">
            Vehicle number
            <input value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} required className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-sm text-zinc-700">
            Vehicle type
            <input value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} required className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-sm text-zinc-700">
            Capacity (optional)
            <input value={capacity} onChange={(e) => setCapacity(e.target.value)} className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-sm text-zinc-700">
            Home area (optional)
            <select value={homeAreaId} onChange={(e) => setHomeAreaId(e.target.value)} className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm">
              <option value="">None</option>
              {tehsils.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.district}, {t.state}
                </option>
              ))}
            </select>
          </label>
          {fieldErrors._form && <p className="text-xs text-red-600">{fieldErrors._form}</p>}
          <button type="submit" disabled={loading} className="min-h-11 w-full self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 sm:w-auto">
            Add vehicle owner
          </button>
        </form>
      ) : (
        <p className="mb-8 text-sm text-zinc-500">Only a Logistics Head can add a vehicle owner.</p>
      )}

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name, mobile, vehicle number, or home area…"
        className="mb-3 min-h-11 w-full rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm"
      />

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-left text-zinc-500">
            <th className="py-2">Name</th>
            <th className="py-2">Mobile</th>
            <th className="py-2">Vehicle</th>
            <th className="py-2">Home area</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 && (
            <tr>
              <td colSpan={4} className="py-3 text-zinc-400">
                Nothing found.
              </td>
            </tr>
          )}
          {filtered.map((v) => (
            <tr key={v.id} className="border-b border-zinc-100">
              <td className="py-2">{v.name}</td>
              <td className="py-2">{v.mobile}</td>
              <td className="py-2">
                {v.vehicleNumber} ({v.vehicleType}
                {v.capacity ? `, ${v.capacity}` : ""})
              </td>
              <td className="py-2">{v.homeArea ? `${v.homeArea.name} — ${v.homeArea.district}, ${v.homeArea.state}` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
