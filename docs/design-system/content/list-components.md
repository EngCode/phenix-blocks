---
title: "List Components"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/list-components/
source_modified: 2025-01-10
---

# List Components

Lists are styled with the reset defaults and utilities; the only list component class is `.icons-list`.

## Default lists

`ul` and `ol` have no top margin and 25px padding at the start (see [Default Reset](/design-system/content/default-reset)).

```html live
<ul>
    <li>First item</li>
    <li>Second item
        <ul>
            <li>Nested item</li>
        </ul>
    </li>
</ul>
```

## Icon lists

`.icons-list` removes the bullets and leaves room at the start of each item for an icon. Put an icon class on each `li`, or set one for all items with `data-icon` on the list (Phenix copies it to every `li` on page load; `utilities()` "icons" group).

```html live
<ul class="icons-list mb-20" data-icon="fas fa-check color-success">
    <li>Free updates</li>
    <li>Unlimited sites</li>
</ul>

<ul class="icons-list">
    <li class="fas fa-check color-success">Email support</li>
    <li class="fas fa-times color-danger">No phone support</li>
</ul>
```

With `.reset-list` instead, add the icon and `.tx-icon` (a gap after the icon) to each item yourself:

```html live
<ul class="reset-list">
    <li class="far fa-user tx-icon">Profile</li>
    <li class="fas fa-cog tx-icon">Settings</li>
</ul>
```

## List card

```html live
<ul class="reset-list fs-14 radius-md bg-white border-1 border-solid border-alpha-10 w-max-320">
    <li class="pdy-10 pdx-20 divider-b bg-primary color-white">Active item</li>
    <li class="pdy-10 pdx-20 divider-b">Second item</li>
    <li class="pdy-10 pdx-20 divider-b weight-strong">Bold item</li>
    <li class="pdy-10 pdx-20 fas fa-star tx-icon">Item with an icon</li>
</ul>
```

## List with images

```html live
<ul class="reset-list fs-14 radius-md bg-white border-1 border-solid border-alpha-10 w-max-260">
    <li class="pdy-10 pdx-15 divider-b flexbox align-center-y">
        <img src="https://design.phenixthemes.com/phenix/img/patterns/avatar-1.svg" alt="" width="32" class="radius-circle me-10"> First person
    </li>
    <li class="pdy-10 pdx-15 flexbox align-center-y">
        <img src="https://design.phenixthemes.com/phenix/img/patterns/avatar-2.svg" alt="" width="32" class="radius-circle me-10"> Second person
    </li>
</ul>
```
