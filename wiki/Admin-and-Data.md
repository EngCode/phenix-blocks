# Admin and Data

## Admin menu

`pds_admin_menu()` (`admin/pds-admin.php`, on `admin_menu` priority 99) adds three screens:
- **Design System** (`?page=pds-admin`, `admin/main.php`): the Design Fonts and Loading Screen tabs (`panels/fonts-settings.php`, `panels/loading.php`), settings group `pds-admin`.
- **Design System → Data Manager** (`?page=pds-data-collection`, `admin/data-collection.php`).
- **Design System → Optimization** (`?page=pds-optimization`, `admin/optimization.php`): the Optimization and Image Sizes tabs (`panels/optimization.php`, `panels/image-sizes.php`), settings group `pds-optimization`.

All need `manage_options`. Each settings page posts to `options.php` with its own group. `options.php` sets every option of the posted group that is missing from the form to empty (an unchecked switch), so an option must be in the group of the page that shows it: a page never touches another page's options. The same function also changes the core admin menu:
- **Comments** moves under **Users**.
- **Core Updates** moves under **Settings**.
- A WooCommerce submenu item is removed.

The screens are built with `pds_add_admin_page()`. Each tab's content is a panel file in `admin/panels/`. A page whose slug starts with `pds-` gets the plugin's admin UI: `pds-phenix-ui.css`, `pds-admin.css`, `phenix.js` and `admin/scripts.js`. The Data Manager also gets `admin/data-collection.js`.

Data Manager lists (PB-542): each panel prints its head with `pds_data_panel_head()` (title, search, import, export, Add) and an empty list with `pds_data_panel_list()` (`admin/data-collection.php`). `data-collection.js` loads the options once into `LISTS`, draws rows (`item_row()`, the per-list columns and quick options in `ROWS`), and handles every row action with one delegated listener. Text from the options is escaped (`esc()`) before it goes into the markup. A save changes one list with `save_items()`, posts the options back and reloads the page, since registrations change on the next request. The full form locks the key (`.pds-dm-key`) when it edits an item.

## Options

`pds_get_options_list()` is the master list. Each entry is `array(name, settings group, api)`:

```php
array('pds_icon_font', 'pds-admin', true),   // name, register_setting() group, readable/writable through /options
```

