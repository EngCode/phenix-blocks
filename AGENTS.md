# AGENTS.md — Phenix Blocks Agent Handbook

> **Read this file before changing anything.** It is the map, the conventions, and the
> current state of the plugin. The detailed style guide lives in `info-private/SKILL.md`; this
> file is the short version an agent needs to start working safely.

- **Last updated:** 2026-11-30
- **Axiom project:** Phenix Blocks (`PB`)
- **Branches:** `main` holds the latest v2.x stable; `v2.0.0-alpha` is the testing line
  (current 2.0.0-alpha.2); `v1.x` (was `v1.5-stable`) carries every 1.x.x release (latest 1.5.9).
- **Maintainer:** Abdullah Ramadan — https://phenixthemes.com

---

## 1. What this project is

Phenix Blocks is the WordPress plugin half of the **Phenix Design System**. It ships:

- a utility-first CSS framework (`pd-15`, `pdt-md-30`, `col-6`, `flexbox`, RTL support);
- a Gutenberg block library with a shared attribute → CSS class renderer;
- reusable block-editor controls (`src/blocks/px-controls/`);
- backend tools (CPT/taxonomy/meta-box/pattern/API/admin-page creators);
- optimisation features (`PDS_Optimizer`), a custom-spacing CSS collector, and
  WooCommerce integration;
- a TypeScript front-end runtime exposed as `window.Phenix`.

**Mental model:** the **plugin is the engine**, the theme is the paint. All logic, CSS,
JS and backend tools live here. The theme only supplies `theme.json`, template parts and
colour mappings. Blocks must remain portable when the theme changes.

### v2 direction

- Target **WordPress 7.0+** and **PHP 8.0+**. v2 work happens on `v2.0.0-alpha`; v1.x
  gets fixes only, on its own branch.
- **Phenix becomes front-end only.** The Phenix CSS/JS runtime is for rendered blocks
  (front end and the editor canvas iframe). The editor shell, inspector controls and
  admin screens move to `@wordpress/components` with their own admin styles (Phase 3
  in §16).

### Identity

| Item | Value |
|---|---|
| Plugin file | `pds-blocks.php` |
| Text domain | `pds-blocks` |
| Main class prefix | `PDS_` |
| Function prefixes | `pds_`, `phenix_`, `px_` |
| JS global | `window.Phenix` |
| Block editor global | `window.PhenixBlocks` |
| License | GPL-2.0-or-later (headers are inconsistent — see §15) |
| Requires (v2) | WordPress 7.0+, PHP 8.0+, Node 20+ for builds |

---

## 2. Repository map

```
pds-blocks/
├── pds-blocks.php              # Bootstrap: constants, textdomain, require_once list
├── admin/
│   ├── pds-admin.php           # Menu, option registration, /options REST endpoint
│   ├── pds-default.php         # Default options (remote JSON + transient cache)
│   ├── main.php                # “Design System” settings screen
│   ├── data-collection.php     # Data Manager screen (CPT, tax, meta, patterns, import/export)
│   ├── panels/                 # Settings panels included by main/data-collection
│   ├── modules/                # Public helper APIs: pds_add_api(), pds_add_admin_page(), etc.
│   ├── scripts.js              # Admin pages: tabs, modals, notices, fixes next to phenix.js (window.PdsAdmin)
│   └── data-collection.js      # Data Manager REST client
├── inc/
│   ├── pds-functions.php       # pagination(), patterns, theme parts, CF7 helpers
│   ├── pds-assets.php          # Front-end/admin asset registration, fonts, icons, defer
│   ├── pds-optimizer.php       # PDS_Optimizer class (head/script/style/SEO optimisations)
│   ├── pds-spacing-collector.php # PDS_Spacing_Collector (custom spacing → flat CSS)
│   ├── pds-svg-sanitizer.php   # PDS_SVG_Sanitizer (SVG uploads: admins only, sanitised)
│   ├── pds-updater.php         # PDS_Updater: updates from GitHub Releases (Update URI, channels, details popup)
│   ├── pds-woocommerce.php     # WooCommerce theme support
│   ├── woo-functions.php       # WooCommerce query/cart/attribute helpers
│   ├── import-export.php       # JSON import/export/removal endpoints
│   ├── loading.php             # Page loader markup (loaded on wp_body_open)
│   └── lightbox.php            # Shared lightbox modal markup
├── src/
│   ├── blocks/
│   │   ├── blocks.php          # Category, helpers, PHP renderer, editor enqueues, dynamic includes
│   │   ├── pds-helpers.js      # window.PhenixBlocks.OptionsRenderer + editor helpers
│   │   ├── pds-data-list.js    # window.PhenixBlocks.dataLists (button/menu/theme data)
│   │   ├── px-controls/        # Reusable editor controls + option sets
│   │   └── <block>/            # One folder per block: block.json, index.js, edit.js, preview, optional index.php
│   ├── scripts/                # TypeScript front-end runtime (Phenix global)
│   │   ├── index.ts            # Core object, DOM helpers, features, integrations
│   │   ├── components/         # dropdown, media, menu, popup, progress, rating, select, tabs, timer, uploader
│   │   ├── features/           # animations, collapse, counter, effects, notifications, scroll-spy, smooth-scroll, sticky, validation, viewport
│   │   ├── integration/        # slider, utilities, woocommerce, wordpress
│   │   └── custom-scripts.ts   # Site-specific custom script hook
│   ├── sass/                   # CSS framework source (phenix, phenix-utils, admin, RTL)
│   └── animations/             # Standalone animation CSS
├── assets/                     # Committed build output + fonts/icons/libs/images/json
│   ├── css/                    # Compiled CSS (do not hand-edit)
│   ├── js/                     # phenix.js, woocommerce.js, blocks/<slug>/index.js (do not hand-edit)
│   ├── webfonts/               # Icon fonts + Arabic/Latin font families
│   ├── json/                   # Icon lists, countries, default options
│   ├── lib/                    # splide, masonry, marquee, typewriter, mixitup, range-slider (lazy-loaded)
│   └── img/                    # Admin/block images
├── docs/                       # Documentation (VitePress → GitHub Pages): imported pages + reference generated by npm run docs:ref
├── docs-src/                   # Old AI-written VitePress docs (local, gitignored, untrusted)
├── info-private/               # Private plans, history and style guide (gitignored)
├── languages/                  # Arabic + English translations
├── scripts/build-icon-json.mjs # Regenerates assets/json icon lists from the font CSS + woff2 (npm run icons)
├── scripts/docs/               # docs:ref generator (block/option/hook pages) + one-time import of the original docs posts
└── build configs               # webpack.config.js, typescript.webpack.js, typescript.webpack.ext.js
```

