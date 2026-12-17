---
title: "Position Options"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/responsive-position/
---

# Position Options

If **Position** is in a block's **Style Properties** list (see [Style Options](./style-options#style-properties)), the block gets a **Position Options** drop-down in the toolbar, with screen tabs.

| Control | Classes |
|---|---|
| Top, Start, End, Bottom (−2500 to 2500 px) | `pos-top-20`, `pos-start-md-0` … (0–50 in steps of 5 are Phenix classes; other values, such as `pos-top-17` or `pos-top--10`, get their CSS from the spacing collector) |
| **Bound** (start/end, top/bottom) | typing in one side sets both |
| **Position Type** | `position-rv` (relative), `position-ab` (absolute), `position-fx` (fixed), `position-st` (sticky) and `position-none` (static). **Sticky(S)** adds `data-sticky="sticky-absolute"`: the block becomes fixed at the top once the page scrolls past it (see sticky elements in [UI effects](/design-system/javascript/ui-effects)) |
| **Index Order** | `z-index-1` … `z-index-10`, `z-index-header`, `z-index-modal`, `z-index-dropdown` |
| **Preset Position** | `position-full` (fills the parent), `pos-center`, `pos-center-x`, `pos-center-y`, `pos-after-x` / `-y`, `pos-before-x` / `-y` |

An absolute block is placed against its nearest positioned parent, so set the parent's **Position Type** to **Relative**.

Values off the scale work like custom [padding and margin](./spacing-options): the spacing collector prints their CSS on the front end, and the editor adds the same CSS to the canvas as you type. Start and End use `inset-inline-start` / `inset-inline-end`, so they swap in RTL.

Related: [Other utilities](/design-system/utilities/other-utilities).
