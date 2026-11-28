# Remote MCP Client Demo

This directory contains an example of how to connect to the `med-mcp` server from another machine (e.g., a different VPS or your local computer).

## Setup

1. Make sure you have Node.js installed.
2. Install the required MCP SDK dependency in this directory (if not already installed):
   ```bash
   npm install @modelcontextprotocol/sdk
   ```

3. Obtain an MCP Bearer Token from the host running the `med-mcp` server. On the server host, the operator can generate one using:
   ```bash
   /root/med-mcp/issue-mcp-token.sh
   ```

## Usage

Set the environment variables `MCP_URL` and `MCP_TOKEN`, then run the `example.js` script.

```bash
export MCP_URL="https://med.openaiua.cloud/mcp"
export MCP_TOKEN="<your-token-here>"

node example.js
```

This script will connect to the remote server over Streamable HTTP and call the `search_pubmed` tool to retrieve articles about coffee and cardiovascular diabetes.
