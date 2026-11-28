// Ported from the reference (app/(admin)/masters/staff/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { NamePicker, type NamePickerOption } from "@/ref/components/forms/NamePicker";

interface Staff {
  id: string;
  name: string;
  email: string;
  role: string;
  position: string | null;
  reportsToId: string | null;
  reportsTo: { id: string; name: string } | null;
  workingAreaId: string | null;
  workingArea: { id: string; name: string; district: string; state: string } | null;
  mustChangePassword: boolean;
  receivingLeads: boolean;
}

interface Tehsil {
  id: string;
  name: string;
  district: string;
  state: string;
}

const ROLES = ["SALES", "PURCHASE", "ACCOUNTS", "LOGISTICS", "ADMIN", "CONTROLLER", "FOUNDER"] as const;

// LOCK-37 §4.2 — the ladder is hardcoded per department, matching lib/staffHierarchy/positions.ts.
const POSITIONS_BY_ROLE: Record<string, { value: string; label: string }[]> = {
  SALES: [
    { value: "JR_SALES_EXECUTIVE", label: "Jr Sales Executive" },
    { value: "SR_SALES_EXECUTIVE", label: "Sr. Sales Executive" },
    { value: "TM", label: "TM" },
  ],
  PURCHASE: [
    { value: "JR_PURCHASE_EXECUTIVE", label: "Jr Purchase Executive" },
    { value: "SR_PURCHASE_EXECUTIVE", label: "Sr. Purchase Executive" },
    { value: "TM_PURCHASE", label: "TM Purchase" },
  ],
  ACCOUNTS: [
    { value: "JR_ACCOUNTANT", label: "Jr Accountant" },
    { value: "ACCOUNTANT", label: "Accountant" },
  ],
  LOGISTICS: [
    { value: "FIELD_EXECUTIVE", label: "Field Executive" },
    { value: "LOGISTICS_HEAD", label: "Logistics Head" },
  ],
};

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [tehsils, setTehsils] = useState<Tehsil[]>([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<string>("SALES");
  const [position, setPosition] = useState("");
  const [reportsToId, setReportsToId] = useState<string | undefined>(undefined);
  const [workingAreaId, setWorkingAreaId] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  async function load() {
    const [staffRes, tehsilRes] = await Promise.all([fetch("/api/admin/staff").then((r) => r.json()), fetch("/api/masters/tehsils").then((r) => r.json())]);
    setStaff(staffRes.staff ?? []);
    setTehsils(tehsilRes.tehsils ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetch("/api/admin/staff").then((r) => r.json()), fetch("/api/masters/tehsils").then((r) => r.json())]).then(([staffRes, tehsilRes]) => {
      if (cancelled) return;
      setStaff(staffRes.staff ?? []);
      setTehsils(tehsilRes.tehsils ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const positionOptions = POSITIONS_BY_ROLE[role] ?? [];
  const managerOptions: NamePickerOption[] = staff
    .filter((s) => s.position && POSITIONS_BY_ROLE[role]?.some((p) => p.value === s.position))
    .map((s) => ({ id: s.id, label: s.name, sublabel: s.position ?? undefined }));

  function resetForm() {
    setName("");
    setEmail("");
    setPosition("");
    setReportsToId(undefined);
    setWorkingAreaId("");
    setPassword("");
  }

  async function toggleReceivingLeads(staffId: string, on: boolean) {
    await apiFetch(`/api/admin/staff/${staffId}/receiving-leads`, { method: "PATCH", body: JSON.stringify({ on }) });
    await load();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await apiFetch("/api/admin/staff", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          role,
          position: position || undefined,
          reportsToId: reportsToId || undefined,
          workingAreaId: workingAreaId || undefined,
          password,
        }),
      });
      if (!res.ok) {
        const { field, message } = await readApiError(res);
        setFieldErrors({ [field ?? "_form"]: message });
        return;
      }
      resetForm();
      await load();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Staff</h1>

      <form onSubmit={handleSubmit} className="mb-8 flex flex-col gap-3 rounded border border-zinc-200 p-4">
        <label className="flex flex-col gap-1 text-sm text-zinc-700">
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm" />
        </label>
        <label className="flex flex-col gap-1 text-sm text-zinc-700">
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm" />
          {fieldErrors.email && <p className="text-xs text-red-600">{fieldErrors.email}</p>}
        </label>
        <label className="flex flex-col gap-1 text-sm text-zinc-700">
          Role
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPosition("");
              setReportsToId(undefined);
            }}
            className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
        {positionOptions.length > 0 && (
          <>
            <label className="flex flex-col gap-1 text-sm text-zinc-700">
              Position
              <select value={position} onChange={(e) => setPosition(e.target.value)} className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm">
                <option value="">Select…</option>
                {positionOptions.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              {fieldErrors.position && <p className="text-xs text-red-600">{fieldErrors.position}</p>}
            </label>
            <label className="flex flex-col gap-1 text-sm text-zinc-700">
              Reports to (same department, a more senior tier)
              <NamePicker options={managerOptions} value={reportsToId} onChange={setReportsToId} placeholder="Search staff by name…" />
              {fieldErrors.reportsToId && <p className="text-xs text-red-600">{fieldErrors.reportsToId}</p>}
            </label>
            <label className="flex flex-col gap-1 text-sm text-zinc-700">
              Working area (optional)
              <select value={workingAreaId} onChange={(e) => setWorkingAreaId(e.target.value)} className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm">
                <option value="">None</option>
                {tehsils.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} — {t.district}, {t.state}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
        <label className="flex flex-col gap-1 text-sm text-zinc-700">
          Initial password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className="min-h-11 rounded border border-zinc-300 px-3 py-2 text-base sm:text-sm" />
          {fieldErrors.password && <p className="text-xs text-red-600">{fieldErrors.password}</p>}
          <span className="text-xs text-zinc-400">The staff member will be asked to change this on first login.</span>
        </label>
        {fieldErrors._form && <p className="text-xs text-red-600">{fieldErrors._form}</p>}
        <button type="submit" disabled={loading} className="min-h-11 w-full self-start rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 sm:w-auto">
          Create staff account
        </button>
      </form>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-left text-zinc-500">
            <th className="py-2">Name</th>
            <th className="py-2">Role</th>
            <th className="py-2">Position</th>
            <th className="py-2">Reports to</th>
            <th className="py-2">Receiving leads</th>
          </tr>
        </thead>
        <tbody>
          {staff.map((s) => (
            <tr key={s.id} className="border-b border-zinc-100">
              <td className="py-2">{s.name}</td>
              <td className="py-2">{s.role}</td>
              <td className="py-2">{s.position ?? "—"}</td>
              <td className="py-2">{s.reportsTo?.name ?? "—"}</td>
              <td className="py-2">
                {s.role === "SALES" ? (
                  <input type="checkbox" checked={s.receivingLeads} onChange={(e) => toggleReceivingLeads(s.id, e.target.checked)} className="h-5 w-5" />
                ) : (
                  "—"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
