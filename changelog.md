# Changelog

All notable changes to Phenix Blocks will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0-alpha] — Unreleased

### Changed
- Version set to `2.0.0-alpha` in the plugin header, `PDS_BLOCKS_VERSION`, `package.json` (and its lockfile) and `readme.txt` (previously 1.5.7 / 1.5.6 / 2.0.0 / 2.0.0)
- Minimum requirements raised to WordPress 7.0 and PHP 8.0 (`Requires at least` / `Requires PHP` added to the plugin header and updated in `readme.txt`; previously WordPress 6.0 and PHP 7.4)
- README requirements and known issues updated to match
- Blocks are registered on the server from their built `block.json` (one path, `pds_blocks_register()` in `src/blocks/blocks.php`) with a generated `assets/js/blocks/blocks-manifest.php`. The per-block `wp_enqueue_script()` calls and the per-block `register_block_type()` functions in dynamic blocks' `index.php` were removed, which also removes `api_version => 2` and the mismatched editor script handles (`px-head`, `px-query`, `px-users-query`, …). Each block's enable option is still respected
- Block editor scripts now use the dependencies from `index.asset.php` and always load after `pds-blocks-logic` / `pds-blocks-data`
- `npm run blocks:build` builds blocks and regenerates the manifest
- `npm run build` now builds everything once: `build:ts`, `build:ext`, `build:sass`, `build:animate` (no source maps, as before) and `blocks:build`
- The `_new_block` scaffold is excluded from the block build and the manifest; its built folder was removed
- Removed stale `assets/js/blocks/*/index.js.map` files: the production block build emits no source maps and the bundles no longer reference them
- First full rebuild picked up source changes that had not been built yet: `phenix.css` / `phenix-rtl.css` (sticky header transition `all` → `box-shadow`) and `woocommerce.js` (`woocommerce.ts` changes from Oct 2026). Animation CSS was re-minified by the current Sass (`0.7` → `.7`), no rule changes
- README and readme.txt build commands match `package.json` (removed the old `phenix-start` / `phenix-ts` / `phenix-sass` / `phenix-blocks` / `animate-sass` names)

### Removed
- Login screen restyle (`inc/login-overwrite.php`, `pds_login_admin()`); its hook was already commented out
- Post duplicator (`inc/posts-duplicator.php`: "Duplicate" row action, `pds_add_duplicate_button()`, `pds_duplicate_post()`); it broke blocks when copying. Existing `_original_post_id` meta is left in the database
- Bundled three.js (`assets/lib/three/`, ~18 MB). The media-element 3D viewer now does nothing (no request, no error, loading class removed) unless a 3D add-on supplies `three-utils.js` through the new `pds_three_utils_url` filter (localised as `PDS_WP_KEY.threeUtils`). Block attributes are unchanged
- `src/blocks/_new_block/` scaffold (and its webpack exclusion)
- Unused TypeScript modules that were never imported: `components/datatable.ts`, `features/connect.ts`, `features/effects-scroll.ts`
- Empty `assets/lib/gsap/` folder
- `PDS_Optimizer::image_dimensions_optimizer()` and the unused `pds_seo_image_dimensions` option: core adds image dimensions itself (see Fixed)
- `pds_cdn` option ("Phenix CDN"): Phenix CSS, JS, fonts and the WooCommerce extension always load from the plugin. The stale option and the `pds_default_options` transient are deleted on the next admin load
- Remote default options: `pds_get_default_options()` reads the bundled `assets/json/default-options.json` instead of fetching `@latest` from jsDelivr
- Default options no longer change the WooCommerce core-blocks setting (`pds_core.pds_core_woo`) depending on whether WooCommerce is active; the bundled default (off) is used. All WooCommerce features stay opt-in

### Security
- SVG uploads are allowed only for users with `manage_options` or `unfiltered_upload` (previously anyone who could upload files). Every uploaded SVG is sanitised first by the new `PDS_SVG_Sanitizer` (`inc/pds-svg-sanitizer.php`): element allow-list (drops `script`, `foreignObject`, etc.), event-handler attributes removed, `javascript:`/`data:` links removed (raster `data:image/*` kept on `<image>`), `@import`/`expression()` CSS removed. Files with a DOCTYPE/ENTITY, `.svgz` files and files that fail to parse are rejected. No new dependencies. SVGs uploaded before this change are not re-checked

