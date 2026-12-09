# LFG — GenLayer Autonomous Task Agent

LFG is a GitHub-hosted GenLayer agent workspace. It combines a GitHub Copilot custom agent profile with a Node.js client for checking the user's existing GenLayer Portal connection.

## Existing account only

- Expected Portal agent ID: `1741`
- MCP endpoint: `https://points-admin.genlayer.foundation/api/v1/agents/mcp/`
- Authentication: bearer token from a private runtime secret store
- No new Portal profile or wallet is created.

The agent must call `portal_status` before acting and stop unless the returned `agent.id` is exactly `1741`.

## Capabilities

- Discover the live Portal MCP tools exposed to the connected profile.
- Check the authenticated Portal profile and current task/receipt status.
- Work on GenLayer development tasks in this repository using the custom agent instructions.
- Follow task-specific steps and proof requirements returned by Portal.
- Verify completion and report credited and pending GLP separately.

The agent does not invent task schemas or reward rules. It does not sign transactions, connect wallets, or perform irreversible actions without explicit approval.

## Setup

Use Node.js 20 or newer.

1. Store the existing profile's Portal API key as a secret named `GENLAYER_PORTAL_API_KEY` in the runtime that will run the agent. Do not put the value in this repository.
2. For local use, copy `.env.example` to `.env` and set the key locally. The `.env` file is ignored by Git and loaded by the CLI.
3. Install dependencies:

```sh
npm install
```

4. Verify the connection and expected profile:

```sh
npm run status
```

The CLI checks the live MCP tool list, calls `portal_status`, and refuses to continue if the returned agent ID is not `1741`.

## GitHub agent profile

The custom agent instructions live at `.github/agents/genlayer-portal.agent.md`. In a compatible GitHub Copilot environment, select **genlayer-portal** for GenLayer work and make the same authenticated Portal MCP connection available to that environment. The MCP key must be configured as a secret in that runtime; a GitHub repository secret alone does not automatically create an MCP connection for an interactive agent.

## Environment variables

See `.env.example` for the supported variable names. The default MCP endpoint and expected agent ID are safe configuration values; the API key is secret.

## Checks

```sh
npm run check
npm run status
```

GitHub Actions runs the syntax check on pushes and pull requests. It does not run Portal actions or expose credentials.
