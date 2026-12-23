---
name: affinity-mcp-setup
description: >-
  Set up, verify, configure, or troubleshoot the Affinity MCP connection with
  Antigravity (Node.js stdio-to-SSE bridge, `mcp_config.json`, host/port/protocol
  overrides, Affinity permission toggles, and connection smoke tests). Use when
  connecting Affinity to Antigravity, diagnosing MCP connection failures, or
  resolving `NOT_ALLOWED` errors.
---

# Affinity MCP Setup & Troubleshooting

Reference config files: [connection-settings.md](../../../settings/connection-settings.md) and [mcp-config.reference.json](../../../settings/mcp-config.reference.json).

## Connection Architecture

```text
Antigravity (stdio JSON-RPC)
    -> node.exe C:\Users\condr\.local\share\affinity-mcp-bridge\bridge.mjs
    -> HTTP+SSE http://[::1]:6767/sse (+ POST endpoint)
    -> Affinity by Canva MCP Server
```

Antigravity does not natively use legacy HTTP+SSE MCP transport; `bridge.mjs` bridges stdio JSON-RPC to Affinity's SSE endpoint and automatically negotiates MCP `protocolVersion` (defaulting to `2025-11-25` and retrying with `error.data.supported[0]` on `-32602`).

## Smoke Test Procedure

Run these read-only checks in order to verify a live connection:

1. Call `read_sdk_documentation_topic` with `filename: "preamble"`.
2. Call `list_library_scripts` to confirm round-trip tool calls succeed.
3. Run a read-only `execute_script`:
   ```js
   const { Application } = require('/application.js');
   const { Document } = require('/document.js');

   console.log('Product:', Application.productFullName, Application.version);
   console.log('Desktop:', Application.userDesktopPath);

   const doc = Document.current;
   if (doc) {
       console.log('Current doc:', doc.title, 'sessionUuid:', doc.sessionUuid);
   } else {
       console.log('No document currently open.');
   }
   ```
4. Confirm the output prints product/version, Desktop path, and (if a document is open) `title` and `sessionUuid`.

## Troubleshooting

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| Unable to connect / connection refused on `[::1]:6767` | Affinity is closed or its MCP server is disabled | Open Affinity, enable MCP in settings, and reconnect the `affinity` server in Antigravity. |
| Fails on IPv6 `::1` even though Affinity is running | Affinity is bound to IPv4 only | Add `"AFFINITY_MCP_HOST": "127.0.0.1"` in `env` inside `C:\Users\condr\.gemini\antigravity\mcp_config.json`. |
| Port mismatch | Affinity MCP listens on a non-default port | Set `"AFFINITY_MCP_PORT": "<port>"` in `env` inside `mcp_config.json`. |
| JSON-RPC `-32602` protocol version error | Server rejected initial `protocolVersion` | `bridge.mjs` retries automatically with `error.data.supported[0]`. If needed, set `AFFINITY_PROTOCOL_VERSION` explicitly in `env`. |
| `NOT_ALLOWED` returned by script | User disabled AI, filesystem, or networking in Affinity MCP settings | Report which capability is restricted and ask the user to enable it in Affinity settings; never attempt to bypass it. |
| Filesystem path access denied | Target path is outside the Desktop sandbox | Use paths under `Application.userDesktopPath` (do not use deprecated `Application.getUserDesktopPath`). |

## Self-Improvement

When you resolve a new bridge, port, platform, or permission issue with Affinity + Antigravity, record a concise dated entry in `GEMINI.md` under `Learned Experience & Known Quirks` -> `Antigravity <-> Affinity Bridge` / `Experience Log`.
