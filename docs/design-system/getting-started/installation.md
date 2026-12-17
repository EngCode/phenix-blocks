---
title: "Installation"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/installation/
source_modified: 2025-01-06
---

# Installation

The Phenix Design System is a utility-first CSS framework (spacing, sizing, grid, colours …) with a small TypeScript runtime (`window.Phenix`) for components such as menus, popups, sliders and tabs. In this project it ships inside the Phenix Blocks plugin.

## In WordPress

Activate the Phenix Blocks plugin. On the front end it loads:

| Handle | File |
|---|---|
| `phenix` | `assets/css/phenix.css` (`phenix-rtl.css` on RTL sites) |
| `phenix-utils` | `assets/css/phenix-utils.css` (`phenix-utils-rtl.css` on RTL sites) |
| `phenix` (script) | `assets/js/phenix.js`, in the footer |

Plus the text and icon fonts chosen under Design System → Fonts. The block editor canvas gets the same CSS, so blocks look the same while editing. Admin screens never load `phenix.css`.

## Outside WordPress

Copy `assets/css/`, `assets/js/phenix.js` and `assets/lib/` (loaded on demand, for example Splide for sliders) from the plugin, keeping the folder layout, and link them:

```html
<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Page title</title>
    <link rel="stylesheet" href="assets/css/phenix.css">
    <link rel="stylesheet" href="assets/css/phenix-utils.css">
</head>
<body>
    <!-- content -->
    <script src="assets/js/phenix.js"></script>
</body>
</html>
```

For an RTL page use `dir="rtl"` and the `-rtl` stylesheets. Load your fonts and an icon font yourself, and set `--primary-font` / `--secondary-font` (see [CSS Customize](/design-system/getting-started/css-customize)).

`phenix.js` sets up its components on `DOMContentLoaded` (menus, popups, sliders, tabs, media, animations and the other `init()` steps), so the markup in these docs works without extra script. Libraries in `assets/lib/` are found next to the `phenix.js` script.

The `phenix-ui` package on npm and its CDN links are an older, separate release of the framework; they don't match this code.

## Where to start

Learn the class names for [spacing](/design-system/utilities/spacing), [sizing](/design-system/utilities/sizing), the [grid](/design-system/grid/flexbox-grid) and the [breakpoints](/design-system/getting-started/responsive) first: most layouts need only those.
