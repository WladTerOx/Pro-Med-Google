import type { Express, Request, Response } from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { bearerAuthMiddleware } from '../auth/bearer.js';
import { rateLimitMiddleware } from '../auth/rateLimit.js';
import { defaultTokenStore } from '../auth/store.js';

export const registerRoutes = (app: Express, mcpServer: McpServer): void => {
  // Create stateless transport for single-shot / SSE streamable requests
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });

  mcpServer.connect(transport).catch(err => {
    console.error('Error connecting McpServer to StreamableHTTPServerTransport:', err);
  });

  // Public metadata endpoint
  app.get('/', (req: Request, res: Response) => {
    res.json({
      name: 'pubmed-mcp',
      version: '1.0.0',
      description: 'PubMed Search & AI Tools MCP Server over Streamable HTTP',
      transport: 'Streamable HTTP',
      endpoints: {
        mcp: '/mcp',
        health: '/health',
        ready: '/ready',
      },
    });
  });

  // Health check endpoint
  app.get('/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      tokensActive: defaultTokenStore.getActiveCount(),
    });
  });

  // Readiness check endpoint
  app.get('/ready', (req: Request, res: Response) => {
    res.json({
      status: 'ready',
      timestamp: new Date().toISOString(),
    });
  });

  // MCP endpoint protected by Bearer Auth and Rate Limiting
  app.all('/mcp', bearerAuthMiddleware, rateLimitMiddleware, async (req: Request, res: Response) => {
    res.setHeader('MCP-Protocol-Version', '2025-03-26');

    try {
      await transport.handleRequest(req, res, req.body);
    } catch (error: any) {
      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: '2.0',
          id: null,
          error: { code: -32603, message: error.message || 'Internal MCP transport error' },
        });
      }
    }
  });
};
