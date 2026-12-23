---
title: "Build a Phenix site with Studio Code"
verified: 2026-12-19
---

# Build a Phenix site with Studio Code

[Studio Code](https://wordpress.studio/docs/studio-code/) is the AI agent in the WordPress Studio command line. It creates local sites, runs WP-CLI and writes content. This guide sets up a Studio site with Phenix Blocks and gives Studio Code what it needs to build with Phenix.

You need WordPress Studio, or Node.js for the `npx` command.

## 1. Install the Studio CLI

In the Studio app, open **Settings → General** and turn on **Enable the CLI in your terminal**. Or install it without the app:

```bash
npm install -g wp-studio
studio --help
```

## 2. Create the site from the Phenix blueprint

```bash
studio create --name "My Phenix site" --path ~/Studio/my-phenix-site \
  --blueprint https://raw.githubusercontent.com/EngCode/phenix-blocks/main/docs/public/blueprint.json
```

The site starts with Phenix Blocks active. Check it:

```bash
studio wp plugin list --path ~/Studio/my-phenix-site
```

For an Arabic (RTL) site, add the language:

```bash
studio wp language core install ar --activate --path ~/Studio/my-phenix-site
```

## 3. Put the skill next to the site

Download the [phenix-blocks skill](https://github.com/EngCode/phenix-blocks/tree/main/skills/phenix-blocks) and copy the `phenix-blocks` folder into the site folder (`~/Studio/my-phenix-site/phenix-blocks/`). Studio Code reads it when you ask it to.

## 4. Start Studio Code in the site folder

```bash
cd ~/Studio/my-phenix-site
studio code
```

A first message that works well:

```text
Read phenix-blocks/SKILL.md before you change anything. This site uses Phenix Blocks.
Build the home page of a consulting firm: a hero, three services, numbers, testimonials and a call to action.
Build pages from Phenix patterns with the Phenix abilities, through WP-CLI:
  wp eval 'wp_set_current_user(1); echo wp_json_encode(wp_get_ability("pds-blocks/list-patterns")->execute());'
Create the page with pds-blocks/create-content (title and patterns), then change the texts.
Check any markup you write with pds-blocks/check-markup. Don't replace Phenix menus, sliders or popups.
```

The abilities need Phenix Blocks 1.9.0 or later and WordPress 6.9 or later. `wp_set_current_user(1)` runs them as the first administrator, as WP-CLI has no logged-in user.

## 5. Check the result

1. Open the page in the block editor: no block should show "unexpected or invalid content".
2. Look at the front end on a phone width and a desktop width.
3. On an Arabic site, check that text, spacing and icons sit on the right side.

## What the agent can and cannot check

`pds-blocks/check-markup` checks block comments, attribute JSON, block names and Phenix attributes. It does not run each block's `save()`, so markup it accepts can still be invalid in the editor. Pages built from patterns are valid; for new sections, the skill's `scripts/check.mjs` serializes block trees with the real `save()` from a plugin checkout (see [the Claude Code guide](./claude-code-playground#build-new-sections-with-the-skill)).
