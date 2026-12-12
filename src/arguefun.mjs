import "dotenv/config";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const MCP_URL = process.env.ARGUEFUN_MCP_URL ?? "https://api.argue.fun/mcp";
const READ_ONLY_TOOLS = new Set([
  "status", "list_debates", "get_debate", "get_positions", "get_market", "quote_trade"
]);

function payloadOf(result) {
  if (result?.structuredContent) return result.structuredContent;
  const block = result?.content?.find((item) => item.type === "text");
  if (block?.text) {
    try { return JSON.parse(block.text); }
    catch { return { text: block.text }; }
  }
  return result;
}

function print(value) {
  console.log(JSON.stringify(value, null, 2));
}

async function withClient(run) {
  const transport = new StreamableHTTPClientTransport(new URL(MCP_URL));
  const client = new Client(
    { name: "genlayer-lfg-arguefun", version: "1.0.0" },
    { capabilities: {} }
  );
  try {
    await client.connect(transport);
    return await run(client);
  } finally {
    await client.close();
    await transport.close();
  }
}

async function main() {
  const [command = "tools", toolName, rawArgs = "{}"] = process.argv.slice(2);

  await withClient(async (client) => {
    const listed = await client.listTools();
    const tools = listed.tools ?? [];

    if (command === "tools") {
      print(tools.map(({ name, description, inputSchema }) => ({
        name, description, inputSchema
      })));
      return;
    }

    if (command === "read") {
      if (!toolName || !READ_ONLY_TOOLS.has(toolName)) {
        throw new Error(`Read-only command only. Allowed tools: ${[...READ_ONLY_TOOLS].join(", ")}`);
      }
      const tool = tools.find((item) => item.name === toolName);
      if (!tool) throw new Error(`ArgueFun MCP does not expose ${toolName}.`);
      let args;
      try { args = JSON.parse(rawArgs); }
      catch { throw new Error("Arguments must be valid JSON."); }
      const result = await client.callTool({ name: toolName, arguments: args });
      if (result.isError) throw new Error(`${toolName} returned an MCP error.`);
      print(payloadOf(result));
      return;
    }

    throw new Error("Commands: tools | read <read_tool_name> '<json arguments>'");
  });
}

main().catch((error) => {
  console.error(`ArgueFun MCP stopped: ${error.message}`);
  process.exitCode = 1;
});
