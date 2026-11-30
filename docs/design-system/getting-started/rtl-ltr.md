---
title: "RTL & LTR"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/rtl-ltr/
source_modified: 2025-01-06
---

# RTL & LTR

Phenix is built twice from the same Sass: once left-to-right and once right-to-left. Class names don't change between the two; only what "start" and "end" mean does.

## The RTL stylesheets

`phenix-rtl.css` and `phenix-utils-rtl.css` are the right-to-left builds. In WordPress the plugin loads them instead of the LTR files when the site language is RTL (`is_rtl()`), so there's nothing to switch. Outside WordPress, link the `-rtl` files and set `dir="rtl"` on `<html>`.

The RTL entry files (`phenix-rtl.scss`, `phenix-utils-rtl.scss`) only set the [direction variables](/design-system/sass/sass-variables) the other way round (and a different default font); everything else is shared.

## Logical class names

Classes that depend on the direction use **start** and **end** instead of left and right:

| Meaning | In LTR | In RTL | Examples |
|---|---|---|---|
| start (`s`) | left | right | `ms-10`, `pds-20`, `tx-align-start`, `float-start`, `pos-start-0`, `radius-start` |
| end (`e`) | right | left | `me-10`, `pde-20`, `tx-align-end`, `float-end`, `pos-end-0`, `border-end-1` |
| both sides (`x`) | left and right | | `mx-auto`, `pdx-15`, `gpx-20` |
| top and bottom (`y`) | | | `pdy-10`, `gpy-30` |

Vertical sides use `t` (top) and `b` (bottom): `mt-20`, `pdb-15`. Only `tx-align-left` and `tx-align-right` are fixed to a physical side.

## Your own CSS

- In Sass, use `$direction-start` / `$direction-end` and the [logical mixins](/design-system/sass/mixin-functions#logical-margin-and-padding) so your styles build for both directions.
- In plain CSS, prefer logical properties (`margin-inline-start`, `inset-inline-end`, `text-align: start`) so one stylesheet works in both.
- `.ltr` and `.rtl` force the direction of a single element, for example an LTR code sample on an Arabic page.
