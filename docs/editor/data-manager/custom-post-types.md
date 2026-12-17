---
title: "Custom Post-Types"
verified: 2026-12-18
source: https://phenix-projects.test/blog/blocks-docs/custom-post-types/
source_modified: 2025-01-10
---

# Custom Post Types

**Data Manager → Post Types** creates content types (Services, Products, Projects …) without code. Each one is registered on every request with `register_post_type()`: public, with an archive, in the REST API (so it uses the block editor), and with title, editor, featured image, excerpt, revisions, comments and page attributes.

![Post Types](/images/2025/01/cpt.avif)

| Field | What it sets |
|---|---|
| **Label** / **Singular Label** | the menu and plural label / the singular name |
| **Name (key)** | the post type key: lowercase letters, numbers, `-` and `_`, 20 at most |
| **Singular Name** | the singular key (defaults to the name) |
| **URL Slug** | the URL slug (defaults to the name) |
| **Menu Icon** | a Dashicons name for the admin menu, without `dashicons-` (default `category`) |
| **Taxonomies** | taxonomies attached to the type (default: tags) |
| **Template** | a block pattern every new post starts with |
| **Hierarchical** | parent/child posts, like pages |
| **Classic editor** | use the classic editor for this type instead of the block editor |
| **Enabled** | register it or keep it switched off |

After creating a type, design its archive and single templates in the Site Editor with the dynamic blocks (for example [Query](/blocks/query)). To give new posts a starting layout, build it in a post, save it as a pattern in the editor (see [Block Patterns](./block-patterns-templates)), then pick it as the type's **Template**.

![Add a post type](/images/2025/01/add-cpt-png.avif)

Click **Add Post Type** to create one.

## The list

Each item is a row: its icon, label and key, what it is linked to, an **Enabled** switch and three actions (PB-542):

- **Quick Edit** opens a small form in the row for the common options (Label, Singular Label, Menu Icon, Hierarchical). **Enter** saves, **Escape** closes it.
- **Advanced** opens the full form.
- **Delete** (×) asks first. The type's posts stay in the database and come back if the type is added again with the same key.

**Search** filters the list by label or key. Every save reloads the page, because WordPress registers post types on the next request. The key can't be changed in the full form after the item is saved; saving it under a new key would add a second item.

Types can be exported and imported as JSON from the same tab. For developers, the same function is available as `pds_cpt_create()`.
