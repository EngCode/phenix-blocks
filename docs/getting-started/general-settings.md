---
title: "General Settings"
verified: 2026-12-24
source: https://phenix-projects.test/blog/blocks-docs/general-settings/
source_modified: 2025-01-10
---

# General Settings

The plugin's settings are under **Design System** in the dashboard menu, in two tabs: **Design Fonts** and **Loading Screen**. The optimization switches, image sizes and updates have their own page, **Design System → Optimization**; each page is saved on its own. The content tools (post types, taxonomies, custom fields, theme parts, menu locations, import/export) are under **Design System → Data Manager**, described in [Data Manager](/editor/data-manager/).

## Design Fonts

- **Primary Font** (headings), **Secondary Font** (body text) and **Style Font** (special cases), each with its own choice for RTL languages. The lists have the fonts bundled with the plugin (Somar Sans and Somar Rounded), the theme's own fonts (each CSS file in the theme's `fonts/` folder, marked "Theme"; see below) and, with **Enable Google Fonts** on, the Google Fonts catalogue; the long lists can be searched. The catalogue ships with the plugin, so the screen sends no request to Google; a site that sets its own Google Fonts API key (the `pds_gfonts_api_key` option) gets the live list instead.
- **Icons Font**: Font Awesome 5, 6 or 7 (free), UI Icons Rounded or Straight, or none. Front-end icons use this font; the editor's own interface always uses Font Awesome.

**Theme fonts.** Put a font's files and a CSS file with its `@font-face` rules in the theme's `fonts/` folder (a child theme's folder is read first, then the parent's). The file name is the font's value and its name: `fonts/tajawal.css` is listed as **Tajawal (Theme)**, and its `@font-face` must use `font-family: "Tajawal"` (dashes become spaces, each word capitalised). The plugin loads the CSS file only when the font is chosen. This is where a site's licensed fonts go: the plugin bundles only fonts it is allowed to redistribute.

**Custom fonts.** Under **Custom Fonts**, add a font with its name and the URL of a CSS file that holds its `@font-face` rules (a Google Fonts CSS link works too), then save. It is listed above as **Name (Custom)**, and the CSS loads only when the font is chosen. The name must be the `font-family` used in that CSS. A font name keeps only letters (Arabic too), digits, spaces, hyphens and underscores; other characters are removed when saved. Clear a font's name and save to remove it.

The choices set the `--primary-font`, `--secondary-font`, `--style-font` and `--icons-font` variables (see [CSS Customize](/design-system/getting-started/css-customize)).

![The Design Fonts tab](/images/settings/design-fonts.webp)

## Loading Screen

**Enable Loading Screen**, then an image or your own code, text, size, background and a progress bar, with a live preview. See [Page Loader](/design-system/helpers/page-loader).

![The Loading Screen tab with its live preview](/images/settings/loading-screen.webp)

## Optimization

The **Design System → Optimization** page has two tabs. **Optimization**:
- **Core Optimization:** Remove jQuery, Header Optimizer, GB Blocks Optimizer (core block styles), Remove Core Layout Styles, Remove Admin Bar Top Spacing, Remove Menu IDs, Image Title, Alt and Caption from File Name, Post Title as Missing Image Alt.
- **Plugins Optimization:** Contact Form 7, Newsletter CSS, and Enable WooCommerce with WooCommerce JS / CSS (WooCommerce options work only when WooCommerce is active).
- **Updates:** "Include pre-releases (alpha, beta)" and **Check for updates now**. Updates come from the plugin's GitHub releases.
- **Other Options:** post excerpt length.

**Image Sizes**: which sizes are generated on upload, **Generate all image sizes**, and **Keep large originals as uploaded**.

What each switch does, its default and when to turn it off: [Optimization Settings](/editor/optimization).

![The Optimization tab](/images/settings/optimization.webp)

![The Image Sizes tab](/images/settings/image-sizes.webp)

The v1 "Phenix Blocks" tab (turning blocks on or off) and the "Admin UI Style" option are gone in v2: hide blocks in the editor with **Preferences → Blocks**.

## Menus

Themes made with Phenix come with menus for their menu locations. Edit them under **Appearance → Menus**:

1. Select the menu to edit, or create one.
2. Add pages, posts or custom links.
3. Drag the items to sort or nest them; click an item to edit it.
4. Choose the menu's location (each location is described by the theme). More locations can be added in [Data Manager → Menu Locations](/editor/data-manager/custom-menu-locations).

![A menu with two nested items under Appearance, Menus](/images/settings/menus.webp)
