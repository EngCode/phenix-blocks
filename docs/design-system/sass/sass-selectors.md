---
title: "Sass Selectors"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/sass-selectors/
source_modified: 2025-01-07
---

# Sass Selectors

`src/sass/assets/_selectors.scss` holds placeholder selectors: groups of declarations you add to your own rules with `@extend`. A placeholder writes no CSS until it is extended, and extending it groups your selector with the others that use it, which keeps the output small.

```scss
@import 'path/to/pds-blocks/src/sass/assets/selectors';

.my-badge {
    @extend %inline-block;
    @extend %nowrap;
}
```

(The original post for this page repeated the Sass Variables page; this list is written from the source.)

| Placeholder | What it sets |
|---|---|
| `%reset-space` | no padding or margin |
| `%reset-list` | no list style, no padding, no vertical margins |
| `%reset-control` | no border or padding, no focus outline |
| `%select-reset` | `appearance: none` |
| `%inline-block` | `display: inline-block; vertical-align: middle` |
| `%flexbox` | `display: flex; flex-wrap: wrap` |
| `%clear-after` | an empty block that clears floats (for `::after`) |
| `%nowrap` | one line, hidden overflow, ellipsis |
| `%fast-motion` | `transition: all 300ms ease-in-out` |
| `%smooth-motion` | `transition: all 500ms linear` |
| `%slow-motion` | `transition: all 1s linear` |
| `%position-center` | `transform: translate(-50%, -50%)` (centre with `top`/`left: 50%`) |
| `%position-center-x` | `transform: translateX(-50%)` |
| `%position-center-y` | `transform: translateY(-50%)` |
| `%position-default` | `transform: translate(0)` |
| `%no-select` | the text can't be selected |
| `%select-arrow` | a gray arrow background at the end, as on selects |
| `%spinner-loader` | a spinning loader as a centred background image |
| `%overlay` | `position: relative` and an absolutely placed `::before` layer at `--opacity` (0.75) |
| `%backface-visibility` | `translateZ(0)` and hidden backface (smoother animations) |

`@extend` only works within the same build: a placeholder from Phenix can be extended in your own Sass that imports `_selectors.scss`, not from a separate stylesheet.
