---
title: "Block Patterns"
verified: 2026-12-01
---

# Block Patterns

`pds_add_pattern()` registers a block pattern under the `phenix/` namespace. It hooks itself to `init`.

The patterns saved in **Data Manager → Block Patterns** (the `block_patterns` option) are registered by `pds_register_patterns()` only where they are used: on admin screens, on REST requests (the editor and the Site Editor load patterns there), and on the front end only when a page renders a `core/pattern` block with a `phenix/` slug. The option is not autoloaded, so other requests never read the patterns' markup.

```php
if (function_exists('pds_add_pattern')) {
    pds_add_pattern('service-card', array(
        'title'    => 'Service Card',
        'content'  => '<!-- wp:phenix/group … /-->',   // block markup, as copied from the code editor
        'category' => array('cards', 'phenix'),          // default: array('phenix')
        'width'    => 360,                               // inserter preview width in pixels, default 300
    ));
}
// registered as "phenix/service-card"
```

| Key | Default | Notes |
|---|---|---|
| `title` | — | Required |
| `content` | — | Required. Block markup |
| `category` | `array('phenix')` | Pattern category slugs |
| `width` | `300` | `viewportWidth` of the inserter preview |

The plugin registers these pattern categories on `init` (`pds_patterns_cats()`):

| Slug | Label |
|---|---|
| `sections` | Sections |
| `slides` | Hero Slides |
| `cards` | Cards |
| `elements` | Elements |
| `headers` | Headers |
| `pages` | General Pages |
| `single` | Single Pages |
| `footers` | Footers |
| `phenix` | Phenix |

A pattern slug can also be a post type's `template` (see [Post Types](./post-types)), so new posts of that type start with the pattern.

Patterns saved on the Data Manager screen are stored in the `block_patterns` option; see [Block Patterns](/editor/data-manager/block-patterns-templates). `pds_get_patterns()` (see [Custom Functions](./custom-functions)) returns every registered pattern.
