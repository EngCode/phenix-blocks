# Build and Release

## Setup

Node 20 or newer, then `npm install`. `.npmrc` sets `engine-strict=false`; don't add a dependency that needs a pinned Node version.

## npm scripts

| Script | What it does | Output |
|---|---|---|
| `npm run build` | Everything once: `build:ts`, `build:ext`, `build:sass`, `build:animate`, `blocks:build` | all of `assets/css` and `assets/js` |
| `npm run watch` | `sass`, `ts`, `ext` and `blocks` watchers together | the same |
| `build:ts` / `ts` | `typescript.webpack.js`: `src/scripts/index.ts` as a UMD bundle named `Phenix` | `assets/js/phenix.js` (+ map) |
| `build:ext` / `ext` | `typescript.webpack.ext.js`: the WooCommerce extension; its imports of the core point to `src/scripts/phenix-stub.ts`, which reads `window.Phenix` | `assets/js/woocommerce.js` |
| `build:sass` / `sass` | `sass src/sass:assets/css`, compressed with source maps, then `check:admin-css` | `phenix.css`, `phenix-utils.css`, `admin.css`, `pds-admin.css`, `pds-phenix-ui.css`, `pds-editor-canvas.css`, each with an `-rtl` version |
| `check:admin-css` | `scripts/check-admin-scope.mjs`: fails if a selector in `admin*.css`, `pds-phenix-ui*.css` or `pds-admin*.css` reaches outside the plugin's scope | — |
| `build:animate` / `animate` | `src/animations` | `assets/css/animations/*.css` |
| `blocks:build` / `blocks` | `wp-scripts build` with `webpack.config.js`, then `wp-scripts build-blocks-manifest` | `assets/js/blocks/<folder>/index.js`, `index.asset.php`, the copied `block.json`, and `assets/js/blocks/blocks-manifest.php` |
| `patterns` | `scripts/build-patterns.mjs`: serializes and checks the block trees in `scripts/patterns/` (needs `npm run test:server`), see [Blocks](Blocks#patterns) | `patterns/*.php` |
| `icons` | `scripts/build-icon-json.mjs`: the icon picker lists from the font CSS and woff2 files (`-- --check` only reports) | `assets/json/fa*-*.json`, `ui-icons.json` |
| `dist:wporg` | `scripts/build-wporg.mjs`: the WordPress.org package. The committed files minus the same dev files as the release ZIP, minus `inc/pds-updater.php`, the `Update URI` header line, the `PDS_BLOCKS_FLAGS_URL` line (no flag images from jsDelivr), `README.md` and the `.map` files. Also without the Custom Code block (WordPress.org does not allow a block that saves arbitrary code), `inc/pds-legacy.php`, `languages/` and the `Domain Path` header (translate.wordpress.org delivers translations), the frozen `default-options.json`, the sample patterns in `pds-defaults.json` and Google Fonts as a default. The script stops when a line it must remove is not found. Fails if `readme.txt`'s `Stable tag` differs from the plugin header | `dist/pds-blocks-<version>-wporg.zip` (not committed) |
| `check:wporg` | `scripts/plugin-check.mjs` + `scripts/plugin-check.php`: builds the WordPress.org package, unzips it to a temp folder and runs the official Plugin Check on it (category `plugin_repo`, the checks the wp.org upload runs). Needs `PDS_WP_LOAD` (a local `wp-load.php`), `PDS_PLUGIN_CHECK_DIR` (the Plugin Check plugin folder, not necessarily active), and `PDS_WP_HOST` / `PDS_PHP` when needed. Fails on any error | the report in the terminal |
| `docs:ref` | `scripts/docs/generate-reference.mjs`: rewrites the generated parts of the docs | `docs/blocks/*.md`, `docs/developer/*.md`, utility tables |
| `docs:check` | The same in check mode: fails if a block, option, hook or control has no page, a generated part is stale, a block page has no usage notes, or a page is still `status: unverified` | — |
| `docs:examples` | `scripts/docs/examples.mjs`: renders the block examples of `examples-list.mjs` on a test site | `docs/examples/` |
| `docs:screenshots` | `scripts/docs/screenshots.mjs`: takes the pictures of `screenshots-list.mjs` on a test site | `docs/public/images/` |
| `docs:dev` / `docs:build` / `docs:preview` | VitePress | the `dist` folder under `docs/.vitepress` (not committed) |

`webpack.config.js` builds every folder in `src/blocks/` that has an `index.js`, except `px-controls`. To add a block you only create its folder; see [Blocks](Blocks).

## Committed build files

`assets/css/` and `assets/js/` are committed, so the plugin works when installed from a ZIP or straight from the repository.

- Never edit them by hand. Change the source under `src/` and rebuild.
- Commit the rebuilt files in the same commit as the source change.
- The `*.js.map` files show as changed after every build, because the paths differ between machines. Only commit them along with their `.js` file.
- On Windows, a build can rewrite only the line endings of unchanged files. Revert those with `git checkout -- assets` before you commit.

## CI (`.github/workflows/ci.yml`)

CI runs on pushes to `main`, `v1.x` and `v2*`, and on pull requests:

1. `php -l` on every PHP file with PHP 8.0, 8.3 and 8.4.
2. `npm ci`, then `tsc --noEmit` on `src/scripts`.
3. `scripts/test-icon-files.mjs` and `npm run icons -- --check`.
4. `npm run docs:check`.
5. `npm run build`. If the built files differ from the commit, a warning lists them.

## Docs site

The site is built twice from the same source:

- **`https://design.phenixthemes.com`**, the main address: a Cloudflare Worker named `phenix-blocks`, connected to this repository. Cloudflare builds it on every push to `main` with `DOCS_BASE=/ DOCS_URL=https://design.phenixthemes.com npm run docs:build`. `wrangler.jsonc` holds the folder to publish and the 404 page; the build command and the domain are set in the Cloudflare dashboard.
- **`https://engcode.github.io/phenix-blocks/`**, the older address, kept for existing links: GitHub Pages, from `.github/workflows/docs.yml`.

`DOCS_BASE` is the path the site is served from. `DOCS_URL` is the address in the canonical links, the sitemap and `llms.txt`; both builds use the main one, so search engines list one site. Playground links read the blueprint from `raw.githubusercontent.com`, so they work whatever the docs address is.

### GitHub Pages (`.github/workflows/docs.yml`)

On pushes to `v2.0.0-alpha` and `main`, the workflow runs `npm run docs:build` and deploys the built site to GitHub Pages. Pushing both branches at once starts two runs; the `pages` concurrency group cancels one of them, and the other deploys the same commit. After the VitePress build, `scripts/docs/llms.mjs` writes `llms.txt` (every page with its first paragraph, for AI agents) and `llms-full.txt` (every page's Markdown) into the built site.

Settings → Pages → Source must be **GitHub Actions**. With "Deploy from a branch", GitHub runs Jekyll on the raw Markdown in `docs/` and serves that instead (a plain page with `::: info` as text).

### Page order

`docs/.vitepress/structure.json` is the tree of pages: section, parent, children, grandchildren. The sidebar, the path above each title, the previous and next links, the family list on block pages and the order of `llms.txt` all come from it. A page's place in the tree doesn't change its address. `docs:check` fails when a page is missing from it or listed twice.

### Live examples

A fence marked `live` shows the result above its code, drawn by the plugin's own `phenix.css` and `phenix.js` in a frame, so the styles of the docs and of the example never meet (`live.mts`, `LiveExample.vue`, `PhenixFrame.vue`):

- ` ```html live `: the HTML in the fence. A ` ```js live ` fence after it is run in the same example.
- ` ```html live example=tabs `: a block example from `docs/examples/`. The code to copy is the block markup; the preview is what WordPress rendered from it.
- Options: `title="…"` (the heading above it if not set), `view=phone|tablet|desktop|full` (the screen it opens at), `height=300` (room for menus and popups), `animate` (keep the entrance animations), `show=grid|tall|container` (tint empty columns or containers in the preview).

To change a block example, edit `scripts/docs/examples-list.mjs`, start `npm run test:server` and run `npm run docs:examples -- <name>`. `llms-full.txt` holds the code of every example.

### Screenshots

Every picture is taken by `npm run docs:screenshots [-- name …]` from a fresh `npm run test:server`, at one window size, so they all look alike. The script adds the posts, people, menu and content types the pictures show. Add a picture to `scripts/docs/screenshots-list.mjs`, not by hand; `docs:check` fails on a picture that is missing or that no page uses. After a change to the editor or an admin screen, take its pictures again.

### Theme

The site's theme is in `docs/.vitepress/theme/`: it extends the default VitePress theme with `style.css` (brand colours, the fluid layout that lets doc pages use the window's width, tables, code blocks) and `HomePage.vue`, the landing page that `docs/index.md` shows. Links in the landing page go through `withBase()`, so they work under `/phenix-blocks/` and with `DOCS_BASE=/` locally.

CI also runs `npx vitepress build docs`, so a page that breaks the build fails CI, not only the Pages run. VitePress compiles Markdown as Vue templates and stops on dead links. `docs/changelog.md` includes the root `changelog.md`, so in the changelog:

- put text such as `<Name>` in backticks: a bare `<Name>` is read as an unclosed HTML element;
- link to a docs page by its site URL (`https://design.phenixthemes.com/blocks/query`), not by its path in the repository (`docs/blocks/query.md`), which is a dead link on the site.

## Wiki (`.github/workflows/wiki.yml`)

On pushes to `main` that change `wiki/`, the workflow copies `wiki/*.md` to the GitHub wiki repository and replaces what is there. Edit the pages in `wiki/`, never on GitHub.

## Releases (`.github/workflows/release.yml`)

A release is published when a tag `v<version>` is pushed. Pushing a branch publishes nothing.

1. Bump the version in four places:
   - the `Version:` header of `pds-blocks.php`
   - `PDS_BLOCKS_VERSION`
   - `package.json` and `package-lock.json`
   - `readme.txt` (`Version:` and `Stable tag:`)
2. Add a `## [<version>] — <date>` section to `changelog.md`.
3. Point `docs/public/blueprint.json` (the Playground blueprint in the AI agents guides) at the new release ZIP, and the ZIP address in `docs/agents/claude-code-playground.md`.
4. Commit and push, then `git tag v<version>` and `git push origin v<version>`.

The workflow then:

- **Checks the version.** It fails if the plugin header doesn't match the tag.
- **Builds the ZIP.** It runs `git archive` and removes the dev-only files: workflows, `docs`, `wiki`, `scripts`, `src/scripts`, `src/sass`, `src/animations`, the build configs, `package*.json` and `AGENTS.md`. `src/blocks` stays, because the plugin loads PHP and the editor helpers from it. Every PHP file in the ZIP is linted.
- **Writes the release notes** from that version's changelog section.
- **Publishes `pds-blocks-<version>.zip`** as a GitHub release.
  - A tag with a hyphen (`v2.0.0-alpha.2`) becomes a pre-release; any other tag is marked Latest.
  - Running the workflow by hand with an existing tag re-uploads the ZIP.

The updater offers the newest release of the installed major version that has that ZIP attached; see [Updater](Updater). Branches and the v1 rule are on [Contributing](Contributing).
