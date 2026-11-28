## MODIFIED Requirements

### Requirement: Production hostname allowlist

The Vite dev server SHALL only accept requests with the hostnames in an
explicit allowlist. The allowlist MUST include `med.openaiua.fr`.
Wildcard `true` MUST NOT be used because it allows any Host header.

#### Scenario: Production host accepted
- **WHEN** a request to the dev server uses `Host: med.openaiua.fr`
- **THEN** the request is served normally

#### Scenario: Foreign host rejected
- **WHEN** a request uses `Host: attacker.example`
- **THEN** Vite rejects the request and never proxies it through the
  configured proxy routes

## ADDED Requirements

### Requirement: Current model identifiers

Every AI provider client SHALL name a model identifier that is still
served by its upstream API. The identifiers SHALL be:

| Provider | Model identifier |
|---|---|
| Mistral | `mistral-small-latest` |
| MiniMax | `MiniMax-M3.1-Flash` |
| Gemini | `gemini-3.8-flash` |
| Ollama | `VITE_OLLAMA_MODEL` (default `gemma2:2b`) |

Retired identifiers — `gemini-2.5-flash`, `gemini-2.0-flash`,
`gemini-3-pro-preview`, `MiniMax-Text-01` — SHALL NOT appear in
`services/*.ts` or `mcp-server/src/ai/providers/*.ts`, because each of
them now answers `404 "no longer available"`.

The frontend and the MCP server SHALL use the SAME identifier per
provider, so a behaviour verified in one surface holds in the other.

#### Scenario: Gemini call reaches a live model
- **WHEN** the Gemini client issues a generation request
- **THEN** the request targets `gemini-3.8-flash` and does not receive
  a `404 "no longer available to new users"`

#### Scenario: MiniMax call reaches a live model
- **WHEN** the MiniMax client issues a chat completion
- **THEN** the request targets `MiniMax-M3.1-Flash` and the response
  body is a normal OpenAI-compatible completion

#### Scenario: Frontend and MCP agree on identifiers
- **WHEN** the model identifiers in `services/*.ts` and
  `mcp-server/src/ai/providers/*.ts` are compared
- **THEN** each provider maps to the same identifier in both places

#### Scenario: Reasoning blocks are stripped from MiniMax output
- **WHEN** MiniMax returns a response whose `content` embeds a
  `<think>…</think>` reasoning block
- **THEN** the client strips the block before returning the text to
  the caller, so translations and summaries are not prefixed with
  internal reasoning
