---
title: "Custom Functions"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/custom-functions/
source_modified: 2025-01-10
---

# Custom Functions

PHP helpers in `inc/pds-functions.php` that themes can call. Each is wrapped in `function_exists()`, so code that loads before the plugin (a must-use plugin) can replace it; see [Theme Scripts and Overrides](./theme-scripts#replacing-a-plugin-function).

## pds_pagination()

Prints a pagination list of [buttons](/design-system/components/buttons) for a `WP_Query`, using `paginate_links()`. The arrows swap in RTL.

```php
$query = new WP_Query(array('post_type' => 'post', 'paged' => max(1, get_query_var('paged'))));
// … the loop …
pds_pagination($query, array(
    'container'  => 'flexbox align-center mb-30',   // added to "reset-list pagination"
    'buttons'    => 'btn small square border-1 border-solid border-alpha-10 me-10',
    'normal_btn' => 'light',
    'active_btn' => 'primary active',
    'next_icon'  => 'fas fa-angle-right',
    'prev_icon'  => 'fas fa-angle-left',
));
```

Pass all six keys when you change one: the options are not merged with the defaults. The markup is described on the [Pagination](/design-system/components/pagination) page. The [Query block](/blocks/query) uses it for its pagination setting.

## pds_get_post_views()

```php
$views = pds_get_post_views(get_the_ID());
```

Returns the `post_views_count` meta of a post. If it's empty, it is set to `0` and `"0"` is returned. The plugin only reads the counter: counting the views is up to the theme.

## pds_get_patterns()

Returns the block patterns registered on the site (`WP_Block_Patterns_Registry`), as arrays.

## pds_get_theme_parts($path, $extension = 'php')

Lists the files with that extension in a folder (a full path), with subfolders as nested arrays. The plugin scans the active theme's `template-parts/` with it to build the list the [Theme Part](/blocks/theme-part) block offers.

## Contact Form 7 dynamic selects

With Contact Form 7 active, a select (or checkbox/radio) field gets its options from the site when its name starts with:

| Field name | Options |
|---|---|
| `cpt-{post_type}` | the titles of every published post of that type, such as `cpt-services` |
| `cpt-current` | the posts of the current post's type |
| `tax-{taxonomy}` | the names of every term of that taxonomy, empty ones included, such as `tax-category` (`taxonomy-{taxonomy}` works too) |
| `pds-country` | every country from the [countries list](./countries-list-api) (value: code, label: name) |

```
[select cpt-services "Choose a service"]
[select tax-category]
[select pds-country]
```

The name must start with the prefix. Options written in the tag (such as `"Choose a service"`) come first. A name whose post type or taxonomy doesn't exist is left as it is. Taxonomy selects work from 2.0.0-alpha.2 and 1.5.12.
