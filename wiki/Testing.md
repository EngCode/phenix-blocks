# Testing

The editor is tested automatically by the saved-block check (PB-263) and the editor smoke tests (PB-113); controls and the look of each option are still tested by hand. A change is done when the checks below pass for the parts it touches.

## Every change

| Check | Command |
|---|---|
| PHP syntax (CI runs PHP 8.0, 8.3 and 8.4) | `php -l <file>` for each changed PHP file |
| No PHP 8.1+ syntax | read the diff: no enums, `readonly`, first-class callables, `never` or new-in-initializers |
| TypeScript | `npx tsc --noEmit -p src/scripts/tsconfig.json` |
| Build | `npm run build`, or the part you changed (`build:ts`, `build:sass`, `blocks:build`) |
| Admin CSS scope | runs inside `build:sass` (`check:admin-css`) |
| Icon lists | `npm run icons -- --check` |
| Docs | `npm run docs:check`; after changing a block, option, hook or control, run `npm run docs:ref` first. After changing a page or `changelog.md`, `npx vitepress build docs` must pass. After changing how a block or an admin screen looks, take its picture again with `npm run docs:screenshots -- <name>` |
| No generated file edited by hand | `git diff -- assets` only shows rebuilt files |

## By area

- **A block or a control.**
  - Test in the block editor: the canvas is an iframe, so `document` inside a block is the iframe's.
  - Add the block, change each option you touched, save, reload, and check that the block is still valid.
  - Check the front end too, and the Site Editor for blocks used in templates.
- **Static block markup.** Run the validation check below on real content before and after the change.
- **Dynamic blocks.**
  - Render real content before and after the change, and compare. A script that renders every `phenix/*` block of the local network with `render_block()` and diffs the output catches regressions quickly.
  - Also render a block with hostile attributes (`x" onmouseover="…`, a `<script>` tag name, `../` in template names) and check that the output is escaped. See [Security](Security).
- **Layout, spacing or icons.** Test RTL: set the site language to Arabic, or use an RTL site of the network.
- **WooCommerce files.** Test with WooCommerce active and **Enable WooCommerce** on. See [WooCommerce](WooCommerce).
- **Permissions.** Create temporary users (contributor, author, editor, subscriber), call the endpoint or screen as each one, then delete the users. On a multisite, use `wpmu_create_user()` and `add_user_to_blog()`.
- **Options.** Test both a fresh value and the bundled default (delete the option and reload).

## Abilities

`npm run test:abilities` (`scripts/tests/abilities.mjs`) runs every Phenix ability through `/wp-json/wp-abilities/v1/abilities/pds-blocks/<name>/run` on the `npm run test:server` site: the read abilities, the markup check on a pattern page and on broken markup, Create Content (refused with errors, a draft page that opens with no invalid blocks in the editor, a pattern), the three Data Manager abilities (and a name already in use), custom field values, list, update and trash content, the site settings (front page, permalinks), menus (create, replace, a bad parent), a template part saved as the site's copy, and Upload Media refusing a bad or local URL; then a visitor (401), a temporary author (reads, can create a draft post and upload; cannot create or update a page, trash, change settings, menus or templates, or add a post type) and a subscriber (403). It adds content to the test site, so run it on Playground only. CI runs it in the **WordPress checks (Playground)** job.

## Site checks in WordPress

`npm run test:site` runs against the same `npm run test:server` site (WordPress Playground on SQLite, `WP_DEBUG` on, blueprint `tests/blueprint.json`). CI runs it after the saved-block check, in the **WordPress checks (Playground)** job. Script: `scripts/tests/site-checks.mjs`.

- **Activation and options.** `GET /pds-blocks/v2/options` as the administrator returns the bundled defaults (`assets/json/pds-defaults.json`) and never `pds_gfonts_api_key`; a visitor gets 401.
- **Rendering.** Each fixture is published as a page and opened as a visitor: it must answer 200, print no PHP error, warning, notice or deprecation, and leave no `<!-- wp:phenix/` comment unrendered. This covers the dynamic blocks (query, taxonomies, navigation, logo, page head, theme part, custom code) through their PHP render callbacks.
- **Spacing collector.** A group with `pdt: 12`, `pdt-md: 20` and `mb: 7` must get CSS for all three in the inline CSS of the `pds-custom-spacing` style, the responsive scale value included (PB-256).

Because Playground runs WordPress on SQLite, the same run shows the plugin works on SQLite sites such as WordPress Studio.

## Editor smoke tests

