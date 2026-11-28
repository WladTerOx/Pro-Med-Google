# deployment-auth Specification

## Purpose

Codifies how the production deployment at `med.openaiua.fr` is gated
from anonymous traffic. The host is **MCP-only**: the only published
route is the MCP endpoint at `/mcp`, protected by bearer tokens stored
host-side in `/root/med-mcp/tokens.json`. The React frontend is
deliberately not published and therefore needs no authentication of its
own — it stays reachable on the host at `http://localhost:8083` for
local development. The contract guarantees that anonymous MCP requests
get HTTP 401, that a valid token receives HTTP 200, and that the
frontend can never be exposed by accident.
## Requirements
### Requirement: MCP-only public host

The public hostname `med.openaiua.fr` SHALL expose **only** the MCP
endpoint at `/mcp`. The React frontend SHALL NOT be published through
Traefik: the `med-proxy` container SHALL run without any
`traefik.enable` label, and Traefik SHALL publish no router whose rule
matches `med.openaiua.fr` other than the MCP router.

The MCP endpoint SHALL remain protected by its own bearer-token
middleware (`mcp-server/src/auth/bearer.ts`), backed by the host-side
token store at `/root/med-mcp/tokens.json`. Anonymous MCP requests SHALL
receive HTTP 401. The frontend SHALL remain reachable on the host at
`http://localhost:8083` for local development.

Shipping the frontend SHALL be done exclusively through
`/root/med-proxy/deploy.sh`, which SHALL perform the whole pipeline:
build the Vite bundle, sync it into `/root/med-proxy/dist/`, rebuild the
`root-med-proxy` Docker image, and recreate the `med-proxy` container
**without** any `traefik.*` label. The script SHALL read the public
hostname from a single `PUBLIC_HOST` variable so that a future
re-publication of the frontend cannot drift to a stale domain.

The retired Traefik basic-auth middleware SHALL NOT be reintroduced:
`/root/med-auth/` and its htpasswd store are removed, and no script on
the host SHALL emit a `basicauth.users` label.

#### Scenario: Host root is not published
- **WHEN** a browser or curl hits `https://med.openaiua.fr/` without a
  bearer token
- **THEN** Traefik has no router matching that path and returns
  HTTP 404; no React bundle, no `index.html`, and no basic-auth
  challenge is disclosed

#### Scenario: MCP endpoint requires a bearer token
- **WHEN** a client hits `https://med.openaiua.fr/mcp` without an
  `Authorization: Bearer <token>` header
- **THEN** the MCP bearer middleware returns HTTP 401 and the request
  is not processed

#### Scenario: MCP endpoint accepts a valid bearer token
- **WHEN** a client hits `https://med.openaiua.fr/mcp` with a token
  present in `/root/med-mcp/tokens.json`
- **THEN** the MCP server processes the request and returns its normal
  Streamable-HTTP response

#### Scenario: Frontend container is invisible to Traefik
- **WHEN** the operator inspects the `med-proxy` container labels
- **THEN** no label with the `traefik.` prefix is present on it

#### Scenario: Deploy script owns the whole pipeline
- **WHEN** the operator runs `/root/med-proxy/deploy.sh`
- **THEN** the script rebuilds the Vite bundle, syncs it into
  `/root/med-proxy/dist/`, rebuilds the `root-med-proxy` image, recreates
  the `med-proxy` container and reports the container as up — without
  the operator running any of those steps by hand

#### Scenario: Deploy script keeps the host MCP-only
- **WHEN** `/root/med-proxy/deploy.sh` recreates the `med-proxy`
  container
- **THEN** the recreated container carries no `traefik.*` label and
  `https://med.openaiua.fr/` still answers HTTP 404 afterwards

#### Scenario: Script has a single source of truth for the hostname
- **WHEN** the operator reads `/root/med-proxy/deploy.sh`
- **THEN** the public hostname appears exactly once, as the value of
  `PUBLIC_HOST`, and it is `med.openaiua.fr`

#### Scenario: Dead credential tooling is gone
- **WHEN** the operator lists `/root/`
- **THEN** no `/root/med-auth/` directory exists, and no script on the
  host emits a `basicauth.users` label

#### Scenario: Access logs do not leak credentials
- **WHEN** a successful MCP call completes
- **THEN** no access log line contains an `Authorization` header value
  or a token secret

