# Proposal: Consolidate the frontend deploy into one script

## Why

Two things happened on 2026-11-28 that left the host with two
half-alive pieces of deployment tooling:

1. **The frontend stopped being published**, so the Traefik basic-auth
   middleware that guarded it was retired. `/root/med-auth/` — the
   htpasswd store plus `add-med-user.sh`, `del-med-user.sh`,
   `list-med-users.sh` — now manages credentials that **nothing reads**.
   `regen-med-labels.sh` survived only because it also owns the
   `med-proxy` container lifecycle, but it no longer emits any label.
2. **The real deploy pipeline is still four manual steps.** `npm run
   build` → copy `dist/` to `/root/med-proxy/dist/` → `docker build` →
   recreate the container. Forgetting the copy step is what produced the
   30-minute "401 in the browser" debugging session earlier today: the
   browser was loading a stale bundle from an old container while the
   operator had already changed `.env`.

The fix is to have exactly **one** script that does the whole pipeline,
and to delete the credential tooling that no longer guards anything.

## What Changes

- **New `/root/med-proxy/deploy.sh`** — the single entry point for
  shipping the frontend:
  1. `npm run build` in `/root/Projects/Pro-Med-Google`
  2. sync `dist/` → `/root/med-proxy/dist/`
  3. `docker build -t root-med-proxy .`
  4. recreate the `med-proxy` container (no `traefik.*` labels — the
     host stays MCP-only)
  5. verify the container is up and the bundle is reachable on
     `http://localhost:8083`

  It also carries the single `PUBLIC_HOST` value so a future
  re-publication of the frontend cannot drift to a stale domain, and
  prints the resulting MCP endpoint.

- **`/root/med-auth/` is removed.** The htpasswd store, the three
  user-management scripts and `regen-med-labels.sh` all existed only
  to feed the basic-auth middleware, which no longer exists. A backup
  copy is kept at `/root/med-auth.bak-2026-11-28/` for the operator's
  reference (the two usernames `wlad` and `ala` are recorded in the
  audit).

- **The `deployment-auth` capability is updated** to point at the new
  script path and to describe the deploy pipeline it now owns.

## Expected Impact

- Shipping a frontend change becomes one command: `./deploy.sh`.
- No dead credential tooling on the host; `med.openaiua.fr` remains
  MCP-only and protected by MCP bearer tokens.
- The public surface does not change: `https://med.openaiua.fr/` → 404,
  `https://med.openaiua.fr/mcp` → 401/200, frontend on
  `http://localhost:8083` → 200.

## Non-goals

- No change to the MCP server, its auth, or the AI providers.
- No change to how the frontend is built — the same `npm run build`,
  the same Vite config.
- No publication of the frontend. If that changes later, the
  `deploy.sh` already carries the `PUBLIC_HOST` variable and a
  commented-out label block to re-enable it.
