// Ported from the reference (lib/client/fetchWithIdempotency.ts): the code is the reference's; only import paths differ.
import { randomId } from "@/ref/lib/client/randomId";

/**
 * Shared client fetch wrapper. Every POST/PUT/PATCH in the app MUST go through this
 * (not raw `fetch`) so the Idempotency-Key header is always attached — this is the
 * client half of the fix for the known "Idempotency-Key header is required" defect,
 * which happened because individual forms called fetch directly and forgot the header.
 */
export async function apiFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers);

  if (method === "POST" || method === "PUT" || method === "PATCH") {
    if (!headers.has("Idempotency-Key")) {
      headers.set("Idempotency-Key", randomId());
    }
  }
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(url, { ...init, headers });
}
