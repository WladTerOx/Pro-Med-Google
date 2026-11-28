import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const main = async () => {
  const url = process.env.MCP_URL || 'http://127.0.0.1:8765/mcp';
  console.log(`Connecting to MCP Server at ${url}...`);

  const transport = new StreamableHTTPClientTransport(new URL(url));
  const client = new Client(
    { name: 'local-demo-search-client', version: '1.0.0' },
    { capabilities: {} }
  );

  await client.connect(transport);
  console.log('Connected! Calling tool search_pubmed...');

  const result = await client.callTool({
    name: 'search_pubmed',
    arguments: {
      query: 'coffee cardiovascular diabetes',
      max_results: 3,
    },
  });

  console.log('\nResult from search_pubmed:');
  for (const item of result.content) {
    if (item.type === 'text') {
      console.log(item.text);
    }
  }

  await client.close();
};

main().catch(err => {
  console.error('Error executing search client:', err);
  process.exit(1);
});
