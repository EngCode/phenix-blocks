---
title: "Accordion"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/accordion/
source_modified: 2025-01-10
---

# Accordion

`.collapse()` turns an element into a toggle button that shows and hides a target panel with a slide animation. Grouped under a parent, the toggles become an accordion: opening one panel closes the others.

## Collapse

```html live
<button class="btn collapse-btn" data-target="#more">Show more</button>
<div id="more" class="hidden">Hidden content.</div>
```

```js live
Phenix('.collapse-btn').collapse();
```

- The panel is shown when its computed `display` is `none`, and hidden otherwise. Start it hidden with `.hidden`.
- When the panel opens, the button and the panel get the `px-collapse-active` class; closing removes it.
- The button gets `role="button"` and `tabindex="0"`. A button is set up once (it gets `pxjs-done`), so calling `collapse()` again is safe.

### Options

Each option can be set in the `collapse()` call or as an attribute on the **button**; the attribute wins.

| Option | Attribute | Description |
|---|---|---|
| `target` | `data-target` | selector of the panel |
| `related` | `data-related` | look for the panel among the button's siblings instead of the whole page (`data-related="false"` or `"0"` turns it off) |
| `parent` | `data-parent` | selector of the group wrapper: opening a panel closes the other open panels in it |
| `hover` | | also open on mouse enter |

### Icons

If the button has a Font Awesome (`fa-…`) or UI Icons (`fi-…`) icon class, the icon changes while the panel is open: a name with `plus` becomes `minus` (`fa-plus` → `fa-minus`, `fi-plus` → `fi-minus`) and `down` becomes `up` (`fa-chevron-down` → `fa-chevron-up`, `fi-angle-down` → `fi-angle-up`). When another panel in the group closes, its button gets its own icon back.

## Accordion

In WordPress, any `.px-accordion` (without `.custom-accordion`) is set up for you: each `.accordion-btn` opens the `.accordion-content` next to it, and only one panel per `.px-accordion` is open at a time. Outside WordPress, run the same call yourself:

```js
Phenix('.px-accordion .accordion-btn').collapse({
    related: true,
    parent : '.px-accordion',
    target : '.accordion-content',
});
```

```html live
<div class="px-accordion">
    <div class="accordion-item mb-15 bg-white border-1 border-solid border-alpha-10 radius-sm">
        <h4 class="accordion-btn fs-15 pdx-20 pdy-10 mb-0 flexbox flow-reverse align-between align-center-y mouse-pointer fas fa-plus">
            First item
        </h4>
        <div class="accordion-content hidden pd-20 divider-t fs-14">First panel.</div>
    </div>
    <div class="accordion-item mb-15 bg-white border-1 border-solid border-alpha-10 radius-sm">
        <h4 class="accordion-btn fs-15 pdx-20 pdy-10 mb-0 flexbox flow-reverse align-between align-center-y mouse-pointer fas fa-plus">
            Second item
        </h4>
        <div class="accordion-content hidden pd-20 divider-t fs-14">Second panel.</div>
    </div>
</div>
```

Here the button and its panel are siblings inside `.accordion-item`, which is why `related` is on. Style the open item with the active class:

```css
.px-accordion .accordion-btn.px-collapse-active {
    color: var(--primary-color);
    background-color: var(--primary-offwhite);
}
```

### Open by default

Give the button and its panel `px-collapse-active` and leave `.hidden` off the panel. The icon is switched when the accordion is set up.

```html live
<div class="px-accordion">
    <div class="accordion-item">
        <h4 class="accordion-btn px-collapse-active flexbox flow-reverse align-between mouse-pointer fs-17 fas fa-plus">First item</h4>
        <div class="accordion-content px-collapse-active pdb-20">First panel, open on load.</div>
    </div>
    <div class="accordion-item">
        <h4 class="accordion-btn flexbox flow-reverse align-between mouse-pointer fs-17 fas fa-plus">Second item</h4>
        <div class="accordion-content hidden pdb-20">Second panel.</div>
    </div>
</div>
```

### Open on hover

Add `px-accordion-hover` to the wrapper: panels open when the mouse enters a button, and a click no longer closes an open panel.

## Events

`collapse-showed` and `collapse-hidden` fire on both the button and the panel.

```js
Phenix('.accordion-content').on('collapse-showed', event => {
    console.log('opened', event.target);
});
```
