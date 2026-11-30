---
title: "Build Tools"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/build-tools/
source_modified: 2025-01-06
---

# Build Tools

The plugin builds its CSS and JS with npm scripts. You need Node.js 20 or newer; run `npm install` once in the plugin folder.

| Command | What it does | Output |
|---|---|---|
| `npm run watch` | Sass, TypeScript, the WooCommerce script and the blocks, all in watch mode (not the animations) | |
| `npm run build` | one full build: TypeScript, WooCommerce script, Sass, animations, blocks | everything below |
| `npm run sass` / `build:sass` | Sass with Dart Sass, compressed, with source maps | `assets/css/*.css` |
| `npm run ts` / `build:ts` | the Phenix runtime (`src/scripts/index.ts`) with webpack | `assets/js/phenix.js` |
| `npm run ext` / `build:ext` | the WooCommerce script, which uses the global `Phenix` instead of bundling it | `assets/js/woocommerce.js` |
| `npm run animate` / `build:animate` | animation sheets from `src/animations` | `assets/css/animations/*.css` |
| `npm run blocks` / `blocks:build` | the blocks with `@wordpress/scripts` (and the blocks manifest) | `assets/js/blocks/` |
| `npm run icons` | rebuilds the icon lists from the icon fonts | `assets/json/` |

The watch commands are the plain names; the `build:*` commands build once.

- Never edit `assets/css/` or `assets/js/` by hand: they are rebuilt from `src/`.
- The built files are committed, so the plugin works from a ZIP without a build.
- `npm run build:sass` also runs `check:admin-css`, which fails if an admin stylesheet has a selector outside the plugin's scope.

See [Sass Overview](/design-system/sass/sass-overview) for the Sass entry files and [TypeScript Overview](/design-system/javascript/typescript-overview) for the scripts.
