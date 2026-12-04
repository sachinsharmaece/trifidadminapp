// Ported from the reference (lib/listing/houseStock.ts): the code is the reference's; only import paths differ.
/**
 * HOUSE-FIX (LOCK-42 L42.9/L42.11) — what a TriFid Stock listing can still take, and the one
 * wording used to refuse more. Pure (no database), so the server and the screens share it.
 */

/** A house listing takes orders only through auto-confirm; with it off there are no boxes to order. */
export function houseBoxesLeft(listing: { autoConfirm: boolean; autoBoxesLeft: number }): number {
  return listing.autoConfirm ? listing.autoBoxesLeft : 0;
}

export function houseShortMessage(left: number): string {
  return `TriFid Stock has only ${left} boxes left`;
}

/** The refusal to show, or null. `left` is null/undefined for anything that is not a house listing. */
export function houseShortReason(left: number | null | undefined, boxes: number | undefined): string | null {
  if (left === null || left === undefined) return null;
  if (left === 0 || (boxes !== undefined && boxes > left)) return houseShortMessage(left);
  return null;
}
