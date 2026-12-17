---
title: "Custom Post-Types"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/custom-post-types/
source_modified: 2025-01-10
---

# Custom Post Types

**Data Manager → Post Types** creates content types (Services, Products, Projects …) without code. Each one is registered on every request with `register_post_type()`: public, with an archive, in the REST API (so it uses the block editor), and with title, editor, featured image, excerpt, revisions, comments and page attributes.

![Post Types](/images/2025/01/cpt.avif)

| Field | What it sets |
|---|---|
| **Name** | the post type key (lower case, no spaces) |
| **Label** / **singular Label** | the menu and plural label / the singular name |
| **Singular** | the singular key (defaults to the name) |
| **Rewrite Slug** | the URL slug (defaults to the name) |
| **Icon** | a Dashicons name for the admin menu (default `category`) |
| **Taxonomies** | taxonomies attached to the type (default: tags) |
| **Pattern Template** | a block pattern every new post starts with |
| **Hierarchical** | parent/child posts, like pages |
| **Classic Editor?** | use the classic editor for this type instead of the block editor |
| **Enable Type?** | register it or keep it switched off |

After creating a type, design its archive and single templates in the Site Editor with the dynamic blocks (for example [Query](/blocks/query)). To give new posts a starting layout, build it in a post, save it as a pattern in the editor (see [Block Patterns](./block-patterns-templates)), then pick it as the type's **Pattern Template**.

![Add a post type](/images/2025/01/add-cpt-png.avif)

Types can be exported and imported as JSON from the same tab. For developers, the same function is available as `pds_cpt_create()`.