- **Registration.** `pds_create_options()` calls `register_setting($group, $name)` for every entry on `admin_init`, but only on `options.php`, where the plugin's settings forms post. Other admin screens skip it; `get_option()` and the `/options` endpoint don't need it. An option missing from the list can't be saved by a form.
- **Defaults.** The defaults live in `assets/json/pds-defaults.json`, read from the plugin folder. `pds_blocks_default_values()` adds them with `add_option()`, which never overwrites a stored value. It runs once per plugin version: the stored version is in `pds_defaults_version`, and activation forces a run. It also adds the `pds_loading` defaults, builds the countries list and rescans the theme parts.
- **Defaults only existing sites keep.** Since 1.9.2 new sites start with empty `pds_types`, `pds_block_patterns`, `pds_theme_parts` and `pds_templates_meta`, and `pds_remove_layout_support` set to `theme` (on with a theme that defines `phenix_support()`, off with others, until the site saves the page). On the first load of a new version, `pds_options_keep_defaults()` (`inc/pds-options.php`) stores the old values, from `assets/json/pds-defaults-existing.json`, on a site that ran Phenix before and never stored them. To change a default for new sites only, put the old value in that file, and keep the option before `pds_types` in `pds-defaults.json` (the comment in the function says why).
- **`default-options.json` is frozen for old installs.** Phenix 1.3–1.5.x download `assets/json/default-options.json` from `cdn.jsdelivr.net/gh/EngCode/phenix-blocks@latest/` (the newest release tag) and run `$default_options["pds_core"]->pds_core_woo = …`, so the file must keep its `pds_core` object (1.7.0 to 1.8.6 shipped it without, and those sites crashed). The plugin no longer reads it: it stays in the repository and in every release exactly as it is, and `npm run docs:check` fails if it changes (SHA-256 check). Change defaults in `pds-defaults.json` only.
- **Names.** Every option starts with `pds_`. Thirteen options had no prefix up to 1.9.0 (`pds_option_renames()` in `inc/pds-options.php` lists them). `pds_options_migrate()` copies their values to the new names once per site, when the plugin loads and before anything reads an option (flag `pds_options_prefixed`), and only on a site that already ran Phenix, because the old names are generic. Several requests can run it at the same time on the first load after an update, so it clears the `notoptions` and `alloptions` caches at the end, and `pds_blocks_default_values()` clears `notoptions` before it adds the defaults: `add_option()` overwrites a stored value when the request remembers the option as missing. The old rows stay, not autoloaded, so a rollback finds them. In the GitHub package `inc/pds-legacy.php` answers `get_option()` of an old name with the new option, for themes that read it; it also keeps the old function names, the `update_cart` AJAX action and the `fontawesome` style handle. The WordPress.org package does not have that file.
- **Cleaning.** `pds_sanitize_option_value($option, $value)` cleans every value before it is saved, from the settings forms (`sanitize_callback` of `register_setting()`) and from the `/options` endpoint. `pds_clean_value()` is the general rule (text without tags, numbers and switches keep their type); fonts, the loading screen, the excerpt length and the old patterns have their own. A new option that may hold HTML needs its own case there.
- **Missing values.** A plugin option that was never stored reads its bundled default through the `default_option_{name}` filter (`pds_default_option_fallback()`). The JSON is parsed only when that happens.
- **Resetting an option.** Set `pds_reset` to an option name through the REST endpoint.

**Demo Content** (`inc/pds-demo.php`): links in the Import/Export panel go to `admin-post.php?action=pds_demo_content&do=install|remove` with the `pds_demo_content` nonce; `pds_demo_request()` checks `manage_options` and `import`. `pds_demo_install()` adds a `services` entry to `pds_types` (has_archive off, so the Services page keeps `/services/`), posts made by `pds_demo_post()` with covers copied from `assets/img/patterns/` into the uploads folder by `pds_demo_cover()`, and pages from the patterns (`pds_demo_pattern_content()` expands `core/pattern` references; the Services page is the hidden `pds-blocks/demo-services`). Every item gets the `_pds_demo` meta, and the option `pds_demo_content` keeps the IDs, whether the type was added, and the old front page settings. It deletes `rewrite_rules`, so the Services addresses work on the next request. `pds_demo_remove()` trashes only items that still carry `_pds_demo`, deletes the demo attachments and restores the settings. `pds_apply_reset()` restores that option's bundled default and sets `pds_reset` back to `off`.
- **Theme parts.** `pds_update_theme_parts()` rescans the active theme's `template-parts/` into the `pds_theme_parts` option:
  - at most every 5 minutes on admin screens;
  - on theme switch;
  - on a version change.

  It only runs when the theme declares `phenix_support()`.

**Adding an option:**
1. Add it to `pds_get_options_list()`.
2. Add a control to the panel in `admin/panels/`; `pds_toggle_controls()` gives a switch.
3. Add the default to `pds-defaults.json` (never to the frozen `default-options.json`).
4. Read it with `get_option('name')` and a strict comparison (`=== 'on'`).
5. Run `npm run docs:ref`: the options page is generated, and `docs:check` fails until it is current.

Switches save `'on'`; unchecked saves nothing, so test `=== 'on'`.

## The options REST endpoint

`/wp-json/pds-blocks/v2/options`, registered with `pds_add_api()` in `admin/pds-admin.php`:

| Method | Permission | Does |
|---|---|---|
| GET | `edit_posts` | Returns every option with `api = true`. `pds_gfonts_api_key` is left out for users without `manage_options` |
| POST / PUT / PATCH | `manage_options` and a valid `X-WP-Nonce` | Saves the parameters whose names are API options; other names are skipped and returned in `skipped` |

