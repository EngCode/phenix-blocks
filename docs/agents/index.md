---
title: "Build with AI agents"
verified: 2026-12-19
---

# Build with AI agents

Phenix Blocks gives an AI coding agent three things, so it can build a WordPress site that opens in the editor without "invalid content" and looks right in LTR and RTL:

| Piece | What it is | Where |
|---|---|---|
| **The skill** | `phenix-blocks`: the block grammar, every Phenix class, the spacing and breakpoint rules, RTL, dynamic data, mistakes to avoid and 30 checked sections taken from real sites. | [skills/phenix-blocks](https://github.com/EngCode/phenix-blocks/tree/main/skills/phenix-blocks) |
| **The abilities** | 18 actions the plugin registers with the WordPress Abilities API: read the blocks, patterns and design tokens, check markup, create, update and trash pages, add post types, taxonomies and custom fields, upload images, set the home page, permalinks, logo and menus, and edit the theme's header and footer. | [Abilities for AI agents](/developer/abilities) |
| **The blueprint** | A WordPress Playground blueprint that installs and activates Phenix Blocks. It works in Playground and with `studio create`. | [blueprint.json](/blueprint.json) |

## Guides

- [Build a Phenix site with Studio Code](./studio-code): WordPress Studio's own agent builds a local site.
- [Build a Phenix site with Claude Code and Playground](./claude-code-playground): Claude Code works on a WordPress Playground site through MCP.

## Try the blueprint

Open a disposable site with Phenix Blocks in your browser:

[Open in WordPress Playground](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/EngCode/phenix-blocks/main/docs/public/blueprint.json)

The blueprint installs the latest Phenix Blocks release, logs you in and opens **Design System**. It also adds the demo pages (Home, About, Services, Contact, Blog).

## Two rules for any agent

1. **Don't let it write the HTML of a static block by hand.** The editor compares the saved HTML with what the block would save, and any difference shows "This block contains unexpected or invalid content". Build pages from patterns (`pds-blocks/list-patterns`, `pds-blocks/create-content`), or serialize block trees with the blocks' own `save()` (the skill's `scripts/check.mjs`).
2. **Keep Phenix in charge of its parts.** Menus, popups, sliders, accordions and animations run on the Phenix script. Tell the agent not to replace them with core blocks, another library or the Interactivity API.
