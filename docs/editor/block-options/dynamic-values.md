---
title: "Dynamic Values"
verified: 2026-12-14
---

# Dynamic Values

Text, Button, Media Element and Icon Element can show a value of the current item in place of what you typed: a post's title, a user's name, a term's link, and so on (PB-500). This uses WordPress block bindings with one source, `phenix/data` (**Phenix Data**).

In the block sidebar, open **Attributes** (WordPress's block bindings panel), pick the attribute and then the field. The editor shows the field's value; an empty field, or one it can't read, shows the saved text, or the field's name in brackets when nothing is saved (for example `[Meta Field]`). On the front end the value is read when the page is shown.

## What can be bound

| Block | Attribute | Gets |
|---|---|---|
| Text | `content` | the text (paragraph and heading types; lists are not bound) |
| Button | `label`, `url` | the label (the title on square buttons) and the link address |
| Media Element | `src`, `alt` | the image address and its alt text |
| Icon Element | `icon` | icon classes, or an image address: an image icon from a meta field, or the featured image when the field is empty. An image address shows as an image on a font icon too |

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
| Post | `terms` | term names, comma-separated, of the taxonomy picked under **Dynamic Value Options** (default Categories) |
| Post | `share` | the post's address on a share page: Facebook, X, LinkedIn, WhatsApp, Telegram or email (the network picked under **Dynamic Value Options**; for a Button link) |
| Post | `meta` | a post meta value (the key picked under **Dynamic Value Options**) |
| Any | `page_title` | **Page Title** (PB-527): the title of the page being viewed, whatever the item in context: the archive title on archives, the post or page title on single views, else the document title (`pds_page_title()`, filter `pds_page_title`). The editor shows the title of the post being edited, or the field name in a template |
| User | `name`, `first_name`, `last_name`, `description`, `avatar`, `posts_url`, `website`, `posts_count` | as in [User Template](../../blocks/user-template.md#user-data-fields) |
| Term | `name`, `description`, `count`, `link`, `meta` | the term's fields, or a term meta value |

## Meta fields and taxonomies

The block's bound attributes are listed in the WordPress bindings panel, which Phenix titles **Dynamic Values** (WordPress calls it "Attributes", in Arabic "السمات").

When a block has a **Meta Field**, **Terms** or **Share Link** binding, a **Dynamic Value Options** panel appears in its sidebar:

- **Meta field**: pick a Data Manager field, a registered meta key of the post, or **Other key…** to type any key.
- **Taxonomy**: pick the taxonomy whose terms are listed.
- **Network**: pick the share page of a Share Link (default Facebook).

The choice is stored in the binding's arguments (`meta`, `taxonomy`, `network`):

```html
<!-- wp:phenix/text {"metadata":{"bindings":{"content":{"source":"phenix/data","args":{"key":"meta","meta":"price"}}}}} -->
```

A meta value that is a number is read as an attachment ID for images, links and icons (its file address is used). The editor can only preview meta that is registered for the REST API; other keys show the saved text or the field name, and the front end shows the value.

## Rules

- Saved content doesn't change: a bound block saves the same markup as an unbound one, and the bindings are kept in the block's `metadata`. Without the plugin the saved text is shown.
- **Empty fields.** An empty text field shows the saved text, or the field's name when nothing is saved. An empty address or image (a post with no featured image, for example) keeps the saved value; an empty icon takes the post's featured image.
- Only what a visitor can see: no fields of private or password-protected posts for visitors, no protected meta keys (starting with `_`), no terms of private taxonomies, and only public user fields. Text is escaped; the excerpt, biography, description and meta values are filtered like post content.