---

## 3. Runtime flow

1. `pds-blocks.php` defines `PDS_BLOCKS_VERSION`, `PDS_BLOCKS_URL`, `PDS_BLOCKS_PATH`.
2. It `require_once`s the admin files, `inc/` helpers, assets, WooCommerce and
   `src/blocks/blocks.php`.
3. `phenix_core()` registers/enqueues `phenix.css`, `phenix-utils.css`, `phenix.js` and
   localises `PDS_WP_KEY` (site URL, REST root, JSON URL, nonce, assets path).
4. `phenix_assets()` resolves the selected text/icon fonts and `pds_optimized_asset()`
   enqueues them.
5. `src/blocks/blocks.php` adds the **Phenix Blocks** category, provides the PHP renderer
   and editor helpers, enqueues block editor scripts per option, and includes the PHP
   renderer for each enabled dynamic block.
6. Each block's `index.js` calls `registerBlockType(metadata, …)`; static blocks save
   markup, dynamic blocks render through `index.php` on the server.
7. `PDS_Optimizer::init()` and `PDS_Spacing_Collector` hooks run from their own files.

**Registration (v2):** there is one path. `pds_blocks_register()` in `blocks.php` runs on
`init`, loads `assets/js/blocks/blocks-manifest.php` with
`wp_register_block_metadata_collection()`, and calls `register_block_type()` on each
block's built folder (`pds_blocks_list()` maps folder → render callback). All blocks
are always registered; users hide blocks in the editor (Preferences → Blocks). Every `block.json` uses `editorScript: "file:./index.js"`, so WordPress
registers the handle (`phenix-<name>-editor-script`) with the deps from
`index.asset.php`; `pds-blocks-logic` and `pds-blocks-data` are added as deps so the
helpers always load first. Dynamic blocks' `index.php` files hold only the render
callback.

---

## 4. Build and development

```bash
npm install
npm run watch     # SASS + TS + extension + blocks watchers in parallel
npm run build     # one-shot: TS + extension + SASS + animations + blocks (+ manifest)
```

