---
title: "Tooltips"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/tooltip-popovers/
source_modified: 2025-01-10
---

# Tooltips

Phenix has CSS-only tooltips: a small dark label that fades in above or below an element on hover. There is no JavaScript and no popover component (the original post had no content).

```html live height=140
<button type="button" class="btn primary tooltip mt-40" data-title="Saves your changes">Save</button>
<a href="#" class="tooltip-bottom ms-20" data-title="Opens in a new tab">Link</a>
```

- `.tooltip` or `.tooltip-top` shows the label above the element; `.tooltip-bottom` below it. Both are centred and at most 300px wide.
- The text comes from `data-title`. Without `data-title`, the `title` attribute is used (the browser's own tooltip then shows as well).
- The label is drawn in the element's `::after`, so it can't be used on elements that already use `::after` (for example the [breadcrumb](/design-system/components/breadcrumb) items) or on elements that can't have one, such as `<img>` and `<input>`.
- The label doesn't wrap lines, uses the secondary font at 12px, and is white on 75% black.

- Only `.tooltip`, `.tooltip-top` and `.tooltip-bottom` get `position: relative` and the label. Other classes that contain the word, such as a third-party `my-tooltip-box`, are left alone.
