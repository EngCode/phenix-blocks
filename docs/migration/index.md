---
title: Migration from v1 to v2
verified: 2026-12-02
---

# Migration from v1 to v2

This page is for moving a site from Phenix Blocks 1.x (1.3 to 1.5.x) to 2.x. The full list of changes is in the [changelog](/changelog).

## Before you update

- **Requirements.** 2.x needs **WordPress 7.0+** and **PHP 8.0+**; 1.5.x needed WordPress 6.0+ and PHP 7.4+. The plugin header says so, and WordPress refuses to activate it on an older site.
- **2.x is not offered as an update to 1.x sites.** The built-in updater only offers releases of the installed major version. To move to 2.x:
  1. Download `pds-blocks-<version>.zip` from the [GitHub releases](https://github.com/EngCode/phenix-blocks/releases).
  2. Go to **Plugins → Add New → Upload Plugin** and upload it.
  3. Choose **Replace current with uploaded**. The folder inside the zip is `pds-blocks`, so it replaces the old version in place.
- **Older 1.x versions have no updater.** Versions older than 1.5.9 never receive updates from GitHub. Install a current 1.5.x the same way if you want the site to stay on 1.x.
- **Back up the database first.** Content, settings and Data Manager data are not changed by the update (see below), but a backup lets you go back.

## What happens on the first page load

The update needs no manual step. On the first request, 2.x does the following:

- **Default options.** Defaults for any new options are added once per version, tracked in `pds_defaults_version`. Values you already saved are never overwritten.
- **Image sizes.** v1 set the core image sizes (thumbnail, medium, medium_large, large) to 0. While all four are still 0, they are restored to 150×150, 300×300, 768 and 1024×1024, and **Keep large originals as uploaded** is turned on, because v1 always behaved that way. Images uploaded under v1 have no smaller sizes until you regenerate them, for example with `wp media regenerate`.
- **Loading screen.** **Enable Loading Screen** is turned on if the site had loading screen settings in v1; new sites start with it off.
- **Icon font names.** Old names keep working: `fontawesome-6` maps to its free version, every Font Awesome 5 value maps to Font Awesome 6 Free (Font Awesome 5 was removed in 1.8.5), every `*-pro` value maps to the free one, and `ui-icons` maps to UI Icons Straight.

## Content

- **Saved block markup is unchanged**, so existing posts, templates and patterns keep validating in the editor.
- **The Text block's lists** are edited item by item now. Lists saved by v1, and lists damaged by the v1 importer, are read back from their saved HTML when the post is opened.
- **Imports.** The Data Manager import no longer strips backslashes. Content imported with 1.x may have broken blocks (`u003c` in the text). Text blocks repair themselves; other blocks need a new import from the original export file.
- **Logic Content.** Blocks saved with the condition set to **All** after another value used to be hidden from everyone. They show again.

## Block Migration: old queries and breadcrumbs

Posts Query and Taxonomies blocks saved before 1.7.0 / 2.0.0-alpha.2 (with no Grid Row and Card inside), and Breadcrumbs saved before their wrapper was saved, are drawn by the PHP options renderer `pds_blocks_options_render()`. It is deprecated and **is removed in 2.0.0**. Convert them before that:

1. Go to **Design System → Block Migration**. It lists every post, page, pattern, template and template part with old blocks, and how many of each (nothing is changed yet).
2. Templates that still come from the theme's files are skipped unless you tick **Also convert templates that come from the theme's files**: converting one saves a customised copy in the database, as the Site Editor does. Leave them for the theme to update if you can.
3. Click **Convert All**. Each old block is converted the same way the editor converts it when the page is opened, and only that block's markup changes. Every item keeps a revision. The status column says what was converted and what is left.

You can also open each page in the editor and save it. Until then the old blocks keep rendering as before.

## Settings that changed

| v1 | v2 |
|---|---|
| **Phenix Blocks** tab: an on/off switch per block, and the core-blocks panel | Gone. All 19 Phenix blocks are always registered; hide blocks under **Preferences → Blocks** in the editor |
| **Admin UI Style** (`pds_admin_style`) | Gone. The plugin's screens always use their own styles |
| **Phenix CDN** (`pds_cdn`) | Gone. Every asset loads from the plugin; only country flag images still come from jsDelivr |
| Image dimensions optimizer (`pds_seo_image_dimensions`) | Gone. WordPress adds image dimensions itself |
| Thumbnail optimizer (always on) | **Image Sizes**: choose the sizes to generate, **Generate all image sizes**, **Keep large originals as uploaded** |
| Loading screen (shown whenever it had settings) | **Enable Loading Screen** switch (`pds_loading_enable`) |
| Core layout styles removed (always) | **Remove Core Layout Styles** switch (`pds_remove_layout_support`), on for existing sites; new sites start with it on only with a Phenix theme |
| | **Include pre-releases** (`pds_update_prerelease`) for the GitHub updater |

The old options are no longer registered, but their stored values are left in the database. Every current option is on [Optimization Settings](/editor/optimization) and in the [options list](/developer/options).

## Removed features

- the **Documentation** admin page
- the login screen restyle
- the **post duplicator** (it broke blocks when copying; existing `_original_post_id` meta is left alone)
- the bundled three.js: the Media Element block's 3D viewer needs a future add-on, and without it the viewer does nothing
- the core-blocks remover
- the bundled text fonts other than Somar Sans and Somar Rounded (Bio Sans, Tarek, Tactic Sans, Dubai, GE SS Two, Palsam Arabic, Ping AR, Bahij TheSansArabic, Ara Hamah, Howdy Party, Space Colony): their licences don't allow the plugin to redistribute them. A site that used one shows the system font until the font's CSS and files are put in the theme's `fonts/` folder (see [General Settings](/getting-started/general-settings#design-fonts)) and chosen again, or a Google Font is chosen. New sites default to Somar Sans.

The design-system features that are gone are in the [table below](#removed-in-v2).

## Behaviour changes

- **Admin and editor styles.** Phenix CSS (`phenix.css`) loads only on the front end and inside the editor canvas. The plugin's own screens use `pds-phenix-ui.css` and `pds-admin.css`, scoped to `.pds-ui`. If your theme's admin code relied on Phenix classes on WordPress screens, it has to load its own styles. In the block editor's own interface the `phenix` handle is empty: a theme style that depends on it loads, without `phenix.css`. Admin pages built with `pds_add_admin_page()` under a `pds-*` slug get the plugin's styles automatically.
- **Page loader.** It is CSS-first: it always fades out after 2.5 s, and never shows in the admin, the editor, feeds, embeds or REST requests.
- **Smooth scrolling** uses the browser's `scroll-behavior`.
- **WooCommerce.** The integration loads only when **Enable WooCommerce** is on and WooCommerce is active.
- **Custom spacing.** Spacing values outside the scale also work in archives, templates and template parts.
- **Data Manager → Remove All Posts** is for administrators only, asks for confirmation, and moves the posts to the trash unless **Delete permanently** is ticked.
- **Custom Code block.** Users without the `unfiltered_html` capability can no longer save new JavaScript in it. JavaScript an administrator saved stays.
- **SVG uploads** are allowed for administrators only, and every file is sanitised.
- **The options REST endpoint** (`/wp-json/pds-blocks/v2/options`):
  - Editors and authors can read it, so the editor's data lists load for them. Only administrators get the Google Fonts key.
  - Writing still needs an administrator, and only the plugin's own options are saved.

## For developers

- **Registration.** Blocks are registered from their built `block.json` (`pds_blocks_register()` with a block metadata manifest). The v1 per-block registration functions (`px_query_block()`, `px_navigation_block()` …) are gone; the render callbacks (`pds_query_render()` …) keep their names.
- **Script handles.** Editor scripts use the handles WordPress derives from `block.json` (`phenix-<name>-editor-script`).
- **`pds_add_api()`** honours `read_prem` for GET requests. Without it, `write_prem` is used for reading as before.
- **Contact Form 7.** Dynamic select names must start with their prefix (`cpt-`, `tax-`, `pds-`), and `tax-{taxonomy}` fields are filled now.
- **New filter:** `pds_three_utils_url`, for the 3D add-on. See [Hooks](/developer/hooks).
- **Removed functions:** `pds_duplicate_post()`, `pds_add_duplicate_button()`, `pds_login_admin()`, `pds_dash_page()`, `pds_blocks_panel()` and the `px_*_block()` registration functions.

## Going back to 1.x

- **Your content and settings stay usable.** v2 never deletes v1 options.
- **Image sizes.** Running 1.x sets the core image sizes back to 0. v2 repairs them again the next time it runs.
- **Which version to go back to.** Use 1.5.11 or later. It has the same Text block, import and security fixes as 2.x, so content saved under 2.x opens the same way.

## Removed in v2

Design-system features the original docs described that are not in the v2 code. Their original posts are kept on the old docs site; they get no page here.

| Feature | Original post | Status in v2 |
|---|---|---|
| Data Tables | [data-tables](https://phenix-projects.test/blog/design-docs/data-tables/) | The `datatable()` module was an unfinished stub and was removed (commit `a835c9a2`). Table styles remain: [Tables](/design-system/content/tables). |
| Video Player | [video-player](https://phenix-projects.test/blog/design-docs/video-player/) | No custom player. Videos use the browser's player through [Multimedia](/design-system/components/multimedia) (`data-type="embed"`); the `player` option is ignored. A video block is planned (PB-205). |
| Audio Player | [audio-player](https://phenix-projects.test/blog/design-docs/audio-player/) | No custom player. Only play/pause buttons remain: a `button[data-audio="file.mp3"]` (or an `.audio-trigger` link with the file in `href`) plays the file in one shared `<audio>` element and swaps `fa-play` / `fa-pause`. A player is a pending feature (PB-206). |
| Data Generator | [data-generator](https://phenix-projects.test/blog/design-docs/data-generator/) | Not in the code. |
| Swiper Slider | [swiper-slider](https://phenix-projects.test/blog/blocks-docs/swiper-slider/) | Sliders use Splide: [Carousel Slider](/design-system/js-components/carousel-slider). A `sets/slider-swiper.js` editor control is still in the source but no block uses it. |
| Popovers | [tooltip-popovers](https://phenix-projects.test/blog/design-docs/tooltip-popovers/) | The post had no content and there is no popover code; CSS [tooltips](/design-system/components/tooltip-popovers) remain. |
| `phenix-ui` / `phenix-js` / `phenix-ts` packages | [installation](https://phenix-projects.test/blog/design-docs/installation/) | Phenix ships inside this plugin; the npm packages and CDN links are an older release. |

Design-system features that still exist but were documented on their own pages in v1 (Element Remover, Form Repeater, Range Slider, Rating Controller, Offcanvas menu) are covered on the pages listed in [Title-only posts](/todo).
