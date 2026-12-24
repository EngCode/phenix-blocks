---
title: Developer
---

# Developer

For theme and plugin developers who build on Phenix Blocks.

## Reference (generated from the code)

- [Options](./options): every option the plugin registers, with its bundled default.
- [Hooks](./hooks): the plugin's own actions and filters, with examples.
- [Editor controls](./controls): the `px-controls` React controls, their props and the blocks that use them.
- Blocks: one page per block under [Blocks](/blocks/), with its attributes.

## AI agents

- [Abilities for AI agents](./abilities): the abilities agents use through the REST API or the MCP Adapter: read blocks, patterns and design tokens, check markup, create pages and patterns, add post types, taxonomies and custom fields.

## Developer tools (PHP helpers)

| Page | Helper |
|---|---|
| [Post Types](./tools/post-types) | `pds_cpt_create()` |
| [Taxonomies](./tools/taxonomies) | `pds_tax_create()` |
| [Meta Boxes](./tools/meta-boxes) | `pds_metabox_create()`: custom fields for posts and terms |
| [Block Patterns](./tools/patterns) | `pds_add_pattern()` and the pattern categories |
| [Admin Pages](./tools/admin-pages) | `pds_add_admin_page()` |
| [Switch Controls](./tools/toggle-controls) | `pds_toggle_controls()` |
| [API End-Point](./tools/api-end-point-creator) | `pds_add_api()` and the plugin's `/options` endpoint |
| [Custom Functions](./tools/custom-functions) | `pds_pagination()`, `pds_get_post_views()`, patterns and theme parts, Contact Form 7 dynamic selects |
| [Countries API](./tools/countries-list-api) | the `pds_countries_list` option |
| [Get Users Roles](./tools/get-users-roles-list) | the `pds_users_roles` option |
| [Theme Scripts and Overrides](./tools/theme-scripts) | `window.Phenix` from a theme, `PDS_WP_KEY`, replacing functions, template parts |

## How the plugin works

The internals (architecture, the build, the block registration, the renderers, assets, Sass, the TypeScript runtime, the admin data, security, testing and contributing) are on the [GitHub wiki](https://github.com/EngCode/phenix-blocks/wiki). Its source is the `wiki/` folder of the repository.

## Keeping these docs current

Run `npm run docs:ref` after changing a block's `block.json`, the options list, a hook or an editor control. It rewrites only the generated part of each page (between the `generated:start` and `generated:end` markers); the rest is hand-written. On block pages the notes come first and the generated **Reference** last. `npm run docs:check` (run in CI) fails when something is missing or out of date.

The live examples and the screenshots are made by scripts too (`npm run docs:examples` and `npm run docs:screenshots`); the wiki's [Build and Release](https://github.com/EngCode/phenix-blocks/wiki/Build-and-Release#docs-site) page has the steps.
