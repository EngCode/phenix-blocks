---
title: "Dynamic Values"
verified: 2026-12-14
---

# Dynamic Values

Text, Button, Media Element and Icon Element can show a value of the current item in place of what you typed: a post's title, a user's name, a term's link, and so on (PB-500). This uses WordPress block bindings with one source, `phenix/data` (**Phenix Data**).

In the block sidebar, open **Attributes** (WordPress's block bindings panel), pick the attribute and then the field. The editor shows the field's value; a field it can't read shows its name in brackets, for example `[Meta Field]`. On the front end the value is read when the page is shown.

## What can be bound

| Block | Attribute | Gets |
|---|---|---|
| Text | `content` | the text (paragraph and heading types; lists are not bound) |
| Button | `label`, `url` | the label (the title on square buttons) and the link address |
| Media Element | `src`, `alt` | the image address and its alt text |
| Icon Element | `icon` | icon classes (font icons) or an image address (custom icons) |

## The item

The fields depend on where the block is:

- **Inside a Users Query card:** the user of that card (`phenix/userId` context).
- **Inside a term loop:** the term (`phenix/termId` context; no Phenix block provides it yet).
- **Inside a Query Loop, or anywhere else:** the post (`postId` context), otherwise the current post.

## Fields

| Item | Key | Value |
|---|---|---|
| Post | `title`, `excerpt`, `date`, `link` | the post's title, excerpt, date and address |
| Post | `image`, `image_alt` | the featured image (large size) and its alt text |
| Post | `author`, `author_link` | the author's display name and posts page |
| Post | `terms` | term names, comma-separated (`taxonomy` argument, default `category`) |
| Post | `meta` | a post meta value (`meta` argument) |
| User | `name`, `first_name`, `last_name`, `description`, `avatar`, `posts_url`, `website`, `posts_count` | as in [User Template](../../blocks/user-template.md#user-data-fields) |
| Term | `name`, `description`, `count`, `link`, `meta` | the term's fields, or a term meta value (`meta` argument) |

`meta` and `terms` take an argument that the field list can't set yet. Add it in the Code editor:

```html
<!-- wp:phenix/text {"metadata":{"bindings":{"content":{"source":"phenix/data","args":{"key":"meta","meta":"price"}}}}} -->
```

## Rules

- Saved content doesn't change: a bound block saves the same markup as an unbound one, and the bindings are kept in the block's `metadata`. Without the plugin the saved text is shown.
- **Empty fields.** An empty text field shows nothing. An empty address or image (a post with no featured image, for example) keeps the saved value.
- Only what a visitor can see: no fields of private or password-protected posts for visitors, no protected meta keys (starting with `_`), no terms of private taxonomies, and only public user fields. Text is escaped; the excerpt, biography, description and meta values are filtered like post content.
