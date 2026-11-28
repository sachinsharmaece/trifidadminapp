// Ported from the reference (lib/dates.ts): the code is the reference's; only import paths differ.
const IST_TIME_ZONE = "Asia/Kolkata";

/** Formats a date as DD/MM/YYYY in IST. Never show a raw UTC ISO string to staff. */
export function formatDDMMYYYYIST(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: IST_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(date);

  const day = parts.find((p) => p.type === "day")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  return `${day}/${month}/${year}`;
}

/** Formats a date as DD/MM/YYYY HH:mm in IST. */
export function formatDDMMYYYYHHmmIST(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: IST_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("day")}/${get("month")}/${get("year")} ${get("hour")}:${get("minute")}`;
}

/**
 * Formats a countdown/overdue duration from now to `deadline`, never showing a negative
 * number (known defect: "chase in -175.1h"). Past deadlines read "overdue by Xh".
 */
export function formatWindowStatus(deadline: Date, now: Date = new Date()): { overdue: boolean; label: string } {
  const diffMs = deadline.getTime() - now.getTime();
  const hours = Math.abs(diffMs) / (1000 * 60 * 60);
  const roundedHours = Math.round(hours * 10) / 10;

  if (diffMs < 0) {
    return { overdue: true, label: `overdue by ${roundedHours}h` };
  }
  return { overdue: false, label: `${roundedHours}h remaining` };
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * FUNNEL-POPUP-FIX §3 — the one place every funnel row/popup formats a trade's expiry:
 * a "YYYY-MM" month string as "Jun 2028"; otherwise the listing's expiry band in words
 * ("6 to 9 months") when one is known; otherwise "Not given yet". Never raw text like
 * "2028-06" on screen.
 */
export function formatExpiry(expiryMonth: string | null | undefined, expiryBandLabel: string | null | undefined): string {
  if (expiryMonth) {
    const match = /^(\d{4})-(\d{2})$/.exec(expiryMonth);
    if (match) {
      const year = match[1];
      const monthIndex = Number(match[2]) - 1;
      if (monthIndex >= 0 && monthIndex < 12) {
        return `${MONTH_LABELS[monthIndex]} ${year}`;
      }
    }
    return expiryMonth;
  }
  if (expiryBandLabel) return expiryBandLabel;
  return "Not given yet";
}

/**
 * FUNNEL-DASHBOARD's §2 SLA row format: "Xh Ym left" (amber under 4h), "overdue Xh Ym"
 * (red), or "Xd Yh" once a full day out. Calendar hours, never negative on screen.
 */
export function formatSlaCountdown(dueAt: Date, now: Date = new Date()): { overdue: boolean; amber: boolean; label: string } {
  const diffMs = dueAt.getTime() - now.getTime();
  const overdue = diffMs < 0;
  const absMs = Math.abs(diffMs);
  const totalMinutes = Math.floor(absMs / (60 * 1000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  const label = days > 0 ? `${days}d ${hours}h` : `${hours}h ${minutes}m`;

  return {
    overdue,
    amber: !overdue && days === 0 && hours < 4,
    label: overdue ? `overdue ${label}` : `${label} left`,
  };
}
