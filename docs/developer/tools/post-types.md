---
title: "Post Types"
verified: 2026-12-01
---

# Post Types

`pds_cpt_create()` registers a post type. It is what **Data Manager → Post Types** uses for each enabled entry, and a theme or plugin can call it directly. The function hooks itself to `init`, so call it any time before `init` runs, for example straight from `functions.php`.

```php
if (function_exists('pds_cpt_create')) {
    pds_cpt_create(array(
        'name'          => 'services',          // post type key (required)
        'label'         => 'Services',          // menu and plural name (required)
        'singular'      => 'Service',           // singular name
        'rewrite'       => 'our-services',      // URL slug, default: the name
        'template'      => 'service-layout',    // a block pattern slug used as the editor template
        'menu_icon'     => 'hammer',            // a Dashicon name, without "dashicons-"
        'menu_position' => 20,
        'taxonomies'    => array('category'),   // default: array('post_tag')
        'hierarchical'  => false,
    ));
}
```

| Key | Default | Notes |
|---|---|---|
| `name` | — | Required. The post type key |
| `label` | — | Required. Used as `name` and `menu_name` |
| `singular` | the `name` | `singular_name` label when there is no `label-singular` |
| `label-singular` | none | `singular_name` label, such as "Service" (`label_singular` is read too) |
| `rewrite` | the `name` | Archive and single URL slug |
| `template` | none | A pattern slug. New posts open with `core/pattern` of that slug |
| `menu_icon` | `category` | The `dashicons-` prefix is added |
| `menu_position` | `17` | |
| `taxonomies` | `array('post_tag')` | Taxonomies attached to the type |
| `hierarchical` | `false` | `true` for page-like types |

Every type is registered with:
- `public`, `has_archive` and `show_in_rest` (block editor) set to `true`;
- support for title, editor, thumbnail, excerpt, revisions, comments and page attributes.

Use WordPress's `register_post_type()` instead if you need other settings.

## Through the Data Manager

Types added on the Data Manager screen are stored in the `pds_types` option and registered on every request; see [Custom Post Types](/editor/data-manager/custom-post-types). The screen can also do two things the function can't:
- **Disable the block editor** for a type (`disable-editor`).
- **Replace the core Posts menu**: an entry named `post` hides the default **Posts** menu.

After adding or renaming a type, visit **Settings → Permalinks** once so the new URLs work.
