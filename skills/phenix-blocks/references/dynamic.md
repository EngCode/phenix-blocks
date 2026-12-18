# Dynamic data

Blocks that read the site's posts, terms, users and theme files. They render in PHP on every request; what you save is the block comment and its inner blocks. Code: `src/blocks/query/`, `taxonomies/`, `users-query/`, `card/`, `theme-part/`, `inc/pds-block-bindings.php`. User docs: `docs/blocks/query.md`, `card.md`, `theme-part.md`, `docs/editor/block-options/dynamic-values.md`.

## Posts Query

```
phenix/query        the query settings (query, template_part)
└── phenix/row      the layout: equal columns or a slider
    └── phenix/card     repeated for each post
        └── phenix/column > phenix/group > Text, Media Element, Button … bound to the post
```

This is the shape the editor creates (`src/blocks/query/edit.js`). A Posts Query with no inner blocks is a block saved before 2.0 and renders the old way: always give it the Row and the Card.

The `query` attribute holds the `WP_Query` arguments, with a few of its own (`pds_posts_query_args()`):

| Key | Value |
|---|---|
| `post_type` | a list: `["post"]`, `["services"]` |
| `per_page` | a number as text: `"6"` |
| `order`, `orderby` | `DESC`/`ASC`; `date`, `title`, `menu_order`, `rand`, `meta_value`, `meta_value_num` … |
| `meta_key` | the field to sort by, with a Meta Value order only |
| `pagination` | `true` prints the theme's `pagination()` after the posts; `pagination_container`, `pagination_buttons`, `pagination_normal_btn`, `pagination_active_btn`, `pagination_next_icon`, `pagination_prev_icon` set its classes |
| `taxonomies-types`, `<taxonomy>-terms` | filter by terms: `"taxonomies-types": ["category"], "category-terms": ["7"]` (term IDs) |
| `s` | `true` on a search page: the keywords and taxonomy filters come from the URL |
| `filter_taxonomy` … | the Filter Bar: buttons above the posts that filter by term without reloading (`filter_all`, `filter_bar`, `filter_button`, `filter_normal`, `filter_active` set its text and classes). Not on a slider |

`template_part` set to a theme file (`cards/blog` for `template-parts/cards/blog.php`) prints that file for each post instead of the Card's blocks; leave the Card empty then. The slug goes through `pds_blocks_template_slug()`.

## Taxonomies and Users Query

The same shape, with `phenix/taxonomies` or `phenix/users-query` on top.

- Taxonomies `query`: `taxonomy` (`"category"`), `number`, `hide_empty`, `orderby`, `order`, `withTerms` (child terms too; off means top level only), `current_post` (the terms of the post in context, for post tags in a single template).
- Users Query `query`: `role` (list), `number`, `orderby`, `order`, `has_published_posts`.

## Card

`phenix/card` has no settings. It repeats its inner blocks for each item of the query block around it. Keep one block at its top (a Column), so each item is one grid cell or one slide. Outside a query block a Card shows its blocks once, for the current post.

## Dynamic Values (bindings)

A Text, Button, Media Element or Icon Element shows a field of the current item when its `metadata.bindings` uses the `phenix/data` source:

```json
"metadata": {"bindings": {
    "content": {"source": "phenix/data", "args": {"key": "title"}}
}}
```

| Block | Bindable attributes |
|---|---|
| Text | `content` (paragraphs and headings, not lists) |
| Button | `label`, `url` |
| Media Element | `src`, `alt` |
| Icon Element | `icon` |

| Item | Keys |
|---|---|
| Post | `title`, `excerpt`, `date`, `link`, `image`, `image_alt`, `author`, `author_link`, `terms` (`args.taxonomy`), `share` (`args.network`: `facebook`, `x`, `linkedin`, `whatsapp`, `telegram`, `email`), `meta` (`args.meta`: the meta key) |
| Term | `name`, `description`, `count`, `link`, `meta` |
| User | `name`, `first_name`, `last_name`, `description`, `avatar`, `posts_url`, `website`, `posts_count` |
| Any | `page_title`: the title of the page being viewed (archive title, post title …) |

The item is the one in context: the Card's post, term or user, else the current post. The saved text stays as the fallback, so give bound blocks a sensible placeholder (`"Post title"`). A numeric meta value on an image, link or icon is read as an attachment ID. Private posts, protected meta keys (starting with `_`) and private user fields are never shown.

## Theme Part

`phenix/theme-part` with `part_name` prints `template-parts/<part_name>.php` from the active theme with `get_template_part()`; the block's attributes reach the file as `$args`, and the part's options as `$args['part_options']`. Use it for parts that compute something (a search bar, a language switcher, a cart button). For the post parts `post/info`, `post/tags` and `post/thumbnail`, prefer the Phenix block versions (Group variations Post Info, Post Tags and Post Thumbnail), which can be styled in the editor.

## Custom Code

`phenix/custom-code` prints `code` as `html`, `css`, `javascript` or `shortcode` (a form plugin's shortcode, for example). `print_in` (`head`, `body` or `footer`; not for shortcodes) prints it there instead of in place. Prefer blocks and Phenix classes; use it for embeds, a form shortcode or a few lines of section CSS.

## Dynamic Menu

`phenix/navigation` prints a WordPress menu (`menu_type: "classic"`, `menu_id`: the menu location), the terms of a taxonomy (`taxonomies`), the latest posts of a post type (`posts`), or its own Menu Item blocks (`custom`, with the links saved in the page). For a mobile menu, set `responsive: true` and add a Button whose `data_id` is the same `menu_id`.