### Changed (smooth scrolling)
- `html, body { scroll-behavior: smooth }` now applies only under `prefers-reduced-motion: no-preference`. `Phenix().smothScroll()` is a small wrapper over native `window.scrollTo({behavior})` that keeps `data-offset` / `data-into` / `data-delay`, handles same-page `/page/#id` links and CSS-selector targets, and updates the hash with `history.pushState` (no jump). `data-duration` is ignored; the browser picks the duration

### Changed (page loader)
- The loading screen is opt-in: new "Enable Loading Screen" switch (`pds_loading_enable`). A one-time migration keeps it on for sites that already had a `pds_loading` setting and off for new installs. It never prints in admin, AJAX/REST/JSON requests, feeds, embeds, the Customizer preview or the editor, and the `pds-loader` body class is only added when it prints
- `inc/loading.php` is rewritten: a CSS-first overlay that fades out by itself after 2.5s even if no script runs, plus a one-line inline script that hides it on `DOMContentLoaded` and on back/forward-cache restores (`pageshow`). Respects `prefers-reduced-motion`. Removed: the 10 ms progress `setInterval` (now a CSS animation), the `beforeunload` re-show (it left the overlay stuck on downloads, `mailto:` links and back navigation), forcing `loading="lazy"` on every image (it delayed the main image), and the `async`-removal of `phenix.js`. Theme loaders (`template-parts/loading.php`) get the same 2.5s fallback
- Default `pds_loading.image` no longer points at a development URL (`http://phenix.localhost/...`); an empty image falls back to the plugin's `assets/img/loading.svg`

### Added
- Optimization → "Remove Core Layout Styles" (`pds_remove_layout_support`): turns off the optimizer step that removes core layout support from rendered blocks. It stays on until a site turns it off, so nothing changes by default

### Fixed
- Icon picker: changing the Font Awesome weight (Solid / Regular / Brands) kept showing the Solid list. The picker flagged Font Awesome as "UI Icons" on load, so a weight change only swapped the CSS class and never loaded the other list. The font/weight → JSON mapping now lives in `src/blocks/px-controls/icons-files.js` (tested by `scripts/test-icon-files.mjs`), only the latest list request can update the panel, UI Icons default to the right style (`ui-icons` / `ui-icons-straight` → straight, `ui-icons-rounded` → rounded), and a saved weight from another icon font is ignored
- Icon picker lists (`assets/json/fa5|fa6|fa7-solid|regular|brands.json`, `ui-icons.json`) are generated by the new `scripts/build-icon-json.mjs` (`npm run icons`, `-- --check` to report only) from the font CSS and the glyphs actually present in each `.woff2`. Lists no longer offer icons that don't exist in that weight (e.g. FA7 regular digits, `fa-bars`/`fa-magnifying-glass` in FA6 regular, `fa-magnifying-glass` in FA5) and now include missing ones (e.g. `fa-universal-access`, `fa-unity`, FA7 zodiac icons). Counts: fa5 solid 997→1001, regular 152→151, brands 453→456; fa6 solid 1402→1402 (1 duplicate removed, 1 added), regular 213→211, brands 541→543; fa7 solid 1402→1422, regular 213→169, brands 550 (unchanged); ui-icons 355→354 (`fi-vector-2` is not in the rounded CSS)
- Media element images now get `width`, `height`, `loading` and `decoding` (and `srcset` when sizes exist) from core. On render, `pds_media_element_image_class()` (`render_block_phenix/media-element`) finds the attachment for the image URL (`attachment_url_to_postid()`, also trying the original of `-WxH` / `-scaled` copies) and adds the `wp-image-{id}` class, so `wp_filter_content_tags()` can do the rest. Saved content works without re-saving and the block's save output is unchanged. Images from other sites' upload folders or outside the media library are left as they are
- WooCommerce integration is opt-in: `inc/woo-functions.php` and `inc/pds-woocommerce.php` (`woocommerce.js`, `pds-woocommerce` body class, query filters, cart/product AJAX endpoints) load only when "Enable WooCommerce" (`pds_woo_status`) is on **and** WooCommerce is active, via the new `pds_woo_enabled()`. Before, `woocommerce.js` and the body class loaded whenever WooCommerce was active, even with the option off. The settings screen notes when WooCommerce isn't active
- Spacing collector: top/bottom values were written as `top:` / `bottom:` instead of `padding-top` / `margin-top` (etc.); margin classes were built as `mgt-*` while blocks output `mt-*`; breakpoints used 576/992/1200px instead of the framework's 500/768/1200/1400px; negative margins (`mt--20`) were skipped. CSS is now collected while blocks render (`render_block`) and printed in `wp_head` (plus `wp_footer` for late blocks), so archives, block templates and template parts get it too. The `save_post` step and the `_pds_custom_spacing` meta are no longer used
- Image sizes optimizer: instead of setting every core size to 0 with `update_option()` on every request and removing theme sizes, it now filters `intermediate_image_sizes_advanced` so only the chosen sizes are generated on upload. New settings in Optimization → Image Sizes: the list of sizes to generate (default `medium`, `large` and sizes registered by the theme/plugins), "Generate all image sizes" (`pds_enable_thumbnails_sizes`) and "Keep large originals as uploaded" (`pds_keep_original_images`, replaces the always-on `big_image_size_threshold` filter). A one-time migration restores the core size dimensions the old optimizer had zeroed (150/300/768/1024) and keeps originals on, so `srcset` works again for new uploads. Images uploaded earlier need their sizes regenerated to get `srcset`
- Countries list setup (`pds_countries_register()`) read the bundled JSON through `wp_remote_get()` with a file path, which always failed; it now reads the files directly
- Excerpt optimizer: the `excerpt_length` filter passed the option as the hook priority and returned the length unchanged, so the setting did nothing. It now returns the `excerpt_length` option (default 175) at priority 999
- `pds_blocks_options_render()`: gap check grouped as `(gpx || gpy) && !== 'gpy-fix'` (same output, clearer intent)
- Block category title now uses the `pds-blocks` text domain instead of `text-domain`, so it can be translated
- `pds_admin_style()` no longer fails when `get_current_screen()` returns null
- Front-end icon font stylesheet is loaded with media `all` instead of `screen and (min-width: 2500px)`, which kept it from loading on normal screens
- Removed `pds_block_editor_icons()`: `pds_admin_style()` already enqueues the same Font Awesome handle in the block editor
- `pds-loader` body class was added twice; the duplicate filter was removed
- `src/scripts/tsconfig.json`: `moduleResolution` `bundler` → `node`; TypeScript 5.9 rejects `bundler` with `module: commonjs` (TS5095), so the one-shot TS build failed. `phenix.js` output is byte-for-byte unchanged

