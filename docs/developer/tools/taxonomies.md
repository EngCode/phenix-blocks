---
title: "Taxonomies"
verified: 2026-12-01
---

# Taxonomies

`pds_tax_create()` registers a taxonomy. **Data Manager → Taxonomies** uses it for each enabled entry. Like `pds_cpt_create()`, it hooks itself to `init`.

```php
if (function_exists('pds_tax_create')) {
    pds_tax_create(array(
        'name'         => 'service-type',          // taxonomy key, also the URL slug (required)
        'label'        => 'Service Types',         // menu and plural name (required)
        'singular'     => 'Service Type',
        'post_types'   => array('services'),       // object types it attaches to
        'hierarchical' => true,                    // categories-like (true) or tags-like (false)
    ));
}
```

| Key | Default | Notes |
|---|---|---|
| `name` | — | Required. The taxonomy key and its rewrite slug |
| `label` | — | Required |
| `singular` | the `name` | `singular_name` label when there is no `label-singular` |
| `label-singular` | none | `singular_name` label, such as "Service Type" (`label_singular` is read too) |
| `post_types` | `array()` | Post types it is registered for |
| `hierarchical` | `true` | |

Each taxonomy is public. It shows in the REST API (the block editor), in the admin list columns and in the tag cloud, and it has a query var.

Taxonomies added on the Data Manager screen are stored in the `pds_taxonomies` option; see [Custom Taxonomies](/editor/data-manager/custom-taxonomies). To give the terms custom fields, see [Meta Boxes](./meta-boxes).
