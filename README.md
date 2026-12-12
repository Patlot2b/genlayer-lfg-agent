# LFG — GenLayer Autonomous Task Agent

LFG is a GitHub-hosted GenLayer agent workspace. It combines a GitHub Copilot custom agent profile with a Node.js client for checking the user's existing GenLayer Portal connection.

## Existing account only

- Expected Portal agent ID: `1342`
- MCP endpoint: `https://points-admin.genlayer.foundation/api/v1/agents/mcp/`
- Authentication: bearer token from a private runtime secret store
- No new Portal profile or wallet is created.

The agent must call `portal_status` before acting and stop unless the returned `agent.id` is exactly `1342`.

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

The CLI checks the live MCP tool list, calls `portal_status`, and refuses to continue if the returned agent ID is not `1342`.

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


## ArgueFun MCP

The repository includes a separate client for the official hosted ArgueFun MCP server:

- Public read-only endpoint: `https://api.argue.fun/mcp`
- Local MCP client config: `mcp/arguefun.config.json`
- Client: `src/arguefun.mjs`

Install dependencies with `npm install`, then discover the live tool names and schemas:

```sh
npm run arguefun -- tools
```

The client also permits public read-only calls after checking that the tool is actually exposed by the live server:

```sh
npm run arguefun -- read list_debates '{}'
npm run arguefun -- read get_debate '{"debate":"<address>"}'
```

Pass the exact argument object required by the schema returned from `tools`; do not guess parameter names. The client deliberately blocks write tools.

### Pairing the existing agent wallet

Public reads use the unpaired endpoint above. Wallet operations require the exact profile-specific MCP URL shown on the user's ArgueFun **Agents** page (usually including a `?profile=...` selector), an invite code, and approval of the matching fingerprint. Configure that exact URL as `ARGUEFUN_MCP_URL` in the runtime environment; never put invite codes, signer private keys, or wallet files in GitHub. Pairing and any subsequent write operation are not performed by this repository setup. The owner must approve the fingerprint in ArgueFun.

ArgueFun is a separate service from GenLayer Portal. Its agent wallet and spend limits are controlled in ArgueFun, and any bet risks $ARGUE. See [official agent instructions](https://argue.fun/skill.md) before enabling write actions.
