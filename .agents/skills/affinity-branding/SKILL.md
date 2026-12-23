---
name: affinity-branding
description: >-
  Design brand identities, vector logo systems, color palettes, typography
  specimens, brand guideline boards, and collateral mockups in Affinity via MCP.
  Use when creating logos, visual identity explorations, style guides, brand
  sheets, or multi-asset brand kits.
---

# Branding & Visual Identity Workflow

## 1. Brand Brief & Document Structure

- **Confirm essentials before designing:** Brand name and tagline, target audience/positioning, 3 brand personality traits, primary contexts (favicon/avatar, signage, packaging, light/dark surfaces), and required deliverables.
- **Document type:**
  - Use an Artboard document (`!doc.isMultiPage`) with `DocumentCommand.createAddArtboard` (see `examples/artboardGrid.js`) for brand-kit explorations, logo lockup sheets, and multi-asset boards.
  - Use a multi-page spread document for a formal Brand Guidelines book.

## 2. Vector Logo & Mark Craft

- **Pure vector only:** Build brand marks from geometric primitives (`shapes.js`), precision Bezier curves (`curvesinterface.js`), and boolean compounds (`compoundoperationinterface.js`). Never rasterize logos.
- **Stress-test scalability & color:** Verify optical clarity at small sizes (`16–32 px` avatar/favicon), 1-color black (`#000000`), reversed white (`#FFFFFF`), and full brand color.
- **Standard lockup suite:**
  - Primary horizontal lockup
  - Stacked / vertical lockup
  - Icon / logomark only
  - Wordmark only
  - Positive & negative monochrome variants
  - Clearspace & minimum-size diagram

## 3. Color System & Typography Specification

- **60 / 30 / 10 palette discipline:** 1–2 primary brand colors, 2–3 neutrals (surface/paper, dark ink, muted grey), and 1–2 accent colors.
- **Swatch specification:** Label every swatch cleanly with HEX, RGB, CMYK, and intended usage role. Check WCAG contrast (`>= 4.5:1` for body text, `>= 3:1` for large headlines and UI marks).
- **Typography rules:** Limit to 1–2 complementary font families with an explicit modular scale (e.g., `1.25` or `1.333`), weight, tracking, and leading specs. Check font availability via `DocumentApi.enumerateFontNames` (and `fonts.js`) to avoid silent fallback substitution.

## 4. Brand Guideline Boards & Collateral

- **Recommended board progression:**
  1. Cover
  2. Logo Suite & Clearspace
  3. Color Palette & Usage Ratios
  4. Typography Specimen
  5. Brand Pattern / Graphic Motif / Iconography
  6. Collateral Applications (business card `85 × 55 mm` / `3.5 × 2 in`, letterhead, social avatar & banner)
- **Naming convention:** Use semantic artboard and layer names (`Brand_01_LogoSuite`, `Brand_02_Colors`, `Brand_03_Typography`, etc.).

## 5. Affinity MCP Visual QA & Deliverable Export

1. **Preflight:** Read `preamble`, call `search_sdk_hints`, and check relevant topics: `colours.js`, `fills.js`, `shapes.js`, `compoundoperationinterface.js`, `fonts.js`, `storybuilder.js`, `examples/artboardGrid.js`, and `examples/textOnCurvesAndShapes.js`.
2. **Visual critique:** Inspect spreads and individual marks with `render_spread` and `render_selection`. Check optical alignment (baseline and visual center beyond raw bounding boxes), kerning/tracking, swatch label alignment, and light-vs-dark legibility.
3. **Export confirmation:** Confirm Desktop destination (`Application.userDesktopPath`) and formats (SVG/PDF vectors + transparent PNG lockups) with the user before exporting.