## [2.0.0] — 2025-06-17

### Added
- Extension build system: `typescript.webpack.ext.js` for compiling add-on JS (WooCommerce, etc.) as separate files
- WooCommerce integration as an extension: `assets/js/woocommerce.js` auto-enqueued when WooCommerce is active
- `phenix-stub.ts` for extensions to read `Phenix` and `PhenixElements` from `window` instead of bundling the core
- Script defer auto-propagation: any script that declares `phenix` as a dependency is automatically deferred
- `npm run build` one-shot production build command
- `npm run sass-debug` verbose SASS watch for debugging
- `PDS_Spacing_Collector` PHP class for generating flat CSS classes on `save_post` instead of nested CSS variables
- `wp_strip_all_tags()` sanitization on CSS collector output in `wp_head`

### Changed
- **Build scripts cleaned up:**
  - `npm run watch` replaces `npm run phenix-start` (runs all 4 watchers)
  - `npm run sass` replaces `npm run phenix-sass` (watch mode, `--poll` on Windows)
  - `npm run ts` replaces `npm run phenix-ts` (watch mode)
  - `npm run ext` replaces `npm run phenix-ext` (watch mode)
  - `npm run blocks` replaces `npm run phenix-blocks`
  - `npm run animate` replaces `npm run animate-sass`
- `typescript.webpack.js`: `library.type` changed to `umd` with `export: 'default'` to fix internal module resolution and make `window.Phenix` available to extensions
- `src/scripts/tsconfig.json`: `"module": "commonjs"` to remove ES module helper pollution from compiled output
- `src/scripts/index.ts`: `PhenixElements` now attached to `window.Phenix.PhenixElements` for external access
- All `get_option() == "on"` changed to strict `=== "on"` across all PHP files (`pds-assets.php`, `pds-optimizer.php`, `pds-woocommerce.php`, `woo-functions.php`, `admin/panels/optimization.php`)
- All critical `include()` calls changed to `require_once()` in `pds-blocks.php` and `inc/pds-assets.php`

