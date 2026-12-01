---
title: "Position Options"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/responsive-position/
---

# Position Options

If **Position** is in a block's **Style Properties** list (see [Style Options](./style-options#style-properties)), the block gets a **Position Options** drop-down in the toolbar, with screen tabs.

| Control | Classes |
|---|---|
| Top, Start, End, Bottom (−2500 to 2500 px) | `pos-top-20`, `pos-start-md-0` … (0–50 in steps of 5; see the known issue below) |
| **Bound** (start/end, top/bottom) | typing in one side sets both |
| **Position Type** | `position-rv` (relative), `position-ab` (absolute), `position-fx` (fixed), `position-st` (sticky) and `position-none` (static). **Sticky(S)** adds `data-sticky="sticky-absolute"`: the block becomes fixed at the top once the page scrolls past it (see sticky elements in [UI effects](/design-system/javascript/ui-effects)) |
| **Index Order** | `z-index-1` … `z-index-10`, `z-index-header`, `z-index-modal`, `z-index-dropdown` |
| **Preset Position** | `position-full` (fills the parent), `pos-center`, `pos-center-x`, `pos-center-y`, `pos-after-x` / `-y`, `pos-before-x` / `-y` |

An absolute block is placed against its nearest positioned parent, so set the parent's **Position Type** to **Relative**.

::: warning Known issue
The fields accept any number from −2500 to 2500, but only 0–50 in steps of 5 have CSS. The spacing collector covers padding and margin, not positions, so other values (such as `pos-top-17` or `pos-top--10`) write a class that does nothing.

Tracked as PB-230.
:::

Related: [Other utilities](/design-system/utilities/other-utilities).
