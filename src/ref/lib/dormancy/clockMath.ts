// Ported from the reference (lib/dormancy/clockMath.ts): the code is the reference's; only import paths differ.
/**
 * LOCK-34 — pure date/clock math, all in Asia/Kolkata (IST, fixed UTC+5:30, no DST).
 * "Day N" means N calendar days after the start date (day 0 = the start date itself).
 * No Prisma/IO here — kept pure so it's trivially unit-testable with fixed `now`.
 */

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const WORK_START_MIN = 9 * 60 + 30; // 09:30
const WORK_END_MIN = 19 * 60; // 19:00

interface IstYmd {
  year: number;
  month: number; // 1-12
  day: number;
}

function istYmd(date: Date): IstYmd {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? "0");
  return { year: get("year"), month: get("month"), day: get("day") };
}

function istMinutesOfDay(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return hour * 60 + minute;
}

/** 0 = Sunday ... 6 = Saturday, from the IST calendar date (weekday is timezone-independent
 * once you have the right y/m/d, so this reads the UTC weekday of that same y/m/d). */
function dayOfWeek(ymd: IstYmd): number {
  return new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day)).getUTCDay();
}

function nextYmd(ymd: IstYmd): IstYmd {
  const d = new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day + 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

/** Builds the UTC instant for a given IST calendar date + minutes-since-midnight. */
function fromIstYmdAndMinutes(ymd: IstYmd, minutesOfDay: number): Date {
  const utcMidnightForIstDate = Date.UTC(ymd.year, ymd.month - 1, ymd.day) - IST_OFFSET_MS;
  return new Date(utcMidnightForIstDate + minutesOfDay * 60 * 1000);
}

/** Calendar-day difference in IST (not elapsed 24h periods) — `to` minus `from`, so a
 * same IST calendar date returns 0, and dates don't need to be 24h apart to count as 1. */
export function calendarDaysBetweenIST(from: Date, to: Date): number {
  const a = istYmd(from);
  const b = istYmd(to);
  const aUtcMidnight = Date.UTC(a.year, a.month - 1, a.day);
  const bUtcMidnight = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((bUtcMidnight - aUtcMidnight) / (24 * 60 * 60 * 1000));
}

export function addCalendarDaysIST(date: Date, days: number): Date {
  const ymd = istYmd(date);
  const minutesOfDay = istMinutesOfDay(date);
  const d = new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day + days));
  return fromIstYmdAndMinutes({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }, minutesOfDay);
}

/**
 * §4.1 working hours: 09:30-19:00, Monday-Saturday; Sunday doesn't count. Returns the
 * instant `hoursNeeded` working-hours after `start`, skipping Sundays and clamping any
 * time outside 09:30-19:00 on a working day forward to the next available working minute.
 */
export function addWorkingHoursIST(start: Date, hoursNeeded: number): Date {
  let remainingMin = Math.round(hoursNeeded * 60);
  let ymd = istYmd(start);
  let minutesOfDay = istMinutesOfDay(start);

  for (let guard = 0; guard < 1000; guard++) {
    const isWorkingDay = dayOfWeek(ymd) !== 0; // Sunday = 0
    if (isWorkingDay) {
      const dayStartMin = Math.max(minutesOfDay, WORK_START_MIN);
      const availableMin = Math.max(0, WORK_END_MIN - dayStartMin);
      if (remainingMin <= availableMin) {
        return fromIstYmdAndMinutes(ymd, dayStartMin + remainingMin);
      }
      remainingMin -= availableMin;
    }
    ymd = nextYmd(ymd);
    minutesOfDay = 0;
  }
  throw new Error("addWorkingHoursIST: exceeded guard iterations");
}

export interface Bill {
  date: Date;
  netAmountPaise: number;
  id?: string;
}

/**
 * §4.2 clockStart. `bills` must already be sorted by date then id (callers own the sort,
 * since the sort key — id — is a DB concern this module has no business knowing about).
 * Returns null when there are no bills. The remainder after a restart is NOT carried.
 */
export function clockStart(bills: Bill[], thresholdPaise: number): Date | null {
  if (bills.length === 0) return null;
  let start = bills[0].date;
  let total = 0;
  for (const b of bills) {
    total += b.netAmountPaise;
    if (total >= thresholdPaise) {
      start = b.date;
      total = 0;
    }
  }
  return start;
}
