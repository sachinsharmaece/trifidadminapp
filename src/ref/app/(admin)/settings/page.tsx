// Ported from the reference (app/(admin)/settings/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface Setting {
  key: string;
  value: string;
}

const LABELS: Record<string, string> = {
  PAYMENT_WINDOW_HOURS: "Buyer payment window (hours)",
  MARG_TOLERANCE_PAISE: "Marg match tolerance (paise)",
  TRANSIT_OVERDUE_DAYS: "Transit overdue (days)",
  DELIVERY_WINDOW_DAYS: "Delivery window (days)",
  PAYOUT_RUN_TIMES: "Payout run times (display only)",
  B1_ARCHIVE_DAYS: "b1 (Viewing) archive after (days)",
  STAFF_HIERARCHY_ENABLED: "Staff position hierarchy (LOCK-37) — \"true\" or \"false\"",

  DORMANCY_ENABLED: "Dormant policy (LOCK-34) — \"true\" or \"false\"",
  DORMANCY_GO_LIVE_DATE: "Dormant policy go-live date (YYYY-MM-DD)",
  DORMANCY_ORDERED_DAYS: "Dormant policy — ordered-party clock (days)",
  DORMANCY_BILLING_THRESHOLD_PAISE: "Dormant policy — billing threshold (paise)",
  DORMANCY_REASON_WINDOW_DAYS: "Dormant policy — reason window (days)",
  DORMANCY_UNCALLED_CAP: "Dormant policy — uncalled cap per caller",
  DORMANCY_FIRST_CALL_WORKING_HOURS: "Dormant policy — first call due (working hours)",
  DORMANCY_LEAD_DAYS: "Dormant policy — lead/claim clock (days)",
  DORMANCY_UNCLAIMED_DAYS: "Dormant policy — Team Leader list after (days)",
  DORMANCY_BACKLOG_PER_WEEK: "Dormant policy — backlog windows opened per week",
  DORMANCY_SEASONS: "Dormant policy — seasons (reporting only, display text)",

  SKU_MATRIX_WARN_SHARE_PCT: "SKU matrix: warn when this % of SKUs are overridden",
  SKU_MATRIX_FOUNDER_MAY_APPROVE: "SKU matrix: Founder may also approve (true/false)",
  SELL_LEAD_SLA_HOURS: "Seller lead: hours to first action",

  DOCK_INSPECT_HOURS: "Dock: hours from arrival to inspection",
  DOCK_SHELF_LIFE_FLOOR_MONTHS: "Dock: shelf-life floor (months)",
  DOCK_RETURN_NOTE_DAYS: "Dock: return-note clock (days)",

  // LOCK-42A — "Executive request limit" line now gates Admin/Controller approval (there
  // is no TM-route any more); every other "→ Controller" label below is now a warning on
  // the Admin/Controller approval card, not a reroute (L42A.7) — labels reworded to match.
  CREDIT_EXEC_MAX_PAISE: "Executive request limit (₹ — above this only the TM may request; every request is approved by Admin/Controller)",
  CREDIT_INC_PCT: "Max increase per request, % (more → warning on the approval card)",
  CREDIT_INC_DAYS: "Min gap between increases, days (sooner → warning on the approval card)",
  CREDIT_REJ_WAIT_DAYS: "Wait after a rejection, days (request blocked)",
  CREDIT_REF_MAX: "Parties per reference (more → warning on the approval card)",
  CREDIT_EXEC_OVERDUE_PCT: "Executive overdue limit, % (above → a warning on his requests)",
  CREDIT_UNUSED_DAYS: "Suspend if unused, days",
  CREDIT_CHEQUE_ABOVE_PAISE: "Show security cheque/agreement field above this (₹, optional)",

  REMINDER_BEFORE_DAYS: "Before due date, days",
  REMINDER_ON_DUE: "On due date — \"true\" or \"false\"",
  REMINDER_EVERY_DAYS: "After due, repeat every (days, until paid)",
};

