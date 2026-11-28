## REMOVED Requirements

### Requirement: Traefik basic-auth middleware

## ADDED Requirements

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

The `med` router and the `med-auth` basic-auth middleware SHALL NOT be
emitted by `/root/med-auth/regen-med-labels.sh`; the script SHALL read
the public hostname from a single `PUBLIC_HOST` variable so that a
future re-publication of the frontend cannot drift to a stale domain.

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

#### Scenario: Script has a single source of truth for the hostname
- **WHEN** the operator reads `/root/med-auth/regen-med-labels.sh`
- **THEN** the public hostname appears exactly once, as the value of
  `PUBLIC_HOST`, and it is `med.openaiua.fr`

#### Scenario: Access logs do not leak credentials
- **WHEN** a successful MCP call completes
- **THEN** no access log line contains an `Authorization` header value
  or a token secret
