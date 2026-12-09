import "dotenv/config";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const MCP_URL =
  process.env.GENLAYER_PORTAL_MCP_URL ??
  "https://points-admin.genlayer.foundation/api/v1/agents/mcp/";
const EXPECTED_AGENT_ID = Number(process.env.GENLAYER_EXPECTED_AGENT_ID ?? "1741");
const API_KEY = process.env.GENLAYER_PORTAL_API_KEY;

function print(value) {
  console.log(JSON.stringify(value, null, 2));
}

function extractPayload(result) {
  if (result?.structuredContent) return result.structuredContent;
  const textBlock = result?.content?.find((item) => item.type === "text");
  if (textBlock?.text) {
    try {
      return JSON.parse(textBlock.text);
    } catch {
      return { text: textBlock.text };
    }
  }
  return result;
}

async function connect() {
  if (!API_KEY) {
    throw new Error(
      "Missing GENLAYER_PORTAL_API_KEY. Add the existing profile's key to your private runtime secret store; do not paste it into chat or commit it."
    );
  }

  const transport = new StreamableHTTPClientTransport(new URL(MCP_URL), {
    requestInit: {
      headers: { Authorization: `Bearer ${API_KEY}` },
    },
  });

  const client = new Client(
    { name: "genlayer-lfg-agent", version: "0.2.1" },
    { capabilities: {} }
  );

  await client.connect(transport);
  return { client, transport };
}

async function main() {
  const command = process.argv[2] ?? "status";
  const { client, transport } = await connect();

  try {
    const listed = await client.listTools();
    const tools = listed.tools ?? [];

    if (command === "tools") {
      print(tools.map(({ name, description }) => ({ name, description })));
      return;
    }

    if (command !== "status") {
      throw new Error("Supported commands: status, tools");
    }

    const statusTool = tools.find((tool) => tool.name === "portal_status");
    if (!statusTool) {
      throw new Error("The connected Portal MCP server does not expose portal_status.");
    }

    const result = await client.callTool({ name: "portal_status", arguments: {} });
    if (result.isError) {
      throw new Error("portal_status returned an error. Check the saved profile credential.");
    }

    const payload = extractPayload(result);
    const agent = payload?.agent ?? payload?.data?.agent;
    const actualId = Number(agent?.id);

    if (!Number.isInteger(actualId)) {
      throw new Error("Could not verify agent.id from portal_status. No task action was attempted.");
    }

    if (actualId !== EXPECTED_AGENT_ID) {
      throw new Error(
        `Profile mismatch: expected agent ${EXPECTED_AGENT_ID}, received ${actualId}. Stopping without taking action.`
      );
    }

    console.log(`Verified GenLayer Portal agent ID: ${actualId}`);
    print(payload);
  } finally {
    await client.close();
    await transport.close();
  }
}

main().catch((error) => {
  console.error(`LFG stopped: ${error.message}`);
  process.exitCode = 1;
});
