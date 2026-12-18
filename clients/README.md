# Caelo MCP configuration examples

Documentation checked 17 December 2026. These are ready-to-merge examples, not installed settings or a claim of runtime parity across every client. Every sample starts the same server:

```text
npx -y caelo@0.1.9 --mcp
```

They contain no automatic approval, trust, enabling/disabling, permission, environment or hook settings. Saving a server configuration can still make a client start it according to that client's existing settings. Review the settings and permissions before installation.

## Merge without replacing existing configuration

1. Open the client's existing configuration through its documented UI or file location below. Make a backup before editing. Do not replace a populated file with an example.
2. Add only the `caelo` entry inside the corresponding server map. Keep all existing servers, models, credentials, comments and permission settings. If `caelo` already exists, compare it first and update deliberately; never create duplicate JSON keys. If the Caelo plugin is already installed, prefer that integration instead of adding a duplicate server.
3. For OpenCode V2, merge into `mcp.servers`; for Zed, into `context_servers`; for the VS Code editor format, into `servers`. Most other examples use `mcpServers`.
4. Leave the client's current approval controls in place. Review any trust/connection prompt yourself. Node.js and `npx` must be available to the client process. The first run may download the pinned public package from npm.
5. Confirm the client lists the Caelo server and its tools. Use an explicit absolute project path when asking Caelo to scan; do not assume the server's working directory is your project. Test a read-only scan on a disposable fixture before attempting approved repairs.

On Windows, some hosts may require an executable path or their documented shell-launch handling for `npx`. These exact samples have not been run in those hosts. Check the client's connection log instead of silently changing the command, adding a shell wrapper or bypassing consent.

## Clients and destinations

| Client / example | Where to merge or paste | Official reference and qualification |
|---|---|---|
| VS Code: `vscode.json` | `.vscode/mcp.json`, inside `servers` | [MCP configuration](https://code.visualstudio.com/docs/agents/reference/mcp-configuration). This is the editor-managed VS Code format. Current Copilot sessions also support portable configurations with a different envelope; do not paste `servers` into a portable `.mcp.json`. |
| Cursor: `cursor.json` | Project `.cursor/mcp.json`, or the file opened by the client's MCP settings | [Cursor MCP entry point](https://cursor.com/docs/context/mcp), currently redirects to [Grok Build documentation](https://docs.grok.com/build/agents-window/mcp). The current page retains `.cursor/mcp.json` and documents `type: stdio`; cloud surfaces have different discovery rules. |
| Windsurf / current Devin Local: `windsurf-devin.json` | Use the client's Customize / MCPs screen to open its actual config. Current project path: `.devin/mcp_config.json` | [Windsurf documentation entry point](https://docs.windsurf.com/windsurf/cascade/mcp), currently redirects to [Devin Local](https://docs.devin.ai/desktop/devin-local/customizations). [Current config reference](https://docs.devin.ai/cli/extensibility/mcp/configuration) documents dedicated files from v3000.3 / Local 3.6 onward. Older Windsurf builds may use a different path; use the file opened by that installed build. |
| Cline: `cline.json` | MCP Servers > Configure > Configure MCP Servers; merge under `mcpServers` | [Cline MCP documentation](https://docs.cline.bot/mcp/mcp-overview). For its CLI, the current page names `~/.cline/data/settings/cline_mcp_settings.json`. No Auto Approve entries are supplied. |
| JetBrains Junie: `jetbrains-junie.json` | Project `.junie/mcp/mcp.json`, or global Junie MCP Settings | [Junie config](https://junie.jetbrains.com/docs/junie-cli-mcp-configuration.html). Project/global Junie-only configuration differs from shared JetBrains Air configuration. |
| JetBrains AI Assistant: `jetbrains-ai-assistant.json` | Settings > Tools > AI Assistant > Model Context Protocol (MCP), add the JSON configuration | [AI Assistant MCP](https://www.jetbrains.com/help/ai-assistant/mcp.html). Uses the documented local subprocess configuration; organizational policy may restrict additions. Do not edit internal IDE XML settings. |
| OpenCode V2: `opencode-v2.json` | Project `opencode.jsonc` or existing user config, inside `mcp.servers` | [OpenCode MCP](https://opencode.ai/docs/mcp-servers). V2 requires `mcp.servers`; V1's direct `mcp.<name>` shape differs. Command and arguments form one array. This sample deliberately does not change connection state or permission policy. |
| Kiro: `kiro.json` | Open workspace MCP config; `.kiro/settings/mcp.json`, or the selected scope's existing MCP config | [Kiro config](https://kiro.dev/docs/mcp/configuration/). The official page covers IDE/CLI/Web tabs; choose the local IDE/CLI scope that supports subprocess servers, not a remote web-only connection. |
| Amazon Q CLI: `amazon-q-cli.json` | Merge the `mcpServers.caelo` entry into the selected local agent's existing configuration | [Official agent format](https://aws.github.io/amazon-q-developer-cli/agent-format.html) and [AWS MCP CLI commands](https://docs.aws.amazon.com/amazonq/latest/qdeveloper-ug/command-line-mcp-config-CLI.html). Legacy `~/.aws/amazonq/mcp.json` / `.amazonq/mcp.json` are conditional on `useLegacyMcpJson`. Existing agent tool restrictions may also exclude Caelo. This sample changes neither that switch nor the tool allowlist. Match the installed Q version. |
| Zed: `zed.json` | `zed: open settings file`, inside `context_servers` | [Zed MCP](https://zed.dev/docs/ai/mcp). Native Zed Agent uses this configuration; external ACP agents and terminal threads may use different forwarding/native settings. |
| Continue: `continue.json` | New project file `.continue/mcpServers/caelo.json`, or merge if it already exists | [Continue MCP](https://docs.continue.dev/customize/deep-dives/mcp). Official docs explicitly support Claude/Cursor-style JSON files in this folder. MCP tools require Agent mode. |
| Gemini CLI: `gemini-cli.json` | Existing `.gemini/settings.json` at the desired user/project scope, inside `mcpServers` | [Gemini MCP](https://geminicli.com/docs/tools/mcp-server/). Use either this direct configuration or the Caelo extension, not both. |

These samples connect the local scanner. They do not install additional skills or grant access to paid services. Check that the client lists all five tools before relying on the integration.
