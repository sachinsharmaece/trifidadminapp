// Ported from the reference (lib/mobile.ts): the code is the reference's; only import paths differ.
/** Indian mobile numbers: exactly 10 digits (used for sellers, drivers, referees, etc). */
export function isValidMobile(mobile: string): boolean {
  return /^[0-9]{10}$/.test(mobile);
}
