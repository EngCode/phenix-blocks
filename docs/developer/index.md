---
title: Developer
---

# Developer

- [Options](./options): every option the plugin registers, with its bundled default (generated).
- [Hooks](./hooks): the plugin's own actions and filters (generated).
- Developer tools: the PHP helpers for admin pages, REST endpoints, post types, taxonomies, meta boxes and patterns.

The block reference lives under [Blocks](/blocks/). The developer guide (architecture, build, adding blocks and controls) is written in task PB-130.

## Keeping these docs current

Run `npm run docs:ref` after changing a block's `block.json`, the options list or a hook. It rewrites only the generated part of each page (between the `generated:start` and `generated:end` markers); the rest is hand-written.