`npm run test:editor` (PB-113) opens a new post on the `npm run test:server` site and goes through every Phenix block. CI runs it after the site checks, in the **WordPress checks (Playground)** job. Script: `scripts/tests/editor-smoke.mjs`; pass block names (`phenix/button …`) to test only those.

- **Insert.** The block appears in the iframe canvas with no "This block has encountered an error", no block warning and no script error, in the editor or in the canvas.
- **Edit.** It sets top padding 12 (an extra class for blocks with no `style` attribute). A static block must show `pdt-12` in the canvas, which tests `OptionsRenderer` in the editor. A dynamic block must reload its server-side preview without an error: their editors don't print the style classes.
- **Save and reopen.** The post is saved, opened again, and every block must come back valid, in order, with its padding kept. The draft is then deleted.

It does not click through the controls in the sidebar, and it does not check how an option looks. Those stay manual.

## Renderer golden tests

`npm run test:renderer` runs the JavaScript `OptionsRenderer` in Node (no WordPress, no browser, under a second) and compares its output with stored results. CI runs it in the **Build and checks** job.

- `tests/renderer/cases.json` holds every distinct attribute set of the saved-block fixtures (block.json defaults included) and the classes, container classes, `data-*` attributes and inline styles that `save()` gets for it today. Any change in output fails. When the change is intended, run `npm run test:renderer -- --update` and read the diff of `cases.json` before committing: each changed case is a change in saved markup, which may need a deprecation.
- `tests/renderer/known-issues.json` holds hand-written cases whose `expected` is the correct output. They fail today and are reported as known. When a fix makes one pass, the run fails with "fixed": move the case into `cases.json` with `--update` and delete it from the file.

Only the JavaScript renderer is covered: the PHP renderer is frozen (PB-111). The PHP side is checked by rendering dynamic blocks in Playground (PB-265).

## Block validation on real content

`npm run test:blocks` checks that saved Phenix content still opens in the editor without "This block contains unexpected or invalid content". CI runs it in the **Saved blocks still validate** job on every push.

| Piece | Path |
|---|---|
| WordPress with the plugin, logged in, port 9400 | `npm run test:server` (WordPress Playground through `npx`, blueprint `tests/blueprint.json`; needs Node 24.18+) |
| The check | `scripts/tests/validate-blocks.mjs` |
| Saved content (one post or template part per file): the home page and the header, footer and page-head parts of three real sites, named by type (`consulting-*`, `agency-*`, `store-*` with WooCommerce), one docs page, `components-blocks.html` (the first Tabs and Accordion blocks, Progress and Countdown Timer with their main options) `group-components.html` (the Tabs, Vertical Tabs, Accordion and Countdown Timer Group variations) `tabs-blocks.html` (the Tabs blocks, stacked and side) `accordion-blocks.html` (the Accordion blocks, stacked and grid, converted from the Group variation and from the first blocks) `timer-blocks.html` (the Countdown Timer blocks: countdown and stopwatch, a separator, converted from the Group variation and from the first block) and `languages-map-blocks.html` (Languages as a dropdown and a list, from an own list and from the translation plugin; Google Maps with locations and alone) | `tests/fixtures/blocks/` |
| Content as older versions saved it (1.3-era classes, media without `alt`), and two pages with the import damage of PB-211 (`imported-*`, made from the main fixtures), kept unchanged to test the deprecations (PB-269) | `tests/fixtures/blocks-legacy/` |
| Invalid blocks accepted per file (empty: every fixture is valid) | `tests/fixtures/blocks-baseline.json` |
| Refresh the fixtures from a local site | `scripts/tests/export-fixtures.php` |

Playground is not a dev dependency, because it needs Node 24.18+ and the build only needs Node 20; CI runs this job on Node 24. To run it locally, start `npm run test:server` in one terminal and run `npm run test:blocks` in another. The check opens `post-new.php` in the installed Chrome (`playwright-core`; set `PX_CHROME` to use another binary), runs `wp.blocks.parse()` on every fixture, and prints each Phenix block with `isValid === false` and the reason the editor gives. Use `--url` for another site, or pass files or folders to check other content.

