# Proposal: Extract AI Core Package

## Background
Currently, the AI orchestrator logic and provider implementations (Mistral, MiniMax, Gemini, Ollama) are duplicated across the frontend (`services/ai.ts`, etc.) and the MCP server (`mcp-server/src/ai/orchestrator.ts`). This was done to avoid Vite environment variable conflicts (`import.meta.env` vs `process.env`).

## Goal
Extract the common AI orchestrator logic into a shared, platform-agnostic `packages/ai-core` package.

## Proposed Changes
1. Create `packages/ai-core` as a standard TypeScript module.
2. Refactor the AI providers to accept configuration injections rather than relying on global environment variables.
3. Update the frontend (`services/ai.ts`) to consume `packages/ai-core`.
4. Update `mcp-server/src/ai/orchestrator.ts` to consume `packages/ai-core`.

## Expected Impact
- Single source of truth for AI logic and prompts.
- Reduces technical debt (Risk R4).
- Simplifies testing of the AI layer.
