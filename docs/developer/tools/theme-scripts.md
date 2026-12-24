---
title: "Theme Scripts and Overrides"
verified: 2026-12-01
---

# Theme Scripts and Overrides

How a theme or another plugin builds on Phenix Blocks without editing the plugin.

## Using `window.Phenix` from a theme

The plugin loads `phenix.js` (handle `phenix`, deferred) on the front end and in the editor. Make your script depend on it. It is then deferred too, and runs after the core:

```php
add_action('wp_enqueue_scripts', function () {
    wp_enqueue_script('my-theme', get_theme_file_uri('assets/theme.js'), array('phenix'), '1.0', true);
});
```

```js
//===> assets/theme.js <===//
Phenix(document).ready(() => {
    Phenix('.my-tabs').tabs();                          // any Phenix component
    Phenix('.price-box').addClass('is-ready');
});
```

The methods and their options are documented in [JavaScript API](/design-system/javascript/typescript-overview) and [JS components](/design-system/js-components/accordion). On the front end, the plugin already starts the components it knows about (menus, media, sliders, timers, dropdowns, accordions, animations, `utilities()` …) when the DOM is ready. Call them yourself only for markup you add later.

## Adding a method

```js
//===> Add a method to every Phenix selection <===//
Phenix.extend('highlight', function (color = 'yellow') {
    this.forEach(element => element.style.background = color);
    return this;
});
Phenix('.note').highlight();

//===> Or register a named plugin (runs once, gets the class and the selector function) <===//
Phenix.register('my-plugin', (PhenixElements, px) => {
    PhenixElements.prototype.blink = function () { /* … */ return this; };
});
```

## `PDS_WP_KEY`

A global object, available on every page that loads `phenix.js`:

| Key | Value |
|---|---|
| `site` | the site URL |
| `assetsBasePath` | the plugin's `assets/` URL (libraries in `lib/`, data in `json/`) |
| `threeUtils` | the 3D add-on's script URL (see [Hooks](/developer/hooks)), or empty |
| `root`, `json`, `nonce` | the plugin's REST root, its JSON folder and a REST nonce. Only for administrators and users who can edit others' posts |

## Loading a library on demand

```js
Phenix(document).import('my-chart', 'js', 'https://cdn.example.com/chart.min.js', () => {
    // the script has loaded
});
```

The script loads once: the id is reused (`my-chart-phenix-js`). Pass `{ integrated: true }` to load a file from the plugin's `assets/lib/` folder by its name.

## Replacing a plugin function

Most of the plugin's global PHP functions are wrapped in `if (!function_exists(...))`, so code that defines a function with the same name **before the plugin loads** replaces it. The plugin loads before the theme, so `functions.php` is too late; use a must-use plugin:

```php
// wp-content/mu-plugins/my-overrides.php
function pagination($query, $options = array()) {
    // your own markup
}
```

Prefer hooks and CSS where you can. A replaced function doesn't get the plugin's fixes.

## Template parts

The Query, Taxonomies, Users Query and Theme Part blocks load the active theme's `template-parts/<name>.php` with `get_template_part()`:

| Block | Passes as `$args` |
|---|---|
| Query | `null`; the post is set up in the loop, so use `the_title()` and the other template tags |
| Taxonomies | the term object (with `cat_ID` set) |
| Users Query | the `WP_User` object |
| Theme Part | the block's attributes |

Names may only contain letters, numbers, `-`, `_` and `/` (subfolders). The list the blocks offer comes from the `pds_theme_parts` option, which is rescanned in the admin at most every 5 minutes and on theme switch. A theme declares the options its parts accept in `pds_templates_meta`; the blocks show them under **Template Options**.
