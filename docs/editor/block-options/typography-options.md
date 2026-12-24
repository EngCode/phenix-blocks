---
title: "Typography Options"
verified: 2026-12-24
source: https://phenix-projects.test/blog/blocks-docs/typography-options/
source_modified: 2025-01-10
---

# Typography Options

Blocks with text (Text, Button, Group, Column, Container …) have a **Typography** drop-down in their toolbar. Its values are written as Phenix classes, and most can be set per screen size with the screen tabs.

![The Typography drop-down open in the toolbar of a Text Element](/images/editor/typography.webp)

| Option | Classes it uses |
|---|---|
| Font family | `primary-font`, `secondary-font`, `style-font` |
| Font size | `fs-*`, `h1`–`h6`, `display-h*` (per screen) |
| Font weight | `weight-thin` … `weight-black` |
| Line height | `lineheight-*` |
| Text shadow | `tx-shadow-*` presets |
| Alignment | `tx-align-start/center/end/justify` (per screen) |
| Text styles | uppercase, capitalize, underline, line-through, LTR/RTL, no-wrap |
| Clip Text | the background (for example a gradient) shows through the letters |
| Counter | animated count-up of a number (`px-counter`) |

The classes are listed on [Typography](/design-system/content/typography).

## Text colours

The colour pickers offer the colours of the Phenix palette (primary, secondary, status and brand colours) and the theme's own colours from `theme.json`, so content stays on brand. A theme changes the Phenix colours through CSS variables (see [CSS Customize](/design-system/getting-started/css-customize)).

![The text color list open in the block toolbar](/images/editor/text-colors.webp)
