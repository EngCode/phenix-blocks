---
title: "Pagination"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/pagination/
source_modified: 2025-01-10
---

# Pagination

Pagination is a list of [buttons](/design-system/components/buttons) laid out with flexbox. The only CSS of its own is in the WordPress integration: a link inside a `.btn` list item of a `.pagination` list fills the whole button.

## Basic pagination

```html live
<ul class="reset-list pagination flexbox">
    <li class="me-10"><a href="#" class="btn">Previous</a></li>
    <li class="me-10"><a href="#" class="btn square primary">1</a></li>
    <li class="me-10"><a href="#" class="btn square">2</a></li>
    <li class="me-10"><a href="#" class="btn square">3</a></li>
    <li class="me-10"><a href="#" class="btn">Next</a></li>
</ul>
```

## With icons and alignment

Use icon-only `.square` buttons for previous and next, and the flexbox alignment classes to place the list: `align-center-x` centres it, `align-end-x` moves it to the end.

```html live
<ul class="reset-list pagination flexbox align-center-x">
    <li class="me-10"><a href="#" class="btn square fas fa-angle-left" aria-label="Previous"></a></li>
    <li class="me-10"><a href="#" class="btn square primary">1</a></li>
    <li class="me-10"><a href="#" class="btn square">2</a></li>
    <li class="me-10"><a href="#" class="btn square fas fa-angle-right" aria-label="Next"></a></li>
</ul>
```

In RTL, swap the two arrow icons.

## In WordPress

The plugin's `pds_pagination($query, $options)` PHP function prints this markup for a `WP_Query`, using WordPress's `paginate_links()`. The classes can be changed through `$options`:

| Key | Default |
|---|---|
| `container` | `flexbox align-center mb-30` (added to `reset-list pagination`) |
| `buttons` | `btn small square border-1 border-solid border-alpha-10 me-10` |
| `normal_btn` | `light` |
| `active_btn` | `primary active` |
| `next_icon` | `fas fa-angle-right` |
| `prev_icon` | `fas fa-angle-left` |

Here the button classes go on the `<li>` and the link fills it. The arrows swap automatically in RTL. Pass all six keys when you change one: the function does not merge your options with the defaults.

```php
pds_pagination($query, array(
    "container"  => "flexbox align-center-x mb-30",
    "buttons"    => "btn small square radius-sm me-10",
    "normal_btn" => "light",
    "active_btn" => "primary active",
    "next_icon"  => "fas fa-angle-right",
    "prev_icon"  => "fas fa-angle-left",
));
```

The [Query block](/blocks/query)'s pagination setting calls this function with the default options.