The editor reads it to fill selects (theme parts, template options, menu locations, patterns, countries, the icon font). The Data Manager reads it, changes one list, and posts it back.

## Data Manager data

Each Data Manager list is a single option holding an array of objects. They are all autoloaded except `pds_block_patterns`. That option is the old Block Patterns list: the screen was removed in PB-315, and `pds_migrate_patterns()` (`admin/modules/patterns-migration.php`) copies its entries into not-synced editor patterns once (on `admin_init` for an administrator with `unfiltered_html`, on a multisite a super admin; and again when the option changes, for example an import; WordPress filters the markup of anyone else), keeps a name → `wp_block` ID map in `pds_patterns_map`, and rewrites `pds_types` templates `phenix/{name}` to `wp_block:{id}`. `pds_register_patterns()` keeps `phenix/{name}` registered from the copies (hidden from the inserter) on admin, REST and front-end requests that render it. The option itself stays until the copies are confirmed.

| Option | Item shape (main keys) | Registered by |
|---|---|---|
| `pds_types` | `enable`, `name`, `label`, `label-singular`, `singular`, `rewrite`, `template` (a pattern slug), `menu_icon`, `menu_position`, `taxonomies`, `hierarchical`, `disable-editor` | `pds_cpt_create()` for enabled items. A `post` item with `"name": "post"` replaces the core Posts menu |
| `pds_taxonomies` | `enable`, `name`, `label`, `label-singular`, `singular`, `post_types`, `hierarchical` | `pds_tax_create()` |
| `pds_menu_locations` | `title`, `name` | `register_nav_menu()`. The old `{ name: title }` shape is converted on load |
| `pds_templates_meta` | Theme Part and Card options: the theme's `template-parts/**/*.json` (`name`, `options`, `features`, read by `pds_templates_meta_files()`) plus `pds_parts_meta`, stored as `{name: {features, options}}` | `pds_templates_meta_register()` (admin/pds-default.php): with the theme parts scan and when `pds_parts_meta` changes |
| `pds_parts_meta` | Options added in Data Manager → Theme Parts (`admin/parts-options.js`): `{name: {options: {key: {type: text/number/select/switch, value, label, choices}}}}`; keys the theme declares are skipped (`pds_parts_meta_clean()`) | merged after the JSON options into `pds_templates_meta`; the Theme Part sidebar (`px-controls/sets/template-meta.js`) shows text, number, select and switch |
| `pds_metabox` | `name`, `label`, `datatype` (post types or taxonomies), `post_types` / `taxonomies`, `position`, `fields`. Each field has `name`, `label` and `type` (text-like inputs, `textarea`, `select`, `multi-select`, `option-checkbox`, `option-radio`, `option-switch`, `media-file`, `repeater` with `sub_fields`), plus `options` for choice fields (rows of `value`/`label`, an older `value => label` array, or `post_type:a,b`). Builder settings (PB-545): `help`, `placeholder`, `default`, `required`, `width` (`half`, `third`) per field, `enable` per group (missing counts as on). Repeater `sub_fields` take the same field settings, nested repeaters included; rows are rendered by `pds_metabox_field_html()` / `pds_metabox_repeater_html()` (a `<template>` row whose `__rowN__` token `admin/fields.js` replaces with the row number) and saved through `pds_metabox_save_field()` / `pds_metabox_clean_rows()`. Each field is also registered in REST on `init` (priority 99) by `pds_metabox_rest_register()`: schema from `pds_metabox_rest_schema()`, sanitising by `pds_metabox_rest_clean()`, `auth_callback` on `edit_post` / `edit_term`; `_` keys skipped; `custom-fields` support added to the group's post types (PB-546). The builder is `admin/field-builder.js` (`window.PdsFieldBuilder.load()` / `.read()`, called by `data-collection.js`) | `pds_metabox_create()`: meta boxes on post screens and fields on term screens, saved as post/term meta |
| `pds_block_patterns` | `title`, `name`, `category`, `width`, `content` | No screen since PB-315; copied to editor patterns by `pds_migrate_patterns()` (see above) |
| `pds_users_roles` | a copy of `$wp_roles->roles` | `pds_users_roles_register()` on `init` |
| `pds_countries_list` | keyed by lower-case code: `name`, `code`, `dial_code`, `capital`, `flag`, `flag_1x1` | `pds_countries_register()`, with the default options |
| `pds_theme_parts` | the `template-parts/` tree | `pds_update_theme_parts()` |
| `pds_templates_meta` | per template part: the `features` and `options` that part declares | read by the Query, Taxonomies, Users Query and Theme Part blocks to build their **Template Options** panel |

