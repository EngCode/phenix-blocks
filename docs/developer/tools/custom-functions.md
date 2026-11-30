---
title: "Custom Functions"
status: unverified
source: https://phenix-projects.test/blog/blocks-docs/custom-functions/
source_modified: 2025-01-10
---

# Custom Functions

::: warning Unverified
Imported from the original docs post [Custom Functions](https://phenix-projects.test/blog/blocks-docs/custom-functions/) (last modified 2025-01-10). Check it against the current code before relying on it.
:::

## Posts Functions

a built-in functions to be set in the $post Query and Meta data and fields.

## Query Pagination

this function pagination($query, $options = array()) can be used to generate a pagination for any of your Custom Posts Query Items

```php
pagination($query, $options = array(
    //===> List Wrapper Class Names <===//
    "container" => "flexbox align-center mb-30",
    //===> Buttons Classes <====//
    "buttons" => "btn small square border-1 border-solid border-alpha-10 me-10",
    //===> Normal Button Classes <===//
    "normal_btn" => "light",
    //===> Active Button Classes <===//
    "active_btn" => "primary active",
    //===> Next/Prev Icon Classes <===//
    "next_icon" => "fas fa-angle-right",
    "prev_icon" => "fas fa-angle-left",
));
```

## Get Post Views

a function to get how much views any post or page has.

```php
$post_views = get_post_views($post_id);
```
