# Changelog

All notable changes to Phenix Blocks will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed
- **Slider navigation set to "true"** (PB-505, from the v2 branch): the slider read `data-is-navigation` as a number, so a Row slider saved with "true" (a thumbnails slider synced to another) did not act as navigation. "1" and "true" now both turn it on. Saved markup is unchanged.
- **Slider arrows and dots set to "true"** (PB-504, from the v2 branch): a Row slider with arrows saved `data-controls="true"`, which the slider took as the class of the arrows, so they lost their default position; pagination saved as "false" turned the dots on. "1" and "true" now keep the default classes and "0" and "false" turn them off. Saved markup is unchanged.
- **Content saved by older versions opens without "unexpected or invalid content"** (PB-269, from the v2 branch): Button, Container, Column, Row, Group, Icon, Media, Popup, Text and List Item accept the markup of every tagged release from 1.0.0 to 1.3.0 (each block's save as released, with that release's renderer, kept unchanged in `src/blocks/pds-legacy-renderers.js` and `src/blocks/legacy-saves.js`, built by `scripts/legacy/build-legacy-saves.mjs`), and today's save with the 1.3.0 renderer for the releases up to 1.5.5. That covers px sizes and borders, `*-custom` spacing classes, `0` values left out and Media images without `alt`. Blocks whose settings an import damaged before 1.5.11 (`u002du002dwp` instead of `--wp`) are repaired when they open. Blocks are upgraded the next time the page is saved. Test content: `tests/fixtures/blocks-legacy/`.
- **Self Align no longer overwrites the flexbox alignment** (PB-403, from the v2 branch): on Column and Group, picking a Self Align value replaced the Flexbox alignment and showed None after a reload. Self Align now saves to its own setting (`align-self`, `align-self-md` …). Values saved the old way keep rendering, show in the select, and are moved out of the alignment when a new value is picked. Saved markup is unchanged.

## [1.6.0] — 2026-12-03

### Added
- Optimization → "Remove Core Layout Styles" (`pds_remove_layout_support`): turn it off to keep WordPress core layout support on rendered blocks. It stays on until a site turns it off, so nothing changes by default

