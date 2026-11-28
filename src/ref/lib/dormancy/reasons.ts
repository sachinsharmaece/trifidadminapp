// Ported from the reference (lib/dormancy/reasons.ts): the code is the reference's; only import paths differ.
import type { CallOutcome } from "@/ref/client";

/**
 * LOCK-34 §4.4 — the 8 release-reason keys, reusing `CallOutcome` (see
 * docs/lock-34/PLAN.md §2 for the full mapping/decision). Excludes `WANTS_IT` ("placed an
 * order") and the two general call-outcomes that don't correspond to any release reason
 * (`QUOTED`, `NOT_INTERESTED`) — those stay valid for logging a call, just not offered
 * here.
 */
export const RELEASE_REASONS: { value: CallOutcome; label: string }[] = [
  { value: "ASKED_FOR_RATE", label: "Asked for a rate" },
  { value: "NO_STOCK", label: "Wants something we don't have" },
  { value: "PRICE_OBJECTION", label: "Rate too high" },
  { value: "ALREADY_HOLDS_STOCK", label: "Already holds stock" },
  { value: "BUYS_DIRECT", label: "Buys direct from the company" },
  { value: "CALLBACK_LATER", label: "Not now, call later" },
  { value: "NO_ANSWER", label: "No answer" },
  { value: "WRONG_NUMBER", label: "Wrong number" },
];

export const RELEASE_REASON_VALUES = RELEASE_REASONS.map((r) => r.value);

export function releaseReasonLabel(reason: string | null): string {
  if (!reason) return "owner did not diagnose";
  return RELEASE_REASONS.find((r) => r.value === reason)?.label ?? reason;
}
