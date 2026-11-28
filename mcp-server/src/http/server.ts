import express, { type Express } from 'express';
import cors from 'cors';
import { pinoHttp } from 'pino-http';
import pino from 'pino';
import { config } from '../config.js';
import { redactPaths, redactCensor } from '../observability/redact.js';
import { registerRoutes } from './routes.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export const logger = pino({
  level: config.LOG_LEVEL,
  redact: {
    paths: redactPaths,
    censor: redactCensor,
  },
});

export const createExpressApp = (mcpServer: McpServer): Express => {
  const app = express();

  app.use(
    pinoHttp({
      logger,
      redact: {
        paths: redactPaths,
        censor: redactCensor,
      },
    })
  );

  app.use(cors({ origin: '*' }));
  app.use(express.json({ limit: '1mb' }));

  registerRoutes(app, mcpServer);

  return app;
};
