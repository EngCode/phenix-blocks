---
title: "Installation"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/installation/
source_modified: 2025-03-31
---

# Installation

Phenix Blocks is the WordPress plugin of the Phenix Design System: a block library, the Phenix CSS/JS framework, and tools for content types, fields and patterns. It needs **WordPress 7.0 and PHP 8.0** or newer (the 1.x line runs on older versions).

## Download

- The plugin: the latest ZIP (`pds-blocks-{version}.zip`) from [GitHub releases](https://github.com/EngCode/phenix-blocks/releases).
- A theme built for it, such as the [starter theme](https://github.com/EngCode/pds-starter-free), or a theme from Phenix Themes.

## Install

1. Log in to the dashboard (`https://your-site.com/wp-admin`).
2. Set **Settings → Permalinks** to **Post name**.
3. **Plugins → Add New → Upload Plugin**, choose `pds-blocks-{version}.zip`, install and activate it. (A Phenix theme's setup wizard can install it for you instead.)
4. **Appearance → Themes → Add New → Upload Theme**, choose the theme ZIP and activate it.
5. Follow the theme's setup wizard, if it has one.

![Permalinks](/images/2024/01/01-permalinks-png.avif)

![Upload the plugin](/images/2024/01/03-plugin.PNG-png.avif)

![Upload the theme](/images/2024/01/02-theme-png.avif)

## Updates

The plugin updates itself from its GitHub releases: new versions show on the **Plugins** screen like any other update. A 1.x site is only offered 1.x releases; 2.x pre-releases are offered only when "Include pre-releases" is on under Design System → Optimization.

## Import demo data

Themes from Phenix Themes come with their demo content as an All-in-One WP Migration file:

1. **All-in-One WP Migration → Import**.
2. **Import From → File**, and choose the theme's `.wpress` file.
3. When it's done, save **Settings → Permalinks** once again.

![All-in-One WP Migration](/images/2024/01/aiowp-png.avif)

For single content types, Data Manager → Import/Export moves posts between sites as JSON.
