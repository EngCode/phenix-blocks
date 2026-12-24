# Phenix Blocks

**The WordPress design system that people and AI agents build sites with: one class vocabulary for the CSS, the blocks and the front-end scripts, with right-to-left layout built in.**

Phenix Blocks is the WordPress plugin of the Phenix Design System. It adds 44 blocks to the block editor, counting inner parts such as a tab's button. Every block speaks the same utility classes (`pd-15`, `col-md-6`, `flexbox`), so a layout reads the same in the editor, on the front end and in the saved markup. It also ships a front-end runtime for menus, popups, sliders and animations, and a Data Manager for post types, taxonomies and custom fields, so a site needs fewer single-purpose plugins.

The plugin is the engine, the theme is the paint. Logic, CSS and scripts live in the plugin; a theme supplies `theme.json`, template parts and colours. Switch the theme and the blocks keep working.

> This repository holds Phenix Blocks 1.x, which gets maintenance updates. Development of version 2 continues in [phenix-blocks-v2](https://github.com/EngCode/phenix-blocks-v2).

[Documentation](https://design.phenixthemes.com/) · [Block library](https://design.phenixthemes.com/blocks/) · [Agent skill](skills/phenix-blocks/SKILL.md) · [Changelog](changelog.md) · [Releases](https://github.com/EngCode/phenix-blocks/releases)

---

## Why Phenix

- **Learn it once.** The same classes drive the CSS framework, every block's options and the runtime. Block attributes map one to one to classes: `size-md: 6` becomes `col-md-6`, `mb: 5` becomes `mb-5`.
- **Right to left from the start.** Every stylesheet has an RTL build that loads on RTL sites, and the bundled Somar fonts cover Arabic and Latin text.
- **Made for agents.** Pages are plain block markup with predictable classes. The repository has a public agent skill and a validator, so an agent can write a page, check that the editor accepts it, and only then save it.
- **Built on real sites.** Phenix has run the maintainer's client and network sites for years; the agent skill's examples come from about 900 of their pages and template parts.

## What you get

| Part | What it does |
| --- | --- |
| **Blocks** | 44 blocks, counting inner parts. Layout: Container, Grid Row, Grid Column, Group. Content: Text Element, Button, Icon Element, Multimedia, Phenix Logo, List Item, Card. Navigation: Dynamic Menu, Menu Item, Breadcrumb, Page Head. Dynamic: Posts Query, Users Query, Taxonomies, User Template, Theme Part, Logic Content, Custom Code. Interactive: Tabs, Accordion, Popup/Modal, Progress, Countdown Timer, Languages, Google Maps. |
| **Block options** | One set of controls on every block: spacing, sizes, colours, typography, borders, flexbox, grid, position, effects, animations, sliders, and values and visibility per screen size. |
| **Dynamic values** | Bind block text, links and images to post fields, custom fields and site data. |
| **Patterns** | Ready-made sections (hero, features, services, pricing, team, testimonials, FAQ, stats, contact) and full pages (home, about, services, contact). |
| **CSS framework** | Utility classes on a 0 to 100 spacing scale, a 12-column grid, `sm` / `md` / `lg` / `xl` breakpoints, components and helpers, with RTL stylesheets. |
| **Front-end runtime** | `window.Phenix`, written in TypeScript: menus, dropdowns, popups, tabs, collapse, sliders, sticky elements, counters, scroll animations, form validation and more. Extra libraries load only on pages that use them. |
| **Data Manager** | Post types, taxonomies, custom fields, theme parts and menu locations from one admin screen, JSON import and export between sites, and one-click demo content you can remove again. |
| **Optimization** | Optional clean-up of head tags, scripts, styles, images and core features, a page loader, and a spacing collector that turns custom spacing values into one small stylesheet. |
| **WooCommerce** | Theme support, product query and cart helpers, and a separate WooCommerce script, loaded only when WooCommerce is active. |
| **Languages** | English and translation-ready (`pds-blocks` text domain). In Arabic: the ready sections, demo content, help texts, messages and plain buttons; block names, option labels and design terms stay in English. Layouts work in right-to-left languages. |

## Install

1. Download the latest zip from [Releases](https://github.com/EngCode/phenix-blocks/releases). Built CSS and JavaScript are included.
2. In WordPress, go to **Plugins → Add New Plugin → Upload Plugin**, choose the zip and activate it.
3. Open **Design System** in the admin menu to choose fonts, icons and the features you need.
4. Add Phenix blocks from the inserter (they are grouped under "Phenix"), or start from a pattern or from **Data Manager → Import/Export → Demo Content**.

Updates arrive in **Dashboard → Updates** like any other plugin.

Next: [Getting started](https://design.phenixthemes.com/getting-started/) · [Theme customizing](https://design.phenixthemes.com/getting-started/theme-customizing) · [Data Manager](https://design.phenixthemes.com/editor/data-manager/)

### Requirements

| | Releases (1.9.x) | 2.0 (in development) |
| --- | --- | --- |
| WordPress | 6.8 or later | 7.0 or later |
| PHP | 8.0 or later | 8.0 or later |
| Node (only to build from source) | 20 or later | 20 or later |

## A first look at the markup

A section built with Phenix blocks is ordinary block markup with utility classes, easy to read, reuse and generate:

```html
<!-- wp:phenix/column {"size":"12","responsive":{"size-md":"6","size-lg":"6"}} -->
<div class="wp-block-phenix-column col-12 col-md-6 col-lg-6">
  <!-- wp:phenix/text {"typography":{"tx-uppercase":"tx-uppercase","size":"fs-12","size-md":"fs-md-14"},"style":{"support":["enable-margin"],"mb":5}} -->
  <p class="wp-block-phenix-text paragraph tx-uppercase fs-12 fs-md-14 mb-5">Section label</p>
  <!-- /wp:phenix/text -->
</div>
<!-- /wp:phenix/column -->
```

The [Block library](https://design.phenixthemes.com/blocks/) documents each block's attributes and output.

## Build with an AI agent

The [`phenix-blocks` skill](skills/phenix-blocks/SKILL.md) teaches an agent (Claude Code, or any agent that reads skills) how to build with Phenix: the attribute grammar of every block, every class the stylesheets define, the dynamic blocks, and 30 checked sections taken from the maintainer's own sites, from a hero to an Arabic project page.

The agent writes a page as a block tree in JSON, and the skill's checker turns it into markup with the blocks' real `save()`, then reports invalid blocks, unknown attributes, classes no stylesheet defines and missing icons:

```bash
npm install
npm run test:server        # WordPress Playground with the plugin, port 9400
node skills/phenix-blocks/scripts/check.mjs my-page.json --out build/
```

`npm run blocks:validate` and `npm run blocks:serialize` do the same for markup and block trees you pass to them.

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
| `npm run check:wporg` | Runs the official Plugin Check on the WordPress.org package |

### PHP helpers

| Function | Purpose |
| --- | --- |
| `pds_cpt_create()` / `pds_tax_create()` | Register custom post types and taxonomies |
| `pds_metabox_create()` | Add meta boxes and fields |
| `pds_add_pattern()` | Register a block pattern |
| `pds_add_api()` | Register a REST route (writes need a capability check and a nonce) |
| `pds_add_admin_page()` | Add an admin page |
| `pds_toggle_controls()` | Turn block controls on or off |

Hooks, options and the full PHP and JavaScript reference are in the [Developer docs](https://design.phenixthemes.com/developer/).

### Repository map

```
pds-blocks/
├── pds-blocks.php   bootstrap: constants, text domain, includes
├── admin/           settings screens, Data Manager, REST options, PHP helpers
├── inc/             assets, optimizer, spacing collector, bindings, patterns, updater, WooCommerce
├── patterns/        block patterns (generated by npm run patterns)
├── src/
│   ├── blocks/      one folder per block, the editor controls and the renderer
│   ├── scripts/     TypeScript runtime (window.Phenix)
│   ├── sass/        CSS framework
│   └── animations/  animation CSS
├── assets/          built files, fonts, icons, libraries, JSON data
├── skills/          the public phenix-blocks agent skill
├── languages/       translations
├── docs/            documentation site (VitePress)
└── wiki/            how the code works, for contributors
```

## Contributing

Read [AGENTS.md](AGENTS.md) first: it holds the rules, the current state and the verification checklist, for people and AI agents alike. The [wiki](wiki/Home.md) explains how each part of the code works.

Open an issue before you change the spacing scale, breakpoint names, class, option or block names, the renderer's matching logic, backward compatibility or the PHP and WordPress minimums.

Every change follows the security rules: escape all output, check a nonce on every write, check a capability before every privileged action, and sanitise every input.

## Versions

- **1.x** (branch `v1.x`) is the released line, 1.9.x on WordPress 6.8 and later. It gets security fixes and fixes for problems on running sites.
- **2.0** is developed in [phenix-blocks-v2](https://github.com/EngCode/phenix-blocks-v2) and targets WordPress 7.0.
- Sites on 1.3 to 1.5.8 have no updater and need one manual install of 1.7.0 or later.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE). Bundled libraries and fonts keep their own GPL-compatible licences, listed in [readme.txt](readme.txt).

Made by [Abdullah Ramadan](https://phenixthemes.com).