### Changed
- The loading screen is opt-in: new "Enable Loading Screen" switch (`pds_loading_enable`). Sites that already had a loading setting keep it on; new installs start with it off. It never prints in admin, AJAX/REST requests, feeds, embeds, the Customizer preview or the editor. The overlay is CSS-first and fades out by itself after 2.5s even if no script runs, so it can't get stuck (it used to stay on after downloads, `mailto:` links and back navigation). The default loading image no longer points at a development URL
- Media Element images from the media library get `width`, `height`, `srcset` and `sizes` from WordPress (and `loading="lazy"` below the fold), by tagging them with the `wp-image-{id}` class. The old filter that gave every attachment image its full-size dimensions is removed.
- Image sizes: only the sizes checked under Optimization → **Image Sizes** are generated on upload (medium, large and the theme's sizes by default), with **Generate all image sizes** and **Keep large originals as uploaded** switches. Before, every request reset the core sizes to 0, so uploads got no medium/large copies and no `srcset`. The zeroed core sizes are restored (150, 300, 768, 1024) on the first request, and originals are still kept as uploaded on sites that had that behaviour.
- The icon font stylesheet loads on every screen (`media="all"`). Before, it was limited to screens 2500px wide, so icons that relied on it were missing on normal screens.
- Excerpts use the **Post Excerpt Length** setting (default 175 words). Before, the setting was ignored and excerpts had WordPress's 55 words.

### Fixed
- Block editor: `phenix.js` threw "Cannot read properties of null (reading 'getAttribute')" while the editor loaded, which stopped the rest of its start-up in that document. The library loader and the schema fix now skip a document with no body yet (PB-113, from c4ec1cf6).
- **Security: Google Fonts API key removed** (PB-201): the plugin no longer carries a hard-coded Google Fonts API key. The font lists use a bundled list of the Google Fonts families (`assets/json/google-fonts.json`, `npm run fonts:google`), so the settings screen makes no request to Google. A site with its own key in `pds_gfonts_api_key` still gets the live list.
- Custom spacing (PB-256): a custom value no longer overrides the responsive values of the same side (`pdt-12` with `pdt-md-20` kept 12 on every screen). When a side has a custom value, all its breakpoint classes are printed with it in order, on the front end and in the editor.
- Optimizer (PB-197): menu ID stripping has a switch, **Remove Menu IDs** (`pds_remove_menu_ids`), on by default so nothing changes.
- Admin performance (PB-198): the plugin's settings are registered only on `options.php`, where its forms save, instead of on every admin request.
- Optimizer (PB-197): Remove jQuery is skipped while WooCommerce is active (WooCommerce needs jQuery; the Optimization screen says so); the Contact Form 7 cleaner hooks in only when CF7 is active; archive titles drop their prefix through `get_the_archive_title_prefix` instead of replacing the whole title, so other title filters keep working.
- Slider dragging (PB-176): `data-drag="false"` (or `0`, or `drag: false`) turns dragging off; it was always on. Sliders without the attribute are unchanged.
- Data Manager labels (PB-176): the **singular Label** of a post type or taxonomy is used as its `singular_name` (before, the singular key was used and the field did nothing); Polylang registration reads the key the form saves (it read `label_singular` and warned for Data Manager items), and registers each taxonomy's own labels instead of the last post type's.

## [1.5.15] — 2026-12-02

### Fixed
- Optimization switches (PB-231): the Clean Comments CSS switch did nothing and is removed (the Recent Comments widget CSS is still removed); new switches, on by default so nothing changes, for groups that always ran: Remove Admin Bar Top Spacing (`pds_remove_adminbar_spacing`), Image Title, Alt and Caption from File Name (`pds_image_metadata`) and Post Title as Missing Image Alt (`pds_missing_image_alt`). The unused options `comments_css`, `adminbar_css`, `adminbar_disable`, `wpc7_rm_styles`, `wpc7_rm_scripts`, `pds_seo_image_alt` and `pds_seo_link_titles` are no longer registered.
- Custom spacing (PB-230): the spacing collector builds the CSS while blocks render (archives, templates and template parts too) instead of on save, so values work without re-saving a post; margin values off the scale get CSS (the old collector wrote `mg*` rules that no block used); negative margins and position values off the 0–50 scale (`pos-top-17`, `pos-top--10`) are covered; breakpoints match the CSS (500, 768, 1200, 1400); the editor canvas shows custom padding, margin and position values as you type; the Gap-X / Gap-Y controls step by 10 up to 70 (`gpx-60`, `gpx-70` added; before they offered 5, which has no class).
- Core helpers (PB-175): `slideUp()` / `slideDown()` animate the top and bottom padding (the camelCase names did nothing) and put inline padding back; `mediaQuery()` uses the CSS breakpoints (500, 768, 1200, 1400); `audioTrigger()` uses the selectors it is given (`.audio-trigger` works) with one click listener instead of a 300 ms loop; `import()` warns once when a file fails instead of setting `src` again.
- Multimedia (PB-171): `data-size="75%"` works on an element without a ratio class (it gets `ratio` and `--ratio-size: 75%`; before it got an invalid `ratio-75%` class and no height); a named size next to an existing ratio class no longer sets a wrong `--ratio-size`; an element with no source shows the plugin's `placeholder-16x9.svg` (the old fallback was an invalid `background-image` value pointing to placehold.co).
- Dropdown (PB-170): a custom `toggle` selector works next to other dropdowns (opening one no longer throws or closes it at once); repositioning on scroll runs only while the dropdown is open, instead of a 300 ms timer per dropdown on every page; a wrapper without a toggle or target is skipped instead of stopping the others.
- Advanced select (PB-174): the `typing` and `focus` events fire, and every event's `detail` holds `select`, `original`, `list`, `search` and `value` (it was an empty object).
- Progress (PB-172): calling `progress()` again moves a circle to the new value (it counts up or down); `data-lazy="0"` turns lazy loading off; the bar markup no longer gets a stray `null` attribute.
- Collapse and accordion (PB-173): `data-related="false"` or `"0"` turns related mode off; UI Icons (`fi-plus`, `fi-angle-down` …) swap like Font Awesome; closing another panel gives its button its own icon back (before, it got the clicked button's icon); a button without an icon no longer gets a `null` class.
- DOM helpers (PB-154): `next(selector, true)` returns every following match (it was always empty, which broke the rating hover); `child(selector)` no longer throws; live `on(…, true)` attaches to elements added later and defaults to 300 ms; `Phenix()` unpacks a `NodeList` / `HTMLCollection` and an empty string selects nothing; `inView()` watches every selected element, not only the first.
- Counter, timer and validation (PB-157): `data-reverse` counts down to 0 and stops. The timer reads `MM-DD-YYYY` when the day is over 12, any date separator, and times like `9:5`. `validation()`: the `defaults` messages are used, `data-pos="before"` puts the message before the field, a `.control-icon` wrapper gets the message outside it, submitting again no longer adds listeners, messages are written as text, and a pattern can be a string.
- Notifications (PB-155): the Y part of `position` works (`top`, `center`, `bottom`); each position has its own area, so the first call no longer fixes the layout for later ones. Checked in LTR and RTL.
- Option checks in popup, tabs and slider (PB-156): `data-hash`, `data-onload`, `data-backdrop`, `data-rewind`, `data-intersection` and `data-center` set to `0` or `false` now turn the option off, and `popup({backdrop: false})` works. The Popup block's **Open from URL hash** (`data-hash_url`) now works. Tabs: `data-navigation` is read, a URL `#id` opens only a panel of the same wrapper and marks its `li` active, `tab-showed` fires once, and a click on an icon inside a tab button opens the tab.
- `utilities()` (PB-158): the groups can be given as a string (`utilities('form, other')`) as well as `{type: …}`. Before, a string ran every group, so admin screens and the editor canvas also ran the `seo` and `other` groups (hidden `<h1>`, link titles, `.remove-item` handlers); now admin screens run `form, other` and the editor canvas runs `form` only.
- Custom Code (PB-149): the **Code Type** select (toolbar and sidebar) offers **Shortcode**, which the renderer already supported.
- Table of content (PB-166): the scroll spy runs after `#table-of-content-list` is filled, so the generated links get `px-active` as their sections scroll into view; `h3` and `h4` items are nested under the `h2` before them; heading text is added as text, not HTML.
- Navigation `menu()` (PB-165): the `arrow` option no longer throws; submenu trigger links get `submenu-toggle`; a hover menu below 1100px opens its submenus on click; calling `menu()` again no longer adds a second click handler; a `.menu-toggle` with an `href` of `#` or a missing target does nothing instead of throwing. `.px-navigation` lists use `display: flex`. `.remove-item` with the default ancestor relation removes every match.
- `.remove-item`: an `href` of `#` or `javascript:…` is no longer used as the selector, so a close link removes its parent; `data-relation="closest"` works; clicking an icon inside the button works. (v2 90d808d3, PB-167)
- Slider autoplay: `data-autoplay` is read as a yes/no value (`false`, `0` or empty turn it off; no attribute keeps it on), and `autoplay: false` in `slider()` turns it off; before, any value turned it off. Query, Taxonomies and Users Query sliders with Autoplay ticked now autoplay, unticked ones stop; Row sliders don't change. The Autoplay checkbox shows the saved state, editor previews never autoplay, stray `console.log` calls removed. (v2 1251762d, PB-151)
- Custom fields: **Radio button** fields show one radio per option (Yes / No without options), **Checkbox** fields one checkbox per option (saved as an array) or a single checkbox saved as `yes`, and **Multi-Select** allows several values. Before, radio and checkbox showed a text box and multi-select kept one value. An unchecked switch or checkbox, or a radio / multi-select with nothing chosen, now clears the saved value. (v2 3848cb4f, PB-234)
- With UI Icons as the icon font, `--icons-font` is now the CSS font family (`uicons-rounded` / `uicons-straight`) instead of the display name, so the breadcrumb's font icon separator and the form list icons show. (v2 a1cd04b0, PB-153)
- `img.ratio-16x14` had `aspect-ratio: 716 / 14`; it is now `16 / 14`. (v2 a1cd04b0, PB-159)
- Button breakpoint sizes are written smallest first (sm, md, lg, xl), so the widest matching one wins: `small-md large-lg` is now large from 1200px. (v2 54abb716, PB-152)
- Rating: a starting `value` lights that many stars; `value="3"` lit four. (v2 54abb716, PB-168)
- Tooltips: the base rule targets `.tooltip`, `.tooltip-top` and `.tooltip-bottom` only; `[class*="tooltip"]` also hit other plugins' classes. (v2 fc3191fe, PB-169)
- Editor: the slider preview uses `row-cols-lg-*` / `row-cols-xl-*` for the large and xLarge slide counts. (v2 54abb716, PB-148)

## [1.5.14] — 2026-12-01

Security release for the 1.5 line, taken from the 2.0 work. No new requirements.

### Security
- The Data Manager custom fields printed saved values, labels and options into the post and term edit screens without escaping, so a Contributor could store a field value that runs script when an editor or administrator opens the post. Every value is now escaped, and term fields are sanitised by field type like post fields (they were saved as sent). (v2 5164fed9, PB-233)

## [1.5.13] — 2026-12-01

Security release for the 1.5 line, taken from the 2.0 work. No new requirements.

### Security
- Dynamic blocks (Query, Taxonomies, Users Query, Navigation, Page Head) wrote their attributes (HTML ID, extra classes, slider and menu settings, the Navigation tag name) into the page without escaping, so a Contributor could save a block that adds event handlers or a `<script>` tag (stored XSS). Every attribute value is now escaped, the Navigation tag must be `nav`, `div`, `main` or `aside`, and attributes are separated by spaces. The template-part names of Query, Taxonomies, Users Query and Theme Part are limited to letters, numbers, `-`, `_` and `/`, so `../` can no longer load other PHP files (v2 e888adb9, PB-232).

### Fixed
- Taxonomies no longer prints part of its markup when the taxonomy is missing or has no terms, and Navigation no longer lists empty items when its taxonomy doesn't exist.

## [1.5.12] — 2026-12-01

Security and bug-fix release for the 1.5 line, taken from the 2.0 work. No new requirements.

### Security
- The `/options` REST endpoint saved every parameter as an option, so any option of the site (such as `siteurl` or `default_role`) could be changed through it. It still needed an admin with a valid nonce, but now only the plugin's own options (the API-enabled entries of `get_pds_options_list()`) are saved; other names are skipped and listed in the response (PB-214).

### Fixed
- `pds_add_api()` uses `read_prem` for reading (PB-212); before, reading used `write_prem` and `read_prem` was ignored. Without `read_prem`, `write_prem` is still used. The `/options` endpoint can now be read by users who can edit posts, so the editor's data selects, icon picker and Query / Taxonomies / Users / Theme Part blocks load their lists for editors and authors (they got 403 before); the Google Fonts API key is only returned to admins.
- Contact Form 7 `tax-{taxonomy}` selects are filled with the taxonomy's terms (PB-213); before, they were detected and left empty. `taxonomy-{taxonomy}` still works. Dynamic names must start with their prefix, a missing post type or taxonomy leaves the field as it is, and `pds-country` no longer fails when the countries list is empty.

## [1.5.11] — 2026-12-01

Bug-fix release for the 1.5 line, taken from the 2.0 work. No new requirements.

### Fixed
- Data Manager → Import removed every backslash from imported posts and meta (WordPress unslashes `wp_insert_post()` input), which broke block attributes (`u003cli` instead of `<li`) and made blocks invalid in the editor. Imports are now byte-identical to the export.
- Text block: List Bullets / List Numbers no longer use RichText `multiline` (no longer supported by WordPress); lists are edited item by item, and List Numbers saves what you type. Changing the type resets the tag (a headline switched to Paragraph is a `<p>` again) and carries the text over. Text blocks damaged by the import bug, and the oldest headlines saved as `<p>`, open without "invalid content" (repaired from the saved markup).
- Logic Content block: choosing **All** after another value hid the content from everyone; it now shows to everyone.
- `.px-form` / `.form-ui` wrappers: an invalid selector stopped the page utilities script on any page with one; the controls now get `.form-control` and the rest of the script runs.
- Timer: the `stopwatch` type (`data-type="stopwatch"`) works again; it counts up to `data-time` and then shows the message.

## [1.5.10] — 2026-11-30

Security release for the 1.5 line. Taken from the 2.0 work.

### Security
- Data Manager → Remove All Posts checked only `delete_posts`, so authors could permanently delete every post of any type, including other users' posts and pages. It now needs `manage_options`, validates the post type, asks for confirmation, and moves the posts to the trash unless "Delete permanently" is ticked.
- Custom Code block: JavaScript saved by users without `unfiltered_html` (authors, editors on a multisite) was printed on the page. New or changed JavaScript from such users is now emptied on save; code an administrator saved stays when other users edit the post. The HTML type keeps WordPress's own filtering.

## [1.5.9] — 2026-11-30

Maintenance release for the 1.5 line: fixes and in-plugin updates, no visible changes on sites and no new requirements. Taken from the 2.0 work.

### Added
- **Updates from GitHub Releases:** the plugin header has `Update URI: https://github.com/EngCode/phenix-blocks`, and the plugin checks the public GitHub releases itself (cached 12 hours, no token). It offers only 1.x releases that carry the `pds-blocks-<version>.zip` file, never 2.x. Design System → Optimization → Updates has "Include pre-releases" (off by default) and "Check for updates now", which is also on the Plugins screen.

### Fixed
- Design System: saving the settings no longer resets the icon font to Font Awesome 7 or the loading screen type to Image. The selects now show the saved values (old icon font names are mapped the same way the front end maps them).
- Data Manager: editing a second metabox in the same page load no longer leaves an extra field row, which duplicated a field when saving.
- Default options are added once per plugin version (on activation, install or update) instead of on every request. Before, every request parsed the bundled defaults file, ran an `add_option()` call per default and rescanned the theme's template parts. Stored settings are never overwritten, and a plugin setting that isn't stored reads its bundled default as before.
- The theme's template-parts list is refreshed in the admin (at most every 5 minutes), on theme switch and on a plugin update, instead of on every request.
- `pds_reset` works: set to an option name (through the options REST endpoint), that option goes back to its bundled default, then `pds_reset` returns to `off`. It looked up the wrong key before, so it never reset anything.

## [1.5.8] — 2026-11-29

Maintenance release for the 1.5 line: fixes only, no new requirements. Taken from the 2.0 work.

### Security
- **SVG uploads are now limited to administrators** (users with `manage_options` or `unfiltered_upload`). Editors and authors can no longer upload SVG files. Every SVG is cleaned when it's uploaded (scripts, event handlers, `foreignObject`, `javascript:`/`data:` links removed); files that can't be read safely are rejected. SVGs already in the media library are not changed.

### Fixed
- Icon picker: switching Font Awesome between Solid, Regular and Brands now shows that weight's icons (it kept showing Solid).
- Icon picker lists only show icons that exist in each weight, and include icons that were missing.
- WooCommerce: the plugin's WooCommerce script, body class, query filters and cart/product requests load only when "Enable WooCommerce" is on and WooCommerce is active.
- Default options no longer switch the WooCommerce core-blocks setting depending on whether WooCommerce is active.
- Countries list setup can read its bundled data again.
- Default settings are read from the file bundled with the plugin instead of being downloaded from GitHub (jsDelivr `@latest`), so a site always uses the defaults of the version it runs. The old downloaded copy is cleared on the next admin page load.
- No error on admin screens where `get_current_screen()` isn't available yet.
- Removed a duplicate Font Awesome stylesheet request in the editor and a duplicate `pds-loader` body class.
- Block category title can be translated (it used the wrong text domain).
- Developer: the TypeScript build no longer fails on TypeScript 5.9.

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
