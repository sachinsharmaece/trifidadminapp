# The `reference-copy` branch (admin app side)

This branch makes the admin app an exact copy of the reference admin (`D:\trifid\trifid_reference\Admin`, read
only): same pages at the same paths, same words, buttons and Tailwind classes, same flows. Only the stack differs
(React + Vite + React Router here, Next.js there). The API side is in `trifidserverapp/docs/REFERENCE_COPY.md`.

## The port (P2 onwards): the reference's own pages, in `src/ref`

The app now runs the reference's own UI code. `src/main.tsx` mounts `src/ref/RefApp.tsx`.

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

**Still in the codebase.** The older screens (`src/app`, `src/pages`, `src/features`, `src/components`, …) are no
longer mounted. They are removed at the end of the port, once you've agreed to the deletion.

## Earlier builds (R1 to R10), being replaced by the port

The notes below describe the older screens.

### Where the copied screens lived

- `src/app/navigation.ts`: the reference sidebar (`components/layout/RoleNav.tsx`), one section per desk. Admin,
  Controller and Founder see every section; "Vehicle owners" only for a Logistics Head.
- `src/pages/ref/<desk>/`: one file per reference page (`app/(desk)/…/page.tsx`), at the reference's path in
  `src/app/router/router.tsx`.
- `src/components/ref/`: the reference's shared components (`components/forms`, `credit`, `dormancy`, `sellLeads`,
  `portal`) and `PortalLoginPanel`.
- `src/pages/portal/` + `components/ref/portal/`: the buyer and seller portals, outside the staff sign-in.
- Our older (main-branch) screens are still routed under `/old/…`, for comparison.

## How the copied pages talk to the API

- `lib/refApi.ts`: `refGet` (throws on an error) and `refSend` (returns `{ ok, data }` or
  `{ ok: false, status, code, field, message, details }`, like the reference's `readApiError`).
- `lib/refMoney.ts` and `lib/refLabels.ts`: the reference's money, date and label helpers.
- `hooks/useOnMount.ts` instead of a `useEffect` that sets state (the lint rule forbids that).
- These pages call the API directly, as the reference pages do. That is the one place this branch does not follow the
  "components never call the API" rule of `CLAUDE.md`; keep it to `pages/ref`, `pages/portal` and `components/ref`.

## Screen differences from the reference

- Not copied: the reference pages its own sidebar no longer links (Receipts, Bank book, Day close, Seller bills, Marg,
  Payouts, Accounts trade queue, the two registers, `/ledgers/buyers|sellers/:id`).
- Statements and the credit log download as CSV, not PDF.
- Upcoming payments: no "Old balance" choice; Payment: a line is paid by its UTR.
- Buyers page: with the dormant policy on, "In the book" / "Pool" tabs (the server says whether it is on through
  `GET /dormancy/me`, instead of the page reading the settings list).
- Portal dashboards: confirmations show PENDING and CONFIRMED only; a seller's PO status reads Awaiting dispatch →
  Dispatched (his own) → Bill received → Goods received → Paid.
- The portal pages check sign-in with `GET /portal/me` (the reference does it in `proxy.ts`).
- `pages/ComingSoonPage.tsx` is no longer used (every reference page is built); it can be deleted.

## Checking a change

The page-by-page browser checks used while copying ran outside this repo; they are not part of it. Before saving a
change here run `npm run typecheck`, `npm run lint` and `npm run build`, then open the page next to its reference page.
