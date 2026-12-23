# Affinity MCP Workspace Rules & Learning Log

Always-active guidelines and persistent experience log for working with **Affinity by Canva** via the **Affinity MCP** server in **Antigravity**.

## Connection Summary

- **Global Antigravity config:** `C:\Users\condr\.gemini\antigravity\mcp_config.json` (`mcpServers.affinity`).
- **Stdio-to-SSE bridge:** `C:\Users\condr\.local\share\affinity-mcp-bridge\bridge.mjs` run by `C:\Program Files\nodejs\node.exe`.
- **Default endpoint:** `http://[::1]:6767/sse` (overridable via `AFFINITY_MCP_HOST`, `AFFINITY_MCP_PORT`, and `AFFINITY_PROTOCOL_VERSION`; default protocol `2025-11-25` with automatic retry on JSON-RPC `-32602`).
- **Workspace reference files:** [connection-settings.md](./settings/connection-settings.md) and [mcp-config.reference.json](./settings/mcp-config.reference.json).

## Mandatory Affinity MCP Protocol

1. **Always read `preamble` first:** Call `read_sdk_documentation_topic` with `filename: "preamble"` before calling `execute_script` or reading any other SDK doc in a session.
2. **Docs & hints before experimentation:** Call `search_sdk_hints` and read the relevant `.js` doc, TypeScript declarations (`ts/<module>.d.ts`, `ts/dom/<ApiName>.d.ts`, `ts/handles.d.ts`), and range files (`param_ranges.min.json`, `struct_ranges.min.json`, `struct_array_sizes.min.json`) before trial-and-error scripting.
3. **Directly executable plain JavaScript:** Scripts passed to `execute_script` must be directly executable JS:
   - Do **not** include `module.exports.main = main;`.
   - Do **not** include TypeScript type annotations or `import` statements.
   - Import SDK modules as `require('/document.js')` and native APIs as `require('affinity:<module>')`.
   - Print results with `console.log()` — top-level return values are not returned by `execute_script`.
4. **Spread switching guard:** Set the current spread before editing nodes on another spread, but **never** set the current spread if it is already active (setting the spread clears the selection).
5. **Visual verification:** After visual or layout edits, obtain `Document.current.sessionUuid` and call `render_spread` (and `render_selection` to inspect isolated nodes) to visually verify results before finishing.
6. **Permission boundaries:** If a script returns `NOT_ALLOWED`, the user has restricted AI, filesystem, or networking access in Affinity settings — report the restriction clearly and never attempt to bypass it. Filesystem access is sandboxed to the Desktop (`Application.userDesktopPath`).
7. **Prefer built-in SDK capabilities:** Use Affinity's SDK AI APIs for generative image creation/edits and the SDK Dialog API (`dialog.js`) whenever the user asks for UI.

## Safety Guardrails

- **Audit before destructive changes:** Before deleting layers/nodes, flattening, batch-overwriting, or overwriting exported files, summarize what will change and get user approval first.
- **Non-destructive first:** Do not call `doc.save()` or `doc.close()` unless explicitly requested. Respect undo history (`doc.history`).
- **Hidden & locked objects:** Always check hidden and locked nodes before declaring a layer or group empty.

## Self-Learning & Experience Persistence Protocol

Keep this file improving from real Affinity + Antigravity sessions:

1. Whenever a non-obvious Affinity SDK quirk, API signature gotcha, visual rendering pitfall, or Antigravity bridge issue is resolved through experimentation or debugging:
   - Call `add_sdk_hint` immediately so Affinity's preamble remembers it across sessions.
   - Append a concise, dated, verified entry under **Experience Log** below (and update the relevant skill in `.agents/skills/` if it is workflow-specific).
2. Keep `GEMINI.md` concise (under 18 KB; Antigravity enforces a 24,000-byte per-file rule cap). Consolidate duplicate notes and move multi-step procedures into `.agents/skills/<name>/SKILL.md`.
3. Only call `report_sdk_issue` after confirming a genuine Affinity SDK bug with a minimal reproducible JS snippet.
4. When the user is happy with a completed reusable script, offer to save it via `save_script_to_library`.

## Learned Experience & Known Quirks

### Antigravity <-> Affinity Bridge

