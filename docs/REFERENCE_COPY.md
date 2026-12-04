# The reference port (admin app side)

The admin app is an exact copy of the reference admin (`D:\trifid\trifid_reference\Admin`, read
only): same pages at the same paths, same words, buttons and Tailwind classes, same flows. Only the stack differs
(React + Vite + React Router here, Next.js there). The API side is in `trifidserverapp/docs/REFERENCE_COPY.md`.

## The reference's own pages, in `src/ref`

The app runs the reference's own UI code. `src/main.tsx` mounts `src/ref/RefApp.tsx`.

**What is copied.** The pages, layouts and components are copied file for file into `src/ref`, at the same paths
(`src/ref/app/(sales)/buyers/[id]/page.tsx`, `src/ref/components/funnel/FunnelBoard.tsx`, …). So are the browser-safe
`lib/` files they import (money, labels, popup specs, `fetchWithIdempotency`, …). Each copied file starts with a
"Ported from the reference" line; below it, the code is the reference's own. Only import paths change.

**How it is copied.** `trifidserverapp/tools/port/port-ui.py` does the copying. `gen-ui-routes.py` writes
`src/ref/routes.tsx`: every page at its URL, inside its layouts, as Next lays out the `app` folder.

**Almost no page needed changing.** Nearly every reference page is a client component that loads its data from the
API, so it runs here as it is. The few the reference renders on the server are small and kept as close as possible:

| File (src/ref)                                                                   | What changed                                                            |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `app/page.tsx`, `app/dashboard/page.tsx`                                         | read the session in the browser (`useSession`) instead of on the server |
| `components/layout/AuthenticatedShell.tsx`                                       | the same, then the same markup                                          |
| `app/login/page.tsx`, `app/change-password/page.tsx`                             | read `?error=` with `useSearchParams` instead of the server's props     |
| `app/login/actions.ts`, `app/change-password/actions.ts`, `app/logout-action.ts` | call the same server actions on the server (`/api/actions/…`)           |

Small stand-ins for Next.js:

| File (src/ref)                          | Stands in for                                                                                                                                 |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `next/link.tsx`                         | `next/link`                                                                                                                                   |
| `next/navigation.ts`                    | `next/navigation` (`useRouter`, `useParams`, `useSearchParams`, `usePathname`)                                                                |
| `next/page.tsx`                         | how Next hands a page its `params` / `searchParams` (promises the page reads with `use()`)                                                    |
| `next/actions.ts`                       | server actions called from a form                                                                                                             |
| `session.ts`                            | the session the server reads for each page: staff (`/api/auth/session`) and portal party                                                      |
| `proxy.tsx`                             | the reference's `proxy.ts` (middleware): sign-in, forced password change, which role opens which pages, portal sign-in. Same lists and rules. |
| `RefApp.tsx`, `index.html`, `fonts.css` | `app/layout.tsx`: page title, `<html>` / `<body>` classes, the Geist fonts. Also Next's 404 page.                                             |
| `client.ts`                             | the Prisma client's enums and model types (generated on the server, copied)                                                                   |

**Linting.** ESLint and Prettier skip `src/ref`, so the reference's code isn't reformatted.

## Where the port differs from the reference

Only in the plumbing; nothing a user sees.

- Pages are rendered in the browser. The few the reference renders on the server read the session from
  `GET /api/auth/session` instead (table above).
- The reference's `proxy.ts` (middleware) runs in the browser (`proxy.tsx`). The server still checks every request.
- Next's hidden server-action input is not in the forms; the actions are plain posts to `/api/actions/...`.

## The reference's tests

Two of the reference's tests check only screen code (`tests/unit/actionForm.test.ts`: every funnel popup draws;
`tests/unit/apiFetch.test.ts`: file uploads keep their own header). They are copied into `src/ref/tests` and run with
`npm test` (Vitest). All the other reference tests need the database and run in `trifidserverapp`.

## Checking a change

Before saving a change run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`, then open the page next to its
reference page.
