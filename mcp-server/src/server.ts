import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { searchPubmedTool } from './tools/searchPubmed.js';
import { getArticleDetailsTool } from './tools/getArticleDetails.js';
import { translateQueryTool } from './tools/translateQuery.js';
import { optimizeQueryTool } from './tools/optimizeQuery.js';
import { summarizeArticleTool } from './tools/summarizeArticle.js';
import { translateTitlesTool } from './tools/translateTitles.js';

export const createMcpServer = (): McpServer => {
  const server = new McpServer({
    name: 'pubmed-mcp',
    version: '1.0.0',
  });

  server.tool(
    searchPubmedTool.name,
    searchPubmedTool.description,
    searchPubmedTool.schema,
    searchPubmedTool.handler
  );

  server.tool(
    getArticleDetailsTool.name,
    getArticleDetailsTool.description,
    getArticleDetailsTool.schema,
    getArticleDetailsTool.handler
  );

  server.tool(
    translateQueryTool.name,
    translateQueryTool.description,
    translateQueryTool.schema,
    translateQueryTool.handler
  );

  server.tool(
    optimizeQueryTool.name,
    optimizeQueryTool.description,
    optimizeQueryTool.schema,
    optimizeQueryTool.handler
  );

  server.tool(
    summarizeArticleTool.name,
    summarizeArticleTool.description,
    summarizeArticleTool.schema,
    summarizeArticleTool.handler
  );

  server.tool(
    translateTitlesTool.name,
    translateTitlesTool.description,
    translateTitlesTool.schema,
    translateTitlesTool.handler
  );

  return server;
};
