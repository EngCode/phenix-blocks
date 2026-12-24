---
title: "Custom Taxonomies"
verified: 2026-12-24
source: https://phenix-projects.test/blog/blocks-docs/custom-taxonomies/
source_modified: 2025-01-10
---

# Custom Taxonomies

**Data Manager → Taxonomies** creates ways to group content: categories for a post type, countries, business sectors, service types …

![Two taxonomies in the list](/images/data-manager/taxonomies.webp)

The full form (**Advanced**) shows **Names** and **Settings**; **Terms**, **Visibility** and **URLs** are collapsed, since most taxonomies keep their defaults there. A taxonomy saved before keeps what it had; its labels are made from the Label and Singular Label.

| Field | What it sets |
|---|---|
| **Names:** Label / Singular Label | the plural and singular names |
| **Names:** Name (key) | the taxonomy key: lowercase letters, numbers, `-` and `_`, 32 at most |
| **Names:** Singular Name | the singular key |
| **Settings:** Post Types | the content types it applies to |
| **Settings:** Enabled / Hierarchical | register it or keep it switched off / parent and child terms like categories (off for tags) |
| **Terms:** Default Term | a term given to posts saved without one (empty for none) |
| **Terms:** REST Base / Description | the REST route (defaults to the name; `categories` and `tags` for the core `category` and `post_tag`) / a short description |
| **Terms:** Keep the order terms are added in | `sort` |
| **Visibility:** Public, Front-end archive pages, Admin screens, In the admin menu, Available in menus, Column in the posts list, In Quick Edit, In the Tag Cloud widget, REST API | `public`, `publicly_queryable`, `show_ui`, `show_in_menu`, `show_in_nav_menus`, `show_admin_column`, `show_in_quick_edit`, `show_tagcloud`, `show_in_rest` |
| **URLs:** URL Slug | the term URL slug (defaults to the name) |
| **URLs:** Start with the permalink base, Parent terms in child URLs | the `rewrite` options `with_front` and `hierarchical` |

Also tick the new taxonomy under **Taxonomies** in the post type, so the editor shows it for that type.

![The full form of a taxonomy](/images/data-manager/taxonomy-form.webp)

Click **Add Taxonomy** to create one.

## The list

Each item is a row: its icon, label and key, what it is linked to, an **Enabled** switch and three actions:

- **Quick Edit** opens a small form in the row for the common options (Label, Singular Label, Hierarchical). **Enter** saves, **Escape** closes it.
- **Advanced** opens the full form.
- **Delete** (×) asks first. Its terms stay in the database.

**Search** filters the list by label or key. Every save reloads the page, because WordPress registers taxonomies on the next request. The key can't be changed in the full form after the item is saved; saving it under a new key would add a second item.

Taxonomies can be exported and imported as JSON. For developers: `pds_tax_create()`.
