---
title: "Style Options"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/styles-options/
---

# Style Options

Most Phenix blocks have a **Style Options** drop-down in the toolbar (the half-filled circle icon). Which options it shows depends on the block.

## Colours and background

- **Text Color**: a colour from the Phenix palette or the theme (written as a class such as `color-primary`), or a custom value (written as an inline `color`).
- **Background**: a colour, a gradient (with a rotation), an image or a video.
- For an image background:
  - **Size**: `bgs-*`, `bgw-*`, `bgh-*`
  - **Position**
  - **Repeat**: `bgr`, `bgr-x`, `bgr-y`, `bgr-n`
  - **Animation**: `bg-animated-x`, `bg-animated-y`, `bg-animated-zoom` …
  - **Parallax BG**: `bg-parallax`
- **Overlay**: **Dark**, **Light** or **Custom** (its own colour, gradient or image), with **Overlay Opacity** (written as `--opacity`).

See [Backgrounds](/design-system/utilities/backgrounds) and [Colors](/design-system/utilities/colors).

## Style properties

**Style Properties** in the block sidebar (**General Options**) chooses which extra options the block shows:

| Property | Adds |
|---|---|
| Margin | **Margin Options** in the toolbar, see [Padding and Margin](./spacing-options) |
| Padding | **Padding Options** in the toolbar |
| Border | **Border Options** in the toolbar, see [below](#border-options) |
| Radius | **Radius Size** and **Radius Direction** below the list |
| Display | **Responsive Display** below the list |
| Position | **Position Options** in the toolbar, see [Position Options](./position-options) |
| Animations | **Animation Options** in the toolbar |
| Effects | **Effects Options** in the toolbar |
| Marquee | **Marquee Direction** and **Speed** below the list |

Taking a property out of the list hides its options. Values you already set stay on the block.

### Radius

- **Radius Size**:
  - Tiny to xLarge: `radius-sm`, `radius-md`, `radius-lg`, `radius-xl`, `radius-xxl`
  - Circle: `radius-circle`
  - Rounded (pill): `radius-height`
  - Section: `radius-section`, `radius-section-x2`, `radius-section-x5`
- **Radius Direction** limits the radius to one side or corner: `radius-top`, `radius-bottom`, `radius-start`, `radius-end`, `radius-top-start` …

See [Borders](/design-system/utilities/borders).

### Responsive display

Choose several display classes, by screen size:
- Display: `display-flex`, `display-grid`, `display-block`, `flexbox`, `inline-block`, and the `-md`, `-lg` and `-xl` versions of each.
- Hiding: `hidden`, `hidden-sm-down`, `hidden-md-up`, `hidden-md-down` …

See [Display and visibility](/design-system/utilities/display-visibility).

### Marquee

**Marquee Left** (`px-marquee`) or **Marquee Right** (`px-marquee-reverse`) scrolls the block's content in a loop. **Speed** (default 15) is written as `data-speed`.

## Border options

- **Width**, per side (top, start, end, bottom) and per screen, with the same bound and reset buttons as padding.
  - Each width is written as a CSS variable (`--border-top: …`) together with a class (`border-top-custom`).
  - A block with no style set gets `border-solid`.
  - Sides without a width have no border. The width variables apply to the block itself only: child blocks don't inherit them.
- **Style**: solid, dashed or dotted.
- **Colour**: comes from the border colour classes.

See [Borders](/design-system/utilities/borders).

## Effects options

- **Hover Effects**:
  - grow or shrink (`pds-hvr-scale-05` … `-25`)
  - gradient moves
  - the attention effects (`pds-hvr-tada`, `-pulse`, `-bounce` …)

  See [Hover effects](/design-system/utilities/hover-effects).
- **Box Shadow**: `bx-shadow-dp-1` and the other presets.
- **Always Animated**: `pds-animate-floating`, `pds-animate-ringing`.
- **Other Effects**: flexbox grow/shrink and other helper classes.

## Animation options

- **Entrances Animation** (written as `data-animation`), with:
  - **Speed**
  - **Delay**
  - **Offset**
  - **Inset**
- An **Exit Animation**.
- Scroll-driven progress.
- **Use as Group** with a **Stagger**, to animate the children one after another.

See [Animations](/design-system/javascript/animations).
