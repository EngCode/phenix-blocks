---
title: "Layout Options"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/layout-options/
---

# Layout Options

Container, Group, Row, Column, Popup and the query blocks lay out their children with Phenix flexbox.
- On a **Group** or **Container**, turn on **Flexbox Layouts** (the columns button in the toolbar).
- **Row** and the query blocks always use flexbox.

The layout drop-down then has screen tabs with:

| Control | Classes |
|---|---|
| **Flexbox Alignment** | the alignment classes (`align-center-x`, `align-between` …), per screen |
| **Self Align** (on a column) | `align-self-start`, `-center`, `-end`, per screen |
| **Gap-X Space**, **Gap-Y Space** (0–70 in steps of 10) | `gpx-20`, `gpy-md-30` … on the inner wrapper. A value of 5 saved before 2.0.0-alpha.2 has no CSS (`gpx-5`); set it to 0 or 10 |
| **Gap Y fix** | `gpy-fix` |
| **Reverse**, **Stacked**, **Nowrap** | `flow-reverse`, `flow-columns`, `flow-nowrap`, per screen |
| **Equal Cols.** | the children share the width; **Columns Number** sets how many per row (`row-cols-3` …) |
| **Masonry** | `px-masonry`: a masonry grid |

When the block is a slider, the flow options are hidden and the slider options take their place. See [Carousel Slider](/design-system/js-components/carousel-slider) and [Flexbox grid](/design-system/grid/flexbox-grid).

## Sizes

Most layout blocks also have a sizes group. Each control can be set per screen:
- **Width Sizes**, **Min Width**, **Max Width**
- **Height Sizes**, **Min Height**, **Max Height**

They are written as the sizing classes (`w-320`, `w-max-1200`, `h-min-50vh` …). See [Sizing](/design-system/utilities/sizing).

## Column sizes

A Column's size is a number of grid columns (1–12) or **Auto**, per screen: `col-6`, `col-md-4`, `col-auto`. See [Columns](/design-system/grid/columns).

## Component size

The Button block's **Size** (Tiny, Small, Normal, Large, xLarge) can change per screen: `small`, `large-md` …