The meta-box save handler checks `edit_post` and a nonce per box. Labels of Data Manager post types and taxonomies are registered with Polylang (`pll_register_string`) when it is active.

The singular label is saved as `label-singular` by the Data Manager form; the bundled default `post` type and older items use `label_singular`. Read it with `pds_data_label_singular($item)`, which accepts both. It is the type's or taxonomy's `singular_name` (the `singular` slug when it is empty) and is registered with Polylang.

## Import, export and Remove All Posts

`inc/import-export.php`, called from `admin/data-collection.js` through `admin-ajax.php` with the REST nonce (`_ajax_nonce`):

| Action | Capability | Does |
|---|---|---|
| `pds_posts_exporter` | `export` | Exports the posts of a type, with chosen meta, as JSON |
| `pds_import_posts` | `import` | Creates posts from that JSON. The title, content and meta are passed through `wp_slash()`, so imports are byte-identical to the export (PB-211) |
| `pds_posts_remover` | `manage_options` | Trashes (or, with **Delete permanently**, deletes) every post of a type. The post type is validated first |

The options themselves are exported and imported as JSON in the browser (`pds-options.json`), through the REST endpoint.

## Public PHP helpers

The helpers in `admin/modules/` are the same ones the Data Manager uses. Theme developers call them directly: `pds_cpt_create()`, `pds_tax_create()`, `pds_metabox_create()`, `pds_add_pattern()`, `pds_add_api()`, `pds_add_admin_page()`, `pds_toggle_controls()`. Their arguments are documented on the docs site under **Developer**.

## Abilities for agents (PB-557)

`inc/pds-abilities.php` registers 18 abilities on `wp_abilities_api_init` (the category `phenix-blocks` on `wp_abilities_api_categories_init`). The hooks never fire before WordPress 6.9, so 1.x sites on 6.8 get nothing and need no fallback. Each ability is a plain function; `pds_abilities_register()` maps names to label, description, callback, permission and the read-only, destructive and idempotent flags, and `pds_abilities_schemas()` holds the input schemas. `meta.public`, `meta.show_in_rest` and `meta.mcp.public` follow the `pds_abilities_public` filter (default true).

