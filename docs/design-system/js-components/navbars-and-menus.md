---
title: "Navbars and Menus"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/navbars-and-menus/
source_modified: 2025-01-10
---

# Navbars and Menus

`.menu()` turns nested lists into a multi-level dropdown menu. With the `.px-navigation` class the menu gets Phenix's default look, which you can change through CSS variables. The Navigation block outputs this markup.

```html live view=desktop height=240
<nav class="px-navigation hidden-md-down" data-id="main-menu" data-hover="true" data-arrow="fas fa-angle-down">
    <ul class="flexbox reset-list">
        <li><a href="#">Home</a></li>
        <li><a href="#">Services</a>
            <ul>
                <li><a href="#">Design</a></li>
                <li><a href="#">Development</a>
                    <ul>
                        <li><a href="#">Third level</a></li>
                    </ul>
                </li>
            </ul>
        </li>
        <li><a href="#">Contact</a></li>
    </ul>
</nav>

<button class="btn light menu-toggle hidden-lg-up" data-id="main-menu">Menu</button>
```

```js
Phenix('.px-navigation').menu();
```

In WordPress the plugin already runs `Phenix('.px-navigation').menu()` on every page.

## How it works

- Every `ul` and `.megamenu` directly inside an `li` becomes a submenu: it gets the `submenu` class and is hidden, and its `li` gets `submenu-item`. Any number of levels works.
- **Click mode** (default): a click on a submenu's link opens or closes it with the effect, and closes the open submenus next to it. The open `li` gets `px-submenu-active` (or your `sub_active` class); a closed one gets `px-submenu-deactivate`. The link itself is not followed.
- **Hover mode** (`data-hover`): on screens 1200px and wider, submenus are shown by CSS on hover, as dropdown panels (level 3+ opens to the side). It needs the `.px-navigation` class. On screens narrower than 1100px it falls back to click mode (also when the window is narrowed later). Submenu links get the `submenu-toggle` class.
- `data-arrow` adds icon classes and `arrow-icon` to each submenu's link, for a dropdown arrow at the end of the link.

## Mobile menu

`.menu-toggle` buttons open and close the menu. The button names the menu with `data-id` (or `href="#id"`); the menu gets the `px-menu-active` class.

- **`data-mobile="dropdown"`** (default): `data-id` becomes the menu's `id` (if it has none), and the toggle slides or fades the menu itself. Show the menu on small screens with your own classes, as it is hidden with `hidden-md-down` in the example.
- **`data-mobile="custom"`**: a copy of the menu is added before `</body>` as `<nav id="{data-id}" class="px-custom-menu">`: a centred, 300px wide panel (`--width`) over a dark backdrop. A click on the backdrop closes it. Submenus in the copy always slide. `data-effect="fade"` fades the panel in; without an effect it shows at once.

**Closing.** <kbd>Escape</kbd> closes, in this order: the open submenu that has the focus (the focus moves to its link), then an open mobile menu (the focus moves back to its toggle button), then every open submenu. On touch screens, a sideways swipe on an open `data-mobile="custom"` panel closes it; the panel follows the finger and snaps back on a short swipe. Toggle buttons get `aria-expanded`.

```html live view=phone height=360
<nav class="px-navigation hidden-md-down" data-id="phone-menu" data-mobile="custom" data-effect="fade" data-hover="true">
    <ul class="flexbox reset-list">
        <li><a href="#">Home</a></li>
        <li><a href="#">Services</a></li>
        <li><a href="#">Contact</a></li>
    </ul>
</nav>
<button class="btn primary menu-toggle hidden-lg-up fas fa-bars" data-id="phone-menu" aria-label="Menu"></button>
```

## Vertical menu

Add `.px-vertical` and drop the `flexbox` from the list. In hover mode, submenus open to the side instead of below; in click mode they open in place, which suits sidebars.

```html live height=230
<nav class="px-navigation px-vertical bg-white border-1 border-solid border-alpha-10" data-arrow="fas fa-angle-down">
    <ul class="reset-list">
        <li><a href="#">Account</a></li>
        <li><a href="#">Orders</a>
            <ul>
                <li><a href="#">Open orders</a></li>
                <li><a href="#">Returns</a></li>
            </ul>
        </li>
        <li><a href="#">Log out</a></li>
    </ul>
</nav>
```

## Mega menu

Put a `<div class="megamenu">` inside an `li` instead of a `ul`. Its `li` becomes `position: static`, so in hover mode the panel spans the full width of the navigation (give the `nav` `position-rv`). Lists inside get the `megalist` class. Lay out the content with the grid.

```html live view=tablet height=260
<nav class="px-navigation position-rv" data-hover="true">
    <ul class="flexbox reset-list">
        <li><a href="#">Products</a>
            <div class="megamenu pd-20" style="min-width:320px">
                <div class="row">
                    <div class="col-6"><ul class="reset-list"><li><a href="#">Shirts</a></li><li><a href="#">Shoes</a></li><li><a href="#">Bags</a></li></ul></div>
                    <div class="col-6"><ul class="reset-list"><li><a href="#">New in</a></li><li><a href="#">Offers</a></li><li><a href="#">Gift cards</a></li></ul></div>
                </div>
            </div>
        </li>
    </ul>
</nav>
```

In WordPress, a `.pds-megamenu` element with an `id` is moved into the menu item that has the class `mgh-{id}`.

## Options

Each option can be set in the `menu()` call or as an attribute on the menu; the attribute wins.

| Option | Attribute | Default | Description |
|---|---|---|---|
| `menu_id` | `data-id` | | id used by the `.menu-toggle` buttons |
| `mobile` | `data-mobile` | `dropdown` | `dropdown` or `custom` (see above) |
| `hover` | `data-hover` | off | open submenus on hover on wide screens (any attribute value turns it on) |
| `effect` | `data-effect` | `slide` (in `dropdown` mode) | `slide`, `fade`, or anything else for no animation |
| `sub_active` | `data-sub-active` | `px-submenu-active` | class on the `li` of an open submenu |
| `arrow` | `data-arrow` | | icon classes for the submenu links |

## CSS variables

```css
.px-navigation {
    --font-size: 0.875rem;
    --space-in: 0.625rem;        /* side padding of the top items */
    --height: 2.125rem;          /* height of the top items */
    --color: var(--gray-color);
    --color-hvr: var(--primary-color);
    --background: transparent;
    --background-hvr: transparent;
    --font-weight: var(--bold-weight);
}

.px-navigation .submenu {
    --height: 1.875rem;
    --radius: 0.3125rem;
    --background: var(--component-bg-lvl-1);
    --space-in: 0.9375rem;
    --color: var(--component-tx-lvl-1);
    --box-shadow: 0.1875rem 0.1875rem 0.5rem 0 rgba(0,0,0,0.05);
}
```

A top-level item that is hovered or has `px-item-active` or `px-submenu-active` uses the hover colours.

Each `.menu-toggle` gets one click handler, however many times `menu()` runs.