| Command | What it does | Output |
|---|---|---|
| `npm run sass` | Watch `src/sass` | `assets/css/phenix.css`, `phenix-utils.css`, `admin.css`, RTL variants + maps |
| `npm run ts` | Watch `src/scripts/index.ts` | `assets/js/phenix.js` + map |
| `npm run ext` | Watch `src/scripts/integration/woocommerce.ts` | `assets/js/woocommerce.js` + map |
| `npm run blocks` | `wp-scripts start` | `assets/js/blocks/<slug>/index.js` + `index.asset.php` + copied `block.json` |
| `npm run animate` | Watch `src/animations` | `assets/css/animations/*.css` |
| `npm run icons` | Rebuild icon lists from `assets/webfonts` (`-- --check` to only report) | `assets/json/fa*-*.json`, `ui-icons.json` |
| `npm run blocks:build` | `wp-scripts build` + `build-blocks-manifest` | `assets/js/blocks/` + `blocks-manifest.php` |
| `npm run build` | `build:ts` → `build:ext` → `build:sass` → `build:animate` → `blocks:build` | Everything above, once |
| `npm run docs:ref` | Regenerate the reference parts of `docs/` from `block.json`, the options list and the hooks | `docs/blocks/*.md`, `docs/developer/options.md`, `hooks.md` |
| `npm run docs:dev` / `docs:build` | VitePress dev server / build (`docs:build` runs `docs:ref` first) | `docs/.vitepress/dist` (gitignored) |

### Rules

- **Never hand-edit `assets/css/` or `assets/js/`.** They are generated. Edit `src/` and
  rebuild.
- `assets/js/blocks/` and `assets/css/` are committed so the plugin works from a ZIP.
  Keep them in sync when a release is cut.
- `webpack.config.js` builds every folder in `src/blocks/` that has an `index.js`, except
  `px-controls`.
- When README/readme.txt and `package.json` disagree on commands, trust `package.json`.

---

## 5. Block system

### 5.1 Anatomy of a block

```
src/blocks/<slug>/
├── block.json      # metadata + attributes + supports (source of truth)
├── index.js        # registerBlockType(metadata, { icon, edit, save })
├── edit.js         # React editor UI (InspectorControls, controls, preview)
├── preview.jpg/png # block inserter preview
└── index.php       # optional: server render + register_block_type() for dynamic blocks
```

### 5.2 Attribute model

Attributes are grouped into objects so the renderer can walk them generically:

```json
{
  "id": "string",
  "className": "string",
  "preview": "boolean",
  "typography": { "type": "object", "default": {} },
  "style": { "type": "object", "default": {} },
  "responsive": { "type": "object", "default": {} },
  "flexbox": { "type": "object", "default": {} },
  "slider": { "type": "object", "default": {} }
}
```

The renderer pattern-matches attribute names:

- normal string/number → class names (`pd-15`, `flexbox`, `col-6`);
- booleans → classes or data attributes (`isFlexbox` → `flexbox`, `inNewTab` → `target`);
- objects → recurse; known sub-keys map to utility classes or `data-*` attributes;
- `id` → element `id`; `className` → passthrough; `preview` → editor-only flag.

### 5.3 The two renderers

| Context | Function | File |
|---|---|---|
| Editor save / static output | `window.PhenixBlocks.OptionsRenderer({ attributes, blockProps, isSave, hasColors, isColumn, isGrid })` | `src/blocks/pds-helpers.js` |
| Server-rendered dynamic blocks | `pds_blocks_options_render($block_attributes, $slider_attrs, $grid_classes)` | `src/blocks/blocks.php` |

They implement the same idea but are **separate implementations**. A change to one must
be mirrored in the other, or output differs between editor and front end. This is tracked
in `PB-111`; do not add new attribute behaviour to only one side.

Typical static `save`:

```js
save: ({ attributes }) => {
  const renderProps = window.PhenixBlocks.OptionsRenderer({
    hasColors: true,
    attributes,
    blockProps: useBlockProps.save(),
    isSave: true,
  });
  return <TagName {...renderProps.blockProps} className={`${renderProps.blockProps.className} ${renderProps.container.className}`} />;
}
```

Typical dynamic renderer:

```php
$rendered = pds_blocks_options_render($block_attributes, $slider_attrs, $grid_classes);
$grid_classes = $rendered['grid_classes'];
$slider_attrs = $rendered['slider_attrs'];
```

### 5.4 Adding a block

1. Create `src/blocks/<slug>/`. The quickest start is to copy a similar shipped block
   (`text` or `group` for static blocks, `custom-code` for a small dynamic one).
2. Write `block.json`: `name` (`phenix/<slug>`), `title`, `description`, `category:
   "phenix-blocks"`, the grouped attributes from §5.2, `apiVersion: 3`, `supports`, and
   `"editorScript": "file:./index.js"`.
3. Build `edit.js` with `px-controls` and the option sets (`sets/padding`, `sets/margin`,
   `sets/styles`, `sets/typography`, `sets/responsive`, `sets/animations`, `sets/effects`).
4. Build `index.js` with `registerBlockType(metadata, { icon, edit, save })`.
5. If it needs PHP rendering, add `index.php` containing only the render callback.
6. Add the block to `pds_blocks_list()` in `src/blocks/blocks.php`
   (`'<folder>' => '<render_callback>'` or `null`). Do not add `wp_enqueue_script()` or
   `register_block_type()` calls anywhere else. There is no per-block on/off option.
