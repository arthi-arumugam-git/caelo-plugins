# Caelo

**By [Irth Labs](https://www.irthlabs.com)**

Scan your project for exposed keys, risky database rules and avoidable AI costs. Start with a free scan. When you need a repair or ongoing monitoring, [choose your tier on caelo.sh](https://caelo.sh/#pricing). Use one local plugin for all three workflows.

| Tier | What you can ask Caelo to do |
| --- | --- |
| Free | Scan your local project, preview supported changes and rescan. |
| Quick Fix, $39 once | Apply the approved fixes in one plan for one project, verify the changes and undo the last application. |
| Guard, $249 per month | Monitor up to five repositories with an active account, trusted runner and approved inputs. Review code, billing, AI costs, journeys, configuration, backups, dependencies and incidents. |

Choose **Claude Code, Codex or GitHub Copilot CLI** below for the complete local plugin. It requires Node.js 18 or newer, Git and a trusted shell. Sign in privately at [Caelo](https://caelo.sh/account). Quick Fix needs a matching signed grant and explicit approval of the changes. Guard needs an active subscription, [repository setup](https://caelo.sh/guard/setup) and a GitHub Actions secret. Never paste keys, sign-in codes or payment details into chat.

The Claude directory edition reviews pasted reports only. The desktop MCP bundle, Cursor scanner and generic MCP configurations provide read-only tools. A paid account does not add shell access to those clients.

## Claude Desktop

[Download Caelo 0.1.8](./caelo-0.1.8.mcpb) and check the [SHA-256 digest](./SHA256SUMS). Open the bundle in Claude Desktop and review the permissions. The download is unsigned. Follow your organization's extension policy.

## GitHub Copilot CLI

~~~sh
copilot plugin marketplace add arthi-arumugam-git/caelo-plugins
copilot plugin install caelo@irth-labs
~~~

## Install in Claude Code

Run these commands in Claude Code.

~~~
/plugin marketplace add arthi-arumugam-git/caelo-plugins
/plugin install caelo@irth-labs
~~~

Restart the session after installation. Ask "Use Caelo to check this project. Explain the highest-priority finding without showing any credentials."

## Claude directory

[Add Caelo in Claude](https://claude.ai/customize/plugins/id/12e4d94c-db0c-479c-a155-d103a8c63c7a%40anthropic-plugin-directory?via=directory) to review a redacted report without project access. The alternative Claude Code command for this text-only edition is below.

~~~
/plugin install caelo-report-review --marketplace arthi-arumugam-git/caelo-plugins
~~~

## Gemini CLI

~~~sh
gemini extensions install https://github.com/arthi-arumugam-git/caelo-plugins
~~~

Review the requested access and restart Gemini after installation.

## Codex

~~~sh
codex plugin marketplace add arthi-arumugam-git/caelo-plugins
codex plugin add caelo@irth-labs
~~~

This repository provides a direct install separately from any store review.

## Other clients

[Configuration examples for 12 MCP clients](clients/README.md) cover VS Code, Cursor, JetBrains, Cline and other editors. Each one connects the five project-read-only tools.

For a client that supports local MCP servers, use the configuration in [.mcp.json](.mcp.json). The server uses Node.js 18 or newer and npm. Run it with the command below.

~~~sh
npx -y caelo@0.1.8 --mcp
~~~

For a standalone terminal scan, run `npx caelo@0.1.8 .` in your project directory. No Caelo account, subscription or API key is required to scan.

## Read-only MCP tools

| Tool | What you get |
| --- | --- |
| roast_project | Local findings and repair guidance |
| plan_fixes | A preview of supported changes and a plan identifier |
| verify_fixes | A rescan with a comparison to the earlier plan |
| passport_summary | Coverage and finding counts without file paths |
| guard_policy | Draft monitoring checks from a natural-language request and identify unsupported conditions |
| guard_policy | Draft monitoring checks from a natural-language request and identify unsupported conditions |
| guard_policy | Draft monitoring checks from a natural-language request and identify unsupported conditions |
| guard_policy | Draft monitoring checks from a natural-language request and identify unsupported conditions |
| guard_policy | Draft monitoring checks from a natural-language request and identify unsupported conditions |

## Local actions and privacy

The local plugin includes [Quick Fix](skills/quick-fix/SKILL.md) and [Guard](skills/guard/SKILL.md). Neither starts a subscription or makes a purchase. Quick Fix sends plan claims to the account service to check access and can edit approved files. Review the exact changes first. Guard can draft GitHub Actions workflows for your review. Once enabled, they run in your own CI. Review permissions before enabling any workflow or notification. Scanner and CLI version 0.1.8 are pinned separately from plugin release 1.0.1. The MCP policy tool drafts configuration only. Paid repairs and operational monitoring require the approved local shell commands, account access and runner setup.

## Data and limitations

The MCP server reads files in the selected project locally. It does not execute project code or upload your source files to Irth Labs. The package launcher can contact the npm registry to install Caelo. Local scan state may be saved outside the project to compare repairs.

Results are returned to your MCP client. Depending on the tool, results may contain file names, locations, findings and masked diffs. The client may send these to its model provider under its own settings. Use only on projects you are authorized to inspect. Review results before sharing them. A clean result cannot establish that every access rule or deployment is safe.

[Caelo by Irth Labs](https://caelo.sh) · [Scanner source](https://github.com/arthi-arumugam-git/caelo) · [MIT license](LICENSE)


[Privacy](https://www.irthlabs.com/privacy) | [Terms](https://www.irthlabs.com/terms) | [Support](https://github.com/arthi-arumugam-git/caelo-plugins/issues)
