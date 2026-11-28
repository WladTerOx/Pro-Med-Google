import { config } from './config.js';
import { createMcpServer } from './server.js';
import { createExpressApp, logger } from './http/server.js';

const main = async () => {
  logger.info({ port: config.PORT }, 'Starting PubMed MCP Server over Streamable HTTP...');

  const mcpServer = createMcpServer();
  const app = createExpressApp(mcpServer);

  const server = app.listen(config.PORT, '0.0.0.0', () => {
    logger.info({ url: `http://0.0.0.0:${config.PORT}` }, 'PubMed MCP Server listening');
  });

  const shutdown = (signal: string) => {
    logger.info({ signal }, 'Shutting down MCP server gracefully...');
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

main().catch(err => {
  logger.fatal({ err }, 'Fatal error during server startup');
  process.exit(1);
});
