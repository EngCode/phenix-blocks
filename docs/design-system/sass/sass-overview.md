---
title: "Sass Overview"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/sass-overview/
source_modified: 2025-01-06
---

# Sass Overview

The Phenix CSS is built from the Sass sources in `src/sass/` with Dart Sass (the `sass` npm package). The built files in `assets/css/` are committed; never edit them by hand.

## Building

```bash
npm run sass          # watch src/sass and rebuild on change
npm run build:sass    # build once (compressed, with source maps), then check the admin sheets
npm run build         # everything: TypeScript, Sass, animations, blocks
```

Every `.scss` file in `src/sass/` whose name doesn't start with `_` becomes a CSS file in `assets/css/`.

## Entry files

| File | Output | What it is |
|---|---|---|
| `phenix.scss` / `phenix-rtl.scss` | `phenix.css` / `phenix-rtl.css` | reset, grid, theme variables, components, forms, WordPress and Splide integration |
| `phenix-utils.scss` / `phenix-utils-rtl.scss` | `phenix-utils.css` / `-rtl` | the utility classes |
| `pds-editor-canvas.scss` (+ RTL) | `pds-editor-canvas.css` | block-editor rules, loaded only inside the editor canvas |
| `pds-phenix-ui.scss` (+ RTL) | `pds-phenix-ui.css` | Phenix partials scoped under `.pds-ui` for the plugin's admin screens and editor sidebar |
| `pds-admin.scss` (+ RTL) | `pds-admin.css` | the plugin's own admin UI |
| `admin.scss` (+ RTL) | `admin.css` | the Phenix controls in the block editor |

The RTL entry files differ only in the direction variables (and the default font). `npm run check:admin-css` fails if an admin sheet has a selector outside the plugin's scope.

## Folders

| Folder | Contents |
|---|---|
| `assets/` | `_mixin.scss` (imports the mixins in `mixin/`), `_selectors.scss` (placeholder selectors), `_reset.scss`, `_reset-classes.scss` |
| `assets/mixin/` | breakpoints, logical margin/padding, grid gap, `Repeater`, `REM()` |
| `grid/` | containers, rows, columns, gutters, flexbox helpers |
| `components/` | breadcrumb, buttons, dropdown, navigation, slider, tables, tabs |
| `form/` | form controls, option controls, uploader, form repeater |
| `utilities/` | spacing, sizes, typography, colours, borders, position, visibility, effects, plugin helpers (media, progress, loaders) |
| `integration/` | WordPress and Splide styles |
| `admin/` | the plugin's admin and editor styles |
| `src/animations/` | the animation sheets, built separately with `npm run animate` / `build:animate` into `assets/css/animations/` |

## Theme variables

The colours, fonts and other design tokens are CSS variables, written by `_theme.scss` and `utilities/_colors.scss` to `$px-root` (`:root` by default). See [CSS Customize](/design-system/getting-started/css-customize) to change them without rebuilding. `_customize.scss` is an older copy of the theme variables and is not imported by any entry file.

## Using the Sass in your own build

Import the mixins and selectors, set the direction variables first, and use them in your own styles:

```scss
$direction: ltr;
$direction-reverse: rtl;
$direction-start: left;
$direction-end: right;

@import 'path/to/pds-blocks/src/sass/assets/mixin';
@import 'path/to/pds-blocks/src/sass/assets/selectors';

.my-card {
    @include padding_inline(REM(20));
    @include medium() { @include padding_inline(REM(30)); }
}
```

See [Sass Variables](/design-system/sass/sass-variables), [Mixin & Functions](/design-system/sass/mixin-functions) and [Sass Selectors](/design-system/sass/sass-selectors).
