# Design: MCP-only public host + current model identifiers

## D1 — Why the frontend leaves the public surface

**Context.** `med.openaiua.fr` was published with Traefik basic-auth
(`/root/med-auth/.htpasswd`, users `wlad` + `ala`). That was correct when
`openaiua.cloud` was alive and the host was the app's only public face.
Today the host exists for MCP.

**Decision.** The `med-proxy` container runs without Traefik labels.
Traefik publishes exactly one router for this hostname — the MCP one,
already declared in `/root/docker-compose.yml`:

```
traefik.http.routers.mcp.rule=Host(`med.openaiua.fr`) && PathPrefix(`/mcp`)
traefik.http.routers.mcp.entrypoints=websecure
traefik.http.routers.mcp.priority=100
```

**Alternatives considered.**

| Option | Why rejected |
|---|---|
| Keep the frontend published, keep basic-auth | The operator states the frontend is superfluous here. Keeping it means maintaining a second auth path (htpasswd + bcrypt + a `regen` script that restarts Traefik for 5–10 s) for a page nobody serves. |
| Keep the frontend published, drop basic-auth | Worse: a single-user admin UI would be reachable anonymously. |
| Publish the frontend under a new hostname | Deferred, not rejected — it is a one-label change once the operator picks a hostname. The MCP route is unaffected either way. |

**Consequence.** `/root/med-auth/` keeps its scripts (they are the
operator's tool for managing a credential store that a future
re-publication would use) but `regen-med-labels.sh` stops emitting a
router. The `med-auth` basic-auth middleware disappears from Traefik.

## D2 — Model identifiers and what "current" means

**Context.** Google retires Gemini generation models for new users;
`gemini-2.5-flash`, `gemini-2.0-flash` and `gemini-3-pro-preview` now
answer 404. The surviving generation model is `gemini-3.8-flash`. Google
also recommends moving to the Interactions API, but the existing
`@google/genai` client uses `generateContent`, which still works — the
404 was a model-name problem, not an API-shape problem.

MiniMax retired `MiniMax-Text-01`; the current generation is
`MiniMax-M3.1-Flash` (fast, cheap) with `MiniMax-M3` as the
larger sibling. Both were verified against a real RU→EN PubMed
translation with `max_tokens=1000`.

**Decision.** Pin explicit identifiers; do not rely on floating aliases.

- MiniMax → `MiniMax-M3.1-Flash` (was `MiniMax-M2.7-highspeed`)
- Gemini → `gemini-3.8-flash` (was `gemini-flash-latest`)
- Mistral → `mistral-small-latest` (unchanged)

**Trade-off: pinned vs. alias.** `gemini-flash-latest` is an alias that
auto-follows Google's newest Flash release — attractive, but it also
resolves to whatever Google currently serves, including a retired one
after a staged rollout. Pinning `gemini-3.8-flash` makes the contract
explicit and lets the spec name one identifier. The cost is that a
future Google retirement will break Gemini again — but that failure is
now *visible and specific* rather than an alias silently pointing at
something unexpected.

**Residual risk.** `gemini-3.8-flash` answered
`503 "currently experiencing high demand"` on 2026-11-28 across three
consecutive attempts. This is Google-side load, not a configuration
fault, and it does not affect the Mistral → MiniMax prefix of the
chain. Gemini remains the third fallback.

**Why MiniMax is the practical workhorse.** With Mistral's key restored
(Mistral is first in the chain) and MiniMax's key valid, two of the
three reachable providers are healthy at all times. Ollama stays last
and disabled (`VITE_OLLAMA_DISABLED=true`).

## D3 — Why `regen-med-labels.sh` stays but changes shape

The script's original job was to translate `/root/med-auth/.htpasswd`
into a Traefik basic-auth label. bcrypt hashes contain `$`, which cannot
be safely expressed in a Compose `.env` value or in a `docker-compose.yml`
label without escaping — that is precisely why the operator (or an
earlier session) wrote a script instead of using Compose for
`med-proxy`.

With no router to publish, the script's remaining value is: **one place
that knows the public hostname**. So it keeps the container lifecycle and
gains a single `PUBLIC_HOST` variable, instead of hard-coding
`med.openaiua.cloud` in three separate `--label` arguments — which is
what made the `.cloud` → `.fr` move error-prone in the first place.

## D4 — Blast radius

| Surface | Change | Risk |
|---|---|---|
| `https://med.openaiua.fr/` | 200 (basic-auth) → 404 | Intended. The frontend is still on `localhost:8083` and via the PM2 dev server. |
| `https://med.openaiua.fr/mcp` | unchanged (401/200) | None — the MCP router is untouched. |
| `zabota.openaiua.fr`, `n8n.*`, `gemini-live-app` | untouched | None. |
| Frontend AI calls | model id changed | Low — verified against live APIs. |
| MCP AI calls | model id changed | Low — same identifiers, same code paths. |
| `deployment-auth` / `ai-services` specs | rewritten | None. |
