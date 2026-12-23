---
name: affinity-arch-boards
description: >-
  Design, lay out, annotate, and export architectural presentation boards,
  competition panels, portfolios, and drawing sheets in Affinity via MCP
  (A0/A1/A2/A3/16:9 grids, drawing scales, hero renders, orthographic
  plans/sections/elevations, diagrams, title blocks, scale bars, north arrows,
  and print/PDF QA). Use when creating or refining architectural presentation
  boards, competition sheets, client architecture decks, or drawing layouts.
---

# Architectural Presentation Boards Workflow

## 1. Sheet Setup & Modular Grid

- **Standard formats:**
  - Wall / competition boards: A0 (`841 × 1189 mm`), A1 (`594 × 841 mm`), A2 (`420 × 594 mm`), ARCH D (`24 × 36 in`)
  - Portfolio / desk review: A3 (`297 × 420 mm`)
  - Client screen deck: 16:9 (`1920 × 1080 px` or `3840 × 2160 px`)
- **Resolution & color space:** `300 DPI` for A3/A2 close reading, `150–200 DPI` for A1/A0 wall boards, pixel-exact for screen decks. Use sRGB for screen/mixed delivery; CMYK with `3 mm` bleed for commercial print.
- **Unit conversion (Affinity SDK):** Convert document-unit coordinates (`mm`, `in`, `pt`) to pixels before passing values to `Rectangle` or `DocumentCommand.createAddGuide(isHorizontal, position)`:
  ```js
  const factor = doc.unitValueConverter.getConversionFactor(doc.units, UnitType.Pixel);
  ```
- **Swiss architectural grid:** Build a 6- or 12-column modular grid with generous outer margins (`15–25 mm` on A1/A0, `10–15 mm` on A3) and consistent gutters (`6–10 mm`). Batch guide creation inside `CompoundCommandBuilder.create()`.

## 2. Architectural Narrative & Orthographic Hierarchy

- **Visual reading order:** Concept & Context -> Hero Exterior/Interior Render (40–55% visual weight) -> Orthographic Plans, Sections & Elevations -> Analytical Diagrams (site, sun, circulation, program, exploded axonometric) -> Material / Detail Callouts -> Title Block.
- **Orthographic alignment:** Align floor plans with sections and elevations along shared datum guides at matching scales (`1:50`, `1:100`, `1:200`, `1:500`). Use `DrawingScale` from `/drawingscale.js` when configuring or reading document drawing scales.
- **Whitespace & restraint:** Keep 20–30% breathing room. Avoid heavy drop shadows, ornamental borders, or busy textured backgrounds.
- **Color discipline:** Use a neutral canvas (`#FFFFFF`, warm archival paper `#F6F4EF`, or dark charcoal `#16181A` for night-render boards) plus one restrained accent color for section cuts, site boundaries, callouts, and diagram highlights.

## 3. Typography & Mandatory Architectural Graphics

- **Type hierarchy (4–5 levels max):** Clean modernist sans-serif (or restrained serif pairing):
  1. Project Title
  2. Uppercase Tracked Section Headers
  3. Drawing Title + Scale (e.g., `GROUND FLOOR PLAN  1:100`)
  4. Concise Body Narrative (40–65 characters per line)
  5. Micro Legend / Captions
- **Required drawing conventions:**
  - Graphic scale bar (stays accurate when printed at reduced size)
  - Minimal North arrow on every site and floor plan
  - Consistent section-cut lines with arrowheads (`linestyle.js`, `examples/arrowheads.js`)
  - Elevation datum markers
  - Clean bottom or side title block (Project, Location, Sheet No., Scale, Date, Studio/Author)

## 4. Affinity MCP Build & Visual Critique Loop

1. **Preflight:** Read `preamble`, call `search_sdk_hints`, and check the relevant SDK topics: `document.js`, `drawingscale.js`, `pictureframeinterface.js`, `storybuilder.js`, `linestyle.js`, `commands.js`, `examples/addGuides.js`, and `examples/cropMarks.js`.
2. **Layer organization:** Group content semantically:
   - `00_BACKGROUND_GRID`
   - `01_HERO_RENDERS`
   - `02_ORTHOGRAPHIC_DRAWINGS`
   - `03_DIAGRAMS`
   - `04_ANNOTATIONS_TEXT`
   - `05_TITLE_BLOCK`
3. **Batch mutations:** Group node/guide operations in `CompoundCommandBuilder.create()` and execute with `doc.executeCommand(cmd, false)` for clean single-step undo.
4. **Visual critique:** Run `render_spread` (and `render_selection` on the title block or dense callouts) after each major pass. Verify:
   - 3-meter / thumbnail readability
   - Orthographic datum alignment between plans, sections, and elevations
   - Text legibility and zero overflow
   - Consistent margins and gutters
   - Caption contrast over renders (use subtle scrims or place captions in clean margins)

## 5. Print & PDF Export Checklist

- Verify all fonts are installed via `DocumentApi.enumerateFontNames` before export.
- Confirm bleed and crop marks (`examples/cropMarks.js`) for print sheets.
- Confirm output format, page/spread area, resolution, and Desktop path (`Application.userDesktopPath`) with the user before exporting.
