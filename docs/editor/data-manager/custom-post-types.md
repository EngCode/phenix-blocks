---
title: "Custom Post-Types"
verified: 2026-12-18
source: https://phenix-projects.test/blog/blocks-docs/custom-post-types/
source_modified: 2025-01-10
---

# Custom Post Types

**Data Manager → Post Types** creates content types (Services, Products, Projects …) without code. Each one is registered on every request with `register_post_type()`. A type saved before PB-543 keeps what it had: public, with an archive, in the REST API (so it uses the block editor), and with title, editor, featured image, excerpt, revisions, comments and page attributes. Its labels (Add New, Edit, All, Search, Not found …) are made from the Label and Singular Label.

![Post Types](/images/2025/01/cpt.avif)

| Field | What it sets |
|---|---|
The full form (**Advanced**) shows **Names** and **Settings**; **Editor**, **URLs**, **Visibility** and **Admin** are collapsed, since most types keep their defaults there (PB-543):

| Field | What it sets |
|---|---|
| **Names:** Label / Singular Label | the menu and plural label / the singular name |
| **Names:** Name (key) | the post type key: lowercase letters, numbers, `-` and `_`, 20 at most |
| **Names:** Singular Name | the singular key (defaults to the name) |
| **Settings:** Taxonomies | taxonomies attached to the type (default: tags) |
| **Settings:** Menu Icon | a Dashicons icon for the admin menu: **Choose** opens a searchable panel, or type the name without `dashicons-` (default `category`) |
| **Settings:** Template | a block pattern every new post starts with |
| **Settings:** Enabled / Hierarchical | register it or keep it switched off / parent and child posts, like pages |
| **Visibility:** Public, Front-end pages, Hide from site search, Admin screens, In the admin menu, Available in menus, In the admin bar "New" menu, REST API | `public`, `publicly_queryable`, `exclude_from_search`, `show_ui`, `show_in_menu`, `show_in_nav_menus`, `show_in_admin_bar`, `show_in_rest` (the block editor needs the REST API) |
| **URLs:** URL Slug / Archive Slug | the single post slug (defaults to the name) / the archive slug (defaults to the URL slug) |
| **URLs:** Archive page, Start with the permalink base, RSS feeds, Paged archives | `has_archive` and the `rewrite` options `with_front`, `feeds`, `pages` |
| **Editor:** Supports | title, content, featured image, excerpt, revisions, comments, page attributes, author, trackbacks, custom fields, post formats |
| **Editor:** Template Lock | whether the template's blocks can be added, removed or moved |
| **Editor:** Classic editor | the classic editor instead of the block editor |
| **Admin:** Menu Position | where it sits in the admin menu (default 17) |
| **Admin:** Permissions Like | Posts or Pages: the roles that can edit those can edit this type |
| **Admin:** REST Base / Description | the REST route (`/wp-json/wp/v2/(base)`, defaults to the name; `posts` and `pages` for the core `post` and `page`) / a short description |
| **Admin:** Included in Tools → Export, Delete with its author | `can_export`, `delete_with_user` |

A change to the post types or taxonomies flushes the rewrite rules once on the next request, so new slugs and archives work without saving Settings → Permalinks.

After creating a type, design its archive and single templates in the Site Editor with the dynamic blocks (for example [Query](/blocks/query)). To give new posts a starting layout, build it in a post, save it as a pattern in the editor (see [Block Patterns](./block-patterns-templates)), then pick it as the type's **Template**.

![Add a post type](/images/2025/01/add-cpt-png.avif)

Click **Add Post Type** to create one.

## The list

Each item is a row: its icon, label and key, what it is linked to, an **Enabled** switch and three actions (PB-542):

- **Quick Edit** opens a small form in the row for the common options (Label, Singular Label, Menu Icon with the icon panel, Hierarchical). **Enter** saves, **Escape** closes it.
- **Advanced** opens the full form.
- **Delete** (×) asks first. The type's posts stay in the database and come back if the type is added again with the same key.

**Search** filters the list by label or key. Every save reloads the page, because WordPress registers post types on the next request. The key can't be changed in the full form after the item is saved; saving it under a new key would add a second item.

Types can be exported and imported as JSON from the same tab. For developers, the same function is available as `pds_cpt_create()`.
