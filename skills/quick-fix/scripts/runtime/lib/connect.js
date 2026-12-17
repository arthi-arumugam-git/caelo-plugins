// Print local settings only. A pinned installation path avoids network or package resolution on startup.
import { fileURLToPath } from "node:url";
export function connect(client) {
  const command = process.execPath;
  const args = [fileURLToPath(new URL("../bin/caelo.js",import.meta.url)), "--mcp"];
  const config = {type:"stdio", command, args};
  if (client==="codex") {
    console.log("[mcp_servers.caelo]\ncommand = " + JSON.stringify(command) + "\nargs = " + JSON.stringify(args));
  } else if (["claude","generic","vscode"].includes(client)) {
    console.log(JSON.stringify({[client==="vscode"?"servers":"mcpServers"]:{caelo:config}},null,2));
  } else {
    console.error("usage: caelo connect claude|vscode|codex|generic");
    return 64;
  }
  return 0;
}
