---
title: "Buttons"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/buttons/
source_modified: 2025-01-10
---

# Buttons

Add `.btn` to a `<button>`, `<a>` or any other element, then add a colour, a size and other modifiers. A button is an inline flex box with its content centred; its look is driven by CSS variables you can override.

## Colours

```html
<button class="btn">Default</button>
<button class="btn primary">Primary</button>
<button class="btn secondary">Secondary</button>
<button class="btn info">Info</button>
<button class="btn success">Success</button>
<button class="btn warning">Warning</button>
<button class="btn danger">Danger</button>
<button class="btn dark">Dark</button>
<button class="btn gray">Gray</button>
<button class="btn light">Light</button>
<button class="btn disabled">Disabled</button>
```

- The default `.btn` has a light primary background (`--primary-offwhite`) and dark text.
- `.white` is the same as `.light`.
- `.disabled`, `[disabled]` and `:disabled` get the gray disabled colours. They only change the colours; they don't block clicks on a link.

## Sizes

| Class | Height | Side padding | Text size |
|---|---|---|---|
| `.xtiny` | 22px | 10px | 12px |
| `.tiny` | 30px | 15px | 13px |
| `.small` | 36px | 20px | 14px |
| (none) or `.medium` | 42px | 20px | 16px |
| `.large` | 52px | 25px | 17px |
| `.xlarge` | 62px | 35px | 18px |

Every size also has breakpoint versions with the breakpoint at the end: `.small-sm`, `.large-md`, `.xlarge-lg`, `.tiny-xl`.

```html
<button class="btn primary tiny">Tiny</button>
<button class="btn primary small">Small</button>
<button class="btn primary">Normal</button>
<button class="btn primary small large-lg">Small, large from 1200px</button>
```

::: warning Known issue
The breakpoint sizes are written to the CSS from the widest breakpoint down (xl, lg, md, sm). Because all of them apply from their width up, a smaller breakpoint class wins over a larger one on wide screens: `small-md large-lg` stays small at 1200px and wider. Use only one breakpoint size class per button until this is fixed.

Tracked as PB-152.
:::

## Outline

`.outline` gives a 2px border in the button's colour and a transparent background; on hover the background fills with the colour.

```html
<button class="btn outline">Default</button>
<button class="btn outline primary">Primary</button>
<button class="btn outline light">Light (for dark backgrounds)</button>
```

## Square

`.square` makes the width equal to the height, for icon-only buttons.

```html
<button class="btn square primary fas fa-cog" aria-label="Settings"></button>
```

## Icons

The icon class goes on the button itself; the icon is drawn in `::before`.

- `.btn-icon` puts a gap after the icon (the icon comes first).
- `.btn-icon-end` reverses the order, so the icon comes after the text.
- `.labeled` draws the icon in a square box (darker by 10% black) at the edge of the button.

```html
<button class="btn light btn-icon far fa-star">Favourite</button>
<button class="btn primary btn-icon-end fas fa-arrow-right">Next</button>
<button class="btn primary btn-icon labeled fas fa-user">Account</button>
<button class="btn primary btn-icon-end labeled fas fa-user">Account</button>
```

An `<img>` or an element with the `.icon` class inside the button works the same way as the `::before` icon.

## Icon only on small screens

`.btn-responsive` (or `.responsive-btn`) hides the text below 768px: the button becomes a square showing only its icon.

```html
<a href="#" class="btn primary btn-icon fas fa-phone btn-responsive">Call us</a>
```

## Active state

`.active`, `.px-active` and `.is-active` show the hover colours permanently, for the current item in a group of buttons.

## CSS variables

Override these on `.btn` or on your own class to restyle buttons without new classes:

```css
.btn {
    --padding: 1.25rem;               /* side padding */
    --text-weight: var(--normal-weight);
    --height: 2.625rem;
    --text-size: 1rem;
    --border-size: 0;
    --color: var(--dark-color);
    --background: var(--primary-offwhite);
    --border-color: transparent;
    /* hover */
    --color-hvr: var(--primary-color);
    --border-hvr: var(--border-color);
    --background-hvr: var(--primary-reverse);
}
```

Two small helpers: `.fix-lineheight` sets the line height to the button height minus 3px, and `.fix-icon` moves the icon up by 15% of its height.
