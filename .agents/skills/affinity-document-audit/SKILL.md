---
name: affinity-document-audit
description: >-
  Inspect, audit, organize, or clean up an open Affinity document via MCP
  (layers, groups, spreads, artboards, hidden/locked nodes, fonts, text
  overflow, colours, DPI, and placed resources). Use when asked to check,
  audit, inspect, organize, or clean up an Affinity file.
---

# Affinity Document Audit & Cleanup Workflow

## Phase 1: Read-Only Health Check (Always Run First)

1. Read `preamble` via `read_sdk_documentation_topic` and check `search_sdk_hints` if needed.
2. Read the exact node/document APIs you need (`ts/dom/DocumentApi.d.ts`, `ts/dom/NodeApi.d.ts`, `examples/countSelectedItems.js`, etc.) before writing the audit script.
3. Execute a **read-only** `execute_script` that logs:
   - **Document metadata:** `title`, `sessionUuid`, `units`, `dpi`, `viewDpi`, colour profile/format, `isDirty`, `isReadOnly`, `spreads` count, `masterSpreads` count, and `hasArtboards` / `artboards` count.
   - **Node inventory by type** (following the classification pattern from `examples/countSelectedItems.js`): Images (`isImageNode`), Placed documents (`isEmbeddedDocumentNode`), Picture frames (`isVectorNode && pictureFrameEnabled`), Shapes (`isShapeNode`), Curves (`isPolyCurveNode`), Text (`isTextNode`), Groups (`isGroupNode`), Layers (`isContainerNode`), and Other.
   - **Hidden, locked & empty containers:** Check visibility and editability/lock state before flagging any Layer or Group as empty or unused; note unnamed/generic container nodes.
   - **Fonts:** Enumerate fonts via `DocumentApi.enumerateFontNames(doc.handle, (name, isInstalled) => ...)` and flag missing/uninstalled fonts.
   - **Text overflow:** Where applicable, inspect text flow overflow (check `ts/dom/TextFlowOverflowInfoApi.d.ts` / `textflow.js` for exact signatures before calling).
4. Capture a baseline visual snapshot with `render_spread` (`document_session_uuid`, `spread_index: 0` or each relevant spread).
5. Present a compact Markdown audit table and **stop for user approval** before making any destructive cleanup changes.

## Phase 2: Non-Destructive Cleanup & Organization

Once approved:

1. **Protect content:** Never delete a container without confirming it has no hidden or locked child nodes. Preserve masks, blend modes, layer effects, and transforms.
2. **Switch spreads carefully:** Only set the current spread when moving to a different spread (setting the spread clears the selection).
3. **Do not auto-save or close:** Leave saving (`doc.save()`) to the user unless explicitly requested.
4. **Verify before vs. after:** Re-run the read-only inventory counts and call `render_spread` to confirm visual parity and zero unintended changes.

## Self-Improvement

Record any DOM traversal quirks, node classification nuances, or hidden-node API findings via `add_sdk_hint` and append a dated note to `GEMINI.md`.
