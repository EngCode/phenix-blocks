# Optimizer and Spacing

## `PDS_Optimizer` (`inc/pds-optimizer.php`)

`PDS_Optimizer::init()` runs when the file loads. Each group is a private static method that checks its option and adds its hooks:

| Method | Runs | Option |
|---|---|---|
| `head_optimizer` | front end | `pds_head_cleaner`: RSD/WLW links, comments feed, emoji, oEmbed discovery, `wp-embed`, duotone SVG |
| `scripts_optimizer` | front end | `pds_jquery_remove` (skipped while WooCommerce is active): jQuery and jQuery Migrate. `pds_wpc7_cleaner`: the CF7 script |
| `styles_optimizer` | front end | `pds_newsletter_css`, `pds_wpc7_cleaner`; also always dequeues `wp-reset-editor-styles` |
| `comments_optimizer` | front end | **always**: the Recent Comments widget CSS |
| `adminbar_optimizer` | front end | `pds_remove_adminbar_spacing` (on by default): the admin-bar bump CSS |
| `cf7_optimizer` | front end | `pds_wpc7_cleaner`, and only when `WPCF7_VERSION` is defined (checked on `plugins_loaded`): unwraps fields, no autop, no enum validation for selects/checkboxes |
| `navigation_optimizer` | front end | `pds_remove_menu_ids` (on by default): strips `id` attributes from menus and menu items |
| `gutenberg_optimizer` | front end (hooked on `wp_enqueue_scripts`) | `pds_blocks_optimizer`: core block library and block styles |
| `layout_optimizer` | everywhere | `pds_remove_layout_support` (on unless set to something else): removes the core layout and elements `render_block` filters on `after_setup_theme`, unless the theme declares `add_theme_support('pds-core-layout')` (Phenix Starter does) |
| `image_metadata_optimizer` | everywhere | `pds_image_metadata` (on by default): on upload, cleans the image title and copies it to alt, caption and description |
| `thumbnail_optimizer` | everywhere | `pds_image_sizes`, `pds_enable_thumbnails_sizes`, `pds_keep_original_images`, and the v1 size repair (below) |
| `cdn_optimizer` | everywhere | **always**: `crossorigin` / `referrerpolicy` on assets from `cdn.`, `fonts.` and Cloudflare URLs |
| `image_alt_optimizer` | everywhere | `pds_missing_image_alt` (on by default): images in `the_content` without `alt` get the post title |
| `archive_optimizer` | everywhere | **always**: `get_the_archive_title_prefix` returns `''` on category, tag, taxonomy and post type archives |
| `excerpt_optimizer` | everywhere | `pds_excerpt_length` (default 175); no `wpautop` on excerpts; `...` as the "more" text |
| `svg_optimizer` | everywhere | **always**: SVG uploads through `PDS_SVG_Sanitizer` (see [Security](Security)) |

"On by default" switches use `PDS_Optimizer::is_on()` (`get_option($name, 'on') === 'on'`); an unchecked switch saves `''`. Give a new switch a new option name: options that were registered but missing from the form were saved as `''` on every save, so an old name would start out off (this is why `adminbar_css`, `comments_css` and `pds_seo_image_alt` were dropped rather than reused). Archive titles still have no switch, and defaults are unchanged (PB-197). The user-facing description is on the docs site: **Editor & admin → Optimization Settings**.

### Image sizes

- **`allowed_image_sizes()`** returns the sizes to generate. That is the saved `pds_image_sizes` list. Until the list is saved, it is `medium`, `large` and the theme and plugin sizes, without core's `1536x1536` and `2048x2048`.
- **`filter_image_sizes()`** limits `intermediate_image_sizes_advanced` to that list, unless **Generate all image sizes** is on.
- **`pds_keep_original_images`** turns `big_image_size_threshold` off.
- **`pds_restore_image_sizes()`** (`inc/pds-legacy.php`, GitHub package only) runs on every `init`; it reads four autoloaded options. v1 set the four core sizes to 0, so when all four are 0, it restores them (150, 300, 768, 1024), adds `pds_keep_original_images = on` and sets `pds_image_sizes_migrated`. Because it checks every time, a site that ran 1.x again is repaired too.