7. Add a preview image and run the block build.
8. Test in the iframe editor (API v3), RTL, and the Site Editor.

### 5.5 Block inventory (shipped)

| Slug | Block name | Type |
|---|---|---|
| `container` | `phenix/container` | static |
| `grid-row` | `phenix/row` | static |
| `grid-column` | `phenix/column` | static |
| `group` | `phenix/group` | static |
| `button` | `phenix/button` | static |
| `text` | `phenix/text` | static |
| `text-list-item` | `phenix/text-list-item` | static |
| `icon-element` | `phenix/icon-element` | static |
| `media-element` | `phenix/media-element` | static |
| `logo` | `phenix/logo` | static |
| `popup` | `phenix/popup` | static |
| `page-head` | `phenix/page-head` | dynamic |
| `navigation` | `phenix/navigation` | dynamic |
| `query` | `phenix/query` | dynamic |
| `taxonomies` | `phenix/taxonomies` | dynamic |
| `users-query` | `phenix/users-query` | dynamic |
| `theme-part` | `phenix/theme-part` | dynamic |
| `logical-block` | `phenix/logical-block` | dynamic |
| `custom-code` | `phenix/custom-code` | dynamic |

### 5.6 Gutenberg / API v3 rules

- Every block must use `"apiVersion": 3` in `block.json`.
- In API v3 the editor renders inside an iframe. A block's `document` **is** the iframe
  document. Never query the admin DOM from `edit.js`
  (`document.querySelector('.block-editor-list-view-tree …')` will be `null`).
- For list-view naming use `supports.renaming` + `metadata.name`, not DOM hacks.
- `viewScript` code can use `document` directly; do not query
  `iframe[name="editor-canvas"]`.
- v2 requires WordPress 7.0+, so API v3 is always available; `PB-100` moves every block
  (including dynamic `index.php` registrations) to API v3.

---

## 6. Editor controls (`src/blocks/px-controls/`)

Reusable React controls live here. Use them instead of raw `TextControl` etc. when a
Phenix-styled control exists.

| File | Control |
|---|---|
| `input.js` | Text input |
| `number.js` | Number input / counter |
| `textarea.js` | Textarea |
| `select.js` | Styled select |
| `select-data.js` | Data-driven select (posts, taxonomies, menus, etc.) |
| `dropdown.js` | Dropdown panel/trigger |
| `switch.js` | Toggle / checkbox |
| `uploader.js` | Media uploader |
| `tabs.js` | Tabbed inspector panels |
| `icons.js` | Icon picker (loads per-weight JSON from `assets/json/`) |
| `dynamic-url.js` | URL / link control |
| `alignment.js` | Alignment control |
| `templates-meta.js` | Theme-part meta controls |
| `colors/text.js`, `colors/background.js` | Colour controls |
| `sets/*.js` | Grouped option sets: padding, margin, styles, typography, responsive, animations, effects, flexbox, grid, position, sizes, border, slider, template-meta |

`px-controls` has no `index.js` and is not a block. It is imported directly by blocks.

---

## 7. Styling system (`src/sass/`)

- Entry points: `phenix.scss` (components/layout), `phenix-utils.scss` (utilities),
  `admin.scss` (editor-shell fixes), `pds-editor-canvas.scss` (editor-only rules for blocks
  inside the canvas iframe, loaded only there), `pds-admin.scss` (plugin UI: WP tokens, page
  shell, custom fields), `pds-phenix-ui.scss` (the Phenix partials nested under `.pds-ui`
  for the editor sidebar, admin pages and custom-field screens: no reset, no base element
  rules), plus RTL variants. One source: a fix in a Phenix partial reaches the front end
  and the admin. `npm run check:admin-css` fails if an admin sheet has a selector outside
  the plugin's scope. Phenix CSS (`phenix.css`) never loads on admin screens.
