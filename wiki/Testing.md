# Testing

The only automated editor test is the saved-block check below (PB-263); the rest of the editor is tested by hand (PB-113). A change is done when the checks below pass for the parts it touches.

## Every change

| Check | Command |
|---|---|
| PHP syntax (CI runs PHP 8.0, 8.3 and 8.4) | `php -l <file>` for each changed PHP file |
| No PHP 8.1+ syntax | read the diff: no enums, `readonly`, first-class callables, `never` or new-in-initializers |
| TypeScript | `npx tsc --noEmit -p src/scripts/tsconfig.json` |
| Build | `npm run build`, or the part you changed (`build:ts`, `build:sass`, `blocks:build`) |
| Admin CSS scope | runs inside `build:sass` (`check:admin-css`) |
| Icon lists | `npm run icons -- --check` |
| Docs | `npm run docs:check`; after changing a block, option, hook or control, run `npm run docs:ref` first |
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

## Block validation on real content

`npm run test:blocks` checks that saved Phenix content still opens in the editor without "This block contains unexpected or invalid content". CI runs it in the **Saved blocks still validate** job on every push.

| Piece | Path |
|---|---|
| WordPress with the plugin, logged in, port 9400 | `npm run test:server` (WordPress Playground through `npx`, blueprint `tests/blueprint.json`; needs Node 24.18+) |
| The check | `scripts/tests/validate-blocks.mjs` |
| Saved content (one post per file): the home page and the header, footer and page-head template parts of three real sites (wethaq, bold-brand, cocoanut with WooCommerce), and one docs page | `tests/fixtures/blocks/` |
| Invalid blocks already known per file | `tests/fixtures/blocks-baseline.json` |
| Refresh the fixtures from a local site | `scripts/tests/export-fixtures.php` |

Playground is not a dev dependency, because it needs Node 24.18+ and the build only needs Node 20; CI runs this job on Node 24. To run it locally, start `npm run test:server` in one terminal and run `npm run test:blocks` in another. The check opens `post-new.php` in the installed Chrome (`playwright-core`; set `PX_CHROME` to use another binary), runs `wp.blocks.parse()` on every fixture, and prints each Phenix block with `isValid === false` and the reason the editor gives. Use `--url` for another site, or pass files or folders to check other content.

- **The baseline.** Some fixture blocks were saved by older versions and are already invalid (media `alt` added to `save()` without a deprecation, older renderer class order, the old `pos-*-custom` markup). Those are listed per file in the baseline, and only new invalid blocks fail. When a deprecation fixes some of them, rewrite the baseline with `node scripts/tests/validate-blocks.mjs --baseline tests/fixtures/blocks-baseline.json --write-baseline`, and commit it: the count must only go down.
- **New fixtures.** `WP_HOST=phenix-projects.test php scripts/tests/export-fixtures.php <path to wp-load.php> <site id> [post id]` writes a site's front page (`<site>-home.html`), or the given post, to `tests/fixtures/blocks/`. Prefer full, real pages over small docs examples. The fixtures are committed to a public repository: check them for personal data (phone numbers, emails, WhatsApp links) and replace it with placeholders before committing.
- **A change to a static block's `save()`.** Run the check before and after. A new failure needs a deprecation, or a fixture change explained in the commit.

For a wider check across the whole network, collect every saved instance of the block from the database and pass the files to the same script. The Text block work (PB-204) did this on 15,003 saved blocks: 767 were invalid before and 127 after. The 127 come from older renderer output.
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
4. For a v1.x release, test on PHP 8 / WordPress 6.8, and install it over 1.3–1.5.x.
