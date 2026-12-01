# Phenix Blocks internals

How the Phenix Blocks plugin works on the inside, for maintainers, contributors and AI agents. These pages tell you which file to open and what to keep in sync before you change something.

- **Using the plugin** (blocks, settings, the design system, the public PHP helpers): see the [docs site](https://engcode.github.io/phenix-blocks/).
- **Working on the code**: start with [Architecture](Architecture), then the page for the part you are changing.

These pages are written in the repository's `wiki/` folder and copied to the GitHub wiki on every push to `main`. To change a page, edit `wiki/` in the repository; edits made on GitHub are overwritten by the next copy. Paths in backticks are relative to the repository root.

## Pages

| Page | What it covers |
|---|---|
| [Architecture](Architecture) | The plugin and the theme, the repository map, what runs on each request, and what loads where (front end, editor, admin) |
| [Build and Release](Build-and-Release) | npm scripts and their output, committed build files, CI checks, releases, the docs site |
| [Blocks](Blocks) | Block anatomy, registration and the manifest, static and dynamic blocks, deprecations, adding a block |
| [Renderer](Renderer) | How block attributes become classes and `data-*` attributes, in JavaScript and in PHP, and where the two differ |
| [Editor Controls](Editor-Controls) | `px-controls`: the basic controls, the option sets, the data lists, writing a control |
| [Assets and Fonts](Assets-and-Fonts) | Stylesheets and scripts, text and icon fonts, icon lists, deferring, `PDS_WP_KEY` |
| [Sass](Sass) | Entry points, the admin build scoped to `.pds-ui`, RTL, variables, the spacing scale |
| [TypeScript Runtime](TypeScript-Runtime) | `window.Phenix`, `PhenixElements`, components, features, the WordPress integration, the extension build |
| [Admin and Data](Admin-and-Data) | Options and defaults, the options REST endpoint, the admin screens, the Data Manager data, import and export |
| [Optimizer and Spacing](Optimizer-and-Spacing) | `PDS_Optimizer`, image sizes, the spacing collector, the page loader |
| [Updater](Updater) | `PDS_Updater`: updates from GitHub releases, release channels |
| [Security](Security) | Who may do what: capabilities, nonces, escaping, uploads, block attributes |
| [WooCommerce](WooCommerce) | The integration and when it loads |
| [Testing](Testing) | The checks to run before a change is done, block validation, editor and RTL checks |
| [Contributing](Contributing) | Branches, releases, the v1 port rule, commit and docs rules, coding style |
| [PHP Reference](PHP-Reference) | Every PHP function and method with its description (generated) |
| [JS Reference](JS-Reference) | `PhenixElements` methods, `window.PhenixBlocks`, the data lists and `window.PdsAdmin` (generated) |

The short rules for agents are in `AGENTS.md`. The private plans and history are in `info-private/`, which is not in the repository.
