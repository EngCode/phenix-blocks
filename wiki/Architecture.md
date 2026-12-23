# Architecture

## The plugin and the theme

Phenix Blocks is the plugin half of the Phenix Design System. **The plugin is the engine and the theme is the paint.**

- **The plugin** holds all the logic: the CSS framework, the blocks, the editor controls, the admin tools and the front-end JavaScript.
- **A Phenix theme** supplies `theme.json`, its template parts (`template-parts/*.php`, which the Query, Taxonomies, Users Query and Theme Part blocks load), its templates and its colour values.

Blocks must keep working when the theme changes, so no block may depend on one theme.

## Repository map

| Path | What is in it |
|---|---|
| `pds-blocks.php` | Plugin header, constants (`PDS_BLOCKS_VERSION`, `PDS_BLOCKS_URL`, `PDS_BLOCKS_PATH`), the `require_once` list, WooCommerce loading, pattern categories, `pds_is_editor_context()` |
| `inc/pds-options.php` | Loaded first: the old option names and their one-time move to `pds_` names, and the cleaning of saved values |
| `inc/pds-legacy.php` | Old option, function, AJAX and style handle names for existing sites and themes (GitHub package only) |
| `admin/pds-admin.php` | Admin menu, the options list (`pds_get_options_list()`), `register_setting()`, the `/options` REST endpoint, and registering the Data Manager post types, taxonomies, menu locations, roles and countries |
| `admin/pds-default.php` | Default options (`assets/json/pds-defaults.json`; `default-options.json` is frozen for old installs that read it from jsDelivr), the theme-parts scan, `pds_reset` |
| `admin/main.php`, `admin/data-collection.php`, `admin/panels/` | The **Design System** and **Data Manager** screens |
| `admin/modules/` | Public PHP helpers: `pds_add_api()`, `pds_add_admin_page()`, `pds_toggle_controls()`, `pds_cpt_create()`, `pds_tax_create()`, `pds_metabox_create()`, `pds_add_pattern()` |
| `admin/scripts.js`, `admin/data-collection.js` | Admin page script (`window.PdsAdmin`) and the Data Manager client |
| `inc/pds-assets.php` | What CSS and JS loads where, fonts, icon fonts, deferring, the page loader, `PDS_WP_KEY` |
| `inc/pds-optimizer.php` | `PDS_Optimizer` (Optimization settings, image sizes) |
| `inc/pds-spacing-collector.php` | `PDS_Spacing_Collector` (CSS for spacing values outside the scale) |
| `inc/pds-updater.php` | `PDS_Updater` (updates from GitHub releases) |
| `inc/pds-svg-sanitizer.php` | `PDS_SVG_Sanitizer` (SVG uploads) |
| `inc/pds-functions.php` | `pds_pagination()`, `pds_get_post_views()`, `pds_get_patterns()`, `pds_get_theme_parts()`, the Contact Form 7 dynamic selects |
| `inc/pds-abilities.php` | The Phenix abilities for the WordPress Abilities API and the MCP Adapter (PB-557): reading blocks, patterns, tokens and Data Manager items, checking markup, creating content and Data Manager items |
| `inc/import-export.php` | Data Manager import, export and **Remove All Posts** (AJAX) |
| `inc/woo-functions.php`, `inc/pds-woocommerce.php` | WooCommerce integration (loaded only when it is on) |
| `inc/loading.php`, `inc/lightbox.php` | Page loader and lightbox markup |
| `src/blocks/` | One folder per block, `blocks.php` (registration and the PHP renderer), `pds-helpers.js` (the JavaScript renderer), `pds-data-list.js` (option lists), `px-controls/` (editor controls) |
| `src/scripts/` | The TypeScript runtime built into `window.Phenix` |
| `src/sass/`, `src/animations/` | The CSS framework and the animation stylesheets |
| `assets/` | Built files (committed), fonts, icon lists, libraries loaded on demand, images |
| `docs/` | The VitePress docs site (users and theme developers) |
| `wiki/` | These pages |
| `scripts/` | Build helpers: icon lists, the admin CSS scope check, the docs generator |

## What runs on a request

