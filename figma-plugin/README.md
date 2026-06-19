# Web-ODS Page Builder — Figma plugin

Companion plugin for the **Design System Web Page Builder**. It reads the JSON spec
the tool exports and builds the page **into the currently open Figma file**, using the
real Web-ODS LifeLock Library components.

This is the piece that turns "the file opens but nothing populates" into a generated page:
browser apps can't write into Figma, but a plugin (running inside Figma) can.

## Install (development)

1. In Figma desktop: **Plugins → Development → Import plugin from manifest…**
2. Select `figma-plugin/manifest.json` from this repo.
3. The plugin now appears under **Plugins → Development → Web-ODS Page Builder**.

No build step is required — the plugin is plain JavaScript (`code.js` + `ui.html`).

## Use

1. In the Page Builder tool, choose the **Figma** export and download the spec JSON.
2. Open the blank Figma file you created in the Web-ODS project folder.
3. Run **Plugins → Development → Web-ODS Page Builder**.
4. Paste the spec JSON (or load the `.json` file) and click **Generate page**.

All four breakpoints are built side by side (each with a caption), to the right of any
existing content, then selected and zoomed into view.

## What it builds

- **Four breakpoints** — every spec is rendered at **XL (1440)**, **LG (1024)**,
  **MD (768)** and **SM (360)**, matching the `Widths` collection in the Web-ODS Theme
  file. XL/LG use the Desktop platform mode, MD uses Tablet, SM uses Mobile.
- **Auto-applied theme + platform** — each breakpoint frame has its **THEME** mode set
  from the spec's theme (e.g. LifeLock) and its **PLATFORM** mode set to
  `<brand> / <device>` (e.g. `LifeLock / Desktop`). All bound tokens — including those
  inside imported components — cascade-resolve from these modes.
- **Token-bound values, nothing hard-coded** — every padding, gap, corner radius, stroke
  weight, type size/line-height/letter-spacing and colour is bound to a Web-ODS Theme
  variable. Literal fallbacks are only used if the Theme library isn't enabled.
- **Product Hero** — instantiates the real `Product Hero Image` and `Plan Configurator`
  Web-ODS components and populates them from your authored content (caption, plan name,
  badge, rating, description, plan options, billing options, your-price summary, CTA,
  legal text), plus a product summary (which always sits directly under the hero image)
  and key-features list. The hero column switches from horizontal (XL/LG) to vertical
  (MD/SM).
- **Trustpilot** — heading + rating teaser + a review-card grid, with a note that the
  live rating/count/cells come from the Trustpilot API at publish time.
- Any other block type renders a labelled placeholder (extend `code.js` to add more).

## Known limitations

- **The Web-ODS LifeLock Library must be enabled** in the file for component import to
  succeed (the plugin imports components by key).
- **The Web-ODS Theme library must also be enabled** for token-bound output. The plugin
  imports variables by key from the Theme file and sets the THEME + PLATFORM modes on each
  breakpoint frame. Without it, the plugin falls back to literal values and modes can't be
  applied.
- **Hero image** uses the design-system placeholder. The exported spec stores uploaded
  images as base64 data URLs; wiring those into a fill is a follow-up enhancement.
- Plan/billing card mapping relies on the component's current layer naming
  (`title`, `subtitle`, `price`, `period`, `NEW`, `section-label`, `Button Label`,
  `legal-text`). If the library component is restructured, update the selectors in
  `populatePlanConfigurator()`.

## Extending

Add a new block by writing a `renderYourBlock(pageFrame, content, bp)` function and wiring
it into the `for` loop in `buildBreakpoint()`. Use `group(content, groupId)` for
non-repeatable field groups and `repeat(content, groupId)` for repeatable ones — these
mirror the spec shape produced by `src/utils/generateFigmaSpec.ts`.

To bind values to tokens, add the variable's published key to `TOKEN_KEYS`, then use the
helpers: `bindNum`/`bindPadding`/`bindRadius` for numeric fields, `fillVar`/`solid` for
colours, and `makeText(chars, role, colorToken)` for type (roles are defined in `ROLE`).
The `bp` argument carries that breakpoint's layout tokens (padding, gap, hero direction).
