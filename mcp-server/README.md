# PubMed MCP Server

A standalone Model Context Protocol (MCP) server over Streamable HTTP delivering PubMed search and AI tools for external agents (like Hermes, Claude, or Cursor).

## Features

- **PubMed Integration**: Search articles and fetch details via E-utilities.
- **AI Tools**: Translate queries, optimize searches, summarize articles, and translate titles using the app's AI orchestrator.
- **Bearer Authentication**: Secure endpoint mapped to `mcp.openaiua.cloud` with Traefik integration and host-side token management.
- **Rate Limiting**: Sliding window rate limiter built-in (default 60 req/min).

## Setup & Running

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Build**:
   ```bash
   npm run build
   ```
3. **Run**:
   ```bash
   npm run start
   ```
4. **Development Mode**:
   ```bash
   npm run dev
   ```

## Configuration (Environment Variables)

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Port to run the HTTP server on | `8765` |
| `LOG_LEVEL` | Pino log level | `info` |
| `MCP_RATE_LIMIT_PER_MIN` | Requests allowed per minute | `60` |
| `MISTRAL_API_KEY` | Mistral API key | |
| `VITE_MINIMAX_API_KEY` | MiniMax API key | |
| `VITE_API_KEY` | Gemini API key | |

## Specs

See the core specification at `openspec/specs/mcp-server/spec.md`.
