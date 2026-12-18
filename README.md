# Phenix Blocks

**A design system for WordPress: one class vocabulary for the CSS, the blocks and the front-end scripts, with RTL built in.**

Phenix Blocks is the WordPress plugin of the Phenix Design System. It gives the block editor a set of layout and content blocks that all speak the same utility classes (`pd-15`, `col-md-6`, `flexbox`), a front-end runtime for menus, popups, sliders and animations, and admin tools that replace several single-purpose plugins: custom post types, taxonomies, custom fields, admin columns and import/export.

The plugin is the engine, the theme is the paint. Logic, CSS and scripts live in the plugin; a theme supplies `theme.json`, template parts and colours. Switch the theme and the blocks keep working.

[Documentation](https://engcode.github.io/phenix-blocks/) · [Block library](https://engcode.github.io/phenix-blocks/blocks/) · [Changelog](changelog.md) · [Releases](https://github.com/EngCode/phenix-blocks/releases)

---

## Who it is for

- **Site builders** who want full layouts in the block editor without writing CSS, and the same spacing, grid and colours on every page.
- **Agencies and freelancers** who build many sites and want one system they can reuse, including right-to-left and Arabic sites.
- **Developers** who want post types, fields, REST routes and admin pages from PHP helpers or a screen, without extra plugins.
- **AI agents and the people who run them.** Blocks are plain markup with predictable classes, and the plugin ships a validator for block markup, so an agent can write a page and check it before saving.

## What you get

| Part | What it does |
| --- | --- |
| **Blocks** | 23 blocks for layout (Container, Grid Row, Grid Column, Group), content (Text, Button, Icon, Multimedia, Logo, List Item, Card), navigation (Dynamic Menu, Menu Item, Breadcrumb, Page Head), dynamic content (Posts Query, Users Query, Taxonomies, User Template, Theme Part, Logic Content, Custom Code) and Popup/Modal. |
| **Block options** | Every block shares the same controls: spacing, sizes, colours, typography, borders, flexbox, grid, position, effects, animations, sliders, and per-screen values and visibility. |
| **Dynamic values** | Bind block text, links and images to post fields, custom fields and site data. |
| **CSS framework** | Utility classes on a 0 to 100 spacing scale, a 12-column grid, breakpoints (`sm`, `md`, `lg`, `xl`), components and helpers, with RTL stylesheets. |
| **Front-end runtime** | `window.Phenix`, a TypeScript library: menus, dropdowns, popups, tabs, sliders, sticky headers, counters, scroll animations, form validation and more. Extra libraries load only on pages that use them. |
| **Data Manager** | Create post types, taxonomies, custom fields, meta boxes, block patterns, menu locations and admin columns from one screen, and move them between sites with JSON import/export. |
| **Optimization** | Optional clean-up of head tags, scripts, styles, images and core features, a page loader, and the spacing collector that turns custom spacing values into one small stylesheet. |
| **WooCommerce** | Theme support, product query and cart helpers, and a separate WooCommerce script. |
| **Languages** | English and Arabic included; translation-ready (`pds-blocks` text domain). |

## Requirements

| | Version |
| --- | --- |
| WordPress | 7.0 or later (the code runs on 6.8 and later; 1.x releases target 6.8) |
| PHP | 8.0 or later |
| Node | 20 or later, only to build from source |

## Install

1. Download the latest zip from [Releases](https://github.com/EngCode/phenix-blocks/releases). Built CSS and JavaScript are included.
2. In WordPress, go to **Plugins → Add New → Upload Plugin**, choose the zip and activate it.
3. Open **Design System** in the admin menu to pick fonts, icons and the features you need.
4. Optional: install the [PDS Starter Theme](https://github.com/EngCode/pds-starter-free) for ready-made templates and parts.

Updates arrive in **Dashboard → Updates** like any other plugin.

Next steps: [Getting started](https://engcode.github.io/phenix-blocks/getting-started/) · [Theme customizing](https://engcode.github.io/phenix-blocks/getting-started/theme-customizing) · [Data Manager](https://engcode.github.io/phenix-blocks/editor/data-manager/)

## A first look at the markup

A section built with Phenix blocks is ordinary block markup with utility classes, which makes it easy to read, reuse and generate:

```html
<!-- wp:phenix/column {"size":"12","responsive":{"size-md":"6","size-lg":"6"}} -->
<div class="wp-block-phenix-column col-12 col-md-6 col-lg-6">
  <!-- wp:phenix/text {"typography":{"tx-uppercase":"tx-uppercase","size":"fs-12","size-md":"fs-md-14"},"style":{"support":["enable-margin"],"mb":5}} -->
  <p class="wp-block-phenix-text paragraph tx-uppercase fs-12 fs-md-14 mb-5">Section label</p>
  <!-- /wp:phenix/text -->
</div>
<!-- /wp:phenix/column -->
```

Block attributes map one-to-one to classes: `size-md: 6` becomes `col-md-6`, `mb: 5` becomes `mb-5`. The [Block library](https://engcode.github.io/phenix-blocks/blocks/) documents each block's attributes and output.

## For developers

### Build from source

```bash
git clone https://github.com/EngCode/phenix-blocks.git pds-blocks
cd pds-blocks
npm install
npm run build      # build everything once
npm run watch      # or watch Sass, TypeScript and blocks while you work
```

| Command | Builds |
| --- | --- |
| `npm run build` | Everything: TypeScript, WooCommerce script, Sass, animations, blocks |
| `npm run blocks:build` | Blocks and `blocks-manifest.php` |
| `npm run build:sass` | `assets/css/` (with RTL files), then checks the admin CSS scope |
| `npm run build:ts` | `assets/js/phenix.js` |
| `npm run icons` | The icon JSON in `assets/json/` |
| `npm run docs:dev` | The documentation site, locally |

Never edit `assets/css/` or `assets/js/` by hand: change `src/` and rebuild.

### Checks

| Command | Checks |
| --- | --- |
| `npm run test:server` | Starts a WordPress Playground site with the plugin on port 9400 |
| `npm run test:blocks` | Every block fixture still validates against its saved markup |
| `npm run blocks:validate` | Validates block markup you pass to it |
| `npm run docs:check` | Docs and reference pages are present and current |

### PHP helpers

| Function | Purpose |
| --- | --- |
| `pds_cpt_create()` / `pds_tax_create()` | Register custom post types and taxonomies |
| `pds_metabox_create()` | Add meta boxes and fields |
| `pds_add_pattern()` | Register a block pattern |
| `pds_add_api()` | Register a REST route (writes need a capability check and a nonce) |
| `pds_add_admin_page()` | Add an admin page |
| `pds_toggle_controls()` | Turn block controls on or off |

Hooks, options and the full PHP and JavaScript reference are in the [Developer docs](https://engcode.github.io/phenix-blocks/developer/).

### Repository map

```
pds-blocks/
├── pds-blocks.php   bootstrap: constants, text domain, includes
├── admin/           settings screens, Data Manager, REST options, PHP helpers
├── inc/             assets, optimizer, spacing collector, bindings, updater, WooCommerce
├── src/
│   ├── blocks/      one folder per block, the editor controls and the renderer
│   ├── scripts/     TypeScript runtime (window.Phenix)
│   ├── sass/        CSS framework
│   └── animations/  animation CSS
├── assets/          built files, fonts, icons, libraries, JSON data
├── languages/       translations
├── docs/            documentation site (VitePress)
└── wiki/            how the code works, for contributors
```

## Contributing

Read [AGENTS.md](AGENTS.md) first: it holds the rules, the current state and the verification checklist, for people and AI agents alike. The [wiki](wiki/Home.md) explains how each part of the code works.

Open an issue before you change the spacing scale, breakpoint names, class, option or block names, the renderer's matching logic, backward compatibility or the PHP and WordPress minimums.

Every change follows the security rules: escape all output, check a nonce on every write, check a capability before every privileged action, and sanitise every input.

## Versions

- **2.0.0-alpha** (branch `v2.0.0-alpha`) is the current line and targets WordPress 7.0.
- **1.x** (branch `v1.x`) gets every fix and the v2 work that runs on WordPress 6.8. Sites on 1.3 to 1.5.8 have no updater and need one manual install of 1.7.0 or later.

## License

GPL-2.0-or-later. The `LICENSE` file still carries older Phenix Themes terms and is being replaced with the GPL text.

Made by [Abdullah Ramadan](https://phenixthemes.com).
