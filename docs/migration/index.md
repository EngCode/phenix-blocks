---
title: Migration from v1 to v2
---

# Migration from v1 to v2

The full list of changes is in the [changelog](/changelog). The points that matter when moving a site from 1.5.x to 2.x:

- **Requirements:** WordPress 7.0+ and PHP 8.0+ (1.5.x: WordPress 6.0+, PHP 7.4+).
- **Blocks are always registered.** The per-block on/off options are gone; hide blocks in the editor under Preferences → Blocks.
- **Removed:** the Documentation admin page, the CDN option, the login restyle, the post duplicator, the bundled three.js (the 3D viewer needs an add-on), the core-blocks remover and the "Admin UI Style" option. Stored option values stay in the database unused.
- **Admin and editor styles:** Phenix CSS loads only on the front end and in the editor canvas. The plugin's own admin UI uses its own scoped stylesheets.
- **Updates:** 2.x updates itself from GitHub releases; 1.x sites are only offered 1.x releases and never jump to 2.x.

This page is expanded in task PB-132.
