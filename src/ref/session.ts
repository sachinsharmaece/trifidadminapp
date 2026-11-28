import { useSyncExternalStore } from 'react';
import type { Role, StaffPosition } from '@/ref/client';

/**
 * Who is signed in, read from the server: the staff session (GET /api/auth/session, as Auth.js serves it) and the
 * buyer/seller portal session (GET /api/auth/party-session). In the reference the server reads these while it
 * renders each page; here the browser reads them once and again after a sign-in or `router.refresh()`.
 */
export interface StaffSession {
  user: { id: string; email: string; name: string; role: Role; position: StaffPosition | null; mustChangePassword: boolean };
  expires: string;
}
export interface PartySession {
  partyType: 'BUYER' | 'SELLER';
  partyAccountId: string;
  buyerId?: string;
  sellerId?: string;
}
interface SessionState {
  loaded: boolean;
  staff: StaffSession | null;
  party: PartySession | null;
}

let state: SessionState = { loaded: false, staff: null, party: null };
const listeners = new Set<() => void>();
let inFlight: Promise<void> | null = null;

async function readJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { credentials: 'same-origin' });
    return res.ok ? ((await res.json()) as T | null) : null;
  } catch {
    return null;
  }
}

/** Reads both sessions again from the server. */
export function refreshSession(): Promise<void> {
  inFlight ??= (async () => {
    const [staff, party] = await Promise.all([
      readJson<StaffSession>('/api/auth/session'),
      readJson<PartySession>('/api/auth/party-session'),
    ]);
    state = { loaded: true, staff, party };
    inFlight = null;
    listeners.forEach((listener) => listener());
  })();
  return inFlight;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!state.loaded) void refreshSession();
  return () => listeners.delete(listener);
}

export function useSession(): SessionState {
  return useSyncExternalStore(subscribe, () => state);
}