- **Markup check** (`pds_abilities_check_markup()`): walks the block comments with one regex and a stack (closers in order, nothing left open), decodes the attribute JSON, refuses unregistered `phenix/*` blocks (other namespaces only warn), and validates Phenix attributes with `rest_validate_value_from_schema()` against `assets/json/block-schemas.json`. WordPress's validator does not follow `$ref`, so `pds_abilities_block_schema()` replaces each `#/definitions/…` link with its definition once per request. It cannot run `save()`: the editor-side check stays in `npm run blocks:validate` and the skill's `check.mjs`.
- **Create Content**: patterns are expanded with `pds_demo_pattern_content()` (nested `core/pattern` references included), the markup is checked, then `wp_insert_post(wp_slash(…))`. Core's kses filters still apply for users without `unfiltered_html`. A `wp_block` gets `wp_pattern_sync_status = unsynced` unless `synced` is true.
- **Data Manager writes** add an item to `pds_types`, `pds_taxonomies` or `pds_metabox` with the keys the Data Manager form saves (`label-singular`, `enable`, …), after `pds_abilities_add_item()` refuses a name already in the option or registered. The existing `update_option_*` hooks flag the rewrite flush; registration happens on the next request.
- **Edit Content** shares `pds_abilities_build_content()` (patterns, markup, check) with Create Content. `pds_abilities_check_extras()` checks the `template` against `pds_abilities_post_templates()` (classic page templates and the block theme's custom templates for that post type) and each `fields` key against `get_registered_meta_keys()` (registered with `show_in_rest`, not protected: the Data Manager registers its fields this way in `pds_metabox_rest_register()`), before anything is saved. `update_post_meta()` then runs each field's sanitize callback. `trash-content` is marked destructive, so the Abilities REST API runs it only with `DELETE`.
- **Site settings** (`pds_abilities_update_site()`): checks the page and image ids first, then writes `blogname`, `blogdescription`, `show_on_front` / `page_on_front`, `page_for_posts`, the permalink structure through `$wp_rewrite->set_permalink_structure()` and `flush_rewrite_rules(false)`, `custom_logo` (theme mod) with `site_logo`, and `site_icon`. `get-site` also scans the template parts for `phenix/navigation` blocks and reports their `menu_id`: the block's classic menu render passes it as both `theme_location` and `menu`.
- **Menus** (`pds_abilities_set_menu()`): finds the menu by name or creates it, deletes its items, adds the new ones with `wp_update_nav_menu_item()` (a `parent` is the position of an earlier item), and sets `nav_menu_locations`. Not marked destructive: it only replaces that menu's items.
- **Templates**: `get_block_templates()` / `get_block_template()` for the active block theme. `update-template` writes a `wp_template` or `wp_template_part` post (the Site Editor's customization) with the `wp_theme` term and, for a part, the `wp_template_part_area` term; the Site Editor's reset removes it.
- **Media**: base64 `data` goes to a `wp_tempnam()` file (refused above `wp_max_upload_size()`), a URL through `download_url()` (which uses `wp_safe_remote_get()`); then `wp_get_image_mime()` on the file (JPEG, PNG, GIF, WebP, AVIF), then `media_handle_sideload()`; the temporary file is deleted on every failure.
- **Design tokens** read `wp_get_global_settings()`: the theme and custom origins (the theme origin includes the Phenix defaults from `inc/pds-theme-json.php`), the WordPress defaults only without a theme origin. Breakpoints come from `src/sass/assets/mixin/_breakpoints.scss`; change both together.

Checked with Playground (`npm run test:server`) through `/wp-json/wp-abilities/v1/abilities/pds-blocks/<name>/run`: read-only abilities run with GET (`input[name]=…`), destructive ones (`trash-content`) with DELETE and the input in the query string, the others with POST. `check-markup` is not marked read-only so long markup can go in a POST body.

## Data Manager in the Site Editor (PB-547)

`pds_data_manager_editor_assets()` (inc/pds-assets.php) enqueues `assets/js/editor/data-manager.js` on `enqueue_block_editor_assets` when the screen is `site-editor` and the user has `manage_options`. Source: `src/editor/data-manager/index.js`, built by `npm run blocks:build` (webpack.config.js adds every `src/editor/*/index.js` as `assets/js/editor/<name>.js`). It registers a `PluginSidebar` whose buttons open a full-screen `Modal` with an iframe of `admin.php?page=pds-data-collection&pds-embed=1#<tab>`. `pds_data_manager_embed()` hides the admin chrome on that URL and prints a small script that posts `{source: 'pds-data-manager', type: 'saved' | 'escape'}` to the parent. The Site Editor runs with Document-Isolation-Policy, so the parent cannot reach into the frame directly. The parent accepts only messages from its own origin and frame.