## `PDS_Spacing_Collector` (`inc/pds-spacing-collector.php`)

The renderers write a class for any spacing or position value, such as `pdt-md-17`, `mt--20` or `pos-top--12`. The Sass only has the scales (0–100 in steps of 5 for padding and margin, 0–50 in steps of 5 for positions). The collector fills the gap at render time:

1. **`collect()`** runs on `render_block` for every `phenix/*` block. It walks the attribute groups and finds keys that match `^(pdt|pdb|pds|pde|mt|mb|ms|me|pos-top|pos-bottom|pos-start|pos-end)(-(sm|md|lg|xl))?$` with a numeric value off the scale. It skips negative padding.
2. **`add($property, $direction, $value, $breakpoint)`** stores one rule per class (`$property` is `padding`, `margin` or `position`). The class name is built exactly as the renderers build it: `pd`/`m` plus the side letter, or `pos-` plus the side, then `-<breakpoint>`, then `-<value>`.
3. **`output()`** adds the rules that haven't been printed yet as inline CSS of the `pds-custom-spacing` style handle, which loads after `phenix-utils`. It runs on `wp_enqueue_scripts` (priority 9999) and again on `wp_footer` (priority 5, handle `pds-custom-spacing-late`), which catches blocks rendered after the head, such as template parts. Values are converted to rem, sides use logical properties (`padding-inline-start`, `inset-inline-start` …), and breakpoint rules go in `min-width` media queries.

**In the editor**, `OptionsRenderer` (`src/blocks/pds-helpers.js`) passes each block's classes to `PhenixBlocks.customSpacing()`, which builds the same rules and writes them into `<style id="pds-custom-spacing-editor">` in the canvas iframe (`iframe[name="editor-canvas"]`, or the page when there is no iframe). Keep its class pattern, scales and breakpoints in step with the collector.

Keep the breakpoint widths in `$breakpoints` (500, 768, 1200 and 1400px) the same as `src/sass/assets/mixin/_breakpoints.scss`.

Limits:
- **Front end only.** `output()` doesn't run in the admin; the editor uses `PhenixBlocks.customSpacing()` instead.
- **Gaps aren't collected.** The gap controls step by 10 up to 70, and every step has a `gp*` class.
- **Order.** The collector's rules print after `phenix-utils.css` with the same specificity, so a custom base value (`pdt-12`) alone would win over a scale value at a breakpoint on the same element (`pdt-md-20`). So when a side of a block (padding-top, margin-start …) has any custom value, `extract_spacing()` adds every breakpoint class of that side, scale ones too, and `output()` prints them again with each new rule (`$companions`), so the base and breakpoint rules keep their order in each sheet. `customSpacing()` does the same in the editor (PB-256).
- **`walk_blocks()`** walks parsed blocks without rendering, for tools and tests.

## Page loader

The page loader code is in `inc/pds-assets.php`, and its markup in `inc/loading.php`.

- **`pds_loader_enabled()`**: `pds_loading_enable === 'on'`, and not the admin, AJAX, JSON/REST, a feed, an embed, the Customizer preview or the editor (`pds_is_editor_context()`).
- **`pds_loader_migrate()`** (`plugins_loaded`, once): sets `pds_loading_enable` to `on` if the site has `pds_loading` settings, which v1 sites always have.
- **`pds_loader_template()`** (`wp_body_open`): prints the theme's `template-parts/loading.php` when **Custom Loading** is on, or `inc/loading.php` otherwise. `pds_loader_failsafe()` enqueues its CSS and script.
- **`pds_loader_failsafe()`** (`wp_enqueue_scripts`): inline CSS and a small script on the `pds-loader` handles, both in the head, once per page:
  - The CSS fades the overlay out after 2.5s even without JavaScript.
  - The script adds `pds-loaded` to `<html>` on `DOMContentLoaded` and `pageshow`.
  - Reduced motion turns the animation off.
- **`pds_body_class()`** adds `pds-loader` while the loader is on.
