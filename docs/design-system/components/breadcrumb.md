---
title: "Breadcrumb"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/breadcrumb/
source_modified: 2025-01-10
---

# Breadcrumb

A breadcrumb shows where the current page sits in the site's hierarchy. Put the `.px-breadcrumb` class on a list; Phenix adds a separator after every item except the last. The rest of the look comes from utilities.

## How it works

- The separator is the `--divider-icon` CSS variable: `/` in LTR and `\` in RTL by default.
- Items are spaced 10px apart, with the separator in the middle.
- With `data-type="font-icon"` on the list, the separator is drawn with the icon font selected under Design System → Fonts (the `--icons-font` variable), so `--divider-icon` can be an icon's character code.

## Standard separator

```html
<ul class="px-breadcrumb reset-list flexbox pdx-20 pdy-10 bg-white radius-sm mb-15 bx-shadow-dp-1 color-gray">
    <li><a href="#">Home</a></li>
    <li><a href="#">Services</a></li>
    <li>Web Design</li>
</ul>
```

## Custom separator

Set `--divider-icon` on your own class. `custom-angle` and `custom-arrows` here are example names, not Phenix classes.

```html
<ul class="px-breadcrumb custom-angle reset-list flexbox pdx-20 pdy-10 bg-white radius-sm mb-15">
    <li><a href="#">Home</a></li>
    <li><a href="#">Services</a></li>
    <li>Web Design</li>
</ul>
```

```css
.px-breadcrumb.custom-angle  {--divider-icon: '>';}
.px-breadcrumb.custom-arrows {--divider-icon: '»';}
```

## Font icon separator

```html
<ul class="px-breadcrumb custom-icon reset-list flexbox pdx-20 pdy-10 bg-white radius-sm mb-15" data-type="font-icon">
    <li><a href="#" class="tx-icon fas fa-home">Home</a></li>
    <li><a href="#">Services</a></li>
    <li>Web Design</li>
</ul>
```

```css
/* \f101 is "angles right" in Font Awesome; solid glyphs need weight 900 */
.px-breadcrumb.custom-icon {--divider-icon: '\f101';}
.px-breadcrumb.custom-icon > li::after {font-weight: 900;}
```

The character code must exist in the selected icon font. The separator only sets `font-family`, so set the weight yourself when the font needs one (Font Awesome solid icons are weight 900).

::: warning Known issue
With UI Icons selected as the icon font, `--icons-font` is set to `"UI Icons Rounded"` / `"UI Icons Straight"`, but the font itself is named `uicons-rounded` / `uicons-straight`, so a font icon separator does not show. Font Awesome works.

Tracked as PB-153.
:::
