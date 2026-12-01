---
title: "Typography Options"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/typography-options/
source_modified: 2025-01-10
---

# Typography Options

Blocks with text (Text, Button, Group, Column, Container …) have a **Typography** drop-down in their toolbar. Its values are written as Phenix classes, and most can be set per screen size with the screen tabs.

![Typography options](/images/2025/01/09-typography-png.avif)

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

The classes are listed on [Typography](/design-system/content/typography). The original docs also listed Coloured Words and Gradient Words; those two buttons are switched off in the v2 code.

## Text colours

The colour pickers offer the colours of the Phenix palette (primary, secondary, status and brand colours) and the theme's own colours from `theme.json`, so content stays on brand. A theme changes the Phenix colours through CSS variables (see [CSS Customize](/design-system/getting-started/css-customize)).

![Colour options](/images/2025/01/colors-ops-png.avif)
