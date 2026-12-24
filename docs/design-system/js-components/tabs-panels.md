---
title: "Tabs & Panels"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/tabs-panels/
source_modified: 2025-01-10
---

# Tabs & Panels

`.tabs()` shows one panel at a time and switches panels from a list of tab buttons.

```html live
<div class="px-tabs">
    <ul class="tabs-navigation reset-list flexbox">
        <li data-tab="tab-1" class="pdy-10 pdx-15 fs-14 bg-offwhite-gray color-gray">Tab 1</li>
        <li class="pdy-10 pdx-15 fs-14 bg-offwhite-gray color-gray"><a href="#tab-2">Tab 2</a></li>
        <li data-tab="tab-3" class="pdy-10 pdx-15 fs-14 bg-offwhite-gray color-gray">Tab 3</li>
    </ul>
    <div class="tabs-panels">
        <div class="tab-panel bg-white pd-20" id="tab-1">Panel 1</div>
        <div class="tab-panel bg-white pd-20" id="tab-2">Panel 2</div>
        <div class="tab-panel bg-white pd-20" id="tab-3">Panel 3</div>
    </div>
</div>
```

```js
Phenix('.px-tabs').tabs();
```

In WordPress the plugin already runs `Phenix('.px-tabs').tabs()` on every page.

## How it works

- The wrapper holds the navigation (`.tabs-navigation` by default) and the `.tab-panel` elements. The panels must be siblings, and each needs an `id`.
- A tab button is any element in the navigation with `data-tab="{panel id}"`, or a link with `href="#{panel id}"`. For a link that is the only thing in its `li` (no spaces or line breaks around it), the `li` is marked active instead of the link.
- On load, the panel and the button at position `active` (0 = the first) get the `active` class; the other panels get `hidden`.
- A click fades in the panel (with the panel's `data-display` value, default `block`) and hides the other active panel. The clicked button gets `active` and its siblings lose it.
- Buttons get `role="button"` and `tabindex="0"`.
- If the page URL has the `#id` of a panel, that panel (and its button) is opened when the page loads, with or without `data-hash`. Only panels of the same wrapper are checked.

## Style

Navigation items get a pointer cursor and a colour transition. The active item is white with the primary colour; add `.custom` to the navigation to turn that default off and style `.active` yourself:

```css
.tabs-navigation.custom .active {
    border-bottom: 2px solid var(--primary-color);
}
```

## Events

`tab-showed` (once per change) and `tab-hidden` fire on the panels.

```js
Phenix('#tab-2').on('tab-showed', event => {
    console.log('Tab 2 is visible');
});
```

## Options

| Option | Attribute (on the wrapper) | Default | Description |
|---|---|---|---|
| `active` | `data-active` | `0` | position of the tab opened on load |
| `navigation` | `data-navigation` | `.tabs-navigation` | selector of the navigation inside the wrapper |
| `hash_url` | `data-hash` | off | also write the panel's `#id` to the URL when a tab is clicked |

Panel attribute: `data-display` sets the `display` value of a shown panel (for example `flex`).
