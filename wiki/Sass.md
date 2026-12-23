# Sass

The CSS framework source is `src/sass/`. `npm run build:sass` compiles every entry point (a file without a leading `_`) into `assets/css/`; see [Build and Release](Build-and-Release).

## Entry points

| Entry (+ `-rtl`) | Output | Loads in | Contents |
|---|---|---|---|
| `phenix.scss` | `phenix.css` | front end, editor canvas | Root variables, reset, grid, `_theme.scss`, WordPress and Splide integration, components (breadcrumb, buttons, dropdown, navbar, tables, tabs, slider), forms |
| `phenix-utils.scss` | `phenix-utils.css` | front end, editor canvas | Utilities: main, position, typography, sizes, margin, padding, colours, borders, visibility, plugins, effects |
| `pds-editor-canvas.scss` | `pds-editor-canvas.css` | editor canvas only | Block outlines, empty-area hints, preview fixes (`src/sass/admin/_canvas.scss`). It also centers the title, the inserter and non-Phenix blocks at the theme.json content size, because themes with `disable-layout-styles` turn off the editor's own rule, and gives the title a light background band |
| `admin.scss` | `admin.css` | editor shell only | Phenix's own controls in the sidebar, toolbar and panels (`src/sass/admin/_phenix-controls.scss`), under `.pds-ui` and `.px-gb-*`. It has no rule for WordPress components, core blocks or the editor layout: core keeps its own look (PB-609) |
| `pds-admin.scss` | `pds-admin.css` | editor shell, plugin admin pages, custom-field screens | WordPress admin tokens (`src/sass/admin/_tokens.scss`), helpers, the `.pxi-*` option icons, custom fields, admin page shell |
| `pds-phenix-ui.scss` | `pds-phenix-ui.css` | the same | The Phenix partials nested under `.pds-ui`: grid, buttons, dropdown, tabs, form controls, uploader, utilities, and an element reset at zero specificity |

**One source.** The admin build imports the same partials as the front end, so a fix in a Phenix partial reaches both.

## Scoping the admin build

`pds-phenix-ui.scss`:

- **Variables.** Sets `$px-root: ':where(:root)'` and `$px-root-props: false` before importing `_theme.scss`. Phenix variables are then written at zero specificity, so the theme's own `:root` values in the editor shell win.
- **Fonts and weights.** Gives `.pds-ui` the system font and the weight variables.
- **Reset.** Wraps the element reset in `:where(.pds-ui)`, with `$px-reset-page: false` (no `html`, `body` or `:root` rules) and `$px-reset-classes: false`. WordPress's own classes, such as notices, nav tabs and components, still win.
- **Partials.** Imports the partials nested inside `.pds-ui { … }`.
- **No block rules.** Sets `$px-wp-blocks: false`, which leaves out the `.wp-block-*` rules of the shared partials.

The colour picker needs the preset colours in the shell: `_phenix-controls.scss` includes the `wp_presets` mixin (`src/sass/integration/_wp-presets.scss`), the same one `phenix.css` uses, on `.pds-ui`.

`npm run check:admin-css` (`scripts/check-admin-scope.mjs`) parses `admin*.css`, `pds-phenix-ui*.css` and `pds-admin*.css`. It fails on any selector that doesn't start with a plugin root (`.pds-ui`, `:where(.pds-ui)`, `.pxi`, `.pds-admin-page`, `.pds-fields`, `.pds-toast`, `.px-gb-component`, `.px-gb-tabs`, `body.wp-admin` and a few more). It also fails on a selector with `.wp-block` or `.editor-styles-wrapper`: WordPress copies a whole editor-shell stylesheet into the canvas when it finds one of them. The only exception is rules that set only variables on `:root` / `:where(:root)`. If you add a new root class, add it to the script's `allowed` pattern.

## RTL

- Each entry has an `-rtl` twin that sets `$direction: rtl`, `$direction-start: right` and `$direction-end: left`, then imports the same partials.
- `inc/pds-assets.php` loads the `-rtl` file when `is_rtl()`.
- In partials, use `$direction-start` / `$direction-end`, never `left` / `right`. When you add an entry point, add its `-rtl` twin.

## Breakpoints

`src/sass/assets/mixin/_breakpoints.scss`:

| Name | Infix | From |
|---|---|---|
| xSmall | — | 0 |
| small | `-sm` | 500px |
| medium | `-md` | 768px |
| large | `-lg` | 1200px |
| xlarge | `-xl` | 1400px |

The mixins are `xSmall()`, `small()`, `medium()`, `large()` and `xlarge()`. Each takes an optional `'down'` / `'max'` flow. `PDS_Spacing_Collector` uses the same widths; keep the two in sync. Adding or renaming a breakpoint is a maintainer decision.

## Spacing scale

- **Padding and margin** (`utilities/_padding.scss`, `_margin.scss`): `$space_range` is 0–100 in steps of 5, built per breakpoint by `make_padding()` and `make_margin()`.
- **Positions:** 0–50 in steps of 5.
- **Gutters** (`grid/_utilities.scss`): 0, 10–50 in steps of 5, 60 and 70. The editor's gap controls step by 10 up to 70; 15–45 stay for existing markup. There is no `gpx-5` or `gpy-5`.

Values off the scale are not CSS classes: the spacing collector writes them at render time (see [Optimizer and Spacing](Optimizer-and-Spacing)). Don't add `.pdt-custom`-style rules. Changing the scale is a maintainer decision.

## Conventions

- **Units.** `REM($px)` (in `src/sass/assets/mixin/_other.scss`) converts pixels to rem; don't hard-code rem values.
- **Names.** Variables are `$lowercase_with_underscore`, mixins `make_*`, partials `_name.scss`.
- **Comments.** Section headers are `/*==== Name ====*/`, inline comments `//===> What it does <===//`.
- **Variables to edit.** `_theme.scss` holds the theme variables (colours, radius, shadows, component tokens). `utilities/_colors.scss` writes the colour variables. Both write to `$px-root`.
- **Hover effects** live in `utilities/_effects.scss`.
- **Which variables inherit** (PB-258). A variable that holds one element's own value stops at that element: it is registered in `src/sass/assets/_mixin.scss` with `@property { syntax: '*'; inherits: false; }`. These are `--border-{side}{-md|-lg|-xl}`, `--pos-{side}…` and `--overlay-bg`, plus `--background`, `--border-color` and the rotation ones (typed, with an initial value). `'*'` has no initial value, so `var(--border-top-md, var(--border-top, 0))` still falls back. Variables a component or the theme sets for everything inside it keep inheriting: `--radius` (`.px-group` children and `.radius-top` use the parent's), `--height`, `--color`, `--padding`, theme tokens. A new per-element variable written by the renderer goes in that `@property` list.
- **Animations.** The animation stylesheets have their own source, `src/animations/`, built by `build:animate`.
