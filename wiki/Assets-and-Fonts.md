# Assets and Fonts

Everything about loading CSS, JavaScript and fonts is in `inc/pds-assets.php`. The table of what loads where is on [Architecture](Architecture#what-loads-where).

## Framework assets

`phenix_core()` runs on `wp_enqueue_scripts` (front end) and on `enqueue_block_assets` (editor shell and canvas):

- **Stylesheets.** It registers `phenix` and `phenix-utils`, using the `-rtl` builds when `is_rtl()`. It enqueues them everywhere except the editor shell (`pds_is_editor_shell()`). In the shell `phenix` is an empty handle (no file), so a theme style that depends on `phenix` still loads there without bringing `phenix.css` with it.
- **Script.** It enqueues `phenix` (`assets/js/phenix.js`) and attaches `PDS_WP_KEY` to it with `wp_localize_script`.

`PDS_WP_KEY` (`pds_wp_key_data()`):

| Key | Value | Who gets it |
|---|---|---|
| `site` | `site_url()` | everyone |
| `assetsBasePath` | the plugin's `assets/` URL; `phenix.js` loads libraries, animations and JSON from here | everyone |
| `threeUtils` | `apply_filters('pds_three_utils_url', '')`: the 3D add-on's script; when it is empty the 3D viewer is off | everyone |
| `root` | `rest_url('pds-blocks/v2/')` | administrators and users who can `edit_others_posts` |
| `json` | the `assets/json` URL | the same |
| `nonce` | `wp_create_nonce('wp_rest')` | the same |

## Libraries loaded on demand

`assets/lib/` holds Splide (sliders), Masonry, Marquee, Typewriter, MixItUp and the range slider. `phenix.js` loads each one (not `leaflet/`, which only the Google Maps block's Choose on Map popup loads in the editor) with `Phenix(document).import()` only when the page has an element that needs it, for example `.px-slider` or `.px-masonry`. The animation stylesheets in `assets/css/animations/` load the same way. The front-end integration calls `animations({animateCSS: 'auto'})`: it loads only the sets whose animations the page's elements use, plus `utilities.css`, and nothing on a page with no animated element. A name that is in no set (a theme's own keyframes) loads `all.css` (PB-123). The name-to-set rules are `animationSet()` in `src/scripts/features/animations.ts`; a new set or animation needs a rule there.

## Deferring

`pds_defer_scripts()` adds `defer` to `phenix` and to every enqueued script that depends on it. Scripts that use `window.Phenix` should declare `phenix` as a dependency, so they are deferred too and run after the core.

## Text fonts

`phenix_assets()` reads `pds_fonts`:

- Each font has a `primary`, `secondary` and `style` value, plus an `_rtl` version of each.
- The RTL values apply when `is_rtl()`.
- A missing `style` falls back to `primary`.

For each font:

1. If the value is a theme font (`pds_theme_fonts()`: each `fonts/*.css` of the child theme, then the parent) or a custom font (`pds_custom_fonts()`: the `pds_custom_fonts` option, rows of `name` and `url` saved from Design Fonts → Custom Fonts and cleaned by `pds_sanitize_custom_fonts()`), its CSS file loads, and its own name is the font family. A custom font wins over a theme font with the same slug.
2. Otherwise, if it is one of the bundled fonts (the `$custom_fonts` list, files in `assets/webfonts/<name>.css`), that file loads.
3. Otherwise, if **Enable Google Fonts** (`pds_gfonts`) is on, the Google Fonts CSS URL loads, with weights 100 to 900.
4. Otherwise, nothing loads, and the name falls back to the system font in CSS.

`pds_optimized_asset()` enqueues the files. It loads the secondary and style fonts only when they differ from the primary, and adds the CSS variables inline:

```css
body, :root {
  --primary-font: Somar Sans, Somar Rounded;
  --secondary-font: Somar Rounded, Somar Sans;
  --style-font: Space Mono, Somar Sans;
  --icons-font: "Font Awesome 6 Free";
}
```

Font names are taken from the slug: dashes become spaces and words are capitalised. A bundled font's `@font-face` must use that name.

**Adding a bundled font:**

1. Put the woff2 files and a `<slug>.css` in `assets/webfonts/`.
2. Add the slug to `$custom_fonts` in `phenix_assets()`.
3. Add it to the font list in `admin/panels/fonts-settings.php`.
4. Check its licence first: since PB-207 only fonts the plugin may redistribute are bundled (Somar Sans and Somar Rounded). Licensed fonts belong in the theme's `fonts/` folder.

`wp_resource_hints` adds `preconnect` and `dns-prefetch` for the Google Fonts hosts while Google Fonts are enabled. The Google Fonts list on the settings screen comes from `assets/json/google-fonts.json`, built by `npm run fonts:google` from the public fonts.google.com metadata (no key, no request from the site). When the `pds_gfonts_api_key` option holds the site's own key, the live Google Fonts API list is used instead, cached for 7 days in the `pds_google_fonts_list` transient; if that request fails, the bundled list is shown. Refresh the bundled list before a release.

## Asset versions

`pds_asset_file_version()` (on `style_loader_src` and `script_loader_src`) adds the file's modified time to the `?ver=` of the plugin's own CSS and JS that use `PDS_BLOCKS_VERSION`, for example `phenix.js?ver=2.0.0-alpha.2.1796738063`. A pull or update that changes a file reloads it in the browser even when the plugin version is the same. Block scripts already use the content hash from their `index.asset.php`.

## theme.json presets

`inc/pds-theme-json.php` hooks `wp_theme_json_data_theme` (PB-110):

- **Colours.** Phenix CSS reads its colours from presets (`src/sass/integration/_wordpress.scss`). `pds_theme_json_palette()` holds those 32 slugs with the defaults of `src/sass/_theme.scss`; each slug the theme does not define is added to the theme's palette. A theme preset with the same slug wins, and Global Styles overrides both.
- **Fonts.** `pds_theme_json_font_families()` adds `primary-font`, `secondary-font` and `style-font` with `var(--primary-font)` and so on, so core blocks and the Site Editor can pick the Phenix fonts.
- A preset list of one origin replaces the whole list when merged, so the filter sends the theme's own presets back with the missing ones appended (`pds_theme_json_fill_presets()`). When nothing is missing it changes nothing.
- No native block supports are turned on: Phenix blocks keep their own option sets, and their saved markup does not change.

Keep the palette in step with `_theme.scss` and `_wordpress.scss` when a colour variable is added.

## Icon fonts

`pds_icon_font` picks one of the following:
- `fontawesome-6-free` or `fontawesome-7-free`
- `ui-icons-rounded` or `ui-icons-straight`
- `none`

`phenix_assets()`:

- **Migrates old values.** `fontawesome-6` and every `*-pro` value map to `-free`; every Font Awesome 5 value maps to `fontawesome-6-free` (Font Awesome 5 was removed in 1.8.5); `ui-icons` maps to `ui-icons-straight`.
- **Falls back.** An empty value becomes `fontawesome-7-free`. New sites get `fontawesome-6` from the bundled defaults, and that maps to Font Awesome 6 Free.
- **Loads the font.** It loads `assets/webfonts/<value>.css` and sets `--icons-font`.

Icon font rules (ask the maintainer before changing them):

- Every icon font puts its family, weight and glyph on `::before`, so text inside the element keeps the text font.
- The plugin's own admin and editor UI uses no icon font. Its icons are `pxi-<name>` SVG masks from `@wordpress/icons`, in `pds-admin.css`. To add one, put its `@wordpress/icons` name in `scripts/build-ui-icons.mjs` and run `npm run ui-icons`; never edit `src/sass/admin/_ui-icons.scss` by hand. The editor shell still loads the site's icon font for the icon picker and the user's chosen icons.
- The icon picker lists are generated: `npm run icons` reads each font's CSS and woff2. It keeps only the classes whose glyph exists in that weight, and one name per glyph. Never edit `assets/json/fa*-*.json` or `ui-icons.json` by hand.
- `--icons-font` must be the CSS font family, because the breadcrumb separator and the form list icons use `var(--icons-font)` as a font family. Font Awesome values map to `Font Awesome <n> Free`; UI Icons map to `uicons-rounded` / `uicons-straight`.

## Other loaders in the same file

- **Page loader.** `pds_loader_enabled()`, `pds_loader_migrate()`, `pds_loader_failsafe()` (the `pds-loader` style and script handles) and `pds_loader_template()` on `wp_body_open`. See [Optimizer and Spacing](Optimizer-and-Spacing#page-loader).
- **Lightbox markup.** `inc/lightbox.php`, printed in the footer on every front-end page.
- **Media library.** `wp_enqueue_media()` loads on the plugin's admin pages and on post and term screens, for the uploaders.
- **Custom-field screens.** `pds_metabox_screen_assets()` loads the admin UI on post and term screens when Data Manager meta boxes exist.
- **3D models.** The `.gltf` and `.glb` upload MIME types are added, with a fix for their detection.
