---
title: "Custom Taxonomies"
verified: 2026-12-18
source: https://phenix-projects.test/blog/blocks-docs/custom-taxonomies/
source_modified: 2025-01-10
---

# Custom Taxonomies

**Data Manager → Taxonomies** creates ways to group content: categories for a post type, countries, business sectors, service types …

![Taxonomies](/images/2025/01/taxonomies.avif)

The full form (**Advanced**) has four sections (PB-544). A taxonomy saved before keeps what it had; its labels are made from the Label and Singular Label.

| Field | What it sets |
|---|---|
| **Names:** Label / Singular Label | the plural and singular names |
| **Names:** Name (key) | the taxonomy key: lowercase letters, numbers, `-` and `_`, 32 at most |
| **Names:** Singular Name | the singular key |
| **Content:** Post Types | the content types it applies to |
| **Content:** Default Term | a term given to posts saved without one (empty for none) |
| **Content:** REST Base / Description | the REST route (defaults to the name) / a short description |
| **Content:** Hierarchical / Keep the order terms are added in | parent/child terms like categories (off for tags) / `sort` |
| **Visibility:** Enabled | register it or keep it switched off |
| **Visibility:** Public, Front-end archive pages, Admin screens, In the admin menu, Available in menus, Column in the posts list, In Quick Edit, In the Tag Cloud widget, REST API | `public`, `publicly_queryable`, `show_ui`, `show_in_menu`, `show_in_nav_menus`, `show_admin_column`, `show_in_quick_edit`, `show_tagcloud`, `show_in_rest` |
| **URLs:** URL Slug | the term URL slug (defaults to the name) |
| **URLs:** Start with the permalink base, Parent terms in child URLs | the `rewrite` options `with_front` and `hierarchical` |

Also tick the new taxonomy under **Taxonomies** in the post type, so the editor shows it for that type.

![Add a taxonomy](/images/2025/01/taxonomies-add-png.avif)

Click **Add Taxonomy** to create one.

## The list

Each item is a row: its icon, label and key, what it is linked to, an **Enabled** switch and three actions (PB-542):

- **Quick Edit** opens a small form in the row for the common options (Label, Singular Label, Hierarchical). **Enter** saves, **Escape** closes it.
- **Advanced** opens the full form.
- **Delete** (×) asks first. Its terms stay in the database.

**Search** filters the list by label or key. Every save reloads the page, because WordPress registers taxonomies on the next request. The key can't be changed in the full form after the item is saved; saving it under a new key would add a second item.

Taxonomies can be exported and imported as JSON. For developers: `pds_tax_create()`.
