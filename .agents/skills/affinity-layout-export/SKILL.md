---
name: affinity-layout-export
description: >-
  Create or modify Affinity layouts, spreads, artboards, vector shapes,
  typography, raster adjustments/filters, and exports via MCP. Use when
  designing pages, styling graphics or text, applying adjustments/filters, or
  exporting deliverables from Affinity.
---

# Affinity Layout, Styling & Export Workflow

## SDK Topic Map

Exact topic names verified from `list_sdk_documentation` (read `preamble` first, then inspect only the topics needed for the task):

| Domain | Key SDK Topics |
| --- | --- |
| Document / Spreads / Artboards / Grids | `document.js`, `documentproperties.js`, `artboardinterface.js`, `artboardproperties.js`, `baselinegridinterface.js`, `marginsinterface.js`, `pageboxinterface.js`, `drawingscale.js`, `units.js` |
| Vector / Shapes / Curves / Fills / Strokes / Effects | `shapes.js`, `shapeinterface.js`, `curvesinterface.js`, `compoundoperationinterface.js`, `fills.js`, `brushfillinterface.js`, `colours.js`, `linestyle.js`, `linestyleinterface.js`, `hatch.js`, `layereffects.js`, `layereffectsinterface.js`, `blendmodeinterface.js`, `transparencyinterface.js` |
| Typography / Stories / Tables | `story.js`, `storybuilder.js`, `storydelta.js`, `storyinterface.js`, `textflow.js`, `textframeinterface.js`, `fonts.js`, `glyphs.js`, `glyphatts.js`, `paragraphatts.js`, `ts/dom/TableTextNodeApi.d.ts` |
| Raster / Adjustments / Filters | `rasterobject.js`, `rasterinterface.js`, `rasterselection.js`, `rasterbrush.js`, `pixelaccessor.js`, `ts/dom/*Adjustment*Api.d.ts`, `ts/dom/*Filter*Api.d.ts` |
| Export & Config | `exportconfig.js`, `exportableinterface.js`, `ts/dom/FileExportAreaApi.d.ts`, `ts/dom/FileExportOptionsApi.d.ts`, `ts/dom/ExportConfigApi.d.ts`, `ts/dom/ExportFormatApi.d.ts` |
| Dialog UI | `dialog.js`, `ts/ui.d.ts` |
| Ranges & Arrays | `param_ranges.min.json`, `struct_ranges.min.json`, `struct_array_sizes.min.json` |

## Execution Workflow

1. **Preflight:** Read `preamble`, call `search_sdk_hints` for the specific feature, and inspect the relevant `.js`, `ts/`, and range JSON files. Check `param_ranges.min.json`, `struct_ranges.min.json`, and `struct_array_sizes.min.json` before setting numeric parameters or fixed-size array properties.
2. **Inspect target context:** Read document units, DPI, active spread, margins, and existing artboards/nodes before calculating coordinates.
3. **Spread switching guard:** Only switch the current spread if the target spread is not already active (switching clears the selection).
4. **Apply focused edits:** Write small, directly executable JS scripts (`console.log()` key values and created node names/counts) without `module.exports.main = main;`.
5. **Visual QA:** Run `render_spread` (and `render_selection` for individual elements) to check alignment, margins/bleed, clipping, contrast, stroke weights, and text overflow. Iterate until clean.

## Export Guardrails

- Confirm before exporting:
  - Target format and export options (`FileExportOptionsApi` / `exportconfig.js`).
  - Export area (`FileExportAreaApi`, e.g., `FileExportArea.createForSpreads(...)`) and output dimensions (`size`).
  - Destination path under `Application.userDesktopPath` (filesystem access is sandboxed to the Desktop).
- Warn before overwriting an existing file on disk.
- If export fails with `NOT_ALLOWED`, report that filesystem access is disabled in Affinity MCP settings and stop without trying workarounds.
- For batch/reusable layout or export scripts, record any API quirks via `add_sdk_hint` + `GEMINI.md`, and offer to save the finished script with `save_script_to_library`.
