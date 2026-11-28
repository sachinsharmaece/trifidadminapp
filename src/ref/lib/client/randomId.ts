// Ported from the reference (lib/client/randomId.ts): the code is the reference's; only import paths differ.
/**
 * crypto.randomUUID() is a secure-context-only API — browsers refuse it on plain HTTP
 * origins other than localhost (e.g. staff testing over http://<lan-ip>:3100), throwing
 * "crypto.randomUUID is not a function". None of this app's client-side uses need
 * cryptographic unguessability (an idempotency key, a React list key), only uniqueness,
 * so fall back to crypto.getRandomValues (not secure-context-gated) and finally Math.random.
 */
export function randomId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"));
    return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
