---
title: "Mixin & Functions"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/mixin-functions/
source_modified: 2025-01-07
---

# Mixin & Functions

The mixins live in `src/sass/assets/mixin/` and are all imported by `assets/_mixin.scss`. They need the [direction variables](/design-system/sass/sass-variables) to be set first.

## Breakpoints

One mixin per screen size. Without an argument the styles apply from the size's start width up; with `'down'` (or `'max'`) up to its end width.

| Mixin | Up (`min-width`) | `'down'` (`max-width`) |
|---|---|---|
| `xSmall()` | 0 | 499px |
| `small()` | 500px | 767px |
| `medium()` | 768px | 1199px |
| `large()` | 1200px | 1399px |
| `xlarge()` | 1400px | 2560px |

```scss
.my-title {
    font-size: REM(22);
    @include medium() { font-size: REM(28); }
    @include small('down') { text-align: center; }
}
```

When you write the same property for several sizes with the "up" form, write them from small to large, so the larger size comes last and wins.

## Logical margin and padding

Direction-aware shorthands. `$flow` is `'both'` (default), `'start'` or `'end'`.

| Mixin | `'both'` | `'start'` | `'end'` |
|---|---|---|---|
| `margin_inline($size, $flow)` | start and end margin | start margin | end margin |
| `padding_inline($size, $flow)` | start and end padding | start padding | end padding |
| `margin_block($size, $flow)` | top and bottom margin | top | bottom |
| `padding_block($size, $flow)` | top and bottom padding | top | bottom |

"Start" is left in LTR and right in RTL. Sass treats `-` and `_` the same in names, so `padding-inline()` works too.

```scss
.my-chip {
    @include padding_inline(REM(12));
    @include margin_inline(REM(5), 'end');
}
```

## Grid gap

`grid_gap($size, $flow)` writes the gutter rules of a row: negative side margins on the row and side padding on its columns (`'x'`), a bottom margin on the columns (`'y'`), or both (`'both'`, default). It is what the `gp-*`, `gpx-*` and `gpy-*` classes are built with.

```scss
.my-row { @include grid_gap(REM(24), 'x'); }
```

## Repeater

`Repeater($start, $end, $name, $property, $unit, $step)` writes one class per step:

```scss
@include Repeater(0, 100, 'pd', 'padding', 'px', 5);
// .pd-0 {padding: 0px} .pd-5 {padding: 5px} … .pd-100 {padding: 100px}
```

## REM()

`REM($size, $base: 16)` converts pixels to `rem`: `REM(24)` is `1.5rem`. Phenix writes sizes this way so they follow the [responsive rem](/design-system/content/default-reset#responsive-rem).

## Registered CSS properties

`_mixin.scss` also registers `--gradient-rotation` and `--rotation` (angles), `--alpha-present` (a number), and `--background` and `--border-color` (colours) with `@property`, so they can be animated and transitioned.
