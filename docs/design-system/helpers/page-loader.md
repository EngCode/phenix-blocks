---
title: "Page Loader"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/page-loader/
source_modified: 2025-01-10
---

# Page Loader

## Loading screen (WordPress)

Turn it on under **Design System → Loading Screen → Enable Loading Screen**. The plugin then prints a full-screen overlay at the top of `<body>` on front-end pages (not in the admin, the editor, the Customizer preview, feeds, embeds, AJAX or REST requests), and adds the `pds-loader` class to `<body>`.

Settings (the `pds_loading` option):

| Setting | Default |
|---|---|
| Type | `image` (an image), or `code` (your own HTML, filtered like post content) |
| Image | `assets/img/loading.svg` |
| Size | `3.5rem` (image width) |
| Background | `var(--body-bg, #fff)` |
| Text | a line under the spinner, when "show text" is on |
| Progress bar | a thin bar under the spinner, in the primary colour, when on |
| Theme template | when on, the theme's `template-parts/loading.php` is used instead of the plugin's markup |

How it hides:

- A tiny inline script adds `pds-loaded` to `<html>` as soon as the DOM is ready (and on back/forward navigation); the overlay then fades out in 0.3s.
- Without any script, CSS fades it out after 2.5s, so a page can never stay covered.
- Visitors who prefer reduced motion get no animation.

A theme's own `template-parts/loading.php` should use the same classes (`px-page-loader pds-page-loader`, `px-page-loader-content`, `px-page-loader-text`, `px-page-loader-progress`) so this CSS and script apply to it.

## Loading states for elements

`.px-loading`, `.px-loader` and `.px-loading-inline` cover an element with a light blurred layer and a spinner, until you remove the class. The element becomes `position: relative`; the layer keeps its border radius.

```html live
<button class="btn primary px-loading mb-20" disabled>Sending…</button>
<div class="px-loader radius-md h-min-25vh">The content that is loading.</div>
```

`.px-loader` also gets a light gray background, for image placeholders. Phenix uses `px-loading` on images and iframes while they lazy-load, and `px-is-loading` on media, timers and progress bars waiting to come into view.

The original post's collection of SVG spinners is not included here.
