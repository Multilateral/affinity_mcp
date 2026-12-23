---
name: affinity-scripting
description: >-
  Write, debug, visually verify, and save Affinity by Canva JavaScript SDK
  scripts via MCP (`execute_script`, `render_spread`, `render_selection`,
  `search_sdk_hints`, `add_sdk_hint`, `save_script_to_library`, and Dialog UI
  scripts). Use whenever authoring or troubleshooting JavaScript automation for
  Affinity.
---

# Affinity JavaScript SDK Scripting Workflow

## Phase 1: Preflight & API Discovery

Before writing any script:

1. Call `read_sdk_documentation_topic` with `filename: "preamble"` (required before any other SDK topic or `execute_script`).
2. Call `search_sdk_hints` with a prompt describing the task to reuse solved patterns before experimenting.
3. Call `list_library_scripts` if a reusable saved script may already exist.
4. Use `list_sdk_documentation` and `read_sdk_documentation_topic` to check exact API signatures before calling them:
   - High-level wrappers: `/document.js`, `/application.js`, `/nodes.js`, `/dialog.js`, etc.
   - Native API signatures: `ts/<module>.d.ts`, `ts/dom/<ApiName>.d.ts`, and `ts/handles.d.ts`.
   - Valid ranges & fixed-size arrays: `param_ranges.min.json`, `struct_ranges.min.json`, and `struct_array_sizes.min.json`.

## Phase 2: Authoring Rules & Verified Idioms

- **Directly executable plain JS:** Do **not** wrap in `module.exports.main = main;`, and do **not** include TypeScript annotations or `import` statements.
- **Imports:** Require SDK modules with leading slash (e.g., `require('/document.js')`, `require('/application.js')`) and native modules with `affinity:` prefix (e.g., `require('affinity:dom')`).
- **Output:** `execute_script` does not return top-level values; emit all diagnostics and summaries via `console.log()`.
- **Null-guard active document:** Check `const doc = Document.current; if (!doc) { console.log('No open document'); }` before mutating anything.
- **Spread switching guard:** Set the current spread before editing nodes on another spread, but **never** set the current spread if it is already active (setting the spread clears the selection).
- **Construction conventions:** Prefer `create` / `createDefault` factory methods when present; otherwise use `new`. Never construct opaque handles (`NodeHandle`, `DocumentHandle`, etc.).
- **Native `*Api` methods:** Pass the target handle (`self`) as the first argument (e.g., `DocumentApi.getSessionUuid(doc.handle)`).
- **Enums:** `.keys`, `.values`, and `.entries` are **properties**, not methods.
- **UI, AI & Filesystem:**
  - Use `dialog.js` when the user asks for UI.
  - Prefer SDK AI APIs for generative image creation and edits.
  - Use `Application.userDesktopPath` (not deprecated `Application.getUserDesktopPath`) for Desktop-sandboxed file access. If a command returns `NOT_ALLOWED`, report the Affinity permission restriction and stop.

## Phase 3: Visual Verification Loop

1. Log `doc.sessionUuid` and the relevant zero-based `spread_index` in your script output.
2. Call `render_spread` with `document_session_uuid` and `spread_index` (returns JPEG, max 1024px) to verify overall layout and edits.
3. Call `render_selection` with `document_session_uuid` when inspecting specific selected nodes in isolation.
4. Fix any visual, clipping, alignment, or text issues before reporting completion.

## Phase 4: Library Persistence & Learning Loop

1. Immediately after solving a non-obvious SDK problem through experimentation, call `add_sdk_hint` with a concise reusable hint.
2. Append a dated entry to `GEMINI.md` under `Experience Log` (and update the relevant skill if workflow-specific).
3. Only call `report_sdk_issue` after confirming a genuine Affinity SDK bug with a minimal reproducible JS snippet.
4. Once the user confirms a completed reusable script works well, offer to save it with `save_script_to_library`.
