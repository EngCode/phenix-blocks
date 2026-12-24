---
title: "Optimization Settings"
verified: 2026-12-24
source: https://phenix-projects.test/blog/design-docs/performance-optimize/
---

# Optimization Settings

These settings are on the **Design System → Optimization** page (the loading screen is the **Loading Screen** tab of **Design System**). Each switch is a plugin option (listed in [Options](/developer/options)), and the code behind most of them is `PDS_Optimizer` in `inc/pds-optimizer.php`. Unless a section says otherwise, an option only changes the front end: the admin and the editor are left alone.

## Core optimization

### Remove jQuery
`pds_jquery_remove`, on by default. Removes jQuery and jQuery Migrate from front-end pages; Phenix does not need jQuery. While WooCommerce is active, jQuery is kept (WooCommerce needs it) and the screen says so.

Turn it off if a plugin or the theme needs jQuery on the front end, for example a slider or a form plugin. Its scripts would fail with `jQuery is not defined`.

### Header Optimizer
`pds_head_cleaner`, on by default. Removes from the page `<head>`:
- the RSD and Windows Live Writer links
- the comments feed link
- the emoji script, and emoji conversion in feeds and e-mails
- the oEmbed discovery links and the `wp-embed` script
- the duotone SVG filters

Turn it off if you use emoji images, or need other sites to embed your posts.

### GB Blocks Optimizer
`pds_blocks_optimizer`, on by default. Dequeues WordPress's core block styles on the front end:
- `wp-block-library` and `wp-block-library-theme`
- the list, image, heading, paragraph and template-part block styles

Phenix styles its own blocks, and the theme styles the core content.

Turn it off if you use core blocks (Columns, Cover, Gallery …) and they show up unstyled.

### Remove Core Layout Styles
`pds_remove_layout_support`, on by default (it was always on in v1). Stops WordPress from adding its layout and elements classes and inline styles to blocks (`is-layout-flex`, `wp-container-*`, link colour rules …), so they don't clash with Phenix layouts: inline styles are hard to change from a stylesheet, and Phenix has its own layout blocks (Container, Grid Row, Grid Column, Group). A theme whose templates use the core layouts (Group, Row, Stack, Grid), such as Phenix Starter, declares `add_theme_support('pds-core-layout')` and keeps them whatever this switch says.

Keep it on when you build with Phenix blocks. Turn it off only if you rely on core blocks' layout settings: Group/Row/Stack layouts, block gap, content width.

### Remove Admin Bar Top Spacing
`pds_remove_adminbar_spacing`, on by default. Removes the CSS WordPress adds to push the page down for the admin bar (`html { margin-top: 32px }`); the theme handles that space. Turn it off if the admin bar covers your header.

### Remove Menu IDs
`pds_remove_menu_ids`, on by default. Removes the `id` attributes from menus and menu items, so a menu shown twice on a page (header and footer, desktop and mobile) doesn't repeat IDs, and the markup stays smaller. Turn it off if your CSS or scripts target menu item IDs (`#menu-item-42`); the `menu-item-42` classes stay either way.

### Image Title, Alt and Caption from File Name
`pds_image_metadata`, on by default. When an image is uploaded, its title is cleaned up ("my-photo_2" → "My Photo 2") and copied to its alt text, caption and description. Turn it off to keep WordPress's defaults (the file name as title, empty alt and caption).

### Post Title as Missing Image Alt
`pds_missing_image_alt`, on by default. Images in post content that have no `alt` attribute get the post title as their alt text. Turn it off if you write your own alt text and prefer images without it to stay empty.

## Plugins optimization

### Contact Form 7
`pds_wpc7_cleaner`, on by default. When Contact Form 7 is active, on the front end:
- removes Contact Form 7's own script and stylesheet
- removes the `<span class="wpcf7-form-control-wrap">` around each field
- stops CF7 adding `<p>` and `<br>` tags
- removes CF7's server-side check that a select, checkbox or radio value is one of its listed options, so the [dynamic selects](/developer/tools/custom-functions#contact-form-7-dynamic-selects) can be submitted

Forms are then styled by Phenix [form controls](/design-system/forms/form-controls).

Without CF7's script, forms submit with a normal page load instead of AJAX. Turn the switch off if you need CF7's AJAX messages, or an add-on that depends on its script.

### Newsletter CSS
`pds_newsletter_css`. Removes the stylesheet of the Newsletter plugin.

### Enable WooCommerce, WooCommerce JS, WooCommerce CSS
`pds_woo_status` turns on the plugin's WooCommerce integration. It only works while WooCommerce is active, and the screen says so when it isn't. The integration adds:
- the `woocommerce.js` extension and the `pds-woocommerce` body class
- the cart fragments and AJAX cart update
- product sorting and filter queries
- the attribute select helper

With the integration on, two more switches remove WooCommerce's own front-end files, for themes that style the shop with Phenix:
- `pds_woo_js` removes WooCommerce's scripts (cart fragments, zoom, PhotoSwipe, select2 …) and the generator tag.
- `pds_woo_css` removes WooCommerce's stylesheets and the product gallery lightbox support.

## Updates

**Include pre-releases (alpha, beta)** (`pds_update_prerelease`) also offers alpha and beta releases as updates. It is on by default while a pre-release is installed.

**Check for updates now** clears the cached release list and asks GitHub again. See [Installation](/getting-started/installation).

## Loading screen

**Enable Loading Screen** (`pds_loading_enable`) shows a full-screen overlay until the page is ready. It is off on new sites, and kept on for sites that had a loader in v1. The overlay never shows in the admin or the editor, and always fades out after 2.5 seconds.

The settings below the switch are saved in `pds_loading` and shown in a live preview:
- **Type**: an image or your own code
- the image
- **Text** and **Show Loading Text**
- **Size**
- **Background**
- **Show Progress Bar**
- **Custom Loading**: uses the theme's `template-parts/loading.php`

See [Page Loader](/design-system/helpers/page-loader).

## Other options

**Post Excerpt Length** (`pds_excerpt_length`, default 175) is the number of words in automatic excerpts. Excerpts end with `...` and are not wrapped in `<p>`.

## Image sizes

- **Sizes list** (`pds_image_sizes`): only the checked sizes are generated when an image is uploaded, so unused copies don't fill the disk.
  - Until the list is first saved, it holds `medium`, `large` and the sizes added by the theme or plugins.
  - Images uploaded earlier keep the files they already have.
- **Generate all image sizes** (`pds_enable_thumbnails_sizes`) ignores the list and lets WordPress generate every size.
- **Keep large originals as uploaded** (`pds_keep_original_images`) turns off WordPress's big-image threshold, so no `-scaled` copy is made.
  - v1 always behaved this way, so it is on for sites that come from v1.

v1 set the four core sizes (thumbnail, medium, medium_large, large) to 0. v2 restores them on the next page load whenever all four are 0, so `srcset` works again. Images uploaded under v1 have no smaller sizes until they are regenerated, for example with `wp media regenerate`.

## Always on

These run whatever the settings:

- **Uploads**: SVG uploads are allowed for administrators only, and each file is sanitised.
- **Comments widget**: the inline CSS of the Recent Comments widget is removed.
- **Archives**: category, tag, taxonomy and post type archive titles have no "Category:" / "Archives:" prefix (the `get_the_archive_title_prefix` filter); date and author archives keep theirs.
- **External assets**: stylesheets and scripts loaded from CDN or font hosts get `crossorigin` and `referrerpolicy` attributes.
