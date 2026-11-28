# Proposal: MCP-only public host + current model identifiers

## Why

Three facts surfaced while wiring `med.openaiua.fr` up on 2026-11-28:

1. **The host is MCP-only by intent.** The React frontend is a
   single-user tool; the operator states it is "лишний" here — the host
   exists for the MCP endpoint. It was previously published with
   Traefik basic-auth; keeping it published only widens the attack
   surface for zero benefit.
2. **`openaiua.cloud` is expired** — NS point at `dns-expired.com`, so
   the old hostname cannot obtain a certificate. Every spec, script and
   label still naming `med.openaiua.cloud` is stale.
3. **The AI model identifiers are stale.** `gemini-2.5-flash`,
   `gemini-2.0-flash` and `gemini-3-pro-preview` now answer
   `404 "no longer available to new users"`; the surviving Gemini
   generation model is `gemini-3.8-flash`. On the MiniMax side
   `MiniMax-M2.7-highspeed` still works, but the current generation is
   `MiniMax-M3.1-Flash` / `MiniMax-M3`.

Measured on 2026-11-28 with the deployed keys:

| Provider | Key state | Model state |
|---|---|---|
| Mistral | ✅ 200 | `mistral-small-latest` ✅ |
| MiniMax | ✅ 200 | `MiniMax-M3.1-Flash` ✅, `MiniMax-M3` ✅ |
| Gemini (project key) | ✅ authed | `gemini-2.5-flash` ❌ 404, `gemini-3.8-flash` ⚠️ 503 "high demand" |
| Gemini (telegram-bot key) | ❌ 402 prepayment depleted | — |
| Ollama | — | host unreachable, disabled via `VITE_OLLAMA_DISABLED` |

## What Changes

- **Public surface shrinks to MCP only.** The `med-proxy` container is
  recreated **without** Traefik labels, so Traefik publishes no router
  for it. `med.openaiua.fr` then serves exactly one route — the MCP
  endpoint at `/mcp`, protected by its own bearer tokens. The React
  bundle stays reachable for local development on `http://localhost:8083`
  and via the PM2-managed Vite dev server, but is no longer on the
  public internet.
- **`/root/med-auth/regen-med-labels.sh` is repurposed.** It no longer
  emits a `med` router or a basic-auth middleware; it recreates the
  `med-proxy` container with the hostname read from a single
  `PUBLIC_HOST` variable, and refuses to publish any router.
- **Traefik basic-auth for the frontend is retired.** The
  `deployment-auth` capability is redefined around the MCP-only host and
  the MCP bearer-token store, so the spec matches the deployed reality.
- **Hostname references are corrected** from `med.openaiua.cloud` to
  `med.openaiua.fr` in the `deployment-auth` and `ai-services`
  capabilities, and in the Vite dev-server allowlist.
- **Model identifiers are pinned to the current generation** in both the
  frontend (`services/*.ts`) and the MCP server
  (`mcp-server/src/ai/providers/*.ts`):
  - MiniMax → `MiniMax-M3.1-Flash`
  - Gemini → `gemini-3.8-flash`
  - Mistral → `mistral-small-latest` (unchanged, already current)

## Expected Impact

- `https://med.openaiua.fr/` → HTTP 404 (no router). `https://med.openaiua.fr/mcp` → HTTP 401 without a bearer token, HTTP 200 with one. Nothing else is published.
- The frontend remains fully usable locally and can be published under a
  different hostname later without touching the MCP route.
- AI operations stop failing on retired Gemini model names. With
  Mistral healthy the chain already terminates at Mistral; if Mistral
  is exhausted, MiniMax (`MiniMax-M3.1-Flash`) now serves every
  operation.
- `deployment-auth` and `ai-services` specs stop naming a hostname
  that no longer resolves.

## Non-goals

- No change to the MCP bearer-token format, storage or rate limiting.
- No change to the AI provider priority chain order
  (`mistral → minimax → gemini → ollama`) — only the model identifiers
  behind each provider move.
- No attempt to make `openaiua.cloud` work again; the domain is
  deliberately abandoned.