- `_theme.scss` / `utilities/_colors.scss` write their variables to `$px-root` (`:root`
  by default; the admin build uses `:where(:root)` so a theme's own values win).
- `assets/mixin/_breakpoints.scss` provides `small()`, `medium()`, `large()`, `xlarge()`.
- `$space_range` (0–100 in steps of 5) is the canonical spacing scale.
- Use `REM()` to convert px; do not hardcode rem values.
- Use `$direction-start` / `$direction-end` for RTL, never `left` / `right`.
- Breakpoint infixes: `-sm`, `-md`, `-lg`, `-xl`.
- Custom spacing values outside the scale are generated by `PDS_Spacing_Collector`, not
  by SASS. Do not add `.pdt-custom`-style rules.
- `_theme.scss` is the live theme-variable workspace.
- Comment style: section headers `/*==== Name ====*/`, inline `//===> What it does <===//`.

---

## 8. JavaScript system (`src/scripts/`)

- `index.ts` builds the UMD bundle exposed as `window.Phenix`.
- `Phenix(selector)` returns a `PhenixElements` array-like with chainable methods
  (`addClass`, `removeClass`, `toggleClass`, `on`, `style`, `attr`, `insert`, …).
- Components live in `components/`, features in `features/`, integrations in
  `integration/`.
- `custom-scripts.ts` is the site-specific hook; keep it small.
- Extension builds (`typescript.webpack.ext.js`) replace core imports with
  `phenix-stub.ts`, which reads `window.Phenix` instead of bundling a second copy.
- Use `let`/`const`, `forEach`, template literals, and `Phenix(document).method()`.
- No `var`; no `this` in the UMD wrapper; use `window`.

---

## 9. PHP backend and admin tools

- **Bootstrap:** `pds-blocks.php` uses `require_once` for plugin files.
- **Admin menu:** `pds_admin_menu()` in `admin/pds-admin.php` creates “Design System”
  (Fonts, Optimization) and “Data Manager”.
- **Options:** `get_pds_options_list()` is the master list; `create_pds_options()` calls
  `register_setting()` on every `admin_init` (performance debt, not yet tracked).
- **Default options:** `pds_get_default_options()` reads the bundled
  `assets/json/default-options.json` (once per request). There is no CDN option; all
  Phenix assets load from the plugin. Only country flag images still come from the
  `pdb-assets` repo on jsDelivr (they are not bundled).
- **REST:** `/wp-json/pds-blocks/v2/options` is registered with `pds_add_api()`; reads
  need `edit_posts` (the editor uses it; the Google Fonts key is admin-only); writes need
  `manage_options` and a valid `X-WP-Nonce` and only save the API-enabled options of
  `get_pds_options_list()`.
- **Data Manager:** `admin/data-collection.php` includes the panels for post types,
  taxonomies, menu locations, meta boxes, block patterns and import/export.
- **Public helper APIs:** `pds_add_api()`, `pds_add_admin_page()`,
  `pds_toggle_controls()`, `pds_cpt_create()`, `pds_tax_create()`,
  `pds_metabox_create()`, `pds_add_pattern()`.
- **Optimizer:** `PDS_Optimizer::init()` groups head/script/style/comment/admin-bar/CF7/
  Gutenberg/layout/image/thumbnail/CDN/SEO/archive/excerpt/SVG optimisations behind
  options.
- **Spacing collector:** `PDS_Spacing_Collector::collect()` runs on `render_block` for every
  `phenix/*` block (posts, archives, templates, template parts) and `output()` prints the
  flat CSS in `wp_head`, then in `wp_footer` for blocks rendered after the head. Class
  names match the renderer: `pdt-md-17`, `mt--20`; breakpoints match `_breakpoints.scss`.

---

## 10. Coding conventions (condensed from `info-private/SKILL.md`)

### PHP

- Classes `PDS_ClassName`; static methods `camelCase()`; variables/properties
  `snake_case`; constants `UPPERCASE`.
- Prefer static methods in classes over many globals.
- Keep functions under ~30 lines.
- Wrap global functions in `if (!function_exists('pds_name')) : … endif;`.
- File header: `ABSPATH` guard + minimal docblock (`@since`, `@return`, one description).
- Add hooks at the bottom of the file, not inside constructors.
- No type hints/return types unless they improve clarity.
- Use `require_once`, never `include`, for plugin files.
- Use WordPress APIs (`get_post_meta`, `wp_head`, `save_post`), not raw SQL.
- Strict comparison (`===`, `!==`) for option strings/booleans.

### Security (non-negotiable)

- Escape all output: `esc_html()`, `esc_attr()`, `esc_url()`, `wp_kses_post()`.
- Verify `wp_verify_nonce()` on every form/REST write.
- Check `current_user_can()` before privileged actions.
- Sanitise every `$_GET`/`$_POST` value (`sanitize_text_field`, `absint`,
  `rest_sanitize_boolean`, `sanitize_hex_color`, `esc_url_raw`, …).
- Use `$wpdb->prepare()` for SQL.
- Cache expensive I/O with transients.

### SASS

- Variables `$lowercase_with_underscore`; mixins `make_*`; partials `_name.scss`.
- Use `$space_range`, `REM()`, `$direction-start/end`.
- Custom values belong to the collector, not SASS.

### JavaScript

- Variables/functions `camelCase`; classes `PascalCase`; constants `UPPERCASE` or
  `camelCase` as appropriate.
- Prefer functions/objects over classes unless a class is genuinely useful.
- Document prototype extensions with `//===> Adding Method to Elements <===//`.

### What to avoid

- Abstract classes/interfaces for their own sake.
- Design patterns for their own sake.
- Breaking an existing API without a migration path.
- Dependencies that require a pinned Node version (`engine-strict=false`).
- `npm audit fix --force`.
- OS-specific paths; use `path.join()`.
- Large batch delegation to subagents; do the work directly.
- “advanced/enhanced/extensive” marketing language in descriptions.

---

## 11. Icon font architecture (critical)

- All icon fonts use **`::before`** for `font-family`, `font-weight`, smoothing and
  `content`. Text inside the element is unaffected.
- **Front-end/user-facing icons** use the font selected in Design System → Fonts:
  `ui-icons-rounded` (default in the migration plan), `ui-icons-straight`,
  `fontawesome-5/6/7-free`, or `none`.
- **Admin/editor internal UI** uses a dedicated Font Awesome solid font (`fas`) loaded
  independently of the user’s front-end choice.
- UI Icons classes: `fi fi-rounded fi-bold fi-add` (style + weight + name).
- Font Awesome classes: `fas fa-*`, `far fa-*`, `fab fa-*`.
- Per-weight icon JSON lives in `assets/json/` (`fa5-solid.json`, `fa6-regular.json`,
  `fa7-brands.json`, `ui-icons.json`, …).
- Never edit the icon JSON by hand: run `npm run icons`. It keeps only classes whose glyph
  exists in that weight's woff2 and one name per glyph (aliases skipped).
- `src/blocks/px-controls/icons.js` loads the correct JSON per weight.
- `inc/pds-assets.php` must migrate old values:
  `fontawesome-5` → `fontawesome-5-free`, `ui-icons` → `ui-icons-straight`, and all
  `*-pro` → `*-free`.
- Provide the `none` option to disable the icon font.
- The current code defaults to `fontawesome-7-free` while the plan/report expect
  `ui-icons-rounded` (not yet tracked).

---

## 12. Common recipes

### Add a settings option

1. Add the key to `get_pds_options_list()` in `admin/pds-admin.php`.
2. Add a control to the relevant panel in `admin/panels/`.
3. Add the default to `assets/json/default-options.json`.
4. Read it with `get_option('key')` and strict comparison.

### Add an admin page

Use `pds_add_admin_page($params)` from `admin/modules/page-creator.php`; see
`docs-src/wordpress/dev-tools/admin-page-creator.md` for the shape.

### Add a REST endpoint

Use `pds_add_api($params)` from `admin/modules/api-creator.php`; include `read_prem` /
`write_prem` and verify a nonce on writes.

### Add a CPT/taxonomy/meta box/pattern

Use `pds_cpt_create()`, `pds_tax_create()`, `pds_metabox_create()`, or
`pds_add_pattern()` from `admin/modules/`. These are also exposed through the Data
Manager UI.

### Add a front-end JS feature

1. Add a module under `src/scripts/features/` or `src/scripts/components/`.
2. Attach it to `PhenixElements.prototype` in `index.ts` (or the appropriate feature file).
3. Import it from `index.ts`.
4. Run `npm run ts`.
5. Document it in `docs-src/frontend/js/`.

### Add a SASS utility

1. Add/extend a partial under `src/sass/utilities/`.
2. Use `$space_range`, `REM()`, `$direction-start/end`.
3. Import it from `phenix-utils.scss` (or `phenix.scss` for components).
4. Run `npm run sass`.

---

## 13. Verification checklist

Before saying a change is done:

- [ ] `php -l` every changed PHP file.
- [ ] `npx tsc --noEmit -p src/scripts/tsconfig.json` (or at least `npm run ts`) for TS.
- [ ] Build the affected block (`npm run blocks:build`, which also regenerates
      `assets/js/blocks/blocks-manifest.php`).
- [ ] Rebuild SASS if styles changed (`npm run sass` once or `npm run build`).
- [ ] Test in the block editor iframe (API v3), not just the front end.
- [ ] Test RTL if the change touches layout, spacing, or icons.
- [ ] Test with WooCommerce active if the change touches `inc/woo-*` or the extension.
- [ ] Confirm no generated file was hand-edited.
- [ ] Confirm no PHP 8.1+-only syntax while the plugin requires PHP 8.0.
- [ ] Update the relevant Axiom task with what changed.

---

## 14. Documentation sources

- `docs/` — the docs (VitePress, published to GitHub Pages by `.github/workflows/docs.yml` from
  `v2.0.0-alpha` and `main`). Every page has been checked against the code (`verified:` date in its front matter);
  `docs:check` fails on a page still marked `status: unverified`. Generated parts sit between
  `<!-- generated:start -->` and `<!-- generated:end -->`; never edit them by hand, run
  `npm run docs:ref`. Everything below `<!-- hand-written … -->` is written by people.
- **Rule:** a change that adds or alters a block, option, hook or editor control updates its
  doc page in the same commit (run `npm run docs:ref`, then write the usage notes). A CI check
  that fails when a block, option or hook has no page comes with PB-128.
- `docs-src/` — VitePress docs written by AI models; it contains made-up content, so treat it
  as untrusted (structure ideas only, verify every claim). Gitignored.
- The maintainer's original docs are WordPress posts on the main local site: post types
  `design-docs` (front-end framework) and `blocks-docs` (plugin and blocks).
- `info-private/` (gitignored) — `SKILL.md` coding-style guide, `history.md` finished work per
  release, `Legacy Plan.md`, `phenix-history-report.md`, and the open-item notes
  (`v2-feature-audit.md`, `v1-backport-candidates.md`, `pb-104-phenix-usage.md`).
- `README.md` / `readme.txt` — user-facing docs; currently inconsistent with the code
  (not yet tracked).

When code and docs disagree, **the code is the source of truth**; fix the docs.

---

## 15. Open debt, decisions and gotchas

Only open items are listed here. Finished work is in `changelog.md` and
`info-private/history.md` (per release, with Axiom keys and commits).

### Waiting for the maintainer's decision

| Item | Notes |
|---|---|
| Licence | `LICENSE` is the Phenix Themes premium licence; headers say GPL (`GPL2`, `GPLv2 or later`, `GPL-2.0-or-later`). Blocks WordPress.org later |
| Old changelog heading | `[2.0.0] — 2025-06-17` sorts above 2.0.0-alpha.x; rename to the 1.5.x version it was |
| Unconfirmed drops | Nav menu ID stripping, 16 unused options, Font Awesome 5. Details: `info-private/v2-feature-audit.md` |
| Old media without sizes | Images uploaded while the v1 thumbnail optimizer ran have no generated sizes (no `srcset`) until regenerated (`wp media regenerate`) |
| Country flag images | Still loaded from the `pdb-assets` repo on jsDelivr; bundle them or keep the CDN |
| Loader re-show on leave | Removed (it got stuck); could return for same-site link clicks only |
| Admin UI icons | Keep Font Awesome or switch to `@wordpress/icons` (~230 KB less in the editor). §18 applies |
| Icon default | Code defaults to `fontawesome-7-free`; the plan said `ui-icons-rounded`. §18 applies |

### Known bugs and debt

| Area | Issue | Task |
|---|---|---|
| Performance | `pds_blocks_default_values()` re-adds 65 defaults and rescans theme parts on every `init`; `pds_reset` looks up `$default_options['on']` and never works | `PB-135` |
| Query block | When rendered from the CLI (`do_blocks()`), `phenix/query` prints part of its markup instead of returning it | not yet tracked |
| Build output | Committed `*.js.map` files don't match fresh builds (paths differ), so they show as changed after every build | not yet tracked |
| Renderer | JS `OptionsRenderer` and PHP `pds_blocks_options_render()` are separate implementations; the JS gap check still has the `gpx \|\| gpy && !fix` precedence fixed in PHP | `PB-111` |
| Editor QA | No automated editor smoke tests | `PB-113` |
| Icons (work) | ~30 admin PHP, ~50 block JS, ~20 TS/admin JS places still use Font Awesome classes | not yet tracked |
| Repo hygiene | `docs-src/` is local and untrusted; built assets are committed | not yet tracked |
| Missing blocks | Tabs/Accordion/Dropdown (with `PB-112`), Form Builder, Progress/Timer/Languages/Maps, Search Query | not yet tracked |
| Security/perf audit | Not done yet (see `info-private/v2-feature-audit.md` recommendations) | not yet tracked |

### Other gotchas

- The media-element 3D viewer needs a `three-utils.js` from a future 3D add-on: it passes
  the URL through the `pds_three_utils_url` filter (localised as `PDS_WP_KEY.threeUtils`).
  Without it the viewer does nothing and makes no request.
- Custom spacing CSS is printed on the front end only; the editor canvas does not get the
  collector CSS.
- The editor's Font Awesome solid font (`font-awesome-solid`) is enqueued only by
  `pds_admin_style()`, which runs on `enqueue_block_editor_assets` and on the plugin's
  admin pages. Admin screens get `pds_phenix_admin_ui()`: `pds-phenix-ui.css`,
  `pds-admin.css` and `phenix.js` (never `phenix.css`).
- Block and core-block on/off options (`*_block`, `pds_core_*`) and `pds_admin_style` were
  removed in v2; their stored values stay in the database unused.
- Running a 1.x version on a site zeroes the core image sizes; v2 repairs them on the next
  request.

---

## 16. Axiom work queue (open only)

The live plan is in Axiom under **Phenix Blocks (PB)**. v2 work happens on branch
`v2.0.0-alpha` (current version 2.0.0-alpha.2) and reaches `main` when stable; v1 fixes on `v1.x`. Releases: bump the
version and changelog, push a tag `v<version>`; `.github/workflows/release.yml` publishes
the GitHub release. CI (`.github/workflows/ci.yml`) runs on every push.

- **Phase 3 — Separate Phenix from the backend:** done for CSS (PB-104, 108, 109, 139,
  140): Phenix CSS loads only on the front end and in the canvas; the plugin UI uses
  `pds-phenix-ui.css` + `pds-admin.css`. `phenix.js` stays in the admin by decision (advanced
  select). Left: `PB-105` basic px-controls, `PB-106` colour and icon pickers, `PB-107`
  option sets (the select stays Phenix-based).
- **Phase 4 — Modernise blocks:** `PB-110` theme.json presets and native supports,
  `PB-111` renderer parity, `PB-112` Interactivity API, `PB-113` editor smoke tests,
  `PB-123` animations in small sets, `PB-124` mixitup filter, `PB-125` users-query block.
- **Phase 5 — Dynamic blocks to API-native blocks:** `PB-210` (planning only, decided
  2026-11-30): what replaces each render-callback block (patterns, core query, Interactivity API).
- **Fixes:** `PB-135` default options on every init + broken `pds_reset`.
- **Docs:** `PB-127` audit and new structure (sources of truth: code + the maintainer's WP
  posts; `docs-src` untrusted), `PB-128` block reference, `PB-129` editor and admin,
  `PB-130` developer guide, `PB-131` front-end cleanup, `PB-132` v2 migration notes.
- **Distribution:** `PB-134` in-plugin updater from GitHub Releases (release workflow done;
  WordPress.org deferred).
- **v1:** optional 1.6.0 with the visible fixes in `info-private/v1-backport-candidates.md`.

Run the helper from the skill directory:

```powershell
$axiom = "$HOME/.config/opencode/skills/axiom-tasks/scripts/axiom.mjs"
node $axiom issues --project PB
node $axiom start PB-105
node $axiom done PB-105 --note "What changed, commits, how it was verified."
```

---

## 17. Key files quick reference

| Need to change… | Edit |
|---|---|
| Plugin bootstrap / requires / constants | `pds-blocks.php` |
| Editor enqueues / block category / PHP renderer | `src/blocks/blocks.php` |
| JS attribute renderer / editor helpers | `src/blocks/pds-helpers.js` |
| Data lists for controls | `src/blocks/pds-data-list.js` |
| A block | `src/blocks/<slug>/` |
| A reusable editor control | `src/blocks/px-controls/` |
| Front-end CSS | `src/sass/` |
| Front-end JS | `src/scripts/` |
| Animations CSS | `src/animations/` |
| Asset registration / fonts / icons / defer | `inc/pds-assets.php` |
| Optimisations | `inc/pds-optimizer.php` |
| Custom spacing CSS | `inc/pds-spacing-collector.php` |
| Admin menu / options / REST | `admin/pds-admin.php` |
| Default options | `admin/pds-default.php` + `assets/json/default-options.json` |
| Settings panels | `admin/panels/` |
| Public creator APIs | `admin/modules/` |
| WooCommerce | `inc/pds-woocommerce.php`, `inc/woo-functions.php`, `src/scripts/integration/woocommerce.ts` |
| Docs | `docs-src/` |
| Plan / history / style guide | `info-private/` |

---

## 18. When to ask the maintainer first

Ask before:

- changing the SASS scale (0–100) or adding breakpoint names;
- renaming existing classes, methods, options, or block names;
- changing `OptionsRenderer` pattern-matching logic;
- removing backward compatibility or a migration path;
- using PHP 8.1+ features or raising the PHP 8.0 / WordPress 7.0 minimums;
- changing the database schema or adding custom tables;
- removing a security measure (nonce, escaping, capability check);
- changing the icon-font default, adding a new icon family, or changing the `::before`
  approach;
- changing the JSON generation logic for icon weights;
- changing which icon font loads for admin/editor UI.

These are architectural decisions, not implementation details.

---

## 19. Working style expected by the maintainer

- Be direct: state what was done, what failed, and what is next.
- Do not stall silently; if something is blocked, say so and move on.
- Do not delegate large batches to subagents; do the work directly or flag it as
  deferred.
- Prefer exact file paths and real diffs over abstract descriptions.
- Verify syntax after every change.
- Keep changes consistent with the surrounding code; do not introduce a new pattern when
  an existing one fits.
- Respect the plugin/theme boundary: the plugin is the engine.
- Phenix is a long-term, personal project; reliability matters more than speed.

---

*End of handbook.*
