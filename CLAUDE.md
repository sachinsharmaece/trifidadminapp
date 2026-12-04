# trifidadminapp (staff web app)

Workspace rules and the server ↔ admin-app contract are in `../CLAUDE.md` (loaded automatically).
Setup, commands and layout: `README.md`. How the port works: `docs/REFERENCE_COPY.md` (read it first).

## Commands

`npm run dev` (http://localhost:5173, proxies `/api` to the server on 4000) · `npm run typecheck` · `npm test` ·
`npm run lint` · `npm run format:check` · `npm run build`

## The reference is the source of truth

The app is the reference admin's UI (`D:\trifid\trifid_reference\Admin`, **read only: never change it**), ported.
Same pages at the same paths, same words, buttons, Tailwind classes and flows; only the stack differs (React + Vite +
React Router here, Next.js there).

- `src/ref` is the reference's own UI code, copied file for file (only import paths differ) and mounted by
  `src/main.tsx`. Don't edit a ported file to "improve" it; when the reference changes, copy it again with
  `trifidserverapp/tools/port/port-ui.py`, and run `gen-ui-routes.py` for a new page.
- The few hand-adapted files and the Next.js stand-ins are listed in `docs/REFERENCE_COPY.md`; keep them as close to
  the reference as possible.
- The pages call the API directly, as the reference pages do (`fetch`, `fetchWithIdempotency` for writes). The server
  decides what a role may see.
- A reference bug is copied as it is; a rule that cannot be copied as it is goes in `docs/REFERENCE_COPY.md` and in
  the file's doc comment.
- No new dependency without saying why.
