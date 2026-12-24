---
title: "Grid Filter"
verified: 2026-12-18
---

# Grid Filter

`.gridFilter()` shows only the items of a grid that match the clicked control, without reloading the page. It is Phenix's own code: no library is loaded.

```html live
<div class="px-filter" data-normal="light" data-active="primary">
    <div class="flexbox flow-wrap mb-20" role="group" aria-label="Filter">
        <button type="button" class="btn small me-10 primary" data-filter="all">All</button>
        <button type="button" class="btn small me-10 light" data-filter=".design">Design</button>
        <button type="button" class="btn small me-10 light" data-filter=".code">Code</button>
    </div>
    <div class="row row-cols-1 row-cols-md-3 gpy-30">
        <div class="col px-filter-item design"><div class="pd-20 radius-md bg-offwhite-primary">Logo</div></div>
        <div class="col px-filter-item code"><div class="pd-20 radius-md bg-offwhite-secondary">Theme</div></div>
        <div class="col px-filter-item design code"><div class="pd-20 radius-md bg-offwhite-success">Website</div></div>
    </div>
</div>
```

```js
Phenix('.px-filter').gridFilter();
```

The WordPress integration runs it on every `.px-filter`. The [Posts Query](/blocks/query) **Filter Bar** prints this markup with the post's terms as `px-term-{ID}` classes.

## Behaviour

- Every element with `data-filter` inside the wrapper is a control. `data-filter="all"` (or `*`) shows every item; any other value is a CSS selector the items must match, such as `.design` or `.design, .code`.
- Items that don't match get `px-filter-hidden` (`display: none`); matching items that were hidden fade in.
- The active control gets the active classes and `aria-pressed="true"`; the others get the normal classes and `aria-pressed="false"`. Controls that are not buttons get `role="button"` and `tabindex="0"`, and work with Enter and Space.
- On load, the control that already has the active classes is applied (else the first control), without a fade.
- `.px-masonry` grids inside the wrapper are laid out again after each change.
- The wrapper fires `filter-changed`, with the selector in `event.detail.filter`.
- It runs once per wrapper, however many times it is called.

Don't use it on a slider: hidden slides break the slider.

## Options

| Option | Attribute | Default | Notes |
|---|---|---|---|
| `items` | `data-items` | `.px-filter-item` | the items to filter, inside the wrapper |
| `active` | `data-active` | `px-item-active` | classes of the active control (space-separated) |
| `normal` | `data-normal` | none | classes of the other controls |
| `duration` | `data-duration` | `300` | fade-in time in ms |
