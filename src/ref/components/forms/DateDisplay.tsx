// Ported from the reference (components/forms/DateDisplay.tsx): the code is the reference's; only import paths differ.
import { formatDDMMYYYYIST, formatDDMMYYYYHHmmIST } from "@/ref/lib/dates";

/** Renders a date as DD/MM/YYYY IST — never a raw UTC string. */
export function DateDisplay({ date, withTime = false }: { date: Date | string; withTime?: boolean }) {
  const d = typeof date === "string" ? new Date(date) : date;
  return <span>{withTime ? formatDDMMYYYYHHmmIST(d) : formatDDMMYYYYIST(d)}</span>;
}