- **Clean fixtures.** Every fixture is valid against the current `save()` output, so the baseline is empty and any invalid block fails. When a fixture is exported from older content, run `node scripts/tests/validate-blocks.mjs --recover <file>`: it rebuilds the invalid Phenix blocks from their attributes, the same as "Attempt recovery" in the editor, and rewrites the file. Read the diff, then commit. Use the baseline (`--baseline tests/fixtures/blocks-baseline.json --write-baseline`) only for old content that must stay as saved, for example to test a deprecation.
- **No repeats.** `node scripts/tests/validate-blocks.mjs --dedupe` removes every block whose name, options and inner blocks already appear earlier in the folder (text, links and media are ignored), and deletes a file left with no Phenix block. Each block left tests something new, so a failure points at one case.
- **New fixtures.** `WP_HOST=phenix-projects.test php scripts/tests/export-fixtures.php <path to wp-load.php> <site id> [post id | part:<slug>]` writes a site's front page (`<site>-home.html`), the given post, or a template part of the active theme (`<site>-part-<slug>.html`) to `tests/fixtures/blocks/`. Prefer full, real pages over small docs examples. The fixtures are committed to a public repository, so before committing: rename the file by the site's type (`consulting`, `agency`, `store`), replace the site's name with "website" (Arabic "الموقع"), replace the host and site path in URLs with `example.test`, and replace personal data (phone numbers, emails, WhatsApp links, credits) with placeholders. Then run `--recover`, and `--dedupe` on the whole folder.
- **Legacy fixtures.** `tests/fixtures/blocks-legacy/` holds pages exactly as older versions saved them; never run `--recover` or `--dedupe` on it (both re-save the blocks). `npm run test:blocks` checks both folders, so a change that breaks a deprecation fails.
- **A change to a static block's `save()`.** Run the check before and after. A new failure needs a deprecation, or a fixture change explained in the commit.

For a wider check across the whole network, collect every saved instance of the block from the database and pass the files to the same script. The Text block work (PB-204) did this on 15,003 saved blocks: 767 were invalid before and 127 after. The 127 come from older renderer output.

## Block tools for agents and scripts

`scripts/blocks-cli.mjs` (PB-268) writes and checks block markup without opening the editor by hand. Both commands use the test site of `npm run test:server` (or `--url`), and `--json` prints one JSON object for an agent to read. The exit code is 0 when everything is valid, 1 when something is not, and 2 when the command could not run.

- `npm run blocks:validate -- <files or folders>` checks saved markup in two steps: the attributes of each Phenix block against the attribute schema (`assets/json/block-schemas.json`, see [Renderer](Renderer)), then WordPress's own validation in the editor, with the reason for each invalid block. `--offline` runs the schema step only, with no site.
- `npm run blocks:serialize -- <blocks.json | -> [--out file.html]` turns a block tree into saved markup through each block's own `save()`, so the result opens without "invalid content". The input is one block or a list of `{ "name", "attributes", "innerBlocks" }`; `"innerHTML"` sets the content of a text block. The attributes are checked against the schema first, an unknown block name stops the command, and the markup is parsed again to confirm every block is valid.
- `node skills/phenix-blocks/scripts/check.mjs [trees.json | markup.html …] [--css theme.css] [--out folder]` (PB-558) runs the two commands above for the agent skill in `skills/phenix-blocks/`, and also reports attributes a block doesn't have, classes no Phenix stylesheet defines and Font Awesome icons missing from the free fonts. With no file it checks the skill's examples; run it after a change to the renderer, the Sass or a block's attributes. `node skills/phenix-blocks/scripts/build-classes.mjs` rebuilds the skill's class reference from `assets/css` after `npm run build:sass`.

```json
[{ "name": "phenix/group", "attributes": { "style": { "pdt": 12 } }, "innerBlocks": [
    { "name": "phenix/text", "attributes": { "tagName": "h2" }, "innerHTML": "Hello" }
] }]
```

Use them to write a pattern or a test page: serialize the tree, then validate the file before committing it.

## PHP checks against WordPress

Run small scripts against the local site with the PHP CLI:

```php
<?php
$_SERVER['HTTP_HOST'] = 'phenix-projects.test'; $_SERVER['REQUEST_URI'] = '/';
require 'C:/laragon/www/phenix-projects/wp-load.php';
echo render_block(array('blockName' => 'phenix/taxonomies', 'attrs' => array(/* … */), 'innerBlocks' => array(), 'innerHTML' => '', 'innerContent' => array()));
```

Keep these scripts outside the repository, and clean up any users or posts they create.

## Before a release

1. Run CI on the branch, and run `npm run build` with the result committed.
2. Install the release ZIP on a test site.
3. Check the update notice ([Updater](Updater)), activate the plugin, open the editor and look at the front end.
4. For a v1.x release, install it over 1.3–1.5.x. Checks run on the current WordPress only; WordPress 6.x test servers are not used (maintainer, 2026-12-17).
