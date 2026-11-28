import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const main = async () => {
  const url = process.env.MCP_URL || 'http://127.0.0.1:8765/mcp';
  console.log(`Connecting to MCP Server at ${url}...`);

  const transport = new StreamableHTTPClientTransport(new URL(url));
  const client = new Client(
    { name: 'local-demo-client', version: '1.0.0' },
    { capabilities: {} }
  );

  await client.connect(transport);
  console.log('Connected!');

  const toolsResponse = await client.listTools();
  console.log('\nAvailable Tools:');
  for (const tool of toolsResponse.tools) {
    console.log(`- ${tool.name}: ${tool.description}`);
  }

  await client.close();
};

main().catch(err => {
  console.error('Error executing demo client:', err);
  process.exit(1);
});