```mermaid
flowchart TD
    A[pds-blocks.php] --> B[admin/pds-admin.php<br/>options, menu, REST, Data Manager registrations]
    A --> C[admin/pds-default.php<br/>defaults once per version]
    A --> D[inc/*: functions, optimizer, spacing collector,<br/>updater, SVG sanitizer, assets]
    A --> E[src/blocks/blocks.php<br/>block registration + PHP renderer]
    A --> F[inc/import-export.php]
    A -. plugins_loaded, if enabled .-> G[WooCommerce files]
    E -- init --> H[register_block_type for each built block.json]
    D -- wp_enqueue_scripts / enqueue_block_assets --> I[phenix.css, phenix-utils.css, phenix.js, fonts]
    H -- render --> J[render_callback for dynamic blocks]
    J --> K[pds_blocks_options_render]
    H -- render_block --> L[PDS_Spacing_Collector::collect]
    L -- wp_head / wp_footer --> M[custom spacing CSS]
```

1. **`plugins_loaded`**: the text domain loads, the loader option migrates (`pds_loader_migrate`), and the WooCommerce files load if they are enabled.
2. **`init`**: the plugin registers its blocks (`pds_blocks_register()`), the Data Manager post types and taxonomies, the menu locations, the user roles list and the pattern categories. Defaults are added if the version changed.
3. **`wp_enqueue_scripts`** (front end) and **`enqueue_block_assets`** (editor shell and canvas): `phenix_core()` and `pds_optimized_asset()` load the framework and the fonts.
4. **Rendering**: static blocks print their saved HTML. Dynamic blocks call their render callback, which calls `pds_blocks_options_render()`. For every `phenix/*` block, `render_block` hands the attributes to the spacing collector. On the front end `pds_blocks_front_alignfull()` also drops their `alignfull` class.
5. **`wp_head`** prints the collected spacing CSS. **`wp_footer`** prints it again for blocks rendered after the head, and also prints the lightbox.

## What loads where

| | Front end | Editor canvas (iframe) | Editor shell (sidebar, toolbar) | Plugin admin pages (`?page=pds-*`) | Post and term screens with custom fields |
|---|---|---|---|---|---|
| `phenix.css`, `phenix-utils.css` | yes | yes | **no** | no | no |
| `phenix.js` + `PDS_WP_KEY` | yes | yes | yes | yes | yes |
| Text fonts | yes | yes | no | no | no |
| Icon font chosen in settings | yes | yes | yes (icon picker preview) | no | no |
| `pds-editor-canvas.css` | no | yes | no | no | no |
| `admin.css` (Phenix controls, scoped) | no | no | yes | no | no |
| `pds-phenix-ui.css` + `pds-admin.css` (scoped to `.pds-ui`) | no | no | yes | yes | yes |
| Font Awesome 6 Free (the plugin's own UI icons) | no | no | yes | yes | no |
| `admin/scripts.js` | no | no | no | yes | no |
| `pds-helpers.js`, `pds-data-list.js`, block editor scripts | no | no | yes | no | no |

How the code tells these places apart:

- **`pds_is_editor_shell()`** is true while WordPress collects the assets of the editor page itself. When it collects the canvas iframe assets it turns `should_load_block_editor_scripts_and_styles` off, so the function is false there, on the front end and on other admin screens.
- **`pds_is_editor_context()`** (in `pds-blocks.php`) is true for block-renderer and template REST requests, and for iframe previews. It keeps the page loader out of the editor.
- **`enqueue_block_assets`** runs for both the shell and the canvas. Code hooked to it must check `pds_is_editor_shell()` if it should run in only one of them.

## Conventions that shape the code

- Global functions are wrapped in `if (!function_exists(...))`, so code that loads before the plugin (a must-use plugin) can replace one. A theme's `functions.php` loads too late.
- Class names use the `PDS_` prefix. Functions use the `pds_`, `phenix_` or `px_` prefix (older code).
- Hooks are added at the bottom of the function or file they belong to.
- Built files in `assets/` are committed, so the plugin works from a ZIP. Never edit them by hand; see [Build and Release](Build-and-Release).
- v2 needs WordPress 7.0+ and PHP 8.0+. Don't use PHP 8.1+ syntax.
