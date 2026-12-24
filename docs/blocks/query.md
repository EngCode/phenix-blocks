---
title: "Posts Query"
---

# Posts Query

<!-- hand-written: usage notes go here, above the generated reference -->

## What it is for

Lists posts of any post type, with optional pagination. Since 1.7.0 the layout is a **Grid Row** inside the block (a grid or a slider) and the card is a **Card** block inside that, repeated for each post. The card is designed with Phenix blocks bound to the post's fields ([Dynamic Values](/editor/block-options/dynamic-values)), or it is a card template from the theme (`template-parts/…`).

```html live example=query title="The three latest posts" view=desktop
```

With **Filter by: Categories**, buttons above the posts show one category at a time.

```html live example=query-filter title="With a Filter Bar" view=desktop
```

The Grid Row inside the query can be a slider.

```html live example=query-slider title="As a slider" view=desktop
```

## Editor options

![Posts Query selected in the editor, with its options open](/images/blocks/query.webp)

- **Sidebar** (the query only; layout and styling are on the Grid Row and the Card):
  - **Posts Query:** post type, order, order by, **Meta Key** (when Order By is Meta Value or Meta Value Num: the custom field to sort by; posts without it are left out, and Meta Value Num compares numbers), posts per page, **Card Template** (a file from the theme's `template-parts`; empty to design the card in the Card block), and the **Pagination** and **Search Results** chips (Search Results uses the search keywords and taxonomy filters from the URL on search pages; it searches blog posts unless the block or the URL sets a post type, and always products when the Card Template is a WooCommerce product card such as `cards/product`).
  - **Pagination** (when Pagination is on): the classes of the list, of every page button, of the other pages and of the current page, and the previous and next icon classes. These are the parameters of the theme function `pds_pagination()`; an empty field keeps its default (shown as the placeholder).
  - **Filter Bar**: **Filter by** a taxonomy prints a bar of buttons above the posts: **All**, then each term the posts on the page have, by name. A click shows only that term's posts, on the page, without reloading (the Phenix [Grid Filter](/design-system/js-components/grid-filter)). The fields set the All button text, the bar's classes, every button's classes, and the classes of the other buttons and of the active one. It filters the posts of the current page only, and is left out when the Grid Row is a slider.
  - **Query by Taxonomies:** filter by terms.
- **Canvas:** the Card shows the first post to edit and the other posts as previews (click one to edit with its values). The preview uses the first post type, the order and the count; taxonomy filters, search and the Random, Menu Order and Meta Value orders apply on the front end only.

## Blocks saved before 1.7.0

A Posts Query saved before 1.7.0 has no inner blocks. On the front end it renders as before (`pds_query_render_legacy()`) until someone opens the page in the editor and saves it. When it is opened, the editor converts it:

- the grid, slider, sizes, typography, responsive options, extra classes and HTML ID move to a **Grid Row**; with neither Grid Mode nor a slider there was no wrapper, so the **Card** goes straight into the query;
- the query settings, the Card Template and its options stay on the query, and the Card uses that template.

A few values are written differently by the editor's renderer, so the conversion adjusts them to keep the same output: an alignment saved with a leading space is trimmed; columns without Equal Columns get Equal Columns (the PHP render printed the column classes anyway); alignment in slider mode is kept as a class; a slider without Grid Mode gets `gpx-0` (the Grid Row always has `row`, whose gutter is 30px); and keys like `controls-[object Screen]` that older controls saved by mistake are dropped. Checked on 445 saved Posts Query blocks: 417 wrappers are the same at runtime, 17 sliders get `row gpx-0` (no visible change) and 2 grids get an `on` class with no CSS.

## Output

Since 1.7.0 the block saves its inner blocks with no wrapper of its own. On the front end the query runs once (`pds_posts_query_run()`); the Card prints each post (`pds_posts_query_cards()`), and the pagination follows when it is on.

With a Filter Bar the posts are wrapped in `<div class="px-filter">`, after the bar (`pds_posts_query_filter_bar()`), and each top-level element of a post's card gets `px-filter-item` and a `px-term-{term ID}` class for each of its terms (`pds_posts_query_filter_item()`). The `filter_*` settings are kept out of the `WP_Query` arguments.

Blocks saved before 1.7.0 render as before: dynamic (`pds_query_render_legacy()`), a `WP_Query` with `get_template_part('template-parts/(card template)')` for each post, inside the grid or slider wrapper, followed by the pagination when it is on. Since 2.0.0-alpha.2 the wrapper no longer has the `data-query`, `data-page` and `data-template` attributes; nothing read them, and `data-page` replaced the classes of the slider's dots.

<!-- generated:start -->
<!-- Generated by npm run docs:ref from the code. Edit the code, not this part. -->

## Reference

| Detail | Value |
|---|---|
| Name | `phenix/query` |
| Category | `phenix-blocks` |
| Rendering | dynamic (PHP: `pds_query_render` in `src/blocks/query/index.php`) |
| API version | 3 |
| Parent | any |
| Inner blocks | any |
| Source | `src/blocks/query/` |

### Attributes

| Attribute | Type | Default |
|---|---|---|
| `id` | string | `""` |
| `metadata` | object | `{}` |
| `preview` | boolean | `false` |
| `query` | object | `{}` |
| `template_part` | string | `""` |
| `part_options` | object | `{}` |
| `isFlexbox` | boolean | `false` |
| `flexbox` | object | `{}` |
| `typography` | object | `{}` |
| `style` | object | `{}` |
| `responsive` | object | `{}` |
| `slider` | object | `{}` |

### Supports

- `html`: `false`
- `renaming`: `true`
- `align`: `["full"]`
- `alignWide`: `true`
- `__experimentalOnEnter`: `true`
- `__experimentalMetadata`: `true`
- `interactivity`: `{"clientNavigation":true}`

<!-- generated:end -->
