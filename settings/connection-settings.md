# Affinity MCP Connection Settings

Reference documentation for the live Affinity by Canva MCP connection used by Antigravity on Windows.

## Config Locations

| Purpose | Path |
| --- | --- |
| Live Antigravity MCP config | `C:\Users\condr\.gemini\antigravity\mcp_config.json` |
| Workspace reference copy | [mcp-config.reference.json](./mcp-config.reference.json) |
| Node.js stdio-to-SSE bridge | `C:\Users\condr\.local\share\affinity-mcp-bridge\bridge.mjs` |
| Node.js executable | `C:\Program Files\nodejs\node.exe` |

> Antigravity reads its active MCP server configuration from the global `mcp_config.json`. Keep [mcp-config.reference.json](./mcp-config.reference.json) in sync as a versionable reference copy; editing the workspace copy alone does not change the live connection.

## Bridge Environment Variables

`bridge.mjs` translates Antigravity's stdio JSON-RPC transport into Affinity's HTTP+SSE (`/sse` + POST) endpoint. Optional `env` overrides in `mcpServers.affinity`:

| Variable | Default | Purpose |
| --- | --- | --- |
| `AFFINITY_MCP_HOST` | `::1` | Hostname or IP where Affinity's MCP server listens (use `127.0.0.1` for IPv4-only loopback). |
| `AFFINITY_MCP_PORT` | `6767` | TCP port for Affinity's MCP SSE server. |
| `AFFINITY_PROTOCOL_VERSION` | `2025-11-25` | Initial MCP protocol version sent on `initialize`. On JSON-RPC `-32602`, the bridge automatically retries with `error.data.supported[0]`. |

## Available Affinity MCP Tools (11)

| Tool | Purpose |
| --- | --- |
| `list_sdk_documentation` | List all available SDK `.js`, `examples/`, `ts/`, and range JSON topics. |
| `read_sdk_documentation_topic` | Read a specific SDK topic (`preamble` must be read first). |
| `search_sdk_hints` | Search the global pool of SDK hints before experimenting. |
| `add_sdk_hint` | Save a solved quirk/hint to the preamble for future sessions. |
| `report_sdk_issue` | Report a verified Affinity SDK bug (with minimal reproducible JS if appropriate). |
| `execute_script` | Execute directly runnable plain JavaScript in Affinity (output via `console.log()`). |
| `render_spread` | Render a spread (zero-based `spread_index`) as a JPEG (max 1024px) using `document_session_uuid`. |
| `render_selection` | Render currently selected nodes as a JPEG (max 1024px) using `document_session_uuid`. |
| `list_library_scripts` | List saved script titles in the Affinity script library. |
| `read_library_script` | Read a script from the Affinity script library by title. |
| `save_script_to_library` | Save a completed, user-approved script to the Affinity script library. |

## Affinity In-App MCP Settings Checklist

- Affinity is running with the **MCP server enabled** (default port `6767`).
- Check permission toggles if any script fails with `NOT_ALLOWED`:
  - **AI** (for SDK generative image creation/editing APIs)
  - **Filesystem** (sandboxed to the Desktop; resolve via `Application.userDesktopPath`)
  - **Networking** (if scripts make network requests)
- Reconnect or restart Antigravity MCP servers after editing `mcp_config.json`.
