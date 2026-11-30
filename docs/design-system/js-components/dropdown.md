---
title: "Dropdown"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/dropdown/
source_modified: 2025-01-10
---

# Dropdown

`.dropdown()` shows and hides a list or panel when its toggle button is clicked. The wrapper holds the toggle and the target; the target must be a sibling of the toggle.

```html
<div class="px-dropdown">
    <button class="px-toggle btn small primary btn-icon-end fas fa-angle-down">Menu</button>
    <ul class="px-dropdown-list reset-list bg-white fs-14 w-min-200 bx-shadow-dp-1">
        <li><a href="#">Item one</a></li>
        <li><a href="#">Item two</a></li>
        <li><a href="#">Item three</a></li>
    </ul>
</div>
```

```js
Phenix('.px-dropdown').dropdown();
```

In WordPress the plugin already runs `Phenix('.px-dropdown').dropdown()` on every page.

## How it works

- The wrapper gets `position-rv`; the target gets `position-ab`, `z-index-dropdown`, `hidden` and the position classes (see below).
- A click on the toggle toggles the `px-active` class on the toggle and the target and shows or hides the target with the effect. Opening one dropdown closes the other open ones.
- A click anywhere outside the toggle and the target closes it. Clicks inside the target keep it open, except on links whose `href` starts with `#`.
- The toggle gets `role="button"` and `tabindex="0"`. A wrapper is set up once (it gets `px-mounted`).
- `.px-dropdown-list` has a light default style: items get `8px 15px` padding (unless they have a `pd*` class) and a divider line between them, and links inherit the text colour.

## Position

`data-position="Y, X"` (or the `position` option):

- **Y:** `bottom` (below the toggle, default) or `top` (above it). When the list is open, Phenix moves it above or below by itself, depending on the space left in the viewport, and checks again while the page scrolls.
- **X:** `start` (default), `center` or `end`: the list is aligned with the toggle's start, centre or end.

```html
<div class="px-dropdown" data-position="bottom, end">…</div>
```

## Effects

`data-effect` (or `effect.type`): `fade` (default) or `slide`, with `data-duration` (ms, default 300), `data-delay` (ms, default 0) and `data-display` (the `display` value when shown, default `block`).

Any other value (for example `custom`) turns the animation off: only the `px-active` class is toggled, and you show the list with your own CSS:

```css
.px-dropdown[data-effect="custom"] .px-dropdown-list.px-active {display: block;}
```

## Open on hover

Add `data-hover` to the wrapper: the CSS then shows the list while the mouse is over the wrapper. Clicking still works as usual.

```html
<div class="px-dropdown" data-hover>…</div>
```

## Options

Each option can be set in the `dropdown()` call or as an attribute on the wrapper; the attribute wins.

| Option | Attribute | Default | Description |
|---|---|---|---|
| `toggle` | `data-toggle` | `.px-toggle` | selector of the toggle button |
| `target` | `data-target` | `.px-dropdown-list` | selector of the list or panel |
| `active` | `data-active` | `px-active` | class added while open |
| `position` | `data-position` | `bottom, start` | see above |
| `exclude` | `data-exclude` | `.px-toggle` | elements inside the target that close the dropdown when clicked |
| `effect.type` | `data-effect` | `fade` | `fade`, `slide`, or anything else for no animation |
| `effect.duration` | `data-duration` | `300` | ms |
| `effect.delay` | `data-delay` | `0` | ms |
| `effect.display` | `data-display` | `block` | `display` value when shown |

::: warning Known issue
Closing the other open dropdowns looks for a `.px-toggle` element in their wrappers, so a custom `toggle` selector should still keep the `px-toggle` class on the button.

Tracked as PB-170.
:::
