import { useMemo } from 'react';
import {
  useLocation,
  useNavigate,
  useParams as useRouterParams,
  useSearchParams as useRouterSearchParams,
} from 'react-router';
import { refreshSession } from '@/ref/session';

/**
 * Stand-in for "next/navigation" in the browser, on React Router:
 * useRouter (push / replace / back / forward / refresh / prefetch), useParams, useSearchParams, usePathname.
 * `refresh()` re-runs what Next renders on the server, which here is only the signed-in session (the shell reads it).
 */
export function useRouter() {
  const navigate = useNavigate();
  return useMemo(
    () => ({
      push: (href: string) => void navigate(href),
      replace: (href: string) => void navigate(href, { replace: true }),
      back: () => void navigate(-1),
      forward: () => void navigate(1),
      refresh: () => void refreshSession(),
      prefetch: () => undefined,
    }),
    [navigate],
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each page names its own params, as in Next
export function useParams<T extends Record<string, string | string[]> = any>(): T {
  return useRouterParams() as unknown as T;
}

/** Next's read-only URLSearchParams (React Router's hook also returns a setter, which Next's does not). */
export function useSearchParams(): URLSearchParams {
  const [params] = useRouterSearchParams();
  return params;
}

export function usePathname(): string {
  return useLocation().pathname;
}