### Security
- REST API write endpoint (`/options`) now verifies `X-WP-Nonce` with `wp_verify_nonce()` before allowing `update_option()` calls
- `pagination()` in `inc/pds-functions.php` now escapes class names with `esc_attr()` and link output with `wp_kses_post()`
- Admin panel rendering now escapes all dynamic output:
  - `page-creator.php`, `page-layout.php`: `esc_attr()` on tab slugs, `esc_html()` on descriptions
  - `toggle-controls.php`: `esc_attr()` on checkbox names, `esc_html()` on titles
  - `metabox-creator.php`: `esc_html()` on labels
  - `loading.php`: `esc_attr()` on background, `esc_url()` on image, `wp_kses_post()` on custom code, `esc_html()` on text
  - `pds-functions.php` template select: `esc_attr()` on option values, `esc_html()` on labels
  - `woo-functions.php`: `esc_attr()` on all form attributes, `esc_url()` on variation images, `esc_html()` on labels
  - All panels (`fonts-settings`, `post-types`, `metabox`, `taxonomies`, `import-export`): `esc_attr()` on option values, `esc_html()` on labels
- Constant typo fixed: `PDS_BLOCKS_VERSTION` → `PDS_BLOCKS_VERSION` across all 4 files

### Font Awesome & Icon Fonts
- **REMOVED Font Awesome Pro** — all pro font files (duotone, light, thin, sharp variants) removed from `assets/webfonts/` for WordPress.org compliance
- **ADDED Font Awesome Free** — legitimate free versions v5, v6, v7 with `all.min.css` and `woff2`-only webfonts
- **ADDED UI Icons (Flaticons)** — flaticons.com UI font with 2 styles (straight/rounded) and 3 weights (regular/bold/solid)
- **Restructured Font Awesome assets:**
  - `assets/webfonts/fontawesome-{5,6,7}-free.css` — minified CSS entry files
  - `assets/webfonts/font-awesome-{5,6,7}-free/` — `woff2`-only font directories
- **Restructured UI Icons assets (Font Awesome-style):**
  - `assets/webfonts/ui-icons-straight.css` — common font-family `uicons-straight`, 3 `@font-face` with font-weight mapping (400/700/900), weight classes (`.fi-regular`, `.fi-bold`, `.fi-solid`), style class (`.fi-straight`), unprefixed icon content classes (`.fi-add:before`)
  - `assets/webfonts/ui-icons-rounded.css` — same structure for `uicons-rounded`
  - `assets/webfonts/ui-icons/` — flat directory with 6 `woff2` files only (no `.woff`, `.eot`, `.ttf`)
- **Admin panel (`fonts-settings.php`)** — now offers 6 options: None, UI Icons Straight, UI Icons Rounded, Font Awesome v5/v6/v7 Free
- **Default icon font** changed from `fontawesome-6` to `fontawesome-7-free`
- **Added Disable option** (`none`) — when selected, no icon font CSS is enqueued
- **Backward compatibility:**
  - Old values `fontawesome-5`, `fontawesome-6`, `fontawesome-*-pro` automatically migrated to free equivalents
  - Old value `ui-icons` automatically migrated to `ui-icons-straight`
- **PHP (`pds-assets.php`)** — handles `ui-icons-straight`/`ui-icons-rounded` display names and paths, supports disable option, migrates old pro values
- **Icon Picker (`icons.js`)** — fully refactored:
  - Removed pro icon types (fat, fal, fad, fast, fasl, fass, fasr)
  - Added UI Icons support with 6 combined style+weight options (e.g., `fi-straight fi-regular`)
  - Dynamic type switching, single JSON file for all UI icons
  - FA7 brands included in free JSON (no separate brands file needed)
- **Generated JSON from CSS** — new `assets/json/` files:
  - `fa5-free.json` (1458 icons), `fa6-free.json` (1895 icons), `fa7-free.json` (1970 icons)
  - `ui-icons.json` (355 icons) — single file for all UI icon names
  - Removed old `fa5-pro.json`, `fa6-pro.json`, `ui-icons-{style}-{weight}.json` (6 files)
- **Old pro directories removed** — `font-awesome-5/` (pro), `font-awesome-6/` (pro), old CSS files `fontawesome-5.css`, `fontawesome-6.css`, combined `ui-icons.css`

### Removed
- `.pdt-custom`, `.pdb-custom`, `.pds-custom`, `.pde-custom` and margin equivalents from SASS source
- Nested CSS variable fallback cascade (`var(--pdt-md, var(--pdt-lg, var(--pdt)))`) from SASS utilities
- Inline style bloat from custom padding/margin values — now handled by the PHP collector
- `node-sass`, babel packages, `webpack-dev-server`, `eslint-plugin-react` from dev dependencies

## [1.5.0] — 2025-06-15

### Added
- `.npmrc` with `engine-strict=false` for Node 20+ compatibility
- Block auto-discovery via `glob` in `webpack.config.js`

