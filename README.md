# trifidadminapp

The TriFid staff web app and the buyer and seller portals: React 19, TypeScript, Vite 8, React Router, Tailwind CSS 4.
The API is the separate repo `trifidserverapp`.

The app is the reference admin (`D:\trifid\trifid_reference\Admin`, Next.js) ported to React: its pages, layouts and
components are copied file for file into `src/ref` and run here unchanged. The reference is read only and is the single
source of truth. How the port works: `docs/REFERENCE_COPY.md`.

## Run it

```powershell
npm install          # once, and after each pull that changes package.json
npm run dev          # http://localhost:5173 (start trifidserverapp first: npm run dev there)
npm run typecheck    # TypeScript only
npm test             # the reference's two screen-only tests (src/ref/tests)
npm run build        # type-check, then build to dist/
npm run preview      # serve the built dist/ locally
npm run lint         # ESLint            (npm run lint:fix  fixes what it can)
npm run format       # Prettier, rewrites files   (npm run format:check  only reports)
```

Sign in with a seeded account (`npm run db:seed` in `trifidserverapp`), for example `admin@trifid.test`, password
`demo1234`.

The pages call `/api/...` on their own origin, as the reference does. In dev, Vite forwards `/api` to the server, so
the browser never calls another origin and the session cookie just works. Copy `.env.example` to `.env` only if the
server is not on port 4000:

| Variable                | Default                 | Meaning                                                               |
| ----------------------- | ----------------------- | --------------------------------------------------------------------- |
| `VITE_DEV_PROXY_TARGET` | `http://localhost:4000` | Dev only: where Vite forwards `/api`. Must match the server's `PORT`. |

In production, serve the built `dist/` and the API on the same origin, with `/api` going to the server and every other
path falling back to `index.html`. On Vercel, `vercel.json` does both.

## Layout

```
src/
  main.tsx           mounts src/ref/RefApp.tsx
  ref/
    app/             the reference's pages and layouts, at the reference's paths
    components/      the reference's components
    lib/             the browser-safe reference lib files the pages import (money, labels, fetchWithIdempotency, …)
    next/            small stand-ins for next/link, next/navigation, page params and server actions
    RefApp.tsx       the router (routes.tsx, generated) and the 404 page
    proxy.tsx        the reference's middleware rules: sign-in, forced password change, role pages, portal sign-in
    session.ts       the staff and portal session, read from the server
    client.ts        the Prisma enums and model types (copied from the server)
    fonts.css        the Geist fonts
docs/                REFERENCE_COPY.md: how the port works and what differs
```

## Code quality

- **ESLint** (`eslint.config.js`) and **Prettier** (`.prettierrc.json`) run on our own code; `src/ref` is skipped so the
  reference's code stays as it was copied.
- **Git hook** (Husky + lint-staged): before each commit, ESLint and Prettier run on the staged files. Hooks are switched
  on by `npm install` _inside a git repository_; if you clone after installing, run `npm run prepare` once.
- **About `npm audit`.** Do not run `npm audit fix --force`: it downgrades Vite and breaks the build. The check that
  matters for production is `npm audit --omit=dev`.
