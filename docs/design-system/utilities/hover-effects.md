---
title: "Hover Effects and Shadows"
verified: 2026-12-01
source: https://phenix-projects.test/blog/design-docs/hover-effects/
---

# Hover Effects and Shadows

Effect classes from `src/sass/utilities/_effects.scss`, in `phenix-utils.css`. In the editor they are under a block's **Effects Options** (see [Style Options](/editor/block-options/style-options#effects-options)).

## Hover effects

Every `pds-hvr-*` class gets `transition: all 0.3s`.

| Class | On hover |
|---|---|
| `.pds-hvr-scale-05`, `-10`, `-15`, `-25` | grows to 105 %, 110 %, 115 %, 125 % |
| `.pds-hvr-scale--05`, `--10`, `--15`, `--25` | shrinks to 95 %, 90 %, 85 %, 75 % |
| `.pds-hvr-gradient-move` | a gradient background grows to 300 % (it slides) |
| `.pds-hvr-gradient-move-revert` | the same, towards the other end |
| `.bg-hvr-gradient-rotation` | the gradient rotates once (applies while the class is present, not only on hover) |
| `.pds-hvr-floating` | moves up and down while hovered |
| `.pds-hvr-ringing` | shakes once |
| `.pds-hvr-tada`, `-flash`, `-pulse`, `-jello`, `-shakeX`, `-shakeY`, `-bounce`, `-rubberBand` | plays that attention animation once |

The attention animations (`tada` … `rubberBand`) use keyframes from the animations stylesheet (`assets/css/animations/`). The plugin loads it on every front-end page.

```html
<a href="#" class="btn primary pds-hvr-scale-05">Grows a little</a>
<div class="card bg-white bx-shadow-dp-2 pds-hvr-floating">…</div>
```

::: warning Known issue
The editor's hover list also offers **Highlight** (`pds-hvr-highlight`, meant to fade the siblings of the hovered element). Its CSS is commented out, so it does nothing.

Tracked as PB-176 (cleanup).
:::

## Always animated

| Class | Effect |
|---|---|
| `.pds-animate-floating` | floats up and down, forever |
| `.pds-animate-ringing` | shakes every 3 seconds |

## Transitions

`.transition-fast` (0.3s ease-in-out), `.transition-smooth` (0.5s linear) and `.transition-slow` (1s linear) set `transition: all` on an element, for its own `:hover` styles.

## Box shadows

Each class sets the `--box-shadow` variable, which `box-shadow` reads. `--shadow-color-dark` (`0,0,0`) and `--shadow-color-light` (`255,255,255`) can be changed on the element to tint the shadow.

| Classes | Look |
|---|---|
| `.bx-shadow-dp-1` … `.bx-shadow-dp-5` | soft shadows, from small to large |
| `.bx-shadow-dp-1y`, `.bx-shadow-dp-2y` | a shadow under the element only |
| `.bx-shadow-tw`, `-tw-sm`, `-tw-md`, `-tw-lg`, `-tw-xl`, `-tw-2xl` | the Tailwind shadow scale |
| `.bx-shadow-gls-dp-1` … `-3` | glass: inner highlights and a 2px backdrop blur |

## Text shadows

`.tx-shadow-dp-1` … `-5`, `.tx-shadow-dp-1y` and the Tailwind set `.tx-shadow-tw` … `-2xl`. See also [Typography](/design-system/content/typography).

## Scroll snapping

| Class | Effect |
|---|---|
| `.px-section-snap` | at most the screen's height, scrolls vertically and snaps each direct child `div` to the top (`.proximity` snaps only near a child) |
| `.px-section-snap-x` | the same, horizontally, at most the screen's width |
| `.px-section-snap-item` | a direct child that is a snap point even if it isn't a `div` |
| `.no-snap` | a direct child `div` that is not a snap point |

Snapping is off in the editor.
