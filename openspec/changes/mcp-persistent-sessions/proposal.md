# Proposal: MCP Persistent Sessions

## Background
The current `mcp-server` implementation over HTTP uses stateless JSON-RPC requests. Clients must wait for responses, and there is no mechanism for resuming streams if a connection drops. 

## Goal
Implement persistent sessions and resumable SSE (Server-Sent Events) streams for the MCP server, allowing agents to maintain long-lived contexts and survive network interruptions.

## Proposed Changes
1. Update `mcp-server` to handle the `Mcp-Session-Id` header properly.
2. Implement session state management (either in-memory or via Redis) to keep track of active sessions.
3. Enable resumable SSE streams so clients can reconnect and receive missed events.
4. Update `mcp-clients` to demonstrate session persistence.

## Expected Impact
- Improved reliability for external agents interacting with the server.
- Supports long-running tool calls without timing out HTTP connections.
