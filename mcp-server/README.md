# PubMed MCP Server

A standalone Model Context Protocol (MCP) server over Streamable HTTP delivering PubMed search and AI tools for external agents (like Hermes, Claude, or Cursor).

## Features

- **PubMed Integration**: Search articles and fetch details via E-utilities.
- **AI Tools**: Translate queries, optimize searches, summarize articles, and translate titles using the app's AI orchestrator.
- **Bearer Authentication**: Secure endpoint mapped to `med.openaiua.fr` with Traefik integration and host-side token management.
- **Rate Limiting**: Sliding window rate limiter built-in (default 60 req/min).

## Deployment

The server runs as a **Docker Compose** service — not under PM2.

```bash
cd /root
docker compose up -d med-mcp        # start / recreate
docker compose restart med-mcp       # reload after a rebuild
docker logs -f root-med-mcp-1       # follow the logs
```

The `med-mcp` service lives in `/root/docker-compose.yml` and:

- mounts the whole app repo read-write at `/app` (`./Projects/Pro-Med-Google:/app`),
  so the built `dist/` is picked up without a rebuild of the image;
- mounts the token store read-only at `/root/med-mcp/tokens.json`;
- mounts `mcp-server/.env` read-only at `/app/mcp-server/.env` — the process
  reads its configuration from that file, **not** from the Compose environment;
- exposes port `8765` to the internal `gemini-net` network only;
- carries the Traefik labels that publish it:

  ```
  traefik.http.routers.mcp.rule=Host(`med.openaiua.fr`) && PathPrefix(`/mcp`)
  traefik.http.routers.mcp.entrypoints=websecure
  traefik.http.routers.mcp.priority=100
  traefik.http.routers.mcp.tls=true
  traefik.http.routers.mcp.tls.certresolver=mytlschallenge
  traefik.http.services.mcp.loadbalancer.server.port=8765
  ```

`med.openaiua.fr` is an **MCP-only** host: the React frontend is deliberately
not published there. The MCP endpoint is the only route on that hostname.

### Public endpoint

```
https://med.openaiua.fr/mcp
```

Every request must carry a bearer token from the host-side store
`/root/med-mcp/tokens.json`:

```bash
TOKEN=$(python3 -c "import json;print(json.load(open('/root/med-mcp/tokens.json'))[0]['secret'])")

curl -s https://med.openaiua.fr/mcp \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Without a token the endpoint answers **HTTP 401**.

## Local development

```bash
npm install
npm run dev      # tsx watch src/index.ts (hot reload, port 8765)
```

For a production-shaped run outside Compose:

```bash
npm run build    # tsc
npm run start    # node dist/index.js
```

## Configuration (Environment Variables)

Configuration is read from `mcp-server/.env` (see `.env.example`).

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Port to run the HTTP server on | `8765` |
| `LOG_LEVEL` | Pino log level (`fatal`…`trace`) | `info` |
| `MCP_RATE_LIMIT_PER_MIN` | Requests allowed per minute | `60` |
| `OLLAMA_BASE_URL` | Ollama endpoint (local AI) | — |
| `VITE_OLLAMA_DISABLED` | `true` short-circuits the Ollama probe (host is down) | — |
| `MISTRAL_API_KEY` | Mistral API key | |
| `VITE_MINIMAX_API_KEY` | MiniMax API key | |
| `VITE_API_KEY` | Gemini API key | |
| `NCBI_API_KEY` | NCBI E-utilities key (raises the PubMed rate limit) | |

> The deployed `.env` sets `MCP_RATE_LIMIT_PER_MIN=600`, well above the
> code default of 60 — the limit is per bearer token, and the limit that
> matters in practice is the one the upstream AI providers enforce.

Provider order is `mistral → minimax → gemini → ollama`; the last one is
currently disabled. See `openspec/specs/ai-services/spec.md`.

## Specs

- AI provider behaviour: `openspec/specs/ai-services/spec.md`
- Public-host topology and auth: `openspec/specs/deployment-auth/spec.md`
- MCP server and MCP auth contracts: `openspec/changes/hermes-mcp-over-http/specs/mcp-server/spec.md`
  and `.../specs/mcp-auth/spec.md`
