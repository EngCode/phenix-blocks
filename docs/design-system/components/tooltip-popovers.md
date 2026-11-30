---
title: "Tooltips"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/tooltip-popovers/
source_modified: 2025-01-10
---

# Tooltips

Phenix has CSS-only tooltips: a small dark label that fades in above or below an element on hover. There is no JavaScript and no popover component (the original post had no content).

```html
<button class="btn primary tooltip" data-title="Saves your changes">Save</button>
<a href="#" class="tooltip-bottom" data-title="Opens in a new tab">Link</a>
```

- `.tooltip` or `.tooltip-top` shows the label above the element; `.tooltip-bottom` below it. Both are centred and at most 300px wide.
- The text comes from `data-title`. Without `data-title`, the `title` attribute is used (the browser's own tooltip then shows as well).
- The label is drawn in the element's `::after`, so it can't be used on elements that already use `::after` (for example the [breadcrumb](/design-system/components/breadcrumb) items) or on elements that can't have one, such as `<img>` and `<input>`.
- The label doesn't wrap lines, uses the secondary font at 12px, and is white on 75% black.

::: warning Matches any "tooltip" class
The base rule targets `[class*="tooltip"]`: any element whose class contains the word "tooltip" (for example a third-party `my-tooltip-box`) gets `position: relative` and an empty hidden `::after`.

Tracked as PB-169.
:::