- Antigravity does not natively speak legacy HTTP+SSE MCP transport; `bridge.mjs` translates Antigravity stdio JSON-RPC to Affinity's `/sse` stream and POST endpoint.
- The bridge defaults to IPv6 loopback `::1` on port `6767`. If Affinity binds IPv4 only or uses a custom port, set `AFFINITY_MCP_HOST=127.0.0.1` and/or `AFFINITY_MCP_PORT` in `mcp_config.json`.
- `bridge.mjs` automatically negotiates `protocolVersion` (starts with `2025-11-25` and retries with `error.data.supported[0]` when Affinity returns JSON-RPC `-32602`).

### Affinity JS SDK Quirks

- `Application.getUserDesktopPath` is deprecated; use `Application.userDesktopPath` from `require('/application.js')`.
- All enum classes expose `.keys`, `.values`, and `.entries` as **properties**, not methods.
- Prefer `create` / `createDefault` factory methods when a class provides them; otherwise use `new`. Never construct opaque handles (`NodeHandle`, `DocumentHandle`, etc.).
- Native `*Api` methods take the target handle (`self`) as their first argument (e.g., `DocumentApi.getSessionUuid(doc.handle)`), while high-level wrappers expose properties such as `Document.current.sessionUuid`.
- `execute_script` captures `console.log()` output only; returning a value at top level does not produce output. Wrap objects in `JSON.stringify(...)` because plain objects print as `[object Object]`.
- To resize and resample a raster document while preserving DPI and colour profile, configure `DocumentProperties.create()` (`units`, `dpi`, `setColourFormatAndProfile(doc.format, doc.colourProfile)`, `dimensions = new Size(w, h)`, `resamplerType = RasterResamplerType.SeparableLanczos3`, `shouldReflowPages = false`) and call `doc.setDocumentProperties(dp)`. Prefer `dimensions`/`widthPixels`/`heightPixels` over deprecated `pageWidth`/`pageHeight`. Export PNGs with `FileExportOptions.createWithPresetName('PNG')`, `FileExportArea.createForWholeDocument()`, and `new Size(w, h)`.
- `render_spread` and `render_selection` return a base64 JPEG downscaled to at most 1024px on the longest side and require `document_session_uuid` (`Document.current.sessionUuid`).
- Batch multiple document mutations with `CompoundCommandBuilder.create()` + `doc.executeCommand(cmd, false)` for clean single-step undo; check `!doc.isMultiPage` before calling `DocumentCommand.createAddArtboard(...)`.
- Convert document-unit coordinates (`mm`, `in`, `pt`) to pixels via `doc.unitValueConverter.getConversionFactor(doc.units, UnitType.Pixel)` before passing values to `Rectangle` or `DocumentCommand.createAddGuide(isHorizontal, position)`.

### Experience Log

Template: `- [YYYY-MM-DD] (<category>): <verified finding / fix>`

- [2026-12-23] (setup): Initialized workspace `GEMINI.md`, reference settings, and four `.agents/skills/` playbooks; verified live Affinity MCP connection via `bridge.mjs` on `[::1]:6767` and read `preamble`, `application.js`, `document.js`, `ts/dom/DocumentApi.d.ts`, `ts/dom/DocumentHistoryApi.d.ts`, and `examples/countSelectedItems.js`.
- [2026-12-23] (skills): Added `affinity-arch-boards`, `affinity-branding`, and `affinity-marketing-graphics` creative skills; verified SDK idioms from `drawingscale.js`, `pictureframeinterface.js`, `examples/artboardGrid.js`, and `examples/addGuides.js`.
- [2026-12-23] (resize-export): Resized 6 iPhone 15 Pro Max PNGs (`1290×2796`) to App Store Connect `1179×2556` using `DocumentProperties` + `RasterResamplerType.SeparableLanczos3`, preserving `144 DPI` and `Display P3`, and exported verified PNGs via `FileExportOptions.createWithPresetName('PNG')` + `FileExportArea.createForWholeDocument()` + `new Size(1179, 2556)`.
- [2026-12-23] (png-no-alpha): iOS screenshots contained 184 transparent rounded-corner pixels (`alpha < 255`), causing Affinity's `'PNG'` preset to emit `ColorType = 6` (`RGBA`). Setting every alpha byte to `255` via `PixelBuffer` + `DocumentCommand.createReplaceBitmap` (preserving dark edge RGB on dark UI screens) and `DocumentProperties.isTransparent = false` made Affinity natively export `ColorType = 2` (24-bit RGB, no alpha, no `tRNS`) while keeping `iCCP` (Display P3) and `pHYs` (144 DPI).
