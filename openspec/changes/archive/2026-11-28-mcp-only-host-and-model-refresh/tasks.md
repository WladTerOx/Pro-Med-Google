# Tasks: MCP-only public host + current model identifiers

## 1. Unpublish the React frontend from the public host

- [ ] 1.1 Rewrite `/root/med-auth/regen-med-labels.sh` so it creates the
      `med-proxy` container **without** `traefik.enable`, without the
      `med` router labels and without the `med-auth` basic-auth
      middleware labels.
- [ ] 1.2 Introduce a single `PUBLIC_HOST="med.openaiua.fr"` variable in
      that script and use it everywhere the hostname is needed (no
      remaining literal `openaiua.cloud`).
- [ ] 1.3 Drop the now-dead htpasswd-user-count guard, or repoint it at
      the MCP token store — the script must not refuse to run because
      `.htpasswd` is empty.
- [ ] 1.4 Run the script and confirm `docker inspect med-proxy` shows no
      `traefik.*` labels.
- [ ] 1.5 Confirm `https://med.openaiua.fr/` → HTTP 404 and
      `https://med.openaiua.fr/mcp` → HTTP 401 (no bearer token) /
      HTTP 200 (with a token from `/root/med-mcp/tokens.json`).
- [ ] 1.6 Confirm the frontend is still reachable locally at
      `http://localhost:8083`.

## 2. Pin current model identifiers

- [ ] 2.1 `services/minimax.ts`: `MINIMAX_MODEL` → `MiniMax-M3.1-Flash`.
- [ ] 2.2 `services/gemini.ts`: all four `const model = '…'` sites →
      `gemini-3.8-flash`.
- [ ] 2.3 `services/mistral.ts`: confirm `MISTRAL_MODEL` is
      `mistral-small-latest` (no change expected).
- [ ] 2.4 `mcp-server/src/ai/providers/minimax.ts`: default model →
      `MiniMax-M3.1-Flash`.
- [ ] 2.5 `mcp-server/src/ai/providers/gemini.ts`: default model →
      `gemini-3.8-flash`.
- [ ] 2.6 `mcp-server/src/ai/providers/mistral.ts`: confirm
      `mistral-small-latest` (no change expected).
- [ ] 2.7 Grep the whole repo for retired identifiers
      (`gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-3-pro-preview`,
      `MiniMax-Text-01`) — zero hits outside `openspec/` docs.
- [ ] 2.8 Rebuild the MCP server (`cd mcp-server && npm run build`) and
      restart the `root-med-mcp-1` container.

## 3. Correct hostname references in code and specs

- [ ] 3.1 `vite.config.ts`: `allowedHosts` → `['med.openaiua.fr']`.
- [ ] 3.2 `openspec/specs/deployment-auth/spec.md` — replaced by the delta
      in this change on archive.
- [ ] 3.3 `openspec/specs/ai-services/spec.md` — replaced by the delta in
      this change on archive.
- [ ] 3.4 `/root/docker-compose.yml` — verify the `med-mcp` service
      comment still describes the current topology (`.fr`, MCP-only).

## 4. Verify end to end

- [ ] 4.1 `openspec validate mcp-only-host-and-model-refresh --strict`.
- [ ] 4.2 Frontend: `npm run build` in `/root/Projects/Pro-Med-Google`,
      sync `dist/` → `/root/med-proxy/dist/`, rebuild `root-med-proxy`,
      recreate the `med-proxy` container.
- [ ] 4.3 Smoke-test every published hostname:
      `med.openaiua.fr/mcp` (401), `zabota.openaiua.fr` (200),
      `n8n.srv1136762.hstgr.cloud` (200), `gemini-live-app` on `:8000` (200).
- [ ] 4.4 Live AI call through the MCP endpoint with a valid bearer
      token — assert a non-empty translation comes back (proves the
      pinned model identifiers work end to end).

## 5. Close out

- [ ] 5.1 Fixation: `summary/audit/` + `summary/tasks/` entries.
- [ ] 5.2 `CHANGELOG.md` entry.
- [ ] 5.3 `git commit` + `git push`.
- [ ] 5.4 Archive the change: `openspec archive mcp-only-host-and-model-refresh`.
