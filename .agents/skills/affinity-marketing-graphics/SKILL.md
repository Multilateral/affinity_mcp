---
name: affinity-marketing-graphics
description: >-
  Design high-converting marketing graphics, social media campaigns, web banners,
  ad creatives, posters, flyers, and multi-format artboard suites in Affinity
  via MCP. Use when creating promotional visuals, social
  posts/stories/carousels, campaign kits, or multi-size marketing deliverables.
---

# Marketing Graphics & Campaign Workflow

## 1. Multi-Format Canvas & Safe-Zone Reference

Build multi-size campaigns as sibling **Artboards** in a single non-multi-page document (`!doc.isMultiPage`, `DocumentCommand.createAddArtboard`) so shared brand tokens stay consistent across every deliverable:

| Format | Dimensions | Safe-Zone / Print Notes |
| --- | --- | --- |
| Social Square | `1080 × 1080 px` | Keep key copy inside generous inner margin |
| Instagram Portrait (4:5) | `1080 × 1350 px` | High-attention feed format |
| Story / Reel Cover (9:16) | `1080 × 1920 px` | Keep top `250 px` and bottom `340 px` clear of UI overlays |
| LinkedIn / X / OG Banner | `1200 × 627 px` / `1200 × 630 px` | Verify thumbnail crop readability |
| YouTube Thumbnail | `1280 × 720 px` | Keep bottom-right clear of duration badge |
| Web Hero / Display Ads | `1920 × 1080 px`, `1600 × 900 px`, `728 × 90 px`, `300 × 250 px` | Simplify copy on narrow banners |
| Print Flyers / Posters | A5 (`148 × 210 mm`), A4 (`210 × 297 mm`), A3 (`297 × 420 mm`) | `300 DPI`, CMYK, `+3 mm` bleed |

## 2. Conversion Hierarchy & Visual Craft

- **3-second scan rule (1-2-3 hierarchy):**
  1. **Hook / Headline** — largest, highest contrast, max 5–8 words.
  2. **Hero Visual / Product / Render** — uncluttered focal subject.
  3. **Supporting Proof + Distinct CTA + Brand Mark**.
- **Text-over-image legibility:** Never place raw text over busy photography. Add a directional gradient scrim (`fills.js` / `transparencyinterface.js`), solid/frosted panel, or split-screen layout maintaining `>= 4.5:1` contrast.
- **Visual restraint:** Max 1–2 font families, 1 primary CTA accent color, uniform corner radii (`shapes.js`), generous button/card padding, and deliberate alignment (left-aligned editorial or centered hero).

## 3. Campaign Cohesion, Photo Grading & Built-In AI

- **Shared design tokens:** Define palette colors, type sizes, corner radii, and margins as constants at the top of the script so every artboard stays visually unified.
- **Photo grading:** Harmonize mixed photography with non-destructive raster adjustments (`ts/dom/*Adjustment*Api.d.ts`: Exposure, Curves, Vibrance, HSL, Colour Balance) and subtle layer effects (`layereffects.js`).
- **Built-in SDK AI:** Prefer Affinity's SDK AI APIs for bespoke campaign imagery or generative edits. If a call returns `NOT_ALLOWED`, report that AI permissions are disabled in Affinity settings and stop cleanly.
- **Carousels:** Keep header/footer anchors consistent, add slide indicators (e.g., `01 / 05`), and maintain visual flow across adjacent artboards.

## 4. Affinity MCP Build, Visual QA & Batch Export

1. **Preflight:** Read `preamble`, call `search_sdk_hints`, and inspect required SDK docs (`document.js`, `shapes.js`, `fills.js`, `transparencyinterface.js`, `storybuilder.js`, `layereffects.js`, `commands.js`, `examples/artboardGrid.js`).
2. **Structure & batching:** Batch artboard and node creation in `CompoundCommandBuilder.create()` with consistent layers per artboard: `BG`, `VISUAL`, `SCRIM`, `COPY`, `CTA`, `BRAND`.
3. **Visual QA:** Inspect **every** artboard with `render_spread` and `render_selection`. Verify thumbnail legibility, platform safe-zone clearance, text wrapping/overflow, balanced CTA button padding, and cross-format cohesion.
4. **Batch export:** Confirm formats (PNG/JPEG/WebP for digital; CMYK PDF with bleed for print) and Desktop paths (`Application.userDesktopPath`) with the user before exporting.