// FAST-ORDER (LOCK-42) L42.24 — the keys behind the two new tabs. Kept as plain string
// literals here (not imported from lib/settings.ts, which pulls in Prisma — unsafe in a
// "use client" bundle) — must be kept in sync with lib/settings.ts#CREDIT_TAB_SETTING_KEYS.
const CREDIT_CONTROL_KEYS = [
  "CREDIT_EXEC_MAX_PAISE",
  "CREDIT_INC_PCT",
  "CREDIT_INC_DAYS",
  "CREDIT_REJ_WAIT_DAYS",
  "CREDIT_REF_MAX",
  "CREDIT_EXEC_OVERDUE_PCT",
  "CREDIT_UNUSED_DAYS",
  "CREDIT_CHEQUE_ABOVE_PAISE",
];
const PAYMENT_REMINDER_KEYS = ["REMINDER_BEFORE_DAYS", "REMINDER_ON_DUE", "REMINDER_EVERY_DAYS"];
const CREDIT_TAB_KEYS = new Set([...CREDIT_CONTROL_KEYS, ...PAYMENT_REMINDER_KEYS]);

type Tab = "general" | "credit" | "reminders";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("general");

  async function load() {
    const res = await fetch("/api/masters/settings");
    const data = await res.json();
    setSettings(data.settings ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/masters/settings")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setSettings(data.settings ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function save(key: string) {
    setError(null);
    const value = drafts[key] ?? settings.find((s) => s.key === key)?.value ?? "";
    const res = await apiFetch("/api/masters/settings", { method: "PATCH", body: JSON.stringify({ key, value }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      setError(message);
      return;
    }
    await load();
  }

  // The GET route already strips CREDIT_*/REMINDER_* values for anyone but Admin/
  // Controller (L42.24) — a Founder (or any other role that can reach this page) simply
  // never receives those keys, so the tabs below are absent for them, not just disabled.
  const hasCreditTabAccess = settings.some((s) => CREDIT_TAB_KEYS.has(s.key));
  const general = settings.filter((s) => !CREDIT_TAB_KEYS.has(s.key));
  const creditControl = settings.filter((s) => CREDIT_CONTROL_KEYS.includes(s.key));
  const reminders = settings.filter((s) => PAYMENT_REMINDER_KEYS.includes(s.key));

  function Row({ s }: { s: Setting }) {
    return (
      <label className="flex flex-col gap-1 text-sm text-zinc-700">
        {LABELS[s.key] ?? s.key}
        <div className="flex gap-2">
          <input
            value={drafts[s.key] ?? s.value}
            onChange={(e) => setDrafts({ ...drafts, [s.key]: e.target.value })}
            className="flex-1 rounded border border-zinc-300 px-3 py-2 text-sm"
          />
          <button onClick={() => save(s.key)} className="rounded border border-zinc-300 px-3 py-2 text-xs">
            Save
          </button>
        </div>
      </label>
    );
  }

  return (
    <div className="mx-auto max-w-md p-8">
      <h1 className="mb-4 text-lg font-semibold text-zinc-900">Settings</h1>

      {hasCreditTabAccess && (
        <div className="mb-4 flex gap-1 border-b border-zinc-200">
          {([
            ["general", "General"],
            ["credit", "Credit control"],
            ["reminders", "Payment reminders"],
          ] as [Tab, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`-mb-px border-b-2 px-3 py-2 text-sm ${tab === key ? "border-zinc-900 font-semibold text-zinc-900" : "border-transparent text-zinc-500"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      {tab === "credit" && hasCreditTabAccess && (
        <p className="mb-3 text-xs text-zinc-500">Visible only to Admin and Controller. Every change is written to the credit log.</p>
      )}
      {tab === "reminders" && hasCreditTabAccess && (
        <p className="mb-3 text-xs text-zinc-500">WhatsApp reminders to buyers on credit bills. Visible only to Admin and Controller.</p>
      )}

      <div className="flex flex-col gap-3">
        {(tab === "general" || !hasCreditTabAccess ? general : tab === "credit" ? creditControl : reminders).map((s) => (
          <Row key={s.key} s={s} />
        ))}
      </div>
    </div>
  );
}
