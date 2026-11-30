---
title: "Sass Variables"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/sass-variables/
source_modified: 2025-01-06
---

# Sass Variables

Phenix has few Sass variables: most design values are CSS variables (see [CSS Customize](/design-system/getting-started/css-customize)). The Sass variables are about the writing direction and the breakpoints.

## Direction

Each entry file sets four variables; the RTL files swap them. Use them instead of `left` / `right` so one source builds both directions.

| Variable | LTR | RTL |
|---|---|---|
| `$direction` | `ltr` | `rtl` |
| `$direction-reverse` | `rtl` | `ltr` |
| `$direction-start` | `left` | `right` |
| `$direction-end` | `right` | `left` |

```scss
.my-label {
    float: $direction-start;
    margin-#{$direction-end}: REM(10);
    text-align: $direction-start;
}

@if ($direction == 'rtl') {
    .my-arrow {transform: scaleX(-1);}
}
```

## Breakpoints

Defined in `assets/mixin/_breakpoints.scss` and used by the [breakpoint mixins](/design-system/sass/mixin-functions#breakpoints):

| Variable | Value |
|---|---|
| `$xs-end` | 499px |
| `$sm-start` / `$sm-end` | 500px / 767px |
| `$md-start` / `$md-end` | 768px / 1199px |
| `$lg-start` / `$lg-end` | 1200px / 1399px |
| `$xl-start` / `$xl-end` | 1400px / 2560px |

## Build switches

These `!default` variables let the admin build reuse the Phenix partials. Leave them alone for front-end builds.

| Variable | Default | Used for |
|---|---|---|
| `$px-root` | `:root` | the selector the theme and colour variables are written to (the admin build uses `:where(:root)`, so a theme's values win) |
| `$px-root-props` | `true` | write non-variable properties such as `interpolate-size` on the root |
| `$px-reset-page` | `true` | page-level reset rules (`html`, `body`, `:root`, view transitions) |
| `$px-reset-classes` | `true` | the reset helper classes (`.reset-list`, `.reset-button` …) |