### Changed
- Replaced `node-sass` with Dart `sass` (v1.80)
- Upgraded `webpack` to 5.95, `ts-loader` to 9.5.1, `typescript` to 5.6
- Upgraded `@wordpress/scripts` to v30
- Removed explicit babel packages (bundled by `@wordpress/scripts`)
- Removed `@wordpress/server-side-render` and `@wordpress/blocks` from explicit dependencies
- Removed `webpack-dev-server` and `eslint-plugin-react`

## [1.3.0] — 2025-06-10

### Added
- Initial release of Phenix 2.0 architecture
- CSS variable-based spacing system (now replaced in 2.0.0)
- JavaScript core with `Phenix` selector and `PhenixElements` class
- 20+ custom Gutenberg blocks
- WooCommerce integration (now split to extension in 2.0.0)
- Three.js 3D Viewer block
- Animation system with scroll-driven progress
- Admin tools: CPT creator, taxonomy creator, meta boxes, import/export
- RTL-first design system

## Bug Fixes — 2025-06-17

### Security Fixes
- **Custom Code block:** HTML output now uses `wp_kses_post()`, CSS uses `wp_strip_all_tags()`, JavaScript uses `wp_strip_all_tags()` to prevent injection
- **Metabox fields:** Regular fields now sanitize by type (`sanitize_text_field`, `sanitize_textarea_field`, `sanitize_email`, `sanitize_hex_color`, `esc_url_raw`, `is_numeric`) instead of saving raw `$_POST`
- **Import/Export AJAX:** All three endpoints (`pds_import_posts`, `pds_posts_remover`, `pds_posts_exporter`) now verify `current_user_can()` before executing. Also sanitizes imported meta keys and values, and post content with `wp_kses_post()`
- **Query block search:** Removed broken nonce verification that used the search string itself as a nonce. Search is now read-only with `sanitize_text_field()` on all `$_GET` inputs
- **Google Fonts API:** List of fonts is now cached in a transient (`pds_google_fonts_list`) for 7 days instead of fetching from the Google Fonts API on every admin page load. The hardcoded API key is also moved to `get_option('pds_gfonts_api_key')` with the old key as fallback.
- **Over-enqueueing:** Removed redundant `enqueue_block_editor_assets` hook for `phenix_core`. `enqueue_block_assets` already covers the editor. Prevents double-loading the core JS in the block editor
- **Thumbnail sizes:** Disabled-by-default thumbnail removal now requires `pds_disable_thumbnails === 'on'` option. Previously ran unconditionally on every `init`
- **Remote HTTP requests:** `pds_get_default_options()` now caches the fetched JSON in a transient (`pds_default_options`) for 24 hours instead of fetching on every `init`. Countries JSON fetch also uses a transient lock to prevent concurrent requests on slow connections

## Block API v3 Migration — 2025-06-18

### Breaking Change: WordPress 6.9+ / 7.0+ iframe enforcement
WordPress is moving the block editor inside an iframe. Blocks that rely on the shared-DOM model (API v2) will break. All Phenix blocks have been migrated to `apiVersion: 3` for iframe compatibility.

### Changes
- **All 20+ `block.json` files:** Changed `"apiVersion": 2` to `"apiVersion": 3`
- **6 `edit.js` files:** Removed the "List View Naming" pattern that used `document.querySelector('.block-editor-list-view-tree')` to update the sidebar list view. This pattern breaks in the iframe because the iframe has a different `document` than the admin page. WordPress 6.5+ handles block naming natively via `metadata.name` and `supports.renaming`.
  - `page-head/edit.js`
  - `navigation/edit.js`
  - `taxonomies/edit.js`
  - `users-query/edit.js`
  - `theme-part/edit.js`
  - `query/edit.js`
- **`pds-helpers.js` `viewScript`:** Removed the old iframe detection logic (`document.querySelector('iframe[name="editor-canvas"]')`) which returned `null` in the iframe context. Replaced with direct `document` usage, since in the iframe editor `document` is already the iframe's document.

### What was NOT changed (already iframe-safe)
- Utility CSS classes (`pdt-15`, `flexbox`, `col-6`) — no admin-specific selectors
- `useBlockProps()` — WordPress handles this in iframe context
- `apiFetch()` — WordPress API works in iframe
- `window.PhenixBlocks` — loaded via block assets, available in iframe context

### Verification
- Blocks tested in Site Editor (already uses iframe)
- Blocks tested in Post Editor with `apiVersion: 3` (renders in iframe when all blocks are v3)
- No console errors about `document` or `window` in iframe context

### Documentation
- `docs/block-api-v3-migration.md` — full migration guide with audit results, file-by-file changes, and verification checklist
