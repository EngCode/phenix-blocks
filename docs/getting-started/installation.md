---
title: "Installation"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/installation/
source_modified: 2025-03-31
---

# Installation

Phenix Blocks is the WordPress plugin of the Phenix Design System: a block library, the Phenix CSS/JS framework, and tools for content types, fields and patterns. It needs **WordPress 6.8 and PHP 8.0** or newer. (The 2.0.0 pre-releases need WordPress 7.0.)

## Download

- The plugin: the latest ZIP (`pds-blocks-{version}.zip`) from [GitHub releases](https://github.com/EngCode/phenix-blocks/releases).
- A theme is optional. Phenix Blocks works with other themes too; if yours is built with WordPress's own layout blocks, read [Layout styles and your theme](#layout-styles-and-your-theme). For a theme built for it, use the [starter theme](https://github.com/EngCode/pds-starter-free) or a theme from Phenix Themes.

## Install

1. Log in to the dashboard (`https://your-site.com/wp-admin`).
2. Set **Settings → Permalinks** to **Post name**.
3. **Plugins → Add New → Upload Plugin**, choose `pds-blocks-{version}.zip`, install and activate it. (A Phenix theme's setup wizard can install it for you instead.)
4. Only if you downloaded a theme: **Appearance → Themes → Add New → Upload Theme**, choose the theme ZIP and activate it.
5. Follow the theme's setup wizard, if it has one.

![Permalinks](/images/2024/01/01-permalinks-png.avif)

![Upload the plugin](/images/2024/01/03-plugin.PNG-png.avif)

![Upload the theme](/images/2024/01/02-theme-png.avif)

A **Design System** menu appears in the dashboard. Choose your fonts and icons there ([General Settings](./general-settings)), then [build your first page](./first-page).

## Layout styles and your theme

Phenix turns off WordPress's own layout styles on purpose (**Remove Core Layout Styles**, on by default). WordPress adds many of them inside the page itself, as inline styles and generated classes, where a stylesheet can't easily change them, so they get in the way of the design system. Phenix has its own blocks for the same work: [Container](/blocks/container), [Grid Row](/blocks/grid-row), [Grid Column](/blocks/grid-column) and [Group](/blocks/group).

**Keep it on** when you build your pages, header and footer with Phenix blocks. This is the recommended setup.

**Turn it off** only if your theme's templates are built with WordPress's own layout blocks and you want to keep them as they are. With the default WordPress theme, for example, page titles move to the edge of the screen and menu links lose the space between them. The switch is in **Design System → Optimization**; see [Optimization Settings](/editor/optimization#remove-core-layout-styles).

## Updates

The plugin updates itself from its GitHub releases: new versions show on the **Plugins** screen like any other update. A 1.x site is only offered 1.x releases; 2.x pre-releases are offered only when "Include pre-releases" is on under Design System → Optimization.

## Import demo data

Themes from Phenix Themes come with their demo content as an All-in-One WP Migration file:

1. **All-in-One WP Migration → Import**.
2. **Import From → File**, and choose the theme's `.wpress` file.
3. When it's done, save **Settings → Permalinks** once again.

![All-in-One WP Migration](/images/2024/01/aiowp-png.avif)

For single content types, Data Manager → Import/Export moves posts between sites as JSON.
