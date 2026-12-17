# Caelo

Check a project for exposed API keys, browser-visible secrets, risky Supabase or Firebase rules and common AI cost risks. The free scanner runs locally. Ask for a repair preview or a rescan without editing project files.

## Claude Desktop

[Download Caelo 0.1.7](https://raw.githubusercontent.com/arthi-arumugam-git/caelo-plugins/8e443719871f18777809a66887fee0b90d085877/caelo-0.1.7.mcpb) and check the [SHA-256 digest](https://github.com/arthi-arumugam-git/caelo-plugins/blob/8e443719871f18777809a66887fee0b90d085877/SHA256SUMS). Open the bundle in Claude Desktop and review the permissions. The download is unsigned. Follow your organization?s extension policy.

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

## Caelo Report Review

For a conversation about a redacted report, install this separate companion in Claude Code. It works from pasted text without access to your project.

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

[Configuration examples for 12 MCP clients](clients/README.md) cover VS Code, Cursor, JetBrains, Cline and other editors. Each one connects the four read-only tools.

For a client that supports local MCP servers, use the configuration in [.mcp.json](.mcp.json). The server uses Node.js 18 or newer and npm. Run it with the command below.

~~~sh
npx -y caelo@0.1.7 --mcp
~~~

For a standalone terminal scan, run `npx caelo@0.1.7 .` in your project directory. No Caelo account, subscription or API key is required to scan.

## Tools

| Tool | What you get |
| --- | --- |
| roast_project | Local findings and repair guidance |
| plan_fixes | A preview of supported changes and a plan identifier |
| verify_fixes | A rescan with a comparison to the earlier plan |
| passport_summary | Coverage and finding counts without file paths |

## Data and limitations

The MCP server reads files in the selected project locally. It does not execute project code or upload your source files to Irth Labs. The package launcher can contact the npm registry to install Caelo. Local scan state may be saved outside the project to compare repairs.

Results are returned to your MCP client. Depending on the tool, results may contain file names, locations, findings and masked diffs. The client may send these to its model provider under its own settings. Use only on projects you are authorized to inspect. Review results before sharing them. A clean result cannot establish that every access rule or deployment is safe.

[Caelo by Irth Labs](https://caelo.sh) · [Scanner source](https://github.com/arthi-arumugam-git/caelo) · [MIT license](LICENSE)


[Privacy](https://www.irthlabs.com/privacy) | [Terms](https://www.irthlabs.com/terms) | [Support](https://github.com/arthi-arumugam-git/caelo-plugins/issues)
