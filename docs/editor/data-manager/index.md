---
title: "Data Manager"
verified: 2026-12-18
---

# Data Manager

**Design System → Data Manager** registers content without code. It needs the `manage_options` capability (administrators). Its tabs:

| Tab | What it does |
|---|---|
| **Post Types** | content types such as Services or Projects: [Custom Post Types](./custom-post-types) |
| **Taxonomies** | categories and tags for any post type: [Custom Taxonomies](./custom-taxonomies) |
| **Custom Fields** | field groups for posts and terms, built in a full-screen builder, with the values in the REST API: [Custom Meta Fields](./custom-meta-boxes) |
| **Theme Parts** | the theme's template parts, with the options each part shows in the Theme Part block sidebar: [Theme Part: options](/blocks/theme-part) |
| **Menu Locations** | extra menu locations for the theme: [Custom Menu Locations](./custom-menu-locations) |
| **Import/Export** | moves the settings and posts between sites (below) |

Administrators can open the same page from the Site Editor: see [Data Manager in the Site Editor](./site-editor). Block patterns are no longer made here: see [Block Patterns](./block-patterns-templates).

The Data Manager saves through the plugin's `/options` REST endpoint: the page has no **Save Changes** button, and each list saves when you add, edit or delete an item.

## Import/Export

- **Import/Export Phenix Options**: **Export** downloads `pds-options.json`, every Phenix Blocks option with the Data Manager data (post types, taxonomies, fields, theme part options, menu locations). **Import** replaces the options with the ones in the file, then reloads the page.
- **Post Exporter**: downloads the published posts of one post type, or of every public post type with **All Post Types**, as JSON, with each post's featured image URL, excerpt and meta (in `post_meta`). Needs the `export` capability.
- **Posts Import**: creates a published post for each entry of a JSON file: `post_type`, `post_title`, `post_content`, and the meta, either the exporter's `post_meta` (each key with its list of values) or `meta` (an object of meta key: value, the older format). Edit locks and the featured image ID are skipped, because the IDs belong to the other site. Needs the `import` capability.
- **Posts Remover**: moves every post of a post type to the trash after a confirmation, or deletes them for good with **Delete permanently (skip the trash)**. Administrators only.

- **Demo Content**: **Install Demo Content** adds a **Services** post type (in the Post Types list, without an archive), six services and three blog posts with cover images, and the Home, About, Services, Contact and Blog pages built from the [Phenix patterns](../patterns). It sets Home as the front page and Blog as the posts page. Pages whose address already exists are left as they are, and a block theme's **Page without Title** template is used when the theme has one. **Remove Demo Content** moves the demo posts and pages to the trash, deletes their cover images, removes the Services type if the demo added it, and puts the front page settings back. Needs the `manage_options` and `import` capabilities.

To move a whole site, use **Tools → Export** and **Tools → Import** for the content, and the options export above for the Phenix settings.
