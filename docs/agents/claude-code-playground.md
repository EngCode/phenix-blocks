---
title: "Build a Phenix site with Claude Code and Playground"
verified: 2026-12-19
---

# Build a Phenix site with Claude Code and Playground

[WordPress Playground](https://playground.wordpress.net/) runs WordPress in the browser, and its MCP server lets [Claude Code](https://claude.com/claude-code) work on that site: run PHP, read and write files and open pages. This guide connects them and gives Claude the Phenix skill and abilities.

You need Claude Code and Node.js.

## 1. Add the Playground MCP server

```bash
claude mcp add --transport stdio --scope user wordpress-playground -- npx -y @wp-playground/mcp
```

`--scope local` adds it to the current project only. When a Claude Code session starts, Claude gives you a Playground URL to open in the browser; the site in that tab is the one Claude works on.

## 2. Install the skill

Copy the `phenix-blocks` folder of [skills/phenix-blocks](https://github.com/EngCode/phenix-blocks/tree/main/skills/phenix-blocks) to `~/.claude/skills/phenix-blocks/` (all projects) or to `.claude/skills/phenix-blocks/` in a project. Claude Code loads it when a task uses Phenix blocks.

## 3. Install Phenix Blocks in the Playground site

Ask Claude to install it with the Playground PHP tool. The PHP it runs:

```php
<?php
require '/wordpress/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/plugin.php';
WP_Filesystem();
$zip = download_url('https://github.com/EngCode/phenix-blocks/releases/download/v1.9.2/pds-blocks-1.9.2.zip');
unzip_file($zip, WP_PLUGIN_DIR);
activate_plugin('pds-blocks/pds-blocks.php');
```

Use the ZIP of the latest release from [GitHub releases](https://github.com/EngCode/phenix-blocks/releases) (`pds-blocks-<version>.zip`). Or open the site from the Phenix blueprint yourself: [Open in WordPress Playground](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/EngCode/phenix-blocks/main/docs/public/blueprint.json).

## 4. Build with the abilities

In the Playground PHP tool the abilities run like this (`wp_set_current_user(1)` runs them as the administrator):

```php
<?php
require '/wordpress/wp-load.php';
wp_set_current_user(1);
$page = wp_get_ability('pds-blocks/create-content')->execute(array(
    'title'    => 'Home',
    'patterns' => array('pds-blocks/hero-split', 'pds-blocks/services-cards', 'pds-blocks/cta-band'),
));
echo wp_json_encode($page);
```

A first message that works well:

```text
Use the phenix-blocks skill. Phenix Blocks is active on the Playground site.
List the Phenix patterns and design tokens with the pds-blocks abilities, then build a restaurant site:
a home page and a menu page from patterns, with my texts. Add a "Dishes" post type with a price field.
Open each page in the editor and tell me if any block is invalid.
```

## Build new sections with the skill

Patterns cover the common sections. For a new section, the skill's workflow serializes a block tree with the blocks' own `save()`, so the editor accepts it. It runs from a plugin checkout with a local Playground site:

```bash
git clone https://github.com/EngCode/phenix-blocks.git && cd phenix-blocks
npm ci
npm run test:server        # WordPress Playground with the plugin, port 9400
node skills/phenix-blocks/scripts/check.mjs my-section.json --out build/
```

`check.mjs` reports invalid blocks, attributes the block doesn't have, classes no Phenix stylesheet defines and icons missing from the free Font Awesome sets. Claude then puts the markup from `build/my-section.html` into the page with `pds-blocks/create-content` (`content`) or into a theme's templates and patterns.

## Check the result

Open each page in the editor (no "unexpected or invalid content"), look at the front end at phone and desktop widths, and for Arabic switch the site language (**Settings → General → Site Language**) and check the layout in RTL.
