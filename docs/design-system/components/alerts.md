---
title: "Alerts"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/alerts/
source_modified: 2025-01-08
---

# Alerts

Phenix has no alert component class. An alert is a box built from utilities: spacing, a background colour and a radius. `.alert-box` in the examples is only a name to target the box (for example with the remove button below); it has no CSS.

## Light alerts

Use the light `bg-offwhite-*` backgrounds with the document's text colour.

```html live
<div class="alert-box pdy-15 pdx-20 radius-sm bg-offwhite-gray mb-15">
    <strong>Note:</strong> gray background.
</div>
<div class="alert-box pdy-15 pdx-20 radius-sm bg-offwhite-warning mb-15">
    <strong>Warning:</strong> light warning background.
</div>
<div class="alert-box pdy-15 pdx-20 radius-sm bg-offwhite-success mb-15">
    <strong>Done:</strong> light success background.
</div>
<div class="alert-box pdy-15 pdx-20 radius-sm bg-offwhite-info mb-15">
    <strong>Info:</strong> light info background.
</div>
<div class="alert-box pdy-15 pdx-20 radius-sm bg-offwhite-danger mb-15">
    <strong>Error:</strong> light danger background.
</div>
```

## Solid alerts

Use the solid theme backgrounds with a text colour that contrasts with them.

```html live
<div class="alert-box pdy-15 pdx-20 radius-sm bg-dark color-white mb-15">Dark</div>
<div class="alert-box pdy-15 pdx-20 radius-sm bg-warning color-dark mb-15">Warning</div>
<div class="alert-box pdy-15 pdx-20 radius-sm bg-success color-white mb-15">Success</div>
<div class="alert-box pdy-15 pdx-20 radius-sm bg-info color-white mb-15">Info</div>
<div class="alert-box pdy-15 pdx-20 radius-sm bg-danger color-white mb-15">Danger</div>
```

## Dismissible alerts

An element with the `.remove-item` class removes its target when clicked. The target is the selector in `data-target`; without `data-target` it uses an `href` that is an `#id`, and without both it removes the element's parent. An `href` of `#` or `javascript:…` is ignored, so a close link works too. `data-relation` says where to look for the target:

| `data-relation` | Removes |
|---|---|
| `ancestor` (default) | the closest ancestor that matches the selector |
| `sibling` | every sibling that matches the selector |
| `global` | the first element on the page that matches the selector |
| `closest` | the element itself if it matches, or its nearest ancestor that does |

A `<button>` with `data-target` is the clearest markup.

```html live
<div class="alert-box pdy-15 pdx-20 radius-sm bg-offwhite-warning mb-15 flexbox align-between align-center-y">
    <p class="mb-0"><strong>Warning:</strong> this alert can be closed.</p>
    <button type="button" class="remove-item fas fa-times color-inherit bg-transparent border-reset" data-target=".alert-box" aria-label="Close"></button>
</div>
```

The click handler is set up by `Phenix(document).utilities()` (the "other" group), which the plugin runs on every page.

## Alerts with icons

Add a font icon before the text; `.tx-icon` or a margin utility keeps a gap between them.

```html live
<div class="alert-box pdy-10 pdx-15 radius-sm bg-danger color-white mb-15 flexbox align-between align-center-y">
    <p class="mb-0"><i class="fas fa-exclamation-circle fs-20 me-10"></i> Something went wrong.</p>
    <button type="button" class="remove-item fas fa-times color-inherit bg-transparent border-reset" data-target=".alert-box" aria-label="Close"></button>
</div>
```

The icon class names depend on the icon font chosen under Design System → Fonts (Font Awesome is shown here).
